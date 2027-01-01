window.pixelBatch("9751-iso",[
function(){
const char_delivery_cyclist_iso = (() => {
  // 宅配スタッフ　アイソメ立体・12fps・48コマ
  // 2:1アイソメ投影：sx = OX + x - y、sy = OY + (x + y) / 2 - z。奥行きは x + y + z（大きいほど手前）。
  // 画素ごとに視線(1,1,1)を立体へ当て、面の向きから5段階の明暗を選ぶ。
  const SIZE = 80, N = 48, LEN = SIZE * SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), ink = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), edg = new Float32Array(LEN), oid = new Int16Array(LEN);
  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  let OX = 40, OY = 65, M = I3, T = [0, 0, 0], nid = 0, gid = 0, cur = 0, gap = 4, marks = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function blend(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から暗→明の5色を作る（影は紫寄り、光は暖色寄り）
  const RAMPS = {};
  function ramp(h, dk) {
    const key = h + dk;
    if (RAMPS[key]) return RAMPS[key];
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [52, 18, 62], L = [255, 249, 226];
    return (RAMPS[key] = [blend(b, D, d * 1.25), blend(b, D, d * 0.55), b, blend(b, L, 0.22), blend(b, L, 0.55)].map(pack));
  }
  function flat(h) { return RAMPS[h] || (RAMPS[h] = [0, 0, 0, 0, 0].fill(hx(h))); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  const wv = (t, per, ph) => Math.sin(t / per * Math.PI * 2 + (ph || 0));
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));

  // 座標系（world = M * local + T）
  function rot(a) { const c = Math.cos(a), s = Math.sin(a); return [c, s, 0, -s, c, 0, 0, 0, 1]; } // 向き：+yが+x側へ回る
  function tiltF(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function tiltS(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function wp(p) {
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + T[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + T[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + T[2]];
  }
  function at(p, R, fn) {
    const a = M, b = T;
    T = wp(p);
    if (R) M = mul(M, R);
    fn();
    M = a; T = b;
  }
  // まとめて一つの部品にする（中に境界線を引かない）。g は手前に線を引く奥行き差
  function grp(fn, g) {
    const a = gid, b = gap;
    gid = a || ++nid;
    if (g !== undefined) gap = g;
    fn();
    gid = a; gap = b;
  }
  function begin() { cur = gid || ++nid; }
  function plot(i, d, r, n) { dep[i] = d; col[i] = r[n]; ink[i] = r[0]; oid[i] = cur; edg[i] = gap; }
  function tone(x, y, z) {
    const l = (-0.25 * x + 0.55 * y + 0.8 * z) / 1.0025;
    return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.22 ? 1 : 0;
  }
  function bounds(cx, cy, cz, w, h) {
    const bx = OX + cx - cy, by = OY + (cx + cy) / 2 - cz;
    return [Math.max(2, Math.floor(bx - w - 1)), Math.min(SIZE - 3, Math.ceil(bx + w + 1)), Math.max(2, Math.floor(by - h - 1)), Math.min(SIZE - 3, Math.ceil(by + h + 1))];
  }
  function sphere(C, r, mat) {
    const far = C[0] + C[1] + C[2] + r * 1.7321;
    const [xa, xb, ya, yb] = bounds(C[0], C[1], C[2], r * 1.42, r * 1.23);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * SIZE + x, u0 = x + 0.5 - OX, v0 = y + 0.5 - OY, X = v0 + u0 / 2, Y = v0 - u0 / 2;
      if (dep[i] >= far) continue;
      const ax = X - C[0], ay = Y - C[1], az = -C[2], b = ax + ay + az;
      const D = b * b - 3 * (ax * ax + ay * ay + az * az - r * r);
      if (D < 0) continue;
      const s = (-b + Math.sqrt(D)) / 3, d = X + Y + 3 * s;
      if (d > dep[i]) plot(i, d, mat, tone((ax + s) / r, (ay + s) / r, (az + s) / r));
    }
  }
  function ball(p, r, mat) { begin(); sphere(wp(p), r, mat); }
  // 先細りのある丸棒（手足・ひも）
  function cap(a, b, r0, r1, mat) {
    begin();
    const A = wp(a), B = wp(b), L = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]);
    const n = Math.max(1, Math.ceil(L / Math.max(0.7, Math.min(r0, r1) * 0.55)));
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      sphere([A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k], r0 + (r1 - r0) * k, mat);
    }
  }
  function path(pts, r0, r1, mat) {
    const n = pts.length - 1;
    grp(() => { for (let i = 0; i < n; i++) cap(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat); });
  }
  // 楕円体。pat には単位球上の局所座標が渡る（null を返すと透明）
  function ell(c, r, mat, pat) {
    begin();
    const C = wp(c), m = M, rx = r[0], ry = r[1], rz = r[2];
    const ex = (m[0] + m[3] + m[6]) / rx, ey = (m[1] + m[4] + m[7]) / ry, ez = (m[2] + m[5] + m[8]) / rz;
    const A = ex * ex + ey * ey + ez * ez, far = C[0] + C[1] + C[2] + Math.max(rx, ry, rz) * 1.7321;
    const [xa, xb, ya, yb] = bounds(C[0], C[1], C[2], Math.hypot((m[0] - m[3]) * rx, (m[1] - m[4]) * ry, (m[2] - m[5]) * rz), Math.hypot(((m[0] + m[3]) / 2 - m[6]) * rx, ((m[1] + m[4]) / 2 - m[7]) * ry, ((m[2] + m[5]) / 2 - m[8]) * rz));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * SIZE + x, u0 = x + 0.5 - OX, v0 = y + 0.5 - OY, X = v0 + u0 / 2, Y = v0 - u0 / 2;
      if (dep[i] >= far) continue;
      const ax = X - C[0], ay = Y - C[1], az = -C[2];
      const ox = (m[0] * ax + m[3] * ay + m[6] * az) / rx, oy = (m[1] * ax + m[4] * ay + m[7] * az) / ry, oz = (m[2] * ax + m[5] * ay + m[8] * az) / rz;
      const b = ox * ex + oy * ey + oz * ez, D = b * b - A * (ox * ox + oy * oy + oz * oz - 1);
      if (D < 0) continue;
      const s = (-b + Math.sqrt(D)) / A, d = X + Y + 3 * s;
      if (d <= dep[i]) continue;
      const u = ox + s * ex, v = oy + s * ey, w = oz + s * ez;
      const q = pat ? pat(u, v, w) : mat;
      if (!q) continue;
      const nx = u / rx, ny = v / ry, nz = w / rz, l = Math.hypot(nx, ny, nz);
      plot(i, d, q, tone((m[0] * nx + m[1] * ny + m[2] * nz) / l, (m[3] * nx + m[4] * ny + m[5] * nz) / l, (m[6] * nx + m[7] * ny + m[8] * nz) / l));
    }
  }
  // 面の集まりで作る凸立体（箱・岩）。planes は [nx,ny,nz,距離]
  function solid(c, planes, half, mat, pat) {
    begin();
    const C = wp(c), m = M;
    const dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8];
    const rad = Math.hypot(half[0], half[1], half[2]), far = C[0] + C[1] + C[2] + rad * 1.7321;
    let hw = 0, hh = 0;
    for (let k = 0; k < 3; k++) {
      hw += Math.abs(m[k] - m[3 + k]) * half[k];
      hh += Math.abs((m[k] + m[3 + k]) / 2 - m[6 + k]) * half[k];
    }
    // 視線と面の向きは画素によらないので先に割り算しておく（front＝こちら向き）
    const front = [], back = [];
    for (const p of planes) {
      const den = p[0] * dx + p[1] * dy + p[2] * dz;
      if (den > 1e-9) front.push(p, 1 / den);
      else back.push(p, den < -1e-9 ? 1 / den : 0);
    }
    const [xa, xb, ya, yb] = bounds(C[0], C[1], C[2], hw, hh);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * SIZE + x, u0 = x + 0.5 - OX, v0 = y + 0.5 - OY, X = v0 + u0 / 2, Y = v0 - u0 / 2;
      if (dep[i] >= far) continue;
      const ax = X - C[0], ay = Y - C[1], az = -C[2];
      const ox = m[0] * ax + m[3] * ay + m[6] * az, oy = m[1] * ax + m[4] * ay + m[7] * az, oz = m[2] * ax + m[5] * ay + m[8] * az;
      let hi = 1e9, f = null;
      for (let k = 0; k < front.length; k += 2) {
        const p = front[k], v = (p[3] - p[0] * ox - p[1] * oy - p[2] * oz) * front[k + 1];
        if (v < hi) { hi = v; f = p; }
      }
      let miss = false;
      for (let k = 0; k < back.length && !miss; k += 2) {
        const p = back[k], num = p[3] - p[0] * ox - p[1] * oy - p[2] * oz;
        miss = back[k + 1] ? num * back[k + 1] > hi : num < 0;
      }
      if (miss) continue;
      const d = X + Y + 3 * hi;
      if (!f || d <= dep[i]) continue;
      const q = pat ? pat(ox + hi * dx, oy + hi * dy, oz + hi * dz, f) : mat;
      if (!q) continue;
      plot(i, d, q, tone(m[0] * f[0] + m[1] * f[1] + m[2] * f[2], m[3] * f[0] + m[4] * f[1] + m[5] * f[2], m[6] * f[0] + m[7] * f[1] + m[8] * f[2]));
    }
  }
  function box(c, h, mat, pat) {
    const P = [[1, 0, 0, h[0]], [-1, 0, 0, h[0]], [0, 1, 0, h[1]], [0, -1, 0, h[1]], [0, 0, 1, h[2]], [0, 0, -1, h[2]]];
    solid(c, P, h, mat, pat);
  }
  // 縦の円すい台。c は底面の中心
  function cone(c, h, r0, r1, mat, pat) {
    begin();
    const C = wp(c), mid = wp([c[0], c[1], c[2] + h / 2]), m = M, k = (r1 - r0) / h;
    const dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8];
    const rad = Math.hypot(Math.max(r0, r1), h / 2), far = mid[0] + mid[1] + mid[2] + rad * 1.7321;
    const R = Math.max(r0, r1);
    const hw = R * Math.hypot(m[0] - m[3], m[1] - m[4]) + Math.abs(m[2] - m[5]) * h / 2;
    const hh = R * Math.hypot((m[0] + m[3]) / 2 - m[6], (m[1] + m[4]) / 2 - m[7]) + Math.abs((m[2] + m[5]) / 2 - m[8]) * h / 2;
    const [xa, xb, ya, yb] = bounds(mid[0], mid[1], mid[2], hw, hh);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * SIZE + x, u0 = x + 0.5 - OX, v0 = y + 0.5 - OY, X = v0 + u0 / 2, Y = v0 - u0 / 2;
      if (dep[i] >= far) continue;
      const ax = X - C[0], ay = Y - C[1], az = -C[2];
      const ox = m[0] * ax + m[3] * ay + m[6] * az, oy = m[1] * ax + m[4] * ay + m[7] * az, oz = m[2] * ax + m[5] * ay + m[8] * az;
      const w0 = r0 + k * oz, A = dx * dx + dy * dy - k * k * dz * dz, B = ox * dx + oy * dy - k * dz * w0, D = B * B - A * (ox * ox + oy * oy - w0 * w0);
      if (D < 0 || A < 1e-6) continue;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -oz / dz, zb = (h - oz) / dz;
      if (za > zb) { const q = za; za = zb; zb = q; }
      const lo = sa > za ? sa : za, top = sb >= zb, s = top ? zb : sb;
      if (s < lo) continue;
      const d = X + Y + 3 * s;
      if (d <= dep[i]) continue;
      const px = ox + s * dx, py = oy + s * dy, pz = oz + s * dz;
      const q = pat ? pat(px, py, pz, top) : mat;
      if (!q) continue;
      let nx = 0, ny = 0, nz = dz > 0 ? 1 : -1;
      if (!top) {
        const r = r0 + k * pz, l = Math.hypot(px, py, k * r) || 1;
        nx = px / l; ny = py / l; nz = -k * r / l;
      }
      plot(i, d, q, tone(m[0] * nx + m[1] * ny + m[2] * nz, m[3] * nx + m[4] * ny + m[5] * nz, m[6] * nx + m[7] * ny + m[8] * nz));
    }
  }
  // 薄い三角の面（布・羽・刃）
  function tri(p0, p1, p2, mat, pat, uv) {
    begin();
    const a = wp(p0), b = wp(p1), c = wp(p2);
    const ax = OX + a[0] - a[1], ay = OY + (a[0] + a[1]) / 2 - a[2], bx = OX + b[0] - b[1], by = OY + (b[0] + b[1]) / 2 - b[2];
    const cx = OX + c[0] - c[1], cy = OY + (c[0] + c[1]) / 2 - c[2];
    const area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
    if (Math.abs(area) < 0.05) return;
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = (Math.hypot(nx, ny, nz) || 1) * (nx + ny + nz < 0 ? -1 : 1);
    const n = tone(nx / l, ny / l, nz / l);
    const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2], dc = c[0] + c[1] + c[2];
    for (let y = Math.max(2, Math.floor(Math.min(ay, by, cy))); y <= Math.min(SIZE - 3, Math.ceil(Math.max(ay, by, cy))); y++) {
      for (let x = Math.max(2, Math.floor(Math.min(ax, bx, cx))); x <= Math.min(SIZE - 3, Math.ceil(Math.max(ax, bx, cx))); x++) {
        const px = x + 0.5, py = y + 0.5;
        const i0 = ((bx - px) * (cy - py) - (cx - px) * (by - py)) / area, i1 = ((cx - px) * (ay - py) - (ax - px) * (cy - py)) / area, i2 = 1 - i0 - i1;
        if (i0 < -0.02 || i1 < -0.02 || i2 < -0.02) continue;
        const i = y * SIZE + x, d = i0 * da + i1 * db + i2 * dc;
        if (d <= dep[i]) continue;
        const q = pat ? pat(i0 * uv[0][0] + i1 * uv[1][0] + i2 * uv[2][0], i0 * uv[0][1] + i1 * uv[1][1] + i2 * uv[2][1]) : mat;
        if (q) plot(i, d, q, n);
      }
    }
  }
  function quad(a, b, c, d, mat, pat) {
    grp(() => {
      tri(a, b, c, mat, pat, [[0, 0], [1, 0], [1, 1]]);
      tri(a, c, d, mat, pat, [[0, 0], [1, 1], [0, 1]]);
    });
  }

  // ここから表面の小さなドット絵・線・きらめき
  function scr(p) { const q = wp(p); return [OX + q[0] - q[1], OY + (q[0] + q[1]) / 2 - q[2], q[0] + q[1] + q[2]]; }
  function stamp(p, rows, pal, tol, dx, dy) {
    const s = scr(p);
    marks.push([0, Math.round(s[0] - rows[0].length / 2) + (dx || 0), Math.round(s[1] - rows.length / 2) + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]);
  }
  function line(p, q, c, tol) { marks.push([1, scr(p), scr(q), c, tol === undefined ? 3 : tol]); }
  function star(x, y, r, c) { marks.push([2, Math.round(x), Math.round(y), r, c]); }
  function twinkle(t, from, p, c) {
    const a = (t - from + N) % N;
    if (a < 8) { const s = scr(p); star(s[0], s[1], [1, 2, 3, 3, 2, 2, 1, 1][a], c); }
  }
  function icon(x, y, rows, pal, edge) { marks.push([3, Math.round(x), Math.round(y), rows, pal, edge === undefined ? OUT : edge]); }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }

  function compose() {
    buf.fill(0);
    const near = [-1, 1, -SIZE, SIZE];
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && dep[j] > dep[i] + (oid[j] !== oid[i] ? edg[j] : 9)) { c = ink[i]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE]) buf[i] = OUT;
      }
    }
    for (const s of marks) {
      if (s[0] === 0) {
        const rows = s[4];
        for (let j = 0; j < rows.length; j++) {
          for (let k = 0; k < rows[j].length; k++) {
            const ch = rows[j][k], x = s[1] + k, y = s[2] + j, i = y * SIZE + x;
            if (ch !== "." && col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
          }
        }
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) {
          const x = Math.floor(a[0] + (b[0] - a[0]) * k / n), y = Math.floor(a[1] + (b[1] - a[1]) * k / n), i = y * SIZE + x;
          if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else if (s[0] === 2) {
        put(s[1], s[2], WHITE);
        for (let k = 1; k <= s[3]; k++) {
          const c = k === s[3] ? s[4] : WHITE;
          put(s[1] - k, s[2], c); put(s[1] + k, s[2], c); put(s[1], s[2] - k, c); put(s[1], s[2] + k, c);
        }
      } else {
        const rows = s[3], on = (j, k) => rows[j] !== undefined && rows[j][k] !== undefined && rows[j][k] !== ".";
        for (let j = -1; j <= rows.length; j++) {
          for (let k = -1; k <= rows[0].length; k++) {
            if (on(j, k)) put(s[1] + k, s[2] + j, s[4][rows[j][k]]);
            else if (s[5] && (on(j - 1, k) || on(j + 1, k) || on(j, k - 1) || on(j, k + 1))) put(s[1] + k, s[2] + j, s[5]);
          }
        }
      }
    }
  }

  // 人型の共通部品（向き：+y が正面、+x が本人の左手側）
  const SKIN = ramp("#ffc7a0", 0.4), TAN = ramp("#eda878", 0.44);
  const INK = hx("#251728"), PINK = hx("#ff8088"), LIP = hx("#8c2448");
  const FACE = { k: INK, W: WHITE, m: LIP, p: PINK, t: hx("#ff6f8b") };
  const EYES = { open: ["Wk", "kk", "kk", "kk"], shut: ["..", "..", "kk", ".."], joy: [".k.", "k.k"] };
  // 頭の表面の位置（az：正面から左右へ、el：上下）
  function onHead(c, r, az, el) {
    const e = Math.cos(el);
    return [c[0] + r[0] * Math.sin(az) * e, c[1] + r[1] * Math.cos(az) * e, c[2] + r[2] * Math.sin(el)];
  }
  function faceMarks(c, r, o) {
    for (const s of [-1, 1]) {
      const mode = s > 0 && o.wink ? "joy" : o.eyes || "open";
      stamp(onHead(c, r, s * 0.46, -0.08), EYES[mode], o.eyePal || FACE, 5);
      if (o.blush !== false) stamp(onHead(c, r, s * 0.74, -0.36), ["pp"], FACE, 5);
      if (o.brow) stamp(onHead(c, r, s * 0.46, 0.2), ["kkk"], { k: o.brow }, 5);
    }
    if (o.mouth !== null) stamp(onHead(c, r, 0, -0.5), o.mouth || ["m..m", ".mm."], FACE, 5);
  }
  // 頭：肌の球と、顔の部分だけ透かした一回り大きい髪の球
  function head(c, r, skin, hair, o) {
    ell(c, r, skin);
    for (const s of [-1, 1]) ball([c[0] + s * (r[0] - 0.2), c[1] - 0.5, c[2] - 2.5], 2.3, skin);
    if (!hair) return;
    const top = o.top || (u => 0.34 + 0.14 * Math.abs(Math.sin(u * 7)));
    const side = o.side === undefined ? -0.1 : o.side, back = o.back === undefined ? -0.6 : o.back;
    const shine = o.shine || ramp("#ffffff");
    ell([c[0], c[1] - 0.3, c[2] + 0.7], [r[0] + 1.1, r[1] + 1.2, r[2] + 0.9], hair, (u, v, w) => {
      if (v > 0.22) { if (w < top(u) && (Math.abs(u) < 0.82 || w < side)) return null; }
      else if (w < (v > -0.3 ? side : back)) return null;
      const ring = w - 0.62 - 0.05 * Math.sin(u * 13);
      return o.shine !== null && ring > 0 && ring < 0.09 && u < 0.35 && v > -0.2 ? shine : hair;
    });
  }
  // 脚と靴。f は前後の振り出し、z は持ち上げ
  function leg(s, f, z, pant, shoe, hip) {
    cap([s * 3.8, 0, hip || 13], [s * 4.6, f, 4.6 + z], 3.3, 2.9, pant);
    ell([s * 4.8, f + 1.4, 2.5 + z], [3.3, 4.6, 2.7], shoe);
  }
  function torso(mat, pat, z0, h, r0, r1) {
    grp(() => {
      cone([0, 0, z0], h, r0, r1, mat, pat);
      ell([0, 0, z0 + h - 0.6], [r1 + 0.5, r1 - 0.2, 3.2], mat, pat ? (u, v, w) => pat(u * r1, v * r1, h - 0.6 + w * 3.2, true) : undefined);
    });
  }
  function arm(sh, elb, hand, mat, skin, r) {
    const k = r || 3.1;
    grp(() => { cap(sh, elb, k, k - 0.3, mat); cap(elb, hand, k - 0.3, k - 0.5, mat); }, 2);
    ball(hand, 2.7, skin);
  }

  const HAIR = ramp("#6a3a24"), BLUE = ramp("#2a76d4"), NAVY = ramp("#283668", 0.52), SHOE = ramp("#eef0fa", 0.34);
  const CARD = ramp("#cc9454", 0.48), TAPE = ramp("#f0d694", 0.36), PAPER = ramp("#f8f9ff", 0.24), GOLD = ramp("#f8c030");
  const HR = [11, 10.2, 11.2];
  function scene(t) {
    const s = wv(t, 12);
    const L = Math.max(0, Math.round(3.6 * s)), R = Math.max(0, Math.round(-3.6 * s));
    const b = Math.abs(s) > 0.7 ? 1 : 0;
    at([0, 0, 0], rot(0.36), () => {
      leg(-1, -s * 2.4, R, NAVY, SHOE);
      leg(1, s * 2.4, L, NAVY, SHOE);
      at([0, 0, b], null, () => {
        torso(BLUE, (x, y, z) => (z < 2 ? NAVY : BLUE), 11, 14.4, 8.8, 7.4);
        // 段ボール箱
        at([0.5, 13.4, 15.4], null, () => {
          box([0, 0, 0], [10.4, 6.4, 7.6], CARD, (x, y, z, f) => {
            if (f[2] > 0) return Math.abs(x) < 2.2 ? TAPE : Math.abs(y) < 0.6 ? ramp("#9c6c38") : CARD;
            if (Math.abs(x) < 2.2 && z > 3.4) return TAPE;
            if (f[1] > 0 && x > 1.4 && x < 8.8 && z > -5.4 && z < 1.6) {
              if (z < -3 && z > -5.4) return Math.floor(x * 1.1) % 2 ? ramp("#251728") : PAPER;
              return Math.abs(z + 1) < 0.6 || (Math.abs(z - 0.6) < 0.5 && x < 6) ? ramp("#8890b0") : PAPER;
            }
            return CARD;
          });
          const red = hx("#d8343c");
          for (const [a, e] of [[[-5.6, 6.6, -4], [-5.6, 6.6, 2]], [[-7.6, 6.6, 0], [-5.6, 6.6, 2]], [[-3.6, 6.6, 0], [-5.6, 6.6, 2]], [[-8, 6.6, -5], [-3, 6.6, -5]]]) line(a, e, red, 2);
        });
        for (const s2 of [-1, 1]) {
          grp(() => { cap([s2 * 8.4, 0, 22], [s2 * 13.4, 4, 18], 3.3, 3, BLUE); cap([s2 * 13.4, 4, 18], [s2 * 12.6, 10, 15], 3, 2.6, BLUE); }, 2);
          ball([s2 * 12.2 + 0.5, 13.4, 14], 3.1, SKIN);
        }
        at([0, 0.5, 36], rot(0.14), () => {
          head([0, 0, 0], HR, SKIN, HAIR, { shine: null, side: -0.2, back: -0.6, top: u => 0.34 + 0.14 * Math.abs(Math.sin(u * 6)) });
          faceMarks([0, 0, 0], HR, { eyes: t >= 38 && t < 41 ? "joy" : "open", mouth: ["mWWWm", ".mtm."] });
          // 帽子とつば
          ell([0, 10.2, 6], [7.4, 6, 1.4], NAVY);
          ell([0, -0.6, 5.4], [12.6, 12, 9.4], BLUE, (u, v, w) => {
            if (w < 0.02 + 0.1 * Math.max(0, v)) return null;
            if (v > 0.6 && Math.abs(u) < 0.3 && w < 0.72) return PAPER;
            return w < 0.18 + 0.1 * Math.max(0, v) ? NAVY : BLUE;
          });
          ball([0, -0.6, 14.8], 1.7, BLUE);
          stamp(onHead([0, -0.6, 5.4], [12.8, 12.2, 9.6], 0, 0.52), [".y.", "yyy", "y.y"], { y: GOLD[2] }, 6);
          twinkle(t, 14, [8, -6, 17], hx("#ffd83a"));
        });
      });
      // 足元の砂ぼこり
      const u = t % 12;
      if (u < 4) for (const [x, y] of [[-14, -2], [12, -8]]) {
        const r = 2.8 - u * 0.5;
        ball([x - u * 1.6, y - u * 1.2, 2 + u], r, PAPER);
        ball([x - 3 - u * 2.2, y - u, 1.5 + u * 0.4], r * 0.6, PAPER);
      }
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    M = I3; T = [0, 0, 0]; nid = 0; gid = 0; gap = 4; marks = [];
    scene(t);
    compose();
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_delivery_cyclist_iso;
},
function(){
const char_singer_idol_iso = (() => {
  // ステージの歌手　アイソメ立体・12fps・48コマ
  // 2:1アイソメ投影：sx = OX + x - y、sy = OY + (x + y) / 2 - z。奥行きは x + y + z（大きいほど手前）。
  // 画素ごとに視線(1,1,1)を立体へ当て、面の向きから5段階の明暗を選ぶ。
  const SIZE = 80, N = 48, LEN = SIZE * SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), ink = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), edg = new Float32Array(LEN), oid = new Int16Array(LEN);
  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  let OX = 40, OY = 65, M = I3, T = [0, 0, 0], nid = 0, gid = 0, cur = 0, gap = 4, marks = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function blend(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から暗→明の5色を作る（影は紫寄り、光は暖色寄り）
  const RAMPS = {};
  function ramp(h, dk) {
    const key = h + dk;
    if (RAMPS[key]) return RAMPS[key];
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [52, 18, 62], L = [255, 249, 226];
    return (RAMPS[key] = [blend(b, D, d * 1.25), blend(b, D, d * 0.55), b, blend(b, L, 0.22), blend(b, L, 0.55)].map(pack));
  }
  function flat(h) { return RAMPS[h] || (RAMPS[h] = [0, 0, 0, 0, 0].fill(hx(h))); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  const wv = (t, per, ph) => Math.sin(t / per * Math.PI * 2 + (ph || 0));
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));

  // 座標系（world = M * local + T）
  function rot(a) { const c = Math.cos(a), s = Math.sin(a); return [c, s, 0, -s, c, 0, 0, 0, 1]; } // 向き：+yが+x側へ回る
  function tiltF(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function tiltS(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function wp(p) {
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + T[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + T[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + T[2]];
  }
  function at(p, R, fn) {
    const a = M, b = T;
    T = wp(p);
    if (R) M = mul(M, R);
    fn();
    M = a; T = b;
  }
  // まとめて一つの部品にする（中に境界線を引かない）。g は手前に線を引く奥行き差
  function grp(fn, g) {
    const a = gid, b = gap;
    gid = a || ++nid;
    if (g !== undefined) gap = g;
    fn();
    gid = a; gap = b;
  }
  function begin() { cur = gid || ++nid; }
  function plot(i, d, r, n) { dep[i] = d; col[i] = r[n]; ink[i] = r[0]; oid[i] = cur; edg[i] = gap; }
  function tone(x, y, z) {
    const l = (-0.25 * x + 0.55 * y + 0.8 * z) / 1.0025;
    return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.22 ? 1 : 0;
  }
  function bounds(cx, cy, cz, w, h) {
    const bx = OX + cx - cy, by = OY + (cx + cy) / 2 - cz;
    return [Math.max(2, Math.floor(bx - w - 1)), Math.min(SIZE - 3, Math.ceil(bx + w + 1)), Math.max(2, Math.floor(by - h - 1)), Math.min(SIZE - 3, Math.ceil(by + h + 1))];
  }
  function sphere(C, r, mat) {
    const far = C[0] + C[1] + C[2] + r * 1.7321;
    const [xa, xb, ya, yb] = bounds(C[0], C[1], C[2], r * 1.42, r * 1.23);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * SIZE + x, u0 = x + 0.5 - OX, v0 = y + 0.5 - OY, X = v0 + u0 / 2, Y = v0 - u0 / 2;
      if (dep[i] >= far) continue;
      const ax = X - C[0], ay = Y - C[1], az = -C[2], b = ax + ay + az;
      const D = b * b - 3 * (ax * ax + ay * ay + az * az - r * r);
      if (D < 0) continue;
      const s = (-b + Math.sqrt(D)) / 3, d = X + Y + 3 * s;
      if (d > dep[i]) plot(i, d, mat, tone((ax + s) / r, (ay + s) / r, (az + s) / r));
    }
  }
  function ball(p, r, mat) { begin(); sphere(wp(p), r, mat); }
  // 先細りのある丸棒（手足・ひも）
  function cap(a, b, r0, r1, mat) {
    begin();
    const A = wp(a), B = wp(b), L = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]);
    const n = Math.max(1, Math.ceil(L / Math.max(0.7, Math.min(r0, r1) * 0.55)));
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      sphere([A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k], r0 + (r1 - r0) * k, mat);
    }
  }
  function path(pts, r0, r1, mat) {
    const n = pts.length - 1;
    grp(() => { for (let i = 0; i < n; i++) cap(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat); });
  }
  // 楕円体。pat には単位球上の局所座標が渡る（null を返すと透明）
  function ell(c, r, mat, pat) {
    begin();
    const C = wp(c), m = M, rx = r[0], ry = r[1], rz = r[2];
    const ex = (m[0] + m[3] + m[6]) / rx, ey = (m[1] + m[4] + m[7]) / ry, ez = (m[2] + m[5] + m[8]) / rz;
    const A = ex * ex + ey * ey + ez * ez, far = C[0] + C[1] + C[2] + Math.max(rx, ry, rz) * 1.7321;
    const [xa, xb, ya, yb] = bounds(C[0], C[1], C[2], Math.hypot((m[0] - m[3]) * rx, (m[1] - m[4]) * ry, (m[2] - m[5]) * rz), Math.hypot(((m[0] + m[3]) / 2 - m[6]) * rx, ((m[1] + m[4]) / 2 - m[7]) * ry, ((m[2] + m[5]) / 2 - m[8]) * rz));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * SIZE + x, u0 = x + 0.5 - OX, v0 = y + 0.5 - OY, X = v0 + u0 / 2, Y = v0 - u0 / 2;
      if (dep[i] >= far) continue;
      const ax = X - C[0], ay = Y - C[1], az = -C[2];
      const ox = (m[0] * ax + m[3] * ay + m[6] * az) / rx, oy = (m[1] * ax + m[4] * ay + m[7] * az) / ry, oz = (m[2] * ax + m[5] * ay + m[8] * az) / rz;
      const b = ox * ex + oy * ey + oz * ez, D = b * b - A * (ox * ox + oy * oy + oz * oz - 1);
      if (D < 0) continue;
      const s = (-b + Math.sqrt(D)) / A, d = X + Y + 3 * s;
      if (d <= dep[i]) continue;
      const u = ox + s * ex, v = oy + s * ey, w = oz + s * ez;
      const q = pat ? pat(u, v, w) : mat;
      if (!q) continue;
      const nx = u / rx, ny = v / ry, nz = w / rz, l = Math.hypot(nx, ny, nz);
      plot(i, d, q, tone((m[0] * nx + m[1] * ny + m[2] * nz) / l, (m[3] * nx + m[4] * ny + m[5] * nz) / l, (m[6] * nx + m[7] * ny + m[8] * nz) / l));
    }
  }
  // 面の集まりで作る凸立体（箱・岩）。planes は [nx,ny,nz,距離]
  function solid(c, planes, half, mat, pat) {
    begin();
    const C = wp(c), m = M;
    const dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8];
    const rad = Math.hypot(half[0], half[1], half[2]), far = C[0] + C[1] + C[2] + rad * 1.7321;
    let hw = 0, hh = 0;
    for (let k = 0; k < 3; k++) {
      hw += Math.abs(m[k] - m[3 + k]) * half[k];
      hh += Math.abs((m[k] + m[3 + k]) / 2 - m[6 + k]) * half[k];
    }
    // 視線と面の向きは画素によらないので先に割り算しておく（front＝こちら向き）
    const front = [], back = [];
    for (const p of planes) {
      const den = p[0] * dx + p[1] * dy + p[2] * dz;
      if (den > 1e-9) front.push(p, 1 / den);
      else back.push(p, den < -1e-9 ? 1 / den : 0);
    }
    const [xa, xb, ya, yb] = bounds(C[0], C[1], C[2], hw, hh);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * SIZE + x, u0 = x + 0.5 - OX, v0 = y + 0.5 - OY, X = v0 + u0 / 2, Y = v0 - u0 / 2;
      if (dep[i] >= far) continue;
      const ax = X - C[0], ay = Y - C[1], az = -C[2];
      const ox = m[0] * ax + m[3] * ay + m[6] * az, oy = m[1] * ax + m[4] * ay + m[7] * az, oz = m[2] * ax + m[5] * ay + m[8] * az;
      let hi = 1e9, f = null;
      for (let k = 0; k < front.length; k += 2) {
        const p = front[k], v = (p[3] - p[0] * ox - p[1] * oy - p[2] * oz) * front[k + 1];
        if (v < hi) { hi = v; f = p; }
      }
      let miss = false;
      for (let k = 0; k < back.length && !miss; k += 2) {
        const p = back[k], num = p[3] - p[0] * ox - p[1] * oy - p[2] * oz;
        miss = back[k + 1] ? num * back[k + 1] > hi : num < 0;
      }
      if (miss) continue;
      const d = X + Y + 3 * hi;
      if (!f || d <= dep[i]) continue;
      const q = pat ? pat(ox + hi * dx, oy + hi * dy, oz + hi * dz, f) : mat;
      if (!q) continue;
      plot(i, d, q, tone(m[0] * f[0] + m[1] * f[1] + m[2] * f[2], m[3] * f[0] + m[4] * f[1] + m[5] * f[2], m[6] * f[0] + m[7] * f[1] + m[8] * f[2]));
    }
  }
  function box(c, h, mat, pat) {
    const P = [[1, 0, 0, h[0]], [-1, 0, 0, h[0]], [0, 1, 0, h[1]], [0, -1, 0, h[1]], [0, 0, 1, h[2]], [0, 0, -1, h[2]]];
    solid(c, P, h, mat, pat);
  }
  // 縦の円すい台。c は底面の中心
  function cone(c, h, r0, r1, mat, pat) {
    begin();
    const C = wp(c), mid = wp([c[0], c[1], c[2] + h / 2]), m = M, k = (r1 - r0) / h;
    const dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8];
    const rad = Math.hypot(Math.max(r0, r1), h / 2), far = mid[0] + mid[1] + mid[2] + rad * 1.7321;
    const R = Math.max(r0, r1);
    const hw = R * Math.hypot(m[0] - m[3], m[1] - m[4]) + Math.abs(m[2] - m[5]) * h / 2;
    const hh = R * Math.hypot((m[0] + m[3]) / 2 - m[6], (m[1] + m[4]) / 2 - m[7]) + Math.abs((m[2] + m[5]) / 2 - m[8]) * h / 2;
    const [xa, xb, ya, yb] = bounds(mid[0], mid[1], mid[2], hw, hh);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * SIZE + x, u0 = x + 0.5 - OX, v0 = y + 0.5 - OY, X = v0 + u0 / 2, Y = v0 - u0 / 2;
      if (dep[i] >= far) continue;
      const ax = X - C[0], ay = Y - C[1], az = -C[2];
      const ox = m[0] * ax + m[3] * ay + m[6] * az, oy = m[1] * ax + m[4] * ay + m[7] * az, oz = m[2] * ax + m[5] * ay + m[8] * az;
      const w0 = r0 + k * oz, A = dx * dx + dy * dy - k * k * dz * dz, B = ox * dx + oy * dy - k * dz * w0, D = B * B - A * (ox * ox + oy * oy - w0 * w0);
      if (D < 0 || A < 1e-6) continue;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -oz / dz, zb = (h - oz) / dz;
      if (za > zb) { const q = za; za = zb; zb = q; }
      const lo = sa > za ? sa : za, top = sb >= zb, s = top ? zb : sb;
      if (s < lo) continue;
      const d = X + Y + 3 * s;
      if (d <= dep[i]) continue;
      const px = ox + s * dx, py = oy + s * dy, pz = oz + s * dz;
      const q = pat ? pat(px, py, pz, top) : mat;
      if (!q) continue;
      let nx = 0, ny = 0, nz = dz > 0 ? 1 : -1;
      if (!top) {
        const r = r0 + k * pz, l = Math.hypot(px, py, k * r) || 1;
        nx = px / l; ny = py / l; nz = -k * r / l;
      }
      plot(i, d, q, tone(m[0] * nx + m[1] * ny + m[2] * nz, m[3] * nx + m[4] * ny + m[5] * nz, m[6] * nx + m[7] * ny + m[8] * nz));
    }
  }
  // 薄い三角の面（布・羽・刃）
  function tri(p0, p1, p2, mat, pat, uv) {
    begin();
    const a = wp(p0), b = wp(p1), c = wp(p2);
    const ax = OX + a[0] - a[1], ay = OY + (a[0] + a[1]) / 2 - a[2], bx = OX + b[0] - b[1], by = OY + (b[0] + b[1]) / 2 - b[2];
    const cx = OX + c[0] - c[1], cy = OY + (c[0] + c[1]) / 2 - c[2];
    const area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
    if (Math.abs(area) < 0.05) return;
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = (Math.hypot(nx, ny, nz) || 1) * (nx + ny + nz < 0 ? -1 : 1);
    const n = tone(nx / l, ny / l, nz / l);
    const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2], dc = c[0] + c[1] + c[2];
    for (let y = Math.max(2, Math.floor(Math.min(ay, by, cy))); y <= Math.min(SIZE - 3, Math.ceil(Math.max(ay, by, cy))); y++) {
      for (let x = Math.max(2, Math.floor(Math.min(ax, bx, cx))); x <= Math.min(SIZE - 3, Math.ceil(Math.max(ax, bx, cx))); x++) {
        const px = x + 0.5, py = y + 0.5;
        const i0 = ((bx - px) * (cy - py) - (cx - px) * (by - py)) / area, i1 = ((cx - px) * (ay - py) - (ax - px) * (cy - py)) / area, i2 = 1 - i0 - i1;
        if (i0 < -0.02 || i1 < -0.02 || i2 < -0.02) continue;
        const i = y * SIZE + x, d = i0 * da + i1 * db + i2 * dc;
        if (d <= dep[i]) continue;
        const q = pat ? pat(i0 * uv[0][0] + i1 * uv[1][0] + i2 * uv[2][0], i0 * uv[0][1] + i1 * uv[1][1] + i2 * uv[2][1]) : mat;
        if (q) plot(i, d, q, n);
      }
    }
  }
  function quad(a, b, c, d, mat, pat) {
    grp(() => {
      tri(a, b, c, mat, pat, [[0, 0], [1, 0], [1, 1]]);
      tri(a, c, d, mat, pat, [[0, 0], [1, 1], [0, 1]]);
    });
  }

  // ここから表面の小さなドット絵・線・きらめき
  function scr(p) { const q = wp(p); return [OX + q[0] - q[1], OY + (q[0] + q[1]) / 2 - q[2], q[0] + q[1] + q[2]]; }
  function stamp(p, rows, pal, tol, dx, dy) {
    const s = scr(p);
    marks.push([0, Math.round(s[0] - rows[0].length / 2) + (dx || 0), Math.round(s[1] - rows.length / 2) + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]);
  }
  function line(p, q, c, tol) { marks.push([1, scr(p), scr(q), c, tol === undefined ? 3 : tol]); }
  function star(x, y, r, c) { marks.push([2, Math.round(x), Math.round(y), r, c]); }
  function twinkle(t, from, p, c) {
    const a = (t - from + N) % N;
    if (a < 8) { const s = scr(p); star(s[0], s[1], [1, 2, 3, 3, 2, 2, 1, 1][a], c); }
  }
  function icon(x, y, rows, pal, edge) { marks.push([3, Math.round(x), Math.round(y), rows, pal, edge === undefined ? OUT : edge]); }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }

  function compose() {
    buf.fill(0);
    const near = [-1, 1, -SIZE, SIZE];
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && dep[j] > dep[i] + (oid[j] !== oid[i] ? edg[j] : 9)) { c = ink[i]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE]) buf[i] = OUT;
      }
    }
    for (const s of marks) {
      if (s[0] === 0) {
        const rows = s[4];
        for (let j = 0; j < rows.length; j++) {
          for (let k = 0; k < rows[j].length; k++) {
            const ch = rows[j][k], x = s[1] + k, y = s[2] + j, i = y * SIZE + x;
            if (ch !== "." && col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
          }
        }
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) {
          const x = Math.floor(a[0] + (b[0] - a[0]) * k / n), y = Math.floor(a[1] + (b[1] - a[1]) * k / n), i = y * SIZE + x;
          if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else if (s[0] === 2) {
        put(s[1], s[2], WHITE);
        for (let k = 1; k <= s[3]; k++) {
          const c = k === s[3] ? s[4] : WHITE;
          put(s[1] - k, s[2], c); put(s[1] + k, s[2], c); put(s[1], s[2] - k, c); put(s[1], s[2] + k, c);
        }
      } else {
        const rows = s[3], on = (j, k) => rows[j] !== undefined && rows[j][k] !== undefined && rows[j][k] !== ".";
        for (let j = -1; j <= rows.length; j++) {
          for (let k = -1; k <= rows[0].length; k++) {
            if (on(j, k)) put(s[1] + k, s[2] + j, s[4][rows[j][k]]);
            else if (s[5] && (on(j - 1, k) || on(j + 1, k) || on(j, k - 1) || on(j, k + 1))) put(s[1] + k, s[2] + j, s[5]);
          }
        }
      }
    }
  }

  // 人型の共通部品（向き：+y が正面、+x が本人の左手側）
  const SKIN = ramp("#ffc7a0", 0.4), TAN = ramp("#eda878", 0.44);
  const INK = hx("#251728"), PINK = hx("#ff8088"), LIP = hx("#8c2448");
  const FACE = { k: INK, W: WHITE, m: LIP, p: PINK, t: hx("#ff6f8b") };
  const EYES = { open: ["Wk", "kk", "kk", "kk"], shut: ["..", "..", "kk", ".."], joy: [".k.", "k.k"] };
  // 頭の表面の位置（az：正面から左右へ、el：上下）
  function onHead(c, r, az, el) {
    const e = Math.cos(el);
    return [c[0] + r[0] * Math.sin(az) * e, c[1] + r[1] * Math.cos(az) * e, c[2] + r[2] * Math.sin(el)];
  }
  function faceMarks(c, r, o) {
    for (const s of [-1, 1]) {
      const mode = s > 0 && o.wink ? "joy" : o.eyes || "open";
      stamp(onHead(c, r, s * 0.46, -0.08), EYES[mode], o.eyePal || FACE, 5);
      if (o.blush !== false) stamp(onHead(c, r, s * 0.74, -0.36), ["pp"], FACE, 5);
      if (o.brow) stamp(onHead(c, r, s * 0.46, 0.2), ["kkk"], { k: o.brow }, 5);
    }
    if (o.mouth !== null) stamp(onHead(c, r, 0, -0.5), o.mouth || ["m..m", ".mm."], FACE, 5);
  }
  // 頭：肌の球と、顔の部分だけ透かした一回り大きい髪の球
  function head(c, r, skin, hair, o) {
    ell(c, r, skin);
    for (const s of [-1, 1]) ball([c[0] + s * (r[0] - 0.2), c[1] - 0.5, c[2] - 2.5], 2.3, skin);
    if (!hair) return;
    const top = o.top || (u => 0.34 + 0.14 * Math.abs(Math.sin(u * 7)));
    const side = o.side === undefined ? -0.1 : o.side, back = o.back === undefined ? -0.6 : o.back;
    const shine = o.shine || ramp("#ffffff");
    ell([c[0], c[1] - 0.3, c[2] + 0.7], [r[0] + 1.1, r[1] + 1.2, r[2] + 0.9], hair, (u, v, w) => {
      if (v > 0.22) { if (w < top(u) && (Math.abs(u) < 0.82 || w < side)) return null; }
      else if (w < (v > -0.3 ? side : back)) return null;
      const ring = w - 0.62 - 0.05 * Math.sin(u * 13);
      return o.shine !== null && ring > 0 && ring < 0.09 && u < 0.35 && v > -0.2 ? shine : hair;
    });
  }
  // 脚と靴。f は前後の振り出し、z は持ち上げ
  function leg(s, f, z, pant, shoe, hip) {
    cap([s * 3.8, 0, hip || 13], [s * 4.6, f, 4.6 + z], 3.3, 2.9, pant);
    ell([s * 4.8, f + 1.4, 2.5 + z], [3.3, 4.6, 2.7], shoe);
  }
  function torso(mat, pat, z0, h, r0, r1) {
    grp(() => {
      cone([0, 0, z0], h, r0, r1, mat, pat);
      ell([0, 0, z0 + h - 0.6], [r1 + 0.5, r1 - 0.2, 3.2], mat, pat ? (u, v, w) => pat(u * r1, v * r1, h - 0.6 + w * 3.2, true) : undefined);
    });
  }
  function arm(sh, elb, hand, mat, skin, r) {
    const k = r || 3.1;
    grp(() => { cap(sh, elb, k, k - 0.3, mat); cap(elb, hand, k - 0.3, k - 0.5, mat); }, 2);
    ball(hand, 2.7, skin);
  }

  const HAIR = ramp("#f0489c", 0.5), PURP = ramp("#8c48d8", 0.5), LILAC = ramp("#bc82f4"), WHT = ramp("#fbf6ff", 0.28);
  const GOLD = ramp("#ffce30", 0.5), MIC = ramp("#b4bedc", 0.5), GRIP = ramp("#474c74"), HR = [11, 10.2, 11.4];
  const STARP = ["...y...", "..yWy..", "yyyWyyy", ".yyyyy.", "..yyy..", ".yy.yy."];
  const NOTE = ["...nn", "...n.n", "...n..", ".nnn..", "nnnn..", ".nn..."];
  function scene(t) {
    const sw = wv(t, 16) * 2.2;
    const b = Math.abs(wv(t, 16)) > 0.7 ? 1 : 0;
    at([0, 0, 0], rot(0.34), () => {
      for (const s of [-1, 1]) {
        cap([s * 3.8, 0, 13], [s * 4.8, s > 0 ? 1.6 : 0, 5], 2.5, 2.2, SKIN);
        cap([s * 4.8, s > 0 ? 1.6 : 0, 8], [s * 4.8, s > 0 ? 1.8 : 0.2, 4], 2.9, 2.8, WHT);
        cap([s * 4.8, s > 0 ? 1.8 : 0.2, 7.6], [s * 4.8, s > 0 ? 1.8 : 0.2, 7.2], 3.2, 3.2, GOLD);
        ell([s * 4.9, (s > 0 ? 1.6 : 0) + 1.6, 2.6], [3.2, 4.3, 2.7], WHT);
      }
      at([0, 0, b], null, () => {
        // ツインテール
        for (const s of [-1, 1]) {
          path([[s * 8, -2, 43], [s * 16 + sw * 0.4, -4, 37], [s * 18 + sw, -3, 27], [s * 15 + sw * 1.6, -2, 17]], 5.6, 1, HAIR);
          ball([s * 9.4, -1, 43], 3.2, GOLD);
        }
        // フリルのスカート
        cone([0, 0, 9.6], 7.8, 13 + Math.abs(sw) * 0.4, 6.4, PURP, (x, y, z, top) => {
          const a = Math.atan2(y, x);
          if (z < 1.6 + Math.abs(Math.sin(a * 9 + sw * 0.3)) * 1.4) return WHT;
          return Math.abs(Math.sin(a * 5)) < 0.3 ? LILAC : PURP;
        });
        torso(PURP, (x, y, z) => (z < 1.8 ? GOLD : y > 0 && Math.abs(x) < 1.6 ? LILAC : PURP), 16.4, 8.6, 6.4, 6);
        for (const s of [-1, 1]) ball([s * 7.6, 0, 23], 3.4, LILAC);
        stamp([0, 6.8, 21.4], STARP, { y: GOLD[3], W: WHITE }, 5);
        // 高く掲げた右手
        grp(() => { cap([-8, 0, 22.5], [-14, 2, 22], 2.4, 2.2, SKIN); cap([-14, 2, 22], [-17 - sw * 0.4, 3, 29], 2.2, 2, SKIN); }, 2);
        cap([-16.6 - sw * 0.35, 2.8, 27], [-16.8 - sw * 0.4, 2.9, 28], 2.5, 2.5, GOLD);
        ball([-17.4 - sw * 0.5, 3.2, 31.4], 2.8, SKIN);
        // マイクを持つ左手
        grp(() => { cap([8, 0, 22.5], [13, 4, 18], 2.4, 2.2, SKIN); cap([13, 4, 18], [9.4, 10.6, 20], 2.2, 2, SKIN); }, 2);
        cap([8.4, 11.6, 19], [6.2, 12.8, 25.4], 1.5, 1.7, GRIP);
        cap([6.5, 12.6, 24.6], [6.3, 12.7, 25.2], 2.4, 2.4, GOLD);
        ball([5.6, 13.2, 27.8], 3.3, MIC);
        stamp([6, 15.4, 29], ["W", "W"], { W: WHITE }, 5);
        stamp([6.6, 15.6, 27.6], ["s.s", ".s."], { s: MIC[1] }, 5);
        ball([9.4, 11.2, 20.6], 2.7, SKIN);
        at([0, 0.5, 36], rot(0.14), () => {
          head([0, 0, 0], HR, SKIN, HAIR, { shine: [HAIR[3], HAIR[3], HAIR[4], HAIR[4], HAIR[4]], side: -0.35, back: -0.7, top: u => 0.3 + 0.22 * Math.max(0, 1 - Math.abs(u - 0.2) * 2.4) + 0.08 * Math.abs(Math.sin(u * 8)) });
          const o = [0, 1, 2, 1][Math.floor(t / 3) % 4];
          faceMarks([0, 0, 0], HR, { wink: t >= 30 && t < 38, mouth: [["mmm", ".t."], ["mmm", "mtm", ".m."], ["mmmm", "mttm", "mttm", ".mm."]][o] });
          for (const s of [-1, 1]) path([[s * 10.6, 3, 2], [s * 11.4, 5, -5], [s * 10, 6, -9]], 2.2, 0.7, HAIR);
          stamp(onHead([0, 0, 0], [12.4, 11.8, 12.6], -0.6, 0.66), STARP, { y: GOLD[3], W: WHITE }, 6);
          path([[-2, 2, 11.6], [0, 5, 16], [4 + sw * 0.5, 5, 15]], 1.8, 0.5, HAIR);
        });
      });
    });
    // 音符と光
    const a = t % 24, c = (t + 12) % 24;
    icon(65 + wv(a, 12) * 1.6, 56 - a * 0.7, NOTE, { n: hx("#28bce0") });
    icon(8 + wv(c, 12) * 1.6, 62 - c * 0.7, NOTE, { n: hx("#ffb81c") });
    if (a < 18) icon(66 - wv(a, 24) * 2, 22 - a * 0.6, NOTE, { n: hx("#f0489c") });
    const tw = (from, x, y, col) => { const k = (t - from + N) % N; if (k < 8) star(x, y, [1, 2, 3, 3, 2, 2, 1, 1][k], col); };
    tw(4, 11, 12, hx("#ff7ac0")); tw(22, 70, 38, hx("#ffd83a")); tw(36, 20, 6, hx("#6ad0ff"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    M = I3; T = [0, 0, 0]; nid = 0; gid = 0; gap = 4; marks = [];
    scene(t);
    compose();
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_singer_idol_iso;
},
function(){
const mon_yellow_slime_iso = (() => {
  // 雷スライム　アイソメ立体・12fps・48コマ
  // 2:1アイソメ投影：sx = OX + x - y、sy = OY + (x + y) / 2 - z。奥行きは x + y + z（大きいほど手前）。
  // 画素ごとに視線(1,1,1)を立体へ当て、面の向きから5段階の明暗を選ぶ。
  const SIZE = 80, N = 48, LEN = SIZE * SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), ink = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), edg = new Float32Array(LEN), oid = new Int16Array(LEN);
  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  let OX = 40, OY = 65, M = I3, T = [0, 0, 0], nid = 0, gid = 0, cur = 0, gap = 4, marks = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function blend(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から暗→明の5色を作る（影は紫寄り、光は暖色寄り）
  const RAMPS = {};
  function ramp(h, dk) {
    const key = h + dk;
    if (RAMPS[key]) return RAMPS[key];
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [52, 18, 62], L = [255, 249, 226];
    return (RAMPS[key] = [blend(b, D, d * 1.25), blend(b, D, d * 0.55), b, blend(b, L, 0.22), blend(b, L, 0.55)].map(pack));
  }
  function flat(h) { return RAMPS[h] || (RAMPS[h] = [0, 0, 0, 0, 0].fill(hx(h))); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  const wv = (t, per, ph) => Math.sin(t / per * Math.PI * 2 + (ph || 0));
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));

  // 座標系（world = M * local + T）
  function rot(a) { const c = Math.cos(a), s = Math.sin(a); return [c, s, 0, -s, c, 0, 0, 0, 1]; } // 向き：+yが+x側へ回る
  function tiltF(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function tiltS(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function wp(p) {
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + T[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + T[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + T[2]];
  }
  function at(p, R, fn) {
    const a = M, b = T;
    T = wp(p);
    if (R) M = mul(M, R);
    fn();
    M = a; T = b;
  }
  // まとめて一つの部品にする（中に境界線を引かない）。g は手前に線を引く奥行き差
  function grp(fn, g) {
    const a = gid, b = gap;
    gid = a || ++nid;
    if (g !== undefined) gap = g;
    fn();
    gid = a; gap = b;
  }
  function begin() { cur = gid || ++nid; }
  function plot(i, d, r, n) { dep[i] = d; col[i] = r[n]; ink[i] = r[0]; oid[i] = cur; edg[i] = gap; }
  function tone(x, y, z) {
    const l = (-0.25 * x + 0.55 * y + 0.8 * z) / 1.0025;
    return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.22 ? 1 : 0;
  }
  function bounds(cx, cy, cz, w, h) {
    const bx = OX + cx - cy, by = OY + (cx + cy) / 2 - cz;
    return [Math.max(2, Math.floor(bx - w - 1)), Math.min(SIZE - 3, Math.ceil(bx + w + 1)), Math.max(2, Math.floor(by - h - 1)), Math.min(SIZE - 3, Math.ceil(by + h + 1))];
  }
  function sphere(C, r, mat) {
    const far = C[0] + C[1] + C[2] + r * 1.7321;
    const [xa, xb, ya, yb] = bounds(C[0], C[1], C[2], r * 1.42, r * 1.23);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * SIZE + x, u0 = x + 0.5 - OX, v0 = y + 0.5 - OY, X = v0 + u0 / 2, Y = v0 - u0 / 2;
      if (dep[i] >= far) continue;
      const ax = X - C[0], ay = Y - C[1], az = -C[2], b = ax + ay + az;
      const D = b * b - 3 * (ax * ax + ay * ay + az * az - r * r);
      if (D < 0) continue;
      const s = (-b + Math.sqrt(D)) / 3, d = X + Y + 3 * s;
      if (d > dep[i]) plot(i, d, mat, tone((ax + s) / r, (ay + s) / r, (az + s) / r));
    }
  }
  function ball(p, r, mat) { begin(); sphere(wp(p), r, mat); }
  // 先細りのある丸棒（手足・ひも）
  function cap(a, b, r0, r1, mat) {
    begin();
    const A = wp(a), B = wp(b), L = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]);
    const n = Math.max(1, Math.ceil(L / Math.max(0.7, Math.min(r0, r1) * 0.55)));
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      sphere([A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k], r0 + (r1 - r0) * k, mat);
    }
  }
  function path(pts, r0, r1, mat) {
    const n = pts.length - 1;
    grp(() => { for (let i = 0; i < n; i++) cap(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat); });
  }
  // 楕円体。pat には単位球上の局所座標が渡る（null を返すと透明）
  function ell(c, r, mat, pat) {
    begin();
    const C = wp(c), m = M, rx = r[0], ry = r[1], rz = r[2];
    const ex = (m[0] + m[3] + m[6]) / rx, ey = (m[1] + m[4] + m[7]) / ry, ez = (m[2] + m[5] + m[8]) / rz;
    const A = ex * ex + ey * ey + ez * ez, far = C[0] + C[1] + C[2] + Math.max(rx, ry, rz) * 1.7321;
    const [xa, xb, ya, yb] = bounds(C[0], C[1], C[2], Math.hypot((m[0] - m[3]) * rx, (m[1] - m[4]) * ry, (m[2] - m[5]) * rz), Math.hypot(((m[0] + m[3]) / 2 - m[6]) * rx, ((m[1] + m[4]) / 2 - m[7]) * ry, ((m[2] + m[5]) / 2 - m[8]) * rz));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * SIZE + x, u0 = x + 0.5 - OX, v0 = y + 0.5 - OY, X = v0 + u0 / 2, Y = v0 - u0 / 2;
      if (dep[i] >= far) continue;
      const ax = X - C[0], ay = Y - C[1], az = -C[2];
      const ox = (m[0] * ax + m[3] * ay + m[6] * az) / rx, oy = (m[1] * ax + m[4] * ay + m[7] * az) / ry, oz = (m[2] * ax + m[5] * ay + m[8] * az) / rz;
      const b = ox * ex + oy * ey + oz * ez, D = b * b - A * (ox * ox + oy * oy + oz * oz - 1);
      if (D < 0) continue;
      const s = (-b + Math.sqrt(D)) / A, d = X + Y + 3 * s;
      if (d <= dep[i]) continue;
      const u = ox + s * ex, v = oy + s * ey, w = oz + s * ez;
      const q = pat ? pat(u, v, w) : mat;
      if (!q) continue;
      const nx = u / rx, ny = v / ry, nz = w / rz, l = Math.hypot(nx, ny, nz);
      plot(i, d, q, tone((m[0] * nx + m[1] * ny + m[2] * nz) / l, (m[3] * nx + m[4] * ny + m[5] * nz) / l, (m[6] * nx + m[7] * ny + m[8] * nz) / l));
    }
  }
  // 面の集まりで作る凸立体（箱・岩）。planes は [nx,ny,nz,距離]
  function solid(c, planes, half, mat, pat) {
    begin();
    const C = wp(c), m = M;
    const dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8];
    const rad = Math.hypot(half[0], half[1], half[2]), far = C[0] + C[1] + C[2] + rad * 1.7321;
    let hw = 0, hh = 0;
    for (let k = 0; k < 3; k++) {
      hw += Math.abs(m[k] - m[3 + k]) * half[k];
      hh += Math.abs((m[k] + m[3 + k]) / 2 - m[6 + k]) * half[k];
    }
    // 視線と面の向きは画素によらないので先に割り算しておく（front＝こちら向き）
    const front = [], back = [];
    for (const p of planes) {
      const den = p[0] * dx + p[1] * dy + p[2] * dz;
      if (den > 1e-9) front.push(p, 1 / den);
      else back.push(p, den < -1e-9 ? 1 / den : 0);
    }
    const [xa, xb, ya, yb] = bounds(C[0], C[1], C[2], hw, hh);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * SIZE + x, u0 = x + 0.5 - OX, v0 = y + 0.5 - OY, X = v0 + u0 / 2, Y = v0 - u0 / 2;
      if (dep[i] >= far) continue;
      const ax = X - C[0], ay = Y - C[1], az = -C[2];
      const ox = m[0] * ax + m[3] * ay + m[6] * az, oy = m[1] * ax + m[4] * ay + m[7] * az, oz = m[2] * ax + m[5] * ay + m[8] * az;
      let hi = 1e9, f = null;
      for (let k = 0; k < front.length; k += 2) {
        const p = front[k], v = (p[3] - p[0] * ox - p[1] * oy - p[2] * oz) * front[k + 1];
        if (v < hi) { hi = v; f = p; }
      }
      let miss = false;
      for (let k = 0; k < back.length && !miss; k += 2) {
        const p = back[k], num = p[3] - p[0] * ox - p[1] * oy - p[2] * oz;
        miss = back[k + 1] ? num * back[k + 1] > hi : num < 0;
      }
      if (miss) continue;
      const d = X + Y + 3 * hi;
      if (!f || d <= dep[i]) continue;
      const q = pat ? pat(ox + hi * dx, oy + hi * dy, oz + hi * dz, f) : mat;
      if (!q) continue;
      plot(i, d, q, tone(m[0] * f[0] + m[1] * f[1] + m[2] * f[2], m[3] * f[0] + m[4] * f[1] + m[5] * f[2], m[6] * f[0] + m[7] * f[1] + m[8] * f[2]));
    }
  }
  function box(c, h, mat, pat) {
    const P = [[1, 0, 0, h[0]], [-1, 0, 0, h[0]], [0, 1, 0, h[1]], [0, -1, 0, h[1]], [0, 0, 1, h[2]], [0, 0, -1, h[2]]];
    solid(c, P, h, mat, pat);
  }
  // 縦の円すい台。c は底面の中心
  function cone(c, h, r0, r1, mat, pat) {
    begin();
    const C = wp(c), mid = wp([c[0], c[1], c[2] + h / 2]), m = M, k = (r1 - r0) / h;
    const dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8];
    const rad = Math.hypot(Math.max(r0, r1), h / 2), far = mid[0] + mid[1] + mid[2] + rad * 1.7321;
    const R = Math.max(r0, r1);
    const hw = R * Math.hypot(m[0] - m[3], m[1] - m[4]) + Math.abs(m[2] - m[5]) * h / 2;
    const hh = R * Math.hypot((m[0] + m[3]) / 2 - m[6], (m[1] + m[4]) / 2 - m[7]) + Math.abs((m[2] + m[5]) / 2 - m[8]) * h / 2;
    const [xa, xb, ya, yb] = bounds(mid[0], mid[1], mid[2], hw, hh);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * SIZE + x, u0 = x + 0.5 - OX, v0 = y + 0.5 - OY, X = v0 + u0 / 2, Y = v0 - u0 / 2;
      if (dep[i] >= far) continue;
      const ax = X - C[0], ay = Y - C[1], az = -C[2];
      const ox = m[0] * ax + m[3] * ay + m[6] * az, oy = m[1] * ax + m[4] * ay + m[7] * az, oz = m[2] * ax + m[5] * ay + m[8] * az;
      const w0 = r0 + k * oz, A = dx * dx + dy * dy - k * k * dz * dz, B = ox * dx + oy * dy - k * dz * w0, D = B * B - A * (ox * ox + oy * oy - w0 * w0);
      if (D < 0 || A < 1e-6) continue;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -oz / dz, zb = (h - oz) / dz;
      if (za > zb) { const q = za; za = zb; zb = q; }
      const lo = sa > za ? sa : za, top = sb >= zb, s = top ? zb : sb;
      if (s < lo) continue;
      const d = X + Y + 3 * s;
      if (d <= dep[i]) continue;
      const px = ox + s * dx, py = oy + s * dy, pz = oz + s * dz;
      const q = pat ? pat(px, py, pz, top) : mat;
      if (!q) continue;
      let nx = 0, ny = 0, nz = dz > 0 ? 1 : -1;
      if (!top) {
        const r = r0 + k * pz, l = Math.hypot(px, py, k * r) || 1;
        nx = px / l; ny = py / l; nz = -k * r / l;
      }
      plot(i, d, q, tone(m[0] * nx + m[1] * ny + m[2] * nz, m[3] * nx + m[4] * ny + m[5] * nz, m[6] * nx + m[7] * ny + m[8] * nz));
    }
  }
  // 薄い三角の面（布・羽・刃）
  function tri(p0, p1, p2, mat, pat, uv) {
    begin();
    const a = wp(p0), b = wp(p1), c = wp(p2);
    const ax = OX + a[0] - a[1], ay = OY + (a[0] + a[1]) / 2 - a[2], bx = OX + b[0] - b[1], by = OY + (b[0] + b[1]) / 2 - b[2];
    const cx = OX + c[0] - c[1], cy = OY + (c[0] + c[1]) / 2 - c[2];
    const area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
    if (Math.abs(area) < 0.05) return;
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = (Math.hypot(nx, ny, nz) || 1) * (nx + ny + nz < 0 ? -1 : 1);
    const n = tone(nx / l, ny / l, nz / l);
    const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2], dc = c[0] + c[1] + c[2];
    for (let y = Math.max(2, Math.floor(Math.min(ay, by, cy))); y <= Math.min(SIZE - 3, Math.ceil(Math.max(ay, by, cy))); y++) {
      for (let x = Math.max(2, Math.floor(Math.min(ax, bx, cx))); x <= Math.min(SIZE - 3, Math.ceil(Math.max(ax, bx, cx))); x++) {
        const px = x + 0.5, py = y + 0.5;
        const i0 = ((bx - px) * (cy - py) - (cx - px) * (by - py)) / area, i1 = ((cx - px) * (ay - py) - (ax - px) * (cy - py)) / area, i2 = 1 - i0 - i1;
        if (i0 < -0.02 || i1 < -0.02 || i2 < -0.02) continue;
        const i = y * SIZE + x, d = i0 * da + i1 * db + i2 * dc;
        if (d <= dep[i]) continue;
        const q = pat ? pat(i0 * uv[0][0] + i1 * uv[1][0] + i2 * uv[2][0], i0 * uv[0][1] + i1 * uv[1][1] + i2 * uv[2][1]) : mat;
        if (q) plot(i, d, q, n);
      }
    }
  }
  function quad(a, b, c, d, mat, pat) {
    grp(() => {
      tri(a, b, c, mat, pat, [[0, 0], [1, 0], [1, 1]]);
      tri(a, c, d, mat, pat, [[0, 0], [1, 1], [0, 1]]);
    });
  }

  // ここから表面の小さなドット絵・線・きらめき
  function scr(p) { const q = wp(p); return [OX + q[0] - q[1], OY + (q[0] + q[1]) / 2 - q[2], q[0] + q[1] + q[2]]; }
  function stamp(p, rows, pal, tol, dx, dy) {
    const s = scr(p);
    marks.push([0, Math.round(s[0] - rows[0].length / 2) + (dx || 0), Math.round(s[1] - rows.length / 2) + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]);
  }
  function line(p, q, c, tol) { marks.push([1, scr(p), scr(q), c, tol === undefined ? 3 : tol]); }
  function star(x, y, r, c) { marks.push([2, Math.round(x), Math.round(y), r, c]); }
  function twinkle(t, from, p, c) {
    const a = (t - from + N) % N;
    if (a < 8) { const s = scr(p); star(s[0], s[1], [1, 2, 3, 3, 2, 2, 1, 1][a], c); }
  }
  function icon(x, y, rows, pal, edge) { marks.push([3, Math.round(x), Math.round(y), rows, pal, edge === undefined ? OUT : edge]); }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }

  function compose() {
    buf.fill(0);
    const near = [-1, 1, -SIZE, SIZE];
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && dep[j] > dep[i] + (oid[j] !== oid[i] ? edg[j] : 9)) { c = ink[i]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE]) buf[i] = OUT;
      }
    }
    for (const s of marks) {
      if (s[0] === 0) {
        const rows = s[4];
        for (let j = 0; j < rows.length; j++) {
          for (let k = 0; k < rows[j].length; k++) {
            const ch = rows[j][k], x = s[1] + k, y = s[2] + j, i = y * SIZE + x;
            if (ch !== "." && col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
          }
        }
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) {
          const x = Math.floor(a[0] + (b[0] - a[0]) * k / n), y = Math.floor(a[1] + (b[1] - a[1]) * k / n), i = y * SIZE + x;
          if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else if (s[0] === 2) {
        put(s[1], s[2], WHITE);
        for (let k = 1; k <= s[3]; k++) {
          const c = k === s[3] ? s[4] : WHITE;
          put(s[1] - k, s[2], c); put(s[1] + k, s[2], c); put(s[1], s[2] - k, c); put(s[1], s[2] + k, c);
        }
      } else {
        const rows = s[3], on = (j, k) => rows[j] !== undefined && rows[j][k] !== undefined && rows[j][k] !== ".";
        for (let j = -1; j <= rows.length; j++) {
          for (let k = -1; k <= rows[0].length; k++) {
            if (on(j, k)) put(s[1] + k, s[2] + j, s[4][rows[j][k]]);
            else if (s[5] && (on(j - 1, k) || on(j + 1, k) || on(j, k - 1) || on(j, k + 1))) put(s[1] + k, s[2] + j, s[5]);
          }
        }
      }
    }
  }

  const JELLY = ramp("#ffd81c", 0.4), DEEP = ramp("#f6b00c", 0.46), VOLT = ramp("#f87c0c", 0.45), INK = hx("#251728");
  const FACE = { k: INK, W: WHITE, m: hx("#8c2448"), t: hx("#ff6f8b"), p: hx("#ff8a5c"), y: hx("#ffcc30") };
  const BOLT = ["...aab", "..aab.", ".aab..", "aaaaab", "..aab.", ".aab..", ".ab...", "ab...."];
  // 体の表面にジグザグの稲妻模様
  function zig(a, w) {
    const k = (w + 0.34) / 0.84;
    if (k < 0 || k > 1) return false;
    const line = k < 0.42 ? 0.18 - k * 0.75 : k < 0.58 ? -0.14 + (k - 0.42) * 2.4 : 0.24 - (k - 0.58) * 0.85;
    return Math.abs(a - line) < 0.15 * (0.45 + Math.sin(k * Math.PI));
  }
  function scene(t) {
    OY = 61;
    const s = wv(t, 24), hop = Math.round(Math.max(0, s) * 6);
    const rx = 19.6 - 2 * s, rz = 17 + 3 * s, cz = rz * 0.58 + hop;
    at([0, 0, 0], rot(0.6), () => {
      grp(() => {
        ell([0, 0, cz], [rx, rx, rz], JELLY, (u, v, w) => {
          if (w < -0.62) return null;
          const a = Math.atan2(u, v);
          if (zig(a - 0.98, w) || zig(a + 1.02, w)) return VOLT;
          return w < -0.34 ? DEEP : JELLY;
        });
        ell([0, 0, 4.2 + hop], [rx + 2.4, rx + 2.4, 5.4], DEEP);
        // 頭の稲妻アンテナ
            });
      {
        const sw = wv(t, 12) * 1.6, top = cz + rz - 2.4;
        const P = (x, z) => [x * 0.68 + sw * 0.5 * z / 20, -x * 0.68 - sw * 0.5 * z / 20, top + z * 0.78];
        const Y = flat("#ffe838");
        grp(() => {
          const A = P(3, 19), B = P(11, 19), C = P(5, 11), D = P(10, 11), E = P(-2, -1), F = P(1, 8), G = P(-4, 8);
          for (const [a, b, c] of [[A, B, C], [A, C, G], [G, C, F], [F, C, D], [F, D, E]]) tri(a, b, c, Y);
        }, 0.5);
        line(P(5, 17.6), P(-1.4, 9), hx("#fffbd0"), 2);
        line(P(6.4, 9), P(0.4, 2.4), hx("#ffa010"), 2);
      }
      const on = (az, el) => [rx * Math.sin(az) * Math.cos(el) * 1.01, rx * Math.cos(az) * Math.cos(el) * 1.01, cz + rz * Math.sin(el) * 1.01];
      const blink = t === 33 || t === 34;
      for (const k of [-1, 1]) {
        stamp(on(k * 0.4, 0.12), blink ? [".....", ".....", ".....", "kkkkk", ".....", "....."] : [".kkk.", "kWWkk", "kWWkk", "kkkkk", "kkyyk", ".kkk."], FACE, 7);
        stamp(on(k * 0.72, -0.1), ["pppp", "pppp"], FACE, 7);
      }
      stamp(on(0, -0.14), s > 0.3 ? ["kkkkkkk", "kmmmmmk", "kmtttmk", ".kmtmk.", "..kkk.."] : ["kkkkkkk", "kmtttmk", ".kkkkk."], FACE, 7);
      const g = on(-0.72, 0.66);
      stamp(g, ["..WWWW", ".WWWWW", "WWW...", "WW...."], FACE, 8);
      stamp(on(-1.05, 0.28), ["WW", "WW"], FACE, 8);
    });
    const u = t % 24;
    const blue = { a: hx("#58d8ff"), b: hx("#c8f8ff") };
    if (u >= 3 && u < 10) { icon(8 + (u % 2), 20, BOLT, blue, hx("#1668c8")); icon(66 - (u % 2), 27, BOLT, blue, hx("#1668c8")); }
    if (u >= 14 && u < 21) { icon(12, 10 + (u % 2), BOLT, blue, hx("#1668c8")); icon(63, 11 - (u % 2), BOLT, blue, hx("#1668c8")); }
    const tw = (from, x, y) => { const k = (t - from + N) % N; if (k < 8) star(x, y, [1, 2, 3, 3, 2, 2, 1, 1][k], hx("#4cd0ff")); };
    tw(10, 69, 15); tw(34, 9, 42);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    M = I3; T = [0, 0, 0]; nid = 0; gid = 0; gap = 4; marks = [];
    scene(t);
    compose();
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_yellow_slime_iso;
},
function(){
const mon_goblin_warrior_iso = (() => {
  // ゴブリン剣士　アイソメ立体・12fps・48コマ
  // 2:1アイソメ投影：sx = OX + x - y、sy = OY + (x + y) / 2 - z。奥行きは x + y + z（大きいほど手前）。
  // 画素ごとに視線(1,1,1)を立体へ当て、面の向きから5段階の明暗を選ぶ。
  const SIZE = 80, N = 48, LEN = SIZE * SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), ink = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), edg = new Float32Array(LEN), oid = new Int16Array(LEN);
  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  let OX = 40, OY = 65, M = I3, T = [0, 0, 0], nid = 0, gid = 0, cur = 0, gap = 4, marks = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function blend(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から暗→明の5色を作る（影は紫寄り、光は暖色寄り）
  const RAMPS = {};
  function ramp(h, dk) {
    const key = h + dk;
    if (RAMPS[key]) return RAMPS[key];
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [52, 18, 62], L = [255, 249, 226];
    return (RAMPS[key] = [blend(b, D, d * 1.25), blend(b, D, d * 0.55), b, blend(b, L, 0.22), blend(b, L, 0.55)].map(pack));
  }
  function flat(h) { return RAMPS[h] || (RAMPS[h] = [0, 0, 0, 0, 0].fill(hx(h))); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  const wv = (t, per, ph) => Math.sin(t / per * Math.PI * 2 + (ph || 0));
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));

  // 座標系（world = M * local + T）
  function rot(a) { const c = Math.cos(a), s = Math.sin(a); return [c, s, 0, -s, c, 0, 0, 0, 1]; } // 向き：+yが+x側へ回る
  function tiltF(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function tiltS(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function wp(p) {
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + T[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + T[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + T[2]];
  }
  function at(p, R, fn) {
    const a = M, b = T;
    T = wp(p);
    if (R) M = mul(M, R);
    fn();
    M = a; T = b;
  }
  // まとめて一つの部品にする（中に境界線を引かない）。g は手前に線を引く奥行き差
  function grp(fn, g) {
    const a = gid, b = gap;
    gid = a || ++nid;
    if (g !== undefined) gap = g;
    fn();
    gid = a; gap = b;
  }
  function begin() { cur = gid || ++nid; }
  function plot(i, d, r, n) { dep[i] = d; col[i] = r[n]; ink[i] = r[0]; oid[i] = cur; edg[i] = gap; }
  function tone(x, y, z) {
    const l = (-0.25 * x + 0.55 * y + 0.8 * z) / 1.0025;
    return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.22 ? 1 : 0;
  }
  function bounds(cx, cy, cz, w, h) {
    const bx = OX + cx - cy, by = OY + (cx + cy) / 2 - cz;
    return [Math.max(2, Math.floor(bx - w - 1)), Math.min(SIZE - 3, Math.ceil(bx + w + 1)), Math.max(2, Math.floor(by - h - 1)), Math.min(SIZE - 3, Math.ceil(by + h + 1))];
  }
  function sphere(C, r, mat) {
    const far = C[0] + C[1] + C[2] + r * 1.7321;
    const [xa, xb, ya, yb] = bounds(C[0], C[1], C[2], r * 1.42, r * 1.23);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * SIZE + x, u0 = x + 0.5 - OX, v0 = y + 0.5 - OY, X = v0 + u0 / 2, Y = v0 - u0 / 2;
      if (dep[i] >= far) continue;
      const ax = X - C[0], ay = Y - C[1], az = -C[2], b = ax + ay + az;
      const D = b * b - 3 * (ax * ax + ay * ay + az * az - r * r);
      if (D < 0) continue;
      const s = (-b + Math.sqrt(D)) / 3, d = X + Y + 3 * s;
      if (d > dep[i]) plot(i, d, mat, tone((ax + s) / r, (ay + s) / r, (az + s) / r));
    }
  }
  function ball(p, r, mat) { begin(); sphere(wp(p), r, mat); }
  // 先細りのある丸棒（手足・ひも）
  function cap(a, b, r0, r1, mat) {
    begin();
    const A = wp(a), B = wp(b), L = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]);
    const n = Math.max(1, Math.ceil(L / Math.max(0.7, Math.min(r0, r1) * 0.55)));
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      sphere([A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k], r0 + (r1 - r0) * k, mat);
    }
  }
  function path(pts, r0, r1, mat) {
    const n = pts.length - 1;
    grp(() => { for (let i = 0; i < n; i++) cap(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat); });
  }
  // 楕円体。pat には単位球上の局所座標が渡る（null を返すと透明）
  function ell(c, r, mat, pat) {
    begin();
    const C = wp(c), m = M, rx = r[0], ry = r[1], rz = r[2];
    const ex = (m[0] + m[3] + m[6]) / rx, ey = (m[1] + m[4] + m[7]) / ry, ez = (m[2] + m[5] + m[8]) / rz;
    const A = ex * ex + ey * ey + ez * ez, far = C[0] + C[1] + C[2] + Math.max(rx, ry, rz) * 1.7321;
    const [xa, xb, ya, yb] = bounds(C[0], C[1], C[2], Math.hypot((m[0] - m[3]) * rx, (m[1] - m[4]) * ry, (m[2] - m[5]) * rz), Math.hypot(((m[0] + m[3]) / 2 - m[6]) * rx, ((m[1] + m[4]) / 2 - m[7]) * ry, ((m[2] + m[5]) / 2 - m[8]) * rz));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * SIZE + x, u0 = x + 0.5 - OX, v0 = y + 0.5 - OY, X = v0 + u0 / 2, Y = v0 - u0 / 2;
      if (dep[i] >= far) continue;
      const ax = X - C[0], ay = Y - C[1], az = -C[2];
      const ox = (m[0] * ax + m[3] * ay + m[6] * az) / rx, oy = (m[1] * ax + m[4] * ay + m[7] * az) / ry, oz = (m[2] * ax + m[5] * ay + m[8] * az) / rz;
      const b = ox * ex + oy * ey + oz * ez, D = b * b - A * (ox * ox + oy * oy + oz * oz - 1);
      if (D < 0) continue;
      const s = (-b + Math.sqrt(D)) / A, d = X + Y + 3 * s;
      if (d <= dep[i]) continue;
      const u = ox + s * ex, v = oy + s * ey, w = oz + s * ez;
      const q = pat ? pat(u, v, w) : mat;
      if (!q) continue;
      const nx = u / rx, ny = v / ry, nz = w / rz, l = Math.hypot(nx, ny, nz);
      plot(i, d, q, tone((m[0] * nx + m[1] * ny + m[2] * nz) / l, (m[3] * nx + m[4] * ny + m[5] * nz) / l, (m[6] * nx + m[7] * ny + m[8] * nz) / l));
    }
  }
  // 面の集まりで作る凸立体（箱・岩）。planes は [nx,ny,nz,距離]
  function solid(c, planes, half, mat, pat) {
    begin();
    const C = wp(c), m = M;
    const dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8];
    const rad = Math.hypot(half[0], half[1], half[2]), far = C[0] + C[1] + C[2] + rad * 1.7321;
    let hw = 0, hh = 0;
    for (let k = 0; k < 3; k++) {
      hw += Math.abs(m[k] - m[3 + k]) * half[k];
      hh += Math.abs((m[k] + m[3 + k]) / 2 - m[6 + k]) * half[k];
    }
    // 視線と面の向きは画素によらないので先に割り算しておく（front＝こちら向き）
    const front = [], back = [];
    for (const p of planes) {
      const den = p[0] * dx + p[1] * dy + p[2] * dz;
      if (den > 1e-9) front.push(p, 1 / den);
      else back.push(p, den < -1e-9 ? 1 / den : 0);
    }
    const [xa, xb, ya, yb] = bounds(C[0], C[1], C[2], hw, hh);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * SIZE + x, u0 = x + 0.5 - OX, v0 = y + 0.5 - OY, X = v0 + u0 / 2, Y = v0 - u0 / 2;
      if (dep[i] >= far) continue;
      const ax = X - C[0], ay = Y - C[1], az = -C[2];
      const ox = m[0] * ax + m[3] * ay + m[6] * az, oy = m[1] * ax + m[4] * ay + m[7] * az, oz = m[2] * ax + m[5] * ay + m[8] * az;
      let hi = 1e9, f = null;
      for (let k = 0; k < front.length; k += 2) {
        const p = front[k], v = (p[3] - p[0] * ox - p[1] * oy - p[2] * oz) * front[k + 1];
        if (v < hi) { hi = v; f = p; }
      }
      let miss = false;
      for (let k = 0; k < back.length && !miss; k += 2) {
        const p = back[k], num = p[3] - p[0] * ox - p[1] * oy - p[2] * oz;
        miss = back[k + 1] ? num * back[k + 1] > hi : num < 0;
      }
      if (miss) continue;
      const d = X + Y + 3 * hi;
      if (!f || d <= dep[i]) continue;
      const q = pat ? pat(ox + hi * dx, oy + hi * dy, oz + hi * dz, f) : mat;
      if (!q) continue;
      plot(i, d, q, tone(m[0] * f[0] + m[1] * f[1] + m[2] * f[2], m[3] * f[0] + m[4] * f[1] + m[5] * f[2], m[6] * f[0] + m[7] * f[1] + m[8] * f[2]));
    }
  }
  function box(c, h, mat, pat) {
    const P = [[1, 0, 0, h[0]], [-1, 0, 0, h[0]], [0, 1, 0, h[1]], [0, -1, 0, h[1]], [0, 0, 1, h[2]], [0, 0, -1, h[2]]];
    solid(c, P, h, mat, pat);
  }
  // 縦の円すい台。c は底面の中心
  function cone(c, h, r0, r1, mat, pat) {
    begin();
    const C = wp(c), mid = wp([c[0], c[1], c[2] + h / 2]), m = M, k = (r1 - r0) / h;
    const dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8];
    const rad = Math.hypot(Math.max(r0, r1), h / 2), far = mid[0] + mid[1] + mid[2] + rad * 1.7321;
    const R = Math.max(r0, r1);
    const hw = R * Math.hypot(m[0] - m[3], m[1] - m[4]) + Math.abs(m[2] - m[5]) * h / 2;
    const hh = R * Math.hypot((m[0] + m[3]) / 2 - m[6], (m[1] + m[4]) / 2 - m[7]) + Math.abs((m[2] + m[5]) / 2 - m[8]) * h / 2;
    const [xa, xb, ya, yb] = bounds(mid[0], mid[1], mid[2], hw, hh);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * SIZE + x, u0 = x + 0.5 - OX, v0 = y + 0.5 - OY, X = v0 + u0 / 2, Y = v0 - u0 / 2;
      if (dep[i] >= far) continue;
      const ax = X - C[0], ay = Y - C[1], az = -C[2];
      const ox = m[0] * ax + m[3] * ay + m[6] * az, oy = m[1] * ax + m[4] * ay + m[7] * az, oz = m[2] * ax + m[5] * ay + m[8] * az;
      const w0 = r0 + k * oz, A = dx * dx + dy * dy - k * k * dz * dz, B = ox * dx + oy * dy - k * dz * w0, D = B * B - A * (ox * ox + oy * oy - w0 * w0);
      if (D < 0 || A < 1e-6) continue;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -oz / dz, zb = (h - oz) / dz;
      if (za > zb) { const q = za; za = zb; zb = q; }
      const lo = sa > za ? sa : za, top = sb >= zb, s = top ? zb : sb;
      if (s < lo) continue;
      const d = X + Y + 3 * s;
      if (d <= dep[i]) continue;
      const px = ox + s * dx, py = oy + s * dy, pz = oz + s * dz;
      const q = pat ? pat(px, py, pz, top) : mat;
      if (!q) continue;
      let nx = 0, ny = 0, nz = dz > 0 ? 1 : -1;
      if (!top) {
        const r = r0 + k * pz, l = Math.hypot(px, py, k * r) || 1;
        nx = px / l; ny = py / l; nz = -k * r / l;
      }
      plot(i, d, q, tone(m[0] * nx + m[1] * ny + m[2] * nz, m[3] * nx + m[4] * ny + m[5] * nz, m[6] * nx + m[7] * ny + m[8] * nz));
    }
  }
  // 薄い三角の面（布・羽・刃）
  function tri(p0, p1, p2, mat, pat, uv) {
    begin();
    const a = wp(p0), b = wp(p1), c = wp(p2);
    const ax = OX + a[0] - a[1], ay = OY + (a[0] + a[1]) / 2 - a[2], bx = OX + b[0] - b[1], by = OY + (b[0] + b[1]) / 2 - b[2];
    const cx = OX + c[0] - c[1], cy = OY + (c[0] + c[1]) / 2 - c[2];
    const area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
    if (Math.abs(area) < 0.05) return;
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = (Math.hypot(nx, ny, nz) || 1) * (nx + ny + nz < 0 ? -1 : 1);
    const n = tone(nx / l, ny / l, nz / l);
    const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2], dc = c[0] + c[1] + c[2];
    for (let y = Math.max(2, Math.floor(Math.min(ay, by, cy))); y <= Math.min(SIZE - 3, Math.ceil(Math.max(ay, by, cy))); y++) {
      for (let x = Math.max(2, Math.floor(Math.min(ax, bx, cx))); x <= Math.min(SIZE - 3, Math.ceil(Math.max(ax, bx, cx))); x++) {
        const px = x + 0.5, py = y + 0.5;
        const i0 = ((bx - px) * (cy - py) - (cx - px) * (by - py)) / area, i1 = ((cx - px) * (ay - py) - (ax - px) * (cy - py)) / area, i2 = 1 - i0 - i1;
        if (i0 < -0.02 || i1 < -0.02 || i2 < -0.02) continue;
        const i = y * SIZE + x, d = i0 * da + i1 * db + i2 * dc;
        if (d <= dep[i]) continue;
        const q = pat ? pat(i0 * uv[0][0] + i1 * uv[1][0] + i2 * uv[2][0], i0 * uv[0][1] + i1 * uv[1][1] + i2 * uv[2][1]) : mat;
        if (q) plot(i, d, q, n);
      }
    }
  }
  function quad(a, b, c, d, mat, pat) {
    grp(() => {
      tri(a, b, c, mat, pat, [[0, 0], [1, 0], [1, 1]]);
      tri(a, c, d, mat, pat, [[0, 0], [1, 1], [0, 1]]);
    });
  }

  // ここから表面の小さなドット絵・線・きらめき
  function scr(p) { const q = wp(p); return [OX + q[0] - q[1], OY + (q[0] + q[1]) / 2 - q[2], q[0] + q[1] + q[2]]; }
  function stamp(p, rows, pal, tol, dx, dy) {
    const s = scr(p);
    marks.push([0, Math.round(s[0] - rows[0].length / 2) + (dx || 0), Math.round(s[1] - rows.length / 2) + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]);
  }
  function line(p, q, c, tol) { marks.push([1, scr(p), scr(q), c, tol === undefined ? 3 : tol]); }
  function star(x, y, r, c) { marks.push([2, Math.round(x), Math.round(y), r, c]); }
  function twinkle(t, from, p, c) {
    const a = (t - from + N) % N;
    if (a < 8) { const s = scr(p); star(s[0], s[1], [1, 2, 3, 3, 2, 2, 1, 1][a], c); }
  }
  function icon(x, y, rows, pal, edge) { marks.push([3, Math.round(x), Math.round(y), rows, pal, edge === undefined ? OUT : edge]); }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }

  function compose() {
    buf.fill(0);
    const near = [-1, 1, -SIZE, SIZE];
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && dep[j] > dep[i] + (oid[j] !== oid[i] ? edg[j] : 9)) { c = ink[i]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE]) buf[i] = OUT;
      }
    }
    for (const s of marks) {
      if (s[0] === 0) {
        const rows = s[4];
        for (let j = 0; j < rows.length; j++) {
          for (let k = 0; k < rows[j].length; k++) {
            const ch = rows[j][k], x = s[1] + k, y = s[2] + j, i = y * SIZE + x;
            if (ch !== "." && col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
          }
        }
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) {
          const x = Math.floor(a[0] + (b[0] - a[0]) * k / n), y = Math.floor(a[1] + (b[1] - a[1]) * k / n), i = y * SIZE + x;
          if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else if (s[0] === 2) {
        put(s[1], s[2], WHITE);
        for (let k = 1; k <= s[3]; k++) {
          const c = k === s[3] ? s[4] : WHITE;
          put(s[1] - k, s[2], c); put(s[1] + k, s[2], c); put(s[1], s[2] - k, c); put(s[1], s[2] + k, c);
        }
      } else {
        const rows = s[3], on = (j, k) => rows[j] !== undefined && rows[j][k] !== undefined && rows[j][k] !== ".";
        for (let j = -1; j <= rows.length; j++) {
          for (let k = -1; k <= rows[0].length; k++) {
            if (on(j, k)) put(s[1] + k, s[2] + j, s[4][rows[j][k]]);
            else if (s[5] && (on(j - 1, k) || on(j + 1, k) || on(j, k - 1) || on(j, k + 1))) put(s[1] + k, s[2] + j, s[5]);
          }
        }
      }
    }
  }

  // 人型の共通部品（向き：+y が正面、+x が本人の左手側）
  const SKIN = ramp("#ffc7a0", 0.4), TAN = ramp("#eda878", 0.44);
  const INK = hx("#251728"), PINK = hx("#ff8088"), LIP = hx("#8c2448");
  const FACE = { k: INK, W: WHITE, m: LIP, p: PINK, t: hx("#ff6f8b") };
  const EYES = { open: ["Wk", "kk", "kk", "kk"], shut: ["..", "..", "kk", ".."], joy: [".k.", "k.k"] };
  // 頭の表面の位置（az：正面から左右へ、el：上下）
  function onHead(c, r, az, el) {
    const e = Math.cos(el);
    return [c[0] + r[0] * Math.sin(az) * e, c[1] + r[1] * Math.cos(az) * e, c[2] + r[2] * Math.sin(el)];
  }
  function faceMarks(c, r, o) {
    for (const s of [-1, 1]) {
      const mode = s > 0 && o.wink ? "joy" : o.eyes || "open";
      stamp(onHead(c, r, s * 0.46, -0.08), EYES[mode], o.eyePal || FACE, 5);
      if (o.blush !== false) stamp(onHead(c, r, s * 0.74, -0.36), ["pp"], FACE, 5);
      if (o.brow) stamp(onHead(c, r, s * 0.46, 0.2), ["kkk"], { k: o.brow }, 5);
    }
    if (o.mouth !== null) stamp(onHead(c, r, 0, -0.5), o.mouth || ["m..m", ".mm."], FACE, 5);
  }
  // 頭：肌の球と、顔の部分だけ透かした一回り大きい髪の球
  function head(c, r, skin, hair, o) {
    ell(c, r, skin);
    for (const s of [-1, 1]) ball([c[0] + s * (r[0] - 0.2), c[1] - 0.5, c[2] - 2.5], 2.3, skin);
    if (!hair) return;
    const top = o.top || (u => 0.34 + 0.14 * Math.abs(Math.sin(u * 7)));
    const side = o.side === undefined ? -0.1 : o.side, back = o.back === undefined ? -0.6 : o.back;
    const shine = o.shine || ramp("#ffffff");
    ell([c[0], c[1] - 0.3, c[2] + 0.7], [r[0] + 1.1, r[1] + 1.2, r[2] + 0.9], hair, (u, v, w) => {
      if (v > 0.22) { if (w < top(u) && (Math.abs(u) < 0.82 || w < side)) return null; }
      else if (w < (v > -0.3 ? side : back)) return null;
      const ring = w - 0.62 - 0.05 * Math.sin(u * 13);
      return o.shine !== null && ring > 0 && ring < 0.09 && u < 0.35 && v > -0.2 ? shine : hair;
    });
  }
  // 脚と靴。f は前後の振り出し、z は持ち上げ
  function leg(s, f, z, pant, shoe, hip) {
    cap([s * 3.8, 0, hip || 13], [s * 4.6, f, 4.6 + z], 3.3, 2.9, pant);
    ell([s * 4.8, f + 1.4, 2.5 + z], [3.3, 4.6, 2.7], shoe);
  }
  function torso(mat, pat, z0, h, r0, r1) {
    grp(() => {
      cone([0, 0, z0], h, r0, r1, mat, pat);
      ell([0, 0, z0 + h - 0.6], [r1 + 0.5, r1 - 0.2, 3.2], mat, pat ? (u, v, w) => pat(u * r1, v * r1, h - 0.6 + w * 3.2, true) : undefined);
    });
  }
  function arm(sh, elb, hand, mat, skin, r) {
    const k = r || 3.1;
    grp(() => { cap(sh, elb, k, k - 0.3, mat); cap(elb, hand, k - 0.3, k - 0.5, mat); }, 2);
    ball(hand, 2.7, skin);
  }

  const GOB = ramp("#6cb83c", 0.52), EAR = ramp("#d08c68"), VEST = ramp("#8a4e2a"), CLOTH = ramp("#c83c38"), BONE = ramp("#f0e6cc", 0.4);
  const WOOD = ramp("#b47a3c"), STEEL = ramp("#a4b0cc", 0.55), RUST = ramp("#b89a8c", 0.52), HAIR = ramp("#382c48", 0.55), BRASS = ramp("#f4bc30");
  const HR = [11.6, 10.4, 10.6];
  function scene(t) {
    OX = 38;
    const s = wv(t, 12);
    const L = Math.max(0, Math.round(2.8 * s)), R = Math.max(0, Math.round(-2.8 * s));
    const b = Math.abs(s) > 0.7 ? -1 : 0;
    const swing = pulse(t % 24, 4, 11, 13, 17);
    at([0, 0, 0], rot(0.34), () => {
      for (const [side, z] of [[-1, R], [1, L]]) {
        cap([side * 3.8, 0, 12], [side * 6, 0.6, 4 + z], 3, 2.6, GOB);
        cap([side * 5.6, 0.5, 6.4 + z], [side * 6, 0.6, 5 + z], 3.2, 3.2, VEST);
        ell([side * 6.2, 2.4, 2.4 + z], [3.4, 5, 2.5], GOB);
        for (const k of [-1.6, 1.6]) stamp([side * 6.2 + k, 7, 2.6 + z], ["w"], { w: BONE[3] }, 3);
      }
      at([0, 0, b], null, () => {
        cone([0, 0, 8.5], 6, 9.8, 7.8, CLOTH, (x, y, z) => (z < 2.4 && Math.sin(Math.atan2(y, x) * 8) > 0.1 ? null : CLOTH));
        torso(VEST, (x, y, z) => {
          if (z < 2.2) return ramp("#5c3220");
          return y > 0 && Math.abs(x) < 1.4 + z * 0.22 ? GOB : VEST;
        }, 12.6, 11.4, 8, 6.8);
        stamp([0.4, 8.6, 14], ["yy", "yy"], { y: BONE[2] }, 4);
        // 丸盾（右手）
        const sz = Math.round(wv(t, 12));
        grp(() => { cap([-7.6, 0, 21], [-13, 3, 17], 3, 2.6, GOB); cap([-13, 3, 17], [-12, 8, 15.5], 2.6, 2.4, GOB); }, 2);
        at([-11, 9.6, 15 + sz], mul(rot(-0.25), tiltF(-Math.PI / 2)), () => {
          cone([0, 0, 0], 2.6, 10, 10, STEEL, (x, y, z, top) => {
            const r = Math.hypot(x, y);
            if (!top || r > 7.8) return STEEL;
            if (r < 2.8) return STEEL;
            return Math.abs(((x + 40) % 5) - 2.5) > 2 ? ramp("#6c4420") : WOOD;
          });
          ball([0, 0, 2.4], 2.4, STEEL);
          for (const [x, y] of [[0, -8.8], [0, 8.8], [-8.8, 0], [8.8, 0]]) stamp([x, y, 3], ["y"], { y: BRASS[3] }, 4);
        });
        // 短剣（左手）
        const H = [14 + swing * 1.5, 3 + swing * 4, 16 + swing * 5];
        grp(() => { cap([7.6, 0, 21], [13, 0.5, 16], 3, 2.6, GOB); cap([13, 0.5, 16], H, 2.6, 2.3, GOB); }, 2);
        at(H, mul(tiltS(0.35 + swing * 0.75), tiltF(-swing * 0.7)), () => {
          const w = 2.4;
          quad([-w, w, 3], [0, 0, 3], [0, 0, 13], [-w * 1.25, w * 1.25, 13], ramp("#d8d0d4", 0.5));
          quad([0, 0, 3], [w, -w, 3], [w * 0.7, -w * 0.7, 13], [0, 0, 13], RUST);
          tri([-w * 1.25, w * 1.25, 13], [w * 0.7, -w * 0.7, 13], [0, 0, 19], RUST);
          stamp([0.6, 0.6, 9], ["r", "r"], { r: hx("#a84a18") }, 4);
          stamp([-0.4, 0.4, 14], ["r"], { r: hx("#8a3010") }, 4);
          cap([-3.6, 3.6, 2.4], [3.6, -3.6, 2.4], 1.2, 1.2, VEST);
          cap([0, 0, 1], [0, 0, -3.6], 1.2, 1.2, VEST);
          ball([0, 0, -4.4], 1.6, BRASS);
          if (swing > 0.5) { const p = scr([2, -2, 14]); marks.push([1, [p[0], p[1] - 3, 999], [p[0] + 4, p[1] + 3, 999], STEEL[4], 99]); marks.push([1, [p[0] + 2, p[1] - 6, 999], [p[0] + 5, p[1] - 1, 999], STEEL[3], 99]); }
        });
        ball(H, 2.9, GOB);
        at([0, 1, 33.4], rot(0.14), () => {
          const fl = wv(t, 24) * 1.2;
          // 大きな尖り耳
          for (const k of [-1, 1]) {
            path([[k * 9.6, -1, 0], [k * 15.4, -2, 3 + fl * 0.5], [k * 20, -3, 8.6 + fl]], 4.2, 0.5, GOB);
            path([[k * 12, 1.4, 0.8], [k * 16.6, 0.4, 3.4 + fl * 0.5]], 1.6, 0.6, EAR);
          }
          ell([0, 0, 0], HR, GOB);
          stamp([16.6, -1.5, 0.6 + fl * 0.4], ["y", "y"], { y: BRASS[3] }, 4);
          const blink = t === 40 || t === 41;
          const eye = { k: INK, y: hx("#ffe040"), W: WHITE, o: hx("#f09c10") };
          for (const k of [-1, 1]) {
            stamp(onHead([0, 0, 0], HR, k * 0.47, 0), blink ? [".....", "kkkkk", "....."] : [".yyy.", "yWkyy", ".okoo"], eye, 5);
            line(onHead([0, 0, 0], HR, k * 0.78, 0.36), onHead([0, 0, 0], HR, k * 0.2, 0.14), GOB[0], 5);
          }
          ball(onHead([0, 0, 0], HR, 0, -0.2), 2.2, GOB);
          stamp(onHead([0, 0, 0], HR, 0, -0.55), ["k.......k", "kkkkkkkkk", ".kWmmmWk.", "..kWtWk..", "...kkk..."], FACE, 6);
          for (const [a, e] of [[[-1, 1, 9.6], [-4, 2, 16]], [[1, 0, 9.8], [2, 0, 18]], [[3, -1, 9], [7, -2, 15]]]) cap(a, e, 2.2, 0.4, HAIR);
        });
      });
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    M = I3; T = [0, 0, 0]; nid = 0; gid = 0; gap = 4; marks = [];
    scene(t);
    compose();
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_goblin_warrior_iso;
},
function(){
const mon_bat_purple_iso = (() => {
  // 紫コウモリ　アイソメ立体・12fps・48コマ
  // 2:1アイソメ投影：sx = OX + x - y、sy = OY + (x + y) / 2 - z。奥行きは x + y + z（大きいほど手前）。
  // 画素ごとに視線(1,1,1)を立体へ当て、面の向きから5段階の明暗を選ぶ。
  const SIZE = 80, N = 48, LEN = SIZE * SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), ink = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), edg = new Float32Array(LEN), oid = new Int16Array(LEN);
  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  let OX = 40, OY = 65, M = I3, T = [0, 0, 0], nid = 0, gid = 0, cur = 0, gap = 4, marks = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function blend(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から暗→明の5色を作る（影は紫寄り、光は暖色寄り）
  const RAMPS = {};
  function ramp(h, dk) {
    const key = h + dk;
    if (RAMPS[key]) return RAMPS[key];
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [52, 18, 62], L = [255, 249, 226];
    return (RAMPS[key] = [blend(b, D, d * 1.25), blend(b, D, d * 0.55), b, blend(b, L, 0.22), blend(b, L, 0.55)].map(pack));
  }
  function flat(h) { return RAMPS[h] || (RAMPS[h] = [0, 0, 0, 0, 0].fill(hx(h))); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  const wv = (t, per, ph) => Math.sin(t / per * Math.PI * 2 + (ph || 0));
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));

  // 座標系（world = M * local + T）
  function rot(a) { const c = Math.cos(a), s = Math.sin(a); return [c, s, 0, -s, c, 0, 0, 0, 1]; } // 向き：+yが+x側へ回る
  function tiltF(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function tiltS(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function wp(p) {
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + T[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + T[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + T[2]];
  }
  function at(p, R, fn) {
    const a = M, b = T;
    T = wp(p);
    if (R) M = mul(M, R);
    fn();
    M = a; T = b;
  }
  // まとめて一つの部品にする（中に境界線を引かない）。g は手前に線を引く奥行き差
  function grp(fn, g) {
    const a = gid, b = gap;
    gid = a || ++nid;
    if (g !== undefined) gap = g;
    fn();
    gid = a; gap = b;
  }
  function begin() { cur = gid || ++nid; }
  function plot(i, d, r, n) { dep[i] = d; col[i] = r[n]; ink[i] = r[0]; oid[i] = cur; edg[i] = gap; }
  function tone(x, y, z) {
    const l = (-0.25 * x + 0.55 * y + 0.8 * z) / 1.0025;
    return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.22 ? 1 : 0;
  }
  function bounds(cx, cy, cz, w, h) {
    const bx = OX + cx - cy, by = OY + (cx + cy) / 2 - cz;
    return [Math.max(2, Math.floor(bx - w - 1)), Math.min(SIZE - 3, Math.ceil(bx + w + 1)), Math.max(2, Math.floor(by - h - 1)), Math.min(SIZE - 3, Math.ceil(by + h + 1))];
  }
  function sphere(C, r, mat) {
    const far = C[0] + C[1] + C[2] + r * 1.7321;
    const [xa, xb, ya, yb] = bounds(C[0], C[1], C[2], r * 1.42, r * 1.23);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * SIZE + x, u0 = x + 0.5 - OX, v0 = y + 0.5 - OY, X = v0 + u0 / 2, Y = v0 - u0 / 2;
      if (dep[i] >= far) continue;
      const ax = X - C[0], ay = Y - C[1], az = -C[2], b = ax + ay + az;
      const D = b * b - 3 * (ax * ax + ay * ay + az * az - r * r);
      if (D < 0) continue;
      const s = (-b + Math.sqrt(D)) / 3, d = X + Y + 3 * s;
      if (d > dep[i]) plot(i, d, mat, tone((ax + s) / r, (ay + s) / r, (az + s) / r));
    }
  }
  function ball(p, r, mat) { begin(); sphere(wp(p), r, mat); }
  // 先細りのある丸棒（手足・ひも）
  function cap(a, b, r0, r1, mat) {
    begin();
    const A = wp(a), B = wp(b), L = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]);
    const n = Math.max(1, Math.ceil(L / Math.max(0.7, Math.min(r0, r1) * 0.55)));
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      sphere([A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k], r0 + (r1 - r0) * k, mat);
    }
  }
  function path(pts, r0, r1, mat) {
    const n = pts.length - 1;
    grp(() => { for (let i = 0; i < n; i++) cap(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat); });
  }
  // 楕円体。pat には単位球上の局所座標が渡る（null を返すと透明）
  function ell(c, r, mat, pat) {
    begin();
    const C = wp(c), m = M, rx = r[0], ry = r[1], rz = r[2];
    const ex = (m[0] + m[3] + m[6]) / rx, ey = (m[1] + m[4] + m[7]) / ry, ez = (m[2] + m[5] + m[8]) / rz;
    const A = ex * ex + ey * ey + ez * ez, far = C[0] + C[1] + C[2] + Math.max(rx, ry, rz) * 1.7321;
    const [xa, xb, ya, yb] = bounds(C[0], C[1], C[2], Math.hypot((m[0] - m[3]) * rx, (m[1] - m[4]) * ry, (m[2] - m[5]) * rz), Math.hypot(((m[0] + m[3]) / 2 - m[6]) * rx, ((m[1] + m[4]) / 2 - m[7]) * ry, ((m[2] + m[5]) / 2 - m[8]) * rz));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * SIZE + x, u0 = x + 0.5 - OX, v0 = y + 0.5 - OY, X = v0 + u0 / 2, Y = v0 - u0 / 2;
      if (dep[i] >= far) continue;
      const ax = X - C[0], ay = Y - C[1], az = -C[2];
      const ox = (m[0] * ax + m[3] * ay + m[6] * az) / rx, oy = (m[1] * ax + m[4] * ay + m[7] * az) / ry, oz = (m[2] * ax + m[5] * ay + m[8] * az) / rz;
      const b = ox * ex + oy * ey + oz * ez, D = b * b - A * (ox * ox + oy * oy + oz * oz - 1);
      if (D < 0) continue;
      const s = (-b + Math.sqrt(D)) / A, d = X + Y + 3 * s;
      if (d <= dep[i]) continue;
      const u = ox + s * ex, v = oy + s * ey, w = oz + s * ez;
      const q = pat ? pat(u, v, w) : mat;
      if (!q) continue;
      const nx = u / rx, ny = v / ry, nz = w / rz, l = Math.hypot(nx, ny, nz);
      plot(i, d, q, tone((m[0] * nx + m[1] * ny + m[2] * nz) / l, (m[3] * nx + m[4] * ny + m[5] * nz) / l, (m[6] * nx + m[7] * ny + m[8] * nz) / l));
    }
  }
  // 面の集まりで作る凸立体（箱・岩）。planes は [nx,ny,nz,距離]
  function solid(c, planes, half, mat, pat) {
    begin();
    const C = wp(c), m = M;
    const dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8];
    const rad = Math.hypot(half[0], half[1], half[2]), far = C[0] + C[1] + C[2] + rad * 1.7321;
    let hw = 0, hh = 0;
    for (let k = 0; k < 3; k++) {
      hw += Math.abs(m[k] - m[3 + k]) * half[k];
      hh += Math.abs((m[k] + m[3 + k]) / 2 - m[6 + k]) * half[k];
    }
    // 視線と面の向きは画素によらないので先に割り算しておく（front＝こちら向き）
    const front = [], back = [];
    for (const p of planes) {
      const den = p[0] * dx + p[1] * dy + p[2] * dz;
      if (den > 1e-9) front.push(p, 1 / den);
      else back.push(p, den < -1e-9 ? 1 / den : 0);
    }
    const [xa, xb, ya, yb] = bounds(C[0], C[1], C[2], hw, hh);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * SIZE + x, u0 = x + 0.5 - OX, v0 = y + 0.5 - OY, X = v0 + u0 / 2, Y = v0 - u0 / 2;
      if (dep[i] >= far) continue;
      const ax = X - C[0], ay = Y - C[1], az = -C[2];
      const ox = m[0] * ax + m[3] * ay + m[6] * az, oy = m[1] * ax + m[4] * ay + m[7] * az, oz = m[2] * ax + m[5] * ay + m[8] * az;
      let hi = 1e9, f = null;
      for (let k = 0; k < front.length; k += 2) {
        const p = front[k], v = (p[3] - p[0] * ox - p[1] * oy - p[2] * oz) * front[k + 1];
        if (v < hi) { hi = v; f = p; }
      }
      let miss = false;
      for (let k = 0; k < back.length && !miss; k += 2) {
        const p = back[k], num = p[3] - p[0] * ox - p[1] * oy - p[2] * oz;
        miss = back[k + 1] ? num * back[k + 1] > hi : num < 0;
      }
      if (miss) continue;
      const d = X + Y + 3 * hi;
      if (!f || d <= dep[i]) continue;
      const q = pat ? pat(ox + hi * dx, oy + hi * dy, oz + hi * dz, f) : mat;
      if (!q) continue;
      plot(i, d, q, tone(m[0] * f[0] + m[1] * f[1] + m[2] * f[2], m[3] * f[0] + m[4] * f[1] + m[5] * f[2], m[6] * f[0] + m[7] * f[1] + m[8] * f[2]));
    }
  }
  function box(c, h, mat, pat) {
    const P = [[1, 0, 0, h[0]], [-1, 0, 0, h[0]], [0, 1, 0, h[1]], [0, -1, 0, h[1]], [0, 0, 1, h[2]], [0, 0, -1, h[2]]];
    solid(c, P, h, mat, pat);
  }
  // 縦の円すい台。c は底面の中心
  function cone(c, h, r0, r1, mat, pat) {
    begin();
    const C = wp(c), mid = wp([c[0], c[1], c[2] + h / 2]), m = M, k = (r1 - r0) / h;
    const dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8];
    const rad = Math.hypot(Math.max(r0, r1), h / 2), far = mid[0] + mid[1] + mid[2] + rad * 1.7321;
    const R = Math.max(r0, r1);
    const hw = R * Math.hypot(m[0] - m[3], m[1] - m[4]) + Math.abs(m[2] - m[5]) * h / 2;
    const hh = R * Math.hypot((m[0] + m[3]) / 2 - m[6], (m[1] + m[4]) / 2 - m[7]) + Math.abs((m[2] + m[5]) / 2 - m[8]) * h / 2;
    const [xa, xb, ya, yb] = bounds(mid[0], mid[1], mid[2], hw, hh);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * SIZE + x, u0 = x + 0.5 - OX, v0 = y + 0.5 - OY, X = v0 + u0 / 2, Y = v0 - u0 / 2;
      if (dep[i] >= far) continue;
      const ax = X - C[0], ay = Y - C[1], az = -C[2];
      const ox = m[0] * ax + m[3] * ay + m[6] * az, oy = m[1] * ax + m[4] * ay + m[7] * az, oz = m[2] * ax + m[5] * ay + m[8] * az;
      const w0 = r0 + k * oz, A = dx * dx + dy * dy - k * k * dz * dz, B = ox * dx + oy * dy - k * dz * w0, D = B * B - A * (ox * ox + oy * oy - w0 * w0);
      if (D < 0 || A < 1e-6) continue;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -oz / dz, zb = (h - oz) / dz;
      if (za > zb) { const q = za; za = zb; zb = q; }
      const lo = sa > za ? sa : za, top = sb >= zb, s = top ? zb : sb;
      if (s < lo) continue;
      const d = X + Y + 3 * s;
      if (d <= dep[i]) continue;
      const px = ox + s * dx, py = oy + s * dy, pz = oz + s * dz;
      const q = pat ? pat(px, py, pz, top) : mat;
      if (!q) continue;
      let nx = 0, ny = 0, nz = dz > 0 ? 1 : -1;
      if (!top) {
        const r = r0 + k * pz, l = Math.hypot(px, py, k * r) || 1;
        nx = px / l; ny = py / l; nz = -k * r / l;
      }
      plot(i, d, q, tone(m[0] * nx + m[1] * ny + m[2] * nz, m[3] * nx + m[4] * ny + m[5] * nz, m[6] * nx + m[7] * ny + m[8] * nz));
    }
  }
  // 薄い三角の面（布・羽・刃）
  function tri(p0, p1, p2, mat, pat, uv) {
    begin();
    const a = wp(p0), b = wp(p1), c = wp(p2);
    const ax = OX + a[0] - a[1], ay = OY + (a[0] + a[1]) / 2 - a[2], bx = OX + b[0] - b[1], by = OY + (b[0] + b[1]) / 2 - b[2];
    const cx = OX + c[0] - c[1], cy = OY + (c[0] + c[1]) / 2 - c[2];
    const area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
    if (Math.abs(area) < 0.05) return;
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = (Math.hypot(nx, ny, nz) || 1) * (nx + ny + nz < 0 ? -1 : 1);
    const n = tone(nx / l, ny / l, nz / l);
    const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2], dc = c[0] + c[1] + c[2];
    for (let y = Math.max(2, Math.floor(Math.min(ay, by, cy))); y <= Math.min(SIZE - 3, Math.ceil(Math.max(ay, by, cy))); y++) {
      for (let x = Math.max(2, Math.floor(Math.min(ax, bx, cx))); x <= Math.min(SIZE - 3, Math.ceil(Math.max(ax, bx, cx))); x++) {
        const px = x + 0.5, py = y + 0.5;
        const i0 = ((bx - px) * (cy - py) - (cx - px) * (by - py)) / area, i1 = ((cx - px) * (ay - py) - (ax - px) * (cy - py)) / area, i2 = 1 - i0 - i1;
        if (i0 < -0.02 || i1 < -0.02 || i2 < -0.02) continue;
        const i = y * SIZE + x, d = i0 * da + i1 * db + i2 * dc;
        if (d <= dep[i]) continue;
        const q = pat ? pat(i0 * uv[0][0] + i1 * uv[1][0] + i2 * uv[2][0], i0 * uv[0][1] + i1 * uv[1][1] + i2 * uv[2][1]) : mat;
        if (q) plot(i, d, q, n);
      }
    }
  }
  function quad(a, b, c, d, mat, pat) {
    grp(() => {
      tri(a, b, c, mat, pat, [[0, 0], [1, 0], [1, 1]]);
      tri(a, c, d, mat, pat, [[0, 0], [1, 1], [0, 1]]);
    });
  }

  // ここから表面の小さなドット絵・線・きらめき
  function scr(p) { const q = wp(p); return [OX + q[0] - q[1], OY + (q[0] + q[1]) / 2 - q[2], q[0] + q[1] + q[2]]; }
  function stamp(p, rows, pal, tol, dx, dy) {
    const s = scr(p);
    marks.push([0, Math.round(s[0] - rows[0].length / 2) + (dx || 0), Math.round(s[1] - rows.length / 2) + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]);
  }
  function line(p, q, c, tol) { marks.push([1, scr(p), scr(q), c, tol === undefined ? 3 : tol]); }
  function star(x, y, r, c) { marks.push([2, Math.round(x), Math.round(y), r, c]); }
  function twinkle(t, from, p, c) {
    const a = (t - from + N) % N;
    if (a < 8) { const s = scr(p); star(s[0], s[1], [1, 2, 3, 3, 2, 2, 1, 1][a], c); }
  }
  function icon(x, y, rows, pal, edge) { marks.push([3, Math.round(x), Math.round(y), rows, pal, edge === undefined ? OUT : edge]); }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }

  function compose() {
    buf.fill(0);
    const near = [-1, 1, -SIZE, SIZE];
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && dep[j] > dep[i] + (oid[j] !== oid[i] ? edg[j] : 9)) { c = ink[i]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE]) buf[i] = OUT;
      }
    }
    for (const s of marks) {
      if (s[0] === 0) {
        const rows = s[4];
        for (let j = 0; j < rows.length; j++) {
          for (let k = 0; k < rows[j].length; k++) {
            const ch = rows[j][k], x = s[1] + k, y = s[2] + j, i = y * SIZE + x;
            if (ch !== "." && col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
          }
        }
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) {
          const x = Math.floor(a[0] + (b[0] - a[0]) * k / n), y = Math.floor(a[1] + (b[1] - a[1]) * k / n), i = y * SIZE + x;
          if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else if (s[0] === 2) {
        put(s[1], s[2], WHITE);
        for (let k = 1; k <= s[3]; k++) {
          const c = k === s[3] ? s[4] : WHITE;
          put(s[1] - k, s[2], c); put(s[1] + k, s[2], c); put(s[1], s[2] - k, c); put(s[1], s[2] + k, c);
        }
      } else {
        const rows = s[3], on = (j, k) => rows[j] !== undefined && rows[j][k] !== undefined && rows[j][k] !== ".";
        for (let j = -1; j <= rows.length; j++) {
          for (let k = -1; k <= rows[0].length; k++) {
            if (on(j, k)) put(s[1] + k, s[2] + j, s[4][rows[j][k]]);
            else if (s[5] && (on(j - 1, k) || on(j + 1, k) || on(j, k - 1) || on(j, k + 1))) put(s[1] + k, s[2] + j, s[5]);
          }
        }
      }
    }
  }

  const FUR = ramp("#8c48d0", 0.52), BELLY = ramp("#c090f0", 0.4), SKIN = ramp("#5c2ca0", 0.52), BONE = ramp("#a870e8", 0.48);
  const PINK = ramp("#f472a4", 0.45), FANG = ramp("#fff8f0", 0.3), INK = hx("#251728");
  const FACE = { k: INK, y: hx("#ffd820"), Y: hx("#fff478"), o: hx("#f09808"), W: WHITE, m: hx("#6a1438"), t: hx("#ff6f8b"), p: hx("#ff7aa8") };
  function scene(t) {
    OY = 62; OX = 40;
    const f = wv(t, 12), z = 23 - Math.round(f * 3);
    at([0, 0, z], rot(0.66), () => {
      // 翼（外側ほど大きく振れる）
      for (const d of [-1, 1]) {
        const P = (x, y, h, k) => [d * x * (x > 9 ? 0.86 : 1), y, h + f * k];
        const root = P(9, -2, 5, 0), elbow = P(17, -4, 15, 4), tip = P(28, -4, 11, 11);
        const p1 = P(23.5, -4, 3, 8), p2 = P(20, -3.5, 5, 6), p3 = P(17, -3, -5, 4), p4 = P(13.6, -2.6, -1.6, 2.4), p5 = P(8, -2, -8, 0);
        grp(() => {
          const ring = [root, p5, p4, p3, p2, p1, tip];
          for (let i = 0; i < ring.length - 1; i++) tri(elbow, ring[i], ring[i + 1], SKIN);
        });
        grp(() => {
          cap(root, elbow, 1.8, 1.5, BONE);
          cap(elbow, tip, 1.5, 0.6, BONE);
          cap(elbow, p3, 0.8, 0.5, BONE);
          cap(elbow, p1, 0.8, 0.5, BONE);
        }, 1);
        cap(elbow, P(17.4, -4, 19, 4), 1.1, 0.5, FANG);
      }
      for (const s of [-1, 1]) {
        // 耳
        path([[s * 6, -1, 8], [s * 10.4, -2, 16], [s * 12.6, -3, 22]], 5, 0.5, FUR);
        path([[s * 6.6, 1.8, 9], [s * 10, 0.6, 15.6]], 2.2, 0.6, PINK);
        ball([s * 5, 2, -12.4], 2.6, SKIN);
        for (const k of [-1.4, 1.4]) stamp([s * 5 + k, 5, -13.6], ["w", "w"], { w: FANG[3] }, 3);
      }
      const R = [12.6, 12, 12];
      ell([0, 0, 0], R, FUR, (u, v, w) => (v > 0.35 && w < -0.5 - 0.06 * Math.abs(Math.sin(u * 14)) ? BELLY : FUR));
      for (const s of [-1, 1]) cap([s * 11, 2, -2], [s * 16, 1, -5], 2.6, 0.4, FUR);
      path([[0, -1, 11], [1, 1, 14.4], [3.6, 2, 14.6]], 1.6, 0.4, FUR);
      const on = (az, el) => [R[0] * Math.sin(az) * Math.cos(el), R[1] * Math.cos(az) * Math.cos(el), R[2] * Math.sin(el)];
      const blink = t === 30 || t === 31;
      for (const s of [-1, 1]) {
        stamp(on(s * 0.46, 0.08), blink ? [".......", ".......", ".......", "kkkkkkk", "......."] : [".kkkkk.", "kYWYkyk", "kYWkkyk", "kyykkok", ".koooko"], FACE, 6);
        line(on(s * 0.86, 0.5), on(s * 0.2, 0.28), INK, 6);
        stamp(on(s * 0.84, -0.2), ["pp"], FACE, 6);
      }
      stamp(on(0, -0.34), ["kkkkkkkkk", "kWmmmmmWk", ".kmtttmk.", "..kkkkk.."], FACE, 6);
      stamp(on(0, -0.56), ["W...W"], FACE, 7, 0, -2);
    });
    const tw = (from, x, y) => { const k = (t - from + N) % N; if (k < 8) star(x, y, [1, 2, 3, 3, 2, 2, 1, 1][k], hx("#c090ff")); };
    tw(6, 12, 60); tw(28, 68, 62); tw(40, 40, 8);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    M = I3; T = [0, 0, 0]; nid = 0; gid = 0; gap = 4; marks = [];
    scene(t);
    compose();
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_bat_purple_iso;
},
function(){
const mon_ghost_cute_iso = (() => {
  // 白いおばけ　アイソメ立体・12fps・48コマ
  // 2:1アイソメ投影：sx = OX + x - y、sy = OY + (x + y) / 2 - z。奥行きは x + y + z（大きいほど手前）。
  // 画素ごとに視線(1,1,1)を立体へ当て、面の向きから5段階の明暗を選ぶ。
  const SIZE = 80, N = 48, LEN = SIZE * SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), ink = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), edg = new Float32Array(LEN), oid = new Int16Array(LEN);
  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  let OX = 40, OY = 65, M = I3, T = [0, 0, 0], nid = 0, gid = 0, cur = 0, gap = 4, marks = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function blend(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から暗→明の5色を作る（影は紫寄り、光は暖色寄り）
  const RAMPS = {};
  function ramp(h, dk) {
    const key = h + dk;
    if (RAMPS[key]) return RAMPS[key];
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [52, 18, 62], L = [255, 249, 226];
    return (RAMPS[key] = [blend(b, D, d * 1.25), blend(b, D, d * 0.55), b, blend(b, L, 0.22), blend(b, L, 0.55)].map(pack));
  }
  function flat(h) { return RAMPS[h] || (RAMPS[h] = [0, 0, 0, 0, 0].fill(hx(h))); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  const wv = (t, per, ph) => Math.sin(t / per * Math.PI * 2 + (ph || 0));
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));

  // 座標系（world = M * local + T）
  function rot(a) { const c = Math.cos(a), s = Math.sin(a); return [c, s, 0, -s, c, 0, 0, 0, 1]; } // 向き：+yが+x側へ回る
  function tiltF(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function tiltS(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function wp(p) {
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + T[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + T[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + T[2]];
  }
  function at(p, R, fn) {
    const a = M, b = T;
    T = wp(p);
    if (R) M = mul(M, R);
    fn();
    M = a; T = b;
  }
  // まとめて一つの部品にする（中に境界線を引かない）。g は手前に線を引く奥行き差
  function grp(fn, g) {
    const a = gid, b = gap;
    gid = a || ++nid;
    if (g !== undefined) gap = g;
    fn();
    gid = a; gap = b;
  }
  function begin() { cur = gid || ++nid; }
  function plot(i, d, r, n) { dep[i] = d; col[i] = r[n]; ink[i] = r[0]; oid[i] = cur; edg[i] = gap; }
  function tone(x, y, z) {
    const l = (-0.25 * x + 0.55 * y + 0.8 * z) / 1.0025;
    return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.22 ? 1 : 0;
  }
  function bounds(cx, cy, cz, w, h) {
    const bx = OX + cx - cy, by = OY + (cx + cy) / 2 - cz;
    return [Math.max(2, Math.floor(bx - w - 1)), Math.min(SIZE - 3, Math.ceil(bx + w + 1)), Math.max(2, Math.floor(by - h - 1)), Math.min(SIZE - 3, Math.ceil(by + h + 1))];
  }
  function sphere(C, r, mat) {
    const far = C[0] + C[1] + C[2] + r * 1.7321;
    const [xa, xb, ya, yb] = bounds(C[0], C[1], C[2], r * 1.42, r * 1.23);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * SIZE + x, u0 = x + 0.5 - OX, v0 = y + 0.5 - OY, X = v0 + u0 / 2, Y = v0 - u0 / 2;
      if (dep[i] >= far) continue;
      const ax = X - C[0], ay = Y - C[1], az = -C[2], b = ax + ay + az;
      const D = b * b - 3 * (ax * ax + ay * ay + az * az - r * r);
      if (D < 0) continue;
      const s = (-b + Math.sqrt(D)) / 3, d = X + Y + 3 * s;
      if (d > dep[i]) plot(i, d, mat, tone((ax + s) / r, (ay + s) / r, (az + s) / r));
    }
  }
  function ball(p, r, mat) { begin(); sphere(wp(p), r, mat); }
  // 先細りのある丸棒（手足・ひも）
  function cap(a, b, r0, r1, mat) {
    begin();
    const A = wp(a), B = wp(b), L = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]);
    const n = Math.max(1, Math.ceil(L / Math.max(0.7, Math.min(r0, r1) * 0.55)));
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      sphere([A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k], r0 + (r1 - r0) * k, mat);
    }
  }
  function path(pts, r0, r1, mat) {
    const n = pts.length - 1;
    grp(() => { for (let i = 0; i < n; i++) cap(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat); });
  }
  // 楕円体。pat には単位球上の局所座標が渡る（null を返すと透明）
  function ell(c, r, mat, pat) {
    begin();
    const C = wp(c), m = M, rx = r[0], ry = r[1], rz = r[2];
    const ex = (m[0] + m[3] + m[6]) / rx, ey = (m[1] + m[4] + m[7]) / ry, ez = (m[2] + m[5] + m[8]) / rz;
    const A = ex * ex + ey * ey + ez * ez, far = C[0] + C[1] + C[2] + Math.max(rx, ry, rz) * 1.7321;
    const [xa, xb, ya, yb] = bounds(C[0], C[1], C[2], Math.hypot((m[0] - m[3]) * rx, (m[1] - m[4]) * ry, (m[2] - m[5]) * rz), Math.hypot(((m[0] + m[3]) / 2 - m[6]) * rx, ((m[1] + m[4]) / 2 - m[7]) * ry, ((m[2] + m[5]) / 2 - m[8]) * rz));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * SIZE + x, u0 = x + 0.5 - OX, v0 = y + 0.5 - OY, X = v0 + u0 / 2, Y = v0 - u0 / 2;
      if (dep[i] >= far) continue;
      const ax = X - C[0], ay = Y - C[1], az = -C[2];
      const ox = (m[0] * ax + m[3] * ay + m[6] * az) / rx, oy = (m[1] * ax + m[4] * ay + m[7] * az) / ry, oz = (m[2] * ax + m[5] * ay + m[8] * az) / rz;
      const b = ox * ex + oy * ey + oz * ez, D = b * b - A * (ox * ox + oy * oy + oz * oz - 1);
      if (D < 0) continue;
      const s = (-b + Math.sqrt(D)) / A, d = X + Y + 3 * s;
      if (d <= dep[i]) continue;
      const u = ox + s * ex, v = oy + s * ey, w = oz + s * ez;
      const q = pat ? pat(u, v, w) : mat;
      if (!q) continue;
      const nx = u / rx, ny = v / ry, nz = w / rz, l = Math.hypot(nx, ny, nz);
      plot(i, d, q, tone((m[0] * nx + m[1] * ny + m[2] * nz) / l, (m[3] * nx + m[4] * ny + m[5] * nz) / l, (m[6] * nx + m[7] * ny + m[8] * nz) / l));
    }
  }
  // 面の集まりで作る凸立体（箱・岩）。planes は [nx,ny,nz,距離]
  function solid(c, planes, half, mat, pat) {
    begin();
    const C = wp(c), m = M;
    const dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8];
    const rad = Math.hypot(half[0], half[1], half[2]), far = C[0] + C[1] + C[2] + rad * 1.7321;
    let hw = 0, hh = 0;
    for (let k = 0; k < 3; k++) {
      hw += Math.abs(m[k] - m[3 + k]) * half[k];
      hh += Math.abs((m[k] + m[3 + k]) / 2 - m[6 + k]) * half[k];
    }
    // 視線と面の向きは画素によらないので先に割り算しておく（front＝こちら向き）
    const front = [], back = [];
    for (const p of planes) {
      const den = p[0] * dx + p[1] * dy + p[2] * dz;
      if (den > 1e-9) front.push(p, 1 / den);
      else back.push(p, den < -1e-9 ? 1 / den : 0);
    }
    const [xa, xb, ya, yb] = bounds(C[0], C[1], C[2], hw, hh);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * SIZE + x, u0 = x + 0.5 - OX, v0 = y + 0.5 - OY, X = v0 + u0 / 2, Y = v0 - u0 / 2;
      if (dep[i] >= far) continue;
      const ax = X - C[0], ay = Y - C[1], az = -C[2];
      const ox = m[0] * ax + m[3] * ay + m[6] * az, oy = m[1] * ax + m[4] * ay + m[7] * az, oz = m[2] * ax + m[5] * ay + m[8] * az;
      let hi = 1e9, f = null;
      for (let k = 0; k < front.length; k += 2) {
        const p = front[k], v = (p[3] - p[0] * ox - p[1] * oy - p[2] * oz) * front[k + 1];
        if (v < hi) { hi = v; f = p; }
      }
      let miss = false;
      for (let k = 0; k < back.length && !miss; k += 2) {
        const p = back[k], num = p[3] - p[0] * ox - p[1] * oy - p[2] * oz;
        miss = back[k + 1] ? num * back[k + 1] > hi : num < 0;
      }
      if (miss) continue;
      const d = X + Y + 3 * hi;
      if (!f || d <= dep[i]) continue;
      const q = pat ? pat(ox + hi * dx, oy + hi * dy, oz + hi * dz, f) : mat;
      if (!q) continue;
      plot(i, d, q, tone(m[0] * f[0] + m[1] * f[1] + m[2] * f[2], m[3] * f[0] + m[4] * f[1] + m[5] * f[2], m[6] * f[0] + m[7] * f[1] + m[8] * f[2]));
    }
  }
  function box(c, h, mat, pat) {
    const P = [[1, 0, 0, h[0]], [-1, 0, 0, h[0]], [0, 1, 0, h[1]], [0, -1, 0, h[1]], [0, 0, 1, h[2]], [0, 0, -1, h[2]]];
    solid(c, P, h, mat, pat);
  }
  // 縦の円すい台。c は底面の中心
  function cone(c, h, r0, r1, mat, pat) {
    begin();
    const C = wp(c), mid = wp([c[0], c[1], c[2] + h / 2]), m = M, k = (r1 - r0) / h;
    const dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8];
    const rad = Math.hypot(Math.max(r0, r1), h / 2), far = mid[0] + mid[1] + mid[2] + rad * 1.7321;
    const R = Math.max(r0, r1);
    const hw = R * Math.hypot(m[0] - m[3], m[1] - m[4]) + Math.abs(m[2] - m[5]) * h / 2;
    const hh = R * Math.hypot((m[0] + m[3]) / 2 - m[6], (m[1] + m[4]) / 2 - m[7]) + Math.abs((m[2] + m[5]) / 2 - m[8]) * h / 2;
    const [xa, xb, ya, yb] = bounds(mid[0], mid[1], mid[2], hw, hh);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * SIZE + x, u0 = x + 0.5 - OX, v0 = y + 0.5 - OY, X = v0 + u0 / 2, Y = v0 - u0 / 2;
      if (dep[i] >= far) continue;
      const ax = X - C[0], ay = Y - C[1], az = -C[2];
      const ox = m[0] * ax + m[3] * ay + m[6] * az, oy = m[1] * ax + m[4] * ay + m[7] * az, oz = m[2] * ax + m[5] * ay + m[8] * az;
      const w0 = r0 + k * oz, A = dx * dx + dy * dy - k * k * dz * dz, B = ox * dx + oy * dy - k * dz * w0, D = B * B - A * (ox * ox + oy * oy - w0 * w0);
      if (D < 0 || A < 1e-6) continue;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -oz / dz, zb = (h - oz) / dz;
      if (za > zb) { const q = za; za = zb; zb = q; }
      const lo = sa > za ? sa : za, top = sb >= zb, s = top ? zb : sb;
      if (s < lo) continue;
      const d = X + Y + 3 * s;
      if (d <= dep[i]) continue;
      const px = ox + s * dx, py = oy + s * dy, pz = oz + s * dz;
      const q = pat ? pat(px, py, pz, top) : mat;
      if (!q) continue;
      let nx = 0, ny = 0, nz = dz > 0 ? 1 : -1;
      if (!top) {
        const r = r0 + k * pz, l = Math.hypot(px, py, k * r) || 1;
        nx = px / l; ny = py / l; nz = -k * r / l;
      }
      plot(i, d, q, tone(m[0] * nx + m[1] * ny + m[2] * nz, m[3] * nx + m[4] * ny + m[5] * nz, m[6] * nx + m[7] * ny + m[8] * nz));
    }
  }
  // 薄い三角の面（布・羽・刃）
  function tri(p0, p1, p2, mat, pat, uv) {
    begin();
    const a = wp(p0), b = wp(p1), c = wp(p2);
    const ax = OX + a[0] - a[1], ay = OY + (a[0] + a[1]) / 2 - a[2], bx = OX + b[0] - b[1], by = OY + (b[0] + b[1]) / 2 - b[2];
    const cx = OX + c[0] - c[1], cy = OY + (c[0] + c[1]) / 2 - c[2];
    const area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
    if (Math.abs(area) < 0.05) return;
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = (Math.hypot(nx, ny, nz) || 1) * (nx + ny + nz < 0 ? -1 : 1);
    const n = tone(nx / l, ny / l, nz / l);
    const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2], dc = c[0] + c[1] + c[2];
    for (let y = Math.max(2, Math.floor(Math.min(ay, by, cy))); y <= Math.min(SIZE - 3, Math.ceil(Math.max(ay, by, cy))); y++) {
      for (let x = Math.max(2, Math.floor(Math.min(ax, bx, cx))); x <= Math.min(SIZE - 3, Math.ceil(Math.max(ax, bx, cx))); x++) {
        const px = x + 0.5, py = y + 0.5;
        const i0 = ((bx - px) * (cy - py) - (cx - px) * (by - py)) / area, i1 = ((cx - px) * (ay - py) - (ax - px) * (cy - py)) / area, i2 = 1 - i0 - i1;
        if (i0 < -0.02 || i1 < -0.02 || i2 < -0.02) continue;
        const i = y * SIZE + x, d = i0 * da + i1 * db + i2 * dc;
        if (d <= dep[i]) continue;
        const q = pat ? pat(i0 * uv[0][0] + i1 * uv[1][0] + i2 * uv[2][0], i0 * uv[0][1] + i1 * uv[1][1] + i2 * uv[2][1]) : mat;
        if (q) plot(i, d, q, n);
      }
    }
  }
  function quad(a, b, c, d, mat, pat) {
    grp(() => {
      tri(a, b, c, mat, pat, [[0, 0], [1, 0], [1, 1]]);
      tri(a, c, d, mat, pat, [[0, 0], [1, 1], [0, 1]]);
    });
  }

  // ここから表面の小さなドット絵・線・きらめき
  function scr(p) { const q = wp(p); return [OX + q[0] - q[1], OY + (q[0] + q[1]) / 2 - q[2], q[0] + q[1] + q[2]]; }
  function stamp(p, rows, pal, tol, dx, dy) {
    const s = scr(p);
    marks.push([0, Math.round(s[0] - rows[0].length / 2) + (dx || 0), Math.round(s[1] - rows.length / 2) + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]);
  }
  function line(p, q, c, tol) { marks.push([1, scr(p), scr(q), c, tol === undefined ? 3 : tol]); }
  function star(x, y, r, c) { marks.push([2, Math.round(x), Math.round(y), r, c]); }
  function twinkle(t, from, p, c) {
    const a = (t - from + N) % N;
    if (a < 8) { const s = scr(p); star(s[0], s[1], [1, 2, 3, 3, 2, 2, 1, 1][a], c); }
  }
  function icon(x, y, rows, pal, edge) { marks.push([3, Math.round(x), Math.round(y), rows, pal, edge === undefined ? OUT : edge]); }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }

  function compose() {
    buf.fill(0);
    const near = [-1, 1, -SIZE, SIZE];
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && dep[j] > dep[i] + (oid[j] !== oid[i] ? edg[j] : 9)) { c = ink[i]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE]) buf[i] = OUT;
      }
    }
    for (const s of marks) {
      if (s[0] === 0) {
        const rows = s[4];
        for (let j = 0; j < rows.length; j++) {
          for (let k = 0; k < rows[j].length; k++) {
            const ch = rows[j][k], x = s[1] + k, y = s[2] + j, i = y * SIZE + x;
            if (ch !== "." && col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
          }
        }
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) {
          const x = Math.floor(a[0] + (b[0] - a[0]) * k / n), y = Math.floor(a[1] + (b[1] - a[1]) * k / n), i = y * SIZE + x;
          if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else if (s[0] === 2) {
        put(s[1], s[2], WHITE);
        for (let k = 1; k <= s[3]; k++) {
          const c = k === s[3] ? s[4] : WHITE;
          put(s[1] - k, s[2], c); put(s[1] + k, s[2], c); put(s[1], s[2] - k, c); put(s[1], s[2] + k, c);
        }
      } else {
        const rows = s[3], on = (j, k) => rows[j] !== undefined && rows[j][k] !== undefined && rows[j][k] !== ".";
        for (let j = -1; j <= rows.length; j++) {
          for (let k = -1; k <= rows[0].length; k++) {
            if (on(j, k)) put(s[1] + k, s[2] + j, s[4][rows[j][k]]);
            else if (s[5] && (on(j - 1, k) || on(j + 1, k) || on(j, k - 1) || on(j, k + 1))) put(s[1] + k, s[2] + j, s[5]);
          }
        }
      }
    }
  }

  const SHEET = ramp("#e4eaff", 0.44), INK = hx("#251728");
  const FACE = { k: INK, W: WHITE, b: hx("#8ab0ff"), m: hx("#7a2050"), t: hx("#ff6f8b"), p: hx("#ff9cae") };
  function scene(t) {
    OY = 64; OX = 39;
    const fy = Math.round(3 * wv(t, 24));
    const ph = t / 24 * Math.PI * 2;
    const hand = wv(t, 12) * 4;
    at([0, 0, 8 + fy], rot(0.52), () => {
      grp(() => {
        ell([0, 0, 27], [15.4, 14.4, 16], SHEET);
        cone([0, 0, 0], 27, 18.6, 15, SHEET, (x, y, z, top) => {
          if (top) return null;
          const a = Math.atan2(y, x);
          if (z < 3.4 + 3.4 * Math.sin(a * 7 + ph)) return null;
          return Math.sin(a * 7 + ph * 0.5 + 1.2) > 0.86 && z < 15 ? ramp("#c4ccf6", 0.44) : SHEET;
        });
        // くるんと伸びたしっぽ
        path([[10, -7, 8], [16, -10, 5 + wv(t, 24, 1) * 2], [19, -12, 11 + wv(t, 24, 1) * 4]], 6, 0.8, SHEET);
      });
      // 小さな手
      grp(() => {
        cap([-13, 4, 20], [-19, 9, 18 + wv(t, 24)], 4, 3, SHEET);
        ball([-19.6, 9.6, 18 + wv(t, 24)], 3.2, SHEET);
      }, 1);
      grp(() => {
        cap([13, 4, 21], [19.5, 5, 25 + hand * 0.6], 4, 3, SHEET);
        ball([20.6, 5.2, 27 + hand], 3.5, SHEET);
        ball([23, 4.4, 29.4 + hand], 1.6, SHEET);
      }, 1);
      const on = (az, el) => [15.6 * Math.sin(az) * Math.cos(el), 14.6 * Math.cos(az) * Math.cos(el), 27 + 16.2 * Math.sin(el)];
      const blink = t === 34 || t === 35;
      const om = t >= 12 && t < 24;
      for (const s of [-1, 1]) {
        stamp(on(s * 0.4, -0.02), blink ? [".....", ".....", ".....", ".....", "kkkkk", ".....", ".....", "....."] : [".kkk.", "kWWkk", "kWWkk", "kkkkk", "kkkkk", "kkkbk", "kkbkk", ".kkk."], FACE, 7);
        stamp(on(s * 0.74, -0.28), ["pppp", ".pp."], FACE, 7);
      }
      stamp(on(0, -0.42), om ? [".kkk.", "kmmmk", "kmmmk", "kmttk", ".kkk."] : [".kkk.", "kmttk", ".kkk."], FACE, 7);
    });
    // 鬼火
    const wisp = (x, y, k, hex) => {
      const c = ramp(hex, 0.4);
      icon(x - 2, y - 4, ["..a..", "..a..", ".aba.", "abbba", ".aaa."], { a: c[2], b: c[4] }, c[0]);
      if (k < 8) star(x + 4, y - 6, [0, 1, 1, 2, 2, 1, 1, 0][k], c[3]);
    };
    wisp(11, 24 - Math.round(2.4 * wv(t, 24, 2)), (t + 6) % 24, "#5ac8ff");
    wisp(67, 16 + Math.round(2.4 * wv(t, 24)), (t + 18) % 24, "#b494ff");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    M = I3; T = [0, 0, 0]; nid = 0; gid = 0; gap = 4; marks = [];
    scene(t);
    compose();
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_ghost_cute_iso;
},
function(){
const mon_stone_golem_moss_iso = (() => {
  // 岩のゴーレム　アイソメ立体・12fps・48コマ
  // 2:1アイソメ投影：sx = OX + x - y、sy = OY + (x + y) / 2 - z。奥行きは x + y + z（大きいほど手前）。
  // 画素ごとに視線(1,1,1)を立体へ当て、面の向きから5段階の明暗を選ぶ。
  const SIZE = 80, N = 48, LEN = SIZE * SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), ink = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), edg = new Float32Array(LEN), oid = new Int16Array(LEN);
  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  let OX = 40, OY = 65, M = I3, T = [0, 0, 0], nid = 0, gid = 0, cur = 0, gap = 4, marks = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function blend(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から暗→明の5色を作る（影は紫寄り、光は暖色寄り）
  const RAMPS = {};
  function ramp(h, dk) {
    const key = h + dk;
    if (RAMPS[key]) return RAMPS[key];
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [52, 18, 62], L = [255, 249, 226];
    return (RAMPS[key] = [blend(b, D, d * 1.25), blend(b, D, d * 0.55), b, blend(b, L, 0.22), blend(b, L, 0.55)].map(pack));
  }
  function flat(h) { return RAMPS[h] || (RAMPS[h] = [0, 0, 0, 0, 0].fill(hx(h))); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  const wv = (t, per, ph) => Math.sin(t / per * Math.PI * 2 + (ph || 0));
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));

  // 座標系（world = M * local + T）
  function rot(a) { const c = Math.cos(a), s = Math.sin(a); return [c, s, 0, -s, c, 0, 0, 0, 1]; } // 向き：+yが+x側へ回る
  function tiltF(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function tiltS(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function wp(p) {
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + T[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + T[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + T[2]];
  }
  function at(p, R, fn) {
    const a = M, b = T;
    T = wp(p);
    if (R) M = mul(M, R);
    fn();
    M = a; T = b;
  }
  // まとめて一つの部品にする（中に境界線を引かない）。g は手前に線を引く奥行き差
  function grp(fn, g) {
    const a = gid, b = gap;
    gid = a || ++nid;
    if (g !== undefined) gap = g;
    fn();
    gid = a; gap = b;
  }
  function begin() { cur = gid || ++nid; }
  function plot(i, d, r, n) { dep[i] = d; col[i] = r[n]; ink[i] = r[0]; oid[i] = cur; edg[i] = gap; }
  function tone(x, y, z) {
    const l = (-0.25 * x + 0.55 * y + 0.8 * z) / 1.0025;
    return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.22 ? 1 : 0;
  }
  function bounds(cx, cy, cz, w, h) {
    const bx = OX + cx - cy, by = OY + (cx + cy) / 2 - cz;
    return [Math.max(2, Math.floor(bx - w - 1)), Math.min(SIZE - 3, Math.ceil(bx + w + 1)), Math.max(2, Math.floor(by - h - 1)), Math.min(SIZE - 3, Math.ceil(by + h + 1))];
  }
  function sphere(C, r, mat) {
    const far = C[0] + C[1] + C[2] + r * 1.7321;
    const [xa, xb, ya, yb] = bounds(C[0], C[1], C[2], r * 1.42, r * 1.23);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * SIZE + x, u0 = x + 0.5 - OX, v0 = y + 0.5 - OY, X = v0 + u0 / 2, Y = v0 - u0 / 2;
      if (dep[i] >= far) continue;
      const ax = X - C[0], ay = Y - C[1], az = -C[2], b = ax + ay + az;
      const D = b * b - 3 * (ax * ax + ay * ay + az * az - r * r);
      if (D < 0) continue;
      const s = (-b + Math.sqrt(D)) / 3, d = X + Y + 3 * s;
      if (d > dep[i]) plot(i, d, mat, tone((ax + s) / r, (ay + s) / r, (az + s) / r));
    }
  }
  function ball(p, r, mat) { begin(); sphere(wp(p), r, mat); }
  // 先細りのある丸棒（手足・ひも）
  function cap(a, b, r0, r1, mat) {
    begin();
    const A = wp(a), B = wp(b), L = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]);
    const n = Math.max(1, Math.ceil(L / Math.max(0.7, Math.min(r0, r1) * 0.55)));
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      sphere([A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k], r0 + (r1 - r0) * k, mat);
    }
  }
  function path(pts, r0, r1, mat) {
    const n = pts.length - 1;
    grp(() => { for (let i = 0; i < n; i++) cap(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat); });
  }
  // 楕円体。pat には単位球上の局所座標が渡る（null を返すと透明）
  function ell(c, r, mat, pat) {
    begin();
    const C = wp(c), m = M, rx = r[0], ry = r[1], rz = r[2];
    const ex = (m[0] + m[3] + m[6]) / rx, ey = (m[1] + m[4] + m[7]) / ry, ez = (m[2] + m[5] + m[8]) / rz;
    const A = ex * ex + ey * ey + ez * ez, far = C[0] + C[1] + C[2] + Math.max(rx, ry, rz) * 1.7321;
    const [xa, xb, ya, yb] = bounds(C[0], C[1], C[2], Math.hypot((m[0] - m[3]) * rx, (m[1] - m[4]) * ry, (m[2] - m[5]) * rz), Math.hypot(((m[0] + m[3]) / 2 - m[6]) * rx, ((m[1] + m[4]) / 2 - m[7]) * ry, ((m[2] + m[5]) / 2 - m[8]) * rz));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * SIZE + x, u0 = x + 0.5 - OX, v0 = y + 0.5 - OY, X = v0 + u0 / 2, Y = v0 - u0 / 2;
      if (dep[i] >= far) continue;
      const ax = X - C[0], ay = Y - C[1], az = -C[2];
      const ox = (m[0] * ax + m[3] * ay + m[6] * az) / rx, oy = (m[1] * ax + m[4] * ay + m[7] * az) / ry, oz = (m[2] * ax + m[5] * ay + m[8] * az) / rz;
      const b = ox * ex + oy * ey + oz * ez, D = b * b - A * (ox * ox + oy * oy + oz * oz - 1);
      if (D < 0) continue;
      const s = (-b + Math.sqrt(D)) / A, d = X + Y + 3 * s;
      if (d <= dep[i]) continue;
      const u = ox + s * ex, v = oy + s * ey, w = oz + s * ez;
      const q = pat ? pat(u, v, w) : mat;
      if (!q) continue;
      const nx = u / rx, ny = v / ry, nz = w / rz, l = Math.hypot(nx, ny, nz);
      plot(i, d, q, tone((m[0] * nx + m[1] * ny + m[2] * nz) / l, (m[3] * nx + m[4] * ny + m[5] * nz) / l, (m[6] * nx + m[7] * ny + m[8] * nz) / l));
    }
  }
  // 面の集まりで作る凸立体（箱・岩）。planes は [nx,ny,nz,距離]
  // 各面との交点距離は画面座標の一次式 a + b*u0 + e*v0。手前向き FR と奥向き BK に分け、行ごとに描く範囲を先に解く
  const FR = new Float64Array(96), BK = new Float64Array(96), FP = [];
  function solid(c, planes, half, mat, pat) {
    begin();
    const C = wp(c), m = M;
    const dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8];
    const rad = Math.hypot(half[0], half[1], half[2]), far = C[0] + C[1] + C[2] + rad * 1.7321;
    let hw = 0, hh = 0;
    for (let k = 0; k < 3; k++) {
      hw += Math.abs(m[k] - m[3 + k]) * half[k];
      hh += Math.abs((m[k] + m[3 + k]) / 2 - m[6 + k]) * half[k];
    }
    let nf = 0, nb = 0;
    for (const p of planes) {
      const wx = m[0] * p[0] + m[1] * p[1] + m[2] * p[2], wy = m[3] * p[0] + m[4] * p[1] + m[5] * p[2], wz = m[6] * p[0] + m[7] * p[1] + m[8] * p[2];
      const den = wx + wy + wz, front = den > 1e-9, k = front || den < -1e-9 ? 1 / den : -1e12;
      const A = front ? FR : BK, n = front ? nf : nb;
      A[n] = (p[3] + wx * C[0] + wy * C[1] + wz * C[2]) * k;
      A[n + 1] = (wy - wx) / 2 * k;
      A[n + 2] = -(wx + wy) * k;
      if (front) { FP[nf / 3] = p; nf += 3; } else nb += 3;
    }
    const [xa, xb, ya, yb] = bounds(C[0], C[1], C[2], hw, hh);
    for (let y = ya; y <= yb; y++) {
      const v0 = y + 0.5 - OY;
      let lo = xa + 0.5 - OX, up = xb + 0.5 - OX;
      for (let j = 0; j < nb && lo <= up; j += 3) {
        const a = BK[j] + BK[j + 2] * v0, b = BK[j + 1];
        for (let k = 0; k < nf; k += 3) {
          const c0 = FR[k] + FR[k + 2] * v0 - a, c1 = FR[k + 1] - b;
          if (c1 > 1e-12) { if (-c0 / c1 > lo) lo = -c0 / c1; }
          else if (c1 < -1e-12) { if (-c0 / c1 < up) up = -c0 / c1; }
          else if (c0 < 0) up = -1e9;
        }
      }
      for (let x = Math.ceil(lo + OX - 0.5), end = Math.floor(up + OX - 0.5); x <= end; x++) {
        const i = y * SIZE + x, u0 = x + 0.5 - OX;
        if (dep[i] >= far) continue;
        let hi = 1e9, f = null;
        for (let k = 0; k < nf; k += 3) {
          const v = FR[k] + FR[k + 1] * u0 + FR[k + 2] * v0;
          if (v < hi) { hi = v; f = FP[k / 3]; }
        }
        const d = 2 * v0 + 3 * hi;
        if (!f || d <= dep[i]) continue;
        let q = mat;
        if (pat) {
          const ax = v0 + u0 / 2 - C[0], ay = v0 - u0 / 2 - C[1], az = -C[2];
          q = pat(m[0] * ax + m[3] * ay + m[6] * az + hi * dx, m[1] * ax + m[4] * ay + m[7] * az + hi * dy, m[2] * ax + m[5] * ay + m[8] * az + hi * dz, f);
          if (!q) continue;
        }
        plot(i, d, q, tone(m[0] * f[0] + m[1] * f[1] + m[2] * f[2], m[3] * f[0] + m[4] * f[1] + m[5] * f[2], m[6] * f[0] + m[7] * f[1] + m[8] * f[2]));
      }
    }
  }
  function box(c, h, mat, pat) {
    const P = [[1, 0, 0, h[0]], [-1, 0, 0, h[0]], [0, 1, 0, h[1]], [0, -1, 0, h[1]], [0, 0, 1, h[2]], [0, 0, -1, h[2]]];
    solid(c, P, h, mat, pat);
  }
  // 縦の円すい台。c は底面の中心
  function cone(c, h, r0, r1, mat, pat) {
    begin();
    const C = wp(c), mid = wp([c[0], c[1], c[2] + h / 2]), m = M, k = (r1 - r0) / h;
    const dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8];
    const rad = Math.hypot(Math.max(r0, r1), h / 2), far = mid[0] + mid[1] + mid[2] + rad * 1.7321;
    const R = Math.max(r0, r1);
    const hw = R * Math.hypot(m[0] - m[3], m[1] - m[4]) + Math.abs(m[2] - m[5]) * h / 2;
    const hh = R * Math.hypot((m[0] + m[3]) / 2 - m[6], (m[1] + m[4]) / 2 - m[7]) + Math.abs((m[2] + m[5]) / 2 - m[8]) * h / 2;
    const [xa, xb, ya, yb] = bounds(mid[0], mid[1], mid[2], hw, hh);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * SIZE + x, u0 = x + 0.5 - OX, v0 = y + 0.5 - OY, X = v0 + u0 / 2, Y = v0 - u0 / 2;
      if (dep[i] >= far) continue;
      const ax = X - C[0], ay = Y - C[1], az = -C[2];
      const ox = m[0] * ax + m[3] * ay + m[6] * az, oy = m[1] * ax + m[4] * ay + m[7] * az, oz = m[2] * ax + m[5] * ay + m[8] * az;
      const w0 = r0 + k * oz, A = dx * dx + dy * dy - k * k * dz * dz, B = ox * dx + oy * dy - k * dz * w0, D = B * B - A * (ox * ox + oy * oy - w0 * w0);
      if (D < 0 || A < 1e-6) continue;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -oz / dz, zb = (h - oz) / dz;
      if (za > zb) { const q = za; za = zb; zb = q; }
      const lo = sa > za ? sa : za, top = sb >= zb, s = top ? zb : sb;
      if (s < lo) continue;
      const d = X + Y + 3 * s;
      if (d <= dep[i]) continue;
      const px = ox + s * dx, py = oy + s * dy, pz = oz + s * dz;
      const q = pat ? pat(px, py, pz, top) : mat;
      if (!q) continue;
      let nx = 0, ny = 0, nz = dz > 0 ? 1 : -1;
      if (!top) {
        const r = r0 + k * pz, l = Math.hypot(px, py, k * r) || 1;
        nx = px / l; ny = py / l; nz = -k * r / l;
      }
      plot(i, d, q, tone(m[0] * nx + m[1] * ny + m[2] * nz, m[3] * nx + m[4] * ny + m[5] * nz, m[6] * nx + m[7] * ny + m[8] * nz));
    }
  }
  // 薄い三角の面（布・羽・刃）
  function tri(p0, p1, p2, mat, pat, uv) {
    begin();
    const a = wp(p0), b = wp(p1), c = wp(p2);
    const ax = OX + a[0] - a[1], ay = OY + (a[0] + a[1]) / 2 - a[2], bx = OX + b[0] - b[1], by = OY + (b[0] + b[1]) / 2 - b[2];
    const cx = OX + c[0] - c[1], cy = OY + (c[0] + c[1]) / 2 - c[2];
    const area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
    if (Math.abs(area) < 0.05) return;
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = (Math.hypot(nx, ny, nz) || 1) * (nx + ny + nz < 0 ? -1 : 1);
    const n = tone(nx / l, ny / l, nz / l);
    const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2], dc = c[0] + c[1] + c[2];
    for (let y = Math.max(2, Math.floor(Math.min(ay, by, cy))); y <= Math.min(SIZE - 3, Math.ceil(Math.max(ay, by, cy))); y++) {
      for (let x = Math.max(2, Math.floor(Math.min(ax, bx, cx))); x <= Math.min(SIZE - 3, Math.ceil(Math.max(ax, bx, cx))); x++) {
        const px = x + 0.5, py = y + 0.5;
        const i0 = ((bx - px) * (cy - py) - (cx - px) * (by - py)) / area, i1 = ((cx - px) * (ay - py) - (ax - px) * (cy - py)) / area, i2 = 1 - i0 - i1;
        if (i0 < -0.02 || i1 < -0.02 || i2 < -0.02) continue;
        const i = y * SIZE + x, d = i0 * da + i1 * db + i2 * dc;
        if (d <= dep[i]) continue;
        const q = pat ? pat(i0 * uv[0][0] + i1 * uv[1][0] + i2 * uv[2][0], i0 * uv[0][1] + i1 * uv[1][1] + i2 * uv[2][1]) : mat;
        if (q) plot(i, d, q, n);
      }
    }
  }
  function quad(a, b, c, d, mat, pat) {
    grp(() => {
      tri(a, b, c, mat, pat, [[0, 0], [1, 0], [1, 1]]);
      tri(a, c, d, mat, pat, [[0, 0], [1, 1], [0, 1]]);
    });
  }

  // ここから表面の小さなドット絵・線・きらめき
  function scr(p) { const q = wp(p); return [OX + q[0] - q[1], OY + (q[0] + q[1]) / 2 - q[2], q[0] + q[1] + q[2]]; }
  function stamp(p, rows, pal, tol, dx, dy) {
    const s = scr(p);
    marks.push([0, Math.round(s[0] - rows[0].length / 2) + (dx || 0), Math.round(s[1] - rows.length / 2) + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]);
  }
  function line(p, q, c, tol) { marks.push([1, scr(p), scr(q), c, tol === undefined ? 3 : tol]); }
  function star(x, y, r, c) { marks.push([2, Math.round(x), Math.round(y), r, c]); }
  function twinkle(t, from, p, c) {
    const a = (t - from + N) % N;
    if (a < 8) { const s = scr(p); star(s[0], s[1], [1, 2, 3, 3, 2, 2, 1, 1][a], c); }
  }
  function icon(x, y, rows, pal, edge) { marks.push([3, Math.round(x), Math.round(y), rows, pal, edge === undefined ? OUT : edge]); }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }

  function compose() {
    buf.fill(0);
    const near = [-1, 1, -SIZE, SIZE];
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && dep[j] > dep[i] + (oid[j] !== oid[i] ? edg[j] : 9)) { c = ink[i]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE]) buf[i] = OUT;
      }
    }
    for (const s of marks) {
      if (s[0] === 0) {
        const rows = s[4];
        for (let j = 0; j < rows.length; j++) {
          for (let k = 0; k < rows[j].length; k++) {
            const ch = rows[j][k], x = s[1] + k, y = s[2] + j, i = y * SIZE + x;
            if (ch !== "." && col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
          }
        }
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) {
          const x = Math.floor(a[0] + (b[0] - a[0]) * k / n), y = Math.floor(a[1] + (b[1] - a[1]) * k / n), i = y * SIZE + x;
          if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else if (s[0] === 2) {
        put(s[1], s[2], WHITE);
        for (let k = 1; k <= s[3]; k++) {
          const c = k === s[3] ? s[4] : WHITE;
          put(s[1] - k, s[2], c); put(s[1] + k, s[2], c); put(s[1], s[2] - k, c); put(s[1], s[2] + k, c);
        }
      } else {
        const rows = s[3], on = (j, k) => rows[j] !== undefined && rows[j][k] !== undefined && rows[j][k] !== ".";
        for (let j = -1; j <= rows.length; j++) {
          for (let k = -1; k <= rows[0].length; k++) {
            if (on(j, k)) put(s[1] + k, s[2] + j, s[4][rows[j][k]]);
            else if (s[5] && (on(j - 1, k) || on(j + 1, k) || on(j, k - 1) || on(j, k + 1))) put(s[1] + k, s[2] + j, s[5]);
          }
        }
      }
    }
  }

  const STONE = ramp("#8c8aa4", 0.52), DARK = ramp("#6c6884", 0.55), MOSS = ramp("#5cae3c", 0.52), INK = hx("#251728");
  // 角を落とした岩。seed で削れ方を変える
  function rock(c, h, seed, mat, pat) {
    const P = [[1, 0, 0, h[0]], [-1, 0, 0, h[0]], [0, 1, 0, h[1]], [0, -1, 0, h[1]], [0, 0, 1, h[2]], [0, 0, -1, h[2]]];
    let k = seed;
    const rnd = () => (k = (k * 73 + 41) % 101) / 101;
    for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) for (const z of [-1, 0, 1]) {
      const n = Math.abs(x) + Math.abs(y) + Math.abs(z);
      if (n < 2) continue;
      const ax = x / h[0], ay = y / h[1], az = z / h[2], l = Math.hypot(ax, ay, az);
      P.push([ax / l, ay / l, az / l, (n - (n === 3 ? 1.15 : 0.68) + rnd() * 0.42) / l]);
    }
    // ざらついた石肌
    solid(c, P, h, mat, pat || ((x, y, z) => {
      const n = Math.abs(Math.sin(Math.floor(x / 1.7) * 12.9 + Math.floor(y / 1.7) * 7.3 + Math.floor(z / 1.7) * 4.1 + seed) * 43.7) % 1;
      return n < 0.09 ? DARK : mat;
    }));
  }
  function scene(t) {
    OY = 64; OX = 41;
    const u = t % 24;
    const lift = Math.round(11 * pulse(u, 2, 12, 16, 19));
    const b = u >= 19 && u < 22 ? -1 : lift > 6 ? 1 : 0;
    const glow = wv(t, 24) > 0;
    const moss = (c, r, drips) => {
      grp(() => {
        ell(c, r, MOSS);
        for (const [x, y, len] of drips) cap([c[0] + x, c[1] + y, c[2]], [c[0] + x, c[1] + y, c[2] - len], 1.5, 1, MOSS);
      }, 2);
      stamp([c[0] - r[0] * 0.3, c[1] + r[1] * 0.2, c[2] + r[2]], ["g.g", ".g."], { g: MOSS[4] }, 3);
    };
    at([0, 0, 0], rot(0.4), () => {
      for (const s of [-1, 1]) {
        rock([s * 8.4, 2, 4.4], [5.8, 7, 4.6], s + 9, STONE);
        rock([s * 6.6, 0, 11], [4.4, 4.6, 4], s + 23, DARK);
      }
      at([0, 0, b], null, () => {
        rock([0, 0, 15], [8.4, 6.4, 4], 5, DARK);
        rock([0, 0, 26], [12.4, 9, 9.4], 17, STONE);
        line([-7, 9.4, 30], [-4, 9.6, 25], STONE[0], 3); line([-4, 9.6, 25], [-6, 9.4, 21], STONE[0], 3);
        line([8, 9.4, 31], [6, 9.6, 27], STONE[0], 3); line([6, 9.6, 27], [8, 9.4, 24], STONE[0], 3);
        // 胸の光る核
        const G = glow ? [hx("#e09a0a"), hx("#ffd11c"), hx("#fff06a"), hx("#ffffd0")] : [hx("#a86208"), hx("#e09a0a"), hx("#ffc820"), hx("#ffe870")];
        stamp([0.5, 9.8, 25], ["...k...", "..kck..", ".kcdck.", "kcdedck", ".kcdck.", "..kck..", "...k..."], { k: INK, c: G[1], d: G[2], e: G[3] }, 8);
        rock([0, 2.6, 39.6], [8.4, 7.6, 6.8], 31, STONE);
        rock([0, 5.4, 44], [8.8, 5.6, 2.4], 47, DARK);
        const eye = glow ? hx("#fff06a") : hx("#ffc820");
        for (const s of [-1, 1]) stamp([s * 3.6, 10.6, 40.4], ["kkkkk", "keWek", "keeek", "kkkkk"], { k: INK, e: eye, W: WHITE }, 7);
        line([-3, 10.6, 35.6], [-1, 10.8, 36.4], STONE[0], 3); line([-1, 10.8, 36.4], [1, 10.8, 35.6], STONE[0], 3); line([1, 10.8, 35.6], [3, 10.6, 36.4], STONE[0], 3);
        moss([-1.5, 1, 46.6], [6.4, 6, 2], [[-4.4, 3.4, 4], [3, 5, 2.6]]);
      });
      for (const s of [-1, 1]) {
        const a = b + Math.round(lift * 0.4), h = b + lift;
        rock([s * 13.6, -0.5, 31 + a], [6.6, 6.6, 6], s + 51, STONE);
        moss([s * 13.4, -0.5, 37 + a], [5.6, 5.4, 2.2], [[s * 4, 2, 4.6], [-s * 1, 4.6, 3]]);
        rock([s * 15.6, 2, 21 + h * 0.8], [3.8, 4, 4.4], s + 61, DARK);
        rock([s * 16.4, 5, 12 + h], [6, 6.6, 7], s + 77, STONE);
        for (const k of [-2.6, 0.4, 3.4]) line([s * 16.4 + k, 12, 9 + h], [s * 16.4 + k, 12, 5.6 + h], STONE[0], 3);
      }
    });
    if (u >= 19 && u < 24) {
      const k = u - 19, dust = ramp("#d8ccc0", 0.3);
      for (const [x, y] of [[-17, 8], [-10, 13], [18, -5], [20, 3]]) {
        const len = Math.hypot(x, y);
        ball([x + x / len * k, y + y / len * k, 2 + k * 0.6], 3.2 - k * 0.55, dust);
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    M = I3; T = [0, 0, 0]; nid = 0; gid = 0; gap = 4; marks = [];
    scene(t);
    compose();
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_stone_golem_moss_iso;
},
function(){
const mon_red_imp_wing_iso = (() => {
  // 赤い小悪魔　アイソメ立体・12fps・48コマ
  // 2:1アイソメ投影：sx = OX + x - y、sy = OY + (x + y) / 2 - z。奥行きは x + y + z（大きいほど手前）。
  // 画素ごとに視線(1,1,1)を立体へ当て、面の向きから5段階の明暗を選ぶ。
  const SIZE = 80, N = 48, LEN = SIZE * SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), ink = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), edg = new Float32Array(LEN), oid = new Int16Array(LEN);
  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  let OX = 40, OY = 65, M = I3, T = [0, 0, 0], nid = 0, gid = 0, cur = 0, gap = 4, marks = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function blend(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から暗→明の5色を作る（影は紫寄り、光は暖色寄り）
  const RAMPS = {};
  function ramp(h, dk) {
    const key = h + dk;
    if (RAMPS[key]) return RAMPS[key];
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [52, 18, 62], L = [255, 249, 226];
    return (RAMPS[key] = [blend(b, D, d * 1.25), blend(b, D, d * 0.55), b, blend(b, L, 0.22), blend(b, L, 0.55)].map(pack));
  }
  function flat(h) { return RAMPS[h] || (RAMPS[h] = [0, 0, 0, 0, 0].fill(hx(h))); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  const wv = (t, per, ph) => Math.sin(t / per * Math.PI * 2 + (ph || 0));
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));

  // 座標系（world = M * local + T）
  function rot(a) { const c = Math.cos(a), s = Math.sin(a); return [c, s, 0, -s, c, 0, 0, 0, 1]; } // 向き：+yが+x側へ回る
  function tiltF(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function tiltS(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function wp(p) {
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + T[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + T[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + T[2]];
  }
  function at(p, R, fn) {
    const a = M, b = T;
    T = wp(p);
    if (R) M = mul(M, R);
    fn();
    M = a; T = b;
  }
  // まとめて一つの部品にする（中に境界線を引かない）。g は手前に線を引く奥行き差
  function grp(fn, g) {
    const a = gid, b = gap;
    gid = a || ++nid;
    if (g !== undefined) gap = g;
    fn();
    gid = a; gap = b;
  }
  function begin() { cur = gid || ++nid; }
  function plot(i, d, r, n) { dep[i] = d; col[i] = r[n]; ink[i] = r[0]; oid[i] = cur; edg[i] = gap; }
  function tone(x, y, z) {
    const l = (-0.25 * x + 0.55 * y + 0.8 * z) / 1.0025;
    return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.22 ? 1 : 0;
  }
  function bounds(cx, cy, cz, w, h) {
    const bx = OX + cx - cy, by = OY + (cx + cy) / 2 - cz;
    return [Math.max(2, Math.floor(bx - w - 1)), Math.min(SIZE - 3, Math.ceil(bx + w + 1)), Math.max(2, Math.floor(by - h - 1)), Math.min(SIZE - 3, Math.ceil(by + h + 1))];
  }
  function sphere(C, r, mat) {
    const far = C[0] + C[1] + C[2] + r * 1.7321;
    const [xa, xb, ya, yb] = bounds(C[0], C[1], C[2], r * 1.42, r * 1.23);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * SIZE + x, u0 = x + 0.5 - OX, v0 = y + 0.5 - OY, X = v0 + u0 / 2, Y = v0 - u0 / 2;
      if (dep[i] >= far) continue;
      const ax = X - C[0], ay = Y - C[1], az = -C[2], b = ax + ay + az;
      const D = b * b - 3 * (ax * ax + ay * ay + az * az - r * r);
      if (D < 0) continue;
      const s = (-b + Math.sqrt(D)) / 3, d = X + Y + 3 * s;
      if (d > dep[i]) plot(i, d, mat, tone((ax + s) / r, (ay + s) / r, (az + s) / r));
    }
  }
  function ball(p, r, mat) { begin(); sphere(wp(p), r, mat); }
  // 先細りのある丸棒（手足・ひも）
  function cap(a, b, r0, r1, mat) {
    begin();
    const A = wp(a), B = wp(b), L = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]);
    const n = Math.max(1, Math.ceil(L / Math.max(0.7, Math.min(r0, r1) * 0.55)));
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      sphere([A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k], r0 + (r1 - r0) * k, mat);
    }
  }
  function path(pts, r0, r1, mat) {
    const n = pts.length - 1;
    grp(() => { for (let i = 0; i < n; i++) cap(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat); });
  }
  // 楕円体。pat には単位球上の局所座標が渡る（null を返すと透明）
  function ell(c, r, mat, pat) {
    begin();
    const C = wp(c), m = M, rx = r[0], ry = r[1], rz = r[2];
    const ex = (m[0] + m[3] + m[6]) / rx, ey = (m[1] + m[4] + m[7]) / ry, ez = (m[2] + m[5] + m[8]) / rz;
    const A = ex * ex + ey * ey + ez * ez, far = C[0] + C[1] + C[2] + Math.max(rx, ry, rz) * 1.7321;
    const [xa, xb, ya, yb] = bounds(C[0], C[1], C[2], Math.hypot((m[0] - m[3]) * rx, (m[1] - m[4]) * ry, (m[2] - m[5]) * rz), Math.hypot(((m[0] + m[3]) / 2 - m[6]) * rx, ((m[1] + m[4]) / 2 - m[7]) * ry, ((m[2] + m[5]) / 2 - m[8]) * rz));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * SIZE + x, u0 = x + 0.5 - OX, v0 = y + 0.5 - OY, X = v0 + u0 / 2, Y = v0 - u0 / 2;
      if (dep[i] >= far) continue;
      const ax = X - C[0], ay = Y - C[1], az = -C[2];
      const ox = (m[0] * ax + m[3] * ay + m[6] * az) / rx, oy = (m[1] * ax + m[4] * ay + m[7] * az) / ry, oz = (m[2] * ax + m[5] * ay + m[8] * az) / rz;
      const b = ox * ex + oy * ey + oz * ez, D = b * b - A * (ox * ox + oy * oy + oz * oz - 1);
      if (D < 0) continue;
      const s = (-b + Math.sqrt(D)) / A, d = X + Y + 3 * s;
      if (d <= dep[i]) continue;
      const u = ox + s * ex, v = oy + s * ey, w = oz + s * ez;
      const q = pat ? pat(u, v, w) : mat;
      if (!q) continue;
      const nx = u / rx, ny = v / ry, nz = w / rz, l = Math.hypot(nx, ny, nz);
      plot(i, d, q, tone((m[0] * nx + m[1] * ny + m[2] * nz) / l, (m[3] * nx + m[4] * ny + m[5] * nz) / l, (m[6] * nx + m[7] * ny + m[8] * nz) / l));
    }
  }
  // 面の集まりで作る凸立体（箱・岩）。planes は [nx,ny,nz,距離]
  function solid(c, planes, half, mat, pat) {
    begin();
    const C = wp(c), m = M;
    const dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8];
    const rad = Math.hypot(half[0], half[1], half[2]), far = C[0] + C[1] + C[2] + rad * 1.7321;
    let hw = 0, hh = 0;
    for (let k = 0; k < 3; k++) {
      hw += Math.abs(m[k] - m[3 + k]) * half[k];
      hh += Math.abs((m[k] + m[3 + k]) / 2 - m[6 + k]) * half[k];
    }
    // 視線と面の向きは画素によらないので先に割り算しておく（front＝こちら向き）
    const front = [], back = [];
    for (const p of planes) {
      const den = p[0] * dx + p[1] * dy + p[2] * dz;
      if (den > 1e-9) front.push(p, 1 / den);
      else back.push(p, den < -1e-9 ? 1 / den : 0);
    }
    const [xa, xb, ya, yb] = bounds(C[0], C[1], C[2], hw, hh);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * SIZE + x, u0 = x + 0.5 - OX, v0 = y + 0.5 - OY, X = v0 + u0 / 2, Y = v0 - u0 / 2;
      if (dep[i] >= far) continue;
      const ax = X - C[0], ay = Y - C[1], az = -C[2];
      const ox = m[0] * ax + m[3] * ay + m[6] * az, oy = m[1] * ax + m[4] * ay + m[7] * az, oz = m[2] * ax + m[5] * ay + m[8] * az;
      let hi = 1e9, f = null;
      for (let k = 0; k < front.length; k += 2) {
        const p = front[k], v = (p[3] - p[0] * ox - p[1] * oy - p[2] * oz) * front[k + 1];
        if (v < hi) { hi = v; f = p; }
      }
      let miss = false;
      for (let k = 0; k < back.length && !miss; k += 2) {
        const p = back[k], num = p[3] - p[0] * ox - p[1] * oy - p[2] * oz;
        miss = back[k + 1] ? num * back[k + 1] > hi : num < 0;
      }
      if (miss) continue;
      const d = X + Y + 3 * hi;
      if (!f || d <= dep[i]) continue;
      const q = pat ? pat(ox + hi * dx, oy + hi * dy, oz + hi * dz, f) : mat;
      if (!q) continue;
      plot(i, d, q, tone(m[0] * f[0] + m[1] * f[1] + m[2] * f[2], m[3] * f[0] + m[4] * f[1] + m[5] * f[2], m[6] * f[0] + m[7] * f[1] + m[8] * f[2]));
    }
  }
  function box(c, h, mat, pat) {
    const P = [[1, 0, 0, h[0]], [-1, 0, 0, h[0]], [0, 1, 0, h[1]], [0, -1, 0, h[1]], [0, 0, 1, h[2]], [0, 0, -1, h[2]]];
    solid(c, P, h, mat, pat);
  }
  // 縦の円すい台。c は底面の中心
  function cone(c, h, r0, r1, mat, pat) {
    begin();
    const C = wp(c), mid = wp([c[0], c[1], c[2] + h / 2]), m = M, k = (r1 - r0) / h;
    const dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8];
    const rad = Math.hypot(Math.max(r0, r1), h / 2), far = mid[0] + mid[1] + mid[2] + rad * 1.7321;
    const R = Math.max(r0, r1);
    const hw = R * Math.hypot(m[0] - m[3], m[1] - m[4]) + Math.abs(m[2] - m[5]) * h / 2;
    const hh = R * Math.hypot((m[0] + m[3]) / 2 - m[6], (m[1] + m[4]) / 2 - m[7]) + Math.abs((m[2] + m[5]) / 2 - m[8]) * h / 2;
    const [xa, xb, ya, yb] = bounds(mid[0], mid[1], mid[2], hw, hh);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * SIZE + x, u0 = x + 0.5 - OX, v0 = y + 0.5 - OY, X = v0 + u0 / 2, Y = v0 - u0 / 2;
      if (dep[i] >= far) continue;
      const ax = X - C[0], ay = Y - C[1], az = -C[2];
      const ox = m[0] * ax + m[3] * ay + m[6] * az, oy = m[1] * ax + m[4] * ay + m[7] * az, oz = m[2] * ax + m[5] * ay + m[8] * az;
      const w0 = r0 + k * oz, A = dx * dx + dy * dy - k * k * dz * dz, B = ox * dx + oy * dy - k * dz * w0, D = B * B - A * (ox * ox + oy * oy - w0 * w0);
      if (D < 0 || A < 1e-6) continue;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -oz / dz, zb = (h - oz) / dz;
      if (za > zb) { const q = za; za = zb; zb = q; }
      const lo = sa > za ? sa : za, top = sb >= zb, s = top ? zb : sb;
      if (s < lo) continue;
      const d = X + Y + 3 * s;
      if (d <= dep[i]) continue;
      const px = ox + s * dx, py = oy + s * dy, pz = oz + s * dz;
      const q = pat ? pat(px, py, pz, top) : mat;
      if (!q) continue;
      let nx = 0, ny = 0, nz = dz > 0 ? 1 : -1;
      if (!top) {
        const r = r0 + k * pz, l = Math.hypot(px, py, k * r) || 1;
        nx = px / l; ny = py / l; nz = -k * r / l;
      }
      plot(i, d, q, tone(m[0] * nx + m[1] * ny + m[2] * nz, m[3] * nx + m[4] * ny + m[5] * nz, m[6] * nx + m[7] * ny + m[8] * nz));
    }
  }
  // 薄い三角の面（布・羽・刃）
  function tri(p0, p1, p2, mat, pat, uv) {
    begin();
    const a = wp(p0), b = wp(p1), c = wp(p2);
    const ax = OX + a[0] - a[1], ay = OY + (a[0] + a[1]) / 2 - a[2], bx = OX + b[0] - b[1], by = OY + (b[0] + b[1]) / 2 - b[2];
    const cx = OX + c[0] - c[1], cy = OY + (c[0] + c[1]) / 2 - c[2];
    const area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
    if (Math.abs(area) < 0.05) return;
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = (Math.hypot(nx, ny, nz) || 1) * (nx + ny + nz < 0 ? -1 : 1);
    const n = tone(nx / l, ny / l, nz / l);
    const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2], dc = c[0] + c[1] + c[2];
    for (let y = Math.max(2, Math.floor(Math.min(ay, by, cy))); y <= Math.min(SIZE - 3, Math.ceil(Math.max(ay, by, cy))); y++) {
      for (let x = Math.max(2, Math.floor(Math.min(ax, bx, cx))); x <= Math.min(SIZE - 3, Math.ceil(Math.max(ax, bx, cx))); x++) {
        const px = x + 0.5, py = y + 0.5;
        const i0 = ((bx - px) * (cy - py) - (cx - px) * (by - py)) / area, i1 = ((cx - px) * (ay - py) - (ax - px) * (cy - py)) / area, i2 = 1 - i0 - i1;
        if (i0 < -0.02 || i1 < -0.02 || i2 < -0.02) continue;
        const i = y * SIZE + x, d = i0 * da + i1 * db + i2 * dc;
        if (d <= dep[i]) continue;
        const q = pat ? pat(i0 * uv[0][0] + i1 * uv[1][0] + i2 * uv[2][0], i0 * uv[0][1] + i1 * uv[1][1] + i2 * uv[2][1]) : mat;
        if (q) plot(i, d, q, n);
      }
    }
  }
  function quad(a, b, c, d, mat, pat) {
    grp(() => {
      tri(a, b, c, mat, pat, [[0, 0], [1, 0], [1, 1]]);
      tri(a, c, d, mat, pat, [[0, 0], [1, 1], [0, 1]]);
    });
  }

  // ここから表面の小さなドット絵・線・きらめき
  function scr(p) { const q = wp(p); return [OX + q[0] - q[1], OY + (q[0] + q[1]) / 2 - q[2], q[0] + q[1] + q[2]]; }
  function stamp(p, rows, pal, tol, dx, dy) {
    const s = scr(p);
    marks.push([0, Math.round(s[0] - rows[0].length / 2) + (dx || 0), Math.round(s[1] - rows.length / 2) + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]);
  }
  function line(p, q, c, tol) { marks.push([1, scr(p), scr(q), c, tol === undefined ? 3 : tol]); }
  function star(x, y, r, c) { marks.push([2, Math.round(x), Math.round(y), r, c]); }
  function twinkle(t, from, p, c) {
    const a = (t - from + N) % N;
    if (a < 8) { const s = scr(p); star(s[0], s[1], [1, 2, 3, 3, 2, 2, 1, 1][a], c); }
  }
  function icon(x, y, rows, pal, edge) { marks.push([3, Math.round(x), Math.round(y), rows, pal, edge === undefined ? OUT : edge]); }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }

  function compose() {
    buf.fill(0);
    const near = [-1, 1, -SIZE, SIZE];
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && dep[j] > dep[i] + (oid[j] !== oid[i] ? edg[j] : 9)) { c = ink[i]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE]) buf[i] = OUT;
      }
    }
    for (const s of marks) {
      if (s[0] === 0) {
        const rows = s[4];
        for (let j = 0; j < rows.length; j++) {
          for (let k = 0; k < rows[j].length; k++) {
            const ch = rows[j][k], x = s[1] + k, y = s[2] + j, i = y * SIZE + x;
            if (ch !== "." && col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
          }
        }
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) {
          const x = Math.floor(a[0] + (b[0] - a[0]) * k / n), y = Math.floor(a[1] + (b[1] - a[1]) * k / n), i = y * SIZE + x;
          if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else if (s[0] === 2) {
        put(s[1], s[2], WHITE);
        for (let k = 1; k <= s[3]; k++) {
          const c = k === s[3] ? s[4] : WHITE;
          put(s[1] - k, s[2], c); put(s[1] + k, s[2], c); put(s[1], s[2] - k, c); put(s[1], s[2] + k, c);
        }
      } else {
        const rows = s[3], on = (j, k) => rows[j] !== undefined && rows[j][k] !== undefined && rows[j][k] !== ".";
        for (let j = -1; j <= rows.length; j++) {
          for (let k = -1; k <= rows[0].length; k++) {
            if (on(j, k)) put(s[1] + k, s[2] + j, s[4][rows[j][k]]);
            else if (s[5] && (on(j - 1, k) || on(j + 1, k) || on(j, k - 1) || on(j, k + 1))) put(s[1] + k, s[2] + j, s[5]);
          }
        }
      }
    }
  }

  const RED = ramp("#e43038", 0.5), BELLY = ramp("#ff9a54", 0.4), WING = ramp("#4a3070", 0.55), RIB = ramp("#7c58a8", 0.5);
  const HORN = ramp("#f4e4c4", 0.46), SHOE = ramp("#342444", 0.55), INK = hx("#251728");
  const FACE = { k: INK, y: hx("#ffd820"), Y: hx("#fff478"), o: hx("#f09808"), W: WHITE, m: hx("#4a0c24"), t: hx("#ff6f8b"), d: hx("#8c1430") };
  function scene(t) {
    OY = 64; OX = 39;
    const fy = Math.round(2.4 * wv(t, 24));
    const f = wv(t, 12);
    const tail = wv(t, 24, 1) * 4;
    at([0, 0, 2 + fy], rot(0.56), () => {
      for (const d of [-1, 1]) {
        const P = (x, y, h, k) => [d * x * (x > 5 ? 0.9 : 1), y, h + f * k];
        const root = P(4, -6, 20, 0), elbow = P(14, -8, 31, 3), tip = P(27, -9, 31, 8);
        const p1 = P(23, -9, 21, 6), p2 = P(19.5, -8, 22.6, 4.4), p3 = P(17, -8, 12, 3), p4 = P(12, -7, 15, 1.6), p5 = P(5, -6, 10, 0);
        grp(() => {
          const ring = [root, p5, p4, p3, p2, p1, tip];
          for (let i = 0; i < ring.length - 1; i++) tri(elbow, ring[i], ring[i + 1], WING);
        });
        grp(() => { cap(root, elbow, 1.6, 1.4, RIB); cap(elbow, tip, 1.4, 0.6, RIB); cap(elbow, p3, 0.8, 0.5, RIB); cap(elbow, p1, 0.8, 0.5, RIB); }, 1);
        cap(elbow, P(14.4, -8, 35, 3), 1, 0.4, HORN);
      }
      // 矢印の尻尾
      const end = [17 + tail * 0.8, -3, 18 + tail * 0.4];
      path([[2, -7, 10], [9, -11, 5], [16, -8, 7], [19 + tail * 0.5, -5, 12], end], 2, 1.3, RED);
      grp(() => {
        tri([end[0] - 4.6, end[1] + 3.4, end[2]], [end[0] + 4.6, end[1] - 3.4, end[2]], [end[0] - 0.5, end[1], end[2] + 8], RED);
        ball(end, 2, RED);
      });
      for (const s of [-1, 1]) {
        cap([s * 4, 0, 11], [s * 5.6, 2, 5], 3, 2.3, RED);
        ell([s * 5.8, 3.4, 3.4], [2.8, 4.2, 2.3], SHOE);
      }
      ell([0, 0, 15.4], [8.4, 7.6, 8.6], RED, (u, v, w) => {
        if (v > 0.5 && u * u + (w + 0.15) * (w + 0.15) < 0.42) return Math.abs(((w + 1) % 0.26) - 0.13) < 0.04 ? ramp("#d86438", 0.4) : BELLY;
        return RED;
      });
      // 手
      const poke = wv(t, 16) * 1.6;
      grp(() => { cap([-7, 0, 19], [-12.6, 4, 15], 2.5, 2.1, RED); ball([-13, 4.4, 14.4], 2.7, RED); }, 2);
      grp(() => { cap([7, 0, 19], [13, 3, 19 + poke], 2.5, 2.1, RED); ball([14, 3.6, 20 + poke], 2.7, RED); cap([14, 3.6, 21 + poke], [14.6, 4, 26 + poke], 1.1, 0.8, RED); }, 2);
      at([0, 0.5, 33], rot(0.04), () => {
        const R = [12.6, 11.4, 11.4];
        for (const s of [-1, 1]) {
          path([[s * 11, -1, -1], [s * 17, -2, 2], [s * 20, -3, 6]], 3.6, 0.4, RED);
          path([[s * 6.4, 0, 8], [s * 10.4, -0.5, 13], [s * 10, -0.5, 17], [s * 8, -0.5, 20]], 3.2, 0.5, HORN);
        }
        ell([0, 0, 0], R, RED);
        const on = (az, el) => [R[0] * Math.sin(az) * Math.cos(el), R[1] * Math.cos(az) * Math.cos(el), R[2] * Math.sin(el)];
        const blink = t === 26 || t === 27;
        for (const s of [-1, 1]) {
          const open = s < 0 ? ["kk.....", "kYkkk..", "kYWykkk", ".kyykyk", "..kookk"] : [".....kk", "..kkkYk", "kkkyWYk", "kykyyk.", "kkookk."];
          stamp(on(s * 0.48, -0.02), blink ? [".......", ".......", "kkkkkkk", ".......", "......."] : open, FACE, 6);
        }
        stamp(on(0, -0.24), ["d.d"], FACE, 6);
        stamp(on(0, -0.52), ["k.........k", "kkkkkkkkkkk", ".kWmmmmmWk.", "..kmtttmk..", "...kkkkk..."], FACE, 6);
      });
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    M = I3; T = [0, 0, 0]; nid = 0; gid = 0; gap = 4; marks = [];
    scene(t);
    compose();
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_red_imp_wing_iso;
},
function(){
const mon_skeleton_archer_iso = (() => {
  // 骸骨の弓兵　アイソメ立体・12fps・48コマ
  // 2:1アイソメ投影：sx = OX + x - y、sy = OY + (x + y) / 2 - z。奥行きは x + y + z（大きいほど手前）。
  // 画素ごとに視線(1,1,1)を立体へ当て、面の向きから5段階の明暗を選ぶ。
  const SIZE = 80, N = 48, LEN = SIZE * SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), ink = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), edg = new Float32Array(LEN), oid = new Int16Array(LEN);
  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  let OX = 40, OY = 65, M = I3, T = [0, 0, 0], nid = 0, gid = 0, cur = 0, gap = 4, marks = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function blend(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から暗→明の5色を作る（影は紫寄り、光は暖色寄り）
  const RAMPS = {};
  function ramp(h, dk) {
    const key = h + dk;
    if (RAMPS[key]) return RAMPS[key];
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [52, 18, 62], L = [255, 249, 226];
    return (RAMPS[key] = [blend(b, D, d * 1.25), blend(b, D, d * 0.55), b, blend(b, L, 0.22), blend(b, L, 0.55)].map(pack));
  }
  function flat(h) { return RAMPS[h] || (RAMPS[h] = [0, 0, 0, 0, 0].fill(hx(h))); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  const wv = (t, per, ph) => Math.sin(t / per * Math.PI * 2 + (ph || 0));
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));

  // 座標系（world = M * local + T）
  function rot(a) { const c = Math.cos(a), s = Math.sin(a); return [c, s, 0, -s, c, 0, 0, 0, 1]; } // 向き：+yが+x側へ回る
  function tiltF(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function tiltS(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function wp(p) {
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + T[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + T[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + T[2]];
  }
  function at(p, R, fn) {
    const a = M, b = T;
    T = wp(p);
    if (R) M = mul(M, R);
    fn();
    M = a; T = b;
  }
  // まとめて一つの部品にする（中に境界線を引かない）。g は手前に線を引く奥行き差
  function grp(fn, g) {
    const a = gid, b = gap;
    gid = a || ++nid;
    if (g !== undefined) gap = g;
    fn();
    gid = a; gap = b;
  }
  function begin() { cur = gid || ++nid; }
  function plot(i, d, r, n) { dep[i] = d; col[i] = r[n]; ink[i] = r[0]; oid[i] = cur; edg[i] = gap; }
  function tone(x, y, z) {
    const l = (-0.25 * x + 0.55 * y + 0.8 * z) / 1.0025;
    return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.22 ? 1 : 0;
  }
  function bounds(cx, cy, cz, w, h) {
    const bx = OX + cx - cy, by = OY + (cx + cy) / 2 - cz;
    return [Math.max(2, Math.floor(bx - w - 1)), Math.min(SIZE - 3, Math.ceil(bx + w + 1)), Math.max(2, Math.floor(by - h - 1)), Math.min(SIZE - 3, Math.ceil(by + h + 1))];
  }
  function sphere(C, r, mat) {
    const far = C[0] + C[1] + C[2] + r * 1.7321;
    const [xa, xb, ya, yb] = bounds(C[0], C[1], C[2], r * 1.42, r * 1.23);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * SIZE + x, u0 = x + 0.5 - OX, v0 = y + 0.5 - OY, X = v0 + u0 / 2, Y = v0 - u0 / 2;
      if (dep[i] >= far) continue;
      const ax = X - C[0], ay = Y - C[1], az = -C[2], b = ax + ay + az;
      const D = b * b - 3 * (ax * ax + ay * ay + az * az - r * r);
      if (D < 0) continue;
      const s = (-b + Math.sqrt(D)) / 3, d = X + Y + 3 * s;
      if (d > dep[i]) plot(i, d, mat, tone((ax + s) / r, (ay + s) / r, (az + s) / r));
    }
  }
  function ball(p, r, mat) { begin(); sphere(wp(p), r, mat); }
  // 先細りのある丸棒（手足・ひも）
  function cap(a, b, r0, r1, mat) {
    begin();
    const A = wp(a), B = wp(b), L = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]);
    const n = Math.max(1, Math.ceil(L / Math.max(0.7, Math.min(r0, r1) * 0.55)));
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      sphere([A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k], r0 + (r1 - r0) * k, mat);
    }
  }
  function path(pts, r0, r1, mat) {
    const n = pts.length - 1;
    grp(() => { for (let i = 0; i < n; i++) cap(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat); });
  }
  // 楕円体。pat には単位球上の局所座標が渡る（null を返すと透明）
  function ell(c, r, mat, pat) {
    begin();
    const C = wp(c), m = M, rx = r[0], ry = r[1], rz = r[2];
    const ex = (m[0] + m[3] + m[6]) / rx, ey = (m[1] + m[4] + m[7]) / ry, ez = (m[2] + m[5] + m[8]) / rz;
    const A = ex * ex + ey * ey + ez * ez, far = C[0] + C[1] + C[2] + Math.max(rx, ry, rz) * 1.7321;
    const [xa, xb, ya, yb] = bounds(C[0], C[1], C[2], Math.hypot((m[0] - m[3]) * rx, (m[1] - m[4]) * ry, (m[2] - m[5]) * rz), Math.hypot(((m[0] + m[3]) / 2 - m[6]) * rx, ((m[1] + m[4]) / 2 - m[7]) * ry, ((m[2] + m[5]) / 2 - m[8]) * rz));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * SIZE + x, u0 = x + 0.5 - OX, v0 = y + 0.5 - OY, X = v0 + u0 / 2, Y = v0 - u0 / 2;
      if (dep[i] >= far) continue;
      const ax = X - C[0], ay = Y - C[1], az = -C[2];
      const ox = (m[0] * ax + m[3] * ay + m[6] * az) / rx, oy = (m[1] * ax + m[4] * ay + m[7] * az) / ry, oz = (m[2] * ax + m[5] * ay + m[8] * az) / rz;
      const b = ox * ex + oy * ey + oz * ez, D = b * b - A * (ox * ox + oy * oy + oz * oz - 1);
      if (D < 0) continue;
      const s = (-b + Math.sqrt(D)) / A, d = X + Y + 3 * s;
      if (d <= dep[i]) continue;
      const u = ox + s * ex, v = oy + s * ey, w = oz + s * ez;
      const q = pat ? pat(u, v, w) : mat;
      if (!q) continue;
      const nx = u / rx, ny = v / ry, nz = w / rz, l = Math.hypot(nx, ny, nz);
      plot(i, d, q, tone((m[0] * nx + m[1] * ny + m[2] * nz) / l, (m[3] * nx + m[4] * ny + m[5] * nz) / l, (m[6] * nx + m[7] * ny + m[8] * nz) / l));
    }
  }
  // 面の集まりで作る凸立体（箱・岩）。planes は [nx,ny,nz,距離]
  function solid(c, planes, half, mat, pat) {
    begin();
    const C = wp(c), m = M;
    const dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8];
    const rad = Math.hypot(half[0], half[1], half[2]), far = C[0] + C[1] + C[2] + rad * 1.7321;
    let hw = 0, hh = 0;
    for (let k = 0; k < 3; k++) {
      hw += Math.abs(m[k] - m[3 + k]) * half[k];
      hh += Math.abs((m[k] + m[3 + k]) / 2 - m[6 + k]) * half[k];
    }
    // 視線と面の向きは画素によらないので先に割り算しておく（front＝こちら向き）
    const front = [], back = [];
    for (const p of planes) {
      const den = p[0] * dx + p[1] * dy + p[2] * dz;
      if (den > 1e-9) front.push(p, 1 / den);
      else back.push(p, den < -1e-9 ? 1 / den : 0);
    }
    const [xa, xb, ya, yb] = bounds(C[0], C[1], C[2], hw, hh);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * SIZE + x, u0 = x + 0.5 - OX, v0 = y + 0.5 - OY, X = v0 + u0 / 2, Y = v0 - u0 / 2;
      if (dep[i] >= far) continue;
      const ax = X - C[0], ay = Y - C[1], az = -C[2];
      const ox = m[0] * ax + m[3] * ay + m[6] * az, oy = m[1] * ax + m[4] * ay + m[7] * az, oz = m[2] * ax + m[5] * ay + m[8] * az;
      let hi = 1e9, f = null;
      for (let k = 0; k < front.length; k += 2) {
        const p = front[k], v = (p[3] - p[0] * ox - p[1] * oy - p[2] * oz) * front[k + 1];
        if (v < hi) { hi = v; f = p; }
      }
      let miss = false;
      for (let k = 0; k < back.length && !miss; k += 2) {
        const p = back[k], num = p[3] - p[0] * ox - p[1] * oy - p[2] * oz;
        miss = back[k + 1] ? num * back[k + 1] > hi : num < 0;
      }
      if (miss) continue;
      const d = X + Y + 3 * hi;
      if (!f || d <= dep[i]) continue;
      const q = pat ? pat(ox + hi * dx, oy + hi * dy, oz + hi * dz, f) : mat;
      if (!q) continue;
      plot(i, d, q, tone(m[0] * f[0] + m[1] * f[1] + m[2] * f[2], m[3] * f[0] + m[4] * f[1] + m[5] * f[2], m[6] * f[0] + m[7] * f[1] + m[8] * f[2]));
    }
  }
  function box(c, h, mat, pat) {
    const P = [[1, 0, 0, h[0]], [-1, 0, 0, h[0]], [0, 1, 0, h[1]], [0, -1, 0, h[1]], [0, 0, 1, h[2]], [0, 0, -1, h[2]]];
    solid(c, P, h, mat, pat);
  }
  // 縦の円すい台。c は底面の中心
  function cone(c, h, r0, r1, mat, pat) {
    begin();
    const C = wp(c), mid = wp([c[0], c[1], c[2] + h / 2]), m = M, k = (r1 - r0) / h;
    const dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8];
    const rad = Math.hypot(Math.max(r0, r1), h / 2), far = mid[0] + mid[1] + mid[2] + rad * 1.7321;
    const R = Math.max(r0, r1);
    const hw = R * Math.hypot(m[0] - m[3], m[1] - m[4]) + Math.abs(m[2] - m[5]) * h / 2;
    const hh = R * Math.hypot((m[0] + m[3]) / 2 - m[6], (m[1] + m[4]) / 2 - m[7]) + Math.abs((m[2] + m[5]) / 2 - m[8]) * h / 2;
    const [xa, xb, ya, yb] = bounds(mid[0], mid[1], mid[2], hw, hh);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * SIZE + x, u0 = x + 0.5 - OX, v0 = y + 0.5 - OY, X = v0 + u0 / 2, Y = v0 - u0 / 2;
      if (dep[i] >= far) continue;
      const ax = X - C[0], ay = Y - C[1], az = -C[2];
      const ox = m[0] * ax + m[3] * ay + m[6] * az, oy = m[1] * ax + m[4] * ay + m[7] * az, oz = m[2] * ax + m[5] * ay + m[8] * az;
      const w0 = r0 + k * oz, A = dx * dx + dy * dy - k * k * dz * dz, B = ox * dx + oy * dy - k * dz * w0, D = B * B - A * (ox * ox + oy * oy - w0 * w0);
      if (D < 0 || A < 1e-6) continue;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -oz / dz, zb = (h - oz) / dz;
      if (za > zb) { const q = za; za = zb; zb = q; }
      const lo = sa > za ? sa : za, top = sb >= zb, s = top ? zb : sb;
      if (s < lo) continue;
      const d = X + Y + 3 * s;
      if (d <= dep[i]) continue;
      const px = ox + s * dx, py = oy + s * dy, pz = oz + s * dz;
      const q = pat ? pat(px, py, pz, top) : mat;
      if (!q) continue;
      let nx = 0, ny = 0, nz = dz > 0 ? 1 : -1;
      if (!top) {
        const r = r0 + k * pz, l = Math.hypot(px, py, k * r) || 1;
        nx = px / l; ny = py / l; nz = -k * r / l;
      }
      plot(i, d, q, tone(m[0] * nx + m[1] * ny + m[2] * nz, m[3] * nx + m[4] * ny + m[5] * nz, m[6] * nx + m[7] * ny + m[8] * nz));
    }
  }
  // 薄い三角の面（布・羽・刃）
  function tri(p0, p1, p2, mat, pat, uv) {
    begin();
    const a = wp(p0), b = wp(p1), c = wp(p2);
    const ax = OX + a[0] - a[1], ay = OY + (a[0] + a[1]) / 2 - a[2], bx = OX + b[0] - b[1], by = OY + (b[0] + b[1]) / 2 - b[2];
    const cx = OX + c[0] - c[1], cy = OY + (c[0] + c[1]) / 2 - c[2];
    const area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
    if (Math.abs(area) < 0.05) return;
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = (Math.hypot(nx, ny, nz) || 1) * (nx + ny + nz < 0 ? -1 : 1);
    const n = tone(nx / l, ny / l, nz / l);
    const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2], dc = c[0] + c[1] + c[2];
    for (let y = Math.max(2, Math.floor(Math.min(ay, by, cy))); y <= Math.min(SIZE - 3, Math.ceil(Math.max(ay, by, cy))); y++) {
      for (let x = Math.max(2, Math.floor(Math.min(ax, bx, cx))); x <= Math.min(SIZE - 3, Math.ceil(Math.max(ax, bx, cx))); x++) {
        const px = x + 0.5, py = y + 0.5;
        const i0 = ((bx - px) * (cy - py) - (cx - px) * (by - py)) / area, i1 = ((cx - px) * (ay - py) - (ax - px) * (cy - py)) / area, i2 = 1 - i0 - i1;
        if (i0 < -0.02 || i1 < -0.02 || i2 < -0.02) continue;
        const i = y * SIZE + x, d = i0 * da + i1 * db + i2 * dc;
        if (d <= dep[i]) continue;
        const q = pat ? pat(i0 * uv[0][0] + i1 * uv[1][0] + i2 * uv[2][0], i0 * uv[0][1] + i1 * uv[1][1] + i2 * uv[2][1]) : mat;
        if (q) plot(i, d, q, n);
      }
    }
  }
  function quad(a, b, c, d, mat, pat) {
    grp(() => {
      tri(a, b, c, mat, pat, [[0, 0], [1, 0], [1, 1]]);
      tri(a, c, d, mat, pat, [[0, 0], [1, 1], [0, 1]]);
    });
  }

  // ここから表面の小さなドット絵・線・きらめき
  function scr(p) { const q = wp(p); return [OX + q[0] - q[1], OY + (q[0] + q[1]) / 2 - q[2], q[0] + q[1] + q[2]]; }
  function stamp(p, rows, pal, tol, dx, dy) {
    const s = scr(p);
    marks.push([0, Math.round(s[0] - rows[0].length / 2) + (dx || 0), Math.round(s[1] - rows.length / 2) + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]);
  }
  function line(p, q, c, tol) { marks.push([1, scr(p), scr(q), c, tol === undefined ? 3 : tol]); }
  function star(x, y, r, c) { marks.push([2, Math.round(x), Math.round(y), r, c]); }
  function twinkle(t, from, p, c) {
    const a = (t - from + N) % N;
    if (a < 8) { const s = scr(p); star(s[0], s[1], [1, 2, 3, 3, 2, 2, 1, 1][a], c); }
  }
  function icon(x, y, rows, pal, edge) { marks.push([3, Math.round(x), Math.round(y), rows, pal, edge === undefined ? OUT : edge]); }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }

  function compose() {
    buf.fill(0);
    const near = [-1, 1, -SIZE, SIZE];
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && dep[j] > dep[i] + (oid[j] !== oid[i] ? edg[j] : 9)) { c = ink[i]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE]) buf[i] = OUT;
      }
    }
    for (const s of marks) {
      if (s[0] === 0) {
        const rows = s[4];
        for (let j = 0; j < rows.length; j++) {
          for (let k = 0; k < rows[j].length; k++) {
            const ch = rows[j][k], x = s[1] + k, y = s[2] + j, i = y * SIZE + x;
            if (ch !== "." && col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
          }
        }
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) {
          const x = Math.floor(a[0] + (b[0] - a[0]) * k / n), y = Math.floor(a[1] + (b[1] - a[1]) * k / n), i = y * SIZE + x;
          if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else if (s[0] === 2) {
        put(s[1], s[2], WHITE);
        for (let k = 1; k <= s[3]; k++) {
          const c = k === s[3] ? s[4] : WHITE;
          put(s[1] - k, s[2], c); put(s[1] + k, s[2], c); put(s[1], s[2] - k, c); put(s[1], s[2] + k, c);
        }
      } else {
        const rows = s[3], on = (j, k) => rows[j] !== undefined && rows[j][k] !== undefined && rows[j][k] !== ".";
        for (let j = -1; j <= rows.length; j++) {
          for (let k = -1; k <= rows[0].length; k++) {
            if (on(j, k)) put(s[1] + k, s[2] + j, s[4][rows[j][k]]);
            else if (s[5] && (on(j - 1, k) || on(j + 1, k) || on(j, k - 1) || on(j, k + 1))) put(s[1] + k, s[2] + j, s[5]);
          }
        }
      }
    }
  }

  const BONE = ramp("#ece2c8", 0.48), WOOD = ramp("#a4682c"), RAG = ramp("#7444b0", 0.52), QUIV = ramp("#8a4e2a");
  const STEEL = ramp("#b4c0dc", 0.52), RED = ramp("#d83a40"), INK = hx("#251728"), STRING = hx("#6c6890");
  function scene(t) {
    OX = 32; OY = 66;
    const d = 0.25 + 0.75 * pulse(t, 4, 18, 36, 44);
    const rattle = t >= 18 && t < 36 && t % 4 < 2 ? 1 : 0;
    const b = t % 16 < 8 ? 0 : 1;
    const flap = wv(t, 16) * 1.6;
    const bone = (a, c, r) => grp(() => { cap(a, c, r, r, BONE); ball(a, r + 0.8, BONE); ball(c, r + 0.8, BONE); }, 2);
    at([0, 0, 0], rot(0.2), () => {
      // 足の骨
      for (const s of [-1, 1]) {
        bone([s * 3.6, 0, 13.4], [s * 6, 1.4, 8], 1.4);
        bone([s * 6, 1.4, 8], [s * 7, 0.6, 3.2], 1.2);
        ell([s * 7.4, 3, 1.8], [2.8, 4.6, 1.9], BONE);
      }
      at([0, 0, b], null, () => {
        // 矢筒
        at([-5, -7, 22], tiltS(-0.45), () => {
          cone([0, 0, -6], 17, 3.4, 4.2, QUIV, (x, y, z) => (z > 14.4 || (z > 3 && z < 5) ? ramp("#d8a030") : QUIV));
          for (const [x, y, z] of [[-2, 0, 17], [1.6, -1, 18.4], [0, 2, 16]]) {
            cap([x, y, 10], [x, y, z], 0.7, 0.7, WOOD);
            tri([x, y, z - 2], [x - 2.6, y + 2.6, z + 1], [x, y, z + 3.6], RED);
            tri([x, y, z - 2], [x + 2.6, y - 2.6, z + 1], [x, y, z + 3.6], RED);
          }
        });
        // ぼろ布
        const C = (i, j) => [(i / 4 - 0.5) * (18 + j * 7) - j * 1.6, -4 - j * 2.2 + wv(t, 16, -j - i) * j * 0.5, 29 - j * 6.6 + (j === 3 ? (i % 2) * 4 : 0) + flap * j * 0.25];
        grp(() => { for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) quad(C(i, j), C(i + 1, j), C(i + 1, j + 1), C(i, j + 1), RAG); });
        // 背骨・肋骨・腰骨
        path([[0, -1.5, 14], [0, -2.4, 21], [0, -1, 29]], 1.5, 1.5, BONE);
        for (let k = 0; k < 3; k++) {
          const z = 25.6 - k * 3.6, rx = 8 - k * 0.9, ry = 6.2 - k * 0.5;
          for (const s of [-1, 1]) {
            const pts = [];
            for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI * 0.94; pts.push([s * Math.sin(a) * rx, -Math.cos(a) * ry, z - i * 0.16]); }
            path(pts, 1.15, 1.05, BONE);
          }
        }
        cap([0, 5.6, 27], [0, 5.4, 19], 1.4, 1.2, BONE);
        ell([0, 0, 13.6], [6.4, 4.6, 3], BONE);
        stamp([-2.4, 5, 13.6], ["k"], { k: BONE[0] }, 3); stamp([2.4, 5, 13.6], ["k"], { k: BONE[0] }, 3);
        // 肩の布
        grp(() => { for (let i = 0; i < 16; i++) { const a = i / 8 * Math.PI; ball([Math.cos(a) * 8, Math.sin(a) * 6 - 0.6, 28.4], 2.4, RAG); } });
        // 弓（左手）と矢
        const bx = 20.5, by = 5, bz = 24;
        const curve = k => [bx + 1.6 - (4 + d * 4) * k * k + (Math.abs(k) > 0.88 ? 1.4 : 0), by, bz + k * (17 - d * 1.5)];
        const pts = [];
        for (let i = -8; i <= 8; i++) pts.push(curve(i / 8));
        path(pts, 1.5, 1.5, WOOD);
        cap([bx + 1.6, by, bz - 2.6], [bx + 1.6, by, bz + 2.6], 2.1, 2.1, RED);
        const nock = [14.4 - 15 * d, by, bz + 1];
        line(curve(1), nock, STRING, 4);
        line(nock, curve(-1), STRING, 4);
        const head = [nock[0] + 23, by, bz + 1];
        cap(nock, head, 0.85, 0.85, WOOD);
        grp(() => {
          tri([head[0] - 1, by, bz + 1], [head[0] - 2, by - 3.4, bz - 2.4], [head[0] + 7, by, bz + 1], STEEL);
          tri([head[0] - 1, by, bz + 1], [head[0] - 2, by + 3.4, bz + 4.4], [head[0] + 7, by, bz + 1], STEEL);
        });
        tri([nock[0] - 1, by, bz + 1], [nock[0] + 2, by, bz + 5.4], [nock[0] + 7, by, bz + 1], RED);
        tri([nock[0] - 1, by, bz + 1], [nock[0] + 2, by, bz - 3.4], [nock[0] + 7, by, bz + 1], RED);
        bone([8, 0, 27], [13.6, 2, 24.6], 1.4);
        bone([13.6, 2, 24.6], [bx, by, bz], 1.3);
        ball([bx + 0.6, by + 1.2, bz], 2.7, BONE);
        // 引き手
        const hand = [nock[0] - 0.5, by + 1.5, bz + 1 + rattle];
        bone([-8, 0, 27], [-12 - d * 4, 4, 22], 1.4);
        bone([-12 - d * 4, 4, 22], hand, 1.3);
        ball(hand, 2.6, BONE);
        twinkle(t, 18, [head[0] + 6, by, bz + 3], hx("#9fe0ff"));
        // どくろ
        at([rattle * 0.7, -rattle * 0.7, 39.6], rot(0.4), () => {
          const R = [10.4, 9.8, 10];
          grp(() => {
            ell([0, 0, 0.6], R, BONE);
            ell([0, 3.4, -7.6 - (t >= 18 && t < 36 ? rattle : 0)], [6.2, 5.8, 4], BONE);
          });
          const on = (az, el) => [R[0] * Math.sin(az) * Math.cos(el), R[1] * Math.cos(az) * Math.cos(el), 0.6 + R[2] * Math.sin(el)];
          const hot = t >= 18 && t < 36;
          const eye = { k: INK, r: hx(hot ? "#ff5a3a" : "#c8282c"), w: hx(hot ? "#ffd880" : "#ff8a5a") };
          for (const s of [-1, 1]) stamp(on(s * 0.46, -0.05), [".kkk.", "kkkkk", "kkwrk", "kkrrk", ".kkk."], eye, 6);
          stamp(on(0, -0.42), [".k.", "kkk"], { k: INK }, 6);
          stamp([0, 9.2, -7.4], ["kkkkkkkkk", "kwkwkwkwk", "k.k.k.k.k"], { k: INK, w: WHITE }, 6);
          line(on(-0.5, 0.95), on(-0.3, 0.6), BONE[0], 4); line(on(-0.3, 0.6), on(-0.5, 0.46), BONE[0], 4);
        });
      });
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    M = I3; T = [0, 0, 0]; nid = 0; gid = 0; gap = 4; marks = [];
    scene(t);
    compose();
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_skeleton_archer_iso;
},
function(){
const mon_mummy_bandage_iso = (() => {
  // 包帯ミイラ　アイソメ立体・12fps・48コマ
  // 2:1アイソメ投影：sx = OX + x - y、sy = OY + (x + y) / 2 - z。奥行きは x + y + z（大きいほど手前）。
  // 画素ごとに視線(1,1,1)を立体へ当て、面の向きから5段階の明暗を選ぶ。
  const SIZE = 80, N = 48, LEN = SIZE * SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), ink = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), edg = new Float32Array(LEN), oid = new Int16Array(LEN);
  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  let OX = 40, OY = 65, M = I3, T = [0, 0, 0], nid = 0, gid = 0, cur = 0, gap = 4, marks = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function blend(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から暗→明の5色を作る（影は紫寄り、光は暖色寄り）
  const RAMPS = {};
  function ramp(h, dk) {
    const key = h + dk;
    if (RAMPS[key]) return RAMPS[key];
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [52, 18, 62], L = [255, 249, 226];
    return (RAMPS[key] = [blend(b, D, d * 1.25), blend(b, D, d * 0.55), b, blend(b, L, 0.22), blend(b, L, 0.55)].map(pack));
  }
  function flat(h) { return RAMPS[h] || (RAMPS[h] = [0, 0, 0, 0, 0].fill(hx(h))); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  const wv = (t, per, ph) => Math.sin(t / per * Math.PI * 2 + (ph || 0));
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));

  // 座標系（world = M * local + T）
  function rot(a) { const c = Math.cos(a), s = Math.sin(a); return [c, s, 0, -s, c, 0, 0, 0, 1]; } // 向き：+yが+x側へ回る
  function tiltF(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function tiltS(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function wp(p) {
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + T[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + T[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + T[2]];
  }
  function at(p, R, fn) {
    const a = M, b = T;
    T = wp(p);
    if (R) M = mul(M, R);
    fn();
    M = a; T = b;
  }
  // まとめて一つの部品にする（中に境界線を引かない）。g は手前に線を引く奥行き差
  function grp(fn, g) {
    const a = gid, b = gap;
    gid = a || ++nid;
    if (g !== undefined) gap = g;
    fn();
    gid = a; gap = b;
  }
  function begin() { cur = gid || ++nid; }
  function plot(i, d, r, n) { dep[i] = d; col[i] = r[n]; ink[i] = r[0]; oid[i] = cur; edg[i] = gap; }
  function tone(x, y, z) {
    const l = (-0.25 * x + 0.55 * y + 0.8 * z) / 1.0025;
    return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.22 ? 1 : 0;
  }
  function bounds(cx, cy, cz, w, h) {
    const bx = OX + cx - cy, by = OY + (cx + cy) / 2 - cz;
    return [Math.max(2, Math.floor(bx - w - 1)), Math.min(SIZE - 3, Math.ceil(bx + w + 1)), Math.max(2, Math.floor(by - h - 1)), Math.min(SIZE - 3, Math.ceil(by + h + 1))];
  }
  function sphere(C, r, mat) {
    const far = C[0] + C[1] + C[2] + r * 1.7321;
    const [xa, xb, ya, yb] = bounds(C[0], C[1], C[2], r * 1.42, r * 1.23);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * SIZE + x, u0 = x + 0.5 - OX, v0 = y + 0.5 - OY, X = v0 + u0 / 2, Y = v0 - u0 / 2;
      if (dep[i] >= far) continue;
      const ax = X - C[0], ay = Y - C[1], az = -C[2], b = ax + ay + az;
      const D = b * b - 3 * (ax * ax + ay * ay + az * az - r * r);
      if (D < 0) continue;
      const s = (-b + Math.sqrt(D)) / 3, d = X + Y + 3 * s;
      if (d > dep[i]) plot(i, d, mat, tone((ax + s) / r, (ay + s) / r, (az + s) / r));
    }
  }
  function ball(p, r, mat) { begin(); sphere(wp(p), r, mat); }
  // 先細りのある丸棒（手足・ひも）
  function cap(a, b, r0, r1, mat) {
    begin();
    const A = wp(a), B = wp(b), L = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]);
    const n = Math.max(1, Math.ceil(L / Math.max(0.7, Math.min(r0, r1) * 0.55)));
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      sphere([A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k], r0 + (r1 - r0) * k, mat);
    }
  }
  function path(pts, r0, r1, mat) {
    const n = pts.length - 1;
    grp(() => { for (let i = 0; i < n; i++) cap(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat); });
  }
  // 楕円体。pat には単位球上の局所座標が渡る（null を返すと透明）
  function ell(c, r, mat, pat) {
    begin();
    const C = wp(c), m = M, rx = r[0], ry = r[1], rz = r[2];
    const ex = (m[0] + m[3] + m[6]) / rx, ey = (m[1] + m[4] + m[7]) / ry, ez = (m[2] + m[5] + m[8]) / rz;
    const A = ex * ex + ey * ey + ez * ez, far = C[0] + C[1] + C[2] + Math.max(rx, ry, rz) * 1.7321;
    const [xa, xb, ya, yb] = bounds(C[0], C[1], C[2], Math.hypot((m[0] - m[3]) * rx, (m[1] - m[4]) * ry, (m[2] - m[5]) * rz), Math.hypot(((m[0] + m[3]) / 2 - m[6]) * rx, ((m[1] + m[4]) / 2 - m[7]) * ry, ((m[2] + m[5]) / 2 - m[8]) * rz));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * SIZE + x, u0 = x + 0.5 - OX, v0 = y + 0.5 - OY, X = v0 + u0 / 2, Y = v0 - u0 / 2;
      if (dep[i] >= far) continue;
      const ax = X - C[0], ay = Y - C[1], az = -C[2];
      const ox = (m[0] * ax + m[3] * ay + m[6] * az) / rx, oy = (m[1] * ax + m[4] * ay + m[7] * az) / ry, oz = (m[2] * ax + m[5] * ay + m[8] * az) / rz;
      const b = ox * ex + oy * ey + oz * ez, D = b * b - A * (ox * ox + oy * oy + oz * oz - 1);
      if (D < 0) continue;
      const s = (-b + Math.sqrt(D)) / A, d = X + Y + 3 * s;
      if (d <= dep[i]) continue;
      const u = ox + s * ex, v = oy + s * ey, w = oz + s * ez;
      const q = pat ? pat(u, v, w) : mat;
      if (!q) continue;
      const nx = u / rx, ny = v / ry, nz = w / rz, l = Math.hypot(nx, ny, nz);
      plot(i, d, q, tone((m[0] * nx + m[1] * ny + m[2] * nz) / l, (m[3] * nx + m[4] * ny + m[5] * nz) / l, (m[6] * nx + m[7] * ny + m[8] * nz) / l));
    }
  }
  // 面の集まりで作る凸立体（箱・岩）。planes は [nx,ny,nz,距離]
  function solid(c, planes, half, mat, pat) {
    begin();
    const C = wp(c), m = M;
    const dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8];
    const rad = Math.hypot(half[0], half[1], half[2]), far = C[0] + C[1] + C[2] + rad * 1.7321;
    let hw = 0, hh = 0;
    for (let k = 0; k < 3; k++) {
      hw += Math.abs(m[k] - m[3 + k]) * half[k];
      hh += Math.abs((m[k] + m[3 + k]) / 2 - m[6 + k]) * half[k];
    }
    // 視線と面の向きは画素によらないので先に割り算しておく（front＝こちら向き）
    const front = [], back = [];
    for (const p of planes) {
      const den = p[0] * dx + p[1] * dy + p[2] * dz;
      if (den > 1e-9) front.push(p, 1 / den);
      else back.push(p, den < -1e-9 ? 1 / den : 0);
    }
    const [xa, xb, ya, yb] = bounds(C[0], C[1], C[2], hw, hh);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * SIZE + x, u0 = x + 0.5 - OX, v0 = y + 0.5 - OY, X = v0 + u0 / 2, Y = v0 - u0 / 2;
      if (dep[i] >= far) continue;
      const ax = X - C[0], ay = Y - C[1], az = -C[2];
      const ox = m[0] * ax + m[3] * ay + m[6] * az, oy = m[1] * ax + m[4] * ay + m[7] * az, oz = m[2] * ax + m[5] * ay + m[8] * az;
      let hi = 1e9, f = null;
      for (let k = 0; k < front.length; k += 2) {
        const p = front[k], v = (p[3] - p[0] * ox - p[1] * oy - p[2] * oz) * front[k + 1];
        if (v < hi) { hi = v; f = p; }
      }
      let miss = false;
      for (let k = 0; k < back.length && !miss; k += 2) {
        const p = back[k], num = p[3] - p[0] * ox - p[1] * oy - p[2] * oz;
        miss = back[k + 1] ? num * back[k + 1] > hi : num < 0;
      }
      if (miss) continue;
      const d = X + Y + 3 * hi;
      if (!f || d <= dep[i]) continue;
      const q = pat ? pat(ox + hi * dx, oy + hi * dy, oz + hi * dz, f) : mat;
      if (!q) continue;
      plot(i, d, q, tone(m[0] * f[0] + m[1] * f[1] + m[2] * f[2], m[3] * f[0] + m[4] * f[1] + m[5] * f[2], m[6] * f[0] + m[7] * f[1] + m[8] * f[2]));
    }
  }
  function box(c, h, mat, pat) {
    const P = [[1, 0, 0, h[0]], [-1, 0, 0, h[0]], [0, 1, 0, h[1]], [0, -1, 0, h[1]], [0, 0, 1, h[2]], [0, 0, -1, h[2]]];
    solid(c, P, h, mat, pat);
  }
  // 縦の円すい台。c は底面の中心
  function cone(c, h, r0, r1, mat, pat) {
    begin();
    const C = wp(c), mid = wp([c[0], c[1], c[2] + h / 2]), m = M, k = (r1 - r0) / h;
    const dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8];
    const rad = Math.hypot(Math.max(r0, r1), h / 2), far = mid[0] + mid[1] + mid[2] + rad * 1.7321;
    const R = Math.max(r0, r1);
    const hw = R * Math.hypot(m[0] - m[3], m[1] - m[4]) + Math.abs(m[2] - m[5]) * h / 2;
    const hh = R * Math.hypot((m[0] + m[3]) / 2 - m[6], (m[1] + m[4]) / 2 - m[7]) + Math.abs((m[2] + m[5]) / 2 - m[8]) * h / 2;
    const [xa, xb, ya, yb] = bounds(mid[0], mid[1], mid[2], hw, hh);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * SIZE + x, u0 = x + 0.5 - OX, v0 = y + 0.5 - OY, X = v0 + u0 / 2, Y = v0 - u0 / 2;
      if (dep[i] >= far) continue;
      const ax = X - C[0], ay = Y - C[1], az = -C[2];
      const ox = m[0] * ax + m[3] * ay + m[6] * az, oy = m[1] * ax + m[4] * ay + m[7] * az, oz = m[2] * ax + m[5] * ay + m[8] * az;
      const w0 = r0 + k * oz, A = dx * dx + dy * dy - k * k * dz * dz, B = ox * dx + oy * dy - k * dz * w0, D = B * B - A * (ox * ox + oy * oy - w0 * w0);
      if (D < 0 || A < 1e-6) continue;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -oz / dz, zb = (h - oz) / dz;
      if (za > zb) { const q = za; za = zb; zb = q; }
      const lo = sa > za ? sa : za, top = sb >= zb, s = top ? zb : sb;
      if (s < lo) continue;
      const d = X + Y + 3 * s;
      if (d <= dep[i]) continue;
      const px = ox + s * dx, py = oy + s * dy, pz = oz + s * dz;
      const q = pat ? pat(px, py, pz, top) : mat;
      if (!q) continue;
      let nx = 0, ny = 0, nz = dz > 0 ? 1 : -1;
      if (!top) {
        const r = r0 + k * pz, l = Math.hypot(px, py, k * r) || 1;
        nx = px / l; ny = py / l; nz = -k * r / l;
      }
      plot(i, d, q, tone(m[0] * nx + m[1] * ny + m[2] * nz, m[3] * nx + m[4] * ny + m[5] * nz, m[6] * nx + m[7] * ny + m[8] * nz));
    }
  }
  // 薄い三角の面（布・羽・刃）
  function tri(p0, p1, p2, mat, pat, uv) {
    begin();
    const a = wp(p0), b = wp(p1), c = wp(p2);
    const ax = OX + a[0] - a[1], ay = OY + (a[0] + a[1]) / 2 - a[2], bx = OX + b[0] - b[1], by = OY + (b[0] + b[1]) / 2 - b[2];
    const cx = OX + c[0] - c[1], cy = OY + (c[0] + c[1]) / 2 - c[2];
    const area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
    if (Math.abs(area) < 0.05) return;
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = (Math.hypot(nx, ny, nz) || 1) * (nx + ny + nz < 0 ? -1 : 1);
    const n = tone(nx / l, ny / l, nz / l);
    const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2], dc = c[0] + c[1] + c[2];
    for (let y = Math.max(2, Math.floor(Math.min(ay, by, cy))); y <= Math.min(SIZE - 3, Math.ceil(Math.max(ay, by, cy))); y++) {
      for (let x = Math.max(2, Math.floor(Math.min(ax, bx, cx))); x <= Math.min(SIZE - 3, Math.ceil(Math.max(ax, bx, cx))); x++) {
        const px = x + 0.5, py = y + 0.5;
        const i0 = ((bx - px) * (cy - py) - (cx - px) * (by - py)) / area, i1 = ((cx - px) * (ay - py) - (ax - px) * (cy - py)) / area, i2 = 1 - i0 - i1;
        if (i0 < -0.02 || i1 < -0.02 || i2 < -0.02) continue;
        const i = y * SIZE + x, d = i0 * da + i1 * db + i2 * dc;
        if (d <= dep[i]) continue;
        const q = pat ? pat(i0 * uv[0][0] + i1 * uv[1][0] + i2 * uv[2][0], i0 * uv[0][1] + i1 * uv[1][1] + i2 * uv[2][1]) : mat;
        if (q) plot(i, d, q, n);
      }
    }
  }
  function quad(a, b, c, d, mat, pat) {
    grp(() => {
      tri(a, b, c, mat, pat, [[0, 0], [1, 0], [1, 1]]);
      tri(a, c, d, mat, pat, [[0, 0], [1, 1], [0, 1]]);
    });
  }

  // ここから表面の小さなドット絵・線・きらめき
  function scr(p) { const q = wp(p); return [OX + q[0] - q[1], OY + (q[0] + q[1]) / 2 - q[2], q[0] + q[1] + q[2]]; }
  function stamp(p, rows, pal, tol, dx, dy) {
    const s = scr(p);
    marks.push([0, Math.round(s[0] - rows[0].length / 2) + (dx || 0), Math.round(s[1] - rows.length / 2) + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]);
  }
  function line(p, q, c, tol) { marks.push([1, scr(p), scr(q), c, tol === undefined ? 3 : tol]); }
  function star(x, y, r, c) { marks.push([2, Math.round(x), Math.round(y), r, c]); }
  function twinkle(t, from, p, c) {
    const a = (t - from + N) % N;
    if (a < 8) { const s = scr(p); star(s[0], s[1], [1, 2, 3, 3, 2, 2, 1, 1][a], c); }
  }
  function icon(x, y, rows, pal, edge) { marks.push([3, Math.round(x), Math.round(y), rows, pal, edge === undefined ? OUT : edge]); }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }

  function compose() {
    buf.fill(0);
    const near = [-1, 1, -SIZE, SIZE];
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && dep[j] > dep[i] + (oid[j] !== oid[i] ? edg[j] : 9)) { c = ink[i]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE]) buf[i] = OUT;
      }
    }
    for (const s of marks) {
      if (s[0] === 0) {
        const rows = s[4];
        for (let j = 0; j < rows.length; j++) {
          for (let k = 0; k < rows[j].length; k++) {
            const ch = rows[j][k], x = s[1] + k, y = s[2] + j, i = y * SIZE + x;
            if (ch !== "." && col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
          }
        }
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) {
          const x = Math.floor(a[0] + (b[0] - a[0]) * k / n), y = Math.floor(a[1] + (b[1] - a[1]) * k / n), i = y * SIZE + x;
          if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else if (s[0] === 2) {
        put(s[1], s[2], WHITE);
        for (let k = 1; k <= s[3]; k++) {
          const c = k === s[3] ? s[4] : WHITE;
          put(s[1] - k, s[2], c); put(s[1] + k, s[2], c); put(s[1], s[2] - k, c); put(s[1], s[2] + k, c);
        }
      } else {
        const rows = s[3], on = (j, k) => rows[j] !== undefined && rows[j][k] !== undefined && rows[j][k] !== ".";
        for (let j = -1; j <= rows.length; j++) {
          for (let k = -1; k <= rows[0].length; k++) {
            if (on(j, k)) put(s[1] + k, s[2] + j, s[4][rows[j][k]]);
            else if (s[5] && (on(j - 1, k) || on(j + 1, k) || on(j, k - 1) || on(j, k + 1))) put(s[1] + k, s[2] + j, s[5]);
          }
        }
      }
    }
  }

  // 人型の共通部品（向き：+y が正面、+x が本人の左手側）
  const SKIN = ramp("#ffc7a0", 0.4), TAN = ramp("#eda878", 0.44);
  const INK = hx("#251728"), PINK = hx("#ff8088"), LIP = hx("#8c2448");
  const FACE = { k: INK, W: WHITE, m: LIP, p: PINK, t: hx("#ff6f8b") };
  const EYES = { open: ["Wk", "kk", "kk", "kk"], shut: ["..", "..", "kk", ".."], joy: [".k.", "k.k"] };
  // 頭の表面の位置（az：正面から左右へ、el：上下）
  function onHead(c, r, az, el) {
    const e = Math.cos(el);
    return [c[0] + r[0] * Math.sin(az) * e, c[1] + r[1] * Math.cos(az) * e, c[2] + r[2] * Math.sin(el)];
  }
  function faceMarks(c, r, o) {
    for (const s of [-1, 1]) {
      const mode = s > 0 && o.wink ? "joy" : o.eyes || "open";
      stamp(onHead(c, r, s * 0.46, -0.08), EYES[mode], o.eyePal || FACE, 5);
      if (o.blush !== false) stamp(onHead(c, r, s * 0.74, -0.36), ["pp"], FACE, 5);
      if (o.brow) stamp(onHead(c, r, s * 0.46, 0.2), ["kkk"], { k: o.brow }, 5);
    }
    if (o.mouth !== null) stamp(onHead(c, r, 0, -0.5), o.mouth || ["m..m", ".mm."], FACE, 5);
  }
  // 頭：肌の球と、顔の部分だけ透かした一回り大きい髪の球
  function head(c, r, skin, hair, o) {
    ell(c, r, skin);
    for (const s of [-1, 1]) ball([c[0] + s * (r[0] - 0.2), c[1] - 0.5, c[2] - 2.5], 2.3, skin);
    if (!hair) return;
    const top = o.top || (u => 0.34 + 0.14 * Math.abs(Math.sin(u * 7)));
    const side = o.side === undefined ? -0.1 : o.side, back = o.back === undefined ? -0.6 : o.back;
    const shine = o.shine || ramp("#ffffff");
    ell([c[0], c[1] - 0.3, c[2] + 0.7], [r[0] + 1.1, r[1] + 1.2, r[2] + 0.9], hair, (u, v, w) => {
      if (v > 0.22) { if (w < top(u) && (Math.abs(u) < 0.82 || w < side)) return null; }
      else if (w < (v > -0.3 ? side : back)) return null;
      const ring = w - 0.62 - 0.05 * Math.sin(u * 13);
      return o.shine !== null && ring > 0 && ring < 0.09 && u < 0.35 && v > -0.2 ? shine : hair;
    });
  }
  // 脚と靴。f は前後の振り出し、z は持ち上げ
  function leg(s, f, z, pant, shoe, hip) {
    cap([s * 3.8, 0, hip || 13], [s * 4.6, f, 4.6 + z], 3.3, 2.9, pant);
    ell([s * 4.8, f + 1.4, 2.5 + z], [3.3, 4.6, 2.7], shoe);
  }
  function torso(mat, pat, z0, h, r0, r1) {
    grp(() => {
      cone([0, 0, z0], h, r0, r1, mat, pat);
      ell([0, 0, z0 + h - 0.6], [r1 + 0.5, r1 - 0.2, 3.2], mat, pat ? (u, v, w) => pat(u * r1, v * r1, h - 0.6 + w * 3.2, true) : undefined);
    });
  }
  function arm(sh, elb, hand, mat, skin, r) {
    const k = r || 3.1;
    grp(() => { cap(sh, elb, k, k - 0.3, mat); cap(elb, hand, k - 0.3, k - 0.5, mat); }, 2);
    ball(hand, 2.7, skin);
  }

  const LINEN = ramp("#e8d8a8", 0.46), OLD = ramp("#c8ae80", 0.5), SEAM = ramp("#987a5c", 0.5), VOID = ramp("#2c1c30", 0.5);
  // 斜めに重ねた包帯の段。k で巻きの向きを変える
  const wrap = (z, x, k) => {
    const v = (((z + x * k) % 4.6) + 4.6) % 4.6;
    return v < 0.9 ? SEAM : v > 3.4 ? OLD : LINEN;
  };
  function scene(t) {
    OY = 64; OX = 39;
    const s = wv(t, 24);
    const sway = s * 1.6;
    const L = Math.max(0, Math.round(3.4 * s)), R = Math.max(0, Math.round(-3.4 * s));
    const b = Math.abs(s) > 0.75 ? 1 : 0;
    // 垂れた包帯の端
    const strip = (p, len, phase, dx, dy) => {
      const P = i => {
        const k = i / 5, w = Math.sin(k * 4 - t / 24 * Math.PI * 4 + phase) * k * 2.4;
        return [p[0] + dx * k * 3 + w, p[1] + dy * k * 3 - w * 0.4, p[2] - len * k];
      };
      grp(() => {
        for (let i = 0; i < 5; i++) {
          const a = P(i), c = P(i + 1);
          quad([a[0] - 1.6, a[1] + 1.6, a[2]], [a[0] + 1.6, a[1] - 1.6, a[2]], [c[0] + 1.6, c[1] - 1.6, c[2]], [c[0] - 1.6, c[1] + 1.6, c[2]], i === 4 ? flat("#b89c70") : i % 2 ? flat("#d8c090") : flat("#fff8dc"));
        }
      }, 1);
    };
    at([0, 0, 0], rot(0.44), () => {
      for (const [side, z, f] of [[-1, R, -s * 3], [1, L, s * 3]]) {
        grp(() => {
          cap([side * 4.6, 0, 14], [side * 6, f, 4.6 + z], 4.2, 3.6, LINEN);
          ell([side * 6.2, f + 1.8, 2.8 + z], [4.2, 5.4, 3], LINEN);
        });
        for (const h of [5.4, 9.4]) line([side * 6 - 3.4, f + 3.4, h + z + side], [side * 6 + 3.4, f + 3.2, h + z - side], SEAM[1], 3);
      }
      at([sway * 0.7, -sway * 0.7, b], null, () => {
        torso(LINEN, (x, y, z) => wrap(z, x, x > 0 ? 0.35 : -0.25), 12, 15, 9, 8.6);
        strip([11, -6, 23], 19, 0, 1.8, -1.8);
        strip([-9.6, 1, 22], 12, 2.4, -1, 0.5);
        strip([3, 8.6, 15], 9, 1.2, 0.4, 0.6);
        // 前へ突き出した両腕
        for (const side of [-1, 1]) {
          const hz = 27 + Math.round(2.4 * wv(t, 24, side < 0 ? 0 : Math.PI));
          const a = [side * 10, 1, 24], m = [side * 13.6, 8, 23], h = [side * 12.6, 15.6, hz];
          grp(() => {
            cap(a, m, 3.8, 3.4, LINEN);
            cap(m, h, 3.4, 3, OLD);
          }, 2);
          for (const [p, q, k] of [[a, m, 0.6], [m, h, 0.3], [m, h, 0.75]]) {
            const c = [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k];
            line([c[0] - 2.6, c[1] + 1.6, c[2] + 2.4], [c[0] + 2.6, c[1] + 2, c[2] - 1.6], SEAM[1], 4);
          }
          grp(() => {
            ball(h, 3.4, LINEN);
            for (const [fx, fz] of [[-2.2, -0.4], [0, -0.2], [2.2, -0.4]]) cap([h[0] + fx, h[1] + 1.6, h[2] + fz], [h[0] + fx, h[1] + 3.6, h[2] - 5], 1.3, 1.1, LINEN);
          }, 2);
          strip([m[0] + side * 1.4, m[1], m[2] - 2], 15, side * 2 + 3, side * 0.7, -0.4);
        }
        at([0, 0.5, 37], rot(0.1), () => {
          const H = [12, 11.2, 11.8];
          ell([0, 0, 0], H, LINEN, (u, v, w) => {
            if (v > 0.4 && w > -0.25 - u * 0.08 && w < 0.17 + u * 0.06) return VOID;
            return w > 0.4 ? wrap(w * 11, u * 11, 0.45) : wrap(w * 11, u * 11, w > -0.4 ? 0.06 : -0.38);
          });
          const on = (az, el) => [H[0] * Math.sin(az) * Math.cos(el), H[1] * Math.cos(az) * Math.cos(el), H[2] * Math.sin(el)];
          const blink = t === 44 || t === 45;
          const hot = wv(t, 16) > 0;
          const eye = { o: hx("#e8a010"), y: hx(hot ? "#fff070" : "#ffd820"), W: WHITE, k: INK };
          for (const k of [-1, 1]) stamp(on(k * 0.42, -0.04), blink ? [".....", "ooooo", "....."] : [".ooo.", "oyWyo", ".ooo."], eye, 7);
          grp(() => { cap(on(-0.5, -0.05), on(-0.9, 0.5), 1.1, 1.1, OLD); cap(on(-0.9, 0.5), on(-0.2, 0.9), 1.1, 1.1, OLD); }, 1);
          strip([-10.6, -4, 3], 18, 3.5, -2.3, 1);
          path([[4, -2, 11], [8, -3, 15 + wv(t, 12)], [11.6, -4, 13 + wv(t, 24) * 2]], 2, 0.8, LINEN);
        });
      });
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    M = I3; T = [0, 0, 0]; nid = 0; gid = 0; gap = 4; marks = [];
    scene(t);
    compose();
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_mummy_bandage_iso;
}
]);
