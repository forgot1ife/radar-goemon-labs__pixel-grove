window.pixelBatch("8471-iso",[
function(){
const animal_superb_fairywren_iso = (() => {
  // 瑠璃色の頭羽が輝く極小の青い小鳥　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 47, OY = 42, K = 0.83;
  // 2:1アイソメ（sx = OX + x - y, sy = OY + (x + y) / 2 - z）。画素ごとに視線(1,1,1)を立体へ当てて上面・左面・右面を塗り分ける
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const buf = new Uint32Array(img.data.buffer);
  const AREA = size * size, TAU = Math.PI * 2;
  const col = new Uint32Array(AREA), lin = new Uint32Array(AREA), top = new Uint32Array(AREA);
  const dep = new Float64Array(AREA), oid = new Int32Array(AREA), fc = new Uint8Array(AREA);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const hex = h => pack(rgb(h));
  // 暗→明の5段。影は紫寄り、光は暖色寄り
  const memo = new Map();
  function ramp(h, dk = 0.55) {
    const id = h + dk, old = memo.get(id);
    if (old) return old;
    const b = rgb(h), D = [44, 14, 62], L = [255, 248, 228];
    const made = [mix(b, D, dk), mix(b, D, dk * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.6)].map(pack);
    memo.set(id, made);
    return made;
  }
  const flat = h => { const c = hex(h); return [c, c, c, c, c]; };
  const INK = hex("#251728"), WHITE = hex("#ffffff");

  const mv = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  // 任意軸まわりの回転
  function rot(ax, ay, az, a) {
    const l = Math.hypot(ax, ay, az), x = ax / l, y = ay / l, z = az / l, c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

  let prims = [], after = [], GM = null, GT = null, nid = 0, gid = 0;
  function add(k, c, R, s, e, mat) {
    let M = R, C = c;
    if (GM) { M = R ? mm(GM, R) : GM; C = add3(mv(GM, c), GT); }
    prims.push({ k, c: C, M, s, e, mat, far: 0, id: gid || ++nid });
  }
  function group(M, pivot, move, fn) {
    const g = GM, t = GT, mp = mv(M, pivot);
    const lt = [pivot[0] + move[0] - mp[0], pivot[1] + move[1] - mp[1], pivot[2] + move[2] - mp[2]];
    if (g) { GT = add3(mv(g, lt), t); GM = mm(g, M); } else { GM = M; GT = lt; }
    fn(); GM = g; GT = t;
  }
  function one(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }
  function box(x, y, z, a, b, c, mat, R) {
    add(0, [x, y, z], R, [1, 0, 0, a, -1, 0, 0, a, 0, 1, 0, b, 0, -1, 0, b, 0, 0, 1, c, 0, 0, -1, c], [a, b, c], mat);
  }
  // 凸多角形の角柱。axis 2: xy面を上下に押し出す / 1: xz面をy方向 / 0: yz面をx方向
  function prism(pts, axis, x, y, z, h, mat, R) {
    const pl = [], n = pts.length;
    let area = 0, ea = 0, eb = 0;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      area += p[0] * q[1] - q[0] * p[1];
      ea = Math.max(ea, Math.abs(p[0]));
      eb = Math.max(eb, Math.abs(p[1]));
    }
    const sg = area < 0 ? -1 : 1;
    const put = (a, b, w, d) => pl.push(...(axis === 2 ? [a, b, w, d] : axis === 1 ? [a, w, b, d] : [w, a, b, d]));
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = sg * ey / l, b = -sg * ex / l;
      put(a, b, 0, a * p[0] + b * p[1]);
    }
    put(0, 0, 1, h); put(0, 0, -1, h);
    add(0, [x, y, z], R, pl, axis === 2 ? [ea, eb, h] : axis === 1 ? [ea, h, eb] : [h, ea, eb], mat);
  }
  function ell(x, y, z, rx, ry, rz, mat, R) { add(1, [x, y, z], R, [rx, ry, rz], [rx, ry, rz], mat); }
  const ball = (p, r, mat) => ell(p[0], p[1], p[2], r, r, r, mat);
  function cone(x, y, z0, z1, r0, r1, mat) {
    const h = (z1 - z0) / 2;
    add(2, [x, y, (z0 + z1) / 2], null, [h, r0, r1], [Math.max(r0, r1), Math.max(r0, r1), h], mat);
  }
  // 2点を結ぶ円柱・円すい
  function rod(p, q, r0, r1, mat) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(d[0], d[1], d[2]), h = l / 2;
    const w = [d[0] / l, d[1] / l, d[2] / l];
    let R = null;
    if (w[2] < -0.999) R = rot(1, 0, 0, Math.PI);
    else if (w[2] < 0.999) R = rot(-w[1], w[0], 0, Math.acos(w[2]));
    add(2, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], R, [h, r0, r1], [Math.max(r0, r1), Math.max(r0, r1), h], mat);
  }
  // 中空の円筒（輪・ふち・器）
  function tube(x, y, z0, z1, ro, ri, mat, R) {
    const h = (z1 - z0) / 2;
    add(3, [x, y, (z0 + z1) / 2], R, [h, ro, ri], [ro, ro, h], mat);
  }
  // 点列に沿った丸ひも
  function wire(pts, r, mat) {
    one(() => {
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / Math.max(1, r * 0.9)));
        for (let j = i > 1 ? 1 : 0; j <= n; j++) {
          const k = j / n;
          ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r, mat);
        }
      }
    });
  }

  let hs = 0, nx = 0, ny = 0, nz = 0, lx = 0, ly = 0, lz = 0;
  function hit(p, X0, Y0) {
    const M = p.M, c = p.c, ax = X0 - c[0], ay = Y0 - c[1], az = -c[2];
    let ox = ax, oy = ay, oz = az, dx = 1, dy = 1, dz = 1;
    if (M) {
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    const s = p.s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      for (let i = 0; i < s.length; i += 4) {
        const den = s[i] * dx + s[i + 1] * dy + s[i + 2] * dz, num = s[i + 3] - s[i] * ox - s[i + 1] * oy - s[i + 2] * oz;
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; bi = i; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      hs = hi; nx = s[bi]; ny = s[bi + 1]; nz = s[bi + 2];
    } else if (p.k === 1) {
      const x = ox / s[0], y = oy / s[1], z = oz / s[2], u = dx / s[0], v = dy / s[1], w = dz / s[2];
      const A = u * u + v * v + w * w, B = x * u + y * v + z * w, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      nx = (x + hs * u) / s[0]; ny = (y + hs * v) / s[1]; nz = (z + hs * w) / s[2];
      const l = Math.sqrt(nx * nx + ny * ny + nz * nz); nx /= l; ny /= l; nz /= l;
    } else {
      const h = s[0], hollow = p.k === 3;
      const k = hollow ? 0 : (s[2] - s[1]) / (2 * h), mid = hollow ? s[1] : (s[1] + s[2]) / 2, w0 = mid + k * oz;
      const A = dx * dx + dy * dy - k * k * dz * dz, B = ox * dx + oy * dy - k * dz * w0, C = ox * ox + oy * oy - w0 * w0;
      let lo = -1e9, hi = 1e9, za = -1e9, zb = 1e9;
      if (Math.abs(A) < 1e-6) { if (C > 0) return false; }
      else {
        const D = B * B - A * C;
        if (D < 0) return false;
        const q = Math.sqrt(D);
        lo = (-B - q) / A; hi = (-B + q) / A;
        if (lo > hi) return false;
      }
      if (Math.abs(dz) > 1e-9) { za = (-h - oz) / dz; zb = (h - oz) / dz; if (za > zb) { const t = za; za = zb; zb = t; } }
      else if (Math.abs(oz) > h) return false;
      const a = Math.max(lo, za), b = Math.min(hi, zb);
      if (b < a) return false;
      hs = b;
      let inner = false;
      if (hollow) {
        const E = ox * dx + oy * dy, F = ox * ox + oy * oy - s[2] * s[2], D = E * E - A * F;
        if (D > 0 && A > 1e-6) {
          const ia = (-E - Math.sqrt(D)) / A, ib = (-E + Math.sqrt(D)) / A;
          if (b > ia && b < ib) { if (ia < a) return false; hs = ia; inner = true; }
        }
      }
      if (inner) { nx = -(ox + hs * dx) / s[2]; ny = -(oy + hs * dy) / s[2]; nz = 0; }
      else if (zb <= hi) { nx = 0; ny = 0; nz = dz > 0 ? 1 : -1; }
      else {
        const x = ox + hs * dx, y = oy + hs * dy, r = Math.sqrt(x * x + y * y) || 1, l = Math.sqrt(1 + k * k);
        nx = x / r / l; ny = y / r / l; nz = -k / l;
      }
    }
    lx = ox + hs * dx; ly = oy + hs * dy; lz = oz + hs * dz;
    return true;
  }

  function sc(p) { return [Math.floor(OX + K * (p[0] - p[1])), Math.floor(OY + K * ((p[0] + p[1]) / 2 - p[2])), p[0] + p[1] + p[2]]; }
  function px(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function seen(x, y, d) { const i = y * size + x; return !col[i] || dep[i] <= d; }
  // 3D線。手前の立体には隠れる
  function seg(p, q, c, tol = 3) {
    after.push(() => {
      const a = sc(p), b = sc(q), n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
        if (seen(x, y, a[2] + (b[2] - a[2]) * i / n + tol)) px(x, y, c);
      }
    });
  }
  // 表面に貼る小さなドット絵
  function stamp(p, rows, pal, tol = 4) {
    after.push(() => {
      const a = sc(p), w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const ch = rows[j][i], x = a[0] - (w >> 1) + i, y = a[1] - (h >> 1) + j;
        if (ch !== "." && seen(x, y, a[2] + tol)) px(x, y, pal[ch]);
      }
    });
  }
  // 画面座標の点群に縁を付けて置く（粒・きらめき・湯気）
  function blob(cells, fill, edge) {
    after.push(() => {
      for (const [x, y] of cells) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const a = x + i, b = y + j;
        if (a >= 1 && b >= 1 && a < size - 1 && b < size - 1 && !buf[b * size + a]) buf[b * size + a] = edge;
      }
      for (const [x, y, c] of cells) px(x, y, c || fill);
    });
  }
  function star(x, y, r, c = hex("#ffd94a")) {
    if (r < 1) return;
    const cells = [[x, y, WHITE]];
    for (let k = 1; k <= r; k++) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) cells.push([x + i * k, y + j * k, k === r ? c : WHITE]);
    blob(cells, c, INK);
  }
  // 周期 N のうち at から8コマだけ光る星
  function twinkle(t, at, x, y, c) { const d = (t - at + N) % N; if (d < 8) star(x, y, [1, 1, 2, 3, 3, 2, 1, 1][d], c); }
  function mote(x, y, c, big, edge = INK) {
    x = Math.round(x); y = Math.round(y);
    blob(big ? [[x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]] : [[x, y]], c, edge);
  }
  function steam(x, y, h, t, seed) {
    const cells = [];
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(t / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const a = Math.round(x + Math.sin(k * 0.5 - t * Math.PI / 12 + seed) * 1.7);
      cells.push([a, y - k]);
      if (k < h - 4) cells.push([a + 1, y - k]);
    }
    blob(cells, hex("#f6f7ff"), hex("#8f86ab"));
  }

  function render(t) {
    prims = []; after = []; GM = null; GT = null; nid = 0; gid = 0;
    scene(t, t / N * TAU);
    col.fill(0); dep.fill(-1e9); oid.fill(0); fc.fill(0); buf.fill(0);
    // 手前から順に当てると、隠れる画素の計算を省ける
    for (const p of prims) p.far = p.c[0] + p.c[1] + p.c[2] + 1.75 * (p.k === 1 ? Math.max(p.e[0], p.e[1], p.e[2]) : Math.sqrt(p.e[0] * p.e[0] + p.e[1] * p.e[1] + p.e[2] * p.e[2]));
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const c = p.c, m = p.M, q = p.e, bx = OX + K * (c[0] - c[1]), by = OY + K * ((c[0] + c[1]) / 2 - c[2]);
      // 画面の横(1,-1,0)と縦(.5,.5,-1)を立体の座標へ移して半径を測る
      const hx = (m ? m[0] - m[3] : 1) * q[0], hy = (m ? m[1] - m[4] : -1) * q[1], hz = (m ? m[2] - m[5] : 0) * q[2];
      const vx = (m ? (m[0] + m[3]) / 2 - m[6] : 0.5) * q[0], vy = (m ? (m[1] + m[4]) / 2 - m[7] : 0.5) * q[1], vz = (m ? (m[2] + m[5]) / 2 - m[8] : -1) * q[2];
      const round = p.k === 1;
      const rx = 1 + K * (round ? Math.sqrt(hx * hx + hy * hy + hz * hz) : Math.abs(hx) + Math.abs(hy) + Math.abs(hz));
      const ry = 1 + K * (round ? Math.sqrt(vx * vx + vy * vy + vz * vz) : Math.abs(vx) + Math.abs(vy) + Math.abs(vz));
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.far;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (dep[i] >= far) continue;
        const u = (x + 0.5 - OX) / K, v = (y + 0.5 - OY) / K;
        if (!hit(p, v + u / 2, v - u / 2)) continue;
        const d = 2 * v + 3 * hs;
        if (d <= dep[i]) continue;
        const r = typeof p.mat === "function" ? p.mat(lx, ly, lz, nx, ny, nz) : p.mat;
        if (!r) continue;
        let wx = nx, wy = ny, wz = nz;
        if (M) { wx = M[0] * nx + M[1] * ny + M[2] * nz; wy = M[3] * nx + M[4] * ny + M[5] * nz; wz = M[6] * nx + M[7] * ny + M[8] * nz; }
        const l = -0.22 * wx + 0.48 * wy + 0.85 * wz;
        dep[i] = d; oid[i] = p.id;
        col[i] = r[l > 0.95 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.4 ? 1 : 0];
        lin[i] = r[0]; top[i] = r[4];
        fc[i] = wz > 0.9 ? 1 : 2;
      }
    }
    // 立体の境目は濃い線、上面の手前の稜線は明るい線
    for (let y = 1; y < size - 1; y++) for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (!col[i]) continue;
      let c = col[i];
      if (fc[i] === 1 && fc[i + size] === 2 && oid[i + size] === oid[i]) c = top[i];
      for (const j of [i - 1, i + 1, i - size, i + size]) {
        if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 3.5) { c = lin[j]; break; }
      }
      buf[i] = c;
    }
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = y * size + x;
      if (!col[i] && ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size]))) buf[i] = INK;
    }
    for (const fn of after) fn();
    ctx.putImageData(img, 0, 0);
  }

  const cobalt = ramp("#1f6cf0"), sky = ramp("#62c8ff", 0.45), navy = ramp("#1a2450", 0.5), black = ramp("#181428", 0.4), brown = ramp("#8a5c44"), brownL = ramp("#b58664"), belly = ramp("#f2ede8", 0.35);
  const tail = ramp("#2258d8"), leg = ramp("#6a4434"), bark = ramp("#8a5a34"), bark2 = ramp("#6c4028"), leaf = ramp("#4cae4a"), vein = ramp("#96d45c"), beak = ramp("#2c2438", 0.4);
  function scene(t, p) {
    // 枝
    rod([-19, 13, -25], [19, -9, -22], 3.8, 3.2, (x, y, z) => Math.sin(Math.atan2(y, x) * 4 + z * 0.45) > 0.6 ? bark2 : bark);
    rod([9, -3, -22], [19, 6, -19], 1.8, 1.2, bark);
    for (const [x, y, z, a] of [[23, 8, -18, 0.6], [-22, 17, -23, -0.7]]) ell(x, y, z, 6.4, 4, 1.4, (lx, ly) => Math.abs(ly) < 0.6 ? vein : leaf, rot(0.2, 0.3, 1, a));
    const u = t % 24, hop = u < 10 ? Math.sin(u / 10 * Math.PI) * 4.5 : 0;
    const flick = Math.sin(p * 4) * 0.16;
    const B = [0, 0, -9 + hop];
    for (const s of [-4, 4]) {
      const foot = [B[0] + s, B[1] - s * 0.6 + 1, -20.5 + hop * 0.75];
      rod([B[0] + s * 0.7, B[1] - s * 0.4, B[2] - 7], foot, 0.9, 0.9, leg);
      rod([foot[0] - 1, foot[1] - 1, foot[2]], [foot[0] + 2.4, foot[1] + 2.4, foot[2] - 0.8], 0.9, 0.7, leg);
    }
    // ぴんと立てた長い尾
    group(rot(1, 0, 0, flick), [0, -8, B[2]], [0, 0, 0], () => {
      one(() => {
        rod([0, -8, B[2] + 1], [1, -17, B[2] + 18], 3.4, 4, tail);
        rod([1, -17, B[2] + 18], [2, -20, B[2] + 33], 4, 3, (x, y, z) => ((z + 50) % 6) < 1.3 ? navy : tail);
        ell(2, -20, B[2] + 33, 3, 3, 3.4, sky);
      });
    });
    ell(B[0], B[1], B[2], 10, 12, 9.6, (x, y, z) => {
      if (z < 0.5 && y > -6) return belly;
      if (y > 8 && z < 4) return navy;
      return y < -6 ? brown : brownL;
    });
    // 翼
    const wing = hop > 1 ? -0.5 : 0;
    for (const s of [-1, 1]) ell(B[0] + s * 8.6, B[1] - 3, B[2] + 1, 2.8, 8.6, 5, (x, y, z) => Math.sin(y * 1.4 - z * 0.7) > 0.7 && y < 1 ? ramp("#5c3a2c") : brown, mm(rot(1, 0, 0, -0.35), rot(0, 1, 0, s * wing)));
    // 頭
    const H = [0.5, 8, B[2] + 13 + Math.sin(p * 2) * 0.6];
    ball(H, 10, (x, y, z) => {
      if (z < -3.4 && y > 0) return black;
      if (z > -2.4 && z < 3.4 && y > -3) return (z > -0.4 && z < 2.4 && y < 1.5) || y > 9 ? black : sky;
      if (z > 4.4) return sky;
      if (y < -5 && z < 3) return black;
      if (z <= -1.6 && y > -4) return z < -5.5 ? navy : sky;
      return cobalt;
    });
    rod([H[0], H[1] + 8.6, H[2] - 0.5], [H[0], H[1] + 16, H[2] - 2], 2.6, 0.4, beak);
    const blink = t > 33 && t < 37;
    for (const [ex, ey] of [[7.6, 6], [-2.6, 9.6]]) stamp([H[0] + ex, H[1] + ey, H[2] + 1], blink ? ["....", "KKKK"] : [".KK.", "KWKK", "KKKK", ".KK."], { K: INK, W: WHITE }, 5);
    twinkle(t, 4, 17, 18, hex("#7cc8ff")); twinkle(t, 27, 64, 56, hex("#7cc8ff"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return animal_superb_fairywren_iso;
},
function(){
const food_greek_loukoumades_iso = (() => {
  // 蜂蜜と胡桃が輝く黄金の丸揚げ菓子　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 40, OY = 45, K = 0.8;
  // 2:1アイソメ（sx = OX + x - y, sy = OY + (x + y) / 2 - z）。画素ごとに視線(1,1,1)を立体へ当てて上面・左面・右面を塗り分ける
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const buf = new Uint32Array(img.data.buffer);
  const AREA = size * size, TAU = Math.PI * 2;
  const col = new Uint32Array(AREA), lin = new Uint32Array(AREA), top = new Uint32Array(AREA);
  const dep = new Float64Array(AREA), oid = new Int32Array(AREA), fc = new Uint8Array(AREA);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const hex = h => pack(rgb(h));
  // 暗→明の5段。影は紫寄り、光は暖色寄り
  const memo = new Map();
  function ramp(h, dk = 0.55) {
    const id = h + dk, old = memo.get(id);
    if (old) return old;
    const b = rgb(h), D = [44, 14, 62], L = [255, 248, 228];
    const made = [mix(b, D, dk), mix(b, D, dk * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.6)].map(pack);
    memo.set(id, made);
    return made;
  }
  const flat = h => { const c = hex(h); return [c, c, c, c, c]; };
  const INK = hex("#251728"), WHITE = hex("#ffffff");

  const mv = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  // 任意軸まわりの回転
  function rot(ax, ay, az, a) {
    const l = Math.hypot(ax, ay, az), x = ax / l, y = ay / l, z = az / l, c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

  let prims = [], after = [], GM = null, GT = null, nid = 0, gid = 0;
  function add(k, c, R, s, e, mat) {
    let M = R, C = c;
    if (GM) { M = R ? mm(GM, R) : GM; C = add3(mv(GM, c), GT); }
    prims.push({ k, c: C, M, s, e, mat, far: 0, id: gid || ++nid });
  }
  function group(M, pivot, move, fn) {
    const g = GM, t = GT, mp = mv(M, pivot);
    const lt = [pivot[0] + move[0] - mp[0], pivot[1] + move[1] - mp[1], pivot[2] + move[2] - mp[2]];
    if (g) { GT = add3(mv(g, lt), t); GM = mm(g, M); } else { GM = M; GT = lt; }
    fn(); GM = g; GT = t;
  }
  function one(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }
  function box(x, y, z, a, b, c, mat, R) {
    add(0, [x, y, z], R, [1, 0, 0, a, -1, 0, 0, a, 0, 1, 0, b, 0, -1, 0, b, 0, 0, 1, c, 0, 0, -1, c], [a, b, c], mat);
  }
  // 凸多角形の角柱。axis 2: xy面を上下に押し出す / 1: xz面をy方向 / 0: yz面をx方向
  function prism(pts, axis, x, y, z, h, mat, R) {
    const pl = [], n = pts.length;
    let area = 0, ea = 0, eb = 0;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      area += p[0] * q[1] - q[0] * p[1];
      ea = Math.max(ea, Math.abs(p[0]));
      eb = Math.max(eb, Math.abs(p[1]));
    }
    const sg = area < 0 ? -1 : 1;
    const put = (a, b, w, d) => pl.push(...(axis === 2 ? [a, b, w, d] : axis === 1 ? [a, w, b, d] : [w, a, b, d]));
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = sg * ey / l, b = -sg * ex / l;
      put(a, b, 0, a * p[0] + b * p[1]);
    }
    put(0, 0, 1, h); put(0, 0, -1, h);
    add(0, [x, y, z], R, pl, axis === 2 ? [ea, eb, h] : axis === 1 ? [ea, h, eb] : [h, ea, eb], mat);
  }
  function ell(x, y, z, rx, ry, rz, mat, R) { add(1, [x, y, z], R, [rx, ry, rz], [rx, ry, rz], mat); }
  const ball = (p, r, mat) => ell(p[0], p[1], p[2], r, r, r, mat);
  function cone(x, y, z0, z1, r0, r1, mat) {
    const h = (z1 - z0) / 2;
    add(2, [x, y, (z0 + z1) / 2], null, [h, r0, r1], [Math.max(r0, r1), Math.max(r0, r1), h], mat);
  }
  // 2点を結ぶ円柱・円すい
  function rod(p, q, r0, r1, mat) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(d[0], d[1], d[2]), h = l / 2;
    const w = [d[0] / l, d[1] / l, d[2] / l];
    let R = null;
    if (w[2] < -0.999) R = rot(1, 0, 0, Math.PI);
    else if (w[2] < 0.999) R = rot(-w[1], w[0], 0, Math.acos(w[2]));
    add(2, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], R, [h, r0, r1], [Math.max(r0, r1), Math.max(r0, r1), h], mat);
  }
  // 中空の円筒（輪・ふち・器）
  function tube(x, y, z0, z1, ro, ri, mat, R) {
    const h = (z1 - z0) / 2;
    add(3, [x, y, (z0 + z1) / 2], R, [h, ro, ri], [ro, ro, h], mat);
  }
  // 点列に沿った丸ひも
  function wire(pts, r, mat) {
    one(() => {
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / Math.max(1, r * 0.9)));
        for (let j = i > 1 ? 1 : 0; j <= n; j++) {
          const k = j / n;
          ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r, mat);
        }
      }
    });
  }

  let hs = 0, nx = 0, ny = 0, nz = 0, lx = 0, ly = 0, lz = 0;
  function hit(p, X0, Y0) {
    const M = p.M, c = p.c, ax = X0 - c[0], ay = Y0 - c[1], az = -c[2];
    let ox = ax, oy = ay, oz = az, dx = 1, dy = 1, dz = 1;
    if (M) {
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    const s = p.s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      for (let i = 0; i < s.length; i += 4) {
        const den = s[i] * dx + s[i + 1] * dy + s[i + 2] * dz, num = s[i + 3] - s[i] * ox - s[i + 1] * oy - s[i + 2] * oz;
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; bi = i; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      hs = hi; nx = s[bi]; ny = s[bi + 1]; nz = s[bi + 2];
    } else if (p.k === 1) {
      const x = ox / s[0], y = oy / s[1], z = oz / s[2], u = dx / s[0], v = dy / s[1], w = dz / s[2];
      const A = u * u + v * v + w * w, B = x * u + y * v + z * w, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      nx = (x + hs * u) / s[0]; ny = (y + hs * v) / s[1]; nz = (z + hs * w) / s[2];
      const l = Math.sqrt(nx * nx + ny * ny + nz * nz); nx /= l; ny /= l; nz /= l;
    } else {
      const h = s[0], hollow = p.k === 3;
      const k = hollow ? 0 : (s[2] - s[1]) / (2 * h), mid = hollow ? s[1] : (s[1] + s[2]) / 2, w0 = mid + k * oz;
      const A = dx * dx + dy * dy - k * k * dz * dz, B = ox * dx + oy * dy - k * dz * w0, C = ox * ox + oy * oy - w0 * w0;
      let lo = -1e9, hi = 1e9, za = -1e9, zb = 1e9;
      if (Math.abs(A) < 1e-6) { if (C > 0) return false; }
      else {
        const D = B * B - A * C;
        if (D < 0) return false;
        const q = Math.sqrt(D);
        lo = (-B - q) / A; hi = (-B + q) / A;
        if (lo > hi) return false;
      }
      if (Math.abs(dz) > 1e-9) { za = (-h - oz) / dz; zb = (h - oz) / dz; if (za > zb) { const t = za; za = zb; zb = t; } }
      else if (Math.abs(oz) > h) return false;
      const a = Math.max(lo, za), b = Math.min(hi, zb);
      if (b < a) return false;
      hs = b;
      let inner = false;
      if (hollow) {
        const E = ox * dx + oy * dy, F = ox * ox + oy * oy - s[2] * s[2], D = E * E - A * F;
        if (D > 0 && A > 1e-6) {
          const ia = (-E - Math.sqrt(D)) / A, ib = (-E + Math.sqrt(D)) / A;
          if (b > ia && b < ib) { if (ia < a) return false; hs = ia; inner = true; }
        }
      }
      if (inner) { nx = -(ox + hs * dx) / s[2]; ny = -(oy + hs * dy) / s[2]; nz = 0; }
      else if (zb <= hi) { nx = 0; ny = 0; nz = dz > 0 ? 1 : -1; }
      else {
        const x = ox + hs * dx, y = oy + hs * dy, r = Math.sqrt(x * x + y * y) || 1, l = Math.sqrt(1 + k * k);
        nx = x / r / l; ny = y / r / l; nz = -k / l;
      }
    }
    lx = ox + hs * dx; ly = oy + hs * dy; lz = oz + hs * dz;
    return true;
  }

  function sc(p) { return [Math.floor(OX + K * (p[0] - p[1])), Math.floor(OY + K * ((p[0] + p[1]) / 2 - p[2])), p[0] + p[1] + p[2]]; }
  function px(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function seen(x, y, d) { const i = y * size + x; return !col[i] || dep[i] <= d; }
  // 3D線。手前の立体には隠れる
  function seg(p, q, c, tol = 3) {
    after.push(() => {
      const a = sc(p), b = sc(q), n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
        if (seen(x, y, a[2] + (b[2] - a[2]) * i / n + tol)) px(x, y, c);
      }
    });
  }
  // 表面に貼る小さなドット絵
  function stamp(p, rows, pal, tol = 4) {
    after.push(() => {
      const a = sc(p), w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const ch = rows[j][i], x = a[0] - (w >> 1) + i, y = a[1] - (h >> 1) + j;
        if (ch !== "." && seen(x, y, a[2] + tol)) px(x, y, pal[ch]);
      }
    });
  }
  // 画面座標の点群に縁を付けて置く（粒・きらめき・湯気）
  function blob(cells, fill, edge) {
    after.push(() => {
      for (const [x, y] of cells) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const a = x + i, b = y + j;
        if (a >= 1 && b >= 1 && a < size - 1 && b < size - 1 && !buf[b * size + a]) buf[b * size + a] = edge;
      }
      for (const [x, y, c] of cells) px(x, y, c || fill);
    });
  }
  function star(x, y, r, c = hex("#ffd94a")) {
    if (r < 1) return;
    const cells = [[x, y, WHITE]];
    for (let k = 1; k <= r; k++) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) cells.push([x + i * k, y + j * k, k === r ? c : WHITE]);
    blob(cells, c, INK);
  }
  // 周期 N のうち at から8コマだけ光る星
  function twinkle(t, at, x, y, c) { const d = (t - at + N) % N; if (d < 8) star(x, y, [1, 1, 2, 3, 3, 2, 1, 1][d], c); }
  function mote(x, y, c, big, edge = INK) {
    x = Math.round(x); y = Math.round(y);
    blob(big ? [[x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]] : [[x, y]], c, edge);
  }
  function steam(x, y, h, t, seed) {
    const cells = [];
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(t / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const a = Math.round(x + Math.sin(k * 0.5 - t * Math.PI / 12 + seed) * 1.7);
      cells.push([a, y - k]);
      if (k < h - 4) cells.push([a + 1, y - k]);
    }
    blob(cells, hex("#f6f7ff"), hex("#8f86ab"));
  }

  function render(t) {
    prims = []; after = []; GM = null; GT = null; nid = 0; gid = 0;
    scene(t, t / N * TAU);
    col.fill(0); dep.fill(-1e9); oid.fill(0); fc.fill(0); buf.fill(0);
    // 手前から順に当てると、隠れる画素の計算を省ける
    for (const p of prims) p.far = p.c[0] + p.c[1] + p.c[2] + 1.75 * (p.k === 1 ? Math.max(p.e[0], p.e[1], p.e[2]) : Math.sqrt(p.e[0] * p.e[0] + p.e[1] * p.e[1] + p.e[2] * p.e[2]));
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const c = p.c, m = p.M, q = p.e, bx = OX + K * (c[0] - c[1]), by = OY + K * ((c[0] + c[1]) / 2 - c[2]);
      // 画面の横(1,-1,0)と縦(.5,.5,-1)を立体の座標へ移して半径を測る
      const hx = (m ? m[0] - m[3] : 1) * q[0], hy = (m ? m[1] - m[4] : -1) * q[1], hz = (m ? m[2] - m[5] : 0) * q[2];
      const vx = (m ? (m[0] + m[3]) / 2 - m[6] : 0.5) * q[0], vy = (m ? (m[1] + m[4]) / 2 - m[7] : 0.5) * q[1], vz = (m ? (m[2] + m[5]) / 2 - m[8] : -1) * q[2];
      const round = p.k === 1;
      const rx = 1 + K * (round ? Math.sqrt(hx * hx + hy * hy + hz * hz) : Math.abs(hx) + Math.abs(hy) + Math.abs(hz));
      const ry = 1 + K * (round ? Math.sqrt(vx * vx + vy * vy + vz * vz) : Math.abs(vx) + Math.abs(vy) + Math.abs(vz));
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.far;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (dep[i] >= far) continue;
        const u = (x + 0.5 - OX) / K, v = (y + 0.5 - OY) / K;
        if (!hit(p, v + u / 2, v - u / 2)) continue;
        const d = 2 * v + 3 * hs;
        if (d <= dep[i]) continue;
        const r = typeof p.mat === "function" ? p.mat(lx, ly, lz, nx, ny, nz) : p.mat;
        if (!r) continue;
        let wx = nx, wy = ny, wz = nz;
        if (M) { wx = M[0] * nx + M[1] * ny + M[2] * nz; wy = M[3] * nx + M[4] * ny + M[5] * nz; wz = M[6] * nx + M[7] * ny + M[8] * nz; }
        const l = -0.22 * wx + 0.48 * wy + 0.85 * wz;
        dep[i] = d; oid[i] = p.id;
        col[i] = r[l > 0.95 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.4 ? 1 : 0];
        lin[i] = r[0]; top[i] = r[4];
        fc[i] = wz > 0.9 ? 1 : 2;
      }
    }
    // 立体の境目は濃い線、上面の手前の稜線は明るい線
    for (let y = 1; y < size - 1; y++) for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (!col[i]) continue;
      let c = col[i];
      if (fc[i] === 1 && fc[i + size] === 2 && oid[i + size] === oid[i]) c = top[i];
      for (const j of [i - 1, i + 1, i - size, i + size]) {
        if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 3.5) { c = lin[j]; break; }
      }
      buf[i] = c;
    }
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = y * size + x;
      if (!col[i] && ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size]))) buf[i] = INK;
    }
    for (const fn of after) fn();
    ctx.putImageData(img, 0, 0);
  }

  const plate = ramp("#f4f6fc", 0.3), rim = ramp("#2a66d8"), dough = ramp("#e8982e", 0.5), dough2 = ramp("#f4b444", 0.45), honey = ramp("#c86a06", 0.45), shine = flat("#ffe9a0"), nut = ramp("#8a5228"), nut2 = ramp("#c88c50", 0.45);
  function puff(x, y, z, r, seed, t) {
    const run = (t / N * 24 + seed * 5) % 24;
    ball([x, y, z], r, (lx, ly, lz) => {
      const a = Math.atan2(ly, lx), drip = r * (0.42 - 0.34 * Math.pow(0.5 + 0.5 * Math.sin(a * 4 + seed * 2), 3));
      if (lz > drip) {
        if (Math.hypot(lx - r * 0.1, ly - r * 0.45, lz - r * 0.85) < r * 0.24) return shine;
        if (Math.abs(lx + ly * 0.4 + lz - run + 10) < 1.1) return ramp("#f0a020", 0.4);
        return honey;
      }
      return Math.sin(lx * 1.7 + seed) * Math.sin(ly * 1.5) * Math.sin(lz * 1.6 + 1) > 0.3 ? dough2 : dough;
    });
  }
  function scene(t, p) {
    cone(0, 0, -20, -16, 20, 27, plate);
    cone(0, 0, -16, -14, 28, 29, (x, y, z, a, b, c) => {
      if (c < 0.9) return rim;
      const d = Math.hypot(x, y), q = Math.atan2(y, x);
      return d > 24.5 ? (Math.sin(q * 20) > 0.85 && d < 27.5 ? plate : rim) : Math.abs(d - 22) < 0.6 ? rim : plate;
    });
    ell(2, 2, -13.6, 18, 18, 0.8, honey);
    const pos = [[-11, -8, -6], [8, -13, -6], [-12, 11, -6], [6, 6, -6], [15, -1, -7], [-2, -4, 7], [1, 1, 19]];
    pos.forEach(([x, y, z], i) => puff(x, y, z, i === 6 ? 8 : 9, i, t));
    // 砕いた胡桃
    for (const [x, y, z, s] of [[4, 3, 27, 2.4], [-2, 0, 26.6, 2], [1, -4, 25.4, 1.8], [8, 11, 2.5, 2.2], [-4, 0, 15, 2], [-9, 13, 3, 2], [17, 1, 1.5, 1.9], [13, 15, -13, 2.2], [-4, 20, -13, 1.8], [3, -5, 15, 1.8]])
      box(x, y, z, s, s * 0.8, s * 0.7, (s * 10 | 0) % 4 ? nut : nut2, rot(0.3, 0.4, 1, x + y));
    steam(30, 27, 14, t, 0); steam(41, 14, 11, t, 2); steam(52, 26, 13, t, 1);
    twinkle(t, 8, 62, 34); twinkle(t, 30, 18, 42);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return food_greek_loukoumades_iso;
},
function(){
const saw_sharpening_taper_file_iso = (() => {
  // のこぎりの歯を目立てする三角ヤスリ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 46, OY = 32, K = 0.69;
  // 2:1アイソメ（sx = OX + x - y, sy = OY + (x + y) / 2 - z）。画素ごとに視線(1,1,1)を立体へ当てて上面・左面・右面を塗り分ける
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const buf = new Uint32Array(img.data.buffer);
  const AREA = size * size, TAU = Math.PI * 2;
  const col = new Uint32Array(AREA), lin = new Uint32Array(AREA), top = new Uint32Array(AREA);
  const dep = new Float64Array(AREA), oid = new Int32Array(AREA), fc = new Uint8Array(AREA);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const hex = h => pack(rgb(h));
  // 暗→明の5段。影は紫寄り、光は暖色寄り
  const memo = new Map();
  function ramp(h, dk = 0.55) {
    const id = h + dk, old = memo.get(id);
    if (old) return old;
    const b = rgb(h), D = [44, 14, 62], L = [255, 248, 228];
    const made = [mix(b, D, dk), mix(b, D, dk * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.6)].map(pack);
    memo.set(id, made);
    return made;
  }
  const flat = h => { const c = hex(h); return [c, c, c, c, c]; };
  const INK = hex("#251728"), WHITE = hex("#ffffff");

  const mv = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  // 任意軸まわりの回転
  function rot(ax, ay, az, a) {
    const l = Math.hypot(ax, ay, az), x = ax / l, y = ay / l, z = az / l, c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

  let prims = [], after = [], GM = null, GT = null, nid = 0, gid = 0;
  function add(k, c, R, s, e, mat) {
    let M = R, C = c;
    if (GM) { M = R ? mm(GM, R) : GM; C = add3(mv(GM, c), GT); }
    prims.push({ k, c: C, M, s, e, mat, far: 0, id: gid || ++nid });
  }
  function group(M, pivot, move, fn) {
    const g = GM, t = GT, mp = mv(M, pivot);
    const lt = [pivot[0] + move[0] - mp[0], pivot[1] + move[1] - mp[1], pivot[2] + move[2] - mp[2]];
    if (g) { GT = add3(mv(g, lt), t); GM = mm(g, M); } else { GM = M; GT = lt; }
    fn(); GM = g; GT = t;
  }
  function one(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }
  function box(x, y, z, a, b, c, mat, R) {
    add(0, [x, y, z], R, [1, 0, 0, a, -1, 0, 0, a, 0, 1, 0, b, 0, -1, 0, b, 0, 0, 1, c, 0, 0, -1, c], [a, b, c], mat);
  }
  // 凸多角形の角柱。axis 2: xy面を上下に押し出す / 1: xz面をy方向 / 0: yz面をx方向
  function prism(pts, axis, x, y, z, h, mat, R) {
    const pl = [], n = pts.length;
    let area = 0, ea = 0, eb = 0;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      area += p[0] * q[1] - q[0] * p[1];
      ea = Math.max(ea, Math.abs(p[0]));
      eb = Math.max(eb, Math.abs(p[1]));
    }
    const sg = area < 0 ? -1 : 1;
    const put = (a, b, w, d) => pl.push(...(axis === 2 ? [a, b, w, d] : axis === 1 ? [a, w, b, d] : [w, a, b, d]));
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = sg * ey / l, b = -sg * ex / l;
      put(a, b, 0, a * p[0] + b * p[1]);
    }
    put(0, 0, 1, h); put(0, 0, -1, h);
    add(0, [x, y, z], R, pl, axis === 2 ? [ea, eb, h] : axis === 1 ? [ea, h, eb] : [h, ea, eb], mat);
  }
  function ell(x, y, z, rx, ry, rz, mat, R) { add(1, [x, y, z], R, [rx, ry, rz], [rx, ry, rz], mat); }
  const ball = (p, r, mat) => ell(p[0], p[1], p[2], r, r, r, mat);
  function cone(x, y, z0, z1, r0, r1, mat) {
    const h = (z1 - z0) / 2;
    add(2, [x, y, (z0 + z1) / 2], null, [h, r0, r1], [Math.max(r0, r1), Math.max(r0, r1), h], mat);
  }
  // 2点を結ぶ円柱・円すい
  function rod(p, q, r0, r1, mat) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(d[0], d[1], d[2]), h = l / 2;
    const w = [d[0] / l, d[1] / l, d[2] / l];
    let R = null;
    if (w[2] < -0.999) R = rot(1, 0, 0, Math.PI);
    else if (w[2] < 0.999) R = rot(-w[1], w[0], 0, Math.acos(w[2]));
    add(2, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], R, [h, r0, r1], [Math.max(r0, r1), Math.max(r0, r1), h], mat);
  }
  // 中空の円筒（輪・ふち・器）
  function tube(x, y, z0, z1, ro, ri, mat, R) {
    const h = (z1 - z0) / 2;
    add(3, [x, y, (z0 + z1) / 2], R, [h, ro, ri], [ro, ro, h], mat);
  }
  // 点列に沿った丸ひも
  function wire(pts, r, mat) {
    one(() => {
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / Math.max(1, r * 0.9)));
        for (let j = i > 1 ? 1 : 0; j <= n; j++) {
          const k = j / n;
          ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r, mat);
        }
      }
    });
  }

  let hs = 0, nx = 0, ny = 0, nz = 0, lx = 0, ly = 0, lz = 0;
  function hit(p, X0, Y0) {
    const M = p.M, c = p.c, ax = X0 - c[0], ay = Y0 - c[1], az = -c[2];
    let ox = ax, oy = ay, oz = az, dx = 1, dy = 1, dz = 1;
    if (M) {
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    const s = p.s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      for (let i = 0; i < s.length; i += 4) {
        const den = s[i] * dx + s[i + 1] * dy + s[i + 2] * dz, num = s[i + 3] - s[i] * ox - s[i + 1] * oy - s[i + 2] * oz;
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; bi = i; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      hs = hi; nx = s[bi]; ny = s[bi + 1]; nz = s[bi + 2];
    } else if (p.k === 1) {
      const x = ox / s[0], y = oy / s[1], z = oz / s[2], u = dx / s[0], v = dy / s[1], w = dz / s[2];
      const A = u * u + v * v + w * w, B = x * u + y * v + z * w, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      nx = (x + hs * u) / s[0]; ny = (y + hs * v) / s[1]; nz = (z + hs * w) / s[2];
      const l = Math.sqrt(nx * nx + ny * ny + nz * nz); nx /= l; ny /= l; nz /= l;
    } else {
      const h = s[0], hollow = p.k === 3;
      const k = hollow ? 0 : (s[2] - s[1]) / (2 * h), mid = hollow ? s[1] : (s[1] + s[2]) / 2, w0 = mid + k * oz;
      const A = dx * dx + dy * dy - k * k * dz * dz, B = ox * dx + oy * dy - k * dz * w0, C = ox * ox + oy * oy - w0 * w0;
      let lo = -1e9, hi = 1e9, za = -1e9, zb = 1e9;
      if (Math.abs(A) < 1e-6) { if (C > 0) return false; }
      else {
        const D = B * B - A * C;
        if (D < 0) return false;
        const q = Math.sqrt(D);
        lo = (-B - q) / A; hi = (-B + q) / A;
        if (lo > hi) return false;
      }
      if (Math.abs(dz) > 1e-9) { za = (-h - oz) / dz; zb = (h - oz) / dz; if (za > zb) { const t = za; za = zb; zb = t; } }
      else if (Math.abs(oz) > h) return false;
      const a = Math.max(lo, za), b = Math.min(hi, zb);
      if (b < a) return false;
      hs = b;
      let inner = false;
      if (hollow) {
        const E = ox * dx + oy * dy, F = ox * ox + oy * oy - s[2] * s[2], D = E * E - A * F;
        if (D > 0 && A > 1e-6) {
          const ia = (-E - Math.sqrt(D)) / A, ib = (-E + Math.sqrt(D)) / A;
          if (b > ia && b < ib) { if (ia < a) return false; hs = ia; inner = true; }
        }
      }
      if (inner) { nx = -(ox + hs * dx) / s[2]; ny = -(oy + hs * dy) / s[2]; nz = 0; }
      else if (zb <= hi) { nx = 0; ny = 0; nz = dz > 0 ? 1 : -1; }
      else {
        const x = ox + hs * dx, y = oy + hs * dy, r = Math.sqrt(x * x + y * y) || 1, l = Math.sqrt(1 + k * k);
        nx = x / r / l; ny = y / r / l; nz = -k / l;
      }
    }
    lx = ox + hs * dx; ly = oy + hs * dy; lz = oz + hs * dz;
    return true;
  }

  function sc(p) { return [Math.floor(OX + K * (p[0] - p[1])), Math.floor(OY + K * ((p[0] + p[1]) / 2 - p[2])), p[0] + p[1] + p[2]]; }
  function px(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function seen(x, y, d) { const i = y * size + x; return !col[i] || dep[i] <= d; }
  // 3D線。手前の立体には隠れる
  function seg(p, q, c, tol = 3) {
    after.push(() => {
      const a = sc(p), b = sc(q), n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
        if (seen(x, y, a[2] + (b[2] - a[2]) * i / n + tol)) px(x, y, c);
      }
    });
  }
  // 表面に貼る小さなドット絵
  function stamp(p, rows, pal, tol = 4) {
    after.push(() => {
      const a = sc(p), w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const ch = rows[j][i], x = a[0] - (w >> 1) + i, y = a[1] - (h >> 1) + j;
        if (ch !== "." && seen(x, y, a[2] + tol)) px(x, y, pal[ch]);
      }
    });
  }
  // 画面座標の点群に縁を付けて置く（粒・きらめき・湯気）
  function blob(cells, fill, edge) {
    after.push(() => {
      for (const [x, y] of cells) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const a = x + i, b = y + j;
        if (a >= 1 && b >= 1 && a < size - 1 && b < size - 1 && !buf[b * size + a]) buf[b * size + a] = edge;
      }
      for (const [x, y, c] of cells) px(x, y, c || fill);
    });
  }
  function star(x, y, r, c = hex("#ffd94a")) {
    if (r < 1) return;
    const cells = [[x, y, WHITE]];
    for (let k = 1; k <= r; k++) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) cells.push([x + i * k, y + j * k, k === r ? c : WHITE]);
    blob(cells, c, INK);
  }
  // 周期 N のうち at から8コマだけ光る星
  function twinkle(t, at, x, y, c) { const d = (t - at + N) % N; if (d < 8) star(x, y, [1, 1, 2, 3, 3, 2, 1, 1][d], c); }
  function mote(x, y, c, big, edge = INK) {
    x = Math.round(x); y = Math.round(y);
    blob(big ? [[x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]] : [[x, y]], c, edge);
  }
  function steam(x, y, h, t, seed) {
    const cells = [];
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(t / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const a = Math.round(x + Math.sin(k * 0.5 - t * Math.PI / 12 + seed) * 1.7);
      cells.push([a, y - k]);
      if (k < h - 4) cells.push([a + 1, y - k]);
    }
    blob(cells, hex("#f6f7ff"), hex("#8f86ab"));
  }

  function render(t) {
    prims = []; after = []; GM = null; GT = null; nid = 0; gid = 0;
    scene(t, t / N * TAU);
    col.fill(0); dep.fill(-1e9); oid.fill(0); fc.fill(0); buf.fill(0);
    // 手前から順に当てると、隠れる画素の計算を省ける
    for (const p of prims) p.far = p.c[0] + p.c[1] + p.c[2] + 1.75 * (p.k === 1 ? Math.max(p.e[0], p.e[1], p.e[2]) : Math.sqrt(p.e[0] * p.e[0] + p.e[1] * p.e[1] + p.e[2] * p.e[2]));
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const c = p.c, m = p.M, q = p.e, bx = OX + K * (c[0] - c[1]), by = OY + K * ((c[0] + c[1]) / 2 - c[2]);
      // 画面の横(1,-1,0)と縦(.5,.5,-1)を立体の座標へ移して半径を測る
      const hx = (m ? m[0] - m[3] : 1) * q[0], hy = (m ? m[1] - m[4] : -1) * q[1], hz = (m ? m[2] - m[5] : 0) * q[2];
      const vx = (m ? (m[0] + m[3]) / 2 - m[6] : 0.5) * q[0], vy = (m ? (m[1] + m[4]) / 2 - m[7] : 0.5) * q[1], vz = (m ? (m[2] + m[5]) / 2 - m[8] : -1) * q[2];
      const round = p.k === 1;
      const rx = 1 + K * (round ? Math.sqrt(hx * hx + hy * hy + hz * hz) : Math.abs(hx) + Math.abs(hy) + Math.abs(hz));
      const ry = 1 + K * (round ? Math.sqrt(vx * vx + vy * vy + vz * vz) : Math.abs(vx) + Math.abs(vy) + Math.abs(vz));
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.far;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (dep[i] >= far) continue;
        const u = (x + 0.5 - OX) / K, v = (y + 0.5 - OY) / K;
        if (!hit(p, v + u / 2, v - u / 2)) continue;
        const d = 2 * v + 3 * hs;
        if (d <= dep[i]) continue;
        const r = typeof p.mat === "function" ? p.mat(lx, ly, lz, nx, ny, nz) : p.mat;
        if (!r) continue;
        let wx = nx, wy = ny, wz = nz;
        if (M) { wx = M[0] * nx + M[1] * ny + M[2] * nz; wy = M[3] * nx + M[4] * ny + M[5] * nz; wz = M[6] * nx + M[7] * ny + M[8] * nz; }
        const l = -0.22 * wx + 0.48 * wy + 0.85 * wz;
        dep[i] = d; oid[i] = p.id;
        col[i] = r[l > 0.95 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.4 ? 1 : 0];
        lin[i] = r[0]; top[i] = r[4];
        fc[i] = wz > 0.9 ? 1 : 2;
      }
    }
    // 立体の境目は濃い線、上面の手前の稜線は明るい線
    for (let y = 1; y < size - 1; y++) for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (!col[i]) continue;
      let c = col[i];
      if (fc[i] === 1 && fc[i + size] === 2 && oid[i + size] === oid[i]) c = top[i];
      for (const j of [i - 1, i + 1, i - size, i + size]) {
        if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 3.5) { c = lin[j]; break; }
      }
      buf[i] = c;
    }
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = y * size + x;
      if (!col[i] && ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size]))) buf[i] = INK;
    }
    for (const fn of after) fn();
    ctx.putImageData(img, 0, 0);
  }

  const steel = ramp("#b4bed8", 0.6), steelD = ramp("#8690b0", 0.6), edge = ramp("#eef2ff", 0.3), groove = ramp("#6c769c"), wood = ramp("#c4853c"), grain = ramp("#9a5e28"), red = ramp("#d8363c"), brass = ramp("#f0be44"), screw = ramp("#d8dcec", 0.5);
  function scene(t, p) {
    // 木の万力と刃
    const vise = (x, y, z) => Math.sin(z * 1.2 + Math.sin(x * 0.2) * 2) > 0.8 ? grain : wood;
    box(0, -5, -18, 27, 3.6, 8, vise);
    box(0, 5, -18, 27, 3.6, 8, vise);
    box(0, 0, -27, 29, 11, 1.6, grain);
    for (const x of [-20, 20]) { ell(x, 9.2, -18, 3, 1.4, 3, screw); }
    box(0, 0, -8, 25, 0.9, 6, (x, y, z) => z > 3.6 ? edge : steel);
    for (let i = 0; i < 8; i++) prism([[-3.1, 0], [3.1, 0], [1.4, 6.5]], 1, -21.6 + i * 6.2, 0, -2, 0.9, (x, y, z) => x > y * 0 + 1 ? edge : steel);
    // 三角ヤスリ（断面は正三角形）を斜めに往復させる
    const s = Math.sin(p * 2), dir = [0.34, -0.94, 0.04];
    const mid = [-3 + dir[0] * s * 7, dir[1] * s * 7, 9 + dir[2] * s * 7];
    const at = d => [mid[0] + dir[0] * d, mid[1] + dir[1] * d, mid[2] + dir[2] * d];
    const yaw = Math.atan2(-dir[0], dir[1]);
    const R = rot(0, 0, 1, yaw);
    const c = at(3);
    prism([[-4.6, 2.6], [4.6, 2.6], [0, -5.2]], 1, c[0], c[1], c[2], 17, (x, y, z) => ((z + y * 1.2 + 60) % 3.2) < 0.9 ? groove : (z > 1.8 || Math.abs(x) < 0.7 ? edge : steel), R);
    rod(at(20), at(24), 2, 1.8, steelD);
    // 赤い木柄は手前側へ
    const back = d => [mid[0] - dir[0] * d, mid[1] - dir[1] * d, mid[2] - dir[2] * d];
    rod(back(14), back(17), 4.4, 4.4, brass);
    one(() => {
      rod(back(17), back(25), 4.6, 5.8, red);
      rod(back(25), back(31), 5.8, 4.4, red);
      ball(back(31), 4.4, red);
    });
    // 銀の削り粉
    const dust = sc([-3, 2, 4]);
    for (let i = 0; i < 6; i++) {
      const u = (t / N * 4 + i / 6) % 1, x = dust[0] + Math.round((i - 2.5) * 3.4 * u + 2), y = dust[1] + Math.round(u * u * 12 - u * 5);
      if (u < 0.75) mote(x, y, u < 0.4 ? WHITE : hex("#c8d4f8"), false, hex("#565c80"));
    }
    twinkle(t, 5, 57, 18, hex("#a8c0ff")); twinkle(t, 29, 19, 27, hex("#a8c0ff"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return saw_sharpening_taper_file_iso;
},
function(){
const char_soap_wire_cutter_iso = (() => {
  // 香り石鹸の塊を弦で切る手作り石鹸職人　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 43, OY = 36, K = 0.66;
  // 2:1アイソメ（sx = OX + x - y, sy = OY + (x + y) / 2 - z）。画素ごとに視線(1,1,1)を立体へ当てて上面・左面・右面を塗り分ける
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const buf = new Uint32Array(img.data.buffer);
  const AREA = size * size, TAU = Math.PI * 2;
  const col = new Uint32Array(AREA), lin = new Uint32Array(AREA), top = new Uint32Array(AREA);
  const dep = new Float64Array(AREA), oid = new Int32Array(AREA), fc = new Uint8Array(AREA);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const hex = h => pack(rgb(h));
  // 暗→明の5段。影は紫寄り、光は暖色寄り
  const memo = new Map();
  function ramp(h, dk = 0.55) {
    const id = h + dk, old = memo.get(id);
    if (old) return old;
    const b = rgb(h), D = [44, 14, 62], L = [255, 248, 228];
    const made = [mix(b, D, dk), mix(b, D, dk * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.6)].map(pack);
    memo.set(id, made);
    return made;
  }
  const flat = h => { const c = hex(h); return [c, c, c, c, c]; };
  const INK = hex("#251728"), WHITE = hex("#ffffff");

  const mv = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  // 任意軸まわりの回転
  function rot(ax, ay, az, a) {
    const l = Math.hypot(ax, ay, az), x = ax / l, y = ay / l, z = az / l, c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

  let prims = [], after = [], GM = null, GT = null, nid = 0, gid = 0;
  function add(k, c, R, s, e, mat) {
    let M = R, C = c;
    if (GM) { M = R ? mm(GM, R) : GM; C = add3(mv(GM, c), GT); }
    prims.push({ k, c: C, M, s, e, mat, far: 0, id: gid || ++nid });
  }
  function group(M, pivot, move, fn) {
    const g = GM, t = GT, mp = mv(M, pivot);
    const lt = [pivot[0] + move[0] - mp[0], pivot[1] + move[1] - mp[1], pivot[2] + move[2] - mp[2]];
    if (g) { GT = add3(mv(g, lt), t); GM = mm(g, M); } else { GM = M; GT = lt; }
    fn(); GM = g; GT = t;
  }
  function one(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }
  function box(x, y, z, a, b, c, mat, R) {
    add(0, [x, y, z], R, [1, 0, 0, a, -1, 0, 0, a, 0, 1, 0, b, 0, -1, 0, b, 0, 0, 1, c, 0, 0, -1, c], [a, b, c], mat);
  }
  // 凸多角形の角柱。axis 2: xy面を上下に押し出す / 1: xz面をy方向 / 0: yz面をx方向
  function prism(pts, axis, x, y, z, h, mat, R) {
    const pl = [], n = pts.length;
    let area = 0, ea = 0, eb = 0;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      area += p[0] * q[1] - q[0] * p[1];
      ea = Math.max(ea, Math.abs(p[0]));
      eb = Math.max(eb, Math.abs(p[1]));
    }
    const sg = area < 0 ? -1 : 1;
    const put = (a, b, w, d) => pl.push(...(axis === 2 ? [a, b, w, d] : axis === 1 ? [a, w, b, d] : [w, a, b, d]));
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = sg * ey / l, b = -sg * ex / l;
      put(a, b, 0, a * p[0] + b * p[1]);
    }
    put(0, 0, 1, h); put(0, 0, -1, h);
    add(0, [x, y, z], R, pl, axis === 2 ? [ea, eb, h] : axis === 1 ? [ea, h, eb] : [h, ea, eb], mat);
  }
  function ell(x, y, z, rx, ry, rz, mat, R) { add(1, [x, y, z], R, [rx, ry, rz], [rx, ry, rz], mat); }
  const ball = (p, r, mat) => ell(p[0], p[1], p[2], r, r, r, mat);
  function cone(x, y, z0, z1, r0, r1, mat) {
    const h = (z1 - z0) / 2;
    add(2, [x, y, (z0 + z1) / 2], null, [h, r0, r1], [Math.max(r0, r1), Math.max(r0, r1), h], mat);
  }
  // 2点を結ぶ円柱・円すい
  function rod(p, q, r0, r1, mat) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(d[0], d[1], d[2]), h = l / 2;
    const w = [d[0] / l, d[1] / l, d[2] / l];
    let R = null;
    if (w[2] < -0.999) R = rot(1, 0, 0, Math.PI);
    else if (w[2] < 0.999) R = rot(-w[1], w[0], 0, Math.acos(w[2]));
    add(2, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], R, [h, r0, r1], [Math.max(r0, r1), Math.max(r0, r1), h], mat);
  }
  // 中空の円筒（輪・ふち・器）
  function tube(x, y, z0, z1, ro, ri, mat, R) {
    const h = (z1 - z0) / 2;
    add(3, [x, y, (z0 + z1) / 2], R, [h, ro, ri], [ro, ro, h], mat);
  }
  // 点列に沿った丸ひも
  function wire(pts, r, mat) {
    one(() => {
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / Math.max(1, r * 0.9)));
        for (let j = i > 1 ? 1 : 0; j <= n; j++) {
          const k = j / n;
          ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r, mat);
        }
      }
    });
  }

  let hs = 0, nx = 0, ny = 0, nz = 0, lx = 0, ly = 0, lz = 0;
  function hit(p, X0, Y0) {
    const M = p.M, c = p.c, ax = X0 - c[0], ay = Y0 - c[1], az = -c[2];
    let ox = ax, oy = ay, oz = az, dx = 1, dy = 1, dz = 1;
    if (M) {
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    const s = p.s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      for (let i = 0; i < s.length; i += 4) {
        const den = s[i] * dx + s[i + 1] * dy + s[i + 2] * dz, num = s[i + 3] - s[i] * ox - s[i + 1] * oy - s[i + 2] * oz;
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; bi = i; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      hs = hi; nx = s[bi]; ny = s[bi + 1]; nz = s[bi + 2];
    } else if (p.k === 1) {
      const x = ox / s[0], y = oy / s[1], z = oz / s[2], u = dx / s[0], v = dy / s[1], w = dz / s[2];
      const A = u * u + v * v + w * w, B = x * u + y * v + z * w, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      nx = (x + hs * u) / s[0]; ny = (y + hs * v) / s[1]; nz = (z + hs * w) / s[2];
      const l = Math.sqrt(nx * nx + ny * ny + nz * nz); nx /= l; ny /= l; nz /= l;
    } else {
      const h = s[0], hollow = p.k === 3;
      const k = hollow ? 0 : (s[2] - s[1]) / (2 * h), mid = hollow ? s[1] : (s[1] + s[2]) / 2, w0 = mid + k * oz;
      const A = dx * dx + dy * dy - k * k * dz * dz, B = ox * dx + oy * dy - k * dz * w0, C = ox * ox + oy * oy - w0 * w0;
      let lo = -1e9, hi = 1e9, za = -1e9, zb = 1e9;
      if (Math.abs(A) < 1e-6) { if (C > 0) return false; }
      else {
        const D = B * B - A * C;
        if (D < 0) return false;
        const q = Math.sqrt(D);
        lo = (-B - q) / A; hi = (-B + q) / A;
        if (lo > hi) return false;
      }
      if (Math.abs(dz) > 1e-9) { za = (-h - oz) / dz; zb = (h - oz) / dz; if (za > zb) { const t = za; za = zb; zb = t; } }
      else if (Math.abs(oz) > h) return false;
      const a = Math.max(lo, za), b = Math.min(hi, zb);
      if (b < a) return false;
      hs = b;
      let inner = false;
      if (hollow) {
        const E = ox * dx + oy * dy, F = ox * ox + oy * oy - s[2] * s[2], D = E * E - A * F;
        if (D > 0 && A > 1e-6) {
          const ia = (-E - Math.sqrt(D)) / A, ib = (-E + Math.sqrt(D)) / A;
          if (b > ia && b < ib) { if (ia < a) return false; hs = ia; inner = true; }
        }
      }
      if (inner) { nx = -(ox + hs * dx) / s[2]; ny = -(oy + hs * dy) / s[2]; nz = 0; }
      else if (zb <= hi) { nx = 0; ny = 0; nz = dz > 0 ? 1 : -1; }
      else {
        const x = ox + hs * dx, y = oy + hs * dy, r = Math.sqrt(x * x + y * y) || 1, l = Math.sqrt(1 + k * k);
        nx = x / r / l; ny = y / r / l; nz = -k / l;
      }
    }
    lx = ox + hs * dx; ly = oy + hs * dy; lz = oz + hs * dz;
    return true;
  }

  function sc(p) { return [Math.floor(OX + K * (p[0] - p[1])), Math.floor(OY + K * ((p[0] + p[1]) / 2 - p[2])), p[0] + p[1] + p[2]]; }
  function px(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function seen(x, y, d) { const i = y * size + x; return !col[i] || dep[i] <= d; }
  // 3D線。手前の立体には隠れる
  function seg(p, q, c, tol = 3) {
    after.push(() => {
      const a = sc(p), b = sc(q), n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
        if (seen(x, y, a[2] + (b[2] - a[2]) * i / n + tol)) px(x, y, c);
      }
    });
  }
  // 表面に貼る小さなドット絵
  function stamp(p, rows, pal, tol = 4) {
    after.push(() => {
      const a = sc(p), w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const ch = rows[j][i], x = a[0] - (w >> 1) + i, y = a[1] - (h >> 1) + j;
        if (ch !== "." && seen(x, y, a[2] + tol)) px(x, y, pal[ch]);
      }
    });
  }
  // 画面座標の点群に縁を付けて置く（粒・きらめき・湯気）
  function blob(cells, fill, edge) {
    after.push(() => {
      for (const [x, y] of cells) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const a = x + i, b = y + j;
        if (a >= 1 && b >= 1 && a < size - 1 && b < size - 1 && !buf[b * size + a]) buf[b * size + a] = edge;
      }
      for (const [x, y, c] of cells) px(x, y, c || fill);
    });
  }
  function star(x, y, r, c = hex("#ffd94a")) {
    if (r < 1) return;
    const cells = [[x, y, WHITE]];
    for (let k = 1; k <= r; k++) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) cells.push([x + i * k, y + j * k, k === r ? c : WHITE]);
    blob(cells, c, INK);
  }
  // 周期 N のうち at から8コマだけ光る星
  function twinkle(t, at, x, y, c) { const d = (t - at + N) % N; if (d < 8) star(x, y, [1, 1, 2, 3, 3, 2, 1, 1][d], c); }
  function mote(x, y, c, big, edge = INK) {
    x = Math.round(x); y = Math.round(y);
    blob(big ? [[x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]] : [[x, y]], c, edge);
  }
  function steam(x, y, h, t, seed) {
    const cells = [];
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(t / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const a = Math.round(x + Math.sin(k * 0.5 - t * Math.PI / 12 + seed) * 1.7);
      cells.push([a, y - k]);
      if (k < h - 4) cells.push([a + 1, y - k]);
    }
    blob(cells, hex("#f6f7ff"), hex("#8f86ab"));
  }

  function render(t) {
    prims = []; after = []; GM = null; GT = null; nid = 0; gid = 0;
    scene(t, t / N * TAU);
    col.fill(0); dep.fill(-1e9); oid.fill(0); fc.fill(0); buf.fill(0);
    // 手前から順に当てると、隠れる画素の計算を省ける
    for (const p of prims) p.far = p.c[0] + p.c[1] + p.c[2] + 1.75 * (p.k === 1 ? Math.max(p.e[0], p.e[1], p.e[2]) : Math.sqrt(p.e[0] * p.e[0] + p.e[1] * p.e[1] + p.e[2] * p.e[2]));
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const c = p.c, m = p.M, q = p.e, bx = OX + K * (c[0] - c[1]), by = OY + K * ((c[0] + c[1]) / 2 - c[2]);
      // 画面の横(1,-1,0)と縦(.5,.5,-1)を立体の座標へ移して半径を測る
      const hx = (m ? m[0] - m[3] : 1) * q[0], hy = (m ? m[1] - m[4] : -1) * q[1], hz = (m ? m[2] - m[5] : 0) * q[2];
      const vx = (m ? (m[0] + m[3]) / 2 - m[6] : 0.5) * q[0], vy = (m ? (m[1] + m[4]) / 2 - m[7] : 0.5) * q[1], vz = (m ? (m[2] + m[5]) / 2 - m[8] : -1) * q[2];
      const round = p.k === 1;
      const rx = 1 + K * (round ? Math.sqrt(hx * hx + hy * hy + hz * hz) : Math.abs(hx) + Math.abs(hy) + Math.abs(hz));
      const ry = 1 + K * (round ? Math.sqrt(vx * vx + vy * vy + vz * vz) : Math.abs(vx) + Math.abs(vy) + Math.abs(vz));
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.far;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (dep[i] >= far) continue;
        const u = (x + 0.5 - OX) / K, v = (y + 0.5 - OY) / K;
        if (!hit(p, v + u / 2, v - u / 2)) continue;
        const d = 2 * v + 3 * hs;
        if (d <= dep[i]) continue;
        const r = typeof p.mat === "function" ? p.mat(lx, ly, lz, nx, ny, nz) : p.mat;
        if (!r) continue;
        let wx = nx, wy = ny, wz = nz;
        if (M) { wx = M[0] * nx + M[1] * ny + M[2] * nz; wy = M[3] * nx + M[4] * ny + M[5] * nz; wz = M[6] * nx + M[7] * ny + M[8] * nz; }
        const l = -0.22 * wx + 0.48 * wy + 0.85 * wz;
        dep[i] = d; oid[i] = p.id;
        col[i] = r[l > 0.95 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.4 ? 1 : 0];
        lin[i] = r[0]; top[i] = r[4];
        fc[i] = wz > 0.9 ? 1 : 2;
      }
    }
    // 立体の境目は濃い線、上面の手前の稜線は明るい線
    for (let y = 1; y < size - 1; y++) for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (!col[i]) continue;
      let c = col[i];
      if (fc[i] === 1 && fc[i + size] === 2 && oid[i + size] === oid[i]) c = top[i];
      for (const j of [i - 1, i + 1, i - size, i + size]) {
        if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 3.5) { c = lin[j]; break; }
      }
      buf[i] = c;
    }
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = y * size + x;
      if (!col[i] && ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size]))) buf[i] = INK;
    }
    for (const fn of after) fn();
    ctx.putImageData(img, 0, 0);
  }

  const skin = ramp("#ffc9a2", 0.34), hair = ramp("#8a5030"), shirt = ramp("#3f9c8c"), apron = ramp("#f8ecd0", 0.35), wood = ramp("#c08244"), woodD = ramp("#8c5830"), top_ = ramp("#dca862", 0.45);
  const soap = ramp("#c8a8f0", 0.4), soap2 = ramp("#a67cda", 0.45), cream = ramp("#f4e8ff", 0.25), wireC = hex("#f4f8ff"), steel = ramp("#a8b0c8", 0.6), green = ramp("#4ca450"), flower = ramp("#9a6ae8");
  const marble = (x, y, z) => { const v = Math.sin(x * 0.45 + Math.sin(y * 0.5 + z * 0.4) * 2.6 + z * 0.3); return v > 0.55 ? cream : v < -0.45 ? soap2 : soap; };
  function scene(t, p) {
    const cut = t < 24 ? t / 24 : t < 34 ? 1 : 1 - (t - 34) / 14;
    const open = Math.max(0, cut - 0.55) / 0.45;
    // 作業台
    box(0, 9, -23, 27, 13, 2.2, (x, y, z, a, b, c) => c > 0.9 ? (((y + 30) % 7) < 0.9 ? wood : top_) : wood);
    for (const x of [-24, 24]) for (const y of [-1, 19]) box(x, y, -29, 2, 2, 4, woodD);
    // 職人
    const nod = Math.sin(p * 2) * 0.6;
    cone(0, -10, -28, 2, 14, 9.5, (x, y) => (x + y) > 4 && Math.abs(x - y) < 14 ? apron : shirt);
    ell(0, -10, 2, 9.6, 9.6, 6, (x, y) => (x + y) > 5 && Math.abs(x - y) < 7 ? apron : shirt);
    const H = [0, -9, 17 + nod];
    ball(H, 11, (x, y, z) => {
      const f = (x + y) * 0.707, side = (x - y) * 0.707;
      return f < 2.5 || z > 5.5 + Math.sin(side * 0.6) * 1.2 || (Math.abs(side) > 8.6 && z > -4) ? hair : skin;
    });
    ball([-4, -13, 28 + nod], 5.4, hair);
    ell(0, -9, 24 + nod, 9.4, 9.4, 2.4, (x, y) => (x + y) > -2 ? ramp("#e8708c") : hair);
    const smile = ["KK....KK", "K.K..K.K", "PP....PP", "..MMMM..", "...MM..."];
    stamp([H[0] + 7.8, H[1] + 7.8, H[2] - 1], smile, { K: INK, P: hex("#ff8a94"), M: hex("#b8384c") }, 7);
    // 石鹸塊と切り出した一枚
    box(-4, 11, -13.5, 10, 7, 7.3, marble);
    box(10 + open * 4, 11, -13.5, 3.2, 7, 7.3, marble, rot(0, 1, 0, open * 0.28));
    // 弦カッター
    const z = 3 - cut * 22, x = 6.4;
    const front = [x, 22, z], rear = [x, 0, z];
    seg(front, rear, hex("#4a4470"), 6);
    seg([x, 22, z + 1.4], [x, 0, z + 1.4], wireC, 6);
    // 石鹸に入った切れ目
    if (z < -6) {
      seg([x, 4, -6], [x, 18, -6], hex("#4a4470"), 3);
      seg([x, 18.2, -6], [x, 18.2, z], hex("#4a4470"), 3);
    }
    for (const e of [front, rear]) {
      rod(e, [e[0], e[1], z + 6], 1.3, 1.3, steel);
      ball([e[0], e[1], z + 7], 2.3, woodD);
    }
    rod([x, 0, z + 6], [x, 22, z + 6], 1.3, 1.6, wood);
    // 両腕
    for (const [shoulder, hand] of [[[-8, -2, 1], [x, 1, z + 7]], [[8, -12, 1], [x, 21, z + 7]]]) {
      const elbow = [(shoulder[0] + hand[0]) / 2 + (shoulder[0] < 0 ? -5 : 7), (shoulder[1] + hand[1]) / 2, (shoulder[2] + hand[2]) / 2 - 3];
      rod(shoulder, elbow, 3, 2.6, shirt); ball(elbow, 2.6, shirt); rod(elbow, hand, 2.4, 1.8, skin); ball(hand, 2.8, skin);
    }
    // ラベンダーと香りの粒
    for (const [fx, fy] of [[-20, 15], [-17, 19], [-22, 20]]) {
      rod([fx + 5, fy - 2, -20], [fx, fy, -19], 0.8, 0.8, green);
      ell(fx - 1, fy + 0.5, -18.6, 2.6, 2, 1.8, flower);
    }
    for (let i = 0; i < 7; i++) {
      const u = (t / N * 2 + i * 0.29) % 1, a = sc([-10 + (i * 11) % 27, 17, -7 + u * 17]);
      if (u < 0.8 && cut > 0.15) mote(a[0] + Math.round(Math.sin(u * 6 + i) * 2), a[1], hex(i % 2 ? "#e0c8ff" : "#fff4ff"), u < 0.35 && i % 3 === 0, hex("#7a58b0"));
    }
    twinkle(t, 12, 17, 24); twinkle(t, 36, 66, 36);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return char_soap_wire_cutter_iso;
},
function(){
const ui_photo_pose_frame_iso = (() => {
  // 撮影演出の枠と星が光るフォトUI　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 40, OY = 41, K = 0.84;
  // 2:1アイソメ（sx = OX + x - y, sy = OY + (x + y) / 2 - z）。画素ごとに視線(1,1,1)を立体へ当てて上面・左面・右面を塗り分ける
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const buf = new Uint32Array(img.data.buffer);
  const AREA = size * size, TAU = Math.PI * 2;
  const col = new Uint32Array(AREA), lin = new Uint32Array(AREA), top = new Uint32Array(AREA);
  const dep = new Float64Array(AREA), oid = new Int32Array(AREA), fc = new Uint8Array(AREA);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const hex = h => pack(rgb(h));
  // 暗→明の5段。影は紫寄り、光は暖色寄り
  const memo = new Map();
  function ramp(h, dk = 0.55) {
    const id = h + dk, old = memo.get(id);
    if (old) return old;
    const b = rgb(h), D = [44, 14, 62], L = [255, 248, 228];
    const made = [mix(b, D, dk), mix(b, D, dk * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.6)].map(pack);
    memo.set(id, made);
    return made;
  }
  const flat = h => { const c = hex(h); return [c, c, c, c, c]; };
  const INK = hex("#251728"), WHITE = hex("#ffffff");

  const mv = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  // 任意軸まわりの回転
  function rot(ax, ay, az, a) {
    const l = Math.hypot(ax, ay, az), x = ax / l, y = ay / l, z = az / l, c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

  let prims = [], after = [], GM = null, GT = null, nid = 0, gid = 0;
  function add(k, c, R, s, e, mat) {
    let M = R, C = c;
    if (GM) { M = R ? mm(GM, R) : GM; C = add3(mv(GM, c), GT); }
    prims.push({ k, c: C, M, s, e, mat, far: 0, id: gid || ++nid });
  }
  function group(M, pivot, move, fn) {
    const g = GM, t = GT, mp = mv(M, pivot);
    const lt = [pivot[0] + move[0] - mp[0], pivot[1] + move[1] - mp[1], pivot[2] + move[2] - mp[2]];
    if (g) { GT = add3(mv(g, lt), t); GM = mm(g, M); } else { GM = M; GT = lt; }
    fn(); GM = g; GT = t;
  }
  function one(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }
  function box(x, y, z, a, b, c, mat, R) {
    add(0, [x, y, z], R, [1, 0, 0, a, -1, 0, 0, a, 0, 1, 0, b, 0, -1, 0, b, 0, 0, 1, c, 0, 0, -1, c], [a, b, c], mat);
  }
  // 凸多角形の角柱。axis 2: xy面を上下に押し出す / 1: xz面をy方向 / 0: yz面をx方向
  function prism(pts, axis, x, y, z, h, mat, R) {
    const pl = [], n = pts.length;
    let area = 0, ea = 0, eb = 0;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      area += p[0] * q[1] - q[0] * p[1];
      ea = Math.max(ea, Math.abs(p[0]));
      eb = Math.max(eb, Math.abs(p[1]));
    }
    const sg = area < 0 ? -1 : 1;
    const put = (a, b, w, d) => pl.push(...(axis === 2 ? [a, b, w, d] : axis === 1 ? [a, w, b, d] : [w, a, b, d]));
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = sg * ey / l, b = -sg * ex / l;
      put(a, b, 0, a * p[0] + b * p[1]);
    }
    put(0, 0, 1, h); put(0, 0, -1, h);
    add(0, [x, y, z], R, pl, axis === 2 ? [ea, eb, h] : axis === 1 ? [ea, h, eb] : [h, ea, eb], mat);
  }
  function ell(x, y, z, rx, ry, rz, mat, R) { add(1, [x, y, z], R, [rx, ry, rz], [rx, ry, rz], mat); }
  const ball = (p, r, mat) => ell(p[0], p[1], p[2], r, r, r, mat);
  function cone(x, y, z0, z1, r0, r1, mat) {
    const h = (z1 - z0) / 2;
    add(2, [x, y, (z0 + z1) / 2], null, [h, r0, r1], [Math.max(r0, r1), Math.max(r0, r1), h], mat);
  }
  // 2点を結ぶ円柱・円すい
  function rod(p, q, r0, r1, mat) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(d[0], d[1], d[2]), h = l / 2;
    const w = [d[0] / l, d[1] / l, d[2] / l];
    let R = null;
    if (w[2] < -0.999) R = rot(1, 0, 0, Math.PI);
    else if (w[2] < 0.999) R = rot(-w[1], w[0], 0, Math.acos(w[2]));
    add(2, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], R, [h, r0, r1], [Math.max(r0, r1), Math.max(r0, r1), h], mat);
  }
  // 中空の円筒（輪・ふち・器）
  function tube(x, y, z0, z1, ro, ri, mat, R) {
    const h = (z1 - z0) / 2;
    add(3, [x, y, (z0 + z1) / 2], R, [h, ro, ri], [ro, ro, h], mat);
  }
  // 点列に沿った丸ひも
  function wire(pts, r, mat) {
    one(() => {
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / Math.max(1, r * 0.9)));
        for (let j = i > 1 ? 1 : 0; j <= n; j++) {
          const k = j / n;
          ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r, mat);
        }
      }
    });
  }

  let hs = 0, nx = 0, ny = 0, nz = 0, lx = 0, ly = 0, lz = 0;
  function hit(p, X0, Y0) {
    const M = p.M, c = p.c, ax = X0 - c[0], ay = Y0 - c[1], az = -c[2];
    let ox = ax, oy = ay, oz = az, dx = 1, dy = 1, dz = 1;
    if (M) {
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    const s = p.s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      for (let i = 0; i < s.length; i += 4) {
        const den = s[i] * dx + s[i + 1] * dy + s[i + 2] * dz, num = s[i + 3] - s[i] * ox - s[i + 1] * oy - s[i + 2] * oz;
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; bi = i; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      hs = hi; nx = s[bi]; ny = s[bi + 1]; nz = s[bi + 2];
    } else if (p.k === 1) {
      const x = ox / s[0], y = oy / s[1], z = oz / s[2], u = dx / s[0], v = dy / s[1], w = dz / s[2];
      const A = u * u + v * v + w * w, B = x * u + y * v + z * w, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      nx = (x + hs * u) / s[0]; ny = (y + hs * v) / s[1]; nz = (z + hs * w) / s[2];
      const l = Math.sqrt(nx * nx + ny * ny + nz * nz); nx /= l; ny /= l; nz /= l;
    } else {
      const h = s[0], hollow = p.k === 3;
      const k = hollow ? 0 : (s[2] - s[1]) / (2 * h), mid = hollow ? s[1] : (s[1] + s[2]) / 2, w0 = mid + k * oz;
      const A = dx * dx + dy * dy - k * k * dz * dz, B = ox * dx + oy * dy - k * dz * w0, C = ox * ox + oy * oy - w0 * w0;
      let lo = -1e9, hi = 1e9, za = -1e9, zb = 1e9;
      if (Math.abs(A) < 1e-6) { if (C > 0) return false; }
      else {
        const D = B * B - A * C;
        if (D < 0) return false;
        const q = Math.sqrt(D);
        lo = (-B - q) / A; hi = (-B + q) / A;
        if (lo > hi) return false;
      }
      if (Math.abs(dz) > 1e-9) { za = (-h - oz) / dz; zb = (h - oz) / dz; if (za > zb) { const t = za; za = zb; zb = t; } }
      else if (Math.abs(oz) > h) return false;
      const a = Math.max(lo, za), b = Math.min(hi, zb);
      if (b < a) return false;
      hs = b;
      let inner = false;
      if (hollow) {
        const E = ox * dx + oy * dy, F = ox * ox + oy * oy - s[2] * s[2], D = E * E - A * F;
        if (D > 0 && A > 1e-6) {
          const ia = (-E - Math.sqrt(D)) / A, ib = (-E + Math.sqrt(D)) / A;
          if (b > ia && b < ib) { if (ia < a) return false; hs = ia; inner = true; }
        }
      }
      if (inner) { nx = -(ox + hs * dx) / s[2]; ny = -(oy + hs * dy) / s[2]; nz = 0; }
      else if (zb <= hi) { nx = 0; ny = 0; nz = dz > 0 ? 1 : -1; }
      else {
        const x = ox + hs * dx, y = oy + hs * dy, r = Math.sqrt(x * x + y * y) || 1, l = Math.sqrt(1 + k * k);
        nx = x / r / l; ny = y / r / l; nz = -k / l;
      }
    }
    lx = ox + hs * dx; ly = oy + hs * dy; lz = oz + hs * dz;
    return true;
  }

  function sc(p) { return [Math.floor(OX + K * (p[0] - p[1])), Math.floor(OY + K * ((p[0] + p[1]) / 2 - p[2])), p[0] + p[1] + p[2]]; }
  function px(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function seen(x, y, d) { const i = y * size + x; return !col[i] || dep[i] <= d; }
  // 3D線。手前の立体には隠れる
  function seg(p, q, c, tol = 3) {
    after.push(() => {
      const a = sc(p), b = sc(q), n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
        if (seen(x, y, a[2] + (b[2] - a[2]) * i / n + tol)) px(x, y, c);
      }
    });
  }
  // 表面に貼る小さなドット絵
  function stamp(p, rows, pal, tol = 4) {
    after.push(() => {
      const a = sc(p), w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const ch = rows[j][i], x = a[0] - (w >> 1) + i, y = a[1] - (h >> 1) + j;
        if (ch !== "." && seen(x, y, a[2] + tol)) px(x, y, pal[ch]);
      }
    });
  }
  // 画面座標の点群に縁を付けて置く（粒・きらめき・湯気）
  function blob(cells, fill, edge) {
    after.push(() => {
      for (const [x, y] of cells) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const a = x + i, b = y + j;
        if (a >= 1 && b >= 1 && a < size - 1 && b < size - 1 && !buf[b * size + a]) buf[b * size + a] = edge;
      }
      for (const [x, y, c] of cells) px(x, y, c || fill);
    });
  }
  function star(x, y, r, c = hex("#ffd94a")) {
    if (r < 1) return;
    const cells = [[x, y, WHITE]];
    for (let k = 1; k <= r; k++) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) cells.push([x + i * k, y + j * k, k === r ? c : WHITE]);
    blob(cells, c, INK);
  }
  // 周期 N のうち at から8コマだけ光る星
  function twinkle(t, at, x, y, c) { const d = (t - at + N) % N; if (d < 8) star(x, y, [1, 1, 2, 3, 3, 2, 1, 1][d], c); }
  function mote(x, y, c, big, edge = INK) {
    x = Math.round(x); y = Math.round(y);
    blob(big ? [[x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]] : [[x, y]], c, edge);
  }
  function steam(x, y, h, t, seed) {
    const cells = [];
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(t / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const a = Math.round(x + Math.sin(k * 0.5 - t * Math.PI / 12 + seed) * 1.7);
      cells.push([a, y - k]);
      if (k < h - 4) cells.push([a + 1, y - k]);
    }
    blob(cells, hex("#f6f7ff"), hex("#8f86ab"));
  }

  function render(t) {
    prims = []; after = []; GM = null; GT = null; nid = 0; gid = 0;
    scene(t, t / N * TAU);
    col.fill(0); dep.fill(-1e9); oid.fill(0); fc.fill(0); buf.fill(0);
    // 手前から順に当てると、隠れる画素の計算を省ける
    for (const p of prims) p.far = p.c[0] + p.c[1] + p.c[2] + 1.75 * (p.k === 1 ? Math.max(p.e[0], p.e[1], p.e[2]) : Math.sqrt(p.e[0] * p.e[0] + p.e[1] * p.e[1] + p.e[2] * p.e[2]));
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const c = p.c, m = p.M, q = p.e, bx = OX + K * (c[0] - c[1]), by = OY + K * ((c[0] + c[1]) / 2 - c[2]);
      // 画面の横(1,-1,0)と縦(.5,.5,-1)を立体の座標へ移して半径を測る
      const hx = (m ? m[0] - m[3] : 1) * q[0], hy = (m ? m[1] - m[4] : -1) * q[1], hz = (m ? m[2] - m[5] : 0) * q[2];
      const vx = (m ? (m[0] + m[3]) / 2 - m[6] : 0.5) * q[0], vy = (m ? (m[1] + m[4]) / 2 - m[7] : 0.5) * q[1], vz = (m ? (m[2] + m[5]) / 2 - m[8] : -1) * q[2];
      const round = p.k === 1;
      const rx = 1 + K * (round ? Math.sqrt(hx * hx + hy * hy + hz * hz) : Math.abs(hx) + Math.abs(hy) + Math.abs(hz));
      const ry = 1 + K * (round ? Math.sqrt(vx * vx + vy * vy + vz * vz) : Math.abs(vx) + Math.abs(vy) + Math.abs(vz));
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.far;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (dep[i] >= far) continue;
        const u = (x + 0.5 - OX) / K, v = (y + 0.5 - OY) / K;
        if (!hit(p, v + u / 2, v - u / 2)) continue;
        const d = 2 * v + 3 * hs;
        if (d <= dep[i]) continue;
        const r = typeof p.mat === "function" ? p.mat(lx, ly, lz, nx, ny, nz) : p.mat;
        if (!r) continue;
        let wx = nx, wy = ny, wz = nz;
        if (M) { wx = M[0] * nx + M[1] * ny + M[2] * nz; wy = M[3] * nx + M[4] * ny + M[5] * nz; wz = M[6] * nx + M[7] * ny + M[8] * nz; }
        const l = -0.22 * wx + 0.48 * wy + 0.85 * wz;
        dep[i] = d; oid[i] = p.id;
        col[i] = r[l > 0.95 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.4 ? 1 : 0];
        lin[i] = r[0]; top[i] = r[4];
        fc[i] = wz > 0.9 ? 1 : 2;
      }
    }
    // 立体の境目は濃い線、上面の手前の稜線は明るい線
    for (let y = 1; y < size - 1; y++) for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (!col[i]) continue;
      let c = col[i];
      if (fc[i] === 1 && fc[i + size] === 2 && oid[i + size] === oid[i]) c = top[i];
      for (const j of [i - 1, i + 1, i - size, i + size]) {
        if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 3.5) { c = lin[j]; break; }
      }
      buf[i] = c;
    }
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = y * size + x;
      if (!col[i] && ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size]))) buf[i] = INK;
    }
    for (const fn of after) fn();
    ctx.putImageData(img, 0, 0);
  }

  const white = ramp("#eef2ff", 0.42), trim = ramp("#8ca8f0", 0.4), gold = ramp("#ffc82c", 0.45), goldL = ramp("#ffe468", 0.35), red = ramp("#f0404c"), ring = ramp("#dce0f0", 0.45);
  const pts = [];
  for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 7.6 : 16; pts.push([Math.cos(a) * r, Math.sin(a) * r]); }
  function scene(t, p) {
    const snap = t < 24 ? 0 : t < 30 ? (t - 24) / 6 : t < 36 ? 1 : t < 44 ? 1 - (t - 36) / 8 : 0;
    const d = 26 - snap * 4.5, flash = t >= 30 && t < 35;
    const mat_ = (x, y, z, a, b) => b > 0.9 ? (flash ? flat("#ffffff") : white) : trim;
    group(rot(0, 0, 1, -0.5), [0, 0, 0], [0, 0, 0], () => {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) one(() => {
      box(sx * (d - 6), 0, sz * d, 8.5, 2.2, 2.5, mat_);
      box(sx * d, 0, sz * (d - 6), 2.5, 2.2, 8.5, mat_);
    });
    // 中央の笑顔の星（五角星を三角と中心に分けて押し出す）
    const bob = Math.sin(p * 2) * 1.6, turn = Math.sin(p) * 0.18;
    group(rot(0, 0, 1, turn), [0, 0, 0], [0, 0, bob], () => {
      const face = (x, y, z, a, b) => b > 0.9 ? (flash ? goldL : gold) : ramp("#e08a14");
      one(() => {
        const inner = pts.filter((q, i) => i % 2);
        prism(inner, 1, 0, 0, 0, 4.2, face);
        for (let i = 0; i < 10; i += 2) prism([pts[(i + 9) % 10], pts[i], pts[(i + 1) % 10]], 1, 0, 0, 0, 4.2, face);
      });
      const eyes = t > 12 && t < 16 || flash ? ["........", "KKK..KKK"] : [".KK..KK.", ".KK..KK."];
      stamp([0, 4.4, 2], eyes, { K: INK }, 6);
      stamp([0, 4.4, -2.6], ["P.K..K.P", "...KK..."], { K: INK, P: hex("#ff8a80") }, 6);
      stamp([-3, 4.4, 7], ["WW", "W."], { W: WHITE }, 6);
    });
    // 右上の赤いシャッター丸
    const press = t >= 24 && t < 30 ? 2 : 0;
    const B = [14, 1 - press, 16];
    rod([B[0], B[1], B[2]], [B[0], B[1] + 4, B[2]], 6.4, 6.4, ring);
    ell(B[0], B[1] + 5, B[2], 4.4, 3, 4.4, (x, y, z, a, b, c) => Math.hypot(a + 0.3, b - 0.6, c - 0.74) < 0.3 ? flat("#ffd8d8") : red);
    });
    if (flash) { star(40, 40 - 26, 4); star(19, 33, 3); star(58, 56, 3); }
    twinkle(t, 4, 63, 30, hex("#ff8a94")); twinkle(t, 14, 17, 38); twinkle(t, 40, 56, 62);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ui_photo_pose_frame_iso;
},
function(){
const orchard_slope_monorail_iso = (() => {
  // みかん山の急斜面を登る農園モノレール　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ投影 sx = OX + x - y, sy = OY + (x + y) / 2 - z
  // 画面の1点ごとに視線(1,1,1)を立体へ当て、面の向きで上面・左面・右面の明暗を決める
  const size = 80, LEN = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(size, size);
  const screen = new Uint32Array(image.data.buffer);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function blend(a, b, k) {
    return (0xff000000 | (Math.round(((a >>> 16) & 255) * (1 - k) + ((b >>> 16) & 255) * k) << 16) |
      (Math.round(((a >>> 8) & 255) * (1 - k) + ((b >>> 8) & 255) * k) << 8) |
      Math.round((a & 255) * (1 - k) + (b & 255) * k)) >>> 0;
  }
  function hx(h) { return pack(rgb(h)); }
  // 暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [48, 16, 62], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function layer() {
    return { col: new Uint32Array(LEN), lin: new Uint32Array(LEN), dep: new Float32Array(LEN), id: new Int16Array(LEN), hard: new Uint8Array(LEN) };
  }
  const base = layer(), cur = layer(), gl = layer(), gbase = layer(), buf = new Uint32Array(LEN);
  let target = base, prims = [], overs = [], glass = [], frameM = null, frameT = null, nid = 0, gid = 0, strong = false;

  // 回転行列（行優先）
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function world(p) {
    if (!frameM) return p;
    const q = apply(frameM, p);
    return [q[0] + frameT[0], q[1] + frameT[1], q[2] + frameT[2]];
  }
  // pivot を中心に M で回し move だけ動かした座標系で fn を描く（入れ子可）
  function rot(M, pivot, move, fn) {
    const pm = frameM, pt = frameT;
    const r = apply(M, pivot), v = move || [0, 0, 0];
    const t = [pivot[0] - r[0] + v[0], pivot[1] - r[1] + v[1], pivot[2] - r[2] + v[2]];
    if (pm) { const a = apply(pm, t); frameT = [a[0] + pt[0], a[1] + pt[1], a[2] + pt[2]]; frameM = mul(pm, M); }
    else { frameM = M; frameT = t; }
    fn();
    frameM = pm; frameT = pt;
  }
  function group(fn, edge) {
    const g = gid, s = strong;
    gid = g || ++nid; strong = edge || s;
    fn();
    gid = g; strong = s;
  }
  function scr(p) {
    const w = world(p);
    return [OX + ZOOM * (w[0] - w[1]), OY + ZOOM * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, lo, hi, o) {
    o.k = k; o.M = o.M || frameM; o.t = o.t || frameT; o.id = gid || ++nid; o.s = strong;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < 8; i++) {
      const v = [i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]];
      let w = v;
      if (o.M) { const q = apply(o.M, v); w = [q[0] + o.t[0], q[1] + o.t[1], q[2] + o.t[2]]; }
      const sx = OX + ZOOM * (w[0] - w[1]), sy = OY + ZOOM * ((w[0] + w[1]) * 0.5 - w[2]);
      if (sx < x0) x0 = sx; if (sx > x1) x1 = sx; if (sy < y0) y0 = sy; if (sy > y1) y1 = sy;
    }
    o.bx = [Math.max(1, Math.floor(x0 - 1)), Math.max(1, Math.floor(y0 - 1)), Math.min(size - 2, Math.ceil(x1 + 1)), Math.min(size - 2, Math.ceil(y1 + 1))];
    prims.push(o);
  }
  // 直方体（最小角から最大角まで）
  function box(x0, y0, z0, x1, y1, z1, mat, pat) {
    add(0, [x0, y0, z0], [x1, y1, z1], { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], mat, pat });
  }
  // 凸多角形の柱。ax: "z"=pts(x,y) "y"=pts(x,z) "x"=pts(y,z)
  function prism(ax, a0, a1, pts, mat, pat) {
    const i = ax === "z" ? [0, 1, 2] : ax === "y" ? [0, 2, 1] : [1, 2, 0];
    let area = 0, u0 = 1e9, v0 = 1e9, u1 = -1e9, v1 = -1e9;
    pts.forEach((p, j) => {
      const q = pts[(j + 1) % pts.length];
      area += p[0] * q[1] - q[0] * p[1];
      u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); v0 = Math.min(v0, p[1]); v1 = Math.max(v1, p[1]);
    });
    const list = area > 0 ? pts : pts.slice().reverse(), pl = [];
    for (let j = 0; j < list.length; j++) {
      const p = list[j], q = list[(j + 1) % list.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
      const n = [0, 0, 0];
      n[i[0]] = a; n[i[1]] = b;
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
    }
    const n = [0, 0, 0], lo = [0, 0, 0], hi = [0, 0, 0];
    n[i[2]] = 1; pl.push(n[0], n[1], n[2], a1, -n[0], -n[1], -n[2], -a0);
    lo[i[0]] = u0; lo[i[1]] = v0; lo[i[2]] = a0; hi[i[0]] = u1; hi[i[1]] = v1; hi[i[2]] = a1;
    add(0, lo, hi, { pl, mat, pat });
  }
  // 縦向きの円柱・円すい台
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    const r = Math.max(r0, r1);
    add(1, [cx - r, cy - r, z0], [cx + r, cy + r, z1], { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), 0, 0], mat, pat });
  }
  // 上が開いた器。壁の厚み w、内側の底の高さ fl
  function tube(cx, cy, z0, z1, r0, r1, w, fl, mat, pat) {
    const r = Math.max(r0, r1);
    add(1, [cx - r, cy - r, z0], [cx + r, cy + r, z1], { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, fl], mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, [cx - rx, cy - ry, cz - rz], [cx + rx, cy + ry, cz + rz], { c: [cx, cy, cz], e: [rx, ry, rz], mat, pat });
  }
  function ball(p, r, mat, pat) { ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  // 任意の向きの丸棒
  function rod(p, q, r0, r1, mat, pat) {
    const a = world(p), b = world(q);
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]) || 1;
    const w = [d[0] / len, d[1] / len, d[2] / len];
    const h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
    const ul = Math.hypot(u[0], u[1], u[2]);
    u = [u[0] / ul, u[1] / ul, u[2] / ul];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    const r = Math.max(r0, r1);
    add(1, [-r, -r, 0], [r, r, len], { M: [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], t: a, q: [0, 0, 0, len, r0, (r1 - r0) / len, 0, 0], mat, pat });
  }
  // 点列をつなぐ丸棒（ひも・弓なりの枠・輪）
  function chain(pts, r, mat, pat) {
    group(() => {
      for (let i = 0; i < pts.length; i++) {
        ball(pts[i], r, mat, pat);
        if (i) rod(pts[i - 1], pts[i], r, r, mat, pat);
      }
    });
  }
  // 薄い板。o を原点に u・v 方向へ張った平面上の多角形（凹んでいてもよい）
  function plate(o, u, v, pts, mat, pat) {
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let k = 0; k < 3; k++) {
      const c = o[k] + u[k] * p[0] + v[k] * p[1];
      lo[k] = Math.min(lo[k], c); hi[k] = Math.max(hi[k], c);
    }
    add(3, lo, hi, { o, u, v, n, pts, mat, pat });
  }

  let hs = 0, nx = 0, ny = 0, nz = 0, lx = 0, ly = 0, lz = 0, inner = false, pu = 0, pv = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    inner = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      const P = p.pl;
      let lo = -1e9, hi = 1e9, bi = -1;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const k = num / den; if (k < hi) { hi = k; bi = i; } }
        else if (den < -1e-9) { const k = num / den; if (k > lo) lo = k; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; nx = P[bi]; ny = P[bi + 1]; nz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (Math.abs(A) < 1e-9 || D < 0) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const k = sa; sa = sb; sb = k; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const k = za; za = zb; zb = k; }
      } else if (oz < q[2] || oz > q[3]) return false;
      // 急な円すい（A<0）は内側の区間が二つに割れるので、高さの範囲に入る方を選ぶ
      let lo = sa > za ? sa : za, top = sb < zb ? sb : zb;
      if (A < 0) {
        if (Math.max(sb, za) <= zb) { lo = Math.max(sb, za); top = zb; }
        else { lo = za; top = Math.min(sa, zb); }
      }
      if (top < lo) return false;
      if (top === zb) {
        s = zb; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
        if (q[6]) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            inner = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; nz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              nx = -wx / l; ny = -wy / l; nz = 0.15;
            }
          }
        }
      } else {
        s = top;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        nx = x / l; ny = y / l; nz = -kk * r / l;
      }
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      nx = (x + s * ex) / e[0]; ny = (y + s * ey) / e[1]; nz = (z + s * ez) / e[2];
      const l = Math.hypot(nx, ny, nz) || 1;
      nx /= l; ny /= l; nz /= l;
    } else {
      const n = p.n, o = p.o, den = n[0] * dx + n[1] * dy + n[2] * dz;
      if (Math.abs(den) < 1e-6) return false;
      s = (n[0] * (o[0] - ox) + n[1] * (o[1] - oy) + n[2] * (o[2] - oz)) / den;
      const rx = ox + s * dx - o[0], ry = oy + s * dy - o[1], rz = oz + s * dz - o[2], u = p.u, v = p.v;
      const uu = u[0] * u[0] + u[1] * u[1] + u[2] * u[2], vv = v[0] * v[0] + v[1] * v[1] + v[2] * v[2], uv = u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
      const ru = rx * u[0] + ry * u[1] + rz * u[2], rv = rx * v[0] + ry * v[1] + rz * v[2], det = uu * vv - uv * uv;
      pu = (ru * vv - rv * uv) / det; pv = (rv * uu - ru * uv) / det;
      const P = p.pts;
      let odd = false;
      for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
        if ((P[i][1] > pv) !== (P[j][1] > pv) && pu < P[i][0] + (pv - P[i][1]) * (P[j][0] - P[i][0]) / (P[j][1] - P[i][1])) odd = !odd;
      }
      if (!odd) return false;
      const l = (den > 0 ? 1 : -1) * Math.hypot(n[0], n[1], n[2]);
      nx = n[0] / l; ny = n[1] / l; nz = n[2] / l;
    }
    hs = s; lx = ox + s * dx; ly = oy + s * dy; lz = oz + s * dz;
    return true;
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  function shade(l) { return l > 0.95 ? 4 : l > 0.7 ? 3 : l > 0.28 ? 2 : l > -0.25 ? 1 : 0; }
  function trace(p, L) {
    const M = p.M, b = p.bx;
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const X = (x + 0.5 - OX) / ZOOM, Y = (y + 0.5 - OY) / ZOOM;
        if (!hit(p, Y + X * 0.5, Y - X * 0.5)) continue;
        const i = y * size + x, dv = 2 * Y + 3 * hs;
        if (dv <= L.dep[i]) continue;
        let wx = nx, wy = ny, wz = nz;
        if (M) { wx = M[0] * nx + M[1] * ny + M[2] * nz; wy = M[3] * nx + M[4] * ny + M[5] * nz; wz = M[6] * nx + M[7] * ny + M[8] * nz; }
        const light = (-0.22 * wx + 0.46 * wy + 0.86 * wz);
        let r = p.mat;
        if (p.pat) { r = p.pat(p.k === 3 ? pu : lx, p.k === 3 ? pv : ly, lz, light, inner, x, y); if (!r) continue; }
        L.dep[i] = dv; L.id[i] = p.id; L.hard[i] = p.s ? 1 : 0;
        L.col[i] = typeof r === "number" ? r : r[shade(light)];
        L.lin[i] = typeof r === "number" ? blend(r, OUT, 0.55) : r[0];
      }
    }
  }

  // 重ね描き（線・点・きらめき）。深さを比べて手前の立体に隠れる
  function line(p, q, c, bias = 2) { overs.push([0, scr(p), scr(q), c, bias]); }
  function path(pts, c, bias) { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], c, bias); }
  function dot(p, c, bias = 2) { const s = scr(p); overs.push([0, s, s, c, bias]); }
  function pix(x, y, c) { overs.push([1, x, y, c]); }
  function star(x, y, r, c, edge) { if (r > 0) overs.push([2, Math.round(x), Math.round(y), Math.round(r), c, edge]); }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  // 透ける素材。中身の色と混ぜて塗る（画素は不透明のまま）
  function clear(fn) { const keep = prims; prims = glass; fn(); prims = keep; }

  let built = false;
  function render(t) {
    if (!built) {
      nid = 0; prims = []; overs = []; glass = [];
      base.dep.fill(-1e9);
      still();
      for (const p of prims) trace(p, base);
      gbase.dep.fill(-1e9);
      for (const p of glass) trace(p, gbase);
      base.overs = overs; base.nid = nid;
      built = true;
    }
    nid = base.nid; prims = []; overs = base.overs.slice(); glass = [];
    cur.col.set(base.col); cur.lin.set(base.lin); cur.dep.set(base.dep); cur.id.set(base.id); cur.hard.set(base.hard);
    move(t);
    for (const p of prims) trace(p, cur);
    const col = cur.col, dep = cur.dep, id = cur.id;
    buf.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = col[i];
        if (!c) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
          continue;
        }
        for (let k = 0; k < 4; k++) {
          const j = k === 0 ? i - 1 : k === 1 ? i + 1 : k === 2 ? i - size : i + size;
          if (col[j] && id[j] !== id[i] && dep[j] > dep[i] + (cur.hard[j] ? 0.7 : 6)) { c = cur.lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    if (gbase.id.some(v => v) || glass.length) {
      const g = gl;
      g.col.set(gbase.col); g.id.set(gbase.id); g.dep.set(gbase.dep);
      for (const p of glass) trace(p, g);
      for (let y = 1; y < size - 1; y++) {
        for (let x = 1; x < size - 1; x++) {
          const i = y * size + x;
          if (!g.col[i]) {
            if (!buf[i] && (g.col[i - 1] || g.col[i + 1] || g.col[i - size] || g.col[i + size])) buf[i] = OUT;
            continue;
          }
          if (col[i] && dep[i] > g.dep[i]) continue;
          buf[i] = col[i] ? blend(buf[i], g.col[i], 0.22) : g.col[i];
        }
      }
    }
    for (const o of overs) {
      if (o[0] === 1) put(Math.round(o[1]), Math.round(o[2]), o[3]);
      else if (o[0] === 0) {
        const a = o[1], b = o[2], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) {
          const x = Math.floor(a[0] + (b[0] - a[0]) * k / n), y = Math.floor(a[1] + (b[1] - a[1]) * k / n), i = y * size + x;
          if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + o[4]) put(x, y, o[3]);
        }
      } else {
        const [, x, y, r, c, edge] = o;
        if (edge) {
          for (let k = -r - 1; k <= r + 1; k++) {
            const w = Math.abs(k) > r ? 0 : 1;
            put(x + k, y - w, edge); put(x + k, y + w, edge); put(x - w, y + k, edge); put(x + w, y + k, edge);
          }
        }
        for (let k = -r; k <= r; k++) {
          const v = Math.abs(k) === r && r > 1 ? c : Math.abs(k) <= 1 ? WHITE : c;
          put(x + k, y, v); put(x, y + k, v);
        }
        if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
      }
    }
    screen.set(buf);
    ctx.putImageData(image, 0, 0);
  }
  const TAU = Math.PI * 2;
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  // t が at から len コマの間、大きくなって消えるきらめき
  function twinkle(t, at, x, y, r, c = hx("#ffe36a"), edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) star(x, y, Math.min(r, [1, 2, 3, 4, 4, 3, 2, 1][k]), c, edge);
  }

