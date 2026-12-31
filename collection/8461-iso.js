window.pixelBatch("8461-iso",[
function(){
const index_tab_corner_punch_iso = (() => {
  // 紙端を見出しタブ型に抜くパンチ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 46, OY = 35, K = 0.82;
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

  const mint = ramp("#4fcfa6"), deep = ramp("#2c9c82"), pale = ramp("#a8f0d4", 0.35), paper = ramp("#fbfbff", 0.25), rule = ramp("#9fb6e8", 0.3);
  const metal = ramp("#b8c0d8", 0.6), slot = ramp("#163c3c"), yellow = ramp("#ffd45a");
  const tabShape = [[-9, -5], [9, -5], [9, -1], [5, 5], [-5, 5], [-9, -1]];
  function scene(t, p) {
    const press = t < 8 ? t / 8 : t < 14 ? 1 : t < 22 ? 1 - (t - 14) / 8 : 0;
    cone(0, -7, -16, -11, 19, 18, deep);
    cone(0, -7, -11, 2, 17, 17, (x, y, z) => Math.abs(z + 4) < 0.8 ? pale : mint);
    // 紙の差し込み口
    box(0, 9, -5, 12, 2, 2.4, slot);
    tube(0, -7, 2, 4, 17.5, 8, metal);
    const lift = 8 - press * 6;
    cone(0, -7, 2, 3 + lift, 5.5, 5.5, metal);
    cone(0, -7, 3 + lift, 8 + lift, 15.5, 15.5, mint);
    ell(0, -7, 8 + lift, 15.5, 15.5, 7.5, mint);
    ell(0, -7, 15 + lift, 6, 6, 2.6, yellow);
    stamp([9, 2, -3], ["K...K", "K...K", ".....", "P.M.P", "..M.."], { K: INK, P: hex("#ff9ab0"), M: hex("#b0305a") }, 9);
    // 差し込んだ紙。押すと山形の縁が切り抜かれる
    const cut = t >= 8;
    box(0, 22, -5.6, 14, 12, 0.7, (x, y, z, a, b, c) => {
      if (cut && y > 1 && Math.abs(x) < 9 - Math.max(0, y - 6) * 0.66) return null;
      return c > 0.9 && (((y + 40) % 5) < 0.9) && Math.abs(x) < 11 ? rule : paper;
    });
    if (cut) {
      const u = Math.min(1, (t - 8) / 14), out = t < 40 ? u : u * (1 - (t - 40) / 8);
      const x = out * 18, y = 27 + out * 2, z = -5 - out * 10 + Math.sin(Math.min(1, u) * Math.PI) * 8;
      prism(tabShape, 2, x, y, z, 1, (lx, ly) => Math.abs(ly) < 1.2 && Math.abs(lx) < 5 ? rule : yellow, rot(0, 0, 1, out * 0.7));
      if (t >= 8 && t < 16) for (const [dx, dy] of [[-13, -2], [13, -6], [-8, 7], [9, 8]]) { const a = sc([dx, 25 + dy, 0]); mote(a[0], a[1] - (t - 8), hex("#ffd94a")); }
    }
    twinkle(t, 16, 62, 22); twinkle(t, 30, 15, 24); twinkle(t, 42, 66, 52);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return index_tab_corner_punch_iso;
},
function(){
const wooden_child_learning_tower_iso = (() => {
  // 柵付きで安全な子ども用木製踏み台　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 38, OY = 39, K = 0.7;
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

  const wood = ramp("#e8b46a", 0.5), wood2 = ramp("#d0924a", 0.5), pale = ramp("#f8d796", 0.45), grain = ramp("#c8863c", 0.5), heart = ramp("#7a3a22");
  function scene(t, p) {
    const sway = Math.sin(p) * 0.045;
    const g = (x, y, z) => Math.sin((x + y) * 1.1 + Math.sin(z * 0.3) * 1.6) > 0.9 ? wood2 : wood;
    group(rot(1, -1, 0, sway), [0, 0, -30], [0, 0, 0], () => {
      for (const x of [-15, 15]) for (const y of [-13, 13]) {
        box(x, y, -2, 2.2, 2.2, 28, g);
        ell(x, y, 27.5, 3, 3, 3, pale);
      }
      // 側板とハート抜き
      box(-15, 0, -2, 1.3, 11, 7, g);
      box(15, 0, 16, 1.6, 11.5, 2, pale); box(-15, 0, 16, 1.6, 11.5, 2, pale);
      box(0, -13, 16, 13, 1.6, 2, pale);
      box(0, -13, 6, 13, 1.2, 1.6, wood);
      for (const x of [-6, 0, 6]) box(x, -13, 11, 1, 1, 4.5, wood2);
      box(15, 0, -3, 1.3, 11, 8, (x, y, z) => {
        const u = y / 4.6, v = z / 4.6 + 0.15;
        return (u * u + v * v - 0.75) ** 3 - u * u * v * v * v < 0 ? heart : g(x, y, z);
      });
      box(0, 13, 17, 13, 1.6, 2.2, pale);
      // 二段の踏み板
      box(0, -2, -7, 14.5, 12, 1.8, (x, y, z, a, b, c) => c > 0.9 ? (((y + 40) % 6) < 1 ? grain : pale) : wood);
      box(0, 11, -20, 14.5, 9, 1.8, (x, y, z, a, b, c) => c > 0.9 ? (((y + 41) % 6) < 1 ? grain : pale) : wood);
      box(0, -13, -16, 13, 1.2, 2, wood2);
      box(-15, 0, -22, 1.2, 12, 2, wood2); box(15, 0, -22, 1.2, 12, 2, wood2);
      for (const x of [-15, 15]) box(x, 16, -25, 1.8, 4, 5, g);
    });
    const glow = Math.floor(t / 2);
    for (const x of [-15, 15]) for (const y of [-13, 13]) stamp([x, y + 2.5, ((glow * 2.3 + x + y + 60) % 56) - 28], ["W", "W", "W"], { W: hex("#fff6d8") }, 2);
    twinkle(t, 4, 15, 20); twinkle(t, 20, 66, 40); twinkle(t, 36, 16, 56);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return wooden_child_learning_tower_iso;
},
function(){
const wireless_mic_charge_case_iso = (() => {
  // 二つの小型マイクが収まる充電箱　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 37, OY = 42, K = 0.77;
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

  const shell = ramp("#3a3a58", 0.55), lining = ramp("#23233a"), edge = ramp("#66668e"), mic = ramp("#4a4a68"), mesh = ramp("#9aa2c0", 0.6), meshD = ramp("#585c7c");
  const silver = ramp("#c4cce0", 0.6), screen = flat("#123a5a"), bar = flat("#52e0ff"), on = flat("#6dff72"), off = flat("#2a5a3a");
  const round = (hx, hy, r) => {
    const pts = [];
    for (const [cx, cy, a] of [[hx - r, hy - r, 0], [r - hx, hy - r, 1], [r - hx, r - hy, 2], [hx - r, r - hy, 3]])
      for (let i = 0; i <= 4; i++) { const g = (a + i / 4) * Math.PI / 2; pts.push([cx + Math.cos(g) * r, cy + Math.sin(g) * r]); }
    return pts;
  };
  const body = round(27, 15, 6), lid = round(27, 13, 6);
  function scene(t, p) {
    const lift = Math.round(Math.sin(p * 2) * 1);
    prism(body, 2, 0, 0, -11, 7, (x, y, z, a, b, c) => c > 0.9 ? (Math.abs(x) < 24.5 && Math.abs(y) < 12.5 ? lining : edge) : (Math.abs(z - 5) < 0.6 ? edge : shell));
    // 後ろに開いた蓋
    const R = rot(1, 0, 0, -0.18);
    prism(lid, 1, 0, -17, 9, 2.6, (x, y, z, a, b) => b > 0.9 ? (Math.abs(x) < 23 && Math.abs(z) < 9.5 ? (Math.abs(x) < 6 && Math.abs(z) < 1 ? edge : lining) : shell) : shell, R);
    box(-18, -14, -3.6, 3.5, 2, 2, silver); box(18, -14, -3.6, 3.5, 2, 2, silver);
    // 送信機2台と受信機
    for (const [x, k] of [[-16, 0], [16, 1]]) {
      const z = 1.5 + Math.max(0, Math.sin(p * 2 + k * Math.PI)) * 2.5;
      one(() => {
        box(x, 0, z, 6.8, 7.4, 5, (lx, ly, lz, a, b, c) => c > 0.9 ? (Math.hypot(lx, ly + 1) < 4.6 ? (((Math.floor(lx) + Math.floor(ly)) & 1) ? meshD : mesh) : mic) : (b > 0.9 && lz > 2.4 ? silver : mic));
      });
      ell(x, 7.6, z - 0.5, 1.5, 0.8, 1.5, (t + k * 12) % 24 < 16 ? flat("#ff5a6a") : flat("#8a2c3c"));
    }
    box(0, -1, 0.5, 6.6, 6.6, 4, (x, y, z, a, b, c) => {
      if (c > 0.9 && Math.abs(x) < 5 && Math.abs(y) < 5) {
        const h = 2 + Math.abs(Math.sin(Math.floor((x + 5) / 2) * 1.7 + p * 4)) * 6;
        return 4.5 - y < h && ((x + 8) % 2) < 1.2 ? bar : screen;
      }
      return silver;
    });
    box(0, -3, 8, 1.6, 1.6, 4, mic);
    // 前面の充電ランプが順に灯る
    const step = Math.floor(t / 8) % 6;
    for (let k = 0; k < 3; k++) {
      const x = -8 + k * 8, lit = step > k || step === 5;
      ell(x, 15, -11, 2.2, 1.1, 2.2, lit ? on : off);
      if (lit && step === k + 1) { const a = sc([x, 17, -11]); blob([[a[0], a[1] + 3], [a[0] - 3, a[1]], [a[0] + 3, a[1]]], hex("#d0ffc8"), hex("#2a7a40")); }
    }
    twinkle(t, 12, 14, 30); twinkle(t, 34, 63, 24); twinkle(t, 44, 56, 62);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return wireless_mic_charge_case_iso;
},
function(){
const park_insect_hotel_post_iso = (() => {
  // 竹筒と松ぼっくりが詰まる昆虫ホテル柱　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 39, OY = 42, K = 0.79;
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

  // 動かない立体は初回だけ描き、その結果を毎コマの下地に使う
  const layers = [col, lin, top, dep, oid, fc], NEAR = [-1, 1, -size, size];
  let baked = null, baseId = 0;
  function render(t) {
    if (!baked) {
      prims = []; after = []; nid = 0; gid = 0;
      still();
      col.fill(0); dep.fill(-1e9); oid.fill(0); fc.fill(0);
      trace();
      baked = layers.map(a => a.slice());
      baseId = nid;
    }
    layers.forEach((a, i) => a.set(baked[i]));
    buf.fill(0);
    prims = []; after = []; nid = baseId; gid = 0;
    scene(t, t / N * TAU);
    trace();
    compose();
  }
  function trace() {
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
  }
  function compose() {
    // 立体の境目は濃い線、上面の手前の稜線は明るい線
    for (let y = 1; y < size - 1; y++) for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (!col[i]) continue;
      let c = col[i];
      if (fc[i] === 1 && fc[i + size] === 2 && oid[i + size] === oid[i]) c = top[i];
      for (const o of NEAR) {
        const j = i + o;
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

  const wood = ramp("#b5763a"), dark = ramp("#4a2a1c"), roof = ramp("#c4493a"), roof2 = ramp("#8f2f2c"), bamboo = ramp("#e0b458", 0.5), ringc = ramp("#f4d890", 0.4);
  const hole = ramp("#3a2012"), log = ramp("#8a5630"), cut = ramp("#e0a868", 0.45), pine = ramp("#8a5a34"), pine2 = ramp("#b07c48"), grass = ramp("#4fa44a"), yellow = ramp("#ffd02c", 0.45), wing = ramp("#dff4ff", 0.2);
  const HOLES = [[-3.5, -3, 1.9], [3.5, -3.5, 1.6], [0, 1, 2], [-4.5, 3, 1.5], [4, 3.5, 1.7]];
  function still() {
    cone(0, -2, -32, -22, 4.2, 4.2, wood);
    cone(0, -2, -33, -31, 9, 8, grass);
    // 枠
    box(0, -7.5, 0, 19, 1.5, 21, dark);
    for (const x of [-18, 18]) box(x, 0, 0, 2.2, 7, 21, wood);
    for (const z of [-21, -1, 20]) box(0, 0, z, 20, 7, 1.6, wood);
    prism([[-20, 0], [20, 0], [0, 14]], 1, 0, -1, 21.5, 6.5, (x, y, z) => Math.hypot(x, z - 5) < 2.6 ? hole : wood);
    for (const s of [-1, 1]) box(s * 12, 0, 29.4, 15.4, 10, 1.7, (x, y, z, a, b, c) => c > 0.9 ? (((x + 60) % 5) < 1.2 ? roof2 : roof) : roof2, rot(0, 1, 0, s * Math.atan2(14, 20)));
    ball([0, 1, 37.5], 2, wood);
    // 竹筒の束（上段左）と穴あき丸太（上段右）
    const tubeAt = (x, z, r) => {
      rod([x, -5, z], [x, 6.5, z], r, r, bamboo);
      tube(x, 6.6, -0.5, 0.5, r, r * 0.55, ringc, rot(1, 0, 0, -Math.PI / 2));
      ell(x, 6, z, r * 0.58, 0.8, r * 0.58, hole);
    };
    const bundle = [[-12.5, 4.5], [-6, 4.5], [-9.2, 9.8], [-12.5, 15], [-6, 15]];
    for (const [x, z] of bundle) one(() => {
      rod([x, -5, z], [x, 6.5, z], 3.3, 3.3, (lx, ly, lz) => Math.hypot(lx, ly) < 1.8 && lz > 5 ? hole : Math.hypot(lx, ly) < 3 && lz > 5 ? ringc : bamboo);
    });
    rod([8, -5, 9.5], [8, 6.5, 9.5], 8.6, 8.6, (x, y, z) => {
      if (z < 5.5) return log;
      for (const [hx, hy, r] of HOLES) if (Math.hypot(x - hx, y - hy) < r) return hole;
      return Math.hypot(x, y) > 7.2 ? log : (Math.abs(Math.hypot(x, y) - 5.6) < 0.5 ? wood : cut);
    });
    // 松ぼっくり（下段）
    for (const [x, z, s] of [[-10, -11.5, 1.1], [2, -13, 0.95], [11, -10.5, 1.05]]) {
      ell(x, 2, z, 5.6 * s, 5.6 * s, 7.8 * s, (lx, ly, lz) => {
        const a = Math.atan2(ly, lx) * 3 + Math.floor(lz / 2.6) * 1.6;
        return ((lz + 40) % 2.6) < 0.9 ? dark : Math.sin(a * 2) > 0.3 ? pine2 : pine;
      });
    }
  }
  function scene(t, p) {
    // 根元の草がそよぐ
    for (let i = 0; i < 7; i++) { const x = -9 + i * 3, y = 4 + (i % 3) * 2; rod([x, y, -32], [x + Math.sin(p + i) * 1.5, y, -26 - (i % 2) * 3], 1, 0.4, grass); }
    // 黄金のハチが顔を出して引っ込む
    const k = t < 8 ? 0 : t < 16 ? (t - 8) / 8 : t < 36 ? 1 : t < 44 ? 1 - (t - 36) / 8 : 0;
    const B = [-9, 3 + k * 10, 9.8 + Math.sin(p * 3) * k];
    ell(B[0], B[1], B[2], 3.6, 3.6, 3.6, yellow);
    ell(B[0], B[1] - 4, B[2], 3, 3.2, 3, (x, y) => ((y + 9) % 2.4) < 1.1 ? dark : yellow);
    if (k > 0.6) {
      const f = t % 2 ? 2 : 0;
      for (const s of [-1, 1]) ell(B[0] + s * 4, B[1] - 2 - s, B[2] + 3 + f, 3, 1.6, 2.2, wing);
      for (const s of [-1.6, 1.6]) rod([B[0] + s, B[1] + 1, B[2] + 2], [B[0] + s * 2, B[1] + 2, B[2] + 6], 0.55, 0.55, dark);
    }
    stamp([B[0] + 2, B[1] + 4, B[2]], ["K.K", "K.K"], { K: INK }, 6);
    twinkle(t, 22, 15, 20); twinkle(t, 40, 66, 58);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return park_insect_hotel_post_iso;
},
function(){
const reuleaux_triangle_drill_iso = (() => {
  // おむすび型が四角を掘るルーロー三角　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 40, OY = 37, K = 0.72;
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

  const blue = ramp("#2f6fe0"), bluel = ramp("#6aa8ff", 0.4), floor_ = ramp("#1c2452"), grid = ramp("#2c3870"), redr = ramp("#e8404a"), redl = ramp("#ff7a74");
  const metal = ramp("#c4cce0", 0.6), gold = ramp("#ffcc3c");
  const W = 34, V = [0, 1, 2].map(i => { const a = i * TAU / 3 + Math.PI / 2; return [Math.cos(a) * W / Math.sqrt(3), Math.sin(a) * W / Math.sqrt(3)]; });
  const outline = [];
  for (let i = 0; i < 3; i++) {
    const c = V[i], a = V[(i + 1) % 3], b = V[(i + 2) % 3];
    const a0 = Math.atan2(a[1] - c[1], a[0] - c[0]);
    let d = Math.atan2(b[1] - c[1], b[0] - c[0]) - a0;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    for (let k = 0; k < 10; k++) outline.push([c[0] + Math.cos(a0 + d * k / 10) * W, c[1] + Math.sin(a0 + d * k / 10) * W]);
  }
  // 回転角ごとに外接正方形が枠の内側へぴたりと収まる中心を求める
  function pose(a) {
    const c = Math.cos(a), s = Math.sin(a), pts = outline.map(q => [q[0] * c - q[1] * s, q[0] * s + q[1] * c]);
    let x0 = 99, x1 = -99, y0 = 99, y1 = -99;
    for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const dx = -(x0 + x1) / 2, dy = -(y0 + y1) / 2;
    return { pts: pts.map(q => [q[0] + dx, q[1] + dy]), dx, dy, corners: V.map(q => [q[0] * c - q[1] * s + dx, q[0] * s + q[1] * c + dy]) };
  }
  function scene(t, p) {
    const h = W / 2, now = pose(t / N * TAU / 3 * 1);
    box(0, 0, -9, h + 6, h + 6, 2, blue);
    box(0, 0, -6.8, h, h, 0.4, (x, y) => ((x + 40) % 8.5) < 1 || ((y + 40) % 8.5) < 1 ? grid : floor_);
    for (const s of [-1, 1]) {
      box(s * (h + 3), 0, -2, 3, h + 6, 5, (x, y, z, a, b, c) => c > 0.9 && Math.abs(x) < 0.7 ? bluel : blue);
      box(0, s * (h + 3), -2, h, 3, 5, (x, y, z, a, b, c) => c > 0.9 && Math.abs(y) < 0.7 ? bluel : blue);
    }
    for (const x of [-1, 1]) for (const y of [-1, 1]) ell(x * (h + 3), y * (h + 3), 3.4, 2, 2, 1.4, metal);
    prism(now.pts, 2, 0, 0, -1.5, 5, (x, y, z, a, b, c) => {
      if (c < 0.9) return redr;
      return Math.hypot(x - now.dx, y - now.dy) < 9 && Math.hypot(x - now.dx, y - now.dy) > 7.4 ? redl : redr;
    });
    for (const [x, y] of now.corners) ell(x * 0.9 + now.dx * 0.1, y * 0.9 + now.dy * 0.1, 3.8, 2.4, 2.4, 1.4, gold);
    ell(now.dx, now.dy, 4, 4.4, 4.4, 2.6, metal);
    ell(now.dx, now.dy, 6.4, 1.6, 1.6, 1, floor_);
    // 中心の軌跡
    after.push(() => {
      for (let k = 1; k < 16; k += 2) {
        const q = pose((t - k) / N * TAU / 3), a = sc([q.dx * 3, q.dy * 3, 7]);
        px(a[0], a[1], k < 6 ? WHITE : hex("#ffd94a"));
      }
    });
    twinkle(t, 6, 13, 26); twinkle(t, 30, 67, 52);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return reuleaux_triangle_drill_iso;
},
function(){
const biolum_dino_tide_shore_iso = (() => {
  // 波打ち際が蒼白く光る夜光虫の砂浜　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 40, OY = 41, K = 0.69;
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

  const sand = ramp("#2c3668"), sand2 = ramp("#404a86"), wet = ramp("#222a58"), sea = ramp("#1a3a92", 0.4), sea2 = ramp("#2458c0", 0.4), rock = ramp("#5a5478");
  const glow = flat("#4ff4ff"), glow2 = flat("#1fb8f0"), white = flat("#e8ffff"), stratum = ramp("#1a1a40"), moon = ramp("#ffe890", 0.4);
  const H = 24;
  function scene(t, p) {
    const reach = -3 + 9 * (0.5 - 0.5 * Math.cos(p));
    const front = y => reach + Math.sin(y * 0.24 + p) * 3 + Math.sin(y * 0.55 - p * 2) * 1.4;
    box(0, 0, -7, H, H, 7, (x, y, z, a, b, c) => {
      if (c > 0.9) {
        const f = front(y), d = x - f;
        if (d < -0.4) {
          const w = Math.sin(x * 0.55 + Math.sin(y * 0.3) * 2 - p * 2);
          if (d > -4) return glow;
          if (d > -7) return glow2;
          return w > 0.86 ? glow2 : w > 0.35 ? sea2 : sea;
        }
        if (d < 2) return white;
        // 引いた後に残る光粒
        const h = Math.sin(Math.floor(x / 2) * 127.1 + Math.floor(y / 2) * 311.7) * 43758.5, r = h - Math.floor(h);
        if (x < 8 && d > 0 && r > 0.9 && Math.sin(p + r * 40) > -0.2) return r > 0.95 ? glow : glow2;
        if (x < 7) return wet;
        return r < 0.1 ? sand2 : sand;
      }
      const edge = a > 0.9 ? -H > 0 : x < front(H);
      if (edge && z > 2) return z > 5 ? glow2 : sea2;
      return z < -2 ? stratum : z < 3 ? wet : sand;
    });
    // 盛り上がる波頭
    for (let y = -H + 2; y <= H - 2; y += 4) {
      const k = 0.5 + 0.5 * Math.sin(y * 0.3 + p * 2);
      ell(front(y) - 1.5, y, 0, 3, 3, 1.2 + k * 2.4, (lx, ly, lz) => lz > 0.8 + k ? white : lz > -0.2 ? glow : glow2);
    }
    ell(15, -12, 1, 4.6, 3.6, 2.8, rock); ell(19, -7, 0.5, 2.6, 2.6, 2, rock);
    ell(14, 13, 0.5, 2.8, 2.4, 1.4, sand2);
    // 三日月
    prism([[-1, 7], [-5, 4], [-6, -1], [-3, -6], [2, -7], [6, -4], [1, -3], [-1, 0], [-1, 4]].slice(0, 5), 2, -100, -100, -100, 1, moon);
    after.push(() => {
      for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy), e = Math.hypot(dx - 3, dy + 2);
        if (d <= 5.6 && e > 4.8) px(63 + dx, 17 + dy, hex(dx + dy > 2 ? "#e8b84a" : "#ffe890"));
        else if (d <= 6.6 && e > 3.8) px(63 + dx, 17 + dy, INK);
      }
    });
    for (let i = 0; i < 6; i++) {
      const u = (t / N + i * 0.17) % 1, a = sc([front(-18 + i * 7) - 2, -18 + i * 7, 3 + u * 10]);
      if (u < 0.7) mote(a[0], a[1], hex(u < 0.35 ? "#c8ffff" : "#4ff4ff"), false, hex("#1a3a7a"));
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return biolum_dino_tide_shore_iso;
},
function(){
const bg_sky_windmill_island_iso = (() => {
  // 雲海に浮かぶ岩島で白い風車が回る景　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 40, OY = 40, K = 0.66;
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

  const cloud = ramp("#f4f8ff", 0.22), cloud2 = ramp("#d8e6fc", 0.25), grass = ramp("#5cbc4a"), grass2 = ramp("#86d45a", 0.45), soil = ramp("#a86c3c"), rock = ramp("#7c6488");
  const wall = ramp("#f4e2bc", 0.4), roof = ramp("#dc4438"), wood = ramp("#8a5434"), sail = ramp("#ffffff", 0.22), frame = ramp("#b08050"), leaf = ramp("#3c9c48"), win = flat("#5ac8f0"), gold = ramp("#ffcc3c");
  function scene(t, p) {
    const bob = Math.sin(p) * 1.4;
    group(rot(0, 0, 1, 0), [0, 0, 0], [0, 0, bob], () => {
      cone(0, 0, -22, -5, 1.5, 21, (x, y, z) => Math.sin(Math.atan2(y, x) * 7 + z * 0.6) > 0.3 ? rock : soil);
      cone(0, 0, -5, -2, 21.5, 23, soil);
      cone(0, 0, -2, 1, 23.5, 23, (x, y, z, a, b, c) => c > 0.9 ? (Math.sin(x * 0.55) * Math.sin(y * 0.6) > 0.35 ? grass2 : grass) : grass);
      // 風車小屋
      cone(-4, -4, 1, 25, 9, 6.4, (x, y, z) => {
        const a = Math.atan2(y, x) - 1.15;
        if (Math.hypot(a * 8, z + 6) < 3.4 || (Math.abs(a * 8) < 2.6 && z < -6 && z > -11)) return wood;
        return wall;
      });
      cone(-4, -4, 25, 36, 9.4, 0.6, roof);
      cone(-4, -4, 24, 26, 9.4, 9.4, roof);
      // 正面(+y)を向く4枚の羽根
      const hub = [-3, 8, 24];
      rod([-4, 1, 23], hub, 1.6, 1.6, wood);
      for (let k = 0; k < 4; k++) {
        const M = rot(0, 1, 0, t / N * TAU / 4 + k * TAU / 4 + 0.35);
        group(M, hub, [0, 0, 0], () => {
          box(hub[0] + 9, hub[1] + 1, hub[2], 9, 0.7, 0.9, frame);
          box(hub[0] + 11, hub[1] + 0.6, hub[2] - 3.4, 7, 0.5, 3.2, (x, y, z) => ((x + 21) % 4.6) < 0.9 || Math.abs(z) > 2.4 ? frame : sail);
        });
      }
      ball([hub[0], hub[1] + 2, hub[2]], 2.2, gold);
      stamp([4, 3, 8], ["WW.WW", "WW.WW", ".....", "WW.WW"], { W: hex("#5ac8f0") }, 4);
      for (const [x, y, s] of [[15, -6, 1.05], [-17, 6, 0.8], [8, 15, 0.6]]) {
        cone(x, y, 1, 5, 1.2, 1.2, wood);
        ell(x, y, 5 + 4 * s, 4.6 * s, 4.6 * s, 5 * s, leaf);
      }
      for (const [x, y, c] of [[15, 9, "#ff8aa8"], [-8, 17, "#ffe050"], [18, 2, "#ffffff"], [1, 18, "#ff8aa8"]]) ell(x, y, 2, 1.3, 1.3, 1.1, flat(c));
    });
    // 雲海
    const clouds = [[-19, 9, -22, 9], [-9, 17, -24, 10], [4, 21, -25, 9], [15, 11, -23, 10], [21, -4, -22, 8], [7, 6, -28, 10], [-22, -5, -23, 8]];
    clouds.forEach(([x, y, z, r], i) => {
      const d = Math.sin(p + i * 1.4) * 1.3;
      one(() => {
        ell(x + d, y - d, z, r, r, r * 0.62, cloud);
        ell(x + d - 5, y - d + 5, z - 1.5, r * 0.62, r * 0.62, r * 0.45, cloud2);
      });
    });
    // 流れる小雲
    for (const [ph, z] of [[0, 10], [0.5, -6]]) {
      const u = (t / N + ph) % 1, d = -30 + u * 60, s = Math.min(1, Math.min(u, 1 - u) * 5);
      if (s > 0.25) one(() => {
        const c = [d * 0.8 + 6, -d * 0.8 + 6, z];
        ell(c[0], c[1], c[2], 4.6 * s, 4.6 * s, 3 * s, cloud);
        ell(c[0] + 3.6, c[1] - 3.6, c[2] - 0.8, 3 * s, 3 * s, 2.2 * s, cloud);
        ell(c[0] - 3.6, c[1] + 3.6, c[2] - 0.8, 3 * s, 3 * s, 2.2 * s, cloud);
      });
    }
    twinkle(t, 10, 15, 16); twinkle(t, 32, 66, 24);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return bg_sky_windmill_island_iso;
},
function(){
const medical_ekg_suction_bulbs_iso = (() => {
  // 胸に吸着する青い心電図吸着球　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 42, OY = 38, K = 0.74;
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

  const steel = ramp("#c2cce2", 0.62), steelD = ramp("#8c96b8", 0.6), rubber = ramp("#32b8f0"), band = ramp("#1a7ac0"), cable = ramp("#3cb45c"), plug = ramp("#f2c440"), inside = ramp("#4a5070");
  function electrode(x, y, z, s, q) {
    tube(x, y, z, z + 3 * s, 14 * s, 9 * s, steel);
    cone(x, y, z + 1 * s, z + 2 * s, 10 * s, 10 * s, inside);
    cone(x, y, z + 3 * s, z + 9 * s, 12.5 * s, 7 * s, (lx, ly, lz) => Math.abs(lz) < 0.8 ? steelD : steel);
    cone(x, y, z + 9 * s, z + 13 * s, 6 * s, 5.4 * s, steelD);
    // 握ると凹むゴム球
    const h = 10.5 * s * (1 - 0.34 * q), r = 11 * s * (1 + 0.14 * q);
    cone(x, y, z + 13 * s, z + 15 * s, 5 * s, 5 * s, band);
    ell(x, y, z + 14 * s + h, r, r, h, (lx, ly, lz, a, b, c) => Math.hypot(a + 0.25, b - 0.45, c - 0.86) < 0.24 ? flat("#eafcff") : rubber);
  }
  function scene(t, p) {
    const squeeze = u => u < 6 ? u / 6 : u < 10 ? 1 : u < 18 ? 1 - (u - 10) / 8 : 0;
    const a = [-13, 13, -20], b = [12, -12, -12];
    electrode(a[0], a[1], a[2], 1.1, squeeze(t));
    electrode(b[0], b[1], b[2], 0.92, squeeze((t + 24) % 48));
    const path = [[b[0] + 9, b[1], b[2] + 6], [b[0] + 18, b[1] + 6, b[2] - 2], [15, 9, -17], [8, 19, -18], [-2, 16, -17], [a[0] + 10, a[1], a[2] + 6]];
    wire(path, 1.5, cable);
    rod([11, 17, -18], [16, 12, -18], 3, 3, plug);
    after.push(() => {
      const u = (t / N * 2) % 1, i = Math.floor(u * 5), f = u * 5 - i, m = path[i], n = path[i + 1];
      const s = sc([m[0] + (n[0] - m[0]) * f, m[1] + (n[1] - m[1]) * f, m[2] + (n[2] - m[2]) * f + 2]);
      px(s[0], s[1], WHITE); px(s[0] + 1, s[1], hex("#c8ffd0"));
    });
    for (const [at, q] of [[4, a], [28, b]]) { const s = sc([q[0] + 9, q[1] + 9, q[2] + 2]); twinkle(t, at, s[0], s[1], hex("#8fdcff")); }
    twinkle(t, 18, 20, 16); twinkle(t, 40, 64, 56);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return medical_ekg_suction_bulbs_iso;
},
function(){
const human_lacrimal_gland_iso = (() => {
  // 涙を育む目尻の淡紅涙腺　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 36, OY = 34, K = 0.8;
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

  const sclera = ramp("#f4f2fa", 0.34), vein = ramp("#e8a0a8", 0.3), iris = ramp("#2f9ab8"), irisL = ramp("#6cd0dc", 0.4), pupil = flat("#1c1430"), glint = flat("#ffffff");
  const gland = ramp("#f08aa0", 0.45), glandL = ramp("#ffb0bc", 0.4), duct = ramp("#d8607c"), water = ramp("#6cd0ff", 0.4), lid = ramp("#f4b694", 0.45);
  const E = [-4, 4, -5], R = 20;
  // 虹彩の向き（手前やや左）
  const F = [0.46, 0.75, 0.47];
  function scene(t, p) {
    const look = Math.sin(p) * 0.045;
    ball(E, R, (x, y, z) => {
      const d = (x * (F[0] - look) + y * (F[1] + look) + z * F[2]) / R / Math.hypot(F[0] - look, F[1] + look, F[2]);
      const spec = Math.hypot(x / R - 0.22, y / R - 0.6, z / R - 0.77);
      if (spec < 0.14) return glint;
      if (d > 0.975) return pupil;
      if (d > 0.885) return d > 0.945 ? irisL : iris;
      if (d > 0.86) return ramp("#1a5070");
      if (Math.abs(Math.sin(Math.atan2(z, x - y) * 5 + d * 9)) < 0.09 && d < 0.55) return vein;
      return sclera;
    });
    // 下まぶた
    tube(E[0], E[1], E[2] - 14, E[2] - 10, 19.5, 16.5, lid);
    // 目の斜め上の腺（アーモンド形の房）
    const beat = 1 + 0.05 * Math.sin(p * 2), G = [11, -13, 17];
    one(() => {
      for (const [dx, dy, dz, r] of [[0, 0, 0, 7], [-5, 4, 2, 5.6], [5, -5, -2, 5.4], [-9, 8, 1, 3.8], [9, -9, -5, 3.6], [1, 1, 4.5, 4.6]])
        ell(G[0] + dx, G[1] + dy, G[2] + dz, r * beat, r * beat, r * 0.78 * beat, (x, y, z) => Math.sin(x * 1.3) * Math.sin(y * 1.2 + z) > 0.45 ? glandL : gland);
    });
    for (const [a, b] of [[[5, -7, 15], [0, 2, 16]], [[10, -8, 12], [7, 2, 12]]]) wire([a, b], 1.1, duct);
    // 涙粒
    const u = (t % 48) / 48;
    let x, y, z, s;
    if (u < 0.35) { x = 8; y = 3; z = 11; s = 1 + u / 0.35 * 3; }
    else { const v = (u - 0.35) / 0.65; x = 8 + v * 8; y = 3 + v * 14; z = 11 - v * v * 36; s = 4; }
    if (u < 0.94) {
      one(() => {
        ell(x + 4, y + 4, z, s, s, s, (lx, ly, lz) => lz > s * 0.4 && ly > 0 ? glint : water);
        rod([x + 4, y + 4, z + s * 0.55], [x + 4, y + 4, z + s * 2.1], s * 0.75, 0.3, water);
      });
    }
    twinkle(t, 14, 62, 45, hex("#8fdcff")); twinkle(t, 38, 16, 20, hex("#8fdcff"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return human_lacrimal_gland_iso;
},
function(){
const web_sticky_header_pin_iso = (() => {
  // 上部に留まり続ける固定ヘッダーUI　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 39, OY = 40, K = 0.87;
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

  const frame = ramp("#dfe6f8", 0.42), page = ramp("#f8faff", 0.18), card = ramp("#c2cce6", 0.35), line = ramp("#8c98bc", 0.4), head = ramp("#2f7cf0"), headL = ramp("#7cbcff", 0.35);
  const pin = ramp("#f0404c"), steel = ramp("#c0c8dc", 0.6), thumbs = [ramp("#ffb648"), ramp("#48c890"), ramp("#b078f0")], dots = [flat("#ff6a6a"), flat("#ffd04a"), flat("#5ad87a")];
  const rounded = (hx, hz, r) => {
    const pts = [];
    for (const [cx, cz, a] of [[hx - r, hz - r, 0], [r - hx, hz - r, 1], [r - hx, r - hz, 2], [hx - r, r - hz, 3]])
      for (let i = 0; i <= 4; i++) { const g = (a + i / 4) * Math.PI / 2; pts.push([cx + Math.cos(g) * r, cz + Math.sin(g) * r]); }
    return pts;
  };
  const body = rounded(24, 27, 5);
  function scene(t, p) {
    const scroll = t / N * 39;
    prism(body, 1, 0, 0, 0, 3, (x, y, z, a, b) => {
      if (b < 0.9) return frame;
      if (Math.abs(x) > 21.5 || z < -24 || z > 14) return frame;
      if (x > 18.5) return ((z - scroll * 0.5 + 100) % 39) < 12 ? line : card;
      // 下の行が上へ流れる
      const v = ((-z + scroll + 130) % 13), row = Math.floor((-z + scroll + 130) / 13) % 3;
      if (v < 10) {
        if (x > -19 && x < -11 && v > 2 && v < 8) return thumbs[row];
        if (x > -8 && x < 14 && v > 2.4 && v < 4.4) return line;
        if (x > -8 && x < 8 + row * 3 && v > 6 && v < 7.6) return line;
        if (x < 16.5) return card;
      }
      return page;
    });
    // 浮いて固定される青いヘッダー
    const shine = -40 + ((t * 2.4) % 96);
    box(0, 7, 20, 25.5, 2.2, 8, (x, y, z, a, b, c) => {
      const d = x + z * 0.7 - shine;
      if (b > 0.9) {
        for (let k = 0; k < 3; k++) if (Math.hypot(x + 20 - k * 5, z - 1) < 1.8) return dots[k];
        if (x > -3 && x < 14 && Math.abs(z - 1) < 1.8) return page;
        if (d > 0 && d < 4) return headL;
        return z < -6 ? ramp("#1c54b8") : head;
      }
      return c > 0.9 ? headL : head;
    });
    // 小さな赤ピン
    const tap = t % 24 < 4 ? 1 : 0;
    rod([18, 9, 24], [21 - tap, 14 - tap, 28 - tap], 0.9, 0.9, steel);
    ell(21 - tap, 14 - tap, 28 - tap, 3, 3, 1.8, pin);
    rod([21 - tap, 14 - tap, 28 - tap], [23 - tap, 17 - tap, 32 - tap], 1.8, 2.2, pin);
    ball([23.5 - tap, 18 - tap, 33 - tap], 4, (x, y, z, a, b, c) => Math.hypot(a + 0.25, b - 0.45, c - 0.86) < 0.3 ? flat("#ffd0d0") : pin);
    twinkle(t, 6, 16, 22, hex("#8fd0ff")); twinkle(t, 30, 68, 50, hex("#8fd0ff"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return web_sticky_header_pin_iso;
}
]);
