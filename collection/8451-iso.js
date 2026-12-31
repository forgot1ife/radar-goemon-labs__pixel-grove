window.pixelBatch("8451-iso",[
function(){
const fx_magnetic_field_arcs_iso = (() => {
  // 青と赤の磁力線に火花が走る磁気波　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 40, OY = 43, K = 0.81;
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

  const red = ramp("#e8404f"), blue = ramp("#3b7ff0"), steel = ramp("#8d93b5");
  const tones = ["#f0556a", "#d95aa0", "#a86ae0", "#7480f0", "#4a9cf5"].map(h => ramp(h, 0.4));
  const P1 = [-13, 13, 0], P2 = [13, -13, 0];
  // 磁力線：両極の近くが膨らみ中央がくびれる蝶の羽根形を、上下と前後に張る
  const arcs = [];
  for (const [amp, depth] of [[30, -9], [19, -4], [9, 8], [-28, -9], [-17, -4], [-8, 8]])
    arcs.push(s => {
      const hump = Math.abs(Math.sin(TAU * s)), arch = Math.sin(Math.PI * s);
      const u = -Math.cos(Math.PI * s) * 14 - Math.sin(TAU * s) * Math.abs(amp) * 0.3, d = depth * arch;
      return [u + d, -u + d, amp * (0.72 * Math.pow(hump, 0.7) + 0.3 * arch)];
    });
  function scene(t, p) {
    const pulse = Math.sin(p * 2);
    arcs.forEach((f, i) => {
      const r = i % 3 === 0 ? 1.15 : 0.85;
      for (let k = 0; k < 5; k++) wire([0, 1, 2, 3, 4].map(j => f((k + j / 4) / 5)), r, tones[k]);
    });
    ball(P1, 8 + 0.4 * pulse, red); ball(P2, 8 - 0.4 * pulse, blue);
    cone(P1[0], P1[1], -12, -7, 5, 3, steel); cone(P2[0], P2[1], -12, -7, 5, 3, steel);
    stamp([P1[0] + 5, P1[1] + 5, 4], ["..W..", "..W..", "WWWWW", "..W..", "..W.."], { W: WHITE }, 9);
    stamp([P2[0] + 5, P2[1] + 5, 4], ["WWWWW", "WWWWW"], { W: WHITE }, 9);
    after.push(() => {
      arcs.forEach((f, i) => {
        const u = (t / N * 2 + i * 0.17) % 1, a = sc(f(u));
        if (u > 0.12 && u < 0.88) {
          const b = sc(f(u - 0.05));
          px(b[0], b[1], hex("#fff2a8"));
          px(a[0], a[1], WHITE); px(a[0] + 1, a[1], WHITE); px(a[0] - 1, a[1], hex("#ffe45c"));
          px(a[0], a[1] + 1, hex("#ffe45c")); px(a[0], a[1] - 1, hex("#ffe45c"));
        }
      });
    });
    twinkle(t, 4, 62, 14, hex("#8fd4ff")); twinkle(t, 28, 17, 63, hex("#ff9aa8"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return fx_magnetic_field_arcs_iso;
},
function(){
const brazilian_pandeiro_drum_iso = (() => {
  // 金属円盤が輝くブラジルの太鼓パンデイロ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 40, OY = 38, K = 0.77;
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

  const wood = ramp("#c8762a"), head = ramp("#fbf1da", 0.28), silver = ramp("#c9d3e8", 0.6), dark = ramp("#4a2418");
  const red = flat("#d8433f"), green = flat("#2f9e74"), gold = flat("#e3a83a");
  function scene(t, p) {
    const sh = Math.sin(p * 6), shake = [Math.round(sh * 1.2), -Math.round(sh * 1.2), 0];
    const tilt = rot(1, -1, 0, -0.48 + 0.05 * Math.sin(p * 3));
    group(tilt, [0, 0, 0], shake, () => {
      tube(0, 0, -6.5, 5.5, 23.5, 20.5, (x, y, z) => {
        const a = Math.atan2(y, x);
        for (let k = 0; k < 5; k++) {
          const d = Math.atan2(Math.sin(a - 0.79 - k * TAU / 5), Math.cos(a - 0.79 - k * TAU / 5));
          if (Math.abs(d) < 0.27 && Math.abs(z) < 4.2) return dark;
        }
        return Math.abs(z) > 4.6 ? ramp("#e0a24a") : (Math.sin(a * 17 + z) > 0.8 ? ramp("#a85a1e") : wood);
      });
      cone(0, 0, -1, 3, 21, 21, (x, y) => {
        const d = Math.hypot(x, y), a = Math.atan2(y, x);
        if (d > 19.2) return silver;
        if (d > 15.2 && d < 17.8) {
          const q = (a / TAU * 18 + 18) % 1;
          if (Math.abs(q - 0.5) * 3.6 + Math.abs(d - 16.5) < 1.5) return (Math.floor(a / TAU * 18 + 18) % 2) ? red : green;
          return head;
        }
        if (Math.abs(d - 14) < 0.6 || Math.abs(d - 7) < 0.55) return gold;
        if (d < 5 && (Math.abs(x) + Math.abs(y) < 5.5)) return d < 2 ? red : gold;
        return head;
      });
      for (let k = 0; k < 5; k++) {
        const a = 0.79 + k * TAU / 5, c = Math.cos(a) * 25.4, s = Math.sin(a) * 25.4;
        const j = Math.sin(p * 6 + k * 1.7);
        for (const h of [-2.3, 1.9]) one(() => {
          const z = h + j * 0.9 * Math.sign(h);
          cone(c, s, z - 0.8, z + 0.8, 5.8, 5.8, (x, y) => Math.hypot(x, y) < 2.2 ? ramp("#8b94b8") : silver);
        });
        ball([c, s, 3.4 + j * 0.9], 1.3, ramp("#e8eefc", 0.5));
      }
    });
    twinkle(t, 2, 14, 17); twinkle(t, 18, 67, 30); twinkle(t, 33, 22, 64);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return brazilian_pandeiro_drum_iso;
},
function(){
const climbing_wood_hangboard_iso = (() => {
  // 指の力を鍛える木製クライミング板　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 40, OY = 41, K = 1.02;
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

  const wood = ramp("#e2aa62", 0.5), grain = ramp("#c98d48", 0.5), pale = ramp("#f0c988", 0.45), hole = ramp("#5a2e1c"), deep = ramp("#2e1620");
  const steel = ramp("#aab0c8");
  const slots = [[-13, 7, 10, 3.4], [13, 7, 10, 3.4], [-16.5, -3, 6, 2.6], [0, -3, 7.5, 2.6], [16.5, -3, 6, 2.6], [-18, -11.5, 4.5, 1.8], [-6, -11.5, 4.5, 1.8], [6, -11.5, 4.5, 1.8], [18, -11.5, 4.5, 1.8]];
  function face(x, y, z, a, b, c) {
    const g = () => Math.sin(z * 1.35 + Math.sin(x * 0.17) * 2.4 + x * 0.04) > 0.82 ? grain : wood;
    if (c > 0.9) {
      if (Math.hypot((Math.abs(x) - 15) / 8, y / 3.6) < 1) return Math.hypot((Math.abs(x) - 15) / 8, (y - 1) / 3) < 0.8 ? hole : grain;
      return pale;
    }
    if (b > 0.9) {
      for (const [sx, sz, w, h] of slots) {
        const qx = Math.max(0, Math.abs(x - sx) - (w - h)), qz = z - sz, d = Math.hypot(qx, qz);
        if (d < h) return qz > h * 0.15 ? deep : hole;
        if (d < h + 1.2 && qz < 0) return pale;
      }
      return g();
    }
    return g();
  }
  function scene(t, p) {
    const bob = Math.round(Math.sin(p) * 1);
    one(() => {
      box(0, 0, bob, 26, 6, 15, face);
      box(0, 0, 15.6 + bob, 24, 6, 1.6, face);
    });
    for (const x of [-22.5, 22.5]) for (const z of [13, -12]) ell(x, 6.2, z + bob, 1.6, 1.2, 1.6, steel);
    // 溝の縁から舞うチョーク
    const chalk = [];
    slots.slice(0, 7).forEach((s, i) => {
      for (let k = 0; k < 2; k++) {
        const u = (t / N * 2 + i * 0.29 + k * 0.5) % 1, a = sc([s[0] + Math.sin(i * 5 + k * 3) * s[2] * 0.7 + u * 3, 8, s[1] - s[3] + bob + u * 9]);
        const x = a[0] - Math.round(u * 3), y = a[1];
        if (u < 0.35) chalk.push([x, y], [x + 1, y], [x, y - 1]);
        else if (u < 0.7) chalk.push([x, y], [x + 1, y - 1]);
        else if (u < 0.9) chalk.push([x, y]);
      }
    });
    blob(chalk, WHITE, hex("#a89cb8"));
    twinkle(t, 10, 62, 22); twinkle(t, 34, 14, 30);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return climbing_wood_hangboard_iso;
},
function(){
const bolivian_pollera_skirt_iso = (() => {
  // 幾重にも波打つ鮮やかな桃色民族衣　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 40, OY = 38, K = 0.82;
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

  const pinks = [ramp("#ef3f8f"), ramp("#ff62a8")], deepPink = ramp("#b81f6e"), gold = ramp("#f4c23c"), lace = ramp("#ffe9a0", 0.4), green = ramp("#1f9e72");
  function scene(t, p) {
    const sway = Math.sin(p * 2) * 1.4;
    const tier = (z0, z1, r0, r1, pleat, lag, dx) => {
      cone(dx, -dx, z0, z1, r0, r1, (x, y, z, a, b, c) => {
        if (c > 0.9) return deepPink;
        const q = (Math.atan2(y, x) / TAU * pleat + t / N * 3 + lag + 20) % 1;
        const half = (z1 - z0) / 2, hem = -half + 1.6 + Math.sin(q * TAU) * 1.5;
        if (z < hem - 1.6) return null;
        if (z < hem) return (q * 4 % 1) < 0.62 ? gold : lace;
        if (z < hem + 1.3) return lace;
        if (z > half - 1.4) return deepPink;
        return q < 0.18 ? deepPink : pinks[q < 0.6 ? 1 : 0];
      });
    };
    tier(-20, -3, 27, 19, 12, 0, sway);
    tier(-7, 9, 21.5, 13.5, 11, 0.33, sway * 0.5);
    tier(5, 19, 15.5, 9, 9, 0.66, 0);
    cone(0, 0, 19, 24, 9.4, 9, (x, y, z, a, b, c) => c > 0.9 ? (Math.hypot(x, y) < 7 ? ramp("#6a1240") : gold) : (Math.abs(z) < 1 && (Math.atan2(y, x) * 9 % 2 + 2) % 2 < 0.8 ? lace : gold));
    // 正面の緑のリボン
    ell(6, 8, 23, 3.4, 3.4, 2.4, green);
    ell(2.5, 11.5, 22.5, 3, 2.6, 2, green); ell(10.5, 5, 22.5, 2.6, 3, 2, green);
    rod([7, 9, 21], [9 + sway * 0.4, 14, 11], 1.5, 2.1, green);
    rod([7, 9, 21], [14, 10 - sway * 0.4, 12], 1.5, 2.1, green);
    twinkle(t, 6, 14, 27); twinkle(t, 22, 66, 34); twinkle(t, 38, 60, 14);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return bolivian_pollera_skirt_iso;
},
function(){
const greek_frappe_tall_foam_iso = (() => {
  // 背高グラスに分厚い茶泡のギリシャ珈琲　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 41, OY = 43, K = 0.85;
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

  const coffee = ramp("#6b3418"), coffee2 = ramp("#8a4a22"), foam = ramp("#dba25c", 0.4), cream = ramp("#f2cf92", 0.35), bubble = ramp("#b87a3c", 0.4);
  const ice = ramp("#a8dcf0", 0.35), glass = ramp("#cfeaf8", 0.35), straw = ramp("#1f9a68");
  function scene(t, p) {
    const j = Math.sin(p * 2), R = 14.5;
    tube(0, 0, -27, -23, 15.5, 1, glass);
    cone(0, 0, -23, 1, R - 1, R, (x, y, z, a, b, c) => {
      const u = Math.atan2(y, x) - 0.785;
      if (u > -1.15 && u < -0.8) return glass;
      if (u > 1.05 && u < 1.17) return glass;
      return Math.sin(z * 0.5 + u * 2) > 0.5 ? coffee2 : coffee;
    });
    // 泡の層
    cone(0, 0, 1, 20, R, R + 0.6, (x, y, z) => {
      const a = Math.atan2(y, x), u = a - 0.785;
      if (u > -1.15 && u < -0.8) return cream;
      const edge = -8 + Math.sin(a * 6 + p) * 1.3;
      if (z < edge) return bubble;
      const h = Math.sin(Math.floor(a * 9) * 12.9 + Math.floor(z / 2.2) * 78.2) * 43758.5;
      const f = h - Math.floor(h);
      return f > 0.86 ? cream : f < 0.14 ? bubble : foam;
    });
    one(() => {
      ell(0, 0, 21 + j * 0.6, R + 0.3 + j * 0.5, R + 0.3 - j * 0.5, 4.5 - j * 0.3, (x, y) => (Math.sin(x * 0.9) * Math.sin(y * 0.8) > 0.55 ? foam : cream));
      ell(-3, -2, 24 + j, 6, 6, 3.4, cream);
    });
    tube(0, 0, 22.5, 24.5, 16.2, 14.8, glass);
    // 氷（手前の壁ごしに見える）
    for (const [a, z, s, k] of [[0.45, -16, 4.6, 0], [1.35, -9, 4.4, 2], [0.2, -5, 3.8, 4], [1.15, -19, 3.6, 1]]) {
      const bob = Math.sin(p + k) * 0.8;
      box(Math.cos(a) * 11.8, Math.sin(a) * 11.8, z + bob, s * 0.75, s * 0.75, s * 0.72, ice, rot(0.2, 0.1, 1, a * 0.7 + 0.2));
    }
    rod([1, -3, 18], [8, -13, 37], 1.9, 1.9, straw);
    tube(8, -13, 36, 38, 2.2, 0.9, straw, rot(1, 1, 0, 0.3));
    twinkle(t, 5, 29, 50, hex("#8fdcff")); twinkle(t, 27, 49, 57, hex("#8fdcff")); twinkle(t, 17, 18, 22);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return greek_frappe_tall_foam_iso;
},
function(){
const tin_windup_ferris_wheel_iso = (() => {
  // ぜんまいで色ゴンドラが回る観覧車玩具　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 43, OY = 31, K = 0.92;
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

  const silver = ramp("#c6cee4", 0.6), yellow = ramp("#f6c12e"), base = ramp("#d8343c"), white = ramp("#fff0d0", 0.3);
  const cars = [ramp("#e8404a"), ramp("#3a82ee"), ramp("#33b866")];
  const R = 22;
  function scene(t, p) {
    const spin = p / 2;
    box(0, 0, -30, 21, 11, 2.6, base);
    box(0, 0, -26.8, 18, 9, 0.8, yellow);
    for (const y of [-9, 9]) for (const x of [-13, 13]) rod([x, y, -27], [0, y * 0.7, 1], 2.1, 1.7, yellow);
    rod([-6, 8, -12], [6, 8, -12], 1.1, 1.1, yellow);
    const V = k => [Math.cos(spin + k * TAU / 6) * R, 0, Math.sin(spin + k * TAU / 6) * R];
    group(rot(0, 0, 1, -0.42), [0, 0, 0], [0, 0, 0], () => {
    for (let k = 0; k < 6; k++) {
      const a = V(k), b = V(k + 1);
      rod([a[0], 3, a[2]], [b[0], 3, b[2]], 1.3, 1.3, silver);
      rod([0, 1, 0], [a[0], 3, a[2]], 0.8, 0.8, silver);
      ball([a[0], 4, a[2]], 1.7, yellow);
      // 軸から下がるゴンドラは常に水平
      const c = cars[k % 3], g = [a[0], 6.5, a[2] - 5.5];
      rod([a[0], 6, a[2]], [a[0], 6.5, a[2] - 3], 0.7, 0.7, silver);
      one(() => {
        box(g[0], g[1], g[2] - 1.6, 4.2, 3.4, 3, (x, y, z) => z > 1.2 ? white : c);
        cone(g[0], g[1], g[2] + 2.6, g[2] + 4.8, 5.6, 0.6, c);
      });
    }
    rod([0, -10, 1], [0, 10, 1], 1.8, 1.8, silver);
    rod([0, 8, 1], [0, 11, 1], 5, 5, yellow);
    ball([0, 11.5, 1], 2, base);
    });
    // ぜんまいの鍵
    const q = p * 2;
    rod([18, 4, -28], [26, 4, -28], 1, 1, silver);
    ell(27, 4, -28, 1.3, 1 + 3.4 * Math.abs(Math.cos(q)), 1 + 3.4 * Math.abs(Math.sin(q)), yellow);
    twinkle(t, 8, 64, 16); twinkle(t, 30, 13, 32);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return tin_windup_ferris_wheel_iso;
},
function(){
const felt_mushroom_garland_iso = (() => {
  // 赤白水玉のフェルト茸が連なる飾り　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 39, OY = 48, K = 0.73;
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

  const red = ramp("#e23b40"), dot = ramp("#fff6e6", 0.25), stem = ramp("#f6e3c0", 0.38), rope = ramp("#b5854a"), leaf = ramp("#4ea24a"), vein = ramp("#8cc95a"), gill = ramp("#e9c79a");
  const spots = [[0.2, 0.55, 0.82], [0.75, 0.55, 0.38], [0.6, -0.2, 0.75], [-0.45, 0.45, 0.76], [-0.15, 0.96, 0.22], [-0.6, -0.3, 0.72], [0.98, -0.05, 0.24], [0.02, 0.05, 1]];
  function scene(t, p) {
    const wave = u => Math.sin(p + u * 0.11) * 2.2;
    const at = u => [u, -u, 16 - 6 * (1 - (u / 20) ** 2) + wave(u) * (1 - (u / 22) ** 2)];
    wire([-20, -15, -10, -5, 0, 5, 10, 15, 20].map(at), 1.15, rope);
    for (const u of [-20, 20]) { const a = at(u); ball(a, 2.6, rope); rod(a, [a[0] + u * 0.05, a[1] - u * 0.05, a[2] - 7], 0.8, 1.4, rope); }
    for (const [u, len, s, ph] of [[-13, 11, 1.08, 0], [0, 21, 1.25, 1.9], [13, 11, 1.08, 3.8]]) {
      const a = at(u), sw = Math.sin(p + ph) * 2.4;
      const c = [a[0] + sw, a[1] - sw, a[2] - len];
      rod(a, [c[0], c[1], c[2] + 6 * s], 0.7, 0.7, rope);
      ell(c[0], c[1], c[2] + 1, 9.2 * s, 9.2 * s, 8 * s, (x, y, z) => {
        if (z < -0.6) return null;
        if (z < 0.9) return gill;
        const l = Math.hypot(x, y, z);
        for (const q of spots) if (Math.hypot(x / l - q[0], y / l - q[1], z / l - q[2]) < 0.23) return dot;
        return red;
      });
      cone(c[0], c[1], c[2] - 9 * s, c[2] + 1, 5 * s, 3.6 * s, stem);
      ell(c[0], c[1], c[2] - 8.6 * s, 5.2 * s, 5.2 * s, 2.6, stem);
      stamp([c[0] + 4 * s, c[1] + 4 * s, c[2] - 5], ["K...K", "K...K", "P.K.P"], { K: INK, P: hex("#f58a94") }, 6);
    }
    for (const [u, side, ph] of [[-17, 1, 0], [-7, 1, 2], [7, 1, 4], [17, -1, 1]]) {
      const a = at(u), w = Math.sin(p * 2 + ph) * 0.15;
      ell(a[0] + 1, a[1] + 1, a[2] + side * 4, 3.2, 5.6, 1.4, (x, y) => Math.abs(x) < 0.55 ? vein : leaf, rot(1, -1, 0, side * 1.0 + w));
      ell(a[0] + 4, a[1] - 3, a[2] + side * 2, 4.6, 2.8, 1.2, (x, y) => Math.abs(y) < 0.55 ? vein : leaf, rot(0.3, 1, 0.2, 0.5 + w));
    }
    twinkle(t, 6, 40, 13); twinkle(t, 24, 13, 55); twinkle(t, 38, 68, 52);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return felt_mushroom_garland_iso;
},
function(){
const raw_sea_salt_pyramid_iso = (() => {
  // 中空のピラミッド形に育った海塩結晶　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 42, OY = 40, K = 0.83;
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

  const salt = ramp("#dce8fc", 0.46), inner = ramp("#8aa2da", 0.45), band = ramp("#f8fbff", 0.2);
  // 中央がくぼんだ階段状の結晶（ホッパー結晶）
  function hopper(cx, cy, cz, S, steps, h, yaw, t) {
    const R = rot(0, 0, 1, yaw);
    group(R, [cx, cy, cz], [0, 0, 0], () => {
      for (let k = 0; k < steps; k++) {
        const s = S * (1 - k / (steps + 2.2)), w = Math.max(1.6, S / (steps + 2)), z = cz + k * h * 2;
        const m = (x, y, zz, a, b, c) => c > 0.9 ? band : ((x * 0.9 + y * 0.6 + zz + t / N * 24 + 96) % 12 < 1.6 ? band : salt);
        one(() => {
          box(cx - s + w / 2, cy, z, w / 2, s, h, m); box(cx + s - w / 2, cy, z, w / 2, s, h, m);
          box(cx, cy - s + w / 2, z, s - w, w / 2, h, m); box(cx, cy + s - w / 2, z, s - w, w / 2, h, m);
        });
      }
      box(cx, cy, cz - h - 0.6, S, S, 0.6, inner);
      box(cx, cy, cz - h + 0.8, S * 0.45, S * 0.45, 0.8, inner);
    });
  }
  function scene(t, p) {
    const f = k => Math.round(Math.sin(p + k) * 1.2);
    hopper(-7, -11, -5 + f(0), 17, 5, 2.6, 0.12, t);
    hopper(-4, 17, -15 + f(2.1), 11, 4, 2.1, -0.18, t);
    hopper(18, -2, -15 + f(4.2), 9.5, 4, 1.9, 0.35, t);
    for (const [x, y, z, s] of [[12, 16, -18, 2.2], [-19, 9, -17, 1.6], [21, 12, -18, 1.4]]) box(x, y, z, s, s, s, salt, rot(0.3, 0.5, 1, x));
    twinkle(t, 3, 25, 17, hex("#8fc4ff")); twinkle(t, 15, 66, 33, hex("#8fc4ff")); twinkle(t, 27, 17, 46, hex("#8fc4ff")); twinkle(t, 39, 47, 23, hex("#8fc4ff"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return raw_sea_salt_pyramid_iso;
},
function(){
const bungee_trampoline_rig_iso = (() => {
  // ゴム紐で高く跳ぶバンジー跳躍台　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 40, OY = 46, K = 0.79;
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

  const blue = ramp("#2f7de0"), mat_ = ramp("#2c2c52"), pole = ramp("#cfd6ea", 0.6), cord = ramp("#ffd02e", 0.45), strap = ramp("#e8454c");
  const skin = ramp("#ffc7a0", 0.35), hair = ramp("#7a3c22"), shirt = ramp("#8a58d8"), shoe = ramp("#d83a50"), star_ = flat("#ffe25c");
  function scene(t, p) {
    const k = 0.5 - 0.5 * Math.cos(p * 2), jz = -1 + k * 20;
    for (const [x, y] of [[13, 13], [-13, 13], [13, -13], [-13, -13]]) rod([x, y, -17], [x * 0.85, y * 0.85, -10], 1.7, 1.7, pole);
    tube(0, 0, -12, -7, 23, 17.5, (x, y, z, a, b, c) => c > 0.9 && ((Math.atan2(y, x) / TAU * 12 + 12) % 1) < 0.14 ? star_ : blue);
    cone(0, 0, -11, -9 - (k < 0.25 ? (0.25 - k) * 10 : 0), 18, 18, (x, y) => Math.abs(Math.hypot(x, y) - 12) < 0.7 ? ramp("#585890") : mat_);
    for (const s of [-1, 1]) {
      const x = 18 * s, y = -18 * s, topP = [x - s * 1.2 * (1 - k), y + s * 1.2 * (1 - k), 37];
      rod([x, y, -17], topP, 2.3, 1.9, pole);
      cone(x, y, -18, -15, 4, 3.4, blue);
      ball(topP, 3, strap);
      const hook = [6.5 * s, -6.5 * s, jz + 4], sag = 6 * k;
      const mid = [(topP[0] + hook[0]) / 2, (topP[1] + hook[1]) / 2, (topP[2] + hook[2]) / 2 - sag];
      wire([topP, mid, hook], 1.05, (lx, ly, lz) => cord);
    }
    // ハーネスの子ども
    tube(0, 0, jz + 1.5, jz + 4.5, 7.4, 5.2, strap);
    cone(0, 0, jz - 1, jz + 9, 6, 4.6, shirt);
    for (const s of [-1, 1]) {
      rod([s * 2.6, -s * 2.6, jz], [s * 4 + 2 + k * 2, -s * 4 + 2 + k * 2, jz - 5 - (1 - k) * 2], 2, 1.6, shirt);
      ball([s * 4 + 2.6 + k * 2, -s * 4 + 2.6 + k * 2, jz - 6 - (1 - k) * 2], 2.3, shoe);
      rod([s * 4, -s * 4, jz + 7], [s * 8, -s * 8, jz + 7 + k * 6], 1.6, 1.3, shirt);
      ball([s * 8.4, -s * 8.4, jz + 8 + k * 6], 1.8, skin);
    }
    ball([0.5, 0.5, jz + 16], 7.2, (x, y, z) => {
      const front = (x + y) * 0.707;
      return z > 3.4 || front < 1.4 ? hair : skin;
    });
    ell(0.5, 0.5, jz + 21, 6, 6, 3.4, strap);
    const eye = k > 0.55 ? ["K...K", ".....", "P.M.P", "..M.."] : ["K...K", "K...K", "P...P", ".MMM."];
    stamp([5.4, 5.4, jz + 14], eye, { K: INK, P: hex("#ff8a8a"), M: hex("#b0304a") }, 6);
    if (k < 0.12) { mote(19, 66, WHITE, false); mote(61, 66, WHITE, false); mote(15, 62, WHITE, false); mote(65, 62, WHITE, false); }
    twinkle(t, 9, 30, 13); twinkle(t, 33, 52, 15);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return bungee_trampoline_rig_iso;
},
function(){
const electric_smart_bird_feeder_iso = (() => {
  // 小鳥を自動で撮るカメラ付き給餌機　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const OX = 42, OY = 38, K = 0.85;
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

  const white = ramp("#e8edf8", 0.42), roof = ramp("#3f8fd0"), trim = ramp("#8fc8f0", 0.4), wood = ramp("#c8893f"), dark = ramp("#2b2b44");
  const lens = ramp("#2f6fe0"), seed = ramp("#d8a040"), seed2 = ramp("#8a5a28"), brown = ramp("#b0643a", 0.5), orange = ramp("#ff9a32", 0.45), cream = ramp("#ffe6c0", 0.35), beak = ramp("#e8b02c");
  function scene(t, p) {
    cone(-4, -4, -34, -20, 3.4, 3.4, wood);
    box(2, 4, -19, 18, 19, 2.2, wood);
    // 本体と三角屋根
    box(-6, -5, -3, 12, 9, 14, white);
    prism([[-12, 0], [12, 0], [0, 10]], 1, -6, -5, 11, 9, white);
    for (const s of [-1, 1]) {
      const a = Math.atan2(10, 12) * s;
      box(-6 + s * 7, -4.5, 17.4, 10.4, 12, 1.4, (x, y, z, i, j, c) => c > 0.9 && ((x + 40) % 4.5) < 1 ? trim : roof, rot(0, 1, 0, a));
    }
    ball([-6, -4.5, 23], 2.2, trim);
    // カメラ
    rod([-6, 3, 3], [-6, 8, 3], 6.4, 6, dark);
    rod([-6, 7, 3], [-6, 10, 3], 4.6, 4.2, lens);
    ball([-6, 10.5, 3], 2.6, ramp("#163a8a"));
    stamp([-6, 13, 3], ["WW...", "W....", ".....", "....c"], { W: WHITE, c: hex("#8fd8ff") }, 6);
    const on = t % 24 < 12;
    ell(-13, 4.6, 9, 1.6, 1.2, 1.6, on ? flat("#8dff7a") : flat("#2f8a46"));
    if (on) { const a = sc([-13, 6, 9]); blob([[a[0] - 3, a[1]], [a[0] + 2, a[1] - 1], [a[0], a[1] - 3]], hex("#c8ffb8"), hex("#2f8a46")); }
    // 種の皿
    for (const [x, y, a, b] of [[-6, 17, 12, 1.2], [-6, 6, 12, 1.2], [-17, 11.5, 1.2, 6.5], [5, 11.5, 1.2, 6.5]]) box(x, y, -14, a, b, 2.8, roof);
    for (let i = 0; i < 26; i++) {
      const x = -15 + (i * 7.3) % 19, y = 8 + (i * 3.7) % 7;
      ell(x, y, -15 + (i % 3) * 0.6, 1.8, 1.5, 1.3, i % 3 ? seed : seed2);
    }
    for (const [x, at] of [[-12, 4], [-3, 20], [1, 34]]) { const a = sc([x, 12, -12]); twinkle(t, at, a[0], a[1], hex("#ffd94a")); }
    // 止まり木と小鳥
    rod([6, 17, -13], [22, 17, -13], 1.3, 1.3, wood);
    const peck = Math.max(0, Math.sin(p * 4)) * (t < 24 ? 1 : 0), hop = t >= 30 && t < 38 ? Math.sin((t - 30) / 8 * Math.PI) * 3 : 0;
    const B = [17, 16, -5.5 + hop];
    rod([13, 16, -9 + hop], [13, 17, -13], 0.7, 0.7, beak); rod([17, 14, -9 + hop], [17, 17, -13], 0.7, 0.7, beak);
    ell(B[0], B[1], B[2], 7.4, 6.8, 6.4, (x, y, z) => (y > 0.5 || x < -2) && z < 1.5 ? orange : brown);
    rod([B[0] + 4, B[1] - 2, B[2] + 1], [B[0] + 11, B[1] - 8, B[2] + 5], 2.4, 1, brown);
    ell(B[0] + 3, B[1] + 4, B[2] + 0.5, 4, 2.6, 2.8, ramp("#6a3820"));
    const h = [B[0] - 4 - peck * 2, B[1] + 1, B[2] + 8 - peck * 6];
    ell(h[0], h[1], h[2], 5.6, 5.6, 5.4, (x, y, z) => z < -0.6 && y > 0 ? cream : brown);
    rod([h[0] - 3.5, h[1] + 1.5, h[2]], [h[0] - 8, h[1] + 3, h[2] - 1], 1.6, 0.3, beak);
    stamp([h[0] - 1, h[1] + 4.5, h[2] + 1], ["KW", "KK", "KK"], { K: INK, W: WHITE }, 6);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return electric_smart_bird_feeder_iso;
}
]);