const OX = 39, OY = 52, ZOOM = 0.7;
const K = 0.55, A = Math.atan(K);
const grass = ramp("#68b044"), soil = ramp("#a8713f"), silver = ramp("#b9c2d8"), red = ramp("#dc3a30"),
  wood = ramp("#c4863e"), orange = ramp("#f08a1e"), leaf = ramp("#3f8f3a"), dark = ramp("#4a4660"), yellow = ramp("#ffce3c"), glassC = ramp("#8fd4f0");
function rz(x) { return (20 - x) * K - 2; }
function still() {
  prism("y", -8, 8, [[26, -15], [-24, -15], [-24, rz(-24) - 7], [26, rz(26) - 7]], soil, (x, y, z) => {
    if (z > rz(x) - 9.2) return grass;
    if ((Math.floor(x * 0.5 + 40) * 7 + Math.floor(z * 0.6 + 40) * 5) % 13 === 0) return silver;
    return soil;
  });
  // 支柱と歯付きレール
  for (const x of [20, 2, -16]) {
    box(x - 1, -1, rz(x) - 8, x + 1, 1, rz(x), dark);
  }
  rod([27, 0, rz(27)], [-25, 0, rz(-25)], 1.7, 1.7, silver, (x, y, z) => (Math.floor(z / 2) % 2 ? silver : ramp2));
  // 手前と奥のみかんの低木
  for (const [x, y, r] of [[16, -8, 4], [-3, -9, 4.5], [-19, -8, 4], [8, 9, 2.6], [-12, 9, 2.6], [22, 7, 2.4]]) {
    group(() => {
      const z = rz(x) - 7 + r;
      ell(x, y, z, r, r, r, leaf, (a, b, c) => ((Math.floor(a * 1.3) * 3 + Math.floor(b * 1.3) * 5 + Math.floor(c * 1.3) * 7) % 11 === 0 ? orange : leaf));
    });
  }
}
const ramp2 = ramp("#737b98");
function move(t) {
  const go = 5 * wave(t, 48), hop = (t % 6) < 3 ? 0 : 1;
  const car = (x, fn) => rot(Ry(A), [x, 0, rz(x)], [0, 0, hop], () => fn(x, rz(x) + 1.5));
  // 赤い小型エンジン機（前方＝上側）
  car(-11 - go, (x, z) => {
    for (const d of [-5, 5]) rod([x + d, -3, z + 1], [x + d, 4, z + 1], 2.4, 2.4, dark);
    group(() => box(x - 8, -5, z + 2, x + 8, 5, z + 9, red, (a, b, c) => (c > z + 7.6 ? yellow : (a < x - 2 && c < z + 7 && c > z + 3 && Math.floor(a) % 2 ? dark : red))), true);
    group(() => box(x - 1, -4, z + 9, x + 7, 4, z + 16, red, (a, b, c) => (c > z + 10 && c < z + 14.5 && ((b > 3 && a > x + 0.5 && a < x + 5.5) || (a > x + 6 && Math.abs(b) < 2.6)) ? glassC : red)), true);
    box(x - 2, -5, z + 16, x + 8, 5, z + 18, yellow);
    cyl(x - 5.5, 0, z + 9, z + 14, 1.4, 1.4, dark);
  });
  // みかん籠を積んだ荷車
  car(12 - go, (x, z) => {
    for (const d of [-6, 6]) rod([x + d, -3, z + 1], [x + d, 4, z + 1], 2.4, 2.4, dark);
    box(x - 9, -6, z + 2, x + 9, 6, z + 5, wood);
    group(() => box(x - 8, -5.5, z + 5, x + 8, 5.5, z + 11, orange, (a, b, c) => (c > z + 9.6 || Math.floor((a - x + 40) % 4) === 0 || Math.floor((b + 40) % 4) === 0 && a > x + 7.5 ? wood : orange)), true);
    for (const [dx, dy, dz] of [[-5, -2.5, 12], [0, -3, 12.5], [5, -2.5, 12], [-4, 3, 12.5], [1.5, 2.5, 13], [6, 3, 12], [-1.5, 0, 15.5], [3.5, -0.5, 15.5]]) {
      group(() => {
        ball([x + dx, dy, z + dz], 2.9, orange);
        dot([x + dx, dy, z + dz + 3], hx("#2f7a35"), 4);
        dot([x + dx - 1, dy + 1, z + dz + 1.5], hx("#fff2b8"), 4);
      }, true);
    }
  });
  rod([-3 - go, 0, rz(-3 - go) + 5], [4 - go, 0, rz(4 - go) + 5], 1.1, 1.1, dark);
  const s = scr([-17 - go, 0, rz(-17 - go) + 18]);
  for (let k = 0; k < 2; k++) {
    const p = (t + k * 12) % 24;
    const x = s[0] - p * 0.25, y = s[1] - 2 - p * 0.5;
    if (p < 18) star(x, y, 1 + (p > 6) + (p > 12) - 1 || 1, hx("#dfe4f4"), hx("#8a86a8"));
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return orchard_slope_monorail_iso;
},
function(){
const moroccan_tannery_vats_iso = (() => {
  // 色とりどりの染色壺が並ぶ中庭革染め場　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ投影 sx = OX + x - y, sy = OY + (x + y) / 2 - z
  // 画面の1点ごとに視線(1,1,1)を立体へ当て、面の向きで上面・左面・右面の明暗を決める
  const size = 80, LEN = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(size, size);
  const screen = new Uint32Array(image.data.buffer);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function blend(a, b, k) {
    return (0xff000000 | (Math.round(((a >>> 16) & 255) * (1 - k) + ((b >>> 16) & 255) * k) << 16) |
      (Math.round(((a >>> 8) & 255) * (1 - k) + ((b >>> 8) & 255) * k) << 8) |
      Math.round((a & 255) * (1 - k) + (b & 255) * k)) >>> 0;
  }
  function hx(h) { return pack(rgb(h)); }
  // 暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [48, 16, 62], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function layer() {
    return { col: new Uint32Array(LEN), lin: new Uint32Array(LEN), dep: new Float32Array(LEN), id: new Int16Array(LEN), hard: new Uint8Array(LEN) };
  }
  const base = layer(), cur = layer(), gl = layer(), gbase = layer(), buf = new Uint32Array(LEN);
  let target = base, prims = [], overs = [], glass = [], frameM = null, frameT = null, nid = 0, gid = 0, strong = false;

  // 回転行列（行優先）
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function world(p) {
    if (!frameM) return p;
    const q = apply(frameM, p);
    return [q[0] + frameT[0], q[1] + frameT[1], q[2] + frameT[2]];
  }
  // pivot を中心に M で回し move だけ動かした座標系で fn を描く（入れ子可）
  function rot(M, pivot, move, fn) {
    const pm = frameM, pt = frameT;
    const r = apply(M, pivot), v = move || [0, 0, 0];
    const t = [pivot[0] - r[0] + v[0], pivot[1] - r[1] + v[1], pivot[2] - r[2] + v[2]];
    if (pm) { const a = apply(pm, t); frameT = [a[0] + pt[0], a[1] + pt[1], a[2] + pt[2]]; frameM = mul(pm, M); }
    else { frameM = M; frameT = t; }
    fn();
    frameM = pm; frameT = pt;
  }
  function group(fn, edge) {
    const g = gid, s = strong;
    gid = g || ++nid; strong = edge || s;
    fn();
    gid = g; strong = s;
  }
  function scr(p) {
    const w = world(p);
    return [OX + ZOOM * (w[0] - w[1]), OY + ZOOM * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, lo, hi, o) {
    o.k = k; o.M = o.M || frameM; o.t = o.t || frameT; o.id = gid || ++nid; o.s = strong;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < 8; i++) {
      const v = [i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]];
      let w = v;
      if (o.M) { const q = apply(o.M, v); w = [q[0] + o.t[0], q[1] + o.t[1], q[2] + o.t[2]]; }
      const sx = OX + ZOOM * (w[0] - w[1]), sy = OY + ZOOM * ((w[0] + w[1]) * 0.5 - w[2]);
      if (sx < x0) x0 = sx; if (sx > x1) x1 = sx; if (sy < y0) y0 = sy; if (sy > y1) y1 = sy;
    }
    o.bx = [Math.max(1, Math.floor(x0 - 1)), Math.max(1, Math.floor(y0 - 1)), Math.min(size - 2, Math.ceil(x1 + 1)), Math.min(size - 2, Math.ceil(y1 + 1))];
    prims.push(o);
  }
  // 直方体（最小角から最大角まで）
  function box(x0, y0, z0, x1, y1, z1, mat, pat) {
    add(0, [x0, y0, z0], [x1, y1, z1], { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], mat, pat });
  }
  // 凸多角形の柱。ax: "z"=pts(x,y) "y"=pts(x,z) "x"=pts(y,z)
  function prism(ax, a0, a1, pts, mat, pat) {
    const i = ax === "z" ? [0, 1, 2] : ax === "y" ? [0, 2, 1] : [1, 2, 0];
    let area = 0, u0 = 1e9, v0 = 1e9, u1 = -1e9, v1 = -1e9;
    pts.forEach((p, j) => {
      const q = pts[(j + 1) % pts.length];
      area += p[0] * q[1] - q[0] * p[1];
      u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); v0 = Math.min(v0, p[1]); v1 = Math.max(v1, p[1]);
    });
    const list = area > 0 ? pts : pts.slice().reverse(), pl = [];
    for (let j = 0; j < list.length; j++) {
      const p = list[j], q = list[(j + 1) % list.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
      const n = [0, 0, 0];
      n[i[0]] = a; n[i[1]] = b;
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
    }
    const n = [0, 0, 0], lo = [0, 0, 0], hi = [0, 0, 0];
    n[i[2]] = 1; pl.push(n[0], n[1], n[2], a1, -n[0], -n[1], -n[2], -a0);
    lo[i[0]] = u0; lo[i[1]] = v0; lo[i[2]] = a0; hi[i[0]] = u1; hi[i[1]] = v1; hi[i[2]] = a1;
    add(0, lo, hi, { pl, mat, pat });
  }
  // 縦向きの円柱・円すい台
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    const r = Math.max(r0, r1);
    add(1, [cx - r, cy - r, z0], [cx + r, cy + r, z1], { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), 0, 0], mat, pat });
  }
  // 上が開いた器。壁の厚み w、内側の底の高さ fl
  function tube(cx, cy, z0, z1, r0, r1, w, fl, mat, pat) {
    const r = Math.max(r0, r1);
    add(1, [cx - r, cy - r, z0], [cx + r, cy + r, z1], { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, fl], mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, [cx - rx, cy - ry, cz - rz], [cx + rx, cy + ry, cz + rz], { c: [cx, cy, cz], e: [rx, ry, rz], mat, pat });
  }
  function ball(p, r, mat, pat) { ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  // 任意の向きの丸棒
  function rod(p, q, r0, r1, mat, pat) {
    const a = world(p), b = world(q);
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]) || 1;
    const w = [d[0] / len, d[1] / len, d[2] / len];
    const h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
    const ul = Math.hypot(u[0], u[1], u[2]);
    u = [u[0] / ul, u[1] / ul, u[2] / ul];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    const r = Math.max(r0, r1);
    add(1, [-r, -r, 0], [r, r, len], { M: [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], t: a, q: [0, 0, 0, len, r0, (r1 - r0) / len, 0, 0], mat, pat });
  }
  // 点列をつなぐ丸棒（ひも・弓なりの枠・輪）
  function chain(pts, r, mat, pat) {
    group(() => {
      for (let i = 0; i < pts.length; i++) {
        ball(pts[i], r, mat, pat);
        if (i) rod(pts[i - 1], pts[i], r, r, mat, pat);
      }
    });
  }
  // 薄い板。o を原点に u・v 方向へ張った平面上の多角形（凹んでいてもよい）
  function plate(o, u, v, pts, mat, pat) {
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let k = 0; k < 3; k++) {
      const c = o[k] + u[k] * p[0] + v[k] * p[1];
      lo[k] = Math.min(lo[k], c); hi[k] = Math.max(hi[k], c);
    }
    add(3, lo, hi, { o, u, v, n, pts, mat, pat });
  }

  let hs = 0, nx = 0, ny = 0, nz = 0, lx = 0, ly = 0, lz = 0, inner = false, pu = 0, pv = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    inner = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      const P = p.pl;
      let lo = -1e9, hi = 1e9, bi = -1;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const k = num / den; if (k < hi) { hi = k; bi = i; } }
        else if (den < -1e-9) { const k = num / den; if (k > lo) lo = k; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; nx = P[bi]; ny = P[bi + 1]; nz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (Math.abs(A) < 1e-9 || D < 0) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const k = sa; sa = sb; sb = k; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const k = za; za = zb; zb = k; }
      } else if (oz < q[2] || oz > q[3]) return false;
      // 急な円すい（A<0）は内側の区間が二つに割れるので、高さの範囲に入る方を選ぶ
      let lo = sa > za ? sa : za, top = sb < zb ? sb : zb;
      if (A < 0) {
        if (Math.max(sb, za) <= zb) { lo = Math.max(sb, za); top = zb; }
        else { lo = za; top = Math.min(sa, zb); }
      }
      if (top < lo) return false;
      if (top === zb) {
        s = zb; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
        if (q[6]) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            inner = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; nz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              nx = -wx / l; ny = -wy / l; nz = 0.15;
            }
          }
        }
      } else {
        s = top;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        nx = x / l; ny = y / l; nz = -kk * r / l;
      }
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      nx = (x + s * ex) / e[0]; ny = (y + s * ey) / e[1]; nz = (z + s * ez) / e[2];
      const l = Math.hypot(nx, ny, nz) || 1;
      nx /= l; ny /= l; nz /= l;
    } else {
      const n = p.n, o = p.o, den = n[0] * dx + n[1] * dy + n[2] * dz;
      if (Math.abs(den) < 1e-6) return false;
      s = (n[0] * (o[0] - ox) + n[1] * (o[1] - oy) + n[2] * (o[2] - oz)) / den;
      const rx = ox + s * dx - o[0], ry = oy + s * dy - o[1], rz = oz + s * dz - o[2], u = p.u, v = p.v;
      const uu = u[0] * u[0] + u[1] * u[1] + u[2] * u[2], vv = v[0] * v[0] + v[1] * v[1] + v[2] * v[2], uv = u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
      const ru = rx * u[0] + ry * u[1] + rz * u[2], rv = rx * v[0] + ry * v[1] + rz * v[2], det = uu * vv - uv * uv;
      pu = (ru * vv - rv * uv) / det; pv = (rv * uu - ru * uv) / det;
      const P = p.pts;
      let odd = false;
      for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
        if ((P[i][1] > pv) !== (P[j][1] > pv) && pu < P[i][0] + (pv - P[i][1]) * (P[j][0] - P[i][0]) / (P[j][1] - P[i][1])) odd = !odd;
      }
      if (!odd) return false;
      const l = (den > 0 ? 1 : -1) * Math.hypot(n[0], n[1], n[2]);
      nx = n[0] / l; ny = n[1] / l; nz = n[2] / l;
    }
    hs = s; lx = ox + s * dx; ly = oy + s * dy; lz = oz + s * dz;
    return true;
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  function shade(l) { return l > 0.95 ? 4 : l > 0.7 ? 3 : l > 0.28 ? 2 : l > -0.25 ? 1 : 0; }
  function trace(p, L) {
    const M = p.M, b = p.bx;
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const X = (x + 0.5 - OX) / ZOOM, Y = (y + 0.5 - OY) / ZOOM;
        if (!hit(p, Y + X * 0.5, Y - X * 0.5)) continue;
        const i = y * size + x, dv = 2 * Y + 3 * hs;
        if (dv <= L.dep[i]) continue;
        let wx = nx, wy = ny, wz = nz;
        if (M) { wx = M[0] * nx + M[1] * ny + M[2] * nz; wy = M[3] * nx + M[4] * ny + M[5] * nz; wz = M[6] * nx + M[7] * ny + M[8] * nz; }
        const light = (-0.22 * wx + 0.46 * wy + 0.86 * wz);
        let r = p.mat;
        if (p.pat) { r = p.pat(p.k === 3 ? pu : lx, p.k === 3 ? pv : ly, lz, light, inner, x, y); if (!r) continue; }
        L.dep[i] = dv; L.id[i] = p.id; L.hard[i] = p.s ? 1 : 0;
        L.col[i] = typeof r === "number" ? r : r[shade(light)];
        L.lin[i] = typeof r === "number" ? blend(r, OUT, 0.55) : r[0];
      }
    }
  }

  // 重ね描き（線・点・きらめき）。深さを比べて手前の立体に隠れる
  function line(p, q, c, bias = 2) { overs.push([0, scr(p), scr(q), c, bias]); }
  function path(pts, c, bias) { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], c, bias); }
  function dot(p, c, bias = 2) { const s = scr(p); overs.push([0, s, s, c, bias]); }
  function pix(x, y, c) { overs.push([1, x, y, c]); }
  function star(x, y, r, c, edge) { if (r > 0) overs.push([2, Math.round(x), Math.round(y), Math.round(r), c, edge]); }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  // 透ける素材。中身の色と混ぜて塗る（画素は不透明のまま）
  function clear(fn) { const keep = prims; prims = glass; fn(); prims = keep; }

  let built = false;
  function render(t) {
    if (!built) {
      nid = 0; prims = []; overs = []; glass = [];
      base.dep.fill(-1e9);
      still();
      for (const p of prims) trace(p, base);
      gbase.dep.fill(-1e9);
      for (const p of glass) trace(p, gbase);
      base.overs = overs; base.nid = nid;
      built = true;
    }
    nid = base.nid; prims = []; overs = base.overs.slice(); glass = [];
    cur.col.set(base.col); cur.lin.set(base.lin); cur.dep.set(base.dep); cur.id.set(base.id); cur.hard.set(base.hard);
    move(t);
    for (const p of prims) trace(p, cur);
    const col = cur.col, dep = cur.dep, id = cur.id;
    buf.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = col[i];
        if (!c) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
          continue;
        }
        for (let k = 0; k < 4; k++) {
          const j = k === 0 ? i - 1 : k === 1 ? i + 1 : k === 2 ? i - size : i + size;
          if (col[j] && id[j] !== id[i] && dep[j] > dep[i] + (cur.hard[j] ? 0.7 : 6)) { c = cur.lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    if (gbase.id.some(v => v) || glass.length) {
      const g = gl;
      g.col.set(gbase.col); g.id.set(gbase.id); g.dep.set(gbase.dep);
      for (const p of glass) trace(p, g);
      for (let y = 1; y < size - 1; y++) {
        for (let x = 1; x < size - 1; x++) {
          const i = y * size + x;
          if (!g.col[i]) {
            if (!buf[i] && (g.col[i - 1] || g.col[i + 1] || g.col[i - size] || g.col[i + size])) buf[i] = OUT;
            continue;
          }
          if (col[i] && dep[i] > g.dep[i]) continue;
          buf[i] = col[i] ? blend(buf[i], g.col[i], 0.22) : g.col[i];
        }
      }
    }
    for (const o of overs) {
      if (o[0] === 1) put(Math.round(o[1]), Math.round(o[2]), o[3]);
      else if (o[0] === 0) {
        const a = o[1], b = o[2], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) {
          const x = Math.floor(a[0] + (b[0] - a[0]) * k / n), y = Math.floor(a[1] + (b[1] - a[1]) * k / n), i = y * size + x;
          if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + o[4]) put(x, y, o[3]);
        }
      } else {
        const [, x, y, r, c, edge] = o;
        if (edge) {
          for (let k = -r - 1; k <= r + 1; k++) {
            const w = Math.abs(k) > r ? 0 : 1;
            put(x + k, y - w, edge); put(x + k, y + w, edge); put(x - w, y + k, edge); put(x + w, y + k, edge);
          }
        }
        for (let k = -r; k <= r; k++) {
          const v = Math.abs(k) === r && r > 1 ? c : Math.abs(k) <= 1 ? WHITE : c;
          put(x + k, y, v); put(x, y + k, v);
        }
        if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
      }
    }
    screen.set(buf);
    ctx.putImageData(image, 0, 0);
  }
  const TAU = Math.PI * 2;
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  // t が at から len コマの間、大きくなって消えるきらめき
  function twinkle(t, at, x, y, r, c = hx("#ffe36a"), edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) star(x, y, Math.min(r, [1, 2, 3, 4, 4, 3, 2, 1][k]), c, edge);
  }

