window.pixelBatch("9741-iso",[
function(){
const char_hero_swordsman_iso = (() => {
  // 青い勇者　アイソメ立体・12fps・48コマ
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

  const HAIR = ramp("#3f58d0"), BLUE = ramp("#3478dc"), NAVY = ramp("#33408a"), RED = ramp("#d8343c");
  const GOLD = ramp("#f0b428", 0.52), STEEL = ramp("#a9bbda", 0.5), EDGE = ramp("#e2ecff", 0.35), BOOT = ramp("#8a4a28");
  const HR = [11, 10.2, 11.4];
  const tunic = (x, y, z, cap) => {
    if (z < 2.6) return BOOT;
    if (z < 4 && y > 0 && Math.abs(x) < 1.8) return GOLD;
    if (y > 0 && Math.abs(Math.abs(x) - (z - 5) * 0.55) < 0.8 && z > 6) return GOLD;
    return BLUE;
  };
  function scene(t) {
    OX = 38;
    const b = t % 24 < 12 ? 0 : 1;
    const lift = Math.round(3 * pulse(t, 6, 12, 30, 38));
    at([0, 0, 0], rot(0.36), () => {
      // 赤いマント（後ろへなびく）
      const W = (i, j) => {
        const u = i / 5 - 0.5, w = wv(t, 16, -j * 0.85 - i * 0.55);
        return [u * (15 + j * 3.9) + j * 0.2 + w * j * 0.4, -6.5 - j * 1.7 - w * j * 0.55, 24 + b - j * 4.5 + wv(t, 16, -j - i * 0.9) * j * 0.6 + Math.abs(u) * j * 0.4];
      };
      grp(() => {
        for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) quad(W(i, j), W(i + 1, j), W(i + 1, j + 1), W(i, j + 1), RED);
      });
      leg(-1, -0.5, 0, NAVY, BOOT);
      leg(1, 1.5, 0, NAVY, BOOT);
      for (const s of [-1, 1]) ell([s * 4.8, s > 0 ? 2.6 : 0.6, 5], [3.7, 4, 1.2], GOLD);
      at([0, 0, b], null, () => {
        torso(BLUE, tunic, 11, 14, 8.8, 6.8);
        arm([8, 0, 22], [12, 1.5, 18], [12.5, 4, 13], BLUE, SKIN);
        cap([12.3, 3.2, 15.4], [12.5, 3.8, 14.2], 3.3, 3.3, BOOT);
        // 剣を持つ右腕
        arm([-8, 0, 22], [-13, 2, 20], [-14, 6, 25 + lift], BLUE, SKIN);
        for (const s of [-1, 1]) ell([s * 8.6, 0, 23.4], [4.2, 4.4, 3.4], STEEL);
        at([0, 0, 35.6], rot(0.14), () => {
          head([0, 0, 0], HR, SKIN, HAIR, { shine: [HAIR[3], HAIR[3], HAIR[4], HAIR[4], HAIR[4]], top: u => 0.36 + 0.2 * Math.abs(Math.sin(u * 6.5 + 0.6)) - (u > 0.35 ? 0.06 : 0) });
          faceMarks([0, 0, 0], HR, { eyes: t === 40 || t === 41 ? "shut" : "open", brow: HAIR[0], mouth: ["mmm", ".t."] });
          // ツンツンした毛束
          const sw = wv(t, 16) * 0.8;
          for (const [a, e] of [[[-6, 2, 8], [-12 - sw, 4, 13]], [[-2, 5, 10], [-4, 10 + sw, 15.5]], [[1, 0, 11], [2 + sw, -2, 18.5]],
            [[6, 1, 8.5], [13 + sw, -1, 13]], [[-4, -5, 8.5], [-9 - sw, -11, 13]], [[4, -7, 6], [8 + sw, -14, 8]],
            [[9, -3, 2], [15 + sw, -6, 2]], [[-9, -4, 1], [-15 - sw, -7, 0]], [[0, -9, 1], [0, -15, -2 + sw]]]) cap(a, e, 3.6, 0.5, HAIR);
          cap([2, 8, 8.5], [6.5, 11, 4.5], 2.2, 0.4, HAIR);
        });
        // 剣
        at([-14, 6.4, 26 + lift], tiltS(-0.14), () => {
          const s = 2.1;
          quad([-s, s, 3], [0, 0, 3], [0, 0, 22], [-s, s, 22], EDGE);
          quad([0, 0, 3], [s, -s, 3], [s, -s, 22], [0, 0, 22], STEEL);
          tri([-s, s, 22], [0, 0, 22], [0, 0, 27], EDGE);
          tri([0, 0, 22], [s, -s, 22], [0, 0, 27], STEEL);
          cap([-4.2, 4.2, 2], [4.2, -4.2, 2], 1.4, 1.4, GOLD);
          cap([0, 0, 1], [0, 0, -4], 1.2, 1.2, BOOT);
          ball([0, 0, -5], 1.9, GOLD);
          ball([1, 1, 2], 1.2, RED);
          if (t % 24 < 10) {
            const k = t % 24 / 9;
            const p = scr([0, 0, 5 + 22 * k]);
            star(p[0], p[1], k > 0.2 && k < 0.8 ? 2 : 1, hx("#9fe0ff"));
          }
          twinkle(t, 12, [0, 0, 27], hx("#ffd83a"));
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
return char_hero_swordsman_iso;
},
function(){
const char_princess_pink_iso = (() => {
  // お城のお姫様　アイソメ立体・12fps・48コマ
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

  const HAIR = ramp("#f4bc3c", 0.46), PNK = ramp("#ff9cc4", 0.42), ROSE = ramp("#ffc8dc", 0.34), DEEP = ramp("#f06c9e", 0.46);
  const GOLD = ramp("#f8c43c", 0.5), FRILL = ramp("#fff2f6", 0.28), GEM = ramp("#e8367c"), BLUEGEM = ramp("#4aa8ff");
  const HR = [11, 10.2, 11.4];
  const RAD = [17.5, 16, 13.4, 10, 6.4];
  function scene(t) {
    OY = 63;
    const sway = wv(t, 24) * 2.2;
    const b = t % 24 < 12 ? 0 : 1;
    at([0, 0, 0], rot(0.34), () => {
      // ドレスのすそ（下の段ほど大きく揺れる）
      grp(() => {
        for (let k = 0; k < 4; k++) {
          const dx = Math.round(sway * (3 - k) / 3 * 2) / 2;
          cone([dx, 0, k * 5], 5.2, RAD[k], RAD[k + 1], PNK, (x, y, z, top) => {
            const a = Math.atan2(y, x);
            if (k === 0 && z < 2.2 + Math.abs(Math.sin(a * 8)) * 1.6) return FRILL;
            if (y > 0 && Math.abs(x) < 2.6 + (3 - k) * 1.4 - z * 0.28) return ROSE;
            if (!top && Math.abs(Math.sin(a * 5 + 0.9)) < 0.17) return DEEP;
            return PNK;
          });
        }
      }, 99);
      at([0, 0, b], null, () => {
        // 後ろ髪
        ell([0, -6.5, 29], [10.5, 6.5, 13.5], HAIR);
        for (const s of [-1, 1]) path([[s * 8, -5, 30], [s * 11 + sway * 0.4, -6, 22], [s * 9 + sway * 0.7, -6, 15]], 4.5, 1.4, HAIR);
        torso(PNK, (x, y, z) => (z < 2.4 ? GOLD : y > 0 && Math.abs(x) < 2.4 ? ROSE : PNK), 19, 8, 6.4, 6);
        for (const s of [-1, 1]) {
          ball([s * 8, 0, 24.5], 4.4, ROSE);
          grp(() => { cap([s * 9, 1, 23], [s * 8, 5, 17], 2.2, 2, SKIN); cap([s * 8, 5, 17], [s * 2.4, 8.4, 17], 2, 1.8, SKIN); }, 2);
          ball([s * 1.8, 8.8, 17], 2.5, SKIN);
        }
        for (const s of [-1, 1]) ball([s * 2.6 + 0.2, 8.6, 14], 1.1, FRILL);
        stamp([0, 6.6, 24.4], ["g.g", ".B."], { g: GOLD[3], B: BLUEGEM[3] }, 5);
        at([0, 0.5, 36], rot(0.14), () => {
          head([0, 0, 0], HR, SKIN, HAIR, { shine: [HAIR[3], HAIR[3], HAIR[4], HAIR[4], HAIR[4]], side: -0.3, back: -0.75, top: u => 0.32 + 0.22 * Math.max(0, 1 - Math.abs(u - 0.12) * 2.4) - 0.1 * Math.max(0, Math.abs(u) - 0.4) });
          faceMarks([0, 0, 0], HR, { eyes: t >= 20 && t < 23 ? "joy" : "open", mouth: ["m..m", ".mm."] });
          for (const s of [-1, 1]) path([[s * 10.4, 3, 1], [s * 11.6, 4, -6], [s * 10 + sway * 0.3, 5, -12]], 2.8, 0.9, HAIR);
          // ティアラ
          const TIARA = ramp("#ffe680", 0.62);
          const band = [];
          for (let i = 0; i <= 8; i++) band.push(onHead([0, -0.3, 0.7], [12.4, 11.6, 12.4], (i - 4) * 0.25, 0.86));
          grp(() => {
          path(band, 1.3, 1.3, TIARA);
          for (const [i, hgt] of [[1, 3], [2.5, 4.5], [4, 7], [5.5, 4.5], [7, 3]]) {
            const p = onHead([0, -0.3, 0.7], [12.4, 11.6, 12.4], (i - 4) * 0.25, 0.86);
            cap(p, [p[0] * 1.06, p[1] * 1.04, p[2] + hgt], 1.5, 0.6, TIARA);
            ball([p[0] * 1.06, p[1] * 1.04, p[2] + hgt], 0.95, TIARA);
          }
          }, 0.4);
          const g = onHead([0, -0.3, 0.7], [13.4, 12.8, 13.4], 0, 0.9);
          stamp(g, [".r.", "rWr", ".r."], { r: GEM[2], W: WHITE }, 6);
          twinkle(t, 6, [4, 6, 18], hx("#ffd83a"));
          twinkle(t, 30, [-7, 5, 15], hx("#ffd83a"));
        });
      });
      twinkle(t, 40, [17, -2, 12], hx("#ff7aaa"));
      twinkle(t, 17, [-16, 3, 20], hx("#ff7aaa"));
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
return char_princess_pink_iso;
},
function(){
const char_king_beard_iso = (() => {
  // 王冠の王様　アイソメ立体・12fps・48コマ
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

  const WHT = ramp("#eceef8", 0.32), RED = ramp("#d0303c"), BLUE = ramp("#3a62c8"), GOLD = ramp("#f4b428", 0.52);
  const BOOT = ramp("#7a4228"), GEM = ramp("#e0283c"), GREEN = ramp("#38b060"), AZ = ramp("#48a8f8");
  const HR = [10.6, 10, 10.8];
  function scene(t) {
    OX = 39;
    const u = t % 24;
    const lift = Math.round(4 * pulse(u, 2, 8, 10, 13));
    const b = u >= 13 && u < 18 ? -1 : 0;
    const sw = wv(t, 24) * 1.4;
    at([0, 0, 0], rot(0.34), () => {
      // 赤いマント
      const C = (i, j) => {
        const s = i / 6 - 0.5;
        return [s * (19 + j * 6.2) + sw * j * 0.3, -5.6 - j * 2 + Math.abs(s) * (9 - j), 24 - j * 5.7 + (j === 4 ? 0 : Math.abs(s))];
      };
      grp(() => {
        for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) quad(C(i, j), C(i + 1, j), C(i + 1, j + 1), C(i, j + 1), j === 3 ? WHT : RED);
      });
      for (const s of [-1, 1]) ell([s * 5, 6, 2.6], [3.8, 5.4, 2.8], BOOT);
      at([0, 0, b], null, () => {
        // 長い衣
        cone([0, 0, 2.5], 22, 12.6, 7.8, BLUE, (x, y, z, top) => {
          if (y > 0 && Math.abs(x) < 2.2) return GOLD;
          if (z < 2.6) return GOLD;
          if (z > 9.4 && z < 12.6) return BOOT;
          return BLUE;
        });
        stamp([0, 10.2, 13.6], ["ggg", "grg", "ggg"], { g: GOLD[3], r: GEM[2] }, 5);
        // 王笏（左手側）
        const z = lift;
        grp(() => {
          cap([15.5, 5, 4 + z], [15.5, 5, 35 + z], 1.4, 1.4, GOLD);
          ball([15.5, 5, 4 + z], 2.2, GOLD);
          ball([15.5, 5, 38 + z], 4.2, GOLD);
          cap([15.5, 5, 42 + z], [15.5, 5, 47 + z], 1, 1, GOLD);
          cap([13.8, 6.7, 45 + z], [17.2, 3.3, 45 + z], 0.9, 0.9, GOLD);
        });
        stamp([18, 7.4, 40.4 + z], [".r.", "rWr", ".r."], { r: GEM[2], W: WHITE }, 5);
        grp(() => { cap([8.5, 0, 22], [13.5, 2, 18], 4.2, 3.6, RED); cap([13.5, 2, 18], [14.6, 4.4, 19 + z], 3.6, 3.2, RED); }, 2);
        ball([14.8, 4.8, 18.6 + z], 2.4, WHT);
        ball([15.8, 6, 19 + z], 2.9, SKIN);
        grp(() => { cap([-8.5, 0, 22], [-12.5, 3, 16], 4.2, 3.6, RED); cap([-12.5, 3, 16], [-9, 9, 14], 3.6, 3.2, RED); }, 2);
        ball([-7.8, 10, 14], 2.8, SKIN);
        // 白い毛皮の襟
        grp(() => {
          for (let i = 0; i < 18; i++) {
            const a = i / 18 * Math.PI * 2;
            ball([Math.cos(a) * 9, Math.sin(a) * 7.6 - 0.5, 23.6], 3, WHT);
          }
        });
        for (const a of [0.2, 0.8, 2.5, -0.5]) stamp([Math.cos(a) * 11.4, Math.sin(a) * 9.6 - 0.5, 24.4], ["k", "k"], { k: INK }, 3);
        at([0, 0.5, 35], rot(0.14), () => {
          head([0, 0, 0], HR, SKIN, null, {});
          // 横と後ろの白髪
          ell([0, -0.8, -0.5], [11.6, 10.8, 10.6], WHT, (x, y, z) => (z < 0.38 && (y < -0.15 || Math.abs(x) > 0.86) ? WHT : null));
          const open = t % 48 >= 26 && t % 48 < 36;
          faceMarks([0, 0, 0], HR, { eyes: open ? "open" : "joy", mouth: null });
          for (const s of [-1, 1]) cap(onHead([0, 0, 0], HR, s * 0.22, 0.2), onHead([0, 0, 0], HR, s * 0.72, 0.16), 1.5, 1.1, WHT);
          // 白いひげ
          grp(() => {
            ell([0, 7.4, -9.4], [8.4, 4.6, 6.4], WHT);
            for (const s of [-1, 1]) ell([s * 7, 6, -7], [3.8, 4, 4.6], WHT);
            ell([sw * 0.4, 9, -15], [5, 3.6, 5], WHT);
          });
          for (const s of [-1, 1]) path([[0, 11, -4.6], [s * 4.4, 10.6, -5.6], [s * 7.6, 9, -3.8]], 2.1, 0.7, WHT);
          ball([0, 10.6, -2.8], 2.3, SKIN);
          line([-1.5, 12.2, -11], [-2.5, 12, -17], WHT[1]);
          line([3, 11.6, -11], [2.5, 11.6, -18], WHT[1]);
          // 王冠
          cone([0, -0.5, 8], 5.4, 8, 8.8, GOLD);
          for (let i = 0; i < 6; i++) {
            const a = i / 6 * Math.PI * 2 + 0.55;
            const x = Math.cos(a) * 8, y = Math.sin(a) * 8 - 0.5;
            cap([x, y, 13], [x * 1.12, y * 1.12, 18], 2, 0.6, GOLD);
            ball([x * 1.12, y * 1.12, 18.6], 1.3, GOLD);
          }
          ell([0, -0.5, 13], [6.4, 6.4, 3.4], RED);
          stamp([2, 8.4, 11], [".r.", "rWr", ".r."], { r: GEM[2], W: WHITE }, 5);
          stamp([-6, 6, 11], ["a", "a"], { a: AZ[3] }, 5);
          stamp([8.2, 2, 11], ["g", "g"], { g: GREEN[3] }, 5);
          twinkle(t, 9, [4, 8, 17], hx("#ffd83a"));
          twinkle(t, 32, [-9, 2, 15], hx("#ffd83a"));
        });
      });
      if (u >= 13 && u < 17) {
        const k = u - 13, s = scr([15.5, 5, 2]);
        for (const d of [-1, 1]) {
          const x = s[0] + d * (4 + k), y = s[1] + 1 - k;
          marks.push([1, [x, y, 99], [x + d * 2, y - 1, 99], GOLD[3], 99]);
        }
      }
      twinkle(t, 41, [17, 6, 44], hx("#ff9a6a"));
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
return char_king_beard_iso;
},
function(){
const char_shopkeeper_apron_iso = (() => {
  // 道具屋の店主　アイソメ立体・12fps・48コマ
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

  const HAIR = ramp("#8a4a28"), GRN = ramp("#2f9a4c"), SHIRT = ramp("#f0d8a8", 0.4), APRON = ramp("#f4f5fc", 0.28);
  const PANT = ramp("#7c5232"), SHOE = ramp("#3c2c44"), GLASS = ramp("#a8def0", 0.4), RED = ramp("#e22c48"), WOOD = ramp("#b0743c"), GOLD = ramp("#f4b830");
  const HR = [10.8, 10.2, 11];
  function scene(t) {
    const b = Math.abs(wv(t, 24)) > 0.6 ? 1 : 0;
    const o = wv(t, 24) * 2;
    at([0, 0, 0], rot(0.34), () => {
      leg(-1, 0, 0, PANT, SHOE);
      leg(1, 1, 0, PANT, SHOE);
      at([0, 0, b], null, () => {
        torso(SHIRT, (x, y, z) => (y < 0 || Math.abs(x) > 3.4 ? GRN : SHIRT), 11, 14, 8.8, 7);
        // エプロン
        const w = i => (i === 0 ? 4 : 6.6);
        quad([-w(0), 7.8, 21.5], [w(0), 7.8, 21.5], [w(1), 9.8, 12], [-w(1), 9.8, 12], APRON);
        quad([-w(1), 9.8, 12], [w(1), 9.8, 12], [6.8, 10, 8.4], [-6.8, 10, 8.4], APRON);
        line([-4.4, 8, 21.5], [-5.6, 5, 24.6], APRON[2]);
        line([4.4, 8, 21.5], [5.6, 5, 24.6], APRON[2]);
        line([-6.6, 10, 12.6], [6.6, 10, 12.6], APRON[0]);
        for (const [x0, x1, z0, z1] of [[-3, -3, 12, 9.6], [3, 3, 12, 9.6], [-3, 3, 9.6, 9.6]]) line([x0, 10.2, z0], [x1, 10.2, z1], APRON[0]);
        // 腰に当てた右手
        arm([-8, 0, 22], [-14, 1, 17], [-9.5, 4, 13], SHIRT, SKIN);
        // 回復薬を差し出す左手
        const px = 17, py = 6 + o;
        grp(() => { cap([8, 0, 22], [13, 1.5, 17], 3.1, 2.8, SHIRT); cap([13, 1.5, 17], [16, 5 + o * 0.6, 14], 2.8, 2.5, SHIRT); }, 2);
        grp(() => {
          ell([px, py + 1, 18.5], [5.6, 5.6, 5.4], GLASS, (u, v, w) => (w < 0.2 + 0.12 * Math.sin(u * 3 + t * Math.PI / 6) ? RED : GLASS));
          cone([px, py + 1, 23], 3.4, 2.4, 2.4, GLASS);
          cone([px, py + 1, 26], 1.4, 3.2, 3.2, GLASS);
          cone([px, py + 1, 27.4], 2.6, 2.2, 2.5, WOOD);
        });
        stamp([px + 1, py + 6, 21], [".W", "WW", "W."], { W: WHITE }, 5);
        const k = t % 12;
        stamp([px + 3, py + 6, 15 + k * 0.4], ["a"], { a: RED[4] }, 5);
        ball([px - 0.5, py + 2.5, 13], 3, SKIN);
        cap([px - 3, py + 5.5, 14], [px + 2.5, py + 4.5, 14], 1.2, 1.2, SKIN);
        at([0, 0.5, 35.6], rot(0.14), () => {
          head([0, 0, 0], HR, SKIN, HAIR, { shine: [HAIR[3], HAIR[3], HAIR[4], HAIR[4], HAIR[4]], side: 0.05, back: -0.5, top: u => 0.46 + 0.16 * Math.max(0, 1 - Math.abs(u + 0.25) * 2.5) - 0.08 * Math.abs(u) });
          const open = t >= 28 && t < 36;
          faceMarks([0, 0, 0], HR, { eyes: open ? "open" : "joy", brow: HAIR[0], mouth: null });
          // 大きく開いた笑顔
          stamp(onHead([0, 0, 0], HR, 0, -0.56), ["mmmmmmm", "mWWWWWm", ".mtttm.", "..mmm.."], FACE, 6);
          for (const s of [-1, 1]) path([onHead([0, 0, 0], HR, 0, -0.27), onHead([0, 0, 0], [11.4, 10.9, 11.2], s * 0.3, -0.28), onHead([0, 0, 0], [11.4, 11, 11.2], s * 0.56, -0.2)], 1.1, 0.6, HAIR);
          ball(onHead([0, 0, 0], HR, 0, -0.16), 1.7, SKIN);
          // 寝ぐせ
          path([[1, 1, 11], [3, 2, 14], [6 + wv(t, 24), 2, 14]], 2, 0.6, HAIR);
        });
      });
      twinkle(t, 8, [22, 7, 25], hx("#ff7a8a"));
      twinkle(t, 32, [12, 14, 22], hx("#ffd83a"));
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
return char_shopkeeper_apron_iso;
},
function(){
const char_wizard_elder_iso = (() => {
  // 白ひげの大魔導士　アイソメ立体・12fps・48コマ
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

  const NAVY = ramp("#33449c", 0.52), WHT = ramp("#eef0fa", 0.32), GOLD = ramp("#f2b830", 0.5), WOOD = ramp("#a0662c");
  const ORB = ramp("#36aaf4", 0.55), BOOT = ramp("#6a3a28"), HR = [10, 9.6, 10.4];
  const STARS = [[1.15, 7], [2.0, 14], [0.5, 15], [2.5, 6], [-0.3, 8]];
  const robe = (x, y, z, top) => {
    if (z < 2.4) return GOLD;
    const a = Math.atan2(y, x), r = 13.5 - z * 0.27;
    for (const [sa, sz] of STARS) {
      const dx = Math.abs(a - sa) * r, dz = Math.abs(z - sz);
      if (dx + dz < 2.1 && (dx < 0.8 || dz < 0.8)) return GOLD;
    }
    return NAVY;
  };
  function scene(t) {
    OY = 63;
    const sw = wv(t, 24) * 1.8;
    const b = t % 24 < 12 ? 0 : 1;
    at([0, 0, 0], rot(0.34), () => {
      for (const s of [-1, 1]) ell([s * 4.6, 9, 2], [3.4, 4.4, 2.4], BOOT);
      cone([0, 0, 1], 24, 13.4, 6.8, NAVY, robe);
      // 杖
      const gx = 19, gy = 0;
      path([[gx, gy, 2], [gx, gy, 20], [gx, gy, 38]], 1.5, 1.6, WOOD);
      for (const s of [-1, 1]) path([[gx, gy, 37], [gx + s * 3.4, gy - s * 3.4, 40], [gx + s * 3.2, gy - s * 3.2, 45]], 1.4, 0.8, WOOD);
      const glow = wv(t, 16) > 0.2;
      const C = glow ? [ORB[2], ORB[3], ORB[4], ORB[4], WHITE] : ORB;
      const c = [gx, gy, 45.5], top = [gx, gy, 52], bot = [gx, gy, 40];
      const ring = [0, 1, 2, 3].map(i => { const a = i * Math.PI / 2 + t * Math.PI / 24; return [c[0] + Math.cos(a) * 3.6, c[1] + Math.sin(a) * 3.6, c[2]]; });
      grp(() => {
        for (let i = 0; i < 4; i++) { tri(ring[i], ring[(i + 1) % 4], top, C); tri(ring[i], ring[(i + 1) % 4], bot, C); }
      });
      stamp([gx + 1.4, gy + 1.4, 47], ["W", "W"], { W: WHITE }, 5);
      at([0, 0, b], null, () => {
        grp(() => { cap([7, 0, 22], [13, 1, 19], 3.6, 4, NAVY); cap([13, 1, 19], [17, 2, 21], 4, 4.2, NAVY); }, 2);
        ball([18.6, 2.2, 22], 2.8, SKIN);
        grp(() => { cap([-7, 0, 22], [-13, 2, 17], 3.6, 4, NAVY); cap([-13, 2, 17], [-13.5, 6, 16], 4, 4.4, NAVY); }, 2);
        ball([-13.4, 8.6, 16], 2.7, SKIN);
        at([0, 0.5, 33.5], rot(0.14), () => {
          head([0, 0, 0], HR, SKIN, WHT, { shine: null, side: -0.7, back: -0.85, top: () => 0.5 });
          faceMarks([0, 0, 0], HR, { eyes: t === 20 || t === 21 ? "shut" : "open", mouth: null });
          for (const s of [-1, 1]) cap(onHead([0, 0, 0], HR, s * 0.2, 0.17), onHead([0, 0, 0], HR, s * 0.74, 0.24), 1.6, 1.2, WHT);
          // 長いひげ
          grp(() => {
            ell([0, 7, -8], [7.4, 4.4, 5.4], WHT);
            ell([sw * 0.25, 8.6, -13], [6, 3.8, 5.6], WHT);
            path([[sw * 0.3, 10, -14], [sw * 0.6, 11.5, -19], [sw * 1.4, 12.5, -24]], 3.6, 0.6, WHT);
          });
          for (const s of [-1, 1]) path([[0, 10.2, -4], [s * 4.6, 10, -5.4], [s * 8 , 8.6, -8 - sw * 0.3]], 2.2, 0.6, WHT);
          ball([0, 10, -2.4], 2.2, SKIN);
          line([-2, 11.8, -9], [-3, 12, -15], WHT[1]);
          line([2.6, 11.4, -9], [2.6, 12, -16], WHT[1]);
          // とんがり帽子
          cone([0, -2, 6.6], 2, 14.6, 14, NAVY, (x, y, z, top) => (top && Math.hypot(x, y) > 12.6 ? GOLD : NAVY));
          grp(() => {
            cone([0, -2, 8], 6, 9.4, 6.4, NAVY, (x, y, z) => (z < 2.4 ? GOLD : NAVY));
            path([[0, -2, 13], [-0.5, -3.5, 15.5], [-2 + sw * 0.3, -6, 17.5], [-5 + sw, -8, 17]], 6.2, 1.2, NAVY);
          });
          ball([-5.6 + sw, -8.4, 16.5], 2.1, GOLD);
          stamp([2.5, 5.4, 11.5], [".y.", "yWy", ".y."], { y: GOLD[3], W: WHITE }, 6);
          stamp([-5.5, 3, 13.5], ["y"], { y: GOLD[4] }, 6);
          stamp([6.6, 0, 11], ["y"], { y: GOLD[4] }, 6);
        });
      });
      // 結晶から昇る光
      for (let k = 0; k < 3; k++) {
        const a = (t + k * 8) % 24;
        if (a < 15) {
          const p = scr([gx, gy, 47]);
          star(p[0] + (k - 1) * 6 + wv(a, 12) * 1.5, p[1] - 3 - a * 0.8, a > 3 && a < 11 ? 2 : 1, hx("#6ad0ff"));
        }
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
return char_wizard_elder_iso;
},
function(){
const char_student_boy_iso = (() => {
  // 男子学生　アイソメ立体・12fps・48コマ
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

  const HAIR = ramp("#36345c", 0.6), GAK = ramp("#2c3a74", 0.5), PANT = ramp("#27305c", 0.55), SHOE = ramp("#3a3250");
  const BAG = ramp("#dc3a40"), GOLD = ramp("#f2bc34"), WHT = ramp("#f2f2fa", 0.3), HR = [11.2, 10.4, 11.4];
  function scene(t) {
    OX = 34;
    const sn = wv(t, 12);
    const L = Math.max(0, Math.round(3.4 * sn)), R = Math.max(0, Math.round(-3.4 * sn));
    const b = Math.abs(sn) > 0.7 ? 1 : 0;
    const wx = wv(t, 12, 0.5) * 4;
    at([0, 0, 0], rot(0.34), () => {
      leg(-1, -sn * 1.5, R, PANT, SHOE);
      leg(1, sn * 1.5, L, PANT, SHOE);
      for (const [s, z] of [[-1, R], [1, L]]) ell([s * 4.8, (s < 0 ? -sn : sn) * 1.5 + 1.6, 1.4 + z], [3.6, 4.9, 1.5], WHT);
      at([0, 0, b], null, () => {
        // 赤いリュック
        box([0, -10, 19.5], [12, 5, 9.6], BAG, (x, y, z) => (z > 4.6 || Math.abs(z + 2.5) < 0.8 ? ramp("#b82834") : BAG));
        ell([0, -10.5, 29], [12, 5.4, 3.8], BAG);
        torso(GAK, (x, y, z) => {
          if (y > 0 && Math.abs(x) > 4.9 && Math.abs(x) < 6.4) return BAG;
          if (y > 0 && Math.abs(x) < 0.7) return ramp("#1c2450");
          return GAK;
        }, 11, 14, 8.8, 7.2);
        for (const z of [22, 18.4, 14.8]) stamp([1.7, 7.4 + (24 - z) * 0.1, z], ["y"], { y: GOLD[3] }, 4);
        // 下げた右手
        arm([-8.4, 0, 22], [-12, sn * 2, 17.5], [-12.6, sn * 4, 13], GAK, SKIN);
        // 大きく振る左手
        grp(() => { cap([8.4, 0, 22.5], [17, 0, 22], 3.2, 2.9, GAK); cap([17, 0, 22], [21 + wx * 0.7, -1, 31], 2.9, 2.6, GAK); }, 2);
        ball([21.4 + wx * 0.8, -1.2, 32.8], 2.4, WHT);
        const h = [22 + wx, -1.6, 37];
        grp(() => {
          ball(h, 3.4, SKIN);
          for (const [dx, dz] of [[-2.6, 2.8], [0, 4], [2.6, 2.6]]) cap(h, [h[0] + dx * 1.2 + wx * 0.15, h[1] - dx * 0.8, h[2] + dz * 1.25], 1.35, 1.2, SKIN);
          cap(h, [h[0] - 4, h[1] + 1, h[2] - 0.5], 1.5, 1.2, SKIN);
        });
        if (wx > 2.6) { const p = scr(h); line([h[0] + 3, h[1] - 3, h[2] + 6], [h[0] + 5, h[1] - 5, h[2] + 8], hx("#8890b8"), 99); star(p[0] + 5, p[1] - 3, 1, hx("#ffd83a")); }
        if (wx < -2.6) { const p = scr(h); star(p[0] - 5, p[1] - 8, 1, hx("#ffd83a")); }
        // 詰め襟
        cone([0, 0, 23.6], 3, 5.4, 5.2, GAK);
        stamp([0, 5.6, 25.4], ["W"], { W: WHITE }, 5);
        at([0, 0.5, 36], rot(0.14), () => {
          head([0, 0, 0], HR, SKIN, HAIR, { shine: [HAIR[3], HAIR[3], HAIR[4], HAIR[4], HAIR[4]], top: u => 0.34 + 0.2 * Math.abs(Math.sin(u * 5 - 0.4)) + 0.08 * u });
          faceMarks([0, 0, 0], HR, { eyes: t === 30 || t === 31 ? "shut" : "open", brow: HAIR[0], mouth: ["mWWWm", ".mtm."] });
          path([[0, 0, 11.6], [1.5, 1, 15.5], [5 + wx * 0.4, 2, 15.4]], 2, 0.5, HAIR);
          cap([-5, 5, 9], [-10, 8, 6], 2.6, 0.5, HAIR);
          cap([8, -3, 6], [13, -6, 3], 3, 0.6, HAIR);
          cap([-6, -6, 6], [-11, -11, 4], 3, 0.6, HAIR);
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
return char_student_boy_iso;
},
function(){
const char_student_girl_iso = (() => {
  // 女子学生　アイソメ立体・12fps・48コマ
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

  const HAIR = ramp("#a4522c"), WHT = ramp("#f4f6ff", 0.3), NAVY = ramp("#303c84", 0.5), RED = ramp("#e23848");
  const BOOK = ramp("#2e7ad8"), PAGE = ramp("#fff0cc", 0.3), SHOE = ramp("#7a3c28"), GOLD = ramp("#f4c040"), HR = [11, 10.2, 11.4];
  function scene(t) {
    const b = Math.round(Math.abs(wv(t, 24)) * 1.6);
    const f = wv(t, 12) * 2, g = wv(t, 16, -1.5) * 1.8;
    at([0, 0, 0], rot(0.34), () => {
      for (const s of [-1, 1]) {
        cap([s * 4, 0, 12], [s * 4.4, 0.4, 4], 2.4, 2.2, SKIN);
        cap([s * 4.4, 0.4, 7], [s * 4.4, 0.5, 4], 2.7, 2.6, WHT);
        ell([s * 4.5, 1.8, 2.4], [3.2, 4.4, 2.6], SHOE);
      }
      at([0, 0, b], null, () => {
        // 後ろ髪と左右の毛先
        ell([0, -6, 29], [11, 6.4, 12.6], HAIR);
        for (const s of [-1, 1]) path([[s * 9, -3, 32], [s * 13 + g * 0.5, -3, 24], [s * 12.6 + g, -2, 16]], 4.6, 1.3, HAIR);
        // プリーツスカート
        cone([0, 0, 8], 8.5, 12.6 + Math.abs(g) * 0.3, 7.4, NAVY, (x, y, z, top) => {
          const a = Math.atan2(y, x);
          return Math.abs(Math.sin(a * 7 + g * 0.2)) < 0.3 ? ramp("#222a62", 0.5) : NAVY;
        });
        torso(WHT, (x, y, z) => {
          if (z < 1.6) return NAVY;
          if (y > 0 && Math.abs(x) < (z - 6.4) * 0.72) return z > 11.6 && Math.abs(x) < 2 ? SKIN : NAVY;
          if (y > 0 && Math.abs(x) - (z - 6.4) * 0.72 < 0.8 && z > 7.4) return WHT;
          if (y <= 0 && z > 7) return NAVY;
          return WHT;
        }, 15, 10, 7.6, 6.4);
        // 胸の赤いリボン
        for (const s of [-1, 1]) tri([0, 8.4, 22.4], [s * 6, 8.2, 24.6 + s * f * 0.6], [s * 5.4, 8.6, 19.8 + s * f * 0.6], RED);
        ball([0, 8.2, 22.4], 1.7, RED);
        // 青い本を抱える
        box([0.6, 10.5, 14], [6, 2.4, 6.2], BOOK, (x, y, z, face) => {
          if (face[0] > 0 || face[2] > 0) return Math.abs(y) < 1.4 ? PAGE : BOOK;
          if (Math.abs(x - 0.5) < 3 && Math.abs(z - 2) < 1.6) return GOLD;
          return x < -4 ? ramp("#225cb0") : BOOK;
        });
        for (const s of [-1, 1]) {
          grp(() => { cap([s * 7.6, 0, 22.6], [s * 10.6, 3, 17.4], 2.9, 2.5, WHT); cap([s * 10.6, 3, 17.4], [s * 8.4, 9, 13.2], 2.3, 2, SKIN); }, 2);
          ball([s * 6.4 + 0.5, 12.2, 12.6], 2.4, SKIN);
        }
        at([0, 0.5, 36], rot(0.14), () => {
          head([0, 0, 0], HR, SKIN, HAIR, { shine: [HAIR[3], HAIR[3], HAIR[4], HAIR[4], HAIR[4]], side: -0.45, back: -0.75, top: u => 0.28 + 0.24 * Math.max(0, 1 - Math.abs(u + 0.3) * 2.6) + 0.07 * Math.sin(u * 11) });
          faceMarks([0, 0, 0], HR, { eyes: t >= 34 && t < 37 ? "joy" : "open", mouth: ["m..m", ".mm."] });
          for (const s of [-1, 1]) path([[s * 10.6, 3, 2], [s * 11.6, 4, -5], [s * 10.4 + g * 0.4, 4.6, -10]], 2.6, 0.8, HAIR);
          // 頭のリボン
          const k = [7.6, 2, 10.6];
          tri(k, [14, 0, 15 + f], [14.6, -1, 8 + f], RED);
          tri(k, [3, 4, 18 - f * 0.6], [9.5, 1, 18.5 - f * 0.6], RED);
          tri(k, [12.6, 4, 2 + f * 0.4], [10, 6, 3], RED);
          ball(k, 2.6, RED);
        });
      });
      twinkle(t, 10, [-18, 2, 34], hx("#ff8ab0"));
      twinkle(t, 34, [17, -1, 14], hx("#ffd83a"));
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
return char_student_girl_iso;
},
function(){
const char_office_worker_iso = (() => {
  // スーツの会社員　アイソメ立体・12fps・48コマ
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

  const HAIR = ramp("#53342c", 0.6), SUIT = ramp("#33448a", 0.52), DARK = ramp("#252f62", 0.55), WHT = ramp("#f4f6ff", 0.3);
  const TIE = ramp("#dc3440"), SHOE = ramp("#2e2538", 0.5), BAG = ramp("#96582c"), GOLD = ramp("#f2bc34"), HR = [10.8, 10, 11.2];
  const LAPEL = [SUIT[1], SUIT[3], SUIT[3], SUIT[4], SUIT[4]];
  const suit = (x, y, z) => {
    if (y > 0) {
      const v = (z - 4.5) * 0.46, a = Math.abs(x);
      if (a < v) return a < 1.15 + (z < 7 ? 0.5 : 0) ? TIE : WHT;
      if (a < v + 1.1) return LAPEL;
      if (a < 0.6) return DARK;
    }
    return SUIT;
  };
  function scene(t) {
    OY = 63;
    const p = t / 24 * Math.PI * 2, s = Math.sin(p), c = Math.cos(p);
    const b = Math.abs(c) > 0.7 ? 1 : 0;
    at([0, 0, 0], rot(0.38), () => {
      leg(-1, -s * 4.4, Math.round(Math.max(0, -c) * 3), DARK, SHOE);
      leg(1, s * 4.4, Math.round(Math.max(0, c) * 3), SUIT, SHOE);
      at([0, 0, b], null, () => {
        torso(SUIT, suit, 11, 14.4, 8.4, 7);
        stamp([3.4, 7.6, 21], ["W"], { W: WHITE }, 4);
        stamp([2.6, 8.4, 14.6], ["y"], { y: GOLD[3] }, 4);
        // 腕を振る右手
        arm([-8, 0, 22.4], [-11.4, s * 3, 17.6], [-12, s * 7, 14], SUIT, SKIN);
        // 鞄を持つ左手
        const hy = 1 - s * 3.6;
        arm([8, 0, 22.4], [12.4, hy * 0.4, 17.4], [13.8, hy, 13.4], SUIT, SKIN);
        cap([13.4, hy - 0.2, 15], [13.7, hy, 13.8], 2.9, 2.9, WHT);
        grp(() => {
          box([14.4, hy, 6.6], [2.8, 7, 4.8], BAG, (x, y, z) => {
            if (Math.abs(z - 1.6) < 0.7) return ramp("#6c3a20");
            if (x > 0 && Math.abs(y) < 1.6 && z > -0.4 && z < 3) return GOLD;
            return BAG;
          });
          path([[14.4, hy - 3, 11.4], [14.4, hy - 2.4, 13.6], [14.4, hy + 2.4, 13.6], [14.4, hy + 3, 11.4]], 0.9, 0.9, SHOE);
        });
        ball([14.6, hy, 13.6], 2.5, SKIN);
        at([0, 0.5, 36], rot(0.12), () => {
          head([0, 0, 0], HR, SKIN, HAIR, { shine: [HAIR[3], HAIR[3], HAIR[4], HAIR[4], HAIR[4]], side: 0.12, back: -0.5, top: u => 0.4 + 0.2 * Math.max(-0.4, Math.min(1, (u + 0.25) * 1.6)) });
          faceMarks([0, 0, 0], HR, { eyes: t === 26 || t === 27 ? "shut" : "open", brow: HAIR[0], mouth: ["m..m", ".mm."] });
          ball(onHead([0, 0, 0], HR, 0, -0.24), 1.2, SKIN);
          // 七三分けの流れ
          path([[-5, 5, 10], [1, 7.6, 10.6], [8, 5, 8]], 2.8, 1.4, HAIR);
        });
      });
      twinkle(t, 18, [15, 0, 44], hx("#ffd83a"));
      twinkle(t, 40, [-15, 3, 40], hx("#9fe0ff"));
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
return char_office_worker_iso;
},
function(){
const char_farmer_straw_iso = (() => {
  // 麦わら帽の農家　アイソメ立体・12fps・48コマ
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

  const HAIR = ramp("#8a4c26"), SHIRT = ramp("#d83c40"), DENIM = ramp("#3474d0"), STRAW = ramp("#eec04c", 0.48);
  const WOOD = ramp("#c28840"), TOM = ramp("#ea3830"), LEAF = ramp("#3ea048"), BOOT = ramp("#7c4a2a"), GOLD = ramp("#f8c838");
  const HR = [10.8, 10.2, 11];
  const plaid = (x, y, z) => {
    const front = y > 0 && Math.abs(x) < 4.6 && z < 10.5;
    if (z < 4.6 || front) return DENIM;
    if (y > 0 && Math.abs(Math.abs(x) - 4) < 1.1) return DENIM;
    return Math.abs((z % 4) - 2) < 0.5 || Math.abs((Math.abs(x + y * 0.3) % 5) - 2.5) < 0.6 ? ramp("#a82c3c") : SHIRT;
  };
  function scene(t) {
    const sway = wv(t, 24) * 2.4;
    const b = Math.abs(wv(t, 24)) > 0.6 ? 1 : 0;
    at([0, 0, 0], rot(0.34), () => {
      leg(-1, 0, 0, DENIM, BOOT);
      leg(1, 0.5, 0, DENIM, BOOT);
      at([0, 0, b], null, () => {
        torso(SHIRT, plaid, 11, 14, 8.8, 7.2);
        for (const s of [-1, 1]) stamp([s * 4, 7.8, 21.4], ["yy", "yy"], { y: GOLD[3] }, 5);
        // トマトのかご
        at([sway, 13, 6.5], null, () => {
          cone([0, 0, 0], 8, 8.2, 10.4, WOOD, (x, y, z, top) => {
            if (top) return ramp("#6a3c1c");
            const a = Math.atan2(y, x);
            const k = (Math.floor(a * 5.2 + 40) + Math.floor(z / 2.6)) % 2;
            return k ? WOOD : ramp("#94602a");
          });
          const rim = [];
          for (let i = 0; i <= 20; i++) { const a = i * Math.PI / 10; rim.push([Math.cos(a) * 10.4, Math.sin(a) * 10.4, 8.2]); }
          path(rim, 1.5, 1.5, WOOD);
          for (const [x, y, z] of [[-4.6, -3.6, 9.4], [3.6, -4.4, 9.8], [-5.4, 3, 9.2], [4.8, 2.6, 9.4], [0, 4.8, 9], [-0.4, -0.4, 12.6]]) {
            ball([x, y, z], 3.9, TOM);
            stamp([x, y, z + 3.9], ["g.g", ".g."], { g: LEAF[2] }, 2.6);
            stamp([x - 0.6, y + 2.4, z + 2], ["w"], { w: TOM[4] }, 3);
          }
          twinkle(t, 26, [4, 6, 14], hx("#ffd83a"));
        });
        for (const s of [-1, 1]) {
          grp(() => { cap([s * 8, 0, 22], [s * 12.6, 4, 17], 3.2, 2.9, SHIRT); cap([s * 12.6, 4, 17], [s * 11.4 + sway * 0.8, 9, 13.6], 2.5, 2.3, TAN); }, 2);
          ball([s * 10.8 + sway, 12, 12.8], 3, TAN);
        }
        at([0, 0.5, 35.4], rot(0.14), () => {
          head([0, 0, 0], HR, TAN, HAIR, { shine: null, side: -0.2, back: -0.6, top: u => 0.36 + 0.18 * Math.abs(Math.sin(u * 5)) });
          const open = t >= 30 && t < 36;
          faceMarks([0, 0, 0], HR, { eyes: open ? "open" : "joy", mouth: ["mWWWm", "mtttm", ".mmm."] });
          ball(onHead([0, 0, 0], HR, 0, -0.24), 1.3, TAN);
          // 麦わら帽子
          cone([0, -2.4, 7.2], 1.6, 15.6, 15, STRAW, (x, y, z, top) => {
            const r = Math.hypot(x, y);
            return top && (Math.abs(r - 12.8) < 0.6 || Math.abs(r - 15) < 0.5) ? ramp("#c89430") : STRAW;
          });
          ell([0, -2.4, 9], [9.4, 9.4, 7], STRAW, (u, v, w) => {
            if (w < 0.08) return null;
            if (w < 0.38) return ramp("#d83c40");
            return Math.abs(Math.sin(u * 11) * Math.sin(v * 11)) > 0.72 ? ramp("#c89430") : STRAW;
          });
          twinkle(t, 6, [-7, 7, 14], hx("#ffd83a"));
          twinkle(t, 40, [9, -4, 14], hx("#ffd83a"));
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
return char_farmer_straw_iso;
},
function(){
const char_fisherman_rod_iso = (() => {
  // 釣り好きのおじさん　アイソメ立体・12fps・48コマ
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

  const SHIRT = ramp("#6c94b8"), VEST = ramp("#d8b47c", 0.46), PANT = ramp("#667a46"), BOOT = ramp("#2e6a48");
  const HAT = ramp("#dcc08c", 0.46), BAND = ramp("#566c40"), HAIR = ramp("#b8bccc", 0.42), ROD = ramp("#b0702e");
  const RED = ramp("#e23a3a"), WHT = ramp("#f4f6ff", 0.3), PAIL = ramp("#3a80d8"), FISH = ramp("#f4881c"), SEA = ramp("#60c0f0", 0.4);
  const REEL = ramp("#a4aec8"), HR = [10.6, 10, 10.8];
  const vest = (x, y, z) => {
    if (y > 0 && Math.abs(x) < 2.4) return SHIRT;
    if (y > 0 && z > 2 && z < 6.4 && Math.abs(Math.abs(x) - 5.4) < 2) return z > 5.2 ? ramp("#a07c4c") : ramp("#c09a62");
    return z < 1.6 ? ramp("#6a4a2c") : VEST;
  };
  function scene(t) {
    OX = 37; OY = 64;
    const bend = Math.min(1, pulse(t, 10, 15, 20, 26) + 0.7 * pulse(t, 28, 31, 34, 40));
    const b = t % 24 < 12 ? 0 : 1;
    at([0, 0, 0], rot(0.3), () => {
      leg(-1, -0.6, 0, PANT, BOOT);
      leg(1, 1.4, 0, PANT, BOOT);
      at([0, 0, b], null, () => {
        torso(VEST, vest, 11, 14, 8.6, 7.2);
        // 竿（先が大きくしなる）
        const P0 = [1, 7, 13], P1 = [17, 5, 40 - 3 * bend], P2 = [25 + bend * 2, 3, 47 - 15 * bend];
        const pts = [];
        for (let i = 0; i <= 12; i++) {
          const k = i / 12, j = 1 - k;
          pts.push([0, 1, 2].map(n => j * j * P0[n] + 2 * j * k * P1[n] + k * k * P2[n]));
        }
        path(pts, 1.4, 0.6, ROD);
        ball([5.4, 8, 17.6], 2.6, REEL);
        stamp([6.6, 9.4, 18.6], ["W"], { W: WHITE }, 4);
        arm([-8, 0, 22], [-9, 6, 15], [-1, 9.4, 14], SHIRT, TAN);
        arm([8, 0, 22], [13, 4, 17], [9, 7.6, 21.6], SHIRT, TAN);
        at([0, 0.5, 35], rot(0.16), () => {
          head([0, 0, 0], HR, TAN, HAIR, { shine: null, side: -0.2, back: -0.65, top: u => (Math.abs(u) > 0.7 ? -0.1 : 0.62) });
          const open = t >= 12 && t < 24;
          faceMarks([0, 0, 0], HR, { eyes: open ? "open" : "joy", mouth: null });
          for (const s of [-1, 1]) {
            path([[0, 10.4, -3.6], [s * 4, 10.2, -4.4], [s * 6.8, 8.8, -6.2]], 2, 0.8, HAIR);
            cap(onHead([0, 0, 0], HR, s * 0.25, 0.18), onHead([0, 0, 0], HR, s * 0.68, 0.2), 1, 0.8, HAIR);
          }
          ball([0, 10.6, -1.8], 2.3, TAN);
          stamp([0, 9.6, -6.6], ["mm"], { m: LIP }, 4);
          // 釣り帽子
          cone([0, -1.6, 6], 2.6, 13.6, 11, HAT);
          cone([0, -1.6, 8.4], 5.4, 9.6, 7.4, HAT, (x, y, z) => (z < 2 ? BAND : HAT));
          stamp([-2.4, 7.6, 10], ["rr", "rr"], { r: RED[3] }, 5);
          stamp([2.4, 7.6, 10], ["y"], { y: hx("#ffd844") }, 5);
        });
      });
      // 糸とウキ
      const tip = [25 + bend * 2, 3, 47 - 15 * bend + b];
      const bob = [25, 6, 14 - 7 * bend + wv(t, 12)];
      line(tip, [bob[0], bob[1], bob[2] + 3], hx("#6a70a0"), 2);
      ell(bob, [3.4, 3.4, 4], WHT, (u, v, w) => (w > 0.05 ? RED : WHT));
      for (let i = 0; i < 2; i++) {
        const a = (t + i * 6) % 12;
        const p = scr([25, 6, 10]);
        marks.push([1, [p[0] - 4 - a * 0.4, p[1] + 1 + i, 99], [p[0] - 2, p[1] + 2 + i, 99], SEA[2 + i], 99]);
        marks.push([1, [p[0] + 2, p[1] + 2 + i, 99], [p[0] + 4 + a * 0.4, p[1] + 1 + i, 99], SEA[2 + i], 99]);
      }
      if (bend > 0.4) {
        const k = t % 4, p = scr(bob);
        for (const [dx, dy] of [[-5, 1], [5, 0], [-3, -4], [4, -5]]) marks.push([2, Math.round(p[0] + dx * (1 + k * 0.2)), Math.round(p[1] + dy - k), 1, SEA[2]]);
      }
      // 魚の入ったバケツ
      at([-14, 4, 0], null, () => {
        cone([0, 0, 0], 11, 6, 7.4, PAIL, (x, y, z, top) => (top ? SEA : z > 9.2 || (z > 3 && z < 4.6) ? ramp("#9cc8f8") : PAIL));
        const fl = wv(t, 12) * 2;
        grp(() => {
          ell([1, 0, 11], [2.6, 2.6, 3.4], FISH);
          tri([1, 0, 13], [-3 + fl, 3, 20], [1, -1, 16.4], FISH);
          tri([1, 0, 13], [6 + fl, -3, 19], [1, -1, 16.4], FISH);
        });
      });
      twinkle(t, 17, [27, 6, 20], hx("#6ad0ff"));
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
return char_fisherman_rod_iso;
}
]);
