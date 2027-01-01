window.pixelBatch("9921-iso",[
function(){
const dev_ultrawide_monitor_iso = (() => {
  // ワイド液晶モニター　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48, OX = 49, OY = 65, K = 1.15;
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

  const bezel = ramp("#433b58", 0.55), silver = ramp("#b9bfd8"), chin = ramp("#575074", 0.5);
  const HUE = { bg: "#17305e", pane: "#213f78", body: "#0f2148", teal: "#52ead2", area: "#1c6a7c", purple: "#a77bff", yellow: "#ffd24a",
    red: "#ff6680", green: "#57e08a", sky: "#5cbcff", orange: "#ff9a48", white: "#eef4ff" };
  const C0 = {}, C1 = {};
  for (const k in HUE) { C0[k] = flat(HUE[k]); C1[k] = flat(pack(rgb(HUE[k]).map(v => Math.round(v + (255 - v) * 0.3))) === 0 ? HUE[k] : "#" + rgb(HUE[k]).map(v => Math.round(v + (255 - v) * 0.3).toString(16).padStart(2, "0")).join("")); }
  const bend = x => 0.0115 * x * x;

  function content(u, v, t) {
    if (v < 19.6) return mod(u + 2, 5) < 2.4 && v > 17.4 && Math.abs(u) < 15 ? ["sky", "yellow", "green", "red", "purple", "white"][mod(Math.floor((u + 2) / 5), 6)] : "body";
    if (u >= -23 && u <= -9 && v >= 21.5 && v <= 38) {
      if (v > 35.4) return u < -20.6 && v < 37 ? "white" : "purple";
      for (let i = 0; i < 4; i++) {
        const x = -21.6 + i * 3.2, h = 5 + 4.2 * Math.sin(t * Math.PI / 24 + i * 1.8);
        if (u >= x && u < x + 2.2 && v >= 23 && v < 24 + h) return ["yellow", "red", "green", "sky"][i];
      }
      return "pane";
    }
    if (u >= -7 && u <= 10.5 && v >= 21 && v <= 39) {
      if (v > 36.4) return u > 7.5 && v < 38 ? "white" : "sky";
      const g = 28.5 + 3.8 * Math.sin(u * 0.52 - t * Math.PI / 12) + 1.8 * Math.sin(u * 0.2 + 1);
      if (Math.abs(v - g) < 1.15) return "teal";
      if (v < g) return "area";
      return mod(v, 5) < 1 ? "pane" : "body";
    }
    if (u >= 12.5 && u <= 23 && v >= 23 && v <= 37) {
      if (v > 34.4) return "orange";
      const r = Math.hypot(u - 17.8, v - 28.6);
      if (r < 5 && r > 2) {
        const a = mod((Math.atan2(v - 28.6, u - 17.8) / (Math.PI * 2)) + t / 48, 1);
        return a < 0.45 ? "purple" : a < 0.72 ? "yellow" : "sky";
      }
      return "white";
    }
    return "bg";
  }

  function still() {
    prism(0, 0, 2.6, oval(0, 1.5, 12.5, 8, 28), silver, null, 1.2);
    prism(0, 2.6, 17, rrect(0, -2, 3.6, 2, 1.2), silver);
  }
  function build(t) {
    const sweep = (t / 48) * 90 - 45;
    const face = (x, y, z, nx, ny) => {
      if (ny < 0.6) return bezel;
      if (z < 16.6) {
        if (Math.abs(x - 19) < 1.4 && z > 13.8 && z < 16) return flat(["#1fb58a", "#3fe0a8", "#a9ffda", "#3fe0a8"][Math.floor(t / 6) % 4]);
        return Math.abs(x) < 3.4 && z > 14.2 && z < 15.6 ? silver : chin;
      }
      if (Math.abs(x) > 24 || z > 39.8) return bezel;
      const key = content(x, z, t), d = x + (z - 28) * 0.7 - sweep;
      return (d > -1.6 && d < 1.6) || (d > 3 && d < 4) ? C1[key] : C0[key];
    };
    grp(() => {
      const n = 10, W = 26;
      for (let i = 0; i < n; i++) {
        const a = -W + 2 * W * i / n, b = -W + 2 * W * (i + 1) / n;
        const pts = [];
        for (const z of [13, 41.5]) pts.push([a, bend(a) + 1.6, z], [b, bend(b) + 1.6, z], [a, bend(a) - 1.6, z], [b, bend(b) - 1.6, z]);
        hull(pts, bezel, face);
      }
    }, true);
    twinkle(t, 10, -20, bend(20) + 2, 38, hex("#8fc8ff"));
    twinkle(t, 34, 15, bend(15) + 2, 37, hex("#8fc8ff"));
  }

  return function (frame = 0) {
    const t = mod(Math.floor(frame), N);
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_ultrawide_monitor_iso;
},
function(){
const dev_mouse_pad_set_iso = (() => {
  // マウスとマウスパッド　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48, OX = 40, OY = 42, K = 0.97;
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

  const pad = ramp("#2f7fe0", 0.55), padHi = ramp("#4696ee", 0.5), padLo = ramp("#2a6fcd", 0.55), stitch = ramp("#bfe0ff", 0.3);
  const white = ramp("#e6e9f6", 0.42), gloss = ramp("#ffffff", 0.2), seam = ramp("#8a90b4", 0.45), wheel = ramp("#565a7a"), wheelHi = ramp("#9aa0c0"), blue = ramp("#2fa8ff");
  const shade = ramp("#1f4f9e", 0.55);

  function still() {
    prism(0, 0, 3.6, rrect(0, 0, 17, 22, 6, 4), pad, (x, y, z, nx, ny, nz) => {
      if (nz < 0.9) return z < 1.4 ? shade : pad;
      // 丸角の内側にぐるりと縫い目
      const qx = Math.max(Math.abs(x) - 11, 0), qy = Math.max(Math.abs(y) - 16, 0);
      const edge = qx || qy ? 6 - Math.hypot(qx, qy) : Math.min(17 - Math.abs(x), 22 - Math.abs(y));
      if (edge > 2 && edge < 3.2) return mod(x + y * 0.98 + (Math.abs(x) > 13 ? y : 0), 4.4) < 2.6 ? stitch : pad;
      const g = x + y;
      return g < -13 ? padHi : g > 19 ? padLo : mod(x - y, 9) < 1 && mod(x + y, 9) < 1 ? padHi : pad;
    }, 1.1);
  }
  function build(t) {
    const a = t * Math.PI / 24;
    const mx = 2.4 * Math.sin(a), my = 1.5 + 3 * Math.sin(a + 1.3);
    const sweep = mod(t * 1.5, 72) - 30;
    // 接地の影
    prism(0, 3.6, 3.75, oval(mx + 1.6, my + 0.8, 9, 12.6), shade);
    grp(() => {
      ball(mx, my, 4, 8, 12, 8.6, white, (x, y, z, nx, ny, nz) => {
        const dx = x - mx, dy = y - my;
        if (z < 6.2) return seam;
        if (dy < -1.6 && Math.abs(dx) < 0.75) return seam;
        if (Math.abs(dy + 1.6 - dx * dx * 0.045) < 0.6 && nz > 0.25) return seam;
        const d = (dx - dy) * 0.75 - sweep + 8;
        return d > 0 && d < 2.4 ? gloss : white;
      });
    }, true);
    front(() => ball(mx, my - 6.2, 11.4, 2.1, 3.6, 2.4, wheel, (x, y) => (mod(y - my + t * 0.5, 2.4) < 1 ? wheelHi : wheel)));
    ball(mx, my + 5.2, 11.9, 1.5, 1.5, 0.9, blue, () => flat(["#2fa8ff", "#57c2ff", "#a4e2ff", "#57c2ff"][Math.floor(t / 4) % 4]));
    twinkle(t, 6, mx - 3, my - 3, 13, hex("#5aa8f4"));
    twinkle(t, 30, -11, -15, 5, hex("#9fd0ff"));
    // 滑る向きを示す短い風の線
    if (mod(t, 24) < 12) {
      const [px, py] = scr(mx - 10, my + 4, 6), k = Math.floor(mod(t, 24) / 4);
      line([px - 4 - k, py], [px - k, py + 2], hex("#d6ecff"));
      line([px - 2 - k, py + 5], [px + 1 - k, py + 6], hex("#d6ecff"));
    }
  }

  return function (frame = 0) {
    const t = mod(Math.floor(frame), N);
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_mouse_pad_set_iso;
},
function(){
const dev_usb_hub_silver_iso = (() => {
  // 銀のUSBハブ　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48, OX = 46, OY = 44, K = 0.96;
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

  const alu = ramp("#b7bed6", 0.52), brush = ramp("#c9cfe4", 0.48), shine = ramp("#f2f5ff", 0.3), mark = ramp("#6e7598");
  const hole = ramp("#34314c"), tongue = flat("#3f9dff"), pin = flat("#ffd865"), cord = ramp("#565478"), cordHi = ramp("#76749c"), plug = ramp("#dfe3f2", 0.48), steel = ramp("#9aa1bd", 0.55);

  function still() {
    chain([[-20, -1, 4.5], [-25, 0.5, 3.4], [-27.5, 6, 2.6], [-25.5, 13, 2.4], [-20, 16.5, 2.8], [-15.5, 17, 3.2]], 2.1, 2.1, cord, (x, y) => mod(x + y, 7) < 1.2 ? cordHi : cord);
    prism(0, 0.6, 6.4, rrect(-9.5, 17, 5.5, 3.6, 1.2), plug, (x) => (x > -13 && x < -11.6 ? steel : plug), 1);
    box(-4, 2, 15, 19, 1.8, 5.2, steel, (x, y, z, nx, ny, nz) => {
      if (nz > 0.9 && Math.abs(x + 0.4) < 1.1 && Math.abs(Math.abs(y - 17) - 1) < 0.6) return hole;
      return steel;
    });
  }
  function build(t) {
    const sweep = mod(t * 2, 96) - 44;
    const pulse = 0.5 - 0.5 * Math.cos(t * Math.PI / 12);
    front(() => prism(0, 0, 10.5, rrect(2, 0, 22, 8, 2.4), alu, (x, y, z, nx, ny, nz) => {
      const u = x - 2, d = u + y * 0.6 - sweep;
      if (ny > 0.9) {
        for (let i = 0; i < 4; i++) {
          const du = u - (-14.4 + i * 9.6), a = Math.abs(du);
          if (a < 3.9 && z > 1.8 && z < 8.4) {
            if (a > 3.1 || z > 7.4 || z < 2.7) return mark;
            if (z > 3.4 && z < 5.4 && a < 2.3) return Math.abs(a - 1.1) < 0.45 && z > 4.4 ? pin : tongue;
            return hole;
          }
        }
      }
      if (nz > 0.9) {
        // USBの枝分かれマーク
        if (Math.abs(y) < 0.6 && u > -13 && u < 6) return mark;
        if ((u > -7 && u < -3 && Math.abs(y + (u + 7)) < 0.75) || (u >= -3 && u < 0 && Math.abs(y + 4) < 0.6)) return mark;
        if ((u > -4 && u < 0 && Math.abs(y - (u + 4)) < 0.75) || (u >= 0 && u < 3 && Math.abs(y - 4) < 0.6)) return mark;
        if (Math.hypot(u + 14, y) < 1.9 || (Math.abs(u - 1.2) < 1.4 && Math.abs(y + 4) < 1.4) || Math.hypot(u - 4.2, y - 4) < 1.5) return mark;
        if (u > 5.5 && u < 7.6 && Math.abs(y) < 2 - (u - 5.5)) return mark;
      }
      if (d > 0 && d < 2.6) return shine;
      return mod(y * 1.9 + z * 1.4 + Math.sin(x * 0.4) * 0.6, 3.2) < 1 ? brush : alu;
    }, 1.4));
    // 青い通電ランプ
    const glow = ["#1c6fd0", "#2c92f0", "#55b8ff", "#b5e6ff"][Math.min(3, Math.floor(pulse * 4))];
    cyl(18.5, 0, 10.5, 11.2, 3.5, 3.5, mark);
    ball(18.5, 0, 11, 2.5, 2.5, 2.2, flat(glow));
    if (pulse > 0.55) {
      const [a, b] = scr(18.5, 0, 13);
      const r = pulse > 0.85 ? 7 : 5;
      for (const k of [0.5, 1.5, 2.6]) { const q = Math.PI * k / 3.1; dot(a + Math.cos(q) * r, b - Math.sin(q) * r - 1, hex("#55b8ff"), hex("#2563b8")); }
    }
    twinkle(t, 16, -12, 8, 10.5, hex("#9db8ff"));
  }

  return function (frame = 0) {
    const t = mod(Math.floor(frame), N);
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_usb_hub_silver_iso;
},
function(){
const dev_wifi_extender_iso = (() => {
  // コンセントWi-Fi中継機　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48, OX = 39, OY = 69, K = 0.99;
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

  const body = ramp("#e8eaf6", 0.42), panel = ramp("#454a70", 0.5), metal = ramp("#c3c9de", 0.55), vent = ramp("#a4aac8", 0.45);
  const rodc = ramp("#d5d9ec", 0.5), joint = ramp("#7c81a4"), hole = ramp("#5b5e7c");

  function still() {
    // 側面の差し込みプラグ
    for (const z of [7, 18]) {
      prism(1, -1.2, 1.2, [[12, z], [20, z], [22, z + 1.2], [22, z + 2.6], [20, z + 3.8], [12, z + 3.8]], metal,
        (x, y, z2) => (Math.hypot(x - 18.6, z2 - z - 1.9) < 1.1 ? hole : metal));
    }
    front(() => {
      rod([-8.5, -1, 29], [-14, -1, 45], 1.7, 1.5, rodc);
      rod([8.5, -1, 29], [14, -1, 45], 1.7, 1.5, rodc);
    });
    front(() => {
      ball(-14, -1, 45.5, 2.6, 2.6, 2.6, rodc);
      ball(14, -1, 45.5, 2.6, 2.6, 2.6, rodc);
      cyl(-8.5, -1, 28, 32, 2.8, 2.4, joint);
      cyl(8.5, -1, 28, 32, 2.8, 2.4, joint);
    });
  }
  function build(t) {
    const step = Math.floor(t / 4) % 4;
    front(() => prism(1, -6, 6, rrect(0, 15, 13, 15, 5.5, 4), body, (x, y, z, nx, ny) => {
      if (ny > 0.9) {
        const r = Math.hypot(x, z - 20);
        if (r < 8.4) {
          const q = Math.hypot(x, z - 16.5), up = z - 16.5 > Math.abs(x) * 0.7;
          if (q < 1.7) return flat("#57f29a");
          if (up && Math.abs(q - 4.4) < 0.85) return flat(step >= 1 ? "#5fd6ff" : "#33648f");
          if (up && Math.abs(q - 7.6) < 0.85) return flat(step >= 2 ? "#5fd6ff" : "#33648f");
          return panel;
        }
        if (r < 9.4) return vent;
        for (let i = 0; i < 3; i++) {
          if (Math.hypot(x - (i - 1) * 5.4, z - 8) < 1.6) return flat(step === i || step === 3 ? "#7dffae" : "#27a868");
        }
        if (z > 2.2 && z < 4.6 && Math.abs(x) < 7.5) return mod(x, 2.6) < 1.1 ? vent : body;
      }
      if (nx > 0.9) return Math.abs(y - 0.5) < 0.6 ? vent : body;
      return body;
    }, 2.2));
    const blue = hex("#27b4ff"), deepBlue = hex("#1673c8");
    for (const [side, tipX] of [[0, -14], [1, 14]]) {
      const [a, b] = scr(tipX, -1, 45.5);
      for (let k = 0; k < 2; k++) {
        const p = mod(t + k * 8 + side * 4, 16) / 16, r = 5 + p * 7.5;
        const mid = side ? 0.65 : Math.PI - 0.65;
        arc(a, b, r, mid - 0.75 + p * 0.25, mid + 0.75 - p * 0.25, p < 0.6 ? blue : hex("#7fd4ff"), p < 0.75 ? deepBlue : 0);
      }
    }
  }

  return function (frame = 0) {
    const t = mod(Math.floor(frame), N);
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_wifi_extender_iso;
},
function(){
const dev_printer_home_iso = (() => {
  // 家庭用プリンター　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48, OX = 45, OY = 55, K = 0.89;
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

  const body = ramp("#e3e6f3", 0.45), lid = ramp("#cfd3e8", 0.48), gray = ramp("#9197b6", 0.5), dark = ramp("#3a3752"), paper = ramp("#fbfaf4", 0.3), rule = ramp("#c3c8de", 0.35);
  const sky = flat("#6cc8ff"), sky2 = flat("#a6e0ff"), sun = flat("#ffd84a"), hill = flat("#7a6fd0"), snow = flat("#f2f4ff"), grass = flat("#4fc468"), grass2 = flat("#2f9a54"), flower = flat("#ff7a9a");

  function still() {
    // 背面の給紙トレーと用紙
    hull([[-14, -10, 20], [14, -10, 20], [-14, -12, 20], [14, -12, 20], [-14, -17, 33], [14, -17, 33], [-14, -19, 33], [14, -19, 33]], gray);
    front(() => hull([[-11, -8, 20], [11, -8, 20], [-11, -10, 20], [11, -10, 20], [-11, -15, 39], [11, -15, 39], [-11, -16.4, 39], [11, -16.4, 39]], paper,
      (x, y, z, nx, ny) => (ny > 0.5 && mod(z, 4) < 1 && z > 24 && z < 36 && x > -8 && x < (z > 31 ? 3 : 8) ? rule : paper)));
    prism(0, 0, 15, rrect(0, 0, 21, 13, 3), body, (x, y, z, nx, ny, nz) => {
      if (ny > 0.9) {
        if (Math.abs(x) < 14 && z > 2.2 && z < 7.6) return z > 6.6 || Math.abs(x) > 13 ? gray : dark;
        if (x > -17 && x < -6 && z > 9.4 && z < 13.8) return x > -16 && x < -7 && z > 10.2 && z < 13 ? (mod(x * 0.9, 4) < 2.4 && z > 11 && z < 12.2 ? flat("#eafff0") : flat("#3fcf8a")) : dark;
        for (let i = 0; i < 3; i++) if (Math.hypot(x - 4 - i * 4.6, z - 11.4) < 1.5) return [flat("#ff9a48"), flat("#4aa8ff"), gray][i];
      }
      if (nx > 0.9 && z > 4 && z < 11 && y > -6 && y < 5 && mod(z, 2.4) < 1) return gray;
      return z < 1.6 ? lid : body;
    }, 0.8);
    front(() => prism(0, 15, 20, rrect(0, -0.5, 21, 12.5, 3), lid, (x, y, z, nx, ny, nz) => {
      if (nz > 0.9) {
        const e = Math.max(Math.abs(x) - 16, Math.abs(y + 0.5) - 8);
        return Math.abs(e) < 0.6 ? gray : e < 0 ? body : lid;
      }
      return lid;
    }, 1.6));
    // 排紙トレー
    front(() => prism(0, 0.5, 2.6, rrect(0, 19, 14, 7.5, 2), gray, (x, y, z, nx, ny, nz) => (nz > 0.9 && (Math.abs(x) > 12 || y > 25) ? lid : gray)));
  }
  function build(t) {
    const ease = k => k * k * (3 - 2 * k);
    const p = t < 28 ? ease(t / 28) : t < 38 ? 1 : 1 - ease((t - 38) / 10);
    const L = 3 + 16 * p, tip = 13 + L;
    front(() => box(-11.5, 11.5, 13, tip, 2.9, 3.9, paper, (x, y, z, nx, ny, nz) => {
      if (nz < 0.9) return rule;
      const v = tip - y; // 紙の先端からの距離
      if (v < 1.4 || v > 14.6 || Math.abs(x) > 9.8) return paper;
      if (v < 5) return x * 0.5 + v > 6 || mod(x + v * 2, 9) < 1 ? grass : grass2;
      const ridge = Math.max(9.5 - Math.abs(x + 4) * 0.8, 8.4 - Math.abs(x - 5) * 0.6);
      if (v < ridge) return v > ridge - 1.4 && ridge > 7.4 ? snow : hill;
      if (Math.hypot(x - 5.5, v - 11.8) < 2.2) return sun;
      return v > 11 ? sky : sky2;
    }));
    const glow = 0.5 - 0.5 * Math.cos(t * Math.PI / 12);
    cyl(15, 6, 20, 21.2, 2.1, 2.1, flat(glow > 0.66 ? "#c6ffd6" : glow > 0.33 ? "#54e888" : "#1f9c60"));
    twinkle(t, 28, 11, tip, 5, hex("#ffb52e"));
    if (glow > 0.8) twinkle(t, t - 3, 15, 6, 23, hex("#3fd878"));
  }

  return function (frame = 0) {
    const t = mod(Math.floor(frame), N);
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_printer_home_iso;
},
function(){
const dev_portable_charger_iso = (() => {
  // 携帯充電アダプター　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48, OX = 40, OY = 59, K = 1.24;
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

  const body = ramp("#e9ebf7", 0.42), seam = ramp("#bcc1da", 0.45), metal = ramp("#c9cee2", 0.58), hole = ramp("#4c4a6a"), dark = ramp("#353352");

  function still() {
    // 二本の平たいプラグ
    for (const x of [-6.5, 4]) {
      front(() => prism(2, x, x + 2.6, [[-3.6, 22], [3.6, 22], [3.6, 36], [2.2, 38], [-2.2, 38], [-3.6, 36]], metal,
        (px, y, z, nx, ny, nz) => (nx > 0.9 && Math.hypot(y, z - 33) < 1.7 ? hole : nx > 0.9 && y > 1.8 ? body : metal)));
      prism(0, 24, 25.2, rrect(x + 1.3, 0, 2.6, 4.8, 1), seam);
    }
  }
  function build(t) {
    const glow = 0.5 - 0.5 * Math.cos(t * Math.PI / 12);
    const step = Math.min(3, Math.floor(glow * 4));
    const bolt = [[1.6, 22.5], [-5.4, 14.2], [-1, 14.2], [-3, 7.8], [5, 16.6], [0.6, 16.6], [3.8, 22.5]];
    const inBolt = (x, z) => {
      let c = false;
      for (let i = 0, j = bolt.length - 1; i < bolt.length; j = i++) {
        const a = bolt[i], b = bolt[j];
        if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
      }
      return c;
    };
    front(() => prism(0, 0, 24, rrect(0, 0, 13, 11, 3.5, 4), body, (x, y, z, nx, ny, nz) => {
      if (ny > 0.9) {
        if (inBolt(x, z)) return flat(["#1f7fe8", "#2a95f5", "#43aeff", "#72caff"][step]);
        if (inBolt(x - 0.9, z + 0.9)) return seam;
        if (Math.abs(x) < 8 && z > 1.6 && z < 7) {
          if (Math.abs(x) > 6.8 || z > 6 || z < 2.4) return dark;
          if (z > 3 && z < 4.8 && Math.abs(x) < 5.4) return flat(["#1769c9", "#2590f0", "#4fc0ff", "#b8ecff"][step]);
          return flat(step > 1 ? "#1c3f78" : "#252341");
        }
      }
      if (nx > 0.9) {
        const d = y + (z - 12) * 0.5 - (mod(t * 1.2, 58) - 24);
        if (d > 0 && d < 2) return metal.map((c, i) => body[Math.min(4, i + 1)]);
        return Math.abs(z - 4) < 0.6 ? seam : body;
      }
      if (nz > 0.9 && Math.max(Math.abs(x) - 10, Math.abs(y) - 8) > 0) return seam;
      return body;
    }, 2.4));
    twinkle(t, 10, -6, 12, 5, hex("#2f9cf0"));
    twinkle(t, 22, 7, 12, 3, hex("#2f9cf0"));
    twinkle(t, 36, 5.3, 3, 38, hex("#8f9ad0"));
    if (glow > 0.6) {
      const [a, b] = scr(0, 11, 4);
      const r = glow > 0.9 ? 3 : 1;
      for (let k = 0; k <= r; k++) { dot(a - 10 - k, b - 4, hex("#4fc0ff"), hex("#1f6fc0")); dot(a - 9 - k, b + 2 + k * 0.5, hex("#4fc0ff"), hex("#1f6fc0")); }
    }
  }

  return function (frame = 0) {
    const t = mod(Math.floor(frame), N);
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_portable_charger_iso;
},
function(){
const dev_digital_camera_iso = (() => {
  // コンパクトデジカメ　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48, OX = 41, OY = 54, K = 1.09;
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

  const silver = ramp("#c2c8dc", 0.55), top = ramp("#e6e9f6", 0.45), grip = ramp("#5c5a78", 0.5), gripDot = ramp("#85839f"), dark = ramp("#34314c"), ring = ramp("#d5d9ea", 0.6), ring2 = ramp("#555273"), red = ramp("#e0445a", 0.55), flashOff = ramp("#e8cf7a", 0.4);

  function still() {
    chain([[22, -1, 19], [27, 0, 16], [28.5, 1, 9], [27, 1, 3], [24, 1, 3], [22, 0, 8]], 1.5, 1.5, red);
    front(() => prism(1, -7, 7, rrect(0, 13, 22, 13, 4, 4), silver, (x, y, z, nx, ny, nz) => {
      if (ny > 0.9) {
        if (z > 20.2) return Math.abs(z - 20.8) < 0.6 ? grip : top;
        if (x > 13.5 && x < 19.5 && z > 3 && z < 18) return mod(x, 2.4) < 1.2 && mod(z, 2.4) < 1.2 ? gripDot : grip;
        if (x < -17 && z > 3 && z < 18) return mod(z, 3) < 1 ? ring2 : silver;
        if (z < 3) return top;
      }
      if (nz > 0.9) return top;
      if (nx > 0.9) return z > 20.2 ? top : Math.abs(y) < 2 && z > 13 && z < 18 ? grip : silver;
      return silver;
    }, 1.6));
    // 上面の操作部
    front(() => {
      cyl(13, -1, 26, 29, 4, 4, ring);
      cyl(13, -1, 29, 30.6, 2.6, 2.4, red);
      cyl(-13, -1, 26, 28.6, 5, 4.6, ring2, (x, y, z, nx, ny, nz) => (nz < 0.9 && mod(Math.atan2(y + 1, x + 13) * 5, 2) < 1 ? ring : ring2));
      box(-5, 5, -5, 3, 25.6, 27.6, silver);
    });
  }
  function build(t) {
    const flash = t >= 30 && t < 35;
    // フラッシュ窓とファインダー
    box(-17, -8, 6.8, 7.6, 16, 20, dark, (x, y, z, nx, ny) => {
      if (ny < 0.9 || x < -16 || x > -9 || z < 16.8 || z > 19.2) return dark;
      return flash ? flat("#ffffff") : mod(x, 2) < 1 ? flat("#ffe79a") : flashOff;
    });
    box(3, 9, 6.8, 7.6, 17, 20, ring2, (x, y, z, nx, ny) => (ny > 0.9 && x > 4 && x < 8 && z > 17.8 && z < 19.4 ? flat(x + z * 0.8 < 21.5 ? "#a8dcff" : "#3a6ea8") : ring2));
    // 飛び出したレンズ
    front(() => rod([-1, 6.5, 10.5], [-1, 11, 10.5], 10, 9.6, ring));
    front(() => rod([-1, 11, 10.5], [-1, 13.5, 10.5], 7.8, 7.6, ring2));
    const a = t * Math.PI / 24;
    front(() => rod([-1, 13.5, 10.5], [-1, 14.6, 10.5], 6, 5.6, dark, (x, y, z, nx, ny, nz) => {
      if (nz < 0.9) return ring;
      const r = Math.hypot(x, y);
      if (Math.hypot(x - 2.3 * Math.cos(a - 2.4), y - 2.3 * Math.sin(a - 2.4)) < 1.4) return flat("#ffffff");
      if (Math.hypot(x - 1.8, y - 1.8) < 0.9) return flat("#c6ecff");
      if (r > 4.6) return flat("#241f45");
      if (r > 3) return flat("#2458b0");
      return flat(x + y > 1 ? "#55a8ee" : r > 1.4 ? "#1c3478" : "#141c48");
    }));
    const led = 0.5 - 0.5 * Math.cos(t * Math.PI / 12);
    ball(17, 7.2, 22.8, 1.6, 1.2, 1.6, flat(led > 0.66 ? "#bfe8ff" : led > 0.33 ? "#49b4ff" : "#2470d8"));
    twinkle(t, 6, -4, 15, 14, hex("#7fd0ff"));
    if (flash) {
      const [x, y] = scr(-12.5, 7.6, 18), r = [6, 11, 10, 7, 4][t - 30], gold = hex("#ffb52e"), pale = hex("#fff2a8");
      for (let k = 2; k <= r; k++) {
        const c = k < r * 0.6 ? WHITE : pale;
        dot(x - k, y, c, gold); dot(x + k, y, c, gold); dot(x, y - k, c, gold); dot(x, y + k, c, gold);
        if (k < r * 0.65) for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + u * k, y + v * k, pale, gold);
      }
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) dot(x + i, y + j, WHITE, gold);
    }
  }

  return function (frame = 0) {
    const t = mod(Math.floor(frame), N);
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_digital_camera_iso;
},
function(){
const dev_microphone_usb_iso = (() => {
  // 配信用コンデンサマイク　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48, OX = 46, OY = 64, K = 1.08;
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

  const black = ramp("#4a4666", 0.55), base1 = ramp("#55516f", 0.55), gold = ramp("#e9b53f", 0.55), meshA = ramp("#b9bdd4", 0.55), meshB = ramp("#4d4a6b", 0.5), metal = ramp("#a7adc8", 0.55);
  const popA = ramp("#6d6a8c", 0.4), popB = ramp("#312d48", 0.4);

  function still() {
    prism(0, 0, 4.2, oval(0, 1, 13.5, 11, 28), base1, (x, y, z, nx, ny, nz) => (nz > 0.9 && Math.abs(Math.hypot(x / 13.5, (y - 1) / 11) - 0.62) < 0.07 ? metal : base1), 2);
    front(() => cyl(0, 0, 4, 16, 2.6, 2.4, metal));
    // U字の支持アーム
    front(() => chain([[-11.5, 0, 28], [-11.5, 0, 20], [-8, 0, 16], [0, 0, 15], [8, 0, 16], [11.5, 0, 20], [11.5, 0, 28]], 1.7, 1.7, black));
    front(() => {
      cyl(0, 0, 18, 31, 8.4, 8.4, black, (x, y, z, nx, ny) => {
        const a = Math.atan2(y, x);
        if (Math.abs(z - 20) < 0.7) return metal;
        return a > 2.05 && a < 2.25 && z > 22 ? ramp("#7d79a0") : black;
      });
      cyl(0, 0, 31, 34.2, 9.6, 9.6, gold, (x, y, z) => (Math.abs(z - 32.6) < 0.45 && mod(Math.atan2(y, x) * 9.6, 3) < 1.4 ? ramp("#b07c22") : gold));
    });
    front(() => ball(0, 0, 40, 9.6, 9.6, 11.5, meshB, (x, y, z) => {
      const a = Math.atan2(y, x) * 9.4;
      const p = mod(a + z, 4.4) < 1.5, q = mod(a - z, 4.4) < 1.5;
      if (Math.abs(z - 41) < 0.8) return metal;
      return p || q ? meshA : meshB;
    }));
    front(() => { for (const s of [-1, 1]) rod([s * 9.5, 0, 27], [s * 13.5, 0, 27], 3, 3, metal, (x, y, z) => (z > 2.6 ? metal : black)); });
  }
  function build(t) {
    const pulse = 0.5 - 0.5 * Math.cos(t * Math.PI / 12);
    ball(-1, 8.6, 27, 1.9, 1.4, 1.9, flat(pulse > 0.66 ? "#ffb0b8" : pulse > 0.33 ? "#ff5a6c" : "#cc2f4c"));
    // ポップガード（手前左）
    front(() => chain([[-3, 2, 5], [-9, 9, 8], [-9, 15, 17], [-6, 16, 23]], 1.3, 1.3, black));
    front(() => rod([-5, 15.4, 31], [-5, 17.2, 31], 9.4, 9.4, black, (x, y, z, nx, ny, nz) => {
      const r = Math.hypot(x, y);
      if (nz < 0.9 || r > 7.4) return black;
      if (r > 6.5) return metal;
      const d = (x - y) * 0.7;
      if (d < -4.2 && r > 4.2) return meshA;
      return (mod(Math.floor(x * 0.9) + Math.floor(y * 0.9), 2)) ? popA : popB;
    }));
    const blue = hex("#31b6ff"), deepBlue = hex("#1a74c6"), [a, b] = scr(0, 0, 40);
    for (let k = 0; k < 3; k++) {
      const p = mod(t + k * 8, 24) / 24, r = 15 + p * 8, span = 0.62 - p * 0.28;
      const c = p < 0.66 ? blue : hex("#8ad8ff");
      arc(a, b, r, 0.12 - span, 0.12 + span, c, p < 0.8 ? deepBlue : 0);
      arc(a, b, r, Math.PI - 0.38 - span, Math.PI - 0.38 + span, c, p < 0.8 ? deepBlue : 0);
    }
    twinkle(t, 14, 2, 7, 47, hex("#b9c4ff"));
  }

  return function (frame = 0) {
    const t = mod(Math.floor(frame), N);
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_microphone_usb_iso;
},
function(){
const street_bus_shelter_iso = (() => {
  // 屋根付きバス停　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48, OX = 40, OY = 60, K = 0.83;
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

  const stone = ramp("#b9b4c6", 0.5), stone2 = ramp("#a7a1b8", 0.5), frame = ramp("#eef0fa", 0.45), wood = ramp("#c98a4a", 0.55), woodLine = ramp("#93582f", 0.55);
  const leg = ramp("#5c5a78"), glass = ramp("#a9dcf6", 0.25), glassHi = ramp("#e6f8ff", 0.2), roof = ramp("#4fb4ee", 0.4), roofHi = ramp("#c4ecff", 0.25), roofRib = ramp("#f2f6ff", 0.35);
  const paper = flat("#fbf8ee"), red = flat("#e8505c"), green = flat("#35b36a"), blue = flat("#2f7fd8"), white = flat("#ffffff"), ink = flat("#46435f");

  function still() {
    prism(0, 0, 2.6, rrect(0, 0, 25, 13, 2), stone, (x, y, z, nx, ny, nz) => (nz > 0.9 && (mod(x + 2, 10) < 1 || mod(y + 1, 9) < 1) ? stone2 : stone), 0.8);
    box(-22.6, -20.4, -10.2, -8, 2.6, 43, frame);
    box(20.4, 22.6, -10.2, -8, 2.6, 43, frame);
  }
  function build(t) {
    const sweep = mod(t * 2, 96) - 40;
    const sheen = d => d > 0 && d < 3;
    // 背面のガラス壁と路線図
    box(-20.4, 20.4, -9.6, -8.6, 5, 42, glass, (x, y, z, nx, ny) => {
      if (ny < 0.9) return frame;
      if (z < 6.4 || z > 40.4 || Math.abs(x + 7) < 0.7 || Math.abs(x - 7) < 0.7) return frame;
      if (x > -19 && x < -10.5 && z > 11 && z < 29) {
        if (Math.abs(x + z * 0.4 - (-6)) < 0.8) return red;
        if (Math.abs(z - 22 + Math.max(0, x + 15) * 1.1) < 0.8) return green;
        if (Math.hypot(x + 17, z - 25) < 1.4 || Math.hypot(x + 13, z - 15) < 1.4) return blue;
        return paper;
      }
      const d = x + z * 0.9;
      return mod(d, 22) < 2.5 || (mod(d, 22) > 4 && mod(d, 22) < 5) ? glassHi : glass;
    });
    // ベンチ
    front(() => {
      for (const x of [-7, 14]) box(x - 1, x + 1, -5, -2.6, 2.6, 9.6, leg);
      box(-11, 18, -7.6, -0.5, 9.6, 12.2, wood, (x, y, z, nx, ny, nz) => (nz > 0.9 && Math.abs(y + 4) < 0.6 ? woodLine : sheen(x + y - sweep) && (nz > 0.9 || ny > 0.9) ? ramp("#e6ab66", 0.5) : wood));
      box(-11, 18, -8.4, -6.8, 15, 21, wood, (x, y, z, nx, ny) => (ny > 0.9 && Math.abs(z - 18) < 0.5 ? woodLine : sheen(x - sweep + z * 0.3) && ny > 0.9 ? ramp("#e6ab66", 0.5) : wood));
    });
    front(() => {
      box(-22.6, -20.4, 1, 3.2, 2.6, 43, frame);
      box(20.4, 22.6, 1, 3.2, 2.6, 43, frame);
    });
    // 青い透明屋根
    front(() => {
      prism(0, 43, 44.6, rrect(0, -4, 25.5, 8.5, 2.5), frame);
      prism(0, 44.6, 47.4, rrect(0, -4, 25.5, 8.5, 2.5), roof, (x, y, z, nx, ny, nz) => {
        if (nz < 0.5) return roof;
        const edge = Math.min(25.5 - Math.abs(x), 8.5 - Math.abs(y + 4));
        if (edge < 2.4) return roofRib;
        if (Math.abs(x + 8.5) < 0.8 || Math.abs(x - 8.5) < 0.8) return roofRib;
        const d = mod(x + y * 1.3 - sweep * 1.2, 44);
        return d < 4 || (d > 6 && d < 7.4) ? roofHi : roof;
      }, 1.6);
    });
    // 丸い停留所サイン
    front(() => rod([22, 3.4, 30], [22, 5, 30], 5.8, 5.8, frame, (x, y, z, nx, ny, nz) => {
      const r = Math.hypot(x, y);
      if (nz < 0.9 || r > 4.7) return frame;
      // 局所 y は下向き
      if (Math.abs(x) < 2.8 && y > -2.8 && y < 1.8) return y < -0.4 && y > -2 && Math.abs(x) > 0.4 && Math.abs(x) < 2.1 ? blue : white;
      if (y >= 1.8 && y < 3 && Math.abs(Math.abs(x) - 1.7) < 0.8) return white;
      return blue;
    }));
    twinkle(t, 12, -16, 3, 48, hex("#5bbcf2"));
    twinkle(t, 34, 18, 0, 48, hex("#5bbcf2"));
  }

  return function (frame = 0) {
    const t = mod(Math.floor(frame), N);
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_bus_shelter_iso;
},
function(){
const street_zebra_sign_iso = (() => {
  // 横断旗ボックス　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48, OX = 46, OY = 64, K = 0.91;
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

  const pole = ramp("#b4b2c2", 0.55), poleLine = ramp("#8f8ca3", 0.5), band = ramp("#716e8c"), yellow = ramp("#f5c426", 0.52), yellowDk = ramp("#c99412", 0.5);
  const inside = ramp("#5b4620"), white = ramp("#fbfaf2", 0.35), ink = flat("#2c2740"), stick = ramp("#c99a62", 0.5), cloth = ramp("#ffd21e", 0.48), cloth2 = ramp("#ffdf45", 0.46), red = ramp("#e8414f", 0.55);
  const leaf = ramp("#4aa85a", 0.55), paving = ramp("#b7b1c4", 0.5);

  function still() {
    prism(0, 0, 2.4, oval(1, 3, 13, 12, 24), paving, null, 1);
    for (const [x, y, h] of [[-8, 5, 8], [-6, 7, 6], [-9.5, 7.5, 5], [11, -1, 6], [10, 2, 8]]) {
      front(() => rod([x, y, 2], [x + (x < 0 ? -1.4 : 1.4), y, 2 + h], 1.3, 0.35, leaf));
    }
    cyl(-1, -1, 2, 58, 4.6, 4.2, pole, (x, y, z) => (mod(z, 17) < 0.9 ? poleLine : pole));
    cyl(-1, -1, 58, 60, 5, 4, band);
    front(() => { cyl(-1, -1, 19, 21.6, 5.4, 5.4, band); cyl(-1, -1, 30, 32.6, 5.4, 5.4, band); });
    // 旗入れの黄色い箱
    front(() => prism(0, 16, 32, rrect(2.5, 8.6, 9.5, 5.8, 1.6), yellow, (x, y, z, nx, ny, nz) => {
      const u = x - 2.5;
      if (nz > 0.9) return Math.abs(u) < 7.8 && Math.abs(y - 8.6) < 4.2 ? inside : white;
      if (ny > 0.9) {
        if (Math.abs(u) < 6.4 && z > 17.6 && z < 29.6) {
          // 歩く人の記号と横断歩道
          if (Math.hypot(u - 0.6, z - 27.2) < 1.35) return ink;
          const seg = (ax, az, bx, bz) => {
            const dx = bx - ax, dz = bz - az, k = Math.max(0, Math.min(1, ((u - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
            return Math.hypot(u - ax - dx * k, z - az - dz * k) < 0.8;
          };
          if (seg(0.3, 25.4, -0.3, 22.4) || seg(-0.3, 22.4, -2.6, 19.8) || seg(-0.3, 22.4, 1.6, 20.9) || seg(1.6, 20.9, 2, 19.6) || seg(0, 24.6, -2.4, 23) || seg(0, 24.6, 2.6, 23.4)) return ink;
          if (z < 19.2 && mod(u + 1, 3) < 1.6) return ink;
          return white;
        }
        if (z > 30.6) return yellowDk;
      }
      if (nx > 0.9 && Math.abs(y - 8.6) < 0.6 && z < 29) return yellowDk;
      return yellow;
    }, 0.9));
  }
  function build(t) {
    const flag = (root, tip, dir, phase) => {
      front(() => {
        rod(root, tip, 1.15, 1.15, stick);
        ball(tip[0], tip[1], tip[2] + 1.4, 2, 2, 2, red);
      });
      const wave = u => 2.1 * Math.sin(u * 5.2 - t * Math.PI / 8 + phase) * (0.25 + u);
      front(() => grp(() => {
        const n = 6, len = 18;
        for (let i = 0; i < n; i++) {
          const pts = [];
          for (const u of [i / n, (i + 1) / n]) {
            const w = wave(u), cx = tip[0] + dir * u * len * 0.72 + w * 0.6, cy = tip[1] - dir * u * len * 0.52 + w * 0.6;
            const droop = u * 2.2 - 0.9 * Math.sin(u * 5 - t * Math.PI / 8 + phase) * u;
            for (const [z, o] of [[tip[2] - 0.6 - droop, 0], [tip[2] - 12.5 - droop * 0.7, 0]]) {
              pts.push([cx, cy + o, z], [cx + 0.7, cy + 0.9, z]);
            }
          }
          const slope = wave((i + 1) / n) - wave(i / n);
          hull(pts, slope > 0.35 ? cloth2 : slope < -0.6 ? ramp("#eab410", 0.5) : cloth);
        }
      }, true));
    };
    flag([0, 8.6, 31], [-5.5, 9.5, 52], -1, 0);
    flag([6, 8.6, 31], [11, 8, 47], 1, 2.2);
    twinkle(t, 8, -7, 14, 32, hex("#f5c426"));
    twinkle(t, 30, 11, 14, 22, hex("#f5c426"));
  }

  return function (frame = 0) {
    const t = mod(Math.floor(frame), N);
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_zebra_sign_iso;
}
]);