const OX = 40, OY = 49, ZOOM = 0.92;
const wall = ramp("#f0d9a8", 0.45), floorC = ramp("#d9b47e"), stone = ramp("#e6dccb", 0.45), door = ramp("#6e3f2a"), tile = ramp("#2f8f9a");
const dyes = ["#d8332f", "#f2b824", "#2f4fc0", "#2e9a54", "#e0484a", "#f5c93a", "#3560d0", "#35a862", "#b83c8c"].map(h => ramp(h));
const vats = [];
for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) vats.push([-10 + i * 11, -10 + j * 11, j * 3 + i]);
function still() {
  box(-17, -17, -7, 17, 17, -3, floorC, (x, y, z, l) => (l > 0.7 && (Math.floor(x + 40) % 7 === 0 || Math.floor(y + 40) % 7 === 0) ? wall : floorC));
  // 奥の二面の土壁（アーチ戸口と小窓）
  const deco = (u, z) => {
    if (z > 15.5 && z < 17) return tile;
    if (Math.abs(u) < 4 && z < 9 - u * u * 0.3) return door;
    if ((Math.abs(u - 10) < 1.6 || Math.abs(u + 10) < 1.6) && z > 6 && z < 11.5) return door;
    return wall;
  };
  box(-20, -17, -7, -17, 17, 19, wall, (x, y, z) => (x > -17.5 ? deco(y, z) : wall));
  box(-20, -20, -7, 17, -17, 19, wall, (x, y, z) => (y > -17.5 ? deco(x, z) : wall));
  for (let k = -17; k <= 15; k += 6.4) {
    box(-20, k, 19, -17, k + 3, 22, wall);
    box(k, -20, 19, k + 3, -17, 22, wall);
  }
  box(-20.5, -20.5, 19, -16.5, -16.5, 25, wall);
  for (const [x, y] of vats) tube(x, y, -3, 2, 5.4, 5.4, 1.3, -0.5, stone);
}
function move(t) {
  for (const [x, y, n] of vats) {
    const c = dyes[n];
    cyl(x, y, -0.5, 1.7, 4.2, 4.2, c, (a, b) => {
      const d = Math.hypot(a - x, b - y), w = (d * 1.35 - t / 12 * 2 + n * 0.37 + 80) % 2;
      return c[w < 0.45 ? 4 : w < 1 ? 3 : 2];
    });
  }
  twinkle(t, 4, 24, 46, 2, hx("#fff0a0"));
  twinkle(t, 20, 52, 50, 2, hx("#fff0a0"));
  twinkle(t, 34, 40, 58, 2, hx("#fff0a0"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return moroccan_tannery_vats_iso;
},
function(){
const dragonfly_glider_cape_iso = (() => {
  // 透き通る四枚翅が広がる昆虫騎士外套　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ投影 sx = OX + x - y, sy = OY + (x + y) / 2 - z
  // 画面の1点ごとに視線(1,1,1)を立体へ当て、面の向きで上面・左面・右面の明暗を決める
  const size = 80, LEN = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(size, size);
  const screen = new Uint32Array(image.data.buffer);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function blend(a, b, k) {
    return (0xff000000 | (Math.round(((a >>> 16) & 255) * (1 - k) + ((b >>> 16) & 255) * k) << 16) |
      (Math.round(((a >>> 8) & 255) * (1 - k) + ((b >>> 8) & 255) * k) << 8) |
      Math.round((a & 255) * (1 - k) + (b & 255) * k)) >>> 0;
  }
  function hx(h) { return pack(rgb(h)); }
  // 暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [48, 16, 62], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function layer() {
    return { col: new Uint32Array(LEN), lin: new Uint32Array(LEN), dep: new Float32Array(LEN), id: new Int16Array(LEN), hard: new Uint8Array(LEN) };
  }
  const base = layer(), cur = layer(), gl = layer(), gbase = layer(), buf = new Uint32Array(LEN);
  let target = base, prims = [], overs = [], glass = [], frameM = null, frameT = null, nid = 0, gid = 0, strong = false;

  // 回転行列（行優先）
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function world(p) {
    if (!frameM) return p;
    const q = apply(frameM, p);
    return [q[0] + frameT[0], q[1] + frameT[1], q[2] + frameT[2]];
  }
  // pivot を中心に M で回し move だけ動かした座標系で fn を描く（入れ子可）
  function rot(M, pivot, move, fn) {
    const pm = frameM, pt = frameT;
    const r = apply(M, pivot), v = move || [0, 0, 0];
    const t = [pivot[0] - r[0] + v[0], pivot[1] - r[1] + v[1], pivot[2] - r[2] + v[2]];
    if (pm) { const a = apply(pm, t); frameT = [a[0] + pt[0], a[1] + pt[1], a[2] + pt[2]]; frameM = mul(pm, M); }
    else { frameM = M; frameT = t; }
    fn();
    frameM = pm; frameT = pt;
  }
  function group(fn, edge) {
    const g = gid, s = strong;
    gid = g || ++nid; strong = edge || s;
    fn();
    gid = g; strong = s;
  }
  function scr(p) {
    const w = world(p);
    return [OX + ZOOM * (w[0] - w[1]), OY + ZOOM * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, lo, hi, o) {
    o.k = k; o.M = o.M || frameM; o.t = o.t || frameT; o.id = gid || ++nid; o.s = strong;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < 8; i++) {
      const v = [i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]];
      let w = v;
      if (o.M) { const q = apply(o.M, v); w = [q[0] + o.t[0], q[1] + o.t[1], q[2] + o.t[2]]; }
      const sx = OX + ZOOM * (w[0] - w[1]), sy = OY + ZOOM * ((w[0] + w[1]) * 0.5 - w[2]);
      if (sx < x0) x0 = sx; if (sx > x1) x1 = sx; if (sy < y0) y0 = sy; if (sy > y1) y1 = sy;
    }
    o.bx = [Math.max(1, Math.floor(x0 - 1)), Math.max(1, Math.floor(y0 - 1)), Math.min(size - 2, Math.ceil(x1 + 1)), Math.min(size - 2, Math.ceil(y1 + 1))];
    prims.push(o);
  }
  // 直方体（最小角から最大角まで）
  function box(x0, y0, z0, x1, y1, z1, mat, pat) {
    add(0, [x0, y0, z0], [x1, y1, z1], { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], mat, pat });
  }
  // 凸多角形の柱。ax: "z"=pts(x,y) "y"=pts(x,z) "x"=pts(y,z)
  function prism(ax, a0, a1, pts, mat, pat) {
    const i = ax === "z" ? [0, 1, 2] : ax === "y" ? [0, 2, 1] : [1, 2, 0];
    let area = 0, u0 = 1e9, v0 = 1e9, u1 = -1e9, v1 = -1e9;
    pts.forEach((p, j) => {
      const q = pts[(j + 1) % pts.length];
      area += p[0] * q[1] - q[0] * p[1];
      u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); v0 = Math.min(v0, p[1]); v1 = Math.max(v1, p[1]);
    });
    const list = area > 0 ? pts : pts.slice().reverse(), pl = [];
    for (let j = 0; j < list.length; j++) {
      const p = list[j], q = list[(j + 1) % list.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
      const n = [0, 0, 0];
      n[i[0]] = a; n[i[1]] = b;
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
    }
    const n = [0, 0, 0], lo = [0, 0, 0], hi = [0, 0, 0];
    n[i[2]] = 1; pl.push(n[0], n[1], n[2], a1, -n[0], -n[1], -n[2], -a0);
    lo[i[0]] = u0; lo[i[1]] = v0; lo[i[2]] = a0; hi[i[0]] = u1; hi[i[1]] = v1; hi[i[2]] = a1;
    add(0, lo, hi, { pl, mat, pat });
  }
  // 縦向きの円柱・円すい台
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    const r = Math.max(r0, r1);
    add(1, [cx - r, cy - r, z0], [cx + r, cy + r, z1], { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), 0, 0], mat, pat });
  }
  // 上が開いた器。壁の厚み w、内側の底の高さ fl
  function tube(cx, cy, z0, z1, r0, r1, w, fl, mat, pat) {
    const r = Math.max(r0, r1);
    add(1, [cx - r, cy - r, z0], [cx + r, cy + r, z1], { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, fl], mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, [cx - rx, cy - ry, cz - rz], [cx + rx, cy + ry, cz + rz], { c: [cx, cy, cz], e: [rx, ry, rz], mat, pat });
  }
  function ball(p, r, mat, pat) { ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  // 任意の向きの丸棒
  function rod(p, q, r0, r1, mat, pat) {
    const a = world(p), b = world(q);
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]) || 1;
    const w = [d[0] / len, d[1] / len, d[2] / len];
    const h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
    const ul = Math.hypot(u[0], u[1], u[2]);
    u = [u[0] / ul, u[1] / ul, u[2] / ul];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    const r = Math.max(r0, r1);
    add(1, [-r, -r, 0], [r, r, len], { M: [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], t: a, q: [0, 0, 0, len, r0, (r1 - r0) / len, 0, 0], mat, pat });
  }
  // 点列をつなぐ丸棒（ひも・弓なりの枠・輪）
  function chain(pts, r, mat, pat) {
    group(() => {
      for (let i = 0; i < pts.length; i++) {
        ball(pts[i], r, mat, pat);
        if (i) rod(pts[i - 1], pts[i], r, r, mat, pat);
      }
    });
  }
  // 薄い板。o を原点に u・v 方向へ張った平面上の多角形（凹んでいてもよい）
  function plate(o, u, v, pts, mat, pat) {
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let k = 0; k < 3; k++) {
      const c = o[k] + u[k] * p[0] + v[k] * p[1];
      lo[k] = Math.min(lo[k], c); hi[k] = Math.max(hi[k], c);
    }
    add(3, lo, hi, { o, u, v, n, pts, mat, pat });
  }

  let hs = 0, nx = 0, ny = 0, nz = 0, lx = 0, ly = 0, lz = 0, inner = false, pu = 0, pv = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    inner = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      const P = p.pl;
      let lo = -1e9, hi = 1e9, bi = -1;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const k = num / den; if (k < hi) { hi = k; bi = i; } }
        else if (den < -1e-9) { const k = num / den; if (k > lo) lo = k; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; nx = P[bi]; ny = P[bi + 1]; nz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (Math.abs(A) < 1e-9 || D < 0) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const k = sa; sa = sb; sb = k; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const k = za; za = zb; zb = k; }
      } else if (oz < q[2] || oz > q[3]) return false;
      // 急な円すい（A<0）は内側の区間が二つに割れるので、高さの範囲に入る方を選ぶ
      let lo = sa > za ? sa : za, top = sb < zb ? sb : zb;
      if (A < 0) {
        if (Math.max(sb, za) <= zb) { lo = Math.max(sb, za); top = zb; }
        else { lo = za; top = Math.min(sa, zb); }
      }
      if (top < lo) return false;
      if (top === zb) {
        s = zb; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
        if (q[6]) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            inner = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; nz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              nx = -wx / l; ny = -wy / l; nz = 0.15;
            }
          }
        }
      } else {
        s = top;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        nx = x / l; ny = y / l; nz = -kk * r / l;
      }
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      nx = (x + s * ex) / e[0]; ny = (y + s * ey) / e[1]; nz = (z + s * ez) / e[2];
      const l = Math.hypot(nx, ny, nz) || 1;
      nx /= l; ny /= l; nz /= l;
    } else {
      const n = p.n, o = p.o, den = n[0] * dx + n[1] * dy + n[2] * dz;
      if (Math.abs(den) < 1e-6) return false;
      s = (n[0] * (o[0] - ox) + n[1] * (o[1] - oy) + n[2] * (o[2] - oz)) / den;
      const rx = ox + s * dx - o[0], ry = oy + s * dy - o[1], rz = oz + s * dz - o[2], u = p.u, v = p.v;
      const uu = u[0] * u[0] + u[1] * u[1] + u[2] * u[2], vv = v[0] * v[0] + v[1] * v[1] + v[2] * v[2], uv = u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
      const ru = rx * u[0] + ry * u[1] + rz * u[2], rv = rx * v[0] + ry * v[1] + rz * v[2], det = uu * vv - uv * uv;
      pu = (ru * vv - rv * uv) / det; pv = (rv * uu - ru * uv) / det;
      const P = p.pts;
      let odd = false;
      for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
        if ((P[i][1] > pv) !== (P[j][1] > pv) && pu < P[i][0] + (pv - P[i][1]) * (P[j][0] - P[i][0]) / (P[j][1] - P[i][1])) odd = !odd;
      }
      if (!odd) return false;
      const l = (den > 0 ? 1 : -1) * Math.hypot(n[0], n[1], n[2]);
      nx = n[0] / l; ny = n[1] / l; nz = n[2] / l;
    }
    hs = s; lx = ox + s * dx; ly = oy + s * dy; lz = oz + s * dz;
    return true;
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  function shade(l) { return l > 0.95 ? 4 : l > 0.7 ? 3 : l > 0.28 ? 2 : l > -0.25 ? 1 : 0; }
  function trace(p, L) {
    const M = p.M, b = p.bx;
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const X = (x + 0.5 - OX) / ZOOM, Y = (y + 0.5 - OY) / ZOOM;
        if (!hit(p, Y + X * 0.5, Y - X * 0.5)) continue;
        const i = y * size + x, dv = 2 * Y + 3 * hs;
        if (dv <= L.dep[i]) continue;
        let wx = nx, wy = ny, wz = nz;
        if (M) { wx = M[0] * nx + M[1] * ny + M[2] * nz; wy = M[3] * nx + M[4] * ny + M[5] * nz; wz = M[6] * nx + M[7] * ny + M[8] * nz; }
        const light = (-0.22 * wx + 0.46 * wy + 0.86 * wz);
        let r = p.mat;
        if (p.pat) { r = p.pat(p.k === 3 ? pu : lx, p.k === 3 ? pv : ly, lz, light, inner, x, y); if (!r) continue; }
        L.dep[i] = dv; L.id[i] = p.id; L.hard[i] = p.s ? 1 : 0;
        L.col[i] = typeof r === "number" ? r : r[shade(light)];
        L.lin[i] = typeof r === "number" ? blend(r, OUT, 0.55) : r[0];
      }
    }
  }

  // 重ね描き（線・点・きらめき）。深さを比べて手前の立体に隠れる
  function line(p, q, c, bias = 2) { overs.push([0, scr(p), scr(q), c, bias]); }
  function path(pts, c, bias) { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], c, bias); }
  function dot(p, c, bias = 2) { const s = scr(p); overs.push([0, s, s, c, bias]); }
  function pix(x, y, c) { overs.push([1, x, y, c]); }
  function star(x, y, r, c, edge) { if (r > 0) overs.push([2, Math.round(x), Math.round(y), Math.round(r), c, edge]); }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  // 透ける素材。中身の色と混ぜて塗る（画素は不透明のまま）
  function clear(fn) { const keep = prims; prims = glass; fn(); prims = keep; }

  let built = false;
  function render(t) {
    if (!built) {
      nid = 0; prims = []; overs = []; glass = [];
      base.dep.fill(-1e9);
      still();
      for (const p of prims) trace(p, base);
      gbase.dep.fill(-1e9);
      for (const p of glass) trace(p, gbase);
      base.overs = overs; base.nid = nid;
      built = true;
    }
    nid = base.nid; prims = []; overs = base.overs.slice(); glass = [];
    cur.col.set(base.col); cur.lin.set(base.lin); cur.dep.set(base.dep); cur.id.set(base.id); cur.hard.set(base.hard);
    move(t);
    for (const p of prims) trace(p, cur);
    const col = cur.col, dep = cur.dep, id = cur.id;
    buf.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = col[i];
        if (!c) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
          continue;
        }
        for (let k = 0; k < 4; k++) {
          const j = k === 0 ? i - 1 : k === 1 ? i + 1 : k === 2 ? i - size : i + size;
          if (col[j] && id[j] !== id[i] && dep[j] > dep[i] + (cur.hard[j] ? 0.7 : 6)) { c = cur.lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    if (gbase.id.some(v => v) || glass.length) {
      const g = gl;
      g.col.set(gbase.col); g.id.set(gbase.id); g.dep.set(gbase.dep);
      for (const p of glass) trace(p, g);
      for (let y = 1; y < size - 1; y++) {
        for (let x = 1; x < size - 1; x++) {
          const i = y * size + x;
          if (!g.col[i]) {
            if (!buf[i] && (g.col[i - 1] || g.col[i + 1] || g.col[i - size] || g.col[i + size])) buf[i] = OUT;
            continue;
          }
          if (col[i] && dep[i] > g.dep[i]) continue;
          buf[i] = col[i] ? blend(buf[i], g.col[i], 0.22) : g.col[i];
        }
      }
    }
    for (const o of overs) {
      if (o[0] === 1) put(Math.round(o[1]), Math.round(o[2]), o[3]);
      else if (o[0] === 0) {
        const a = o[1], b = o[2], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) {
          const x = Math.floor(a[0] + (b[0] - a[0]) * k / n), y = Math.floor(a[1] + (b[1] - a[1]) * k / n), i = y * size + x;
          if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + o[4]) put(x, y, o[3]);
        }
      } else {
        const [, x, y, r, c, edge] = o;
        if (edge) {
          for (let k = -r - 1; k <= r + 1; k++) {
            const w = Math.abs(k) > r ? 0 : 1;
            put(x + k, y - w, edge); put(x + k, y + w, edge); put(x - w, y + k, edge); put(x + w, y + k, edge);
          }
        }
        for (let k = -r; k <= r; k++) {
          const v = Math.abs(k) === r && r > 1 ? c : Math.abs(k) <= 1 ? WHITE : c;
          put(x + k, y, v); put(x, y + k, v);
        }
        if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
      }
    }
    screen.set(buf);
    ctx.putImageData(image, 0, 0);
  }
  const TAU = Math.PI * 2;
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  // t が at から len コマの間、大きくなって消えるきらめき
  function twinkle(t, at, x, y, r, c = hx("#ffe36a"), edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) star(x, y, Math.min(r, [1, 2, 3, 4, 4, 3, 2, 1][k]), c, edge);
  }

const OX = 40, OY = 43, ZOOM = 0.74;
const cloth = ramp("#2e7a5c"), clothD = ramp("#1f5446"), brass = ramp("#d8a838"), gem = ramp("#35c4b0"), lining = ramp("#8c2f48");
const wingA = ramp("#a8ecc8", 0.42), wingB = ramp("#c2f4e4", 0.36), vein = hx("#c8901c"), veinL = hx("#f2cc4c");
const FACE = Rz(-Math.PI / 4); // 局所x=画面の横、局所y=手前
function still() {
  rot(FACE, [0, 0, 0], null, () => {
    group(() => {
      // ひだのある外套（裾が広がる）
      cyl(0, -1, -22, 9, 14, 6, cloth, (x, y, z, l) => {
        const a = Math.atan2(y + 1, x);
        if (z < -20) return brass;
        if (y > 0 && Math.abs(x) < 1.5 + (9 - z) * 0.2 && z < 2) return lining;
        const f = Math.sin(a * 11);
        return f > 0.55 ? clothD : cloth;
      });
    });
    ell(0, -1, 9, 9, 6, 4, clothD);
    ell(0, -1, 13, 4.5, 4.5, 2, brass, (x, y) => (Math.hypot(x, y + 1) < 3 ? clothD : brass));
  });
}
function move(t) {
  const buzz = [0, 1, 0, -1][t % 4] * 0.05 + wave(t, 48) * 0.07;
  rot(FACE, [0, 0, 0], null, () => {
    for (const s of [-1, 1]) {
      for (const [ang, len, wid, zr, m] of [[0.7 + buzz, 33, 7, 9, wingA], [-0.42 - buzz, 29, 6, 4, wingB]]) {
        const u = [s * Math.cos(ang), -0.18, Math.sin(ang)], v = [-s * Math.sin(ang), 0, Math.cos(ang)];
        const pts = [[0, 0], [len * 0.2, wid * 0.62], [len * 0.55, wid], [len * 0.85, wid * 0.85], [len, wid * 0.2], [len * 0.94, -wid * 0.55], [len * 0.68, -wid * 0.9], [len * 0.35, -wid * 0.65]];
        plate([s * 5, -5, zr], u, v, pts, m, (a, b) => {
          const q = b / wid;
          if (Math.abs(q - 0.02 * a / 3) < 0.11 && a < len * 0.9) return vein;
          if (q > 0.62 * Math.min(1, a / (len * 0.55)) && a < len * 0.9) return veinL;
          if (a > len * 0.76 && a < len * 0.9 && q > 0.3) return brass;
          if (Math.abs(((a * 0.8 - Math.abs(b) * 1.1 + 70) % 7) - 3.5) < 0.6) return veinL;
          const sheen = (a + b * 2 - t * 2 + 192) % 32;
          if (sheen < 3) return hx("#ffd8f4");
          if (sheen < 6) return hx("#c8d8ff");
          return m[a < len * 0.4 ? 2 : 3];
        });
      }
    }
    for (const s of [-1, 1]) group(() => {
      ball([s * 7, 3, 9], 4, brass);
      ball([s * 7.4, 5.6, 10.4], 2, gem);
    }, true);
    rod([-6, 5, 7], [0, 7, 4], 0.8, 0.8, brass);
    rod([6, 5, 7], [0, 7, 4], 0.8, 0.8, brass);
    ball([0, 7.5, 3.5], 2.2, gem);
  });
  twinkle(t, 6, 12, 14, 3);
  twinkle(t, 30, 68, 58, 3);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return dragonfly_glider_cape_iso;
},
function(){
const moon_pillar_halo_iso = (() => {
  // 満月を垂直の光柱が貫く幻想の月柱　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ投影 sx = OX + x - y, sy = OY + (x + y) / 2 - z
  // 画面の1点ごとに視線(1,1,1)を立体へ当て、面の向きで上面・左面・右面の明暗を決める
  const size = 80, LEN = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(size, size);
  const screen = new Uint32Array(image.data.buffer);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function blend(a, b, k) {
    return (0xff000000 | (Math.round(((a >>> 16) & 255) * (1 - k) + ((b >>> 16) & 255) * k) << 16) |
      (Math.round(((a >>> 8) & 255) * (1 - k) + ((b >>> 8) & 255) * k) << 8) |
      Math.round((a & 255) * (1 - k) + (b & 255) * k)) >>> 0;
  }
  function hx(h) { return pack(rgb(h)); }
  // 暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [48, 16, 62], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function layer() {
    return { col: new Uint32Array(LEN), lin: new Uint32Array(LEN), dep: new Float32Array(LEN), id: new Int16Array(LEN), hard: new Uint8Array(LEN) };
  }
  const base = layer(), cur = layer(), gl = layer(), gbase = layer(), buf = new Uint32Array(LEN);
  let target = base, prims = [], overs = [], glass = [], frameM = null, frameT = null, nid = 0, gid = 0, strong = false;

  // 回転行列（行優先）
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function world(p) {
    if (!frameM) return p;
    const q = apply(frameM, p);
    return [q[0] + frameT[0], q[1] + frameT[1], q[2] + frameT[2]];
  }
  // pivot を中心に M で回し move だけ動かした座標系で fn を描く（入れ子可）
  function rot(M, pivot, move, fn) {
    const pm = frameM, pt = frameT;
    const r = apply(M, pivot), v = move || [0, 0, 0];
    const t = [pivot[0] - r[0] + v[0], pivot[1] - r[1] + v[1], pivot[2] - r[2] + v[2]];
    if (pm) { const a = apply(pm, t); frameT = [a[0] + pt[0], a[1] + pt[1], a[2] + pt[2]]; frameM = mul(pm, M); }
    else { frameM = M; frameT = t; }
    fn();
    frameM = pm; frameT = pt;
  }
  function group(fn, edge) {
    const g = gid, s = strong;
    gid = g || ++nid; strong = edge || s;
    fn();
    gid = g; strong = s;
  }
  function scr(p) {
    const w = world(p);
    return [OX + ZOOM * (w[0] - w[1]), OY + ZOOM * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, lo, hi, o) {
    o.k = k; o.M = o.M || frameM; o.t = o.t || frameT; o.id = gid || ++nid; o.s = strong;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < 8; i++) {
      const v = [i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]];
      let w = v;
      if (o.M) { const q = apply(o.M, v); w = [q[0] + o.t[0], q[1] + o.t[1], q[2] + o.t[2]]; }
      const sx = OX + ZOOM * (w[0] - w[1]), sy = OY + ZOOM * ((w[0] + w[1]) * 0.5 - w[2]);
      if (sx < x0) x0 = sx; if (sx > x1) x1 = sx; if (sy < y0) y0 = sy; if (sy > y1) y1 = sy;
    }
    o.bx = [Math.max(1, Math.floor(x0 - 1)), Math.max(1, Math.floor(y0 - 1)), Math.min(size - 2, Math.ceil(x1 + 1)), Math.min(size - 2, Math.ceil(y1 + 1))];
    prims.push(o);
  }
  // 直方体（最小角から最大角まで）
  function box(x0, y0, z0, x1, y1, z1, mat, pat) {
    add(0, [x0, y0, z0], [x1, y1, z1], { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], mat, pat });
  }
  // 凸多角形の柱。ax: "z"=pts(x,y) "y"=pts(x,z) "x"=pts(y,z)
  function prism(ax, a0, a1, pts, mat, pat) {
    const i = ax === "z" ? [0, 1, 2] : ax === "y" ? [0, 2, 1] : [1, 2, 0];
    let area = 0, u0 = 1e9, v0 = 1e9, u1 = -1e9, v1 = -1e9;
    pts.forEach((p, j) => {
      const q = pts[(j + 1) % pts.length];
      area += p[0] * q[1] - q[0] * p[1];
      u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); v0 = Math.min(v0, p[1]); v1 = Math.max(v1, p[1]);
    });
    const list = area > 0 ? pts : pts.slice().reverse(), pl = [];
    for (let j = 0; j < list.length; j++) {
      const p = list[j], q = list[(j + 1) % list.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
      const n = [0, 0, 0];
      n[i[0]] = a; n[i[1]] = b;
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
    }
    const n = [0, 0, 0], lo = [0, 0, 0], hi = [0, 0, 0];
    n[i[2]] = 1; pl.push(n[0], n[1], n[2], a1, -n[0], -n[1], -n[2], -a0);
    lo[i[0]] = u0; lo[i[1]] = v0; lo[i[2]] = a0; hi[i[0]] = u1; hi[i[1]] = v1; hi[i[2]] = a1;
    add(0, lo, hi, { pl, mat, pat });
  }
  // 縦向きの円柱・円すい台
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    const r = Math.max(r0, r1);
    add(1, [cx - r, cy - r, z0], [cx + r, cy + r, z1], { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), 0, 0], mat, pat });
  }
  // 上が開いた器。壁の厚み w、内側の底の高さ fl
  function tube(cx, cy, z0, z1, r0, r1, w, fl, mat, pat) {
    const r = Math.max(r0, r1);
    add(1, [cx - r, cy - r, z0], [cx + r, cy + r, z1], { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, fl], mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, [cx - rx, cy - ry, cz - rz], [cx + rx, cy + ry, cz + rz], { c: [cx, cy, cz], e: [rx, ry, rz], mat, pat });
  }
  function ball(p, r, mat, pat) { ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  // 任意の向きの丸棒
  function rod(p, q, r0, r1, mat, pat) {
    const a = world(p), b = world(q);
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]) || 1;
    const w = [d[0] / len, d[1] / len, d[2] / len];
    const h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
    const ul = Math.hypot(u[0], u[1], u[2]);
    u = [u[0] / ul, u[1] / ul, u[2] / ul];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    const r = Math.max(r0, r1);
    add(1, [-r, -r, 0], [r, r, len], { M: [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], t: a, q: [0, 0, 0, len, r0, (r1 - r0) / len, 0, 0], mat, pat });
  }
  // 点列をつなぐ丸棒（ひも・弓なりの枠・輪）
  function chain(pts, r, mat, pat) {
    group(() => {
      for (let i = 0; i < pts.length; i++) {
        ball(pts[i], r, mat, pat);
        if (i) rod(pts[i - 1], pts[i], r, r, mat, pat);
      }
    });
  }
  // 薄い板。o を原点に u・v 方向へ張った平面上の多角形（凹んでいてもよい）
  function plate(o, u, v, pts, mat, pat) {
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let k = 0; k < 3; k++) {
      const c = o[k] + u[k] * p[0] + v[k] * p[1];
      lo[k] = Math.min(lo[k], c); hi[k] = Math.max(hi[k], c);
    }
    add(3, lo, hi, { o, u, v, n, pts, mat, pat });
  }

  let hs = 0, nx = 0, ny = 0, nz = 0, lx = 0, ly = 0, lz = 0, inner = false, pu = 0, pv = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    inner = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      const P = p.pl;
      let lo = -1e9, hi = 1e9, bi = -1;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const k = num / den; if (k < hi) { hi = k; bi = i; } }
        else if (den < -1e-9) { const k = num / den; if (k > lo) lo = k; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; nx = P[bi]; ny = P[bi + 1]; nz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (Math.abs(A) < 1e-9 || D < 0) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const k = sa; sa = sb; sb = k; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const k = za; za = zb; zb = k; }
      } else if (oz < q[2] || oz > q[3]) return false;
      // 急な円すい（A<0）は内側の区間が二つに割れるので、高さの範囲に入る方を選ぶ
      let lo = sa > za ? sa : za, top = sb < zb ? sb : zb;
      if (A < 0) {
        if (Math.max(sb, za) <= zb) { lo = Math.max(sb, za); top = zb; }
        else { lo = za; top = Math.min(sa, zb); }
      }
      if (top < lo) return false;
      if (top === zb) {
        s = zb; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
        if (q[6]) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            inner = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; nz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              nx = -wx / l; ny = -wy / l; nz = 0.15;
            }
          }
        }
      } else {
        s = top;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        nx = x / l; ny = y / l; nz = -kk * r / l;
      }
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      nx = (x + s * ex) / e[0]; ny = (y + s * ey) / e[1]; nz = (z + s * ez) / e[2];
      const l = Math.hypot(nx, ny, nz) || 1;
      nx /= l; ny /= l; nz /= l;
    } else {
      const n = p.n, o = p.o, den = n[0] * dx + n[1] * dy + n[2] * dz;
      if (Math.abs(den) < 1e-6) return false;
      s = (n[0] * (o[0] - ox) + n[1] * (o[1] - oy) + n[2] * (o[2] - oz)) / den;
      const rx = ox + s * dx - o[0], ry = oy + s * dy - o[1], rz = oz + s * dz - o[2], u = p.u, v = p.v;
      const uu = u[0] * u[0] + u[1] * u[1] + u[2] * u[2], vv = v[0] * v[0] + v[1] * v[1] + v[2] * v[2], uv = u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
      const ru = rx * u[0] + ry * u[1] + rz * u[2], rv = rx * v[0] + ry * v[1] + rz * v[2], det = uu * vv - uv * uv;
      pu = (ru * vv - rv * uv) / det; pv = (rv * uu - ru * uv) / det;
      const P = p.pts;
      let odd = false;
      for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
        if ((P[i][1] > pv) !== (P[j][1] > pv) && pu < P[i][0] + (pv - P[i][1]) * (P[j][0] - P[i][0]) / (P[j][1] - P[i][1])) odd = !odd;
      }
      if (!odd) return false;
      const l = (den > 0 ? 1 : -1) * Math.hypot(n[0], n[1], n[2]);
      nx = n[0] / l; ny = n[1] / l; nz = n[2] / l;
    }
    hs = s; lx = ox + s * dx; ly = oy + s * dy; lz = oz + s * dz;
    return true;
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  function shade(l) { return l > 0.95 ? 4 : l > 0.7 ? 3 : l > 0.28 ? 2 : l > -0.25 ? 1 : 0; }
  function trace(p, L) {
    const M = p.M, b = p.bx;
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const X = (x + 0.5 - OX) / ZOOM, Y = (y + 0.5 - OY) / ZOOM;
        if (!hit(p, Y + X * 0.5, Y - X * 0.5)) continue;
        const i = y * size + x, dv = 2 * Y + 3 * hs;
        if (dv <= L.dep[i]) continue;
        let wx = nx, wy = ny, wz = nz;
        if (M) { wx = M[0] * nx + M[1] * ny + M[2] * nz; wy = M[3] * nx + M[4] * ny + M[5] * nz; wz = M[6] * nx + M[7] * ny + M[8] * nz; }
        const light = (-0.22 * wx + 0.46 * wy + 0.86 * wz);
        let r = p.mat;
        if (p.pat) { r = p.pat(p.k === 3 ? pu : lx, p.k === 3 ? pv : ly, lz, light, inner, x, y); if (!r) continue; }
        L.dep[i] = dv; L.id[i] = p.id; L.hard[i] = p.s ? 1 : 0;
        L.col[i] = typeof r === "number" ? r : r[shade(light)];
        L.lin[i] = typeof r === "number" ? blend(r, OUT, 0.55) : r[0];
      }
    }
  }

  // 重ね描き（線・点・きらめき）。深さを比べて手前の立体に隠れる
  function line(p, q, c, bias = 2) { overs.push([0, scr(p), scr(q), c, bias]); }
  function path(pts, c, bias) { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], c, bias); }
  function dot(p, c, bias = 2) { const s = scr(p); overs.push([0, s, s, c, bias]); }
  function pix(x, y, c) { overs.push([1, x, y, c]); }
  function star(x, y, r, c, edge) { if (r > 0) overs.push([2, Math.round(x), Math.round(y), Math.round(r), c, edge]); }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  // 透ける素材。中身の色と混ぜて塗る（画素は不透明のまま）
  function clear(fn) { const keep = prims; prims = glass; fn(); prims = keep; }

  let built = false;
  function render(t) {
    if (!built) {
      nid = 0; prims = []; overs = []; glass = [];
      base.dep.fill(-1e9);
      still();
      for (const p of prims) trace(p, base);
      gbase.dep.fill(-1e9);
      for (const p of glass) trace(p, gbase);
      base.overs = overs; base.nid = nid;
      built = true;
    }
    nid = base.nid; prims = []; overs = base.overs.slice(); glass = [];
    cur.col.set(base.col); cur.lin.set(base.lin); cur.dep.set(base.dep); cur.id.set(base.id); cur.hard.set(base.hard);
    move(t);
    for (const p of prims) trace(p, cur);
    const col = cur.col, dep = cur.dep, id = cur.id;
    buf.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = col[i];
        if (!c) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
          continue;
        }
        for (let k = 0; k < 4; k++) {
          const j = k === 0 ? i - 1 : k === 1 ? i + 1 : k === 2 ? i - size : i + size;
          if (col[j] && id[j] !== id[i] && dep[j] > dep[i] + (cur.hard[j] ? 0.7 : 6)) { c = cur.lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    if (gbase.id.some(v => v) || glass.length) {
      const g = gl;
      g.col.set(gbase.col); g.id.set(gbase.id); g.dep.set(gbase.dep);
      for (const p of glass) trace(p, g);
      for (let y = 1; y < size - 1; y++) {
        for (let x = 1; x < size - 1; x++) {
          const i = y * size + x;
          if (!g.col[i]) {
            if (!buf[i] && (g.col[i - 1] || g.col[i + 1] || g.col[i - size] || g.col[i + size])) buf[i] = OUT;
            continue;
          }
          if (col[i] && dep[i] > g.dep[i]) continue;
          buf[i] = col[i] ? blend(buf[i], g.col[i], 0.22) : g.col[i];
        }
      }
    }
    for (const o of overs) {
      if (o[0] === 1) put(Math.round(o[1]), Math.round(o[2]), o[3]);
      else if (o[0] === 0) {
        const a = o[1], b = o[2], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) {
          const x = Math.floor(a[0] + (b[0] - a[0]) * k / n), y = Math.floor(a[1] + (b[1] - a[1]) * k / n), i = y * size + x;
          if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + o[4]) put(x, y, o[3]);
        }
      } else {
        const [, x, y, r, c, edge] = o;
        if (edge) {
          for (let k = -r - 1; k <= r + 1; k++) {
            const w = Math.abs(k) > r ? 0 : 1;
            put(x + k, y - w, edge); put(x + k, y + w, edge); put(x - w, y + k, edge); put(x + w, y + k, edge);
          }
        }
        for (let k = -r; k <= r; k++) {
          const v = Math.abs(k) === r && r > 1 ? c : Math.abs(k) <= 1 ? WHITE : c;
          put(x + k, y, v); put(x, y + k, v);
        }
        if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
      }
    }
    screen.set(buf);
    ctx.putImageData(image, 0, 0);
  }
  const TAU = Math.PI * 2;
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  // t が at から len コマの間、大きくなって消えるきらめき
  function twinkle(t, at, x, y, r, c = hx("#ffe36a"), edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) star(x, y, Math.min(r, [1, 2, 3, 4, 4, 3, 2, 1][k]), c, edge);
  }

const OX = 40, OY = 40, ZOOM = 0.69;
const moon = ramp("#f6c838", 0.42), crater = ramp("#d8982c", 0.4), night = ramp("#2c3478", 0.5), night2 = ramp("#46509c", 0.45), ice = ramp("#bfe4ff", 0.35);
const G1 = hx("#fff6c0"), G2 = hx("#f8d668"), G3 = hx("#d9a238");
function still() {
  // 藍色の夜雲（手前と奥で重なる）
  ell(-13, -13, 1, 17, 17, 14, night, (a, b, c, l) => ((Math.floor(a * 0.9 + 40) * 5 + Math.floor(c * 0.9 + 40) * 3 + Math.floor(b)) % 29 === 0 ? ice[3] : l > 0.55 ? night[2] : night[1]));
  // 雲はひとかたまりにまとめて中の線を出さない
  for (const [x, y, z, r, c] of [[-16, 9, 3, 6, night2], [10, -18, 6, 6, night2], [-3, 18, -15, 6.5, night], [17, -2, -13, 6, night]]) {
    group(() => {
      for (const [d, dz, k] of [[0, 0, 1], [-0.8, -0.2, 0.7], [0.85, -0.25, 0.65], [0.3, 0.3, 0.6]]) ell(x + d * r * 0.8, y - d * r * 0.8, z + dz * r, r * k, r * k, r * k * 0.62, c);
    });
  }
  ell(0, 0, 0, 13, 13, 13.5, moon, (x, y, z, l) => {
    for (const [cx, cy, cz, r] of [[3, 11, 4, 3.6], [-6, 11, -2, 2.6], [8, 8, -6, 3], [11, 2, 5, 2.6], [1, 9, -9, 2.2], [-1, 6, 11, 2.4]]) {
      const d = Math.hypot(x - cx, y - cy, z - cz);
      if (d < r) return d > r - 1 && z < cz ? moon[4] : crater;
    }
    return moon;
  });
}
function move(t) {
  const pulse = wave(t, 24);
  const beam = (z0, z1, r0, r1) => cyl(0, 0, z0, z1, r0, r1, moon, (x, y, z, l, inn, sx, sy) => {
    const d = Math.abs(sx + 0.5 - OX), w = 1.6 + pulse * 0.6;
    if (Math.abs(z) > 30 && (sx + sy + (t >> 2)) % 2) return null;
    return d < w ? G1 : d < w + 2 ? G2 : G3;
  });
  group(() => beam(12, 34, 4.6, 1.8), true);
  group(() => beam(-32, -12, 1.8, 4.6), true);
  for (let y = 30; y <= 50; y++) { pix(39, y, (y + (t >> 1)) % 6 < 3 ? G1 : moon[4]); pix(40, y, G1); }
  const motes = [[12, 16, 0], [66, 20, 9], [16, 62, 17], [68, 58, 26], [27, 10, 33], [55, 70, 40], [9, 36, 21], [71, 37, 44], [56, 10, 5], [24, 70, 30]];
  for (const [x, y, at] of motes) {
    pix(x, y, hx("#6f8fd8"));
    twinkle(t, at, x, y, 3, hx("#9cc8ff"), hx("#4a4a8c"));
    twinkle(t, at + 24, x, y, 1, hx("#9cc8ff"), hx("#4a4a8c"));
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return moon_pillar_halo_iso;
},
function(){
const mon_abacus_centipede_iso = (() => {
  // 木のそろばん玉が連なる計算ムカデ魔物　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ投影 sx = OX + x - y, sy = OY + (x + y) / 2 - z
  // 画面の1点ごとに視線(1,1,1)を立体へ当て、面の向きで上面・左面・右面の明暗を決める
  const size = 80, LEN = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(size, size);
  const screen = new Uint32Array(image.data.buffer);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function blend(a, b, k) {
    return (0xff000000 | (Math.round(((a >>> 16) & 255) * (1 - k) + ((b >>> 16) & 255) * k) << 16) |
      (Math.round(((a >>> 8) & 255) * (1 - k) + ((b >>> 8) & 255) * k) << 8) |
      Math.round((a & 255) * (1 - k) + (b & 255) * k)) >>> 0;
  }
  function hx(h) { return pack(rgb(h)); }
  // 暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [48, 16, 62], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function layer() {
    return { col: new Uint32Array(LEN), lin: new Uint32Array(LEN), dep: new Float32Array(LEN), id: new Int16Array(LEN), hard: new Uint8Array(LEN) };
  }
  const base = layer(), cur = layer(), gl = layer(), gbase = layer(), buf = new Uint32Array(LEN);
  let target = base, prims = [], overs = [], glass = [], frameM = null, frameT = null, nid = 0, gid = 0, strong = false;

  // 回転行列（行優先）
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function world(p) {
    if (!frameM) return p;
    const q = apply(frameM, p);
    return [q[0] + frameT[0], q[1] + frameT[1], q[2] + frameT[2]];
  }
  // pivot を中心に M で回し move だけ動かした座標系で fn を描く（入れ子可）
  function rot(M, pivot, move, fn) {
    const pm = frameM, pt = frameT;
    const r = apply(M, pivot), v = move || [0, 0, 0];
    const t = [pivot[0] - r[0] + v[0], pivot[1] - r[1] + v[1], pivot[2] - r[2] + v[2]];
    if (pm) { const a = apply(pm, t); frameT = [a[0] + pt[0], a[1] + pt[1], a[2] + pt[2]]; frameM = mul(pm, M); }
    else { frameM = M; frameT = t; }
    fn();
    frameM = pm; frameT = pt;
  }
  function group(fn, edge) {
    const g = gid, s = strong;
    gid = g || ++nid; strong = edge || s;
    fn();
    gid = g; strong = s;
  }
  function scr(p) {
    const w = world(p);
    return [OX + ZOOM * (w[0] - w[1]), OY + ZOOM * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, lo, hi, o) {
    o.k = k; o.M = o.M || frameM; o.t = o.t || frameT; o.id = gid || ++nid; o.s = strong;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < 8; i++) {
      const v = [i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]];
      let w = v;
      if (o.M) { const q = apply(o.M, v); w = [q[0] + o.t[0], q[1] + o.t[1], q[2] + o.t[2]]; }
      const sx = OX + ZOOM * (w[0] - w[1]), sy = OY + ZOOM * ((w[0] + w[1]) * 0.5 - w[2]);
      if (sx < x0) x0 = sx; if (sx > x1) x1 = sx; if (sy < y0) y0 = sy; if (sy > y1) y1 = sy;
    }
    o.bx = [Math.max(1, Math.floor(x0 - 1)), Math.max(1, Math.floor(y0 - 1)), Math.min(size - 2, Math.ceil(x1 + 1)), Math.min(size - 2, Math.ceil(y1 + 1))];
    prims.push(o);
  }
  // 直方体（最小角から最大角まで）
  function box(x0, y0, z0, x1, y1, z1, mat, pat) {
    add(0, [x0, y0, z0], [x1, y1, z1], { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], mat, pat });
  }
  // 凸多角形の柱。ax: "z"=pts(x,y) "y"=pts(x,z) "x"=pts(y,z)
  function prism(ax, a0, a1, pts, mat, pat) {
    const i = ax === "z" ? [0, 1, 2] : ax === "y" ? [0, 2, 1] : [1, 2, 0];
    let area = 0, u0 = 1e9, v0 = 1e9, u1 = -1e9, v1 = -1e9;
    pts.forEach((p, j) => {
      const q = pts[(j + 1) % pts.length];
      area += p[0] * q[1] - q[0] * p[1];
      u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); v0 = Math.min(v0, p[1]); v1 = Math.max(v1, p[1]);
    });
    const list = area > 0 ? pts : pts.slice().reverse(), pl = [];
    for (let j = 0; j < list.length; j++) {
      const p = list[j], q = list[(j + 1) % list.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
      const n = [0, 0, 0];
      n[i[0]] = a; n[i[1]] = b;
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
    }
    const n = [0, 0, 0], lo = [0, 0, 0], hi = [0, 0, 0];
    n[i[2]] = 1; pl.push(n[0], n[1], n[2], a1, -n[0], -n[1], -n[2], -a0);
    lo[i[0]] = u0; lo[i[1]] = v0; lo[i[2]] = a0; hi[i[0]] = u1; hi[i[1]] = v1; hi[i[2]] = a1;
    add(0, lo, hi, { pl, mat, pat });
  }
  // 縦向きの円柱・円すい台
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    const r = Math.max(r0, r1);
    add(1, [cx - r, cy - r, z0], [cx + r, cy + r, z1], { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), 0, 0], mat, pat });
  }
  // 上が開いた器。壁の厚み w、内側の底の高さ fl
  function tube(cx, cy, z0, z1, r0, r1, w, fl, mat, pat) {
    const r = Math.max(r0, r1);
    add(1, [cx - r, cy - r, z0], [cx + r, cy + r, z1], { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, fl], mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, [cx - rx, cy - ry, cz - rz], [cx + rx, cy + ry, cz + rz], { c: [cx, cy, cz], e: [rx, ry, rz], mat, pat });
  }
  function ball(p, r, mat, pat) { ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  // 任意の向きの丸棒
  function rod(p, q, r0, r1, mat, pat) {
    const a = world(p), b = world(q);
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]) || 1;
    const w = [d[0] / len, d[1] / len, d[2] / len];
    const h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
    const ul = Math.hypot(u[0], u[1], u[2]);
    u = [u[0] / ul, u[1] / ul, u[2] / ul];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    const r = Math.max(r0, r1);
    add(1, [-r, -r, 0], [r, r, len], { M: [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], t: a, q: [0, 0, 0, len, r0, (r1 - r0) / len, 0, 0], mat, pat });
  }
  // 点列をつなぐ丸棒（ひも・弓なりの枠・輪）
  function chain(pts, r, mat, pat) {
    group(() => {
      for (let i = 0; i < pts.length; i++) {
        ball(pts[i], r, mat, pat);
        if (i) rod(pts[i - 1], pts[i], r, r, mat, pat);
      }
    });
  }
  // 薄い板。o を原点に u・v 方向へ張った平面上の多角形（凹んでいてもよい）
  function plate(o, u, v, pts, mat, pat) {
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let k = 0; k < 3; k++) {
      const c = o[k] + u[k] * p[0] + v[k] * p[1];
      lo[k] = Math.min(lo[k], c); hi[k] = Math.max(hi[k], c);
    }
    add(3, lo, hi, { o, u, v, n, pts, mat, pat });
  }

  let hs = 0, nx = 0, ny = 0, nz = 0, lx = 0, ly = 0, lz = 0, inner = false, pu = 0, pv = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    inner = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      const P = p.pl;
      let lo = -1e9, hi = 1e9, bi = -1;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const k = num / den; if (k < hi) { hi = k; bi = i; } }
        else if (den < -1e-9) { const k = num / den; if (k > lo) lo = k; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; nx = P[bi]; ny = P[bi + 1]; nz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (Math.abs(A) < 1e-9 || D < 0) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const k = sa; sa = sb; sb = k; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const k = za; za = zb; zb = k; }
      } else if (oz < q[2] || oz > q[3]) return false;
      // 急な円すい（A<0）は内側の区間が二つに割れるので、高さの範囲に入る方を選ぶ
      let lo = sa > za ? sa : za, top = sb < zb ? sb : zb;
      if (A < 0) {
        if (Math.max(sb, za) <= zb) { lo = Math.max(sb, za); top = zb; }
        else { lo = za; top = Math.min(sa, zb); }
      }
      if (top < lo) return false;
      if (top === zb) {
        s = zb; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
        if (q[6]) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            inner = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; nz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              nx = -wx / l; ny = -wy / l; nz = 0.15;
            }
          }
        }
      } else {
        s = top;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        nx = x / l; ny = y / l; nz = -kk * r / l;
      }
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      nx = (x + s * ex) / e[0]; ny = (y + s * ey) / e[1]; nz = (z + s * ez) / e[2];
      const l = Math.hypot(nx, ny, nz) || 1;
      nx /= l; ny /= l; nz /= l;
    } else {
      const n = p.n, o = p.o, den = n[0] * dx + n[1] * dy + n[2] * dz;
      if (Math.abs(den) < 1e-6) return false;
      s = (n[0] * (o[0] - ox) + n[1] * (o[1] - oy) + n[2] * (o[2] - oz)) / den;
      const rx = ox + s * dx - o[0], ry = oy + s * dy - o[1], rz = oz + s * dz - o[2], u = p.u, v = p.v;
      const uu = u[0] * u[0] + u[1] * u[1] + u[2] * u[2], vv = v[0] * v[0] + v[1] * v[1] + v[2] * v[2], uv = u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
      const ru = rx * u[0] + ry * u[1] + rz * u[2], rv = rx * v[0] + ry * v[1] + rz * v[2], det = uu * vv - uv * uv;
      pu = (ru * vv - rv * uv) / det; pv = (rv * uu - ru * uv) / det;
      const P = p.pts;
      let odd = false;
      for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
        if ((P[i][1] > pv) !== (P[j][1] > pv) && pu < P[i][0] + (pv - P[i][1]) * (P[j][0] - P[i][0]) / (P[j][1] - P[i][1])) odd = !odd;
      }
      if (!odd) return false;
      const l = (den > 0 ? 1 : -1) * Math.hypot(n[0], n[1], n[2]);
      nx = n[0] / l; ny = n[1] / l; nz = n[2] / l;
    }
    hs = s; lx = ox + s * dx; ly = oy + s * dy; lz = oz + s * dz;
    return true;
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  function shade(l) { return l > 0.95 ? 4 : l > 0.7 ? 3 : l > 0.28 ? 2 : l > -0.25 ? 1 : 0; }
  function trace(p, L) {
    const M = p.M, b = p.bx;
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const X = (x + 0.5 - OX) / ZOOM, Y = (y + 0.5 - OY) / ZOOM;
        if (!hit(p, Y + X * 0.5, Y - X * 0.5)) continue;
        const i = y * size + x, dv = 2 * Y + 3 * hs;
        if (dv <= L.dep[i]) continue;
        let wx = nx, wy = ny, wz = nz;
        if (M) { wx = M[0] * nx + M[1] * ny + M[2] * nz; wy = M[3] * nx + M[4] * ny + M[5] * nz; wz = M[6] * nx + M[7] * ny + M[8] * nz; }
        const light = (-0.22 * wx + 0.46 * wy + 0.86 * wz);
        let r = p.mat;
        if (p.pat) { r = p.pat(p.k === 3 ? pu : lx, p.k === 3 ? pv : ly, lz, light, inner, x, y); if (!r) continue; }
        L.dep[i] = dv; L.id[i] = p.id; L.hard[i] = p.s ? 1 : 0;
        L.col[i] = typeof r === "number" ? r : r[shade(light)];
        L.lin[i] = typeof r === "number" ? blend(r, OUT, 0.55) : r[0];
      }
    }
  }

  // 重ね描き（線・点・きらめき）。深さを比べて手前の立体に隠れる
  function line(p, q, c, bias = 2) { overs.push([0, scr(p), scr(q), c, bias]); }
  function path(pts, c, bias) { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], c, bias); }
  function dot(p, c, bias = 2) { const s = scr(p); overs.push([0, s, s, c, bias]); }
  function pix(x, y, c) { overs.push([1, x, y, c]); }
  function star(x, y, r, c, edge) { if (r > 0) overs.push([2, Math.round(x), Math.round(y), Math.round(r), c, edge]); }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  // 透ける素材。中身の色と混ぜて塗る（画素は不透明のまま）
  function clear(fn) { const keep = prims; prims = glass; fn(); prims = keep; }

  let built = false;
  function render(t) {
    if (!built) {
      nid = 0; prims = []; overs = []; glass = [];
      base.dep.fill(-1e9);
      still();
      for (const p of prims) trace(p, base);
      gbase.dep.fill(-1e9);
      for (const p of glass) trace(p, gbase);
      base.overs = overs; base.nid = nid;
      built = true;
    }
    nid = base.nid; prims = []; overs = base.overs.slice(); glass = [];
    cur.col.set(base.col); cur.lin.set(base.lin); cur.dep.set(base.dep); cur.id.set(base.id); cur.hard.set(base.hard);
    move(t);
    for (const p of prims) trace(p, cur);
    const col = cur.col, dep = cur.dep, id = cur.id;
    buf.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = col[i];
        if (!c) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
          continue;
        }
        for (let k = 0; k < 4; k++) {
          const j = k === 0 ? i - 1 : k === 1 ? i + 1 : k === 2 ? i - size : i + size;
          if (col[j] && id[j] !== id[i] && dep[j] > dep[i] + (cur.hard[j] ? 0.7 : 6)) { c = cur.lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    if (gbase.id.some(v => v) || glass.length) {
      const g = gl;
      g.col.set(gbase.col); g.id.set(gbase.id); g.dep.set(gbase.dep);
      for (const p of glass) trace(p, g);
      for (let y = 1; y < size - 1; y++) {
        for (let x = 1; x < size - 1; x++) {
          const i = y * size + x;
          if (!g.col[i]) {
            if (!buf[i] && (g.col[i - 1] || g.col[i + 1] || g.col[i - size] || g.col[i + size])) buf[i] = OUT;
            continue;
          }
          if (col[i] && dep[i] > g.dep[i]) continue;
          buf[i] = col[i] ? blend(buf[i], g.col[i], 0.22) : g.col[i];
        }
      }
    }
    for (const o of overs) {
      if (o[0] === 1) put(Math.round(o[1]), Math.round(o[2]), o[3]);
      else if (o[0] === 0) {
        const a = o[1], b = o[2], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) {
          const x = Math.floor(a[0] + (b[0] - a[0]) * k / n), y = Math.floor(a[1] + (b[1] - a[1]) * k / n), i = y * size + x;
          if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + o[4]) put(x, y, o[3]);
        }
      } else {
        const [, x, y, r, c, edge] = o;
        if (edge) {
          for (let k = -r - 1; k <= r + 1; k++) {
            const w = Math.abs(k) > r ? 0 : 1;
            put(x + k, y - w, edge); put(x + k, y + w, edge); put(x - w, y + k, edge); put(x + w, y + k, edge);
          }
        }
        for (let k = -r; k <= r; k++) {
          const v = Math.abs(k) === r && r > 1 ? c : Math.abs(k) <= 1 ? WHITE : c;
          put(x + k, y, v); put(x, y + k, v);
        }
        if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
      }
    }
    screen.set(buf);
    ctx.putImageData(image, 0, 0);
  }
  const TAU = Math.PI * 2;
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  // t が at から len コマの間、大きくなって消えるきらめき
  function twinkle(t, at, x, y, r, c = hx("#ffe36a"), edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) star(x, y, Math.min(r, [1, 2, 3, 4, 4, 3, 2, 1][k]), c, edge);
  }

const OX = 41, OY = 47, ZOOM = 0.75;
const amber = ramp("#d88a28"), amberD = ramp("#a85c1c"), skin = ramp("#eca43a"), dark = ramp("#5a3424"), redC = ramp("#e4453c");
function still() {}
function move(t) {
  const ph = t / 24 * TAU;
  const DX = 0.94, DY = -0.34; // 体の伸びる向き（尾は画面の左へ）
  const at = i => {
    const w = 4.2 * Math.sin(i * 0.85 - ph) * (0.35 + i / 10);
    return [19 - i * 6 * DX - w * DY, -7 - i * 6 * DY + w * DX, 1.6 * Math.sin(i * 1.3 - ph * 2) * 0.7 + i * 0.7];
  };
  for (let i = 0; i < 8; i++) rod(at(i), at(i + 1), 1.8, 1.8, dark);
  for (let i = 1; i <= 8; i++) {
    const c = at(i), a = at(i - 0.4), b = at(i + 0.4), m = i % 2 ? amber : skin;
    for (const s of [-1, 1]) {
      const step = Math.sin(ph * 2 + i * 1.6 + (s > 0 ? Math.PI : 0));
      const knee = [c[0] - s * DY * 7 + step * 2, c[1] + s * DX * 7, c[2] - 4 + Math.max(0, step) * 2];
      const foot = [knee[0] + step - s * DY, knee[1] + s * DX * 2, -10 + Math.max(0, step) * 3];
      group(() => {
        rod([c[0], c[1], c[2] - 3], knee, 1.1, 1.1, dark);
        rod(knee, foot, 1.1, 1.1, dark);
        ball(foot, 1.5, amberD);
      }, true);
    }
    // ひし形の玉（二つの円すい）。稜線を明るくして一つずつ見分ける
    const ridge = (x, y, z, l) => (Math.hypot(x, y) > 6.6 ? m[4] : m);
    group(() => {
      rod(a, c, 2.4, 7.6, m, (x, y, z) => (z > 1.9 ? m[4] : m));
      rod(c, b, 7.6, 2.4, m, (x, y, z) => (z < 0.6 ? m[4] : m));
    }, true);
  }
  const h = at(0), hz = h[2] + 3 + wave(t, 24) * 0.8;
  group(() => ell(h[0] + 3, h[1], hz, 8.5, 8.5, 8.5, skin), true);
  for (const s of [-1, 1]) {
    const tip = [h[0] + 6 + s * 0.5, h[1] + s * 7 + wave(t, 24, s), hz + 14];
    path([[h[0] + 3, h[1] + s * 3, hz + 7], [h[0] + 4, h[1] + s * 6, hz + 12], tip], hx("#5a3424"), 6);
    group(() => ball(tip, 2.3, redC), true);
  }
  // 顔（左手前向き）
  const e = scr([h[0] + 7, h[1] + 7, hz + 1]);
  const ex = Math.round(e[0]), ey = Math.round(e[1]) - 1, blink = t >= 30 && t < 33;
  for (const dx of [-4, 4]) {
    const x = ex + dx, y = ey + (dx > 0 ? 1 : -1);
    if (blink) for (let i = -2; i <= 1; i++) pix(x + i, y + 1, OUT);
    else {
      for (let j = -2; j <= 2; j++) for (let i = -2; i <= 1; i++) if (!(Math.abs(j) === 2 && (i === -2 || i === 1))) pix(x + i, y + j, OUT);
      pix(x - 1, y - 1, WHITE); pix(x, y - 1, WHITE); pix(x - 1, y, WHITE);
    }
    pix(x + (dx > 0 ? 2 : -3), y + 4, hx("#ff7a6a")); pix(x + (dx > 0 ? 1 : -2), y + 4, hx("#ff7a6a"));
  }
  pix(ex - 2, ey + 4, OUT); pix(ex - 1, ey + 5, OUT); pix(ex, ey + 5, OUT); pix(ex + 1, ey + 4, OUT);
  twinkle(t, 3, 14, 18, 3, hx("#ffd85c"), hx("#8a5a20"));
  twinkle(t, 15, 26, 12, 3, hx("#ffd85c"), hx("#8a5a20"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return mon_abacus_centipede_iso;
}
]);
