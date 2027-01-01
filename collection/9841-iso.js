window.pixelBatch("9841-iso",[
function(){
const veh_excavator_yellow_iso = (() => {
  // 黄色いショベルカー　12fps・36コマ（アイソメトリック立体）
  const N = 36, OX = 37, OY = 53, K = 0.92;
  // 2:1アイソメ投影: sx = OX + x - y, sy = OY + (x + y) / 2 - z。画素ごとに視線(1,1,1)と立体の交点を求める
  const SIZE = 80, AREA = SIZE * SIZE, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(SIZE, SIZE);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(AREA), low = new Uint32Array(AREA), dep = new Float32Array(AREA);
  const ids = new Int32Array(AREA), rim = new Uint8Array(AREA);
  const AX = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  let uid = 0, group = 0, hard = 1, M = null, over = [];

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function hex(h) { const c = rgb(h); return pack(c[0], c[1], c[2]); }
  function tone(h) {
    const b = rgb(h), D = [44, 16, 70], L = [255, 250, 220];
    const mix = (t, k) => pack(...b.map((v, i) => Math.round(v + (t[i] - v) * k)));
    return [mix(D, 0.56), mix(D, 0.28), mix(D, 0), mix(L, 0.24), mix(L, 0.52)];
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = a => mul(a, 1 / (Math.hypot(a[0], a[1], a[2]) || 1));

  function V(v) { return M ? [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]] : v; }
  function P(p) { return M ? add(V(p), [M[9], M[10], M[11]]) : p; }
  function spin(axis, a) {
    const [x, y, z] = norm(axis), c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // pivotを中心にaxisまわりへang回してからmoveだけ移動
  function pose(move, axis, ang, pivot, fn) {
    const prev = M, R = spin(axis, ang), p = pivot;
    const rp = [R[0] * p[0] + R[1] * p[1] + R[2] * p[2], R[3] * p[0] + R[4] * p[1] + R[5] * p[2], R[6] * p[0] + R[7] * p[1] + R[8] * p[2]];
    const T = add(sub(p, rp), move);
    if (prev) {
      const Q = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) Q.push(prev[r * 3] * R[c] + prev[r * 3 + 1] * R[3 + c] + prev[r * 3 + 2] * R[6 + c]);
      M = Q.concat(P(T));
    } else M = R.concat(T);
    fn();
    M = prev;
  }
  function grp(fn) { const g = group; group = g || ++uid; fn(); group = g; }
  function soft(fn) { const h = hard; hard = 0; fn(); hard = h; }

  function plot(i, d, mat, a, b, c, nx, ny, nz, f) {
    if (d <= dep[i]) return;
    const r = typeof mat === "function" ? mat(a, b, c, f) : mat;
    if (!r) return;
    const l = -0.26 * nx + 0.5 * ny + 0.82 * nz;
    dep[i] = d; low[i] = r[0]; ids[i] = group || uid; rim[i] = hard;
    col[i] = r[l > 0.95 ? 4 : l > 0.68 ? 3 : l > 0.2 ? 2 : l > -0.36 ? 1 : 0];
  }
  function each(x0, x1, y0, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(SIZE - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(SIZE - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5 - OX) / K, Y = (y + 0.5 - OY) / K;
        fn(y * SIZE + x, Y + X * 0.5, Y - X * 0.5, x, y);
      }
    }
  }

  // だ円体（axで傾けられる）。模様の座標は各軸の -1..1
  function ell(c, r, mat, ax) {
    uid++;
    c = P(c);
    const [e, f, g] = (ax || AX).map(V);
    const [p, q, s] = typeof r === "number" ? [r, r, r] : r;
    const wx = Math.hypot(p * (e[0] - e[1]), q * (f[0] - f[1]), s * (g[0] - g[1]));
    const wy = Math.hypot(p * ((e[0] + e[1]) / 2 - e[2]), q * ((f[0] + f[1]) / 2 - f[2]), s * ((g[0] + g[1]) / 2 - g[2]));
    const sx = OX + K * (c[0] - c[1]), sy = OY + K * ((c[0] + c[1]) / 2 - c[2]);
    const du = (e[0] + e[1] + e[2]) / p, dv = (f[0] + f[1] + f[2]) / q, dw = (g[0] + g[1] + g[2]) / s;
    const A = du * du + dv * dv + dw * dw;
    each(sx - K * wx, sx + K * wx, sy - K * wy, sy + K * wy, (i, X0, Y0) => {
      const ox = X0 - c[0], oy = Y0 - c[1], oz = -c[2];
      const u = (ox * e[0] + oy * e[1] + oz * e[2]) / p, v = (ox * f[0] + oy * f[1] + oz * f[2]) / q, w = (ox * g[0] + oy * g[1] + oz * g[2]) / s;
      const B = u * du + v * dv + w * dw, D = B * B - A * (u * u + v * v + w * w - 1);
      if (D < 0) return;
      const t = (Math.sqrt(D) - B) / A, a = u + t * du, b = v + t * dv, k = w + t * dw;
      const na = a / p, nb = b / q, nc = k / s;
      const nx = na * e[0] + nb * f[0] + nc * g[0], ny = na * e[1] + nb * f[1] + nc * g[1], nz = na * e[2] + nb * f[2] + nc * g[2];
      const len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      plot(i, X0 + Y0 + 3 * t, mat, a, b, k, nx / len, ny / len, nz / len);
    });
  }

  // AからBへの円柱・円すい台。模様は(周の角度, 軸方向の距離, 端面なら半径比/側面は-1)
  function cyl(A, B, ra, rb, mat) {
    uid++;
    A = P(A); B = P(B);
    const d = sub(B, A), h = Math.hypot(d[0], d[1], d[2]), w = mul(d, 1 / h), k = (rb - ra) / h;
    const p1 = norm(cross(w, Math.abs(w[2]) > 0.95 ? [1, 0, 0] : [0, 0, 1])), p2 = cross(w, p1);
    const da = w[0] + w[1] + w[2], dp = [1 - da * w[0], 1 - da * w[1], 1 - da * w[2]];
    const ends = [[A, ra], [B, rb]].map(([p, r]) => [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) / 2 - p[2]), K * r * 1.42 + 1, K * r * 1.23 + 1]);
    const a = dot(dp, dp) - k * k * da * da;
    each(Math.min(ends[0][0] - ends[0][2], ends[1][0] - ends[1][2]), Math.max(ends[0][0] + ends[0][2], ends[1][0] + ends[1][2]),
      Math.min(ends[0][1] - ends[0][3], ends[1][1] - ends[1][3]), Math.max(ends[0][1] + ends[0][3], ends[1][1] + ends[1][3]), (i, X0, Y0) => {
        const q = [X0 - A[0], Y0 - A[1], -A[2]], qa = dot(q, w), qp = [q[0] - qa * w[0], q[1] - qa * w[1], q[2] - qa * w[2]];
        const gr = ra + k * qa, b = dot(qp, dp) - k * da * gr, D = b * b - a * (dot(qp, qp) - gr * gr);
        let lo = -1e9, hi = 1e9, s, cap = false;
        if (Math.abs(da) > 1e-6) { lo = -qa / da; hi = (h - qa) / da; if (lo > hi) { const m = lo; lo = hi; hi = m; } }
        else if (qa < 0 || qa > h) return;
        if (a > 1e-9) {
          if (D < 0) return;
          const r1 = (-b - Math.sqrt(D)) / a, r2 = (-b + Math.sqrt(D)) / a;
          if (hi <= r2) { if (hi < r1) return; s = hi; cap = true; } else { if (r2 < lo) return; s = r2; }
        } else {
          if (D < 0) { s = hi; cap = true; }
          else {
            const r1 = (-b + Math.sqrt(D)) / a, r2 = (-b - Math.sqrt(D)) / a;
            if (hi >= r2 || hi <= r1) { s = hi; cap = true; } else if (r1 >= lo) s = r1; else return;
          }
        }
        const z = qa + s * da, rv = [qp[0] + s * dp[0], qp[1] + s * dp[1], qp[2] + s * dp[2]], rl = Math.sqrt(rv[0] * rv[0] + rv[1] * rv[1] + rv[2] * rv[2]) || 1e-6;
        let nx, ny, nz;
        if (cap) { const sg = da > 0 ? 1 : -1; nx = sg * w[0]; ny = sg * w[1]; nz = sg * w[2]; }
        else { nx = rv[0] / rl - k * w[0]; ny = rv[1] / rl - k * w[1]; nz = rv[2] / rl - k * w[2]; const m = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; nx /= m; ny /= m; nz /= m; }
        plot(i, X0 + Y0 + 3 * s, mat, Math.atan2(dot(rv, p2), dot(rv, p1)), z, cap ? rl / ((z > h / 2 ? rb : ra) || 1) : -1, nx, ny, nz);
      });
  }

  // 凸多角形の角柱。模様は(u, v, w, 面番号: -1は手前側の端面, -2は奥側)
  function prism(O, ax, pts, w0, w1, mat) {
    uid++;
    const U = V(ax[0]), W = V(ax[2]), T = V(ax[1]);
    O = P(O);
    let area = 0;
    pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
    const at = (u, v, w) => add(O, add(mul(U, u), add(mul(T, v), mul(W, w))));
    const planes = pts.map((p, i) => {
      const q = pts[(i + 1) % pts.length], sg = area > 0 ? 1 : -1;
      const n = norm(add(mul(U, (q[1] - p[1]) * sg), mul(T, (p[0] - q[0]) * sg)));
      return [n[0], n[1], n[2], dot(n, at(p[0], p[1], 0)), i];
    });
    planes.push([W[0], W[1], W[2], dot(W, at(0, 0, w1)), -1]);
    planes.push([-W[0], -W[1], -W[2], -dot(W, at(0, 0, w0)), -2]);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of pts) for (const w of [w0, w1]) {
      const v = at(p[0], p[1], w), x = OX + K * (v[0] - v[1]), y = OY + K * ((v[0] + v[1]) / 2 - v[2]);
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    each(x0, x1, y0, y1, (i, X0, Y0) => {
      let lo = -1e9, hi = 1e9, hit = null;
      for (const L of planes) {
        const den = L[0] + L[1] + L[2], num = L[3] - L[0] * X0 - L[1] * Y0;
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; hit = L; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return;
      }
      if (!hit || hi < lo) return;
      const r = [X0 + hi - O[0], Y0 + hi - O[1], hi - O[2]];
      plot(i, X0 + Y0 + 3 * hi, mat, dot(r, U), dot(r, T), dot(r, W), hit[0], hit[1], hit[2], hit[4]);
    });
  }
  // box: 面番号 1=右面(+x) 2=左面(+y) -1=上面
  function box(x0, x1, y0, y1, z0, z1, mat) { prism([0, 0, 0], AX, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], z0, z1, mat); }
  // xz面の形をy方向に厚みづけ（模様は x, z, y）
  function sideSlab(y0, y1, pts, mat) { prism([0, 0, 0], [[1, 0, 0], [0, 0, 1], [0, 1, 0]], pts, y0, y1, mat); }

  // 曲面: fn(u, v) が3D点を返す。表裏はdu×dvの向きで決まる
  function surf(fn, nu, nv, mat, back) {
    uid++;
    const pts = [], nrm = [], row = nu + 1;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) pts.push(P(fn(i / nu, j / nv)));
    for (let j = 0; j <= nv; j++) {
      const cj = Math.max(1, Math.min(nv - 1, j));
      for (let i = 0; i <= nu; i++) {
        const du = sub(pts[cj * row + Math.min(nu, i + 1)], pts[cj * row + Math.max(0, i - 1)]);
        nrm.push(norm(cross(du, sub(pts[(cj + 1) * row + i], pts[(cj - 1) * row + i]))));
      }
    }
    for (let j = 0; j < nv; j++) {
      for (let i = 0; i < nu; i++) {
        const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
        const ua = [i / nu, j / nv], ub = [(i + 1) / nu, j / nv], uc = [i / nu, (j + 1) / nv], ud = [(i + 1) / nu, (j + 1) / nv];
        tri([pts[a], pts[b], pts[d]], [ua, ub, ud], [nrm[a], nrm[b], nrm[d]], mat, back);
        tri([pts[a], pts[d], pts[c]], [ua, ud, uc], [nrm[a], nrm[d], nrm[c]], mat, back);
      }
    }
  }
  function tri(p, uv, n, mat, back) {
    const s = p.map(q => [OX + K * (q[0] - q[1]), OY + K * ((q[0] + q[1]) / 2 - q[2]), q[0] + q[1] + q[2]]);
    const [a, b, c] = s;
    const den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
    if (Math.abs(den) < 1e-6) return;
    each(Math.min(a[0], b[0], c[0]) - 1, Math.max(a[0], b[0], c[0]), Math.min(a[1], b[1], c[1]) - 1, Math.max(a[1], b[1], c[1]), (i, X0, Y0, x, y) => {
      const px = x + 0.5, py = y + 0.5;
      const l = ((b[1] - c[1]) * (px - c[0]) + (c[0] - b[0]) * (py - c[1])) / den;
      const m = ((c[1] - a[1]) * (px - c[0]) + (a[0] - c[0]) * (py - c[1])) / den;
      const k = 1 - l - m;
      if (l < -0.02 || m < -0.02 || k < -0.02) return;
      let nx = l * n[0][0] + m * n[1][0] + k * n[2][0], ny = l * n[0][1] + m * n[1][1] + k * n[2][1], nz = l * n[0][2] + m * n[1][2] + k * n[2][2];
      let side = mat;
      if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; side = back || mat; }
      const len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      plot(i, l * a[2] + m * b[2] + k * c[2], side, Math.max(0, Math.min(1, l * uv[0][0] + m * uv[1][0] + k * uv[2][0])), Math.max(0, Math.min(1, l * uv[0][1] + m * uv[1][1] + k * uv[2][1])), 0, nx / len, ny / len, nz / len);
    });
  }

  // 仕上げ用のドット（輪郭を描いた後に置く）
  function at2(p) { const q = P(p); return [Math.floor(OX + K * (q[0] - q[1])), Math.floor(OY + K * ((q[0] + q[1]) / 2 - q[2])), q[0] + q[1] + q[2]]; }
  function put(x, y, c, d) {
    if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) return;
    const i = y * SIZE + x;
    if (d !== undefined && col[i] && dep[i] > d) return;
    screen[i] = c;
  }
  function pix(x, y, c) { over.push(() => put(Math.round(x), Math.round(y), c)); }
  function spot(p, c, bias = 2, dx = 0, dy = 0) { const s = at2(p); over.push(() => put(s[0] + dx, s[1] + dy, c, s[2] + bias)); }
  function line3(p, q, c, bias = 2) {
    const a = at2(p), b = at2(q), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
    over.push(() => { for (let i = 0; i <= n; i++) put(Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c, a[2] + (b[2] - a[2]) * i / n + bias); });
  }
  function stamp(p, rows, pal, bias = 4, dx = 0, dy = 0) {
    const s = at2(p);
    over.push(() => rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(s[0] + dx - (row.length >> 1) + i, s[1] + dy - (rows.length >> 1) + j, pal[row[i]], s[2] + bias);
    }));
  }
  // きらめき（十字の星）
  function star(x, y, r, c) {
    if (r < 1) return;
    over.push(() => {
      for (let k = 1; k <= r; k++) {
        const q = k === r && r > 1 ? c : WHITE;
        put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
      }
      put(x, y, WHITE);
      if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    });
  }
  function twinkle(t, at, x, y, c, period) { const k = (t - at + period) % period; if (k < 7) star(x, y, [1, 2, 3, 3, 2, 1, 1][k], c); }

  function render(t) {
    col.fill(0); dep.fill(-1e9); ids.fill(0); screen.fill(0);
    uid = 0; group = 0; hard = 1; M = null; over = [];
    scene(t);
    // 手前の部品との境目と、外周の輪郭
    const front = (i, j) => col[j] && ids[j] !== ids[i] && dep[j] > dep[i] + (rim[j] ? 2.4 : 11);
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (col[i]) {
          screen[i] = front(i, i - 1) || front(i, i + 1) || front(i, i - SIZE) || front(i, i + SIZE) ? low[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE]) screen[i] = OUT;
      }
    }
    for (const f of over) f();
    return screen.slice();
  }
  const cache = [];

  const yel = tone("#f4b41c"), yel2 = tone("#de9610"), iron = tone("#4a4656"), black = tone("#3a3545"), arm = tone("#4d485c"), steel = tone("#939ab0"), glass = tone("#4f9fe0"), shine = flat("#c9efff"), lamp = tone("#ff7a2e"), smoke = tone("#c9cbda"), tread = tone("#5d5766");
  function scene(t) {
    const w = t / N * TAU;
    // 左右のキャタピラ
    for (const [y0, y1] of [[-14, -7], [5, 12]]) {
      sideSlab(y0, y1, [[-19, 3], [-16, 0], [11, 0], [14, 3], [14, 6], [11, 9], [-16, 9], [-19, 6]], (x, z, y, f) => {
        if (f === -1) {
          if (z < 1.7 || z > 7.3 || x < -17 || x > 12) return ((Math.floor(x + z) % 3) + 3) % 3 ? tread : black;
          for (const cx of [-13, -5.5, 2, 8.5]) { const r = Math.hypot(x - cx, z - 4.5); if (r < 1.2) return steel; if (r < 3.1) return iron; }
          return black;
        }
        return Math.floor((x - z) / 2.6) & 1 ? tread : black;
      });
    }
    cyl([-3, 0, 8], [-3, 0, 12], 8, 8, black);
    // 旋回ボディと後部の重り
    const deck = (x, y, z, f) => {
      if (f >= 0 && z < 14) return (Math.floor((x - y + z) / 2.5) & 1) ? black : yel;
      if (f >= 0 && y > 9 && x > -13 && x < -5 && z > 15 && z < 18.5) return Math.floor(z) & 1 ? iron : yel2;
      return yel;
    };
    prism([0, 0, 0], AX, [[-14, -11], [7, -11], [7, 11], [-14, 11], [-18, 7], [-18, -7]], 11, 20, deck);
    box(-16, -6, -8, 7, 20, 24, (x, y, z, f) => f === -1 && (Math.floor(x) & 1) && y > -5 && y < 4 ? iron : yel2);
    // 運転席
    const cab = (x, y, z, f) => {
      if (f === 2 && x > -3.8 && x < 3.8 && z > 22 && z < 30) return Math.abs(x + z - 27) < 1 ? shine : glass;
      if (f === 1 && y > -8.6 && y < -0.6 && z > 22 && z < 30) return Math.abs(y + z - 22.5) < 0.9 ? shine : glass;
      return yel;
    };
    box(-5, 5, -10, 1, 20, 32, cab);
    box(-6, 6, -11, 2, 32, 34, yel2);
    ell([-1, -5, 35], [2, 2, 1.8], t % 12 < 6 ? lamp : tone("#a8431f"));
    // 排気管と煙
    cyl([-13, -5, 23], [-13, -5, 32], 1.6, 1.6, iron);
    for (let k = 0; k < 3; k++) {
      const q = (t / N * 2 + k / 3) % 1;
      if (q < 0.86) soft(() => ell([-13 - q * 6, -5, 33 + q * 6], 1.2 + q * 1.8, smoke));
    }
    // アームとバケット
    const a1 = 0.86 + 0.2 * Math.sin(w), a2 = -0.88 + 0.3 * Math.sin(w + 0.7);
    const A = [8, 6, 16], E = [A[0] + 21 * Math.cos(a1), 6, A[2] + 21 * Math.sin(a1)], H = [E[0] + 16 * Math.cos(a2), 6, E[2] + 16 * Math.sin(a2)];
    cyl([11, 8, 14], [(A[0] + E[0]) / 2 + 1, 8, (A[2] + E[2]) / 2 - 1], 1.1, 1.1, steel);
    cyl(A, E, 3, 2.4, arm);
    cyl([E[0] - 2, 8.6, E[2] + 1], [(E[0] + H[0]) / 2, 8.6, (E[2] + H[2]) / 2 + 1], 0.9, 0.9, steel);
    cyl(E, H, 2.5, 1.8, arm);
    for (const p of [A, E, H]) { ell([p[0], p[1] + 1.6, p[2]], 2.3, steel); }
    pose([H[0], 0, H[2]], [0, 1, 0], -0.35 * Math.sin(w + 1.4), [0, 0, 0], () => {
      grp(() => {
        sideSlab(2, 11, [[-2, 1], [2, 2], [6, -2], [6, -8], [1, -8], [-4, -4]], (x, z, y, f) => f === -1 && z > -1 - x * 0.2 ? steel : iron);
        for (const y of [3.5, 6.5, 9.5]) cyl([3.4, y, -8], [4.4, y, -11], 1.2, 0.2, steel);
      });
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return veh_excavator_yellow_iso;
},
function(){
const veh_red_motorcycle_iso = (() => {
  // 赤いオートバイ　12fps・12コマ（アイソメトリック立体）
  const N = 12, OX = 42, OY = 51, K = 0.93;
  // 2:1アイソメ投影: sx = OX + x - y, sy = OY + (x + y) / 2 - z。画素ごとに視線(1,1,1)と立体の交点を求める
  const SIZE = 80, AREA = SIZE * SIZE, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(SIZE, SIZE);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(AREA), low = new Uint32Array(AREA), dep = new Float32Array(AREA);
  const ids = new Int32Array(AREA), rim = new Uint8Array(AREA);
  const AX = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  let uid = 0, group = 0, hard = 1, M = null, over = [];

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function hex(h) { const c = rgb(h); return pack(c[0], c[1], c[2]); }
  function tone(h) {
    const b = rgb(h), D = [44, 16, 70], L = [255, 250, 220];
    const mix = (t, k) => pack(...b.map((v, i) => Math.round(v + (t[i] - v) * k)));
    return [mix(D, 0.56), mix(D, 0.28), mix(D, 0), mix(L, 0.24), mix(L, 0.52)];
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = a => mul(a, 1 / (Math.hypot(a[0], a[1], a[2]) || 1));

  function V(v) { return M ? [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]] : v; }
  function P(p) { return M ? add(V(p), [M[9], M[10], M[11]]) : p; }
  function spin(axis, a) {
    const [x, y, z] = norm(axis), c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // pivotを中心にaxisまわりへang回してからmoveだけ移動
  function pose(move, axis, ang, pivot, fn) {
    const prev = M, R = spin(axis, ang), p = pivot;
    const rp = [R[0] * p[0] + R[1] * p[1] + R[2] * p[2], R[3] * p[0] + R[4] * p[1] + R[5] * p[2], R[6] * p[0] + R[7] * p[1] + R[8] * p[2]];
    const T = add(sub(p, rp), move);
    if (prev) {
      const Q = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) Q.push(prev[r * 3] * R[c] + prev[r * 3 + 1] * R[3 + c] + prev[r * 3 + 2] * R[6 + c]);
      M = Q.concat(P(T));
    } else M = R.concat(T);
    fn();
    M = prev;
  }
  function grp(fn) { const g = group; group = g || ++uid; fn(); group = g; }
  function soft(fn) { const h = hard; hard = 0; fn(); hard = h; }

  function plot(i, d, mat, a, b, c, nx, ny, nz, f) {
    if (d <= dep[i]) return;
    const r = typeof mat === "function" ? mat(a, b, c, f) : mat;
    if (!r) return;
    const l = -0.26 * nx + 0.5 * ny + 0.82 * nz;
    dep[i] = d; low[i] = r[0]; ids[i] = group || uid; rim[i] = hard;
    col[i] = r[l > 0.95 ? 4 : l > 0.68 ? 3 : l > 0.2 ? 2 : l > -0.36 ? 1 : 0];
  }
  function each(x0, x1, y0, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(SIZE - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(SIZE - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5 - OX) / K, Y = (y + 0.5 - OY) / K;
        fn(y * SIZE + x, Y + X * 0.5, Y - X * 0.5, x, y);
      }
    }
  }

  // だ円体（axで傾けられる）。模様の座標は各軸の -1..1
  function ell(c, r, mat, ax) {
    uid++;
    c = P(c);
    const [e, f, g] = (ax || AX).map(V);
    const [p, q, s] = typeof r === "number" ? [r, r, r] : r;
    const wx = Math.hypot(p * (e[0] - e[1]), q * (f[0] - f[1]), s * (g[0] - g[1]));
    const wy = Math.hypot(p * ((e[0] + e[1]) / 2 - e[2]), q * ((f[0] + f[1]) / 2 - f[2]), s * ((g[0] + g[1]) / 2 - g[2]));
    const sx = OX + K * (c[0] - c[1]), sy = OY + K * ((c[0] + c[1]) / 2 - c[2]);
    const du = (e[0] + e[1] + e[2]) / p, dv = (f[0] + f[1] + f[2]) / q, dw = (g[0] + g[1] + g[2]) / s;
    const A = du * du + dv * dv + dw * dw;
    each(sx - K * wx, sx + K * wx, sy - K * wy, sy + K * wy, (i, X0, Y0) => {
      const ox = X0 - c[0], oy = Y0 - c[1], oz = -c[2];
      const u = (ox * e[0] + oy * e[1] + oz * e[2]) / p, v = (ox * f[0] + oy * f[1] + oz * f[2]) / q, w = (ox * g[0] + oy * g[1] + oz * g[2]) / s;
      const B = u * du + v * dv + w * dw, D = B * B - A * (u * u + v * v + w * w - 1);
      if (D < 0) return;
      const t = (Math.sqrt(D) - B) / A, a = u + t * du, b = v + t * dv, k = w + t * dw;
      const na = a / p, nb = b / q, nc = k / s;
      const nx = na * e[0] + nb * f[0] + nc * g[0], ny = na * e[1] + nb * f[1] + nc * g[1], nz = na * e[2] + nb * f[2] + nc * g[2];
      const len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      plot(i, X0 + Y0 + 3 * t, mat, a, b, k, nx / len, ny / len, nz / len);
    });
  }

  // AからBへの円柱・円すい台。模様は(周の角度, 軸方向の距離, 端面なら半径比/側面は-1)
  function cyl(A, B, ra, rb, mat) {
    uid++;
    A = P(A); B = P(B);
    const d = sub(B, A), h = Math.hypot(d[0], d[1], d[2]), w = mul(d, 1 / h), k = (rb - ra) / h;
    const p1 = norm(cross(w, Math.abs(w[2]) > 0.95 ? [1, 0, 0] : [0, 0, 1])), p2 = cross(w, p1);
    const da = w[0] + w[1] + w[2], dp = [1 - da * w[0], 1 - da * w[1], 1 - da * w[2]];
    const ends = [[A, ra], [B, rb]].map(([p, r]) => [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) / 2 - p[2]), K * r * 1.42 + 1, K * r * 1.23 + 1]);
    const a = dot(dp, dp) - k * k * da * da;
    each(Math.min(ends[0][0] - ends[0][2], ends[1][0] - ends[1][2]), Math.max(ends[0][0] + ends[0][2], ends[1][0] + ends[1][2]),
      Math.min(ends[0][1] - ends[0][3], ends[1][1] - ends[1][3]), Math.max(ends[0][1] + ends[0][3], ends[1][1] + ends[1][3]), (i, X0, Y0) => {
        const q = [X0 - A[0], Y0 - A[1], -A[2]], qa = dot(q, w), qp = [q[0] - qa * w[0], q[1] - qa * w[1], q[2] - qa * w[2]];
        const gr = ra + k * qa, b = dot(qp, dp) - k * da * gr, D = b * b - a * (dot(qp, qp) - gr * gr);
        let lo = -1e9, hi = 1e9, s, cap = false;
        if (Math.abs(da) > 1e-6) { lo = -qa / da; hi = (h - qa) / da; if (lo > hi) { const m = lo; lo = hi; hi = m; } }
        else if (qa < 0 || qa > h) return;
        if (a > 1e-9) {
          if (D < 0) return;
          const r1 = (-b - Math.sqrt(D)) / a, r2 = (-b + Math.sqrt(D)) / a;
          if (hi <= r2) { if (hi < r1) return; s = hi; cap = true; } else { if (r2 < lo) return; s = r2; }
        } else {
          if (D < 0) { s = hi; cap = true; }
          else {
            const r1 = (-b + Math.sqrt(D)) / a, r2 = (-b - Math.sqrt(D)) / a;
            if (hi >= r2 || hi <= r1) { s = hi; cap = true; } else if (r1 >= lo) s = r1; else return;
          }
        }
        const z = qa + s * da, rv = [qp[0] + s * dp[0], qp[1] + s * dp[1], qp[2] + s * dp[2]], rl = Math.sqrt(rv[0] * rv[0] + rv[1] * rv[1] + rv[2] * rv[2]) || 1e-6;
        let nx, ny, nz;
        if (cap) { const sg = da > 0 ? 1 : -1; nx = sg * w[0]; ny = sg * w[1]; nz = sg * w[2]; }
        else { nx = rv[0] / rl - k * w[0]; ny = rv[1] / rl - k * w[1]; nz = rv[2] / rl - k * w[2]; const m = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; nx /= m; ny /= m; nz /= m; }
        plot(i, X0 + Y0 + 3 * s, mat, Math.atan2(dot(rv, p2), dot(rv, p1)), z, cap ? rl / ((z > h / 2 ? rb : ra) || 1) : -1, nx, ny, nz);
      });
  }

  // 凸多角形の角柱。模様は(u, v, w, 面番号: -1は手前側の端面, -2は奥側)
  function prism(O, ax, pts, w0, w1, mat) {
    uid++;
    const U = V(ax[0]), W = V(ax[2]), T = V(ax[1]);
    O = P(O);
    let area = 0;
    pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
    const at = (u, v, w) => add(O, add(mul(U, u), add(mul(T, v), mul(W, w))));
    const planes = pts.map((p, i) => {
      const q = pts[(i + 1) % pts.length], sg = area > 0 ? 1 : -1;
      const n = norm(add(mul(U, (q[1] - p[1]) * sg), mul(T, (p[0] - q[0]) * sg)));
      return [n[0], n[1], n[2], dot(n, at(p[0], p[1], 0)), i];
    });
    planes.push([W[0], W[1], W[2], dot(W, at(0, 0, w1)), -1]);
    planes.push([-W[0], -W[1], -W[2], -dot(W, at(0, 0, w0)), -2]);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of pts) for (const w of [w0, w1]) {
      const v = at(p[0], p[1], w), x = OX + K * (v[0] - v[1]), y = OY + K * ((v[0] + v[1]) / 2 - v[2]);
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    each(x0, x1, y0, y1, (i, X0, Y0) => {
      let lo = -1e9, hi = 1e9, hit = null;
      for (const L of planes) {
        const den = L[0] + L[1] + L[2], num = L[3] - L[0] * X0 - L[1] * Y0;
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; hit = L; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return;
      }
      if (!hit || hi < lo) return;
      const r = [X0 + hi - O[0], Y0 + hi - O[1], hi - O[2]];
      plot(i, X0 + Y0 + 3 * hi, mat, dot(r, U), dot(r, T), dot(r, W), hit[0], hit[1], hit[2], hit[4]);
    });
  }
  // box: 面番号 1=右面(+x) 2=左面(+y) -1=上面
  function box(x0, x1, y0, y1, z0, z1, mat) { prism([0, 0, 0], AX, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], z0, z1, mat); }
  // xz面の形をy方向に厚みづけ（模様は x, z, y）
  function sideSlab(y0, y1, pts, mat) { prism([0, 0, 0], [[1, 0, 0], [0, 0, 1], [0, 1, 0]], pts, y0, y1, mat); }

  // 曲面: fn(u, v) が3D点を返す。表裏はdu×dvの向きで決まる
  function surf(fn, nu, nv, mat, back) {
    uid++;
    const pts = [], nrm = [], row = nu + 1;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) pts.push(P(fn(i / nu, j / nv)));
    for (let j = 0; j <= nv; j++) {
      const cj = Math.max(1, Math.min(nv - 1, j));
      for (let i = 0; i <= nu; i++) {
        const du = sub(pts[cj * row + Math.min(nu, i + 1)], pts[cj * row + Math.max(0, i - 1)]);
        nrm.push(norm(cross(du, sub(pts[(cj + 1) * row + i], pts[(cj - 1) * row + i]))));
      }
    }
    for (let j = 0; j < nv; j++) {
      for (let i = 0; i < nu; i++) {
        const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
        const ua = [i / nu, j / nv], ub = [(i + 1) / nu, j / nv], uc = [i / nu, (j + 1) / nv], ud = [(i + 1) / nu, (j + 1) / nv];
        tri([pts[a], pts[b], pts[d]], [ua, ub, ud], [nrm[a], nrm[b], nrm[d]], mat, back);
        tri([pts[a], pts[d], pts[c]], [ua, ud, uc], [nrm[a], nrm[d], nrm[c]], mat, back);
      }
    }
  }
  function tri(p, uv, n, mat, back) {
    const s = p.map(q => [OX + K * (q[0] - q[1]), OY + K * ((q[0] + q[1]) / 2 - q[2]), q[0] + q[1] + q[2]]);
    const [a, b, c] = s;
    const den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
    if (Math.abs(den) < 1e-6) return;
    each(Math.min(a[0], b[0], c[0]) - 1, Math.max(a[0], b[0], c[0]), Math.min(a[1], b[1], c[1]) - 1, Math.max(a[1], b[1], c[1]), (i, X0, Y0, x, y) => {
      const px = x + 0.5, py = y + 0.5;
      const l = ((b[1] - c[1]) * (px - c[0]) + (c[0] - b[0]) * (py - c[1])) / den;
      const m = ((c[1] - a[1]) * (px - c[0]) + (a[0] - c[0]) * (py - c[1])) / den;
      const k = 1 - l - m;
      if (l < -0.02 || m < -0.02 || k < -0.02) return;
      let nx = l * n[0][0] + m * n[1][0] + k * n[2][0], ny = l * n[0][1] + m * n[1][1] + k * n[2][1], nz = l * n[0][2] + m * n[1][2] + k * n[2][2];
      let side = mat;
      if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; side = back || mat; }
      const len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      plot(i, l * a[2] + m * b[2] + k * c[2], side, Math.max(0, Math.min(1, l * uv[0][0] + m * uv[1][0] + k * uv[2][0])), Math.max(0, Math.min(1, l * uv[0][1] + m * uv[1][1] + k * uv[2][1])), 0, nx / len, ny / len, nz / len);
    });
  }

  // 仕上げ用のドット（輪郭を描いた後に置く）
  function at2(p) { const q = P(p); return [Math.floor(OX + K * (q[0] - q[1])), Math.floor(OY + K * ((q[0] + q[1]) / 2 - q[2])), q[0] + q[1] + q[2]]; }
  function put(x, y, c, d) {
    if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) return;
    const i = y * SIZE + x;
    if (d !== undefined && col[i] && dep[i] > d) return;
    screen[i] = c;
  }
  function pix(x, y, c) { over.push(() => put(Math.round(x), Math.round(y), c)); }
  function spot(p, c, bias = 2, dx = 0, dy = 0) { const s = at2(p); over.push(() => put(s[0] + dx, s[1] + dy, c, s[2] + bias)); }
  function line3(p, q, c, bias = 2) {
    const a = at2(p), b = at2(q), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
    over.push(() => { for (let i = 0; i <= n; i++) put(Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c, a[2] + (b[2] - a[2]) * i / n + bias); });
  }
  function stamp(p, rows, pal, bias = 4, dx = 0, dy = 0) {
    const s = at2(p);
    over.push(() => rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(s[0] + dx - (row.length >> 1) + i, s[1] + dy - (rows.length >> 1) + j, pal[row[i]], s[2] + bias);
    }));
  }
  // きらめき（十字の星）
  function star(x, y, r, c) {
    if (r < 1) return;
    over.push(() => {
      for (let k = 1; k <= r; k++) {
        const q = k === r && r > 1 ? c : WHITE;
        put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
      }
      put(x, y, WHITE);
      if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    });
  }
  function twinkle(t, at, x, y, c, period) { const k = (t - at + period) % period; if (k < 7) star(x, y, [1, 2, 3, 3, 2, 1, 1][k], c); }

  function render(t) {
    col.fill(0); dep.fill(-1e9); ids.fill(0); screen.fill(0);
    uid = 0; group = 0; hard = 1; M = null; over = [];
    scene(t);
    // 手前の部品との境目と、外周の輪郭
    const front = (i, j) => col[j] && ids[j] !== ids[i] && dep[j] > dep[i] + (rim[j] ? 2.4 : 11);
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (col[i]) {
          screen[i] = front(i, i - 1) || front(i, i + 1) || front(i, i - SIZE) || front(i, i + SIZE) ? low[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE]) screen[i] = OUT;
      }
    }
    for (const f of over) f();
    return screen.slice();
  }
  const cache = [];

  const red = tone("#e32f33"), black = tone("#332e3c"), tire = tone("#3f3948"), chrome = tone("#b9c3d6"), iron = tone("#6b687c"), lamp = tone("#ffd84a"), amber = tone("#ff9a2a"), glint = flat("#ffffff");
  function wheel(x, t) {
    const ang = t * TAU / 30;
    cyl([x, -3, 11], [x, 3, 11], 11, 11, (th, z, rho) => {
      if (rho < 0) return ((Math.floor((th - ang) * 20 / TAU) % 2) + 2) % 2 ? tire : black;
      if (rho > 0.74) return tire;
      if (rho > 0.6) return chrome;
      if (rho < 0.2) return chrome;
      return ((((th - ang) / TAU * 5) % 1) + 1) % 1 < 0.3 ? chrome : black;
    });
  }
  function scene(t) {
    const bob = t % 4 < 2 ? 0 : 0.9;
    wheel(-18, t); wheel(18, t);
    cyl([-18, 4, 11], [-3, 4, 12], 1.8, 1.8, iron);
    pose([0, 0, bob], [1, 0, 0], 0, [0, 0, 0], () => {
      // エンジンと骨組み
      box(-5, 7, -4, 4, 7, 18, (x, y, z) => z > 12 && Math.floor(z) & 1 ? chrome : iron);
      cyl([1, -4, 10], [1, 6, 10], 4.6, 4.6, (th, z, rho) => rho >= 0 && rho < 0.45 ? chrome : iron);
      cyl([-9, 0, 18], [11, 0, 24], 1.8, 1.8, black);
      cyl([6, 0, 21], [10, 0, 10], 1.5, 1.5, black);
      // マフラー
      cyl([8, 5, 10], [2, 6, 6], 1.4, 1.4, chrome);
      cyl([2, 6, 7], [-9, 6, 15], 1.1, 1.3, chrome);
      cyl([-9, 6, 15], [-24, 6, 23], 1.4, 2, (th, z, rho) => rho >= 0 ? black : z > 3 && z < 5 ? iron : chrome);
      // タンク・シート・テール
      ell([3, 0, 22], [10, 5.8, 5.2], red, [[0.97, 0, 0.24], [0, 1, 0], [-0.24, 0, 0.97]]);
      ell([-8, 0, 20.5], [9.5, 4.6, 2.8], black);
      sideSlab(-3.5, 3.5, [[-24, 25], [-19, 19], [-13, 17], [-11, 20], [-16, 23]], (x, z, y, f) => f === -1 && Math.abs(z - x * -0.5 - 12) < 0.9 ? glint : red);
      box(-26, -23, -2.5, 2.5, 22, 25, amber);
      // 前まわり
      cyl([18, -4.8, 11], [11, -3.6, 29], 1.5, 1.5, chrome);
      surf((u, v) => { const a = 0.55 + u * 2.0; return [18 + 13 * Math.cos(a), -4 + 8 * v, 11 + 13 * Math.sin(a)]; }, 9, 2, red, red);
      cyl([18, 4.8, 11], [11, 3.6, 29], 1.5, 1.5, chrome);
      ell([14, 0, 26], [4, 4.2, 4.2], red);
      ell([17.4, 0, 26], [1.8, 3.3, 3.3], lamp);
      cyl([10, -10, 31], [10, 10, 31], 1.2, 1.2, iron);
      for (const s of [-1, 1]) {
        cyl([10, s * 7, 31], [10, s * 11.5, 31], 2, 2, black);
        cyl([10, s * 6, 31], [9, s * 7.5, 36], 0.8, 0.8, iron);
        ell([9, s * 7.8, 37], [1.6, 2.6, 2], chrome);
      }
      ell([9, 0, 30.5], [2.6, 2.6, 2], black);
    });
    // 走行風
    for (let k = 0; k < 3; k++) {
      const q = (t / 12 + k / 3) % 1, x = -25 - q * 9, z = 20 + k * 7 - (k === 2 ? 14 : 0);
      if (q < 0.8) line3([x, 4, z + 2], [x - 5 + q * 3, 4, z + 2], hex("#7ea8e8"), 40);
    }
    if (t % 12 < 3) spot([18.6, 1, 27], WHITE, 9);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return veh_red_motorcycle_iso;
},
function(){
const veh_electric_scooter_iso = (() => {
  // 電動キックボード　12fps・24コマ（アイソメトリック立体）
  const N = 24, OX = 41, OY = 58, K = 1;
  // 2:1アイソメ投影: sx = OX + x - y, sy = OY + (x + y) / 2 - z。画素ごとに視線(1,1,1)と立体の交点を求める
  const SIZE = 80, AREA = SIZE * SIZE, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(SIZE, SIZE);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(AREA), low = new Uint32Array(AREA), dep = new Float32Array(AREA);
  const ids = new Int32Array(AREA), rim = new Uint8Array(AREA);
  const AX = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  let uid = 0, group = 0, hard = 1, M = null, over = [];

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function hex(h) { const c = rgb(h); return pack(c[0], c[1], c[2]); }
  function tone(h) {
    const b = rgb(h), D = [44, 16, 70], L = [255, 250, 220];
    const mix = (t, k) => pack(...b.map((v, i) => Math.round(v + (t[i] - v) * k)));
    return [mix(D, 0.56), mix(D, 0.28), mix(D, 0), mix(L, 0.24), mix(L, 0.52)];
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = a => mul(a, 1 / (Math.hypot(a[0], a[1], a[2]) || 1));

  function V(v) { return M ? [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]] : v; }
  function P(p) { return M ? add(V(p), [M[9], M[10], M[11]]) : p; }
  function spin(axis, a) {
    const [x, y, z] = norm(axis), c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // pivotを中心にaxisまわりへang回してからmoveだけ移動
  function pose(move, axis, ang, pivot, fn) {
    const prev = M, R = spin(axis, ang), p = pivot;
    const rp = [R[0] * p[0] + R[1] * p[1] + R[2] * p[2], R[3] * p[0] + R[4] * p[1] + R[5] * p[2], R[6] * p[0] + R[7] * p[1] + R[8] * p[2]];
    const T = add(sub(p, rp), move);
    if (prev) {
      const Q = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) Q.push(prev[r * 3] * R[c] + prev[r * 3 + 1] * R[3 + c] + prev[r * 3 + 2] * R[6 + c]);
      M = Q.concat(P(T));
    } else M = R.concat(T);
    fn();
    M = prev;
  }
  function grp(fn) { const g = group; group = g || ++uid; fn(); group = g; }
  function soft(fn) { const h = hard; hard = 0; fn(); hard = h; }

  function plot(i, d, mat, a, b, c, nx, ny, nz, f) {
    if (d <= dep[i]) return;
    const r = typeof mat === "function" ? mat(a, b, c, f) : mat;
    if (!r) return;
    const l = -0.26 * nx + 0.5 * ny + 0.82 * nz;
    dep[i] = d; low[i] = r[0]; ids[i] = group || uid; rim[i] = hard;
    col[i] = r[l > 0.95 ? 4 : l > 0.68 ? 3 : l > 0.2 ? 2 : l > -0.36 ? 1 : 0];
  }
  function each(x0, x1, y0, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(SIZE - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(SIZE - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5 - OX) / K, Y = (y + 0.5 - OY) / K;
        fn(y * SIZE + x, Y + X * 0.5, Y - X * 0.5, x, y);
      }
    }
  }

  // だ円体（axで傾けられる）。模様の座標は各軸の -1..1
  function ell(c, r, mat, ax) {
    uid++;
    c = P(c);
    const [e, f, g] = (ax || AX).map(V);
    const [p, q, s] = typeof r === "number" ? [r, r, r] : r;
    const wx = Math.hypot(p * (e[0] - e[1]), q * (f[0] - f[1]), s * (g[0] - g[1]));
    const wy = Math.hypot(p * ((e[0] + e[1]) / 2 - e[2]), q * ((f[0] + f[1]) / 2 - f[2]), s * ((g[0] + g[1]) / 2 - g[2]));
    const sx = OX + K * (c[0] - c[1]), sy = OY + K * ((c[0] + c[1]) / 2 - c[2]);
    const du = (e[0] + e[1] + e[2]) / p, dv = (f[0] + f[1] + f[2]) / q, dw = (g[0] + g[1] + g[2]) / s;
    const A = du * du + dv * dv + dw * dw;
    each(sx - K * wx, sx + K * wx, sy - K * wy, sy + K * wy, (i, X0, Y0) => {
      const ox = X0 - c[0], oy = Y0 - c[1], oz = -c[2];
      const u = (ox * e[0] + oy * e[1] + oz * e[2]) / p, v = (ox * f[0] + oy * f[1] + oz * f[2]) / q, w = (ox * g[0] + oy * g[1] + oz * g[2]) / s;
      const B = u * du + v * dv + w * dw, D = B * B - A * (u * u + v * v + w * w - 1);
      if (D < 0) return;
      const t = (Math.sqrt(D) - B) / A, a = u + t * du, b = v + t * dv, k = w + t * dw;
      const na = a / p, nb = b / q, nc = k / s;
      const nx = na * e[0] + nb * f[0] + nc * g[0], ny = na * e[1] + nb * f[1] + nc * g[1], nz = na * e[2] + nb * f[2] + nc * g[2];
      const len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      plot(i, X0 + Y0 + 3 * t, mat, a, b, k, nx / len, ny / len, nz / len);
    });
  }

  // AからBへの円柱・円すい台。模様は(周の角度, 軸方向の距離, 端面なら半径比/側面は-1)
  function cyl(A, B, ra, rb, mat) {
    uid++;
    A = P(A); B = P(B);
    const d = sub(B, A), h = Math.hypot(d[0], d[1], d[2]), w = mul(d, 1 / h), k = (rb - ra) / h;
    const p1 = norm(cross(w, Math.abs(w[2]) > 0.95 ? [1, 0, 0] : [0, 0, 1])), p2 = cross(w, p1);
    const da = w[0] + w[1] + w[2], dp = [1 - da * w[0], 1 - da * w[1], 1 - da * w[2]];
    const ends = [[A, ra], [B, rb]].map(([p, r]) => [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) / 2 - p[2]), K * r * 1.42 + 1, K * r * 1.23 + 1]);
    const a = dot(dp, dp) - k * k * da * da;
    each(Math.min(ends[0][0] - ends[0][2], ends[1][0] - ends[1][2]), Math.max(ends[0][0] + ends[0][2], ends[1][0] + ends[1][2]),
      Math.min(ends[0][1] - ends[0][3], ends[1][1] - ends[1][3]), Math.max(ends[0][1] + ends[0][3], ends[1][1] + ends[1][3]), (i, X0, Y0) => {
        const q = [X0 - A[0], Y0 - A[1], -A[2]], qa = dot(q, w), qp = [q[0] - qa * w[0], q[1] - qa * w[1], q[2] - qa * w[2]];
        const gr = ra + k * qa, b = dot(qp, dp) - k * da * gr, D = b * b - a * (dot(qp, qp) - gr * gr);
        let lo = -1e9, hi = 1e9, s, cap = false;
        if (Math.abs(da) > 1e-6) { lo = -qa / da; hi = (h - qa) / da; if (lo > hi) { const m = lo; lo = hi; hi = m; } }
        else if (qa < 0 || qa > h) return;
        if (a > 1e-9) {
          if (D < 0) return;
          const r1 = (-b - Math.sqrt(D)) / a, r2 = (-b + Math.sqrt(D)) / a;
          if (hi <= r2) { if (hi < r1) return; s = hi; cap = true; } else { if (r2 < lo) return; s = r2; }
        } else {
          if (D < 0) { s = hi; cap = true; }
          else {
            const r1 = (-b + Math.sqrt(D)) / a, r2 = (-b - Math.sqrt(D)) / a;
            if (hi >= r2 || hi <= r1) { s = hi; cap = true; } else if (r1 >= lo) s = r1; else return;
          }
        }
        const z = qa + s * da, rv = [qp[0] + s * dp[0], qp[1] + s * dp[1], qp[2] + s * dp[2]], rl = Math.sqrt(rv[0] * rv[0] + rv[1] * rv[1] + rv[2] * rv[2]) || 1e-6;
        let nx, ny, nz;
        if (cap) { const sg = da > 0 ? 1 : -1; nx = sg * w[0]; ny = sg * w[1]; nz = sg * w[2]; }
        else { nx = rv[0] / rl - k * w[0]; ny = rv[1] / rl - k * w[1]; nz = rv[2] / rl - k * w[2]; const m = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; nx /= m; ny /= m; nz /= m; }
        plot(i, X0 + Y0 + 3 * s, mat, Math.atan2(dot(rv, p2), dot(rv, p1)), z, cap ? rl / ((z > h / 2 ? rb : ra) || 1) : -1, nx, ny, nz);
      });
  }

  // 凸多角形の角柱。模様は(u, v, w, 面番号: -1は手前側の端面, -2は奥側)
  function prism(O, ax, pts, w0, w1, mat) {
    uid++;
    const U = V(ax[0]), W = V(ax[2]), T = V(ax[1]);
    O = P(O);
    let area = 0;
    pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
    const at = (u, v, w) => add(O, add(mul(U, u), add(mul(T, v), mul(W, w))));
    const planes = pts.map((p, i) => {
      const q = pts[(i + 1) % pts.length], sg = area > 0 ? 1 : -1;
      const n = norm(add(mul(U, (q[1] - p[1]) * sg), mul(T, (p[0] - q[0]) * sg)));
      return [n[0], n[1], n[2], dot(n, at(p[0], p[1], 0)), i];
    });
    planes.push([W[0], W[1], W[2], dot(W, at(0, 0, w1)), -1]);
    planes.push([-W[0], -W[1], -W[2], -dot(W, at(0, 0, w0)), -2]);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of pts) for (const w of [w0, w1]) {
      const v = at(p[0], p[1], w), x = OX + K * (v[0] - v[1]), y = OY + K * ((v[0] + v[1]) / 2 - v[2]);
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    each(x0, x1, y0, y1, (i, X0, Y0) => {
      let lo = -1e9, hi = 1e9, hit = null;
      for (const L of planes) {
        const den = L[0] + L[1] + L[2], num = L[3] - L[0] * X0 - L[1] * Y0;
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; hit = L; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return;
      }
      if (!hit || hi < lo) return;
      const r = [X0 + hi - O[0], Y0 + hi - O[1], hi - O[2]];
      plot(i, X0 + Y0 + 3 * hi, mat, dot(r, U), dot(r, T), dot(r, W), hit[0], hit[1], hit[2], hit[4]);
    });
  }
  // box: 面番号 1=右面(+x) 2=左面(+y) -1=上面
  function box(x0, x1, y0, y1, z0, z1, mat) { prism([0, 0, 0], AX, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], z0, z1, mat); }
  // xz面の形をy方向に厚みづけ（模様は x, z, y）
  function sideSlab(y0, y1, pts, mat) { prism([0, 0, 0], [[1, 0, 0], [0, 0, 1], [0, 1, 0]], pts, y0, y1, mat); }

  // 曲面: fn(u, v) が3D点を返す。表裏はdu×dvの向きで決まる
  function surf(fn, nu, nv, mat, back) {
    uid++;
    const pts = [], nrm = [], row = nu + 1;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) pts.push(P(fn(i / nu, j / nv)));
    for (let j = 0; j <= nv; j++) {
      const cj = Math.max(1, Math.min(nv - 1, j));
      for (let i = 0; i <= nu; i++) {
        const du = sub(pts[cj * row + Math.min(nu, i + 1)], pts[cj * row + Math.max(0, i - 1)]);
        nrm.push(norm(cross(du, sub(pts[(cj + 1) * row + i], pts[(cj - 1) * row + i]))));
      }
    }
    for (let j = 0; j < nv; j++) {
      for (let i = 0; i < nu; i++) {
        const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
        const ua = [i / nu, j / nv], ub = [(i + 1) / nu, j / nv], uc = [i / nu, (j + 1) / nv], ud = [(i + 1) / nu, (j + 1) / nv];
        tri([pts[a], pts[b], pts[d]], [ua, ub, ud], [nrm[a], nrm[b], nrm[d]], mat, back);
        tri([pts[a], pts[d], pts[c]], [ua, ud, uc], [nrm[a], nrm[d], nrm[c]], mat, back);
      }
    }
  }
  function tri(p, uv, n, mat, back) {
    const s = p.map(q => [OX + K * (q[0] - q[1]), OY + K * ((q[0] + q[1]) / 2 - q[2]), q[0] + q[1] + q[2]]);
    const [a, b, c] = s;
    const den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
    if (Math.abs(den) < 1e-6) return;
    each(Math.min(a[0], b[0], c[0]) - 1, Math.max(a[0], b[0], c[0]), Math.min(a[1], b[1], c[1]) - 1, Math.max(a[1], b[1], c[1]), (i, X0, Y0, x, y) => {
      const px = x + 0.5, py = y + 0.5;
      const l = ((b[1] - c[1]) * (px - c[0]) + (c[0] - b[0]) * (py - c[1])) / den;
      const m = ((c[1] - a[1]) * (px - c[0]) + (a[0] - c[0]) * (py - c[1])) / den;
      const k = 1 - l - m;
      if (l < -0.02 || m < -0.02 || k < -0.02) return;
      let nx = l * n[0][0] + m * n[1][0] + k * n[2][0], ny = l * n[0][1] + m * n[1][1] + k * n[2][1], nz = l * n[0][2] + m * n[1][2] + k * n[2][2];
      let side = mat;
      if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; side = back || mat; }
      const len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      plot(i, l * a[2] + m * b[2] + k * c[2], side, Math.max(0, Math.min(1, l * uv[0][0] + m * uv[1][0] + k * uv[2][0])), Math.max(0, Math.min(1, l * uv[0][1] + m * uv[1][1] + k * uv[2][1])), 0, nx / len, ny / len, nz / len);
    });
  }

  // 仕上げ用のドット（輪郭を描いた後に置く）
  function at2(p) { const q = P(p); return [Math.floor(OX + K * (q[0] - q[1])), Math.floor(OY + K * ((q[0] + q[1]) / 2 - q[2])), q[0] + q[1] + q[2]]; }
  function put(x, y, c, d) {
    if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) return;
    const i = y * SIZE + x;
    if (d !== undefined && col[i] && dep[i] > d) return;
    screen[i] = c;
  }
  function pix(x, y, c) { over.push(() => put(Math.round(x), Math.round(y), c)); }
  function spot(p, c, bias = 2, dx = 0, dy = 0) { const s = at2(p); over.push(() => put(s[0] + dx, s[1] + dy, c, s[2] + bias)); }
  function line3(p, q, c, bias = 2) {
    const a = at2(p), b = at2(q), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
    over.push(() => { for (let i = 0; i <= n; i++) put(Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c, a[2] + (b[2] - a[2]) * i / n + bias); });
  }
  function stamp(p, rows, pal, bias = 4, dx = 0, dy = 0) {
    const s = at2(p);
    over.push(() => rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(s[0] + dx - (row.length >> 1) + i, s[1] + dy - (rows.length >> 1) + j, pal[row[i]], s[2] + bias);
    }));
  }
  // きらめき（十字の星）
  function star(x, y, r, c) {
    if (r < 1) return;
    over.push(() => {
      for (let k = 1; k <= r; k++) {
        const q = k === r && r > 1 ? c : WHITE;
        put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
      }
      put(x, y, WHITE);
      if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    });
  }
  function twinkle(t, at, x, y, c, period) { const k = (t - at + period) % period; if (k < 7) star(x, y, [1, 2, 3, 3, 2, 1, 1][k], c); }

  function render(t) {
    col.fill(0); dep.fill(-1e9); ids.fill(0); screen.fill(0);
    uid = 0; group = 0; hard = 1; M = null; over = [];
    scene(t);
    // 手前の部品との境目と、外周の輪郭
    const front = (i, j) => col[j] && ids[j] !== ids[i] && dep[j] > dep[i] + (rim[j] ? 2.4 : 11);
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (col[i]) {
          screen[i] = front(i, i - 1) || front(i, i + 1) || front(i, i - SIZE) || front(i, i + SIZE) ? low[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE]) screen[i] = OUT;
      }
    }
    for (const f of over) f();
    return screen.slice();
  }
  const cache = [];

  const frame = tone("#3a3a4c"), grip = tone("#27232f"), blue = tone("#1f95f0"), tire = tone("#3b3645"), chrome = tone("#b4bfd4"), red = tone("#ee3b3b"), white = tone("#f4f8ff"), cyan = flat("#8ff6ff");
  function wheel(x, t) {
    const ang = t * TAU / 18;
    cyl([x, -2.8, 7.5], [x, 2.8, 7.5], 7.5, 7.5, (th, z, rho) => {
      if (rho < 0) return ((Math.floor((th - ang) * 14 / TAU) % 2) + 2) % 2 ? tire : grip;
      if (rho > 0.66) return tire;
      if (rho > 0.52) return blue;
      if (rho < 0.26) return chrome;
      return ((((th - ang) / TAU * 3) % 1) + 1) % 1 < 0.34 ? chrome : grip;
    });
  }
  function fender(x, a0, a1) {
    surf((u, v) => { const a = a0 + (a1 - a0) * u; return [x + 9.4 * Math.cos(a), -3.6 + 7.2 * v, 7.5 + 9.4 * Math.sin(a)]; }, 9, 2, blue, blue);
  }
  function scene(t) {
    wheel(-20, t); wheel(20, t);
    fender(-20, 0.5, 2.5); fender(20, 0.75, 2.45);
    // デッキ
    prism([0, 0, 0], AX, [[-15, -4.5], [13, -4.5], [16, 0], [13, 4.5], [-15, 4.5]], 5, 10, (x, y, z, f) => {
      if (f === -1) return y > -3 && y < 3 && x > -12 && x < 11 ? ((Math.floor(x + y) % 3 + 3) % 3 ? grip : frame) : frame;
      return z > 6.4 && z < 8.6 ? blue : frame;
    });
    cyl([-14, 3, 8], [-20, 3, 8], 1.6, 1.6, frame);
    box(-30, -28, -2, 2, 14, 17, t % 12 < 8 ? red : tone("#9a2230"));
    cyl([-29, 0, 15], [-27, 0, 13], 1, 1, frame);
    // フロントと支柱
    for (const s of [-1, 1]) cyl([20, s * 3.6, 7.5], [17, s * 2.6, 19], 1.3, 1.3, chrome);
    cyl([15, 0, 9], [17, 0, 17], 2.6, 2.4, frame);
    cyl([17, 0, 17], [11.5, 0, 45], 2.2, 2, (th, z) => z > 3 && z < 14 ? blue : frame);
    cyl([11.5, -11, 46], [11.5, 11, 46], 1.5, 1.5, frame);
    for (const s of [-1, 1]) {
      cyl([11.5, s * 6.5, 46], [11.5, s * 12, 46], 2.2, 2.2, grip);
      cyl([11.5, s * 12, 46], [11.5, s * 13.4, 46], 2.4, 2.4, blue);
    }
    box(9.5, 13.5, -3, 3, 46, 49, (x, y, z, f) => f === -1 && y > -2 && y < 2 ? cyan : frame);
    // 前ライト
    box(12, 17.5, -3, 3, 35, 41, (x, y, z, f) => f === 1 && y > -2.2 && y < 2.2 && z > 36 && z < 40 ? white : frame);
    const beam = hex("#fff6b0"), k = (t % 12 < 6) ? 0 : 2;
    line3([20, 0, 38], [26 + k, 0, 38], WHITE, 60);
    line3([20, 0, 41], [24 + k, -1, 44], beam, 60);
    line3([20, 0, 35], [24 + k, 1, 33], beam, 60);
    for (let i = 0; i < 2; i++) {
      const q = (t / 12 + i * 0.5) % 1, x = -18 - q * 14;
      if (q < 0.82) line3([x, -2, 22 + i * 9], [x - 7 + q * 4, -2, 22 + i * 9], hex("#4fb2f2"), 40);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return veh_electric_scooter_iso;
},
function(){
const veh_passenger_jet_iso = (() => {
  // 白い旅客機　12fps・36コマ（アイソメトリック立体）
  const N = 36, OX = 43, OY = 46, K = 0.84;
  // 2:1アイソメ投影: sx = OX + x - y, sy = OY + (x + y) / 2 - z。画素ごとに視線(1,1,1)と立体の交点を求める
  const SIZE = 80, AREA = SIZE * SIZE, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(SIZE, SIZE);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(AREA), low = new Uint32Array(AREA), dep = new Float32Array(AREA);
  const ids = new Int32Array(AREA), rim = new Uint8Array(AREA);
  const AX = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  let uid = 0, group = 0, hard = 1, M = null, over = [];

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function hex(h) { const c = rgb(h); return pack(c[0], c[1], c[2]); }
  function tone(h) {
    const b = rgb(h), D = [44, 16, 70], L = [255, 250, 220];
    const mix = (t, k) => pack(...b.map((v, i) => Math.round(v + (t[i] - v) * k)));
    return [mix(D, 0.56), mix(D, 0.28), mix(D, 0), mix(L, 0.24), mix(L, 0.52)];
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = a => mul(a, 1 / (Math.hypot(a[0], a[1], a[2]) || 1));

  function V(v) { return M ? [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]] : v; }
  function P(p) { return M ? add(V(p), [M[9], M[10], M[11]]) : p; }
  function spin(axis, a) {
    const [x, y, z] = norm(axis), c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // pivotを中心にaxisまわりへang回してからmoveだけ移動
  function pose(move, axis, ang, pivot, fn) {
    const prev = M, R = spin(axis, ang), p = pivot;
    const rp = [R[0] * p[0] + R[1] * p[1] + R[2] * p[2], R[3] * p[0] + R[4] * p[1] + R[5] * p[2], R[6] * p[0] + R[7] * p[1] + R[8] * p[2]];
    const T = add(sub(p, rp), move);
    if (prev) {
      const Q = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) Q.push(prev[r * 3] * R[c] + prev[r * 3 + 1] * R[3 + c] + prev[r * 3 + 2] * R[6 + c]);
      M = Q.concat(P(T));
    } else M = R.concat(T);
    fn();
    M = prev;
  }
  function grp(fn) { const g = group; group = g || ++uid; fn(); group = g; }
  function soft(fn) { const h = hard; hard = 0; fn(); hard = h; }

  function plot(i, d, mat, a, b, c, nx, ny, nz, f) {
    if (d <= dep[i]) return;
    const r = typeof mat === "function" ? mat(a, b, c, f) : mat;
    if (!r) return;
    const l = -0.26 * nx + 0.5 * ny + 0.82 * nz;
    dep[i] = d; low[i] = r[0]; ids[i] = group || uid; rim[i] = hard;
    col[i] = r[l > 0.95 ? 4 : l > 0.68 ? 3 : l > 0.2 ? 2 : l > -0.36 ? 1 : 0];
  }
  function each(x0, x1, y0, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(SIZE - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(SIZE - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5 - OX) / K, Y = (y + 0.5 - OY) / K;
        fn(y * SIZE + x, Y + X * 0.5, Y - X * 0.5, x, y);
      }
    }
  }

  // だ円体（axで傾けられる）。模様の座標は各軸の -1..1
  function ell(c, r, mat, ax) {
    uid++;
    c = P(c);
    const [e, f, g] = (ax || AX).map(V);
    const [p, q, s] = typeof r === "number" ? [r, r, r] : r;
    const wx = Math.hypot(p * (e[0] - e[1]), q * (f[0] - f[1]), s * (g[0] - g[1]));
    const wy = Math.hypot(p * ((e[0] + e[1]) / 2 - e[2]), q * ((f[0] + f[1]) / 2 - f[2]), s * ((g[0] + g[1]) / 2 - g[2]));
    const sx = OX + K * (c[0] - c[1]), sy = OY + K * ((c[0] + c[1]) / 2 - c[2]);
    const du = (e[0] + e[1] + e[2]) / p, dv = (f[0] + f[1] + f[2]) / q, dw = (g[0] + g[1] + g[2]) / s;
    const A = du * du + dv * dv + dw * dw;
    each(sx - K * wx, sx + K * wx, sy - K * wy, sy + K * wy, (i, X0, Y0) => {
      const ox = X0 - c[0], oy = Y0 - c[1], oz = -c[2];
      const u = (ox * e[0] + oy * e[1] + oz * e[2]) / p, v = (ox * f[0] + oy * f[1] + oz * f[2]) / q, w = (ox * g[0] + oy * g[1] + oz * g[2]) / s;
      const B = u * du + v * dv + w * dw, D = B * B - A * (u * u + v * v + w * w - 1);
      if (D < 0) return;
      const t = (Math.sqrt(D) - B) / A, a = u + t * du, b = v + t * dv, k = w + t * dw;
      const na = a / p, nb = b / q, nc = k / s;
      const nx = na * e[0] + nb * f[0] + nc * g[0], ny = na * e[1] + nb * f[1] + nc * g[1], nz = na * e[2] + nb * f[2] + nc * g[2];
      const len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      plot(i, X0 + Y0 + 3 * t, mat, a, b, k, nx / len, ny / len, nz / len);
    });
  }

  // AからBへの円柱・円すい台。模様は(周の角度, 軸方向の距離, 端面なら半径比/側面は-1)
  function cyl(A, B, ra, rb, mat) {
    uid++;
    A = P(A); B = P(B);
    const d = sub(B, A), h = Math.hypot(d[0], d[1], d[2]), w = mul(d, 1 / h), k = (rb - ra) / h;
    const p1 = norm(cross(w, Math.abs(w[2]) > 0.95 ? [1, 0, 0] : [0, 0, 1])), p2 = cross(w, p1);
    const da = w[0] + w[1] + w[2], dp = [1 - da * w[0], 1 - da * w[1], 1 - da * w[2]];
    const ends = [[A, ra], [B, rb]].map(([p, r]) => [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) / 2 - p[2]), K * r * 1.42 + 1, K * r * 1.23 + 1]);
    const a = dot(dp, dp) - k * k * da * da;
    each(Math.min(ends[0][0] - ends[0][2], ends[1][0] - ends[1][2]), Math.max(ends[0][0] + ends[0][2], ends[1][0] + ends[1][2]),
      Math.min(ends[0][1] - ends[0][3], ends[1][1] - ends[1][3]), Math.max(ends[0][1] + ends[0][3], ends[1][1] + ends[1][3]), (i, X0, Y0) => {
        const q = [X0 - A[0], Y0 - A[1], -A[2]], qa = dot(q, w), qp = [q[0] - qa * w[0], q[1] - qa * w[1], q[2] - qa * w[2]];
        const gr = ra + k * qa, b = dot(qp, dp) - k * da * gr, D = b * b - a * (dot(qp, qp) - gr * gr);
        let lo = -1e9, hi = 1e9, s, cap = false;
        if (Math.abs(da) > 1e-6) { lo = -qa / da; hi = (h - qa) / da; if (lo > hi) { const m = lo; lo = hi; hi = m; } }
        else if (qa < 0 || qa > h) return;
        if (a > 1e-9) {
          if (D < 0) return;
          const r1 = (-b - Math.sqrt(D)) / a, r2 = (-b + Math.sqrt(D)) / a;
          if (hi <= r2) { if (hi < r1) return; s = hi; cap = true; } else { if (r2 < lo) return; s = r2; }
        } else {
          if (D < 0) { s = hi; cap = true; }
          else {
            const r1 = (-b + Math.sqrt(D)) / a, r2 = (-b - Math.sqrt(D)) / a;
            if (hi >= r2 || hi <= r1) { s = hi; cap = true; } else if (r1 >= lo) s = r1; else return;
          }
        }
        const z = qa + s * da, rv = [qp[0] + s * dp[0], qp[1] + s * dp[1], qp[2] + s * dp[2]], rl = Math.sqrt(rv[0] * rv[0] + rv[1] * rv[1] + rv[2] * rv[2]) || 1e-6;
        let nx, ny, nz;
        if (cap) { const sg = da > 0 ? 1 : -1; nx = sg * w[0]; ny = sg * w[1]; nz = sg * w[2]; }
        else { nx = rv[0] / rl - k * w[0]; ny = rv[1] / rl - k * w[1]; nz = rv[2] / rl - k * w[2]; const m = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; nx /= m; ny /= m; nz /= m; }
        plot(i, X0 + Y0 + 3 * s, mat, Math.atan2(dot(rv, p2), dot(rv, p1)), z, cap ? rl / ((z > h / 2 ? rb : ra) || 1) : -1, nx, ny, nz);
      });
  }

  // 凸多角形の角柱。模様は(u, v, w, 面番号: -1は手前側の端面, -2は奥側)
  function prism(O, ax, pts, w0, w1, mat) {
    uid++;
    const U = V(ax[0]), W = V(ax[2]), T = V(ax[1]);
    O = P(O);
    let area = 0;
    pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
    const at = (u, v, w) => add(O, add(mul(U, u), add(mul(T, v), mul(W, w))));
    const planes = pts.map((p, i) => {
      const q = pts[(i + 1) % pts.length], sg = area > 0 ? 1 : -1;
      const n = norm(add(mul(U, (q[1] - p[1]) * sg), mul(T, (p[0] - q[0]) * sg)));
      return [n[0], n[1], n[2], dot(n, at(p[0], p[1], 0)), i];
    });
    planes.push([W[0], W[1], W[2], dot(W, at(0, 0, w1)), -1]);
    planes.push([-W[0], -W[1], -W[2], -dot(W, at(0, 0, w0)), -2]);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of pts) for (const w of [w0, w1]) {
      const v = at(p[0], p[1], w), x = OX + K * (v[0] - v[1]), y = OY + K * ((v[0] + v[1]) / 2 - v[2]);
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    each(x0, x1, y0, y1, (i, X0, Y0) => {
      let lo = -1e9, hi = 1e9, hit = null;
      for (const L of planes) {
        const den = L[0] + L[1] + L[2], num = L[3] - L[0] * X0 - L[1] * Y0;
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; hit = L; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return;
      }
      if (!hit || hi < lo) return;
      const r = [X0 + hi - O[0], Y0 + hi - O[1], hi - O[2]];
      plot(i, X0 + Y0 + 3 * hi, mat, dot(r, U), dot(r, T), dot(r, W), hit[0], hit[1], hit[2], hit[4]);
    });
  }
  // box: 面番号 1=右面(+x) 2=左面(+y) -1=上面
  function box(x0, x1, y0, y1, z0, z1, mat) { prism([0, 0, 0], AX, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], z0, z1, mat); }
  // xz面の形をy方向に厚みづけ（模様は x, z, y）
  function sideSlab(y0, y1, pts, mat) { prism([0, 0, 0], [[1, 0, 0], [0, 0, 1], [0, 1, 0]], pts, y0, y1, mat); }

  // 曲面: fn(u, v) が3D点を返す。表裏はdu×dvの向きで決まる
  function surf(fn, nu, nv, mat, back) {
    uid++;
    const pts = [], nrm = [], row = nu + 1;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) pts.push(P(fn(i / nu, j / nv)));
    for (let j = 0; j <= nv; j++) {
      const cj = Math.max(1, Math.min(nv - 1, j));
      for (let i = 0; i <= nu; i++) {
        const du = sub(pts[cj * row + Math.min(nu, i + 1)], pts[cj * row + Math.max(0, i - 1)]);
        nrm.push(norm(cross(du, sub(pts[(cj + 1) * row + i], pts[(cj - 1) * row + i]))));
      }
    }
    for (let j = 0; j < nv; j++) {
      for (let i = 0; i < nu; i++) {
        const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
        const ua = [i / nu, j / nv], ub = [(i + 1) / nu, j / nv], uc = [i / nu, (j + 1) / nv], ud = [(i + 1) / nu, (j + 1) / nv];
        tri([pts[a], pts[b], pts[d]], [ua, ub, ud], [nrm[a], nrm[b], nrm[d]], mat, back);
        tri([pts[a], pts[d], pts[c]], [ua, ud, uc], [nrm[a], nrm[d], nrm[c]], mat, back);
      }
    }
  }
  function tri(p, uv, n, mat, back) {
    const s = p.map(q => [OX + K * (q[0] - q[1]), OY + K * ((q[0] + q[1]) / 2 - q[2]), q[0] + q[1] + q[2]]);
    const [a, b, c] = s;
    const den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
    if (Math.abs(den) < 1e-6) return;
    each(Math.min(a[0], b[0], c[0]) - 1, Math.max(a[0], b[0], c[0]), Math.min(a[1], b[1], c[1]) - 1, Math.max(a[1], b[1], c[1]), (i, X0, Y0, x, y) => {
      const px = x + 0.5, py = y + 0.5;
      const l = ((b[1] - c[1]) * (px - c[0]) + (c[0] - b[0]) * (py - c[1])) / den;
      const m = ((c[1] - a[1]) * (px - c[0]) + (a[0] - c[0]) * (py - c[1])) / den;
      const k = 1 - l - m;
      if (l < -0.02 || m < -0.02 || k < -0.02) return;
      let nx = l * n[0][0] + m * n[1][0] + k * n[2][0], ny = l * n[0][1] + m * n[1][1] + k * n[2][1], nz = l * n[0][2] + m * n[1][2] + k * n[2][2];
      let side = mat;
      if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; side = back || mat; }
      const len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      plot(i, l * a[2] + m * b[2] + k * c[2], side, Math.max(0, Math.min(1, l * uv[0][0] + m * uv[1][0] + k * uv[2][0])), Math.max(0, Math.min(1, l * uv[0][1] + m * uv[1][1] + k * uv[2][1])), 0, nx / len, ny / len, nz / len);
    });
  }

  // 仕上げ用のドット（輪郭を描いた後に置く）
  function at2(p) { const q = P(p); return [Math.floor(OX + K * (q[0] - q[1])), Math.floor(OY + K * ((q[0] + q[1]) / 2 - q[2])), q[0] + q[1] + q[2]]; }
  function put(x, y, c, d) {
    if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) return;
    const i = y * SIZE + x;
    if (d !== undefined && col[i] && dep[i] > d) return;
    screen[i] = c;
  }
  function pix(x, y, c) { over.push(() => put(Math.round(x), Math.round(y), c)); }
  function spot(p, c, bias = 2, dx = 0, dy = 0) { const s = at2(p); over.push(() => put(s[0] + dx, s[1] + dy, c, s[2] + bias)); }
  function line3(p, q, c, bias = 2) {
    const a = at2(p), b = at2(q), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
    over.push(() => { for (let i = 0; i <= n; i++) put(Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c, a[2] + (b[2] - a[2]) * i / n + bias); });
  }
  function stamp(p, rows, pal, bias = 4, dx = 0, dy = 0) {
    const s = at2(p);
    over.push(() => rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(s[0] + dx - (row.length >> 1) + i, s[1] + dy - (rows.length >> 1) + j, pal[row[i]], s[2] + bias);
    }));
  }
  // きらめき（十字の星）
  function star(x, y, r, c) {
    if (r < 1) return;
    over.push(() => {
      for (let k = 1; k <= r; k++) {
        const q = k === r && r > 1 ? c : WHITE;
        put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
      }
      put(x, y, WHITE);
      if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    });
  }
  function twinkle(t, at, x, y, c, period) { const k = (t - at + period) % period; if (k < 7) star(x, y, [1, 2, 3, 3, 2, 1, 1][k], c); }

  function render(t) {
    col.fill(0); dep.fill(-1e9); ids.fill(0); screen.fill(0);
    uid = 0; group = 0; hard = 1; M = null; over = [];
    scene(t);
    // 手前の部品との境目と、外周の輪郭
    const front = (i, j) => col[j] && ids[j] !== ids[i] && dep[j] > dep[i] + (rim[j] ? 2.4 : 11);
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (col[i]) {
          screen[i] = front(i, i - 1) || front(i, i + 1) || front(i, i - SIZE) || front(i, i + SIZE) ? low[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE]) screen[i] = OUT;
      }
    }
    for (const f of over) f();
    return screen.slice();
  }
  const cache = [];

  const white = tone("#eef2fb"), belly = tone("#c3cbe0"), blue = tone("#1f6fd8"), glass = tone("#2b4a86"), dark = tone("#3a3a52"), chrome = tone("#b9c3d8"), light = flat("#ffffff"), sky = flat("#a9dcff");
  function scene(t) {
    const w = t / N * TAU, bob = 2.2 * Math.sin(w), sweep = -40 + (t / N) * 84;
    const skin = (x, h) => {
      if (Math.abs(x + h * 0.6 - sweep) < 1.6) return light;
      if (x > -17 && x < 15 && h > 0.2 && h < 3 && ((Math.floor(x + 40) % 4) + 4) % 4 < 2) return glass;
      if (h > -2.6 && h < -0.8) return blue;
      return h < -4 ? belly : white;
    };
    pose([0, 0, bob], [1, 0, 0], 0.04 * Math.sin(w + 1), [0, 0, 0], () => {
      // 奥側の翼
      prism([0, 0, 0], AX, [[8, -4], [-6, -4], [-18, -25], [-12, -25]], -2.5, -0.5, (x, y) => y < -22 ? blue : belly);
      cyl([-6, -14, -6], [5, -14, -6], 3.2, 3.7, (th, z, rho) => rho >= 0 ? dark : z > 8 ? blue : white);
      prism([0, 0, 0], AX, [[-21, -2], [-29, -2], [-34, -13], [-30, -13]], 1, 2.6, belly);
      grp(() => {
        cyl([-19, 0, 0], [14, 0, 0], 7.4, 7.4, (th, z) => skin(z - 19, -7.4 * Math.sin(th)));
        ell([14, 0, 0], [13, 7.4, 7.4], (a, b, c) => {
          if (a > 0.36 && a < 0.8 && c > 0.1 && c < 0.7) return Math.abs(a - 0.52 - (c - 0.4)) < 0.07 ? sky : glass;
          return a < 0.15 ? skin(14 + 13 * a, 7.4 * c) : c < -0.55 ? belly : Math.abs(14 + 13 * a + c * 4 - sweep) < 1.6 ? light : white;
        });
        cyl([-34, 0, 4], [-19, 0, 0], 2, 7.4, (th, z) => (z < 5 ? blue : white));
      });
      // 尾翼
      sideSlab(-1.2, 1.2, [[-32, 5], [-18, 6], [-27, 24], [-35, 24]], (x, z) => z > 16 && z < 19 ? light : blue);
      prism([0, 0, 0], AX, [[-21, 2], [-29, 2], [-34, 14], [-30, 14]], 1, 2.6, white);
      // 手前の翼とエンジン
      prism([0, 0, 0], AX, [[9, 5], [-6, 5], [-18, 25], [-12, 25]], -3, -1, (x, y, z, f) => y > 22 ? blue : f === -1 && x + y * 0.55 < -2.5 ? belly : white);
      sideSlab(25, 26.6, [[-12, -2], [-18, -2], [-21, 5], [-17, 5]], blue);
      box(-4, 2, 13, 15, -5, -2, belly);
      cyl([-6, 14, -7.5], [6, 14, -7.5], 3.4, 4, (th, z, rho) => {
        if (rho >= 0 && z > 6) return rho > 0.72 ? chrome : rho < 0.3 ? light : ((((th - t * TAU / 9) / TAU * 3) % 1) + 1) % 1 < 0.35 ? chrome : dark;
        return z > 7.5 && z < 9.6 ? blue : white;
      });
    });
    // 流れる風の筋
    for (const [y, z, ph] of [[-16, 10, 0], [20, -8, 0.4], [-6, 22, 0.72]]) {
      const q = (t / N * 2 + ph) % 1, x = 18 - q * 34;
      if (q < 0.85) line3([x, y, z], [x - 8 * Math.sin(q * 3.6), y, z], hex("#6fb8f5"), 3);
    }
    if (t % 18 < 2) spot([-18, 26, 0], hex("#ff4d4d"), 9);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return veh_passenger_jet_iso;
},
function(){
const veh_pirate_ship_mini_iso = (() => {
  // 小さな海賊船　12fps・24コマ（アイソメトリック立体）
  const N = 24, OX = 39, OY = 53, K = 0.87;
  // 2:1アイソメ投影: sx = OX + x - y, sy = OY + (x + y) / 2 - z。画素ごとに視線(1,1,1)と立体の交点を求める
  const SIZE = 80, AREA = SIZE * SIZE, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(SIZE, SIZE);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(AREA), low = new Uint32Array(AREA), dep = new Float32Array(AREA);
  const ids = new Int32Array(AREA), rim = new Uint8Array(AREA);
  const AX = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  let uid = 0, group = 0, hard = 1, M = null, over = [];

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function hex(h) { const c = rgb(h); return pack(c[0], c[1], c[2]); }
  function tone(h) {
    const b = rgb(h), D = [44, 16, 70], L = [255, 250, 220];
    const mix = (t, k) => pack(...b.map((v, i) => Math.round(v + (t[i] - v) * k)));
    return [mix(D, 0.56), mix(D, 0.28), mix(D, 0), mix(L, 0.24), mix(L, 0.52)];
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = a => mul(a, 1 / (Math.hypot(a[0], a[1], a[2]) || 1));

  function V(v) { return M ? [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]] : v; }
  function P(p) { return M ? add(V(p), [M[9], M[10], M[11]]) : p; }
  function spin(axis, a) {
    const [x, y, z] = norm(axis), c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // pivotを中心にaxisまわりへang回してからmoveだけ移動
  function pose(move, axis, ang, pivot, fn) {
    const prev = M, R = spin(axis, ang), p = pivot;
    const rp = [R[0] * p[0] + R[1] * p[1] + R[2] * p[2], R[3] * p[0] + R[4] * p[1] + R[5] * p[2], R[6] * p[0] + R[7] * p[1] + R[8] * p[2]];
    const T = add(sub(p, rp), move);
    if (prev) {
      const Q = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) Q.push(prev[r * 3] * R[c] + prev[r * 3 + 1] * R[3 + c] + prev[r * 3 + 2] * R[6 + c]);
      M = Q.concat(P(T));
    } else M = R.concat(T);
    fn();
    M = prev;
  }
  function grp(fn) { const g = group; group = g || ++uid; fn(); group = g; }
  function soft(fn) { const h = hard; hard = 0; fn(); hard = h; }

  function plot(i, d, mat, a, b, c, nx, ny, nz, f) {
    if (d <= dep[i]) return;
    const r = typeof mat === "function" ? mat(a, b, c, f) : mat;
    if (!r) return;
    const l = -0.26 * nx + 0.5 * ny + 0.82 * nz;
    dep[i] = d; low[i] = r[0]; ids[i] = group || uid; rim[i] = hard;
    col[i] = r[l > 0.95 ? 4 : l > 0.68 ? 3 : l > 0.2 ? 2 : l > -0.36 ? 1 : 0];
  }
  function each(x0, x1, y0, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(SIZE - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(SIZE - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5 - OX) / K, Y = (y + 0.5 - OY) / K;
        fn(y * SIZE + x, Y + X * 0.5, Y - X * 0.5, x, y);
      }
    }
  }

  // だ円体（axで傾けられる）。模様の座標は各軸の -1..1
  function ell(c, r, mat, ax) {
    uid++;
    c = P(c);
    const [e, f, g] = (ax || AX).map(V);
    const [p, q, s] = typeof r === "number" ? [r, r, r] : r;
    const wx = Math.hypot(p * (e[0] - e[1]), q * (f[0] - f[1]), s * (g[0] - g[1]));
    const wy = Math.hypot(p * ((e[0] + e[1]) / 2 - e[2]), q * ((f[0] + f[1]) / 2 - f[2]), s * ((g[0] + g[1]) / 2 - g[2]));
    const sx = OX + K * (c[0] - c[1]), sy = OY + K * ((c[0] + c[1]) / 2 - c[2]);
    const du = (e[0] + e[1] + e[2]) / p, dv = (f[0] + f[1] + f[2]) / q, dw = (g[0] + g[1] + g[2]) / s;
    const A = du * du + dv * dv + dw * dw;
    each(sx - K * wx, sx + K * wx, sy - K * wy, sy + K * wy, (i, X0, Y0) => {
      const ox = X0 - c[0], oy = Y0 - c[1], oz = -c[2];
      const u = (ox * e[0] + oy * e[1] + oz * e[2]) / p, v = (ox * f[0] + oy * f[1] + oz * f[2]) / q, w = (ox * g[0] + oy * g[1] + oz * g[2]) / s;
      const B = u * du + v * dv + w * dw, D = B * B - A * (u * u + v * v + w * w - 1);
      if (D < 0) return;
      const t = (Math.sqrt(D) - B) / A, a = u + t * du, b = v + t * dv, k = w + t * dw;
      const na = a / p, nb = b / q, nc = k / s;
      const nx = na * e[0] + nb * f[0] + nc * g[0], ny = na * e[1] + nb * f[1] + nc * g[1], nz = na * e[2] + nb * f[2] + nc * g[2];
      const len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      plot(i, X0 + Y0 + 3 * t, mat, a, b, k, nx / len, ny / len, nz / len);
    });
  }

  // AからBへの円柱・円すい台。模様は(周の角度, 軸方向の距離, 端面なら半径比/側面は-1)
  function cyl(A, B, ra, rb, mat) {
    uid++;
    A = P(A); B = P(B);
    const d = sub(B, A), h = Math.hypot(d[0], d[1], d[2]), w = mul(d, 1 / h), k = (rb - ra) / h;
    const p1 = norm(cross(w, Math.abs(w[2]) > 0.95 ? [1, 0, 0] : [0, 0, 1])), p2 = cross(w, p1);
    const da = w[0] + w[1] + w[2], dp = [1 - da * w[0], 1 - da * w[1], 1 - da * w[2]];
    const ends = [[A, ra], [B, rb]].map(([p, r]) => [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) / 2 - p[2]), K * r * 1.42 + 1, K * r * 1.23 + 1]);
    const a = dot(dp, dp) - k * k * da * da;
    each(Math.min(ends[0][0] - ends[0][2], ends[1][0] - ends[1][2]), Math.max(ends[0][0] + ends[0][2], ends[1][0] + ends[1][2]),
      Math.min(ends[0][1] - ends[0][3], ends[1][1] - ends[1][3]), Math.max(ends[0][1] + ends[0][3], ends[1][1] + ends[1][3]), (i, X0, Y0) => {
        const q = [X0 - A[0], Y0 - A[1], -A[2]], qa = dot(q, w), qp = [q[0] - qa * w[0], q[1] - qa * w[1], q[2] - qa * w[2]];
        const gr = ra + k * qa, b = dot(qp, dp) - k * da * gr, D = b * b - a * (dot(qp, qp) - gr * gr);
        let lo = -1e9, hi = 1e9, s, cap = false;
        if (Math.abs(da) > 1e-6) { lo = -qa / da; hi = (h - qa) / da; if (lo > hi) { const m = lo; lo = hi; hi = m; } }
        else if (qa < 0 || qa > h) return;
        if (a > 1e-9) {
          if (D < 0) return;
          const r1 = (-b - Math.sqrt(D)) / a, r2 = (-b + Math.sqrt(D)) / a;
          if (hi <= r2) { if (hi < r1) return; s = hi; cap = true; } else { if (r2 < lo) return; s = r2; }
        } else {
          if (D < 0) { s = hi; cap = true; }
          else {
            const r1 = (-b + Math.sqrt(D)) / a, r2 = (-b - Math.sqrt(D)) / a;
            if (hi >= r2 || hi <= r1) { s = hi; cap = true; } else if (r1 >= lo) s = r1; else return;
          }
        }
        const z = qa + s * da, rv = [qp[0] + s * dp[0], qp[1] + s * dp[1], qp[2] + s * dp[2]], rl = Math.sqrt(rv[0] * rv[0] + rv[1] * rv[1] + rv[2] * rv[2]) || 1e-6;
        let nx, ny, nz;
        if (cap) { const sg = da > 0 ? 1 : -1; nx = sg * w[0]; ny = sg * w[1]; nz = sg * w[2]; }
        else { nx = rv[0] / rl - k * w[0]; ny = rv[1] / rl - k * w[1]; nz = rv[2] / rl - k * w[2]; const m = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; nx /= m; ny /= m; nz /= m; }
        plot(i, X0 + Y0 + 3 * s, mat, Math.atan2(dot(rv, p2), dot(rv, p1)), z, cap ? rl / ((z > h / 2 ? rb : ra) || 1) : -1, nx, ny, nz);
      });
  }

  // 凸多角形の角柱。模様は(u, v, w, 面番号: -1は手前側の端面, -2は奥側)
  function prism(O, ax, pts, w0, w1, mat) {
    uid++;
    const U = V(ax[0]), W = V(ax[2]), T = V(ax[1]);
    O = P(O);
    let area = 0;
    pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
    const at = (u, v, w) => add(O, add(mul(U, u), add(mul(T, v), mul(W, w))));
    const planes = pts.map((p, i) => {
      const q = pts[(i + 1) % pts.length], sg = area > 0 ? 1 : -1;
      const n = norm(add(mul(U, (q[1] - p[1]) * sg), mul(T, (p[0] - q[0]) * sg)));
      return [n[0], n[1], n[2], dot(n, at(p[0], p[1], 0)), i];
    });
    planes.push([W[0], W[1], W[2], dot(W, at(0, 0, w1)), -1]);
    planes.push([-W[0], -W[1], -W[2], -dot(W, at(0, 0, w0)), -2]);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of pts) for (const w of [w0, w1]) {
      const v = at(p[0], p[1], w), x = OX + K * (v[0] - v[1]), y = OY + K * ((v[0] + v[1]) / 2 - v[2]);
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    each(x0, x1, y0, y1, (i, X0, Y0) => {
      let lo = -1e9, hi = 1e9, hit = null;
      for (const L of planes) {
        const den = L[0] + L[1] + L[2], num = L[3] - L[0] * X0 - L[1] * Y0;
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; hit = L; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return;
      }
      if (!hit || hi < lo) return;
      const r = [X0 + hi - O[0], Y0 + hi - O[1], hi - O[2]];
      plot(i, X0 + Y0 + 3 * hi, mat, dot(r, U), dot(r, T), dot(r, W), hit[0], hit[1], hit[2], hit[4]);
    });
  }
  // box: 面番号 1=右面(+x) 2=左面(+y) -1=上面
  function box(x0, x1, y0, y1, z0, z1, mat) { prism([0, 0, 0], AX, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], z0, z1, mat); }
  // xz面の形をy方向に厚みづけ（模様は x, z, y）
  function sideSlab(y0, y1, pts, mat) { prism([0, 0, 0], [[1, 0, 0], [0, 0, 1], [0, 1, 0]], pts, y0, y1, mat); }

  // 曲面: fn(u, v) が3D点を返す。表裏はdu×dvの向きで決まる
  function surf(fn, nu, nv, mat, back) {
    uid++;
    const pts = [], nrm = [], row = nu + 1;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) pts.push(P(fn(i / nu, j / nv)));
    for (let j = 0; j <= nv; j++) {
      const cj = Math.max(1, Math.min(nv - 1, j));
      for (let i = 0; i <= nu; i++) {
        const du = sub(pts[cj * row + Math.min(nu, i + 1)], pts[cj * row + Math.max(0, i - 1)]);
        nrm.push(norm(cross(du, sub(pts[(cj + 1) * row + i], pts[(cj - 1) * row + i]))));
      }
    }
    for (let j = 0; j < nv; j++) {
      for (let i = 0; i < nu; i++) {
        const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
        const ua = [i / nu, j / nv], ub = [(i + 1) / nu, j / nv], uc = [i / nu, (j + 1) / nv], ud = [(i + 1) / nu, (j + 1) / nv];
        tri([pts[a], pts[b], pts[d]], [ua, ub, ud], [nrm[a], nrm[b], nrm[d]], mat, back);
        tri([pts[a], pts[d], pts[c]], [ua, ud, uc], [nrm[a], nrm[d], nrm[c]], mat, back);
      }
    }
  }
  function tri(p, uv, n, mat, back) {
    const s = p.map(q => [OX + K * (q[0] - q[1]), OY + K * ((q[0] + q[1]) / 2 - q[2]), q[0] + q[1] + q[2]]);
    const [a, b, c] = s;
    const den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
    if (Math.abs(den) < 1e-6) return;
    each(Math.min(a[0], b[0], c[0]) - 1, Math.max(a[0], b[0], c[0]), Math.min(a[1], b[1], c[1]) - 1, Math.max(a[1], b[1], c[1]), (i, X0, Y0, x, y) => {
      const px = x + 0.5, py = y + 0.5;
      const l = ((b[1] - c[1]) * (px - c[0]) + (c[0] - b[0]) * (py - c[1])) / den;
      const m = ((c[1] - a[1]) * (px - c[0]) + (a[0] - c[0]) * (py - c[1])) / den;
      const k = 1 - l - m;
      if (l < -0.02 || m < -0.02 || k < -0.02) return;
      let nx = l * n[0][0] + m * n[1][0] + k * n[2][0], ny = l * n[0][1] + m * n[1][1] + k * n[2][1], nz = l * n[0][2] + m * n[1][2] + k * n[2][2];
      let side = mat;
      if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; side = back || mat; }
      const len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      plot(i, l * a[2] + m * b[2] + k * c[2], side, Math.max(0, Math.min(1, l * uv[0][0] + m * uv[1][0] + k * uv[2][0])), Math.max(0, Math.min(1, l * uv[0][1] + m * uv[1][1] + k * uv[2][1])), 0, nx / len, ny / len, nz / len);
    });
  }

  // 仕上げ用のドット（輪郭を描いた後に置く）
  function at2(p) { const q = P(p); return [Math.floor(OX + K * (q[0] - q[1])), Math.floor(OY + K * ((q[0] + q[1]) / 2 - q[2])), q[0] + q[1] + q[2]]; }
  function put(x, y, c, d) {
    if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) return;
    const i = y * SIZE + x;
    if (d !== undefined && col[i] && dep[i] > d) return;
    screen[i] = c;
  }
  function pix(x, y, c) { over.push(() => put(Math.round(x), Math.round(y), c)); }
  function spot(p, c, bias = 2, dx = 0, dy = 0) { const s = at2(p); over.push(() => put(s[0] + dx, s[1] + dy, c, s[2] + bias)); }
  function line3(p, q, c, bias = 2) {
    const a = at2(p), b = at2(q), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
    over.push(() => { for (let i = 0; i <= n; i++) put(Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c, a[2] + (b[2] - a[2]) * i / n + bias); });
  }
  function stamp(p, rows, pal, bias = 4, dx = 0, dy = 0) {
    const s = at2(p);
    over.push(() => rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(s[0] + dx - (row.length >> 1) + i, s[1] + dy - (rows.length >> 1) + j, pal[row[i]], s[2] + bias);
    }));
  }
  // きらめき（十字の星）
  function star(x, y, r, c) {
    if (r < 1) return;
    over.push(() => {
      for (let k = 1; k <= r; k++) {
        const q = k === r && r > 1 ? c : WHITE;
        put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
      }
      put(x, y, WHITE);
      if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    });
  }
  function twinkle(t, at, x, y, c, period) { const k = (t - at + period) % period; if (k < 7) star(x, y, [1, 2, 3, 3, 2, 1, 1][k], c); }

  function render(t) {
    col.fill(0); dep.fill(-1e9); ids.fill(0); screen.fill(0);
    uid = 0; group = 0; hard = 1; M = null; over = [];
    scene(t);
    // 手前の部品との境目と、外周の輪郭
    const front = (i, j) => col[j] && ids[j] !== ids[i] && dep[j] > dep[i] + (rim[j] ? 2.4 : 11);
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (col[i]) {
          screen[i] = front(i, i - 1) || front(i, i + 1) || front(i, i - SIZE) || front(i, i + SIZE) ? low[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE]) screen[i] = OUT;
      }
    }
    for (const f of over) f();
    return screen.slice();
  }
  const cache = [];

  const wood = tone("#a4602c"), wood2 = tone("#8a4a22"), deckc = tone("#c98d4e"), trim = tone("#f0b434"), sail = ["#a9a6c4", "#dddbe8", "#f4f1ea", "#fffcf2", "#ffffff"].map(hex), seam = ["#8f8aa8", "#c3c0d4", "#d9d5d2", "#e8e4dc", "#f4f0e8"].map(hex), red = tone("#e0313a"), ink = tone("#362b3e"), sea = tone("#2588d8"), deep = tone("#1c62b4"), foam = tone("#d5f3ff"), pane = flat("#ffe27a");
  const half = x => x < 6 ? 9.5 - Math.max(0, -x - 10) * 0.18 : 9.5 * Math.sqrt(Math.max(0.01, 1 - Math.pow((x - 6) / 19, 2)));
  const deckH = x => 11 + (x > 8 ? (x - 8) * 0.38 : 0);
  function sheet(x0, zb, zt, wb, wt, bulge, w, skull) {
    const m = (u, v) => [x0 + bulge * Math.sin(Math.PI * u) * (0.35 + 0.65 * Math.sin(Math.PI * (0.15 + v * 0.75))) + 0.6 * Math.sin(w * 2 + v * 3) * (1 - v), (u - 0.5) * (wb + (wt - wb) * v), zb + (zt - zb) * v - 1.6 * Math.sin(Math.PI * u) * (1 - v)];
    surf(m, 8, 6, (u, v) => {
      if (skull) {
        const a = (u - 0.5) * 22, b = (v - 0.55) * 18;
        if (Math.hypot(a, b - 1) < 3.6) return (Math.abs(Math.abs(a) - 1.5) < 0.9 && Math.abs(b - 0.8) < 0.9) ? sail : ink;
        if (Math.abs(a) < 2 && b > -4.6 && b < -2) return ink;
        if (Math.abs(Math.abs(a) - Math.abs(b + 2) * 1.7) < 0.9 && b < -0.5 && b > -5) return ink;
      }
      return Math.abs(u - 0.25) < 0.03 || Math.abs(u - 0.75) < 0.03 ? seam : sail;
    });
    cyl([x0 - 0.5, -wt / 2 - 1.5, zt], [x0 - 0.5, wt / 2 + 1.5, zt], 1.1, 1.1, wood2);
    cyl([x0 - 0.5, -wb / 2 - 1.5, zb], [x0 - 0.5, wb / 2 + 1.5, zb], 1, 1, wood2);
  }
  function scene(t) {
    const w = t / N * TAU, flow = t / N * 24;
    // 波の立つ海面
    const ring = [];
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; ring.push([1 + 28 * Math.cos(a), 16 * Math.sin(a)]); }
    prism([0, 0, 0], AX, ring, -5, 0, (x, y, z, f) => {
      const p = (((x + 3 * Math.sin(y * 0.45) + flow) % 12) + 12) % 12;
      if (f >= 0) return z > -1.6 + Math.sin((x + y) * 0.6 + w * 2) ? foam : z < -3.4 ? deep : sea;
      const q = Math.pow(x - 1, 2) / 700 + y * y / (half(Math.max(-19, Math.min(23, x))) * half(Math.max(-19, Math.min(23, x))) * 1.5 + 12);
      if (q < 1.1 && x > -23 && x < 27 && Math.sin(x * 0.9 + w * 4) > 0.25) return foam;
      return p < 1.3 && Math.sin(y * 0.7 + 1) > 0.1 ? foam : p < 5 ? sea : deep;
    });
    pose([0, 0, 1.2 * Math.sin(w) + 0.5], [1, 0, 0], 0.045 * Math.sin(w + 1.2), [0, 0, 0], () => {
      // 船体
      grp(() => {
        for (const s of [-1, 1]) {
          surf((u, v) => { const x = -19 + 43 * u; return [x, s * half(x) * (0.68 + 0.32 * Math.sin(v * 1.57)), v * deckH(x)]; }, 14, 4, (u, v) => {
            const x = -19 + 43 * u, z = v * deckH(x);
            if (v > 0.86) return trim;
            if (s > 0 && z > 4.2 && z < 7.8) for (const c of [-11, -3, 5, 12]) if (Math.abs(x - c) < 1.9) return Math.abs(x - c) < 0.9 && z > 5 && z < 7 ? ink : trim;
            return Math.floor(z / 2.2) & 1 ? wood : wood2;
          });
        }
        surf((u, v) => [-19, (u - 0.5) * 2 * half(-19) * (0.68 + 0.32 * v), v * 11], 4, 3, (u, v) => Math.floor(v * 5) & 1 ? wood : wood2);
      });
      surf((u, v) => { const x = -19 + 43 * u; return [x, (v - 0.5) * 1.8 * half(x), deckH(x) - 1.3]; }, 12, 2, (u, v) => Math.floor(v * 7) & 1 ? deckc : wood);
      // 船尾楼
      box(-20, -10, -8.5, 8.5, 10, 18, (x, y, z, f) => {
        if (f === -1) return Math.abs(y) > 7 || x < -18.5 || x > -11.5 ? trim : deckc;
        if (z > 12.5 && z < 15.8 && (f === 2 ? ((Math.floor(x + 20) % 4) + 4) % 4 < 2 : f === 1 && ((Math.floor(y + 9) % 5) + 5) % 5 < 2)) return pane;
        return z > 16.5 ? trim : wood;
      });
      ell([-20, 7, 20], 1.8, pane);
      cyl([21, 0, 13], [31, 0, 19], 1.2, 0.7, wood2);
      // マストと帆
      cyl([-3, 0, 9], [-3, 0, 47], 1.3, 1, wood2);
      cyl([12, 0, 9], [12, 0, 36], 1.2, 0.9, wood2);
      sheet(-1.5, 19, 36, 25, 20, 6, w, true);
      sheet(-2, 39.5, 45, 15, 11, 3, w + 1, false);
      sheet(13.5, 18, 32, 19, 15, 5, w + 2, false);
      // はためく赤旗
      surf((u, v) => [-3 - 13 * u, 2.6 * u * Math.sin(u * 7 - w * 3), 47.5 + v * 6.5 * (1 - u * 0.35) + u * 1.2 * Math.sin(u * 5 - w * 3)], 8, 2, red);
      ell([-3, 0, 48.5], 1.5, trim);
    });
    for (let i = 0; i < 3; i++) {
      const q = (t / 12 + i / 3) % 1;
      if (q < 0.5) { const z = 2 + Math.sin(q * TAU) * 5; spot([24 + i, 5 - i * 6, z], WHITE, 6); spot([26 + i, 3 - i * 6, z - 1], hex("#bfe9ff"), 6); }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return veh_pirate_ship_mini_iso;
},
function(){
const veh_space_capsule_iso = (() => {
  // 宇宙探査ロケット　12fps・24コマ（アイソメトリック立体）
  const N = 24, OX = 40, OY = 62, K = 1;
  // 2:1アイソメ投影: sx = OX + x - y, sy = OY + (x + y) / 2 - z。画素ごとに視線(1,1,1)と立体の交点を求める
  const SIZE = 80, AREA = SIZE * SIZE, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(SIZE, SIZE);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(AREA), low = new Uint32Array(AREA), dep = new Float32Array(AREA);
  const ids = new Int32Array(AREA), rim = new Uint8Array(AREA);
  const AX = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  let uid = 0, group = 0, hard = 1, M = null, over = [];

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function hex(h) { const c = rgb(h); return pack(c[0], c[1], c[2]); }
  function tone(h) {
    const b = rgb(h), D = [44, 16, 70], L = [255, 250, 220];
    const mix = (t, k) => pack(...b.map((v, i) => Math.round(v + (t[i] - v) * k)));
    return [mix(D, 0.56), mix(D, 0.28), mix(D, 0), mix(L, 0.24), mix(L, 0.52)];
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = a => mul(a, 1 / (Math.hypot(a[0], a[1], a[2]) || 1));

  function V(v) { return M ? [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]] : v; }
  function P(p) { return M ? add(V(p), [M[9], M[10], M[11]]) : p; }
  function spin(axis, a) {
    const [x, y, z] = norm(axis), c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // pivotを中心にaxisまわりへang回してからmoveだけ移動
  function pose(move, axis, ang, pivot, fn) {
    const prev = M, R = spin(axis, ang), p = pivot;
    const rp = [R[0] * p[0] + R[1] * p[1] + R[2] * p[2], R[3] * p[0] + R[4] * p[1] + R[5] * p[2], R[6] * p[0] + R[7] * p[1] + R[8] * p[2]];
    const T = add(sub(p, rp), move);
    if (prev) {
      const Q = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) Q.push(prev[r * 3] * R[c] + prev[r * 3 + 1] * R[3 + c] + prev[r * 3 + 2] * R[6 + c]);
      M = Q.concat(P(T));
    } else M = R.concat(T);
    fn();
    M = prev;
  }
  function grp(fn) { const g = group; group = g || ++uid; fn(); group = g; }
  function soft(fn) { const h = hard; hard = 0; fn(); hard = h; }

  function plot(i, d, mat, a, b, c, nx, ny, nz, f) {
    if (d <= dep[i]) return;
    const r = typeof mat === "function" ? mat(a, b, c, f) : mat;
    if (!r) return;
    const l = -0.26 * nx + 0.5 * ny + 0.82 * nz;
    dep[i] = d; low[i] = r[0]; ids[i] = group || uid; rim[i] = hard;
    col[i] = r[l > 0.95 ? 4 : l > 0.68 ? 3 : l > 0.2 ? 2 : l > -0.36 ? 1 : 0];
  }
  function each(x0, x1, y0, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(SIZE - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(SIZE - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5 - OX) / K, Y = (y + 0.5 - OY) / K;
        fn(y * SIZE + x, Y + X * 0.5, Y - X * 0.5, x, y);
      }
    }
  }

  // だ円体（axで傾けられる）。模様の座標は各軸の -1..1
  function ell(c, r, mat, ax) {
    uid++;
    c = P(c);
    const [e, f, g] = (ax || AX).map(V);
    const [p, q, s] = typeof r === "number" ? [r, r, r] : r;
    const wx = Math.hypot(p * (e[0] - e[1]), q * (f[0] - f[1]), s * (g[0] - g[1]));
    const wy = Math.hypot(p * ((e[0] + e[1]) / 2 - e[2]), q * ((f[0] + f[1]) / 2 - f[2]), s * ((g[0] + g[1]) / 2 - g[2]));
    const sx = OX + K * (c[0] - c[1]), sy = OY + K * ((c[0] + c[1]) / 2 - c[2]);
    const du = (e[0] + e[1] + e[2]) / p, dv = (f[0] + f[1] + f[2]) / q, dw = (g[0] + g[1] + g[2]) / s;
    const A = du * du + dv * dv + dw * dw;
    each(sx - K * wx, sx + K * wx, sy - K * wy, sy + K * wy, (i, X0, Y0) => {
      const ox = X0 - c[0], oy = Y0 - c[1], oz = -c[2];
      const u = (ox * e[0] + oy * e[1] + oz * e[2]) / p, v = (ox * f[0] + oy * f[1] + oz * f[2]) / q, w = (ox * g[0] + oy * g[1] + oz * g[2]) / s;
      const B = u * du + v * dv + w * dw, D = B * B - A * (u * u + v * v + w * w - 1);
      if (D < 0) return;
      const t = (Math.sqrt(D) - B) / A, a = u + t * du, b = v + t * dv, k = w + t * dw;
      const na = a / p, nb = b / q, nc = k / s;
      const nx = na * e[0] + nb * f[0] + nc * g[0], ny = na * e[1] + nb * f[1] + nc * g[1], nz = na * e[2] + nb * f[2] + nc * g[2];
      const len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      plot(i, X0 + Y0 + 3 * t, mat, a, b, k, nx / len, ny / len, nz / len);
    });
  }

  // AからBへの円柱・円すい台。模様は(周の角度, 軸方向の距離, 端面なら半径比/側面は-1)
  function cyl(A, B, ra, rb, mat) {
    uid++;
    A = P(A); B = P(B);
    const d = sub(B, A), h = Math.hypot(d[0], d[1], d[2]), w = mul(d, 1 / h), k = (rb - ra) / h;
    const p1 = norm(cross(w, Math.abs(w[2]) > 0.95 ? [1, 0, 0] : [0, 0, 1])), p2 = cross(w, p1);
    const da = w[0] + w[1] + w[2], dp = [1 - da * w[0], 1 - da * w[1], 1 - da * w[2]];
    const ends = [[A, ra], [B, rb]].map(([p, r]) => [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) / 2 - p[2]), K * r * 1.42 + 1, K * r * 1.23 + 1]);
    const a = dot(dp, dp) - k * k * da * da;
    each(Math.min(ends[0][0] - ends[0][2], ends[1][0] - ends[1][2]), Math.max(ends[0][0] + ends[0][2], ends[1][0] + ends[1][2]),
      Math.min(ends[0][1] - ends[0][3], ends[1][1] - ends[1][3]), Math.max(ends[0][1] + ends[0][3], ends[1][1] + ends[1][3]), (i, X0, Y0) => {
        const q = [X0 - A[0], Y0 - A[1], -A[2]], qa = dot(q, w), qp = [q[0] - qa * w[0], q[1] - qa * w[1], q[2] - qa * w[2]];
        const gr = ra + k * qa, b = dot(qp, dp) - k * da * gr, D = b * b - a * (dot(qp, qp) - gr * gr);
        let lo = -1e9, hi = 1e9, s, cap = false;
        if (Math.abs(da) > 1e-6) { lo = -qa / da; hi = (h - qa) / da; if (lo > hi) { const m = lo; lo = hi; hi = m; } }
        else if (qa < 0 || qa > h) return;
        if (a > 1e-9) {
          if (D < 0) return;
          const r1 = (-b - Math.sqrt(D)) / a, r2 = (-b + Math.sqrt(D)) / a;
          if (hi <= r2) { if (hi < r1) return; s = hi; cap = true; } else { if (r2 < lo) return; s = r2; }
        } else {
          if (D < 0) { s = hi; cap = true; }
          else {
            const r1 = (-b + Math.sqrt(D)) / a, r2 = (-b - Math.sqrt(D)) / a;
            if (hi >= r2 || hi <= r1) { s = hi; cap = true; } else if (r1 >= lo) s = r1; else return;
          }
        }
        const z = qa + s * da, rv = [qp[0] + s * dp[0], qp[1] + s * dp[1], qp[2] + s * dp[2]], rl = Math.sqrt(rv[0] * rv[0] + rv[1] * rv[1] + rv[2] * rv[2]) || 1e-6;
        let nx, ny, nz;
        if (cap) { const sg = da > 0 ? 1 : -1; nx = sg * w[0]; ny = sg * w[1]; nz = sg * w[2]; }
        else { nx = rv[0] / rl - k * w[0]; ny = rv[1] / rl - k * w[1]; nz = rv[2] / rl - k * w[2]; const m = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; nx /= m; ny /= m; nz /= m; }
        plot(i, X0 + Y0 + 3 * s, mat, Math.atan2(dot(rv, p2), dot(rv, p1)), z, cap ? rl / ((z > h / 2 ? rb : ra) || 1) : -1, nx, ny, nz);
      });
  }

  // 凸多角形の角柱。模様は(u, v, w, 面番号: -1は手前側の端面, -2は奥側)
  function prism(O, ax, pts, w0, w1, mat) {
    uid++;
    const U = V(ax[0]), W = V(ax[2]), T = V(ax[1]);
    O = P(O);
    let area = 0;
    pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
    const at = (u, v, w) => add(O, add(mul(U, u), add(mul(T, v), mul(W, w))));
    const planes = pts.map((p, i) => {
      const q = pts[(i + 1) % pts.length], sg = area > 0 ? 1 : -1;
      const n = norm(add(mul(U, (q[1] - p[1]) * sg), mul(T, (p[0] - q[0]) * sg)));
      return [n[0], n[1], n[2], dot(n, at(p[0], p[1], 0)), i];
    });
    planes.push([W[0], W[1], W[2], dot(W, at(0, 0, w1)), -1]);
    planes.push([-W[0], -W[1], -W[2], -dot(W, at(0, 0, w0)), -2]);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of pts) for (const w of [w0, w1]) {
      const v = at(p[0], p[1], w), x = OX + K * (v[0] - v[1]), y = OY + K * ((v[0] + v[1]) / 2 - v[2]);
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    each(x0, x1, y0, y1, (i, X0, Y0) => {
      let lo = -1e9, hi = 1e9, hit = null;
      for (const L of planes) {
        const den = L[0] + L[1] + L[2], num = L[3] - L[0] * X0 - L[1] * Y0;
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; hit = L; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return;
      }
      if (!hit || hi < lo) return;
      const r = [X0 + hi - O[0], Y0 + hi - O[1], hi - O[2]];
      plot(i, X0 + Y0 + 3 * hi, mat, dot(r, U), dot(r, T), dot(r, W), hit[0], hit[1], hit[2], hit[4]);
    });
  }
  // box: 面番号 1=右面(+x) 2=左面(+y) -1=上面
  function box(x0, x1, y0, y1, z0, z1, mat) { prism([0, 0, 0], AX, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], z0, z1, mat); }
  // xz面の形をy方向に厚みづけ（模様は x, z, y）
  function sideSlab(y0, y1, pts, mat) { prism([0, 0, 0], [[1, 0, 0], [0, 0, 1], [0, 1, 0]], pts, y0, y1, mat); }

  // 曲面: fn(u, v) が3D点を返す。表裏はdu×dvの向きで決まる
  function surf(fn, nu, nv, mat, back) {
    uid++;
    const pts = [], nrm = [], row = nu + 1;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) pts.push(P(fn(i / nu, j / nv)));
    for (let j = 0; j <= nv; j++) {
      const cj = Math.max(1, Math.min(nv - 1, j));
      for (let i = 0; i <= nu; i++) {
        const du = sub(pts[cj * row + Math.min(nu, i + 1)], pts[cj * row + Math.max(0, i - 1)]);
        nrm.push(norm(cross(du, sub(pts[(cj + 1) * row + i], pts[(cj - 1) * row + i]))));
      }
    }
    for (let j = 0; j < nv; j++) {
      for (let i = 0; i < nu; i++) {
        const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
        const ua = [i / nu, j / nv], ub = [(i + 1) / nu, j / nv], uc = [i / nu, (j + 1) / nv], ud = [(i + 1) / nu, (j + 1) / nv];
        tri([pts[a], pts[b], pts[d]], [ua, ub, ud], [nrm[a], nrm[b], nrm[d]], mat, back);
        tri([pts[a], pts[d], pts[c]], [ua, ud, uc], [nrm[a], nrm[d], nrm[c]], mat, back);
      }
    }
  }
  function tri(p, uv, n, mat, back) {
    const s = p.map(q => [OX + K * (q[0] - q[1]), OY + K * ((q[0] + q[1]) / 2 - q[2]), q[0] + q[1] + q[2]]);
    const [a, b, c] = s;
    const den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
    if (Math.abs(den) < 1e-6) return;
    each(Math.min(a[0], b[0], c[0]) - 1, Math.max(a[0], b[0], c[0]), Math.min(a[1], b[1], c[1]) - 1, Math.max(a[1], b[1], c[1]), (i, X0, Y0, x, y) => {
      const px = x + 0.5, py = y + 0.5;
      const l = ((b[1] - c[1]) * (px - c[0]) + (c[0] - b[0]) * (py - c[1])) / den;
      const m = ((c[1] - a[1]) * (px - c[0]) + (a[0] - c[0]) * (py - c[1])) / den;
      const k = 1 - l - m;
      if (l < -0.02 || m < -0.02 || k < -0.02) return;
      let nx = l * n[0][0] + m * n[1][0] + k * n[2][0], ny = l * n[0][1] + m * n[1][1] + k * n[2][1], nz = l * n[0][2] + m * n[1][2] + k * n[2][2];
      let side = mat;
      if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; side = back || mat; }
      const len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      plot(i, l * a[2] + m * b[2] + k * c[2], side, Math.max(0, Math.min(1, l * uv[0][0] + m * uv[1][0] + k * uv[2][0])), Math.max(0, Math.min(1, l * uv[0][1] + m * uv[1][1] + k * uv[2][1])), 0, nx / len, ny / len, nz / len);
    });
  }

  // 仕上げ用のドット（輪郭を描いた後に置く）
  function at2(p) { const q = P(p); return [Math.floor(OX + K * (q[0] - q[1])), Math.floor(OY + K * ((q[0] + q[1]) / 2 - q[2])), q[0] + q[1] + q[2]]; }
  function put(x, y, c, d) {
    if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) return;
    const i = y * SIZE + x;
    if (d !== undefined && col[i] && dep[i] > d) return;
    screen[i] = c;
  }
  function pix(x, y, c) { over.push(() => put(Math.round(x), Math.round(y), c)); }
  function spot(p, c, bias = 2, dx = 0, dy = 0) { const s = at2(p); over.push(() => put(s[0] + dx, s[1] + dy, c, s[2] + bias)); }
  function line3(p, q, c, bias = 2) {
    const a = at2(p), b = at2(q), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
    over.push(() => { for (let i = 0; i <= n; i++) put(Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c, a[2] + (b[2] - a[2]) * i / n + bias); });
  }
  function stamp(p, rows, pal, bias = 4, dx = 0, dy = 0) {
    const s = at2(p);
    over.push(() => rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(s[0] + dx - (row.length >> 1) + i, s[1] + dy - (rows.length >> 1) + j, pal[row[i]], s[2] + bias);
    }));
  }
  // きらめき（十字の星）
  function star(x, y, r, c) {
    if (r < 1) return;
    over.push(() => {
      for (let k = 1; k <= r; k++) {
        const q = k === r && r > 1 ? c : WHITE;
        put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
      }
      put(x, y, WHITE);
      if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    });
  }
  function twinkle(t, at, x, y, c, period) { const k = (t - at + period) % period; if (k < 7) star(x, y, [1, 2, 3, 3, 2, 1, 1][k], c); }

  function render(t) {
    col.fill(0); dep.fill(-1e9); ids.fill(0); screen.fill(0);
    uid = 0; group = 0; hard = 1; M = null; over = [];
    scene(t);
    // 手前の部品との境目と、外周の輪郭
    const front = (i, j) => col[j] && ids[j] !== ids[i] && dep[j] > dep[i] + (rim[j] ? 2.4 : 11);
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (col[i]) {
          screen[i] = front(i, i - 1) || front(i, i + 1) || front(i, i - SIZE) || front(i, i + SIZE) ? low[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE]) screen[i] = OUT;
      }
    }
    for (const f of over) f();
    return screen.slice();
  }
  const cache = [];

  const white = tone("#eef1fa"), black = tone("#33303f"), chrome = tone("#a9b3ca"), glass = tone("#3aa6ee"), shine = flat("#d8f7ff"), orange = tone("#ff8a1f"), yellow = flat("#ffe75a"), pale = flat("#fff8d0"), redf = flat("#f2531c"), smoke = tone("#dcdbea"), red = tone("#e53a3a");
  function scene(t) {
    const w = t / N * TAU, jit = [0, 0.8, 0, -0.8][t % 4], flick = [0, 2, 1, 3, 1, 2][t % 6];
    pose([jit, -jit, 0], [0, 0, 1], 0, [0, 0, 0], () => {
      // 炎
      const len = 17 + flick;
      cyl([0, 0, 15 - len], [0, 0, 15], 2, 7.4, (th, z) => {
        const d = Math.abs(th + 0.785) + Math.sin(z * 1.3 + w * 6) * 0.18;
        if (d < 0.45 && z > len * 0.55) return pale;
        if (d < 0.95 && z > len * 0.3) return yellow;
        return z < len * 0.3 ? redf : orange;
      });
      cyl([0, 0, 14], [0, 0, 19], 7, 5.2, (th, z) => z < 1.4 ? chrome : black);
      // 翼
      for (const a of [2.356, -0.785]) {
        const r = [Math.cos(a), Math.sin(a), 0], n = [-Math.sin(a), Math.cos(a), 0];
        prism([0, 0, 0], [r, [0, 0, 1], n], [[7, 32], [17, 20], [18, 12], [13, 13], [7, 19]], -1.3, 1.3, (u, v) => u > 15.6 ? red : black);
      }
      grp(() => {
        cyl([0, 0, 17], [0, 0, 41], 8.6, 8.6, (th, z) => {
          const a = (th + 0.785) * 8.6, d = Math.hypot(a, z - 11.5);
          if (d < 3.3) return Math.hypot(a + 1.2, z - 12.8) < 1.2 ? shine : glass;
          if (d < 4.9) return chrome;
          if (z < 2.6) return black;
          if (z > 18.5 && z < 22) return black;
          if (z > 16 && z < 17.2) return red;
          if (Math.abs(th + 0.2) < 0.09 && z < 6) return black;
          return white;
        });
        cyl([0, 0, 41], [0, 0, 47], 8.6, 6.8, white);
        cyl([0, 0, 47], [0, 0, 52], 6.8, 4, white);
        cyl([0, 0, 52], [0, 0, 56], 4, 0.9, black);
      });
    });
    // 吹き出す煙
    // 左右に広がる煙（正面は炎が見えるように空ける）
    for (let k = 0; k < 8; k++) {
      const side = k < 4 ? 2.356 : -0.785, q = (t / N + (k % 4) / 4 + (k < 4 ? 0 : 0.12)) % 1, d = 6 + q * 13;
      const a = side + [0.25, -0.3, 0.05, -0.1][k % 4];
      const r = 2.4 + 3 * Math.sin(Math.PI * Math.min(0.9, q * 0.75 + 0.12));
      soft(() => ell([d * Math.cos(a), d * Math.sin(a), 1 + 2.5 * q], r, smoke));
    }
    for (let k = 0; k < 3; k++) soft(() => ell([-6 - k, -6 + k * 2, 2], 4 + Math.sin(w * 2 + k * 2), smoke));
    for (let k = 0; k < 4; k++) {
      const q = (t / 12 + k / 4) % 1;
      spot([(k - 1.5) * 4 * (0.4 + q), (1.5 - k) * 3 * q, 13 - q * 12], q < 0.5 ? hex("#ffd23a") : hex("#ff7a1c"), 30);
    }
    for (const [x, y, ph] of [[14, 18, 0], [64, 30, 9], [19, 36, 16]]) {
      const q = (t + ph) % 12;
      over.push(() => { for (let i = 0; i < 5; i++) put(x, y + q + i, hex("#8cc4ff")); });
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return veh_space_capsule_iso;
},
function(){
const nat_daisy_yellow_iso = (() => {
  // 黄色いデイジー　12fps・24コマ（アイソメトリック立体）
  const N = 24, OX = 40, OY = 62, K = 0.94;
  // 2:1アイソメ投影: sx = OX + x - y, sy = OY + (x + y) / 2 - z。画素ごとに視線(1,1,1)と立体の交点を求める
  const SIZE = 80, AREA = SIZE * SIZE, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(SIZE, SIZE);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(AREA), low = new Uint32Array(AREA), dep = new Float32Array(AREA);
  const ids = new Int32Array(AREA), rim = new Uint8Array(AREA);
  const AX = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  let uid = 0, group = 0, hard = 1, M = null, over = [];

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function hex(h) { const c = rgb(h); return pack(c[0], c[1], c[2]); }
  function tone(h) {
    const b = rgb(h), D = [44, 16, 70], L = [255, 250, 220];
    const mix = (t, k) => pack(...b.map((v, i) => Math.round(v + (t[i] - v) * k)));
    return [mix(D, 0.56), mix(D, 0.28), mix(D, 0), mix(L, 0.24), mix(L, 0.52)];
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = a => mul(a, 1 / (Math.hypot(a[0], a[1], a[2]) || 1));

  function V(v) { return M ? [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]] : v; }
  function P(p) { return M ? add(V(p), [M[9], M[10], M[11]]) : p; }
  function spin(axis, a) {
    const [x, y, z] = norm(axis), c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // pivotを中心にaxisまわりへang回してからmoveだけ移動
  function pose(move, axis, ang, pivot, fn) {
    const prev = M, R = spin(axis, ang), p = pivot;
    const rp = [R[0] * p[0] + R[1] * p[1] + R[2] * p[2], R[3] * p[0] + R[4] * p[1] + R[5] * p[2], R[6] * p[0] + R[7] * p[1] + R[8] * p[2]];
    const T = add(sub(p, rp), move);
    if (prev) {
      const Q = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) Q.push(prev[r * 3] * R[c] + prev[r * 3 + 1] * R[3 + c] + prev[r * 3 + 2] * R[6 + c]);
      M = Q.concat(P(T));
    } else M = R.concat(T);
    fn();
    M = prev;
  }
  function grp(fn) { const g = group; group = g || ++uid; fn(); group = g; }
  function soft(fn) { const h = hard; hard = 0; fn(); hard = h; }

  function plot(i, d, mat, a, b, c, nx, ny, nz, f) {
    if (d <= dep[i]) return;
    const r = typeof mat === "function" ? mat(a, b, c, f) : mat;
    if (!r) return;
    const l = -0.26 * nx + 0.5 * ny + 0.82 * nz;
    dep[i] = d; low[i] = r[0]; ids[i] = group || uid; rim[i] = hard;
    col[i] = r[l > 0.95 ? 4 : l > 0.68 ? 3 : l > 0.2 ? 2 : l > -0.36 ? 1 : 0];
  }
  function each(x0, x1, y0, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(SIZE - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(SIZE - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5 - OX) / K, Y = (y + 0.5 - OY) / K;
        fn(y * SIZE + x, Y + X * 0.5, Y - X * 0.5, x, y);
      }
    }
  }

  // だ円体（axで傾けられる）。模様の座標は各軸の -1..1
  function ell(c, r, mat, ax) {
    uid++;
    c = P(c);
    const [e, f, g] = (ax || AX).map(V);
    const [p, q, s] = typeof r === "number" ? [r, r, r] : r;
    const wx = Math.hypot(p * (e[0] - e[1]), q * (f[0] - f[1]), s * (g[0] - g[1]));
    const wy = Math.hypot(p * ((e[0] + e[1]) / 2 - e[2]), q * ((f[0] + f[1]) / 2 - f[2]), s * ((g[0] + g[1]) / 2 - g[2]));
    const sx = OX + K * (c[0] - c[1]), sy = OY + K * ((c[0] + c[1]) / 2 - c[2]);
    const du = (e[0] + e[1] + e[2]) / p, dv = (f[0] + f[1] + f[2]) / q, dw = (g[0] + g[1] + g[2]) / s;
    const A = du * du + dv * dv + dw * dw;
    each(sx - K * wx, sx + K * wx, sy - K * wy, sy + K * wy, (i, X0, Y0) => {
      const ox = X0 - c[0], oy = Y0 - c[1], oz = -c[2];
      const u = (ox * e[0] + oy * e[1] + oz * e[2]) / p, v = (ox * f[0] + oy * f[1] + oz * f[2]) / q, w = (ox * g[0] + oy * g[1] + oz * g[2]) / s;
      const B = u * du + v * dv + w * dw, D = B * B - A * (u * u + v * v + w * w - 1);
      if (D < 0) return;
      const t = (Math.sqrt(D) - B) / A, a = u + t * du, b = v + t * dv, k = w + t * dw;
      const na = a / p, nb = b / q, nc = k / s;
      const nx = na * e[0] + nb * f[0] + nc * g[0], ny = na * e[1] + nb * f[1] + nc * g[1], nz = na * e[2] + nb * f[2] + nc * g[2];
      const len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      plot(i, X0 + Y0 + 3 * t, mat, a, b, k, nx / len, ny / len, nz / len);
    });
  }

  // AからBへの円柱・円すい台。模様は(周の角度, 軸方向の距離, 端面なら半径比/側面は-1)
  function cyl(A, B, ra, rb, mat) {
    uid++;
    A = P(A); B = P(B);
    const d = sub(B, A), h = Math.hypot(d[0], d[1], d[2]), w = mul(d, 1 / h), k = (rb - ra) / h;
    const p1 = norm(cross(w, Math.abs(w[2]) > 0.95 ? [1, 0, 0] : [0, 0, 1])), p2 = cross(w, p1);
    const da = w[0] + w[1] + w[2], dp = [1 - da * w[0], 1 - da * w[1], 1 - da * w[2]];
    const ends = [[A, ra], [B, rb]].map(([p, r]) => [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) / 2 - p[2]), K * r * 1.42 + 1, K * r * 1.23 + 1]);
    const a = dot(dp, dp) - k * k * da * da;
    each(Math.min(ends[0][0] - ends[0][2], ends[1][0] - ends[1][2]), Math.max(ends[0][0] + ends[0][2], ends[1][0] + ends[1][2]),
      Math.min(ends[0][1] - ends[0][3], ends[1][1] - ends[1][3]), Math.max(ends[0][1] + ends[0][3], ends[1][1] + ends[1][3]), (i, X0, Y0) => {
        const q = [X0 - A[0], Y0 - A[1], -A[2]], qa = dot(q, w), qp = [q[0] - qa * w[0], q[1] - qa * w[1], q[2] - qa * w[2]];
        const gr = ra + k * qa, b = dot(qp, dp) - k * da * gr, D = b * b - a * (dot(qp, qp) - gr * gr);
        let lo = -1e9, hi = 1e9, s, cap = false;
        if (Math.abs(da) > 1e-6) { lo = -qa / da; hi = (h - qa) / da; if (lo > hi) { const m = lo; lo = hi; hi = m; } }
        else if (qa < 0 || qa > h) return;
        if (a > 1e-9) {
          if (D < 0) return;
          const r1 = (-b - Math.sqrt(D)) / a, r2 = (-b + Math.sqrt(D)) / a;
          if (hi <= r2) { if (hi < r1) return; s = hi; cap = true; } else { if (r2 < lo) return; s = r2; }
        } else {
          if (D < 0) { s = hi; cap = true; }
          else {
            const r1 = (-b + Math.sqrt(D)) / a, r2 = (-b - Math.sqrt(D)) / a;
            if (hi >= r2 || hi <= r1) { s = hi; cap = true; } else if (r1 >= lo) s = r1; else return;
          }
        }
        const z = qa + s * da, rv = [qp[0] + s * dp[0], qp[1] + s * dp[1], qp[2] + s * dp[2]], rl = Math.sqrt(rv[0] * rv[0] + rv[1] * rv[1] + rv[2] * rv[2]) || 1e-6;
        let nx, ny, nz;
        if (cap) { const sg = da > 0 ? 1 : -1; nx = sg * w[0]; ny = sg * w[1]; nz = sg * w[2]; }
        else { nx = rv[0] / rl - k * w[0]; ny = rv[1] / rl - k * w[1]; nz = rv[2] / rl - k * w[2]; const m = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; nx /= m; ny /= m; nz /= m; }
        plot(i, X0 + Y0 + 3 * s, mat, Math.atan2(dot(rv, p2), dot(rv, p1)), z, cap ? rl / ((z > h / 2 ? rb : ra) || 1) : -1, nx, ny, nz);
      });
  }

  // 凸多角形の角柱。模様は(u, v, w, 面番号: -1は手前側の端面, -2は奥側)
  function prism(O, ax, pts, w0, w1, mat) {
    uid++;
    const U = V(ax[0]), W = V(ax[2]), T = V(ax[1]);
    O = P(O);
    let area = 0;
    pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
    const at = (u, v, w) => add(O, add(mul(U, u), add(mul(T, v), mul(W, w))));
    const planes = pts.map((p, i) => {
      const q = pts[(i + 1) % pts.length], sg = area > 0 ? 1 : -1;
      const n = norm(add(mul(U, (q[1] - p[1]) * sg), mul(T, (p[0] - q[0]) * sg)));
      return [n[0], n[1], n[2], dot(n, at(p[0], p[1], 0)), i];
    });
    planes.push([W[0], W[1], W[2], dot(W, at(0, 0, w1)), -1]);
    planes.push([-W[0], -W[1], -W[2], -dot(W, at(0, 0, w0)), -2]);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of pts) for (const w of [w0, w1]) {
      const v = at(p[0], p[1], w), x = OX + K * (v[0] - v[1]), y = OY + K * ((v[0] + v[1]) / 2 - v[2]);
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    each(x0, x1, y0, y1, (i, X0, Y0) => {
      let lo = -1e9, hi = 1e9, hit = null;
      for (const L of planes) {
        const den = L[0] + L[1] + L[2], num = L[3] - L[0] * X0 - L[1] * Y0;
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; hit = L; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return;
      }
      if (!hit || hi < lo) return;
      const r = [X0 + hi - O[0], Y0 + hi - O[1], hi - O[2]];
      plot(i, X0 + Y0 + 3 * hi, mat, dot(r, U), dot(r, T), dot(r, W), hit[0], hit[1], hit[2], hit[4]);
    });
  }
  // box: 面番号 1=右面(+x) 2=左面(+y) -1=上面
  function box(x0, x1, y0, y1, z0, z1, mat) { prism([0, 0, 0], AX, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], z0, z1, mat); }
  // xz面の形をy方向に厚みづけ（模様は x, z, y）
  function sideSlab(y0, y1, pts, mat) { prism([0, 0, 0], [[1, 0, 0], [0, 0, 1], [0, 1, 0]], pts, y0, y1, mat); }

  // 曲面: fn(u, v) が3D点を返す。表裏はdu×dvの向きで決まる
  function surf(fn, nu, nv, mat, back) {
    uid++;
    const pts = [], nrm = [], row = nu + 1;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) pts.push(P(fn(i / nu, j / nv)));
    for (let j = 0; j <= nv; j++) {
      const cj = Math.max(1, Math.min(nv - 1, j));
      for (let i = 0; i <= nu; i++) {
        const du = sub(pts[cj * row + Math.min(nu, i + 1)], pts[cj * row + Math.max(0, i - 1)]);
        nrm.push(norm(cross(du, sub(pts[(cj + 1) * row + i], pts[(cj - 1) * row + i]))));
      }
    }
    for (let j = 0; j < nv; j++) {
      for (let i = 0; i < nu; i++) {
        const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
        const ua = [i / nu, j / nv], ub = [(i + 1) / nu, j / nv], uc = [i / nu, (j + 1) / nv], ud = [(i + 1) / nu, (j + 1) / nv];
        tri([pts[a], pts[b], pts[d]], [ua, ub, ud], [nrm[a], nrm[b], nrm[d]], mat, back);
        tri([pts[a], pts[d], pts[c]], [ua, ud, uc], [nrm[a], nrm[d], nrm[c]], mat, back);
      }
    }
  }
  function tri(p, uv, n, mat, back) {
    const s = p.map(q => [OX + K * (q[0] - q[1]), OY + K * ((q[0] + q[1]) / 2 - q[2]), q[0] + q[1] + q[2]]);
    const [a, b, c] = s;
    const den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
    if (Math.abs(den) < 1e-6) return;
    each(Math.min(a[0], b[0], c[0]) - 1, Math.max(a[0], b[0], c[0]), Math.min(a[1], b[1], c[1]) - 1, Math.max(a[1], b[1], c[1]), (i, X0, Y0, x, y) => {
      const px = x + 0.5, py = y + 0.5;
      const l = ((b[1] - c[1]) * (px - c[0]) + (c[0] - b[0]) * (py - c[1])) / den;
      const m = ((c[1] - a[1]) * (px - c[0]) + (a[0] - c[0]) * (py - c[1])) / den;
      const k = 1 - l - m;
      if (l < -0.02 || m < -0.02 || k < -0.02) return;
      let nx = l * n[0][0] + m * n[1][0] + k * n[2][0], ny = l * n[0][1] + m * n[1][1] + k * n[2][1], nz = l * n[0][2] + m * n[1][2] + k * n[2][2];
      let side = mat;
      if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; side = back || mat; }
      const len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      plot(i, l * a[2] + m * b[2] + k * c[2], side, Math.max(0, Math.min(1, l * uv[0][0] + m * uv[1][0] + k * uv[2][0])), Math.max(0, Math.min(1, l * uv[0][1] + m * uv[1][1] + k * uv[2][1])), 0, nx / len, ny / len, nz / len);
    });
  }

  // 仕上げ用のドット（輪郭を描いた後に置く）
  function at2(p) { const q = P(p); return [Math.floor(OX + K * (q[0] - q[1])), Math.floor(OY + K * ((q[0] + q[1]) / 2 - q[2])), q[0] + q[1] + q[2]]; }
  function put(x, y, c, d) {
    if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) return;
    const i = y * SIZE + x;
    if (d !== undefined && col[i] && dep[i] > d) return;
    screen[i] = c;
  }
  function pix(x, y, c) { over.push(() => put(Math.round(x), Math.round(y), c)); }
  function spot(p, c, bias = 2, dx = 0, dy = 0) { const s = at2(p); over.push(() => put(s[0] + dx, s[1] + dy, c, s[2] + bias)); }
  function line3(p, q, c, bias = 2) {
    const a = at2(p), b = at2(q), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
    over.push(() => { for (let i = 0; i <= n; i++) put(Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c, a[2] + (b[2] - a[2]) * i / n + bias); });
  }
  function stamp(p, rows, pal, bias = 4, dx = 0, dy = 0) {
    const s = at2(p);
    over.push(() => rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(s[0] + dx - (row.length >> 1) + i, s[1] + dy - (rows.length >> 1) + j, pal[row[i]], s[2] + bias);
    }));
  }
  // きらめき（十字の星）
  function star(x, y, r, c) {
    if (r < 1) return;
    over.push(() => {
      for (let k = 1; k <= r; k++) {
        const q = k === r && r > 1 ? c : WHITE;
        put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
      }
      put(x, y, WHITE);
      if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    });
  }
  function twinkle(t, at, x, y, c, period) { const k = (t - at + period) % period; if (k < 7) star(x, y, [1, 2, 3, 3, 2, 1, 1][k], c); }

  function render(t) {
    col.fill(0); dep.fill(-1e9); ids.fill(0); screen.fill(0);
    uid = 0; group = 0; hard = 1; M = null; over = [];
    scene(t);
    // 手前の部品との境目と、外周の輪郭
    const front = (i, j) => col[j] && ids[j] !== ids[i] && dep[j] > dep[i] + (rim[j] ? 2.4 : 11);
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (col[i]) {
          screen[i] = front(i, i - 1) || front(i, i + 1) || front(i, i - SIZE) || front(i, i + SIZE) ? low[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE]) screen[i] = OUT;
      }
    }
    for (const f of over) f();
    return screen.slice();
  }
  const cache = [];

  const petal = tone("#ffdf2e"), petal2 = tone("#f7c51c"), core = tone("#f28a12"), seed = tone("#c25a0a"), stem = tone("#4ea832"), leaf = tone("#3f9a34"), vein = tone("#8bd05a");
  function blade(base, dir, len, wide, lift) {
    const d = norm(dir), side = norm(cross([0, 0, 1], d));
    surf((u, v) => {
      const s = Math.sin(Math.PI * Math.min(0.98, u * 0.92 + 0.04)), a = (v - 0.5) * 2;
      return add(base, add(mul(d, len * u), add(mul(side, a * wide * s), [0, 0, lift * Math.sin(u * 2.4) + Math.abs(a) * 2.2 * s])));
    }, 8, 4, (u, v) => Math.abs(v - 0.5) < 0.09 ? vein : (u * 5 - Math.abs(v - 0.5) * 5) % 1 < 0.2 && u > 0.15 ? vein : leaf);
  }
  function scene(t) {
    const w = t / N * TAU, sway = Math.sin(w);
    blade([0, 0, 4], [1, -0.75, 0], 24, 7, 8 + Math.sin(w + 1));
    blade([0, 0, 8], [-0.75, 1, 0], 23, 7, 9 + Math.sin(w + 2.5));
    blade([0, 0, 2], [0.8, 0.5, 0], 13, 4, 4);
    const mid = [sway * 0.8, -sway * 0.8, 17], top = [sway * 2.4, -sway * 2.4, 34];
    grp(() => { cyl([0, 0, 0], mid, 2.2, 1.9, stem); cyl(mid, top, 1.9, 1.7, stem); ell(mid, 1.9, stem); });
    const n = norm([1, 1, 1.5]), e1 = norm([1, -1, 0]), e2 = cross(n, e1);
    pose([0, 0, 0], n, 0.09 * sway, top, () => {
      for (const [count, off, reach, lift, mat, long] of [[12, 0.5, 11.5, -1, petal2, 8.2], [12, 0, 11, 1.4, petal, 8]]) {
        for (let k = 0; k < count; k++) {
          const a = (k + off) / count * TAU, d = add(mul(e1, Math.cos(a)), mul(e2, Math.sin(a))), q = cross(n, d);
          const glow = ((k - Math.floor(t / 2)) % 12 + 12) % 12 === 0;
          ell(add(top, add(mul(d, reach), mul(n, lift))), [long, 3.1, 1.3], (u, v) => {
            if (Math.abs(v) < 0.18 && u < 0.25) return petal2;
            return glow && u > 0.3 && v < 0.1 ? tone("#fff27a") : mat;
          }, [d, q, n]);
        }
      }
      ell(add(top, mul(n, 3)), [7, 7, 3.6], (u, v, z) => {
        if (u * u + v * v > 0.62) return seed;
        return ((Math.floor((u + 1) * 4.5) + Math.floor((v + 1) * 4.5)) & 1) && z > 0 ? seed : core;
      }, [e1, e2, n]);
    });
    spot(add(top, [-2, -2, 6]), hex("#fff3b0"), 30);
    twinkle(t, 2, 16, 16, hex("#ffe45c"), 24);
    twinkle(t, 14, 65, 30, hex("#ffe45c"), 24);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return nat_daisy_yellow_iso;
},
function(){
const nat_red_poppy_iso = (() => {
  // 赤いポピー　12fps・24コマ（アイソメトリック立体）
  const N = 24, OX = 41, OY = 62, K = 0.93;
  // 2:1アイソメ投影: sx = OX + x - y, sy = OY + (x + y) / 2 - z。画素ごとに視線(1,1,1)と立体の交点を求める
  const SIZE = 80, AREA = SIZE * SIZE, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(SIZE, SIZE);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(AREA), low = new Uint32Array(AREA), dep = new Float32Array(AREA);
  const ids = new Int32Array(AREA), rim = new Uint8Array(AREA);
  const AX = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  let uid = 0, group = 0, hard = 1, M = null, over = [];

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function hex(h) { const c = rgb(h); return pack(c[0], c[1], c[2]); }
  function tone(h) {
    const b = rgb(h), D = [44, 16, 70], L = [255, 250, 220];
    const mix = (t, k) => pack(...b.map((v, i) => Math.round(v + (t[i] - v) * k)));
    return [mix(D, 0.56), mix(D, 0.28), mix(D, 0), mix(L, 0.24), mix(L, 0.52)];
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = a => mul(a, 1 / (Math.hypot(a[0], a[1], a[2]) || 1));

  function V(v) { return M ? [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]] : v; }
  function P(p) { return M ? add(V(p), [M[9], M[10], M[11]]) : p; }
  function spin(axis, a) {
    const [x, y, z] = norm(axis), c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // pivotを中心にaxisまわりへang回してからmoveだけ移動
  function pose(move, axis, ang, pivot, fn) {
    const prev = M, R = spin(axis, ang), p = pivot;
    const rp = [R[0] * p[0] + R[1] * p[1] + R[2] * p[2], R[3] * p[0] + R[4] * p[1] + R[5] * p[2], R[6] * p[0] + R[7] * p[1] + R[8] * p[2]];
    const T = add(sub(p, rp), move);
    if (prev) {
      const Q = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) Q.push(prev[r * 3] * R[c] + prev[r * 3 + 1] * R[3 + c] + prev[r * 3 + 2] * R[6 + c]);
      M = Q.concat(P(T));
    } else M = R.concat(T);
    fn();
    M = prev;
  }
  function grp(fn) { const g = group; group = g || ++uid; fn(); group = g; }
  function soft(fn) { const h = hard; hard = 0; fn(); hard = h; }

  function plot(i, d, mat, a, b, c, nx, ny, nz, f) {
    if (d <= dep[i]) return;
    const r = typeof mat === "function" ? mat(a, b, c, f) : mat;
    if (!r) return;
    const l = -0.26 * nx + 0.5 * ny + 0.82 * nz;
    dep[i] = d; low[i] = r[0]; ids[i] = group || uid; rim[i] = hard;
    col[i] = r[l > 0.95 ? 4 : l > 0.68 ? 3 : l > 0.2 ? 2 : l > -0.36 ? 1 : 0];
  }
  function each(x0, x1, y0, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(SIZE - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(SIZE - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5 - OX) / K, Y = (y + 0.5 - OY) / K;
        fn(y * SIZE + x, Y + X * 0.5, Y - X * 0.5, x, y);
      }
    }
  }

  // だ円体（axで傾けられる）。模様の座標は各軸の -1..1
  function ell(c, r, mat, ax) {
    uid++;
    c = P(c);
    const [e, f, g] = (ax || AX).map(V);
    const [p, q, s] = typeof r === "number" ? [r, r, r] : r;
    const wx = Math.hypot(p * (e[0] - e[1]), q * (f[0] - f[1]), s * (g[0] - g[1]));
    const wy = Math.hypot(p * ((e[0] + e[1]) / 2 - e[2]), q * ((f[0] + f[1]) / 2 - f[2]), s * ((g[0] + g[1]) / 2 - g[2]));
    const sx = OX + K * (c[0] - c[1]), sy = OY + K * ((c[0] + c[1]) / 2 - c[2]);
    const du = (e[0] + e[1] + e[2]) / p, dv = (f[0] + f[1] + f[2]) / q, dw = (g[0] + g[1] + g[2]) / s;
    const A = du * du + dv * dv + dw * dw;
    each(sx - K * wx, sx + K * wx, sy - K * wy, sy + K * wy, (i, X0, Y0) => {
      const ox = X0 - c[0], oy = Y0 - c[1], oz = -c[2];
      const u = (ox * e[0] + oy * e[1] + oz * e[2]) / p, v = (ox * f[0] + oy * f[1] + oz * f[2]) / q, w = (ox * g[0] + oy * g[1] + oz * g[2]) / s;
      const B = u * du + v * dv + w * dw, D = B * B - A * (u * u + v * v + w * w - 1);
      if (D < 0) return;
      const t = (Math.sqrt(D) - B) / A, a = u + t * du, b = v + t * dv, k = w + t * dw;
      const na = a / p, nb = b / q, nc = k / s;
      const nx = na * e[0] + nb * f[0] + nc * g[0], ny = na * e[1] + nb * f[1] + nc * g[1], nz = na * e[2] + nb * f[2] + nc * g[2];
      const len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      plot(i, X0 + Y0 + 3 * t, mat, a, b, k, nx / len, ny / len, nz / len);
    });
  }

  // AからBへの円柱・円すい台。模様は(周の角度, 軸方向の距離, 端面なら半径比/側面は-1)
  function cyl(A, B, ra, rb, mat) {
    uid++;
    A = P(A); B = P(B);
    const d = sub(B, A), h = Math.hypot(d[0], d[1], d[2]), w = mul(d, 1 / h), k = (rb - ra) / h;
    const p1 = norm(cross(w, Math.abs(w[2]) > 0.95 ? [1, 0, 0] : [0, 0, 1])), p2 = cross(w, p1);
    const da = w[0] + w[1] + w[2], dp = [1 - da * w[0], 1 - da * w[1], 1 - da * w[2]];
    const ends = [[A, ra], [B, rb]].map(([p, r]) => [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) / 2 - p[2]), K * r * 1.42 + 1, K * r * 1.23 + 1]);
    const a = dot(dp, dp) - k * k * da * da;
    each(Math.min(ends[0][0] - ends[0][2], ends[1][0] - ends[1][2]), Math.max(ends[0][0] + ends[0][2], ends[1][0] + ends[1][2]),
      Math.min(ends[0][1] - ends[0][3], ends[1][1] - ends[1][3]), Math.max(ends[0][1] + ends[0][3], ends[1][1] + ends[1][3]), (i, X0, Y0) => {
        const q = [X0 - A[0], Y0 - A[1], -A[2]], qa = dot(q, w), qp = [q[0] - qa * w[0], q[1] - qa * w[1], q[2] - qa * w[2]];
        const gr = ra + k * qa, b = dot(qp, dp) - k * da * gr, D = b * b - a * (dot(qp, qp) - gr * gr);
        let lo = -1e9, hi = 1e9, s, cap = false;
        if (Math.abs(da) > 1e-6) { lo = -qa / da; hi = (h - qa) / da; if (lo > hi) { const m = lo; lo = hi; hi = m; } }
        else if (qa < 0 || qa > h) return;
        if (a > 1e-9) {
          if (D < 0) return;
          const r1 = (-b - Math.sqrt(D)) / a, r2 = (-b + Math.sqrt(D)) / a;
          if (hi <= r2) { if (hi < r1) return; s = hi; cap = true; } else { if (r2 < lo) return; s = r2; }
        } else {
          if (D < 0) { s = hi; cap = true; }
          else {
            const r1 = (-b + Math.sqrt(D)) / a, r2 = (-b - Math.sqrt(D)) / a;
            if (hi >= r2 || hi <= r1) { s = hi; cap = true; } else if (r1 >= lo) s = r1; else return;
          }
        }
        const z = qa + s * da, rv = [qp[0] + s * dp[0], qp[1] + s * dp[1], qp[2] + s * dp[2]], rl = Math.sqrt(rv[0] * rv[0] + rv[1] * rv[1] + rv[2] * rv[2]) || 1e-6;
        let nx, ny, nz;
        if (cap) { const sg = da > 0 ? 1 : -1; nx = sg * w[0]; ny = sg * w[1]; nz = sg * w[2]; }
        else { nx = rv[0] / rl - k * w[0]; ny = rv[1] / rl - k * w[1]; nz = rv[2] / rl - k * w[2]; const m = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; nx /= m; ny /= m; nz /= m; }
        plot(i, X0 + Y0 + 3 * s, mat, Math.atan2(dot(rv, p2), dot(rv, p1)), z, cap ? rl / ((z > h / 2 ? rb : ra) || 1) : -1, nx, ny, nz);
      });
  }

  // 凸多角形の角柱。模様は(u, v, w, 面番号: -1は手前側の端面, -2は奥側)
  function prism(O, ax, pts, w0, w1, mat) {
    uid++;
    const U = V(ax[0]), W = V(ax[2]), T = V(ax[1]);
    O = P(O);
    let area = 0;
    pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
    const at = (u, v, w) => add(O, add(mul(U, u), add(mul(T, v), mul(W, w))));
    const planes = pts.map((p, i) => {
      const q = pts[(i + 1) % pts.length], sg = area > 0 ? 1 : -1;
      const n = norm(add(mul(U, (q[1] - p[1]) * sg), mul(T, (p[0] - q[0]) * sg)));
      return [n[0], n[1], n[2], dot(n, at(p[0], p[1], 0)), i];
    });
    planes.push([W[0], W[1], W[2], dot(W, at(0, 0, w1)), -1]);
    planes.push([-W[0], -W[1], -W[2], -dot(W, at(0, 0, w0)), -2]);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of pts) for (const w of [w0, w1]) {
      const v = at(p[0], p[1], w), x = OX + K * (v[0] - v[1]), y = OY + K * ((v[0] + v[1]) / 2 - v[2]);
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    each(x0, x1, y0, y1, (i, X0, Y0) => {
      let lo = -1e9, hi = 1e9, hit = null;
      for (const L of planes) {
        const den = L[0] + L[1] + L[2], num = L[3] - L[0] * X0 - L[1] * Y0;
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; hit = L; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return;
      }
      if (!hit || hi < lo) return;
      const r = [X0 + hi - O[0], Y0 + hi - O[1], hi - O[2]];
      plot(i, X0 + Y0 + 3 * hi, mat, dot(r, U), dot(r, T), dot(r, W), hit[0], hit[1], hit[2], hit[4]);
    });
  }
  // box: 面番号 1=右面(+x) 2=左面(+y) -1=上面
  function box(x0, x1, y0, y1, z0, z1, mat) { prism([0, 0, 0], AX, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], z0, z1, mat); }
  // xz面の形をy方向に厚みづけ（模様は x, z, y）
  function sideSlab(y0, y1, pts, mat) { prism([0, 0, 0], [[1, 0, 0], [0, 0, 1], [0, 1, 0]], pts, y0, y1, mat); }

  // 曲面: fn(u, v) が3D点を返す。表裏はdu×dvの向きで決まる
  function surf(fn, nu, nv, mat, back) {
    uid++;
    const pts = [], nrm = [], row = nu + 1;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) pts.push(P(fn(i / nu, j / nv)));
    for (let j = 0; j <= nv; j++) {
      const cj = Math.max(1, Math.min(nv - 1, j));
      for (let i = 0; i <= nu; i++) {
        const du = sub(pts[cj * row + Math.min(nu, i + 1)], pts[cj * row + Math.max(0, i - 1)]);
        nrm.push(norm(cross(du, sub(pts[(cj + 1) * row + i], pts[(cj - 1) * row + i]))));
      }
    }
    for (let j = 0; j < nv; j++) {
      for (let i = 0; i < nu; i++) {
        const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
        const ua = [i / nu, j / nv], ub = [(i + 1) / nu, j / nv], uc = [i / nu, (j + 1) / nv], ud = [(i + 1) / nu, (j + 1) / nv];
        tri([pts[a], pts[b], pts[d]], [ua, ub, ud], [nrm[a], nrm[b], nrm[d]], mat, back);
        tri([pts[a], pts[d], pts[c]], [ua, ud, uc], [nrm[a], nrm[d], nrm[c]], mat, back);
      }
    }
  }
  function tri(p, uv, n, mat, back) {
    const s = p.map(q => [OX + K * (q[0] - q[1]), OY + K * ((q[0] + q[1]) / 2 - q[2]), q[0] + q[1] + q[2]]);
    const [a, b, c] = s;
    const den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
    if (Math.abs(den) < 1e-6) return;
    each(Math.min(a[0], b[0], c[0]) - 1, Math.max(a[0], b[0], c[0]), Math.min(a[1], b[1], c[1]) - 1, Math.max(a[1], b[1], c[1]), (i, X0, Y0, x, y) => {
      const px = x + 0.5, py = y + 0.5;
      const l = ((b[1] - c[1]) * (px - c[0]) + (c[0] - b[0]) * (py - c[1])) / den;
      const m = ((c[1] - a[1]) * (px - c[0]) + (a[0] - c[0]) * (py - c[1])) / den;
      const k = 1 - l - m;
      if (l < -0.02 || m < -0.02 || k < -0.02) return;
      let nx = l * n[0][0] + m * n[1][0] + k * n[2][0], ny = l * n[0][1] + m * n[1][1] + k * n[2][1], nz = l * n[0][2] + m * n[1][2] + k * n[2][2];
      let side = mat;
      if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; side = back || mat; }
      const len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      plot(i, l * a[2] + m * b[2] + k * c[2], side, Math.max(0, Math.min(1, l * uv[0][0] + m * uv[1][0] + k * uv[2][0])), Math.max(0, Math.min(1, l * uv[0][1] + m * uv[1][1] + k * uv[2][1])), 0, nx / len, ny / len, nz / len);
    });
  }

  // 仕上げ用のドット（輪郭を描いた後に置く）
  function at2(p) { const q = P(p); return [Math.floor(OX + K * (q[0] - q[1])), Math.floor(OY + K * ((q[0] + q[1]) / 2 - q[2])), q[0] + q[1] + q[2]]; }
  function put(x, y, c, d) {
    if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) return;
    const i = y * SIZE + x;
    if (d !== undefined && col[i] && dep[i] > d) return;
    screen[i] = c;
  }
  function pix(x, y, c) { over.push(() => put(Math.round(x), Math.round(y), c)); }
  function spot(p, c, bias = 2, dx = 0, dy = 0) { const s = at2(p); over.push(() => put(s[0] + dx, s[1] + dy, c, s[2] + bias)); }
  function line3(p, q, c, bias = 2) {
    const a = at2(p), b = at2(q), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
    over.push(() => { for (let i = 0; i <= n; i++) put(Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c, a[2] + (b[2] - a[2]) * i / n + bias); });
  }
  function stamp(p, rows, pal, bias = 4, dx = 0, dy = 0) {
    const s = at2(p);
    over.push(() => rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(s[0] + dx - (row.length >> 1) + i, s[1] + dy - (rows.length >> 1) + j, pal[row[i]], s[2] + bias);
    }));
  }
  // きらめき（十字の星）
  function star(x, y, r, c) {
    if (r < 1) return;
    over.push(() => {
      for (let k = 1; k <= r; k++) {
        const q = k === r && r > 1 ? c : WHITE;
        put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
      }
      put(x, y, WHITE);
      if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    });
  }
  function twinkle(t, at, x, y, c, period) { const k = (t - at + period) % period; if (k < 7) star(x, y, [1, 2, 3, 3, 2, 1, 1][k], c); }

  function render(t) {
    col.fill(0); dep.fill(-1e9); ids.fill(0); screen.fill(0);
    uid = 0; group = 0; hard = 1; M = null; over = [];
    scene(t);
    // 手前の部品との境目と、外周の輪郭
    const front = (i, j) => col[j] && ids[j] !== ids[i] && dep[j] > dep[i] + (rim[j] ? 2.4 : 11);
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (col[i]) {
          screen[i] = front(i, i - 1) || front(i, i + 1) || front(i, i - SIZE) || front(i, i + SIZE) ? low[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE]) screen[i] = OUT;
      }
    }
    for (const f of over) f();
    return screen.slice();
  }
  const cache = [];

  const red = tone("#ee2d24"), red2 = tone("#c9141e"), bright = tone("#ff6a3c"), blot = tone("#3a1830"), ink = tone("#2c1c34"), pistil = tone("#8ab23a"), pollen = flat("#ffd23a"), stem = tone("#4f9e3a"), leaf = tone("#3b8a35"), vein = tone("#86c456");
  function blade(base, dir, len, wide, lift) {
    const d = norm(dir), side = norm(cross([0, 0, 1], d));
    surf((u, v) => {
      const s = Math.sin(Math.PI * Math.min(0.98, u * 0.92 + 0.04)) * (0.75 + 0.25 * Math.abs(Math.sin(u * 11))), a = (v - 0.5) * 2;
      return add(base, add(mul(d, len * u), add(mul(side, a * wide * s), [0, 0, lift * Math.sin(u * 2.5) + Math.abs(a) * 2 * s])));
    }, 12, 4, (u, v) => Math.abs(v - 0.5) < 0.09 ? vein : leaf);
  }
  function scene(t) {
    const w = t / N * TAU, sway = Math.sin(w);
    blade([0, 0, 3], [1, -0.8, 0], 23, 6, 7);
    blade([0, 0, 6], [-0.8, 1, 0], 21, 6, 8 + sway);
    blade([0, 0, 1], [0.9, 0.55, 0], 15, 4.5, 3);
    const top = [sway * 2, -sway * 2, 35], mid = [sway * 0.5 + 1, -sway * 0.5 - 1, 18];
    grp(() => { cyl([0, 0, 0], mid, 2, 1.7, stem); ell(mid, 1.7, stem); cyl(mid, top, 1.7, 1.6, stem); });
    // うつむいたつぼみ
    const b1 = [-8 + sway, 8 - sway, 24], b2 = [-13 + sway, 13 - sway, 20 + sway];
    grp(() => { cyl([0, 0, 9], b1, 1.2, 1.1, stem); ell(b1, 1.2, stem); cyl(b1, b2, 1.1, 1, stem); });
    ell(add(b2, [-0.5, 0.5, -4]), [3.4, 3.4, 5], (u, v, z) => z < -0.45 ? red : Math.abs(u + v) < 0.22 ? vein : stem);
    const n = norm([1, 1, 1.3]), e1 = norm([1, -1, 0]), e2 = cross(n, e1);
    pose([0, 0, 0], n, 0.07 * sway, top, () => {
      // 四枚の花びら（奥と左右を先に、手前を上に重ねる）
      for (const [th, k, layer, R] of [[-1.5708, 0, 0, 20.5], [0.05, 1, 0.9, 20], [3.09, 2, 0.9, 20], [1.5708, 3, 2, 17.5]]) {
        const lift = 7.5 + 2.4 * Math.sin(w + k * 1.7);
        const at = (u, v) => {
          const a = th + (u - 0.5) * 1.95, r = v * R * (1 - 0.25 * Math.pow(2 * u - 1, 2) * v - 0.035 * Math.abs(Math.sin(u * 9.4)) * v);
          const h = lift * v * v + 1.3 * Math.sin(u * 12 + k) * v * v + layer;
          return add(top, add(add(mul(e1, Math.cos(a) * r), mul(e2, Math.sin(a) * r)), mul(n, h)));
        };
        const face = (u, v) => {
          if (v < 0.3) return blot;
          if (v < 0.42 && Math.sin(u * 30) > 0) return blot;
          if (v > 0.9) return bright;
          return Math.sin(u * 24) > 0.8 && v < 0.82 ? red2 : red;
        };
        surf(at, 12, 5, (u, v) => v > 0.88 ? bright : red2, face);
      }
      ell(add(top, mul(n, 4)), [5.2, 5.2, 2.4], ink, [e1, e2, n]);
      for (let i = 0; i < 11; i++) {
        const a = i / 11 * TAU + 0.15 * sway, p = add(top, add(mul(n, 7), add(mul(e1, Math.cos(a) * 5.6), mul(e2, Math.sin(a) * 5.6))));
        ell(p, 1.15, i % 3 ? ink : pollen);
      }
      ell(add(top, mul(n, 7.5)), [2.8, 2.8, 2.6], pistil, [e1, e2, n]);
      spot(add(top, mul(n, 10.5)), hex("#e9ff9a"), 6);
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return nat_red_poppy_iso;
},
function(){
const nat_blue_forget_me_not_iso = (() => {
  // 青い忘れな草　12fps・24コマ（アイソメトリック立体）
  const N = 24, OX = 40, OY = 60, K = 0.92;
  // 2:1アイソメ投影: sx = OX + x - y, sy = OY + (x + y) / 2 - z。画素ごとに視線(1,1,1)と立体の交点を求める
  const SIZE = 80, AREA = SIZE * SIZE, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(SIZE, SIZE);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(AREA), low = new Uint32Array(AREA), dep = new Float32Array(AREA);
  const ids = new Int32Array(AREA), rim = new Uint8Array(AREA);
  const AX = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  let uid = 0, group = 0, hard = 1, M = null, over = [];

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function hex(h) { const c = rgb(h); return pack(c[0], c[1], c[2]); }
  function tone(h) {
    const b = rgb(h), D = [44, 16, 70], L = [255, 250, 220];
    const mix = (t, k) => pack(...b.map((v, i) => Math.round(v + (t[i] - v) * k)));
    return [mix(D, 0.56), mix(D, 0.28), mix(D, 0), mix(L, 0.24), mix(L, 0.52)];
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = a => mul(a, 1 / (Math.hypot(a[0], a[1], a[2]) || 1));

  function V(v) { return M ? [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]] : v; }
  function P(p) { return M ? add(V(p), [M[9], M[10], M[11]]) : p; }
  function spin(axis, a) {
    const [x, y, z] = norm(axis), c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // pivotを中心にaxisまわりへang回してからmoveだけ移動
  function pose(move, axis, ang, pivot, fn) {
    const prev = M, R = spin(axis, ang), p = pivot;
    const rp = [R[0] * p[0] + R[1] * p[1] + R[2] * p[2], R[3] * p[0] + R[4] * p[1] + R[5] * p[2], R[6] * p[0] + R[7] * p[1] + R[8] * p[2]];
    const T = add(sub(p, rp), move);
    if (prev) {
      const Q = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) Q.push(prev[r * 3] * R[c] + prev[r * 3 + 1] * R[3 + c] + prev[r * 3 + 2] * R[6 + c]);
      M = Q.concat(P(T));
    } else M = R.concat(T);
    fn();
    M = prev;
  }
  function grp(fn) { const g = group; group = g || ++uid; fn(); group = g; }
  function soft(fn) { const h = hard; hard = 0; fn(); hard = h; }

  function plot(i, d, mat, a, b, c, nx, ny, nz, f) {
    if (d <= dep[i]) return;
    const r = typeof mat === "function" ? mat(a, b, c, f) : mat;
    if (!r) return;
    const l = -0.26 * nx + 0.5 * ny + 0.82 * nz;
    dep[i] = d; low[i] = r[0]; ids[i] = group || uid; rim[i] = hard;
    col[i] = r[l > 0.95 ? 4 : l > 0.68 ? 3 : l > 0.2 ? 2 : l > -0.36 ? 1 : 0];
  }
  function each(x0, x1, y0, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(SIZE - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(SIZE - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5 - OX) / K, Y = (y + 0.5 - OY) / K;
        fn(y * SIZE + x, Y + X * 0.5, Y - X * 0.5, x, y);
      }
    }
  }

  // だ円体（axで傾けられる）。模様の座標は各軸の -1..1
  function ell(c, r, mat, ax) {
    uid++;
    c = P(c);
    const [e, f, g] = (ax || AX).map(V);
    const [p, q, s] = typeof r === "number" ? [r, r, r] : r;
    const wx = Math.hypot(p * (e[0] - e[1]), q * (f[0] - f[1]), s * (g[0] - g[1]));
    const wy = Math.hypot(p * ((e[0] + e[1]) / 2 - e[2]), q * ((f[0] + f[1]) / 2 - f[2]), s * ((g[0] + g[1]) / 2 - g[2]));
    const sx = OX + K * (c[0] - c[1]), sy = OY + K * ((c[0] + c[1]) / 2 - c[2]);
    const du = (e[0] + e[1] + e[2]) / p, dv = (f[0] + f[1] + f[2]) / q, dw = (g[0] + g[1] + g[2]) / s;
    const A = du * du + dv * dv + dw * dw;
    each(sx - K * wx, sx + K * wx, sy - K * wy, sy + K * wy, (i, X0, Y0) => {
      const ox = X0 - c[0], oy = Y0 - c[1], oz = -c[2];
      const u = (ox * e[0] + oy * e[1] + oz * e[2]) / p, v = (ox * f[0] + oy * f[1] + oz * f[2]) / q, w = (ox * g[0] + oy * g[1] + oz * g[2]) / s;
      const B = u * du + v * dv + w * dw, D = B * B - A * (u * u + v * v + w * w - 1);
      if (D < 0) return;
      const t = (Math.sqrt(D) - B) / A, a = u + t * du, b = v + t * dv, k = w + t * dw;
      const na = a / p, nb = b / q, nc = k / s;
      const nx = na * e[0] + nb * f[0] + nc * g[0], ny = na * e[1] + nb * f[1] + nc * g[1], nz = na * e[2] + nb * f[2] + nc * g[2];
      const len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      plot(i, X0 + Y0 + 3 * t, mat, a, b, k, nx / len, ny / len, nz / len);
    });
  }

  // AからBへの円柱・円すい台。模様は(周の角度, 軸方向の距離, 端面なら半径比/側面は-1)
  function cyl(A, B, ra, rb, mat) {
    uid++;
    A = P(A); B = P(B);
    const d = sub(B, A), h = Math.hypot(d[0], d[1], d[2]), w = mul(d, 1 / h), k = (rb - ra) / h;
    const p1 = norm(cross(w, Math.abs(w[2]) > 0.95 ? [1, 0, 0] : [0, 0, 1])), p2 = cross(w, p1);
    const da = w[0] + w[1] + w[2], dp = [1 - da * w[0], 1 - da * w[1], 1 - da * w[2]];
    const ends = [[A, ra], [B, rb]].map(([p, r]) => [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) / 2 - p[2]), K * r * 1.42 + 1, K * r * 1.23 + 1]);
    const a = dot(dp, dp) - k * k * da * da;
    each(Math.min(ends[0][0] - ends[0][2], ends[1][0] - ends[1][2]), Math.max(ends[0][0] + ends[0][2], ends[1][0] + ends[1][2]),
      Math.min(ends[0][1] - ends[0][3], ends[1][1] - ends[1][3]), Math.max(ends[0][1] + ends[0][3], ends[1][1] + ends[1][3]), (i, X0, Y0) => {
        const q = [X0 - A[0], Y0 - A[1], -A[2]], qa = dot(q, w), qp = [q[0] - qa * w[0], q[1] - qa * w[1], q[2] - qa * w[2]];
        const gr = ra + k * qa, b = dot(qp, dp) - k * da * gr, D = b * b - a * (dot(qp, qp) - gr * gr);
        let lo = -1e9, hi = 1e9, s, cap = false;
        if (Math.abs(da) > 1e-6) { lo = -qa / da; hi = (h - qa) / da; if (lo > hi) { const m = lo; lo = hi; hi = m; } }
        else if (qa < 0 || qa > h) return;
        if (a > 1e-9) {
          if (D < 0) return;
          const r1 = (-b - Math.sqrt(D)) / a, r2 = (-b + Math.sqrt(D)) / a;
          if (hi <= r2) { if (hi < r1) return; s = hi; cap = true; } else { if (r2 < lo) return; s = r2; }
        } else {
          if (D < 0) { s = hi; cap = true; }
          else {
            const r1 = (-b + Math.sqrt(D)) / a, r2 = (-b - Math.sqrt(D)) / a;
            if (hi >= r2 || hi <= r1) { s = hi; cap = true; } else if (r1 >= lo) s = r1; else return;
          }
        }
        const z = qa + s * da, rv = [qp[0] + s * dp[0], qp[1] + s * dp[1], qp[2] + s * dp[2]], rl = Math.sqrt(rv[0] * rv[0] + rv[1] * rv[1] + rv[2] * rv[2]) || 1e-6;
        let nx, ny, nz;
        if (cap) { const sg = da > 0 ? 1 : -1; nx = sg * w[0]; ny = sg * w[1]; nz = sg * w[2]; }
        else { nx = rv[0] / rl - k * w[0]; ny = rv[1] / rl - k * w[1]; nz = rv[2] / rl - k * w[2]; const m = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; nx /= m; ny /= m; nz /= m; }
        plot(i, X0 + Y0 + 3 * s, mat, Math.atan2(dot(rv, p2), dot(rv, p1)), z, cap ? rl / ((z > h / 2 ? rb : ra) || 1) : -1, nx, ny, nz);
      });
  }

  // 凸多角形の角柱。模様は(u, v, w, 面番号: -1は手前側の端面, -2は奥側)
  function prism(O, ax, pts, w0, w1, mat) {
    uid++;
    const U = V(ax[0]), W = V(ax[2]), T = V(ax[1]);
    O = P(O);
    let area = 0;
    pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
    const at = (u, v, w) => add(O, add(mul(U, u), add(mul(T, v), mul(W, w))));
    const planes = pts.map((p, i) => {
      const q = pts[(i + 1) % pts.length], sg = area > 0 ? 1 : -1;
      const n = norm(add(mul(U, (q[1] - p[1]) * sg), mul(T, (p[0] - q[0]) * sg)));
      return [n[0], n[1], n[2], dot(n, at(p[0], p[1], 0)), i];
    });
    planes.push([W[0], W[1], W[2], dot(W, at(0, 0, w1)), -1]);
    planes.push([-W[0], -W[1], -W[2], -dot(W, at(0, 0, w0)), -2]);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of pts) for (const w of [w0, w1]) {
      const v = at(p[0], p[1], w), x = OX + K * (v[0] - v[1]), y = OY + K * ((v[0] + v[1]) / 2 - v[2]);
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    each(x0, x1, y0, y1, (i, X0, Y0) => {
      let lo = -1e9, hi = 1e9, hit = null;
      for (const L of planes) {
        const den = L[0] + L[1] + L[2], num = L[3] - L[0] * X0 - L[1] * Y0;
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; hit = L; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return;
      }
      if (!hit || hi < lo) return;
      const r = [X0 + hi - O[0], Y0 + hi - O[1], hi - O[2]];
      plot(i, X0 + Y0 + 3 * hi, mat, dot(r, U), dot(r, T), dot(r, W), hit[0], hit[1], hit[2], hit[4]);
    });
  }
  // box: 面番号 1=右面(+x) 2=左面(+y) -1=上面
  function box(x0, x1, y0, y1, z0, z1, mat) { prism([0, 0, 0], AX, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], z0, z1, mat); }
  // xz面の形をy方向に厚みづけ（模様は x, z, y）
  function sideSlab(y0, y1, pts, mat) { prism([0, 0, 0], [[1, 0, 0], [0, 0, 1], [0, 1, 0]], pts, y0, y1, mat); }

  // 曲面: fn(u, v) が3D点を返す。表裏はdu×dvの向きで決まる
  function surf(fn, nu, nv, mat, back) {
    uid++;
    const pts = [], nrm = [], row = nu + 1;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) pts.push(P(fn(i / nu, j / nv)));
    for (let j = 0; j <= nv; j++) {
      const cj = Math.max(1, Math.min(nv - 1, j));
      for (let i = 0; i <= nu; i++) {
        const du = sub(pts[cj * row + Math.min(nu, i + 1)], pts[cj * row + Math.max(0, i - 1)]);
        nrm.push(norm(cross(du, sub(pts[(cj + 1) * row + i], pts[(cj - 1) * row + i]))));
      }
    }
    for (let j = 0; j < nv; j++) {
      for (let i = 0; i < nu; i++) {
        const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
        const ua = [i / nu, j / nv], ub = [(i + 1) / nu, j / nv], uc = [i / nu, (j + 1) / nv], ud = [(i + 1) / nu, (j + 1) / nv];
        tri([pts[a], pts[b], pts[d]], [ua, ub, ud], [nrm[a], nrm[b], nrm[d]], mat, back);
        tri([pts[a], pts[d], pts[c]], [ua, ud, uc], [nrm[a], nrm[d], nrm[c]], mat, back);
      }
    }
  }
  function tri(p, uv, n, mat, back) {
    const s = p.map(q => [OX + K * (q[0] - q[1]), OY + K * ((q[0] + q[1]) / 2 - q[2]), q[0] + q[1] + q[2]]);
    const [a, b, c] = s;
    const den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
    if (Math.abs(den) < 1e-6) return;
    each(Math.min(a[0], b[0], c[0]) - 1, Math.max(a[0], b[0], c[0]), Math.min(a[1], b[1], c[1]) - 1, Math.max(a[1], b[1], c[1]), (i, X0, Y0, x, y) => {
      const px = x + 0.5, py = y + 0.5;
      const l = ((b[1] - c[1]) * (px - c[0]) + (c[0] - b[0]) * (py - c[1])) / den;
      const m = ((c[1] - a[1]) * (px - c[0]) + (a[0] - c[0]) * (py - c[1])) / den;
      const k = 1 - l - m;
      if (l < -0.02 || m < -0.02 || k < -0.02) return;
      let nx = l * n[0][0] + m * n[1][0] + k * n[2][0], ny = l * n[0][1] + m * n[1][1] + k * n[2][1], nz = l * n[0][2] + m * n[1][2] + k * n[2][2];
      let side = mat;
      if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; side = back || mat; }
      const len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      plot(i, l * a[2] + m * b[2] + k * c[2], side, Math.max(0, Math.min(1, l * uv[0][0] + m * uv[1][0] + k * uv[2][0])), Math.max(0, Math.min(1, l * uv[0][1] + m * uv[1][1] + k * uv[2][1])), 0, nx / len, ny / len, nz / len);
    });
  }

  // 仕上げ用のドット（輪郭を描いた後に置く）
  function at2(p) { const q = P(p); return [Math.floor(OX + K * (q[0] - q[1])), Math.floor(OY + K * ((q[0] + q[1]) / 2 - q[2])), q[0] + q[1] + q[2]]; }
  function put(x, y, c, d) {
    if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) return;
    const i = y * SIZE + x;
    if (d !== undefined && col[i] && dep[i] > d) return;
    screen[i] = c;
  }
  function pix(x, y, c) { over.push(() => put(Math.round(x), Math.round(y), c)); }
  function spot(p, c, bias = 2, dx = 0, dy = 0) { const s = at2(p); over.push(() => put(s[0] + dx, s[1] + dy, c, s[2] + bias)); }
  function line3(p, q, c, bias = 2) {
    const a = at2(p), b = at2(q), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
    over.push(() => { for (let i = 0; i <= n; i++) put(Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c, a[2] + (b[2] - a[2]) * i / n + bias); });
  }
  function stamp(p, rows, pal, bias = 4, dx = 0, dy = 0) {
    const s = at2(p);
    over.push(() => rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(s[0] + dx - (row.length >> 1) + i, s[1] + dy - (rows.length >> 1) + j, pal[row[i]], s[2] + bias);
    }));
  }
  // きらめき（十字の星）
  function star(x, y, r, c) {
    if (r < 1) return;
    over.push(() => {
      for (let k = 1; k <= r; k++) {
        const q = k === r && r > 1 ? c : WHITE;
        put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
      }
      put(x, y, WHITE);
      if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    });
  }
  function twinkle(t, at, x, y, c, period) { const k = (t - at + period) % period; if (k < 7) star(x, y, [1, 2, 3, 3, 2, 1, 1][k], c); }

  function render(t) {
    col.fill(0); dep.fill(-1e9); ids.fill(0); screen.fill(0);
    uid = 0; group = 0; hard = 1; M = null; over = [];
    scene(t);
    // 手前の部品との境目と、外周の輪郭
    const front = (i, j) => col[j] && ids[j] !== ids[i] && dep[j] > dep[i] + (rim[j] ? 2.4 : 11);
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (col[i]) {
          screen[i] = front(i, i - 1) || front(i, i + 1) || front(i, i - SIZE) || front(i, i + SIZE) ? low[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE]) screen[i] = OUT;
      }
    }
    for (const f of over) f();
    return screen.slice();
  }
  const cache = [];

  const blue = tone("#4b9cf2"), blue2 = tone("#2f76dc"), pale = flat("#d9f1ff"), gold = tone("#ffd12c"), bud = tone("#a675e0"), stem = tone("#4d9c3a"), leaf = tone("#3a8a3a"), vein = tone("#84c85a");
  function blade(base, dir, len, wide, lift) {
    const d = norm(dir), side = norm(cross([0, 0, 1], d));
    surf((u, v) => {
      const s = Math.sin(Math.PI * Math.min(0.98, u * 0.92 + 0.04)), a = (v - 0.5) * 2;
      return add(base, add(mul(d, len * u), add(mul(side, a * wide * s), [0, 0, lift * Math.sin(u * 2.3) + Math.abs(a) * 2 * s])));
    }, 8, 4, (u, v) => Math.abs(v - 0.5) < 0.1 ? vein : leaf);
  }
  function scene(t) {
    const w = t / N * TAU;
    for (const [dx, dy, len, lift, ph] of [[-1, -0.2, 20, 12, 0], [0.1, -1, 20, 12, 1], [1, -0.7, 24, 8, 2], [-0.7, 1, 24, 8, 3], [1, 0.25, 18, 6, 4], [0.25, 1, 18, 6, 5], [1, 1, 12, 5, 6]]) {
      blade([0, 0, 2], [dx, dy, 0], len, 5.5, lift + 0.8 * Math.sin(w + ph));
    }
    const n = norm([1, 1, 1.25]), e1 = norm([1, -1, 0]), e2 = cross(n, e1), C = [0, 0, 32];
    const place = (a, b, d) => add(C, add(add(mul(e1, a), mul(e2, b)), mul(n, d)));
    // [横, 縦, 奥行き, 大きさ, 回転]
    const blooms = [[-3, -13, -5, 0.9, 0.2], [9, -10, -3, 0.95, 0.9], [-13, -6, -2, 0.95, 0.5], [1, -3, 1, 1.05, 0], [15, -1, -1, 0.85, 0.35], [-8, 4, 2, 1, 1], [8, 6, 3, 1.05, 0.6], [-17, 5, -2, 0.75, 0.1], [0, 11, 3, 0.9, 0.8]];
    blooms.forEach(([a, b, d, s, rot], i) => {
      const dx = 1.1 * Math.sin(w + i * 1.3), dy = 0.7 * Math.sin(w * 2 + i * 2.1), c = place(a + dx, b + dy, d);
      cyl([0, 0, 4], add(c, mul(n, -2)), 1.1, 0.8, stem);
      for (let k = 0; k < 5; k++) {
        const ang = k / 5 * TAU + rot, dir = add(mul(e1, Math.cos(ang)), mul(e2, Math.sin(ang))), q = cross(n, dir);
        ell(add(c, mul(dir, 3.7 * s)), [3.5 * s, 3 * s, 1.4], (u, v) => u < -0.45 ? pale : i % 3 === 0 ? blue2 : blue, [dir, q, n]);
      }
      ell(add(c, mul(n, 1.8)), 1.9 * s, gold);
      spot(add(c, mul(n, 4)), hex("#fff6a8"), 4, -1, -1);
    });
    for (const [a, b, ph, m] of [[16, -10, 0, bud], [19, -6, 2, blue2], [-19, -3, 4, bud], [-15, 11, 1, blue2]]) {
      const c = place(a + Math.sin(w + ph), b, -1);
      cyl([0, 0, 8], c, 0.9, 0.7, stem);
      ell(c, 2.3, m);
    }
    twinkle(t, 3, 19, 15, hex("#9fd6ff"), 24);
    twinkle(t, 11, 63, 24, hex("#9fd6ff"), 24);
    twinkle(t, 19, 40, 9, hex("#9fd6ff"), 24);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return nat_blue_forget_me_not_iso;
},
function(){
const nat_dandelion_yellow_iso = (() => {
  // 黄色いたんぽぽ　12fps・24コマ（アイソメトリック立体）
  const N = 24, OX = 40, OY = 58, K = 0.84;
  // 2:1アイソメ投影: sx = OX + x - y, sy = OY + (x + y) / 2 - z。画素ごとに視線(1,1,1)と立体の交点を求める
  const SIZE = 80, AREA = SIZE * SIZE, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(SIZE, SIZE);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(AREA), low = new Uint32Array(AREA), dep = new Float32Array(AREA);
  const ids = new Int32Array(AREA), rim = new Uint8Array(AREA);
  const AX = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  let uid = 0, group = 0, hard = 1, M = null, over = [];

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function hex(h) { const c = rgb(h); return pack(c[0], c[1], c[2]); }
  function tone(h) {
    const b = rgb(h), D = [44, 16, 70], L = [255, 250, 220];
    const mix = (t, k) => pack(...b.map((v, i) => Math.round(v + (t[i] - v) * k)));
    return [mix(D, 0.56), mix(D, 0.28), mix(D, 0), mix(L, 0.24), mix(L, 0.52)];
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = a => mul(a, 1 / (Math.hypot(a[0], a[1], a[2]) || 1));

  function V(v) { return M ? [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]] : v; }
  function P(p) { return M ? add(V(p), [M[9], M[10], M[11]]) : p; }
  function spin(axis, a) {
    const [x, y, z] = norm(axis), c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  // pivotを中心にaxisまわりへang回してからmoveだけ移動
  function pose(move, axis, ang, pivot, fn) {
    const prev = M, R = spin(axis, ang), p = pivot;
    const rp = [R[0] * p[0] + R[1] * p[1] + R[2] * p[2], R[3] * p[0] + R[4] * p[1] + R[5] * p[2], R[6] * p[0] + R[7] * p[1] + R[8] * p[2]];
    const T = add(sub(p, rp), move);
    if (prev) {
      const Q = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) Q.push(prev[r * 3] * R[c] + prev[r * 3 + 1] * R[3 + c] + prev[r * 3 + 2] * R[6 + c]);
      M = Q.concat(P(T));
    } else M = R.concat(T);
    fn();
    M = prev;
  }
  function grp(fn) { const g = group; group = g || ++uid; fn(); group = g; }
  function soft(fn) { const h = hard; hard = 0; fn(); hard = h; }

  function plot(i, d, mat, a, b, c, nx, ny, nz, f) {
    if (d <= dep[i]) return;
    const r = typeof mat === "function" ? mat(a, b, c, f) : mat;
    if (!r) return;
    const l = -0.26 * nx + 0.5 * ny + 0.82 * nz;
    dep[i] = d; low[i] = r[0]; ids[i] = group || uid; rim[i] = hard;
    col[i] = r[l > 0.95 ? 4 : l > 0.68 ? 3 : l > 0.2 ? 2 : l > -0.36 ? 1 : 0];
  }
  function each(x0, x1, y0, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(SIZE - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(SIZE - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5 - OX) / K, Y = (y + 0.5 - OY) / K;
        fn(y * SIZE + x, Y + X * 0.5, Y - X * 0.5, x, y);
      }
    }
  }

  // だ円体（axで傾けられる）。模様の座標は各軸の -1..1
  function ell(c, r, mat, ax) {
    uid++;
    c = P(c);
    const [e, f, g] = (ax || AX).map(V);
    const [p, q, s] = typeof r === "number" ? [r, r, r] : r;
    const wx = Math.hypot(p * (e[0] - e[1]), q * (f[0] - f[1]), s * (g[0] - g[1]));
    const wy = Math.hypot(p * ((e[0] + e[1]) / 2 - e[2]), q * ((f[0] + f[1]) / 2 - f[2]), s * ((g[0] + g[1]) / 2 - g[2]));
    const sx = OX + K * (c[0] - c[1]), sy = OY + K * ((c[0] + c[1]) / 2 - c[2]);
    const du = (e[0] + e[1] + e[2]) / p, dv = (f[0] + f[1] + f[2]) / q, dw = (g[0] + g[1] + g[2]) / s;
    const A = du * du + dv * dv + dw * dw;
    each(sx - K * wx, sx + K * wx, sy - K * wy, sy + K * wy, (i, X0, Y0) => {
      const ox = X0 - c[0], oy = Y0 - c[1], oz = -c[2];
      const u = (ox * e[0] + oy * e[1] + oz * e[2]) / p, v = (ox * f[0] + oy * f[1] + oz * f[2]) / q, w = (ox * g[0] + oy * g[1] + oz * g[2]) / s;
      const B = u * du + v * dv + w * dw, D = B * B - A * (u * u + v * v + w * w - 1);
      if (D < 0) return;
      const t = (Math.sqrt(D) - B) / A, a = u + t * du, b = v + t * dv, k = w + t * dw;
      const na = a / p, nb = b / q, nc = k / s;
      const nx = na * e[0] + nb * f[0] + nc * g[0], ny = na * e[1] + nb * f[1] + nc * g[1], nz = na * e[2] + nb * f[2] + nc * g[2];
      const len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      plot(i, X0 + Y0 + 3 * t, mat, a, b, k, nx / len, ny / len, nz / len);
    });
  }

  // AからBへの円柱・円すい台。模様は(周の角度, 軸方向の距離, 端面なら半径比/側面は-1)
  function cyl(A, B, ra, rb, mat) {
    uid++;
    A = P(A); B = P(B);
    const d = sub(B, A), h = Math.hypot(d[0], d[1], d[2]), w = mul(d, 1 / h), k = (rb - ra) / h;
    const p1 = norm(cross(w, Math.abs(w[2]) > 0.95 ? [1, 0, 0] : [0, 0, 1])), p2 = cross(w, p1);
    const da = w[0] + w[1] + w[2], dp = [1 - da * w[0], 1 - da * w[1], 1 - da * w[2]];
    const ends = [[A, ra], [B, rb]].map(([p, r]) => [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) / 2 - p[2]), K * r * 1.42 + 1, K * r * 1.23 + 1]);
    const a = dot(dp, dp) - k * k * da * da;
    each(Math.min(ends[0][0] - ends[0][2], ends[1][0] - ends[1][2]), Math.max(ends[0][0] + ends[0][2], ends[1][0] + ends[1][2]),
      Math.min(ends[0][1] - ends[0][3], ends[1][1] - ends[1][3]), Math.max(ends[0][1] + ends[0][3], ends[1][1] + ends[1][3]), (i, X0, Y0) => {
        const q = [X0 - A[0], Y0 - A[1], -A[2]], qa = dot(q, w), qp = [q[0] - qa * w[0], q[1] - qa * w[1], q[2] - qa * w[2]];
        const gr = ra + k * qa, b = dot(qp, dp) - k * da * gr, D = b * b - a * (dot(qp, qp) - gr * gr);
        let lo = -1e9, hi = 1e9, s, cap = false;
        if (Math.abs(da) > 1e-6) { lo = -qa / da; hi = (h - qa) / da; if (lo > hi) { const m = lo; lo = hi; hi = m; } }
        else if (qa < 0 || qa > h) return;
        if (a > 1e-9) {
          if (D < 0) return;
          const r1 = (-b - Math.sqrt(D)) / a, r2 = (-b + Math.sqrt(D)) / a;
          if (hi <= r2) { if (hi < r1) return; s = hi; cap = true; } else { if (r2 < lo) return; s = r2; }
        } else {
          if (D < 0) { s = hi; cap = true; }
          else {
            const r1 = (-b + Math.sqrt(D)) / a, r2 = (-b - Math.sqrt(D)) / a;
            if (hi >= r2 || hi <= r1) { s = hi; cap = true; } else if (r1 >= lo) s = r1; else return;
          }
        }
        const z = qa + s * da, rv = [qp[0] + s * dp[0], qp[1] + s * dp[1], qp[2] + s * dp[2]], rl = Math.sqrt(rv[0] * rv[0] + rv[1] * rv[1] + rv[2] * rv[2]) || 1e-6;
        let nx, ny, nz;
        if (cap) { const sg = da > 0 ? 1 : -1; nx = sg * w[0]; ny = sg * w[1]; nz = sg * w[2]; }
        else { nx = rv[0] / rl - k * w[0]; ny = rv[1] / rl - k * w[1]; nz = rv[2] / rl - k * w[2]; const m = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; nx /= m; ny /= m; nz /= m; }
        plot(i, X0 + Y0 + 3 * s, mat, Math.atan2(dot(rv, p2), dot(rv, p1)), z, cap ? rl / ((z > h / 2 ? rb : ra) || 1) : -1, nx, ny, nz);
      });
  }

  // 凸多角形の角柱。模様は(u, v, w, 面番号: -1は手前側の端面, -2は奥側)
  function prism(O, ax, pts, w0, w1, mat) {
    uid++;
    const U = V(ax[0]), W = V(ax[2]), T = V(ax[1]);
    O = P(O);
    let area = 0;
    pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
    const at = (u, v, w) => add(O, add(mul(U, u), add(mul(T, v), mul(W, w))));
    const planes = pts.map((p, i) => {
      const q = pts[(i + 1) % pts.length], sg = area > 0 ? 1 : -1;
      const n = norm(add(mul(U, (q[1] - p[1]) * sg), mul(T, (p[0] - q[0]) * sg)));
      return [n[0], n[1], n[2], dot(n, at(p[0], p[1], 0)), i];
    });
    planes.push([W[0], W[1], W[2], dot(W, at(0, 0, w1)), -1]);
    planes.push([-W[0], -W[1], -W[2], -dot(W, at(0, 0, w0)), -2]);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of pts) for (const w of [w0, w1]) {
      const v = at(p[0], p[1], w), x = OX + K * (v[0] - v[1]), y = OY + K * ((v[0] + v[1]) / 2 - v[2]);
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    each(x0, x1, y0, y1, (i, X0, Y0) => {
      let lo = -1e9, hi = 1e9, hit = null;
      for (const L of planes) {
        const den = L[0] + L[1] + L[2], num = L[3] - L[0] * X0 - L[1] * Y0;
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; hit = L; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return;
      }
      if (!hit || hi < lo) return;
      const r = [X0 + hi - O[0], Y0 + hi - O[1], hi - O[2]];
      plot(i, X0 + Y0 + 3 * hi, mat, dot(r, U), dot(r, T), dot(r, W), hit[0], hit[1], hit[2], hit[4]);
    });
  }
  // box: 面番号 1=右面(+x) 2=左面(+y) -1=上面
  function box(x0, x1, y0, y1, z0, z1, mat) { prism([0, 0, 0], AX, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], z0, z1, mat); }
  // xz面の形をy方向に厚みづけ（模様は x, z, y）
  function sideSlab(y0, y1, pts, mat) { prism([0, 0, 0], [[1, 0, 0], [0, 0, 1], [0, 1, 0]], pts, y0, y1, mat); }

  // 曲面: fn(u, v) が3D点を返す。表裏はdu×dvの向きで決まる
  function surf(fn, nu, nv, mat, back) {
    uid++;
    const pts = [], nrm = [], row = nu + 1;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) pts.push(P(fn(i / nu, j / nv)));
    for (let j = 0; j <= nv; j++) {
      const cj = Math.max(1, Math.min(nv - 1, j));
      for (let i = 0; i <= nu; i++) {
        const du = sub(pts[cj * row + Math.min(nu, i + 1)], pts[cj * row + Math.max(0, i - 1)]);
        nrm.push(norm(cross(du, sub(pts[(cj + 1) * row + i], pts[(cj - 1) * row + i]))));
      }
    }
    for (let j = 0; j < nv; j++) {
      for (let i = 0; i < nu; i++) {
        const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
        const ua = [i / nu, j / nv], ub = [(i + 1) / nu, j / nv], uc = [i / nu, (j + 1) / nv], ud = [(i + 1) / nu, (j + 1) / nv];
        tri([pts[a], pts[b], pts[d]], [ua, ub, ud], [nrm[a], nrm[b], nrm[d]], mat, back);
        tri([pts[a], pts[d], pts[c]], [ua, ud, uc], [nrm[a], nrm[d], nrm[c]], mat, back);
      }
    }
  }
  function tri(p, uv, n, mat, back) {
    const s = p.map(q => [OX + K * (q[0] - q[1]), OY + K * ((q[0] + q[1]) / 2 - q[2]), q[0] + q[1] + q[2]]);
    const [a, b, c] = s;
    const den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
    if (Math.abs(den) < 1e-6) return;
    each(Math.min(a[0], b[0], c[0]) - 1, Math.max(a[0], b[0], c[0]), Math.min(a[1], b[1], c[1]) - 1, Math.max(a[1], b[1], c[1]), (i, X0, Y0, x, y) => {
      const px = x + 0.5, py = y + 0.5;
      const l = ((b[1] - c[1]) * (px - c[0]) + (c[0] - b[0]) * (py - c[1])) / den;
      const m = ((c[1] - a[1]) * (px - c[0]) + (a[0] - c[0]) * (py - c[1])) / den;
      const k = 1 - l - m;
      if (l < -0.02 || m < -0.02 || k < -0.02) return;
      let nx = l * n[0][0] + m * n[1][0] + k * n[2][0], ny = l * n[0][1] + m * n[1][1] + k * n[2][1], nz = l * n[0][2] + m * n[1][2] + k * n[2][2];
      let side = mat;
      if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; side = back || mat; }
      const len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      plot(i, l * a[2] + m * b[2] + k * c[2], side, Math.max(0, Math.min(1, l * uv[0][0] + m * uv[1][0] + k * uv[2][0])), Math.max(0, Math.min(1, l * uv[0][1] + m * uv[1][1] + k * uv[2][1])), 0, nx / len, ny / len, nz / len);
    });
  }

  // 仕上げ用のドット（輪郭を描いた後に置く）
  function at2(p) { const q = P(p); return [Math.floor(OX + K * (q[0] - q[1])), Math.floor(OY + K * ((q[0] + q[1]) / 2 - q[2])), q[0] + q[1] + q[2]]; }
  function put(x, y, c, d) {
    if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) return;
    const i = y * SIZE + x;
    if (d !== undefined && col[i] && dep[i] > d) return;
    screen[i] = c;
  }
  function pix(x, y, c) { over.push(() => put(Math.round(x), Math.round(y), c)); }
  function spot(p, c, bias = 2, dx = 0, dy = 0) { const s = at2(p); over.push(() => put(s[0] + dx, s[1] + dy, c, s[2] + bias)); }
  function line3(p, q, c, bias = 2) {
    const a = at2(p), b = at2(q), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
    over.push(() => { for (let i = 0; i <= n; i++) put(Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c, a[2] + (b[2] - a[2]) * i / n + bias); });
  }
  function stamp(p, rows, pal, bias = 4, dx = 0, dy = 0) {
    const s = at2(p);
    over.push(() => rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(s[0] + dx - (row.length >> 1) + i, s[1] + dy - (rows.length >> 1) + j, pal[row[i]], s[2] + bias);
    }));
  }
  // きらめき（十字の星）
  function star(x, y, r, c) {
    if (r < 1) return;
    over.push(() => {
      for (let k = 1; k <= r; k++) {
        const q = k === r && r > 1 ? c : WHITE;
        put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
      }
      put(x, y, WHITE);
      if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    });
  }
  function twinkle(t, at, x, y, c, period) { const k = (t - at + period) % period; if (k < 7) star(x, y, [1, 2, 3, 3, 2, 1, 1][k], c); }

  function render(t) {
    col.fill(0); dep.fill(-1e9); ids.fill(0); screen.fill(0);
    uid = 0; group = 0; hard = 1; M = null; over = [];
    scene(t);
    // 手前の部品との境目と、外周の輪郭
    const front = (i, j) => col[j] && ids[j] !== ids[i] && dep[j] > dep[i] + (rim[j] ? 2.4 : 11);
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (col[i]) {
          screen[i] = front(i, i - 1) || front(i, i + 1) || front(i, i - SIZE) || front(i, i + SIZE) ? low[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE]) screen[i] = OUT;
      }
    }
    for (const f of over) f();
    return screen.slice();
  }
  const cache = [];

  const gold = tone("#ffc814"), gold2 = tone("#f5a30e"), lemon = tone("#ffe13a"), deep = tone("#e0850a"), stem = tone("#6aab35"), leaf = tone("#3f9632"), vein = tone("#93cf57"), sepal = tone("#4d8f2e");
  function jag(base, dir, len, wide, lift) {
    const d = norm(dir), side = norm(cross([0, 0, 1], d));
    surf((u, v) => {
      const saw = 0.38 + 0.62 * ((u * 4.2) % 1), s = Math.sin(Math.PI * Math.min(0.98, u * 0.9 + 0.06)) * (u > 0.8 ? 0.85 : saw), a = (v - 0.5) * 2;
      return add(base, add(mul(d, len * (u - 0.07 * Math.abs(a) * s)), add(mul(side, a * wide * s), [0, 0, lift * Math.sin(u * 2.5) + Math.abs(a) * 1.8 * s])));
    }, 20, 4, (u, v) => Math.abs(v - 0.5) < 0.09 ? vein : leaf);
  }
  function scene(t) {
    const w = t / N * TAU, sway = Math.sin(w);
    for (const [dx, dy, len, lift, ph] of [[-1, -0.45, 24, 11, 0], [-0.3, -1, 22, 12, 1], [1, -0.85, 27, 7, 2], [-0.85, 1, 27, 7, 3], [1, 0.35, 21, 5, 4], [0.35, 1, 21, 5, 5]]) {
      jag([0, 0, 2], [dx, dy, 0], len, 7, lift + Math.sin(w + ph));
    }
    // つぼみ
    const bud = [13 + sway, -8 - sway, 21];
    cyl([1, -1, 1], bud, 1.4, 1.1, stem);
    ell(add(bud, [0, 0, 2.5]), [3, 3, 4], (u, v, z) => z > 0.35 ? gold : sepal);
    cyl(add(bud, [0, 0, 3]), add(bud, [0.4, -0.4, 8.5]), 1.8, 0.8, lemon);
    const top = [sway * 2, -sway * 2, 31];
    const mid = [sway * 0.6, -sway * 0.6, 16];
    grp(() => { cyl([0, 0, 0], mid, 2.3, 2, stem); ell(mid, 2, stem); cyl(mid, top, 2, 1.9, stem); });
    const n = norm([1, 1, 1.7]), e1 = norm([1, -1, 0]), e2 = cross(n, e1);
    pose([0, 0, 0], n, 0.08 * sway, top, () => {
      ell(add(top, mul(n, -2)), [9, 9, 5], sepal, [e1, e2, n]);
      // 外側から内側へ重なる細い花びら
      [[24, 17, 0.05, gold2, 0], [20, 14, 0.38, gold, 0.4], [15, 11, 0.75, lemon, 0.1], [9, 7.5, 1.12, gold, 0.6]].forEach(([count, len, rise, mat, off], j) => {
        for (let k = 0; k < count; k++) {
          const a = (k + off) / count * TAU, flat0 = add(mul(e1, Math.cos(a)), mul(e2, Math.sin(a)));
          const d = norm(add(mul(flat0, Math.cos(rise)), mul(n, Math.sin(rise)))), q = norm(cross(n, flat0)), m = cross(d, q);
          const reach = len * (k % 3 === 1 ? 0.88 : 1);
          ell(add(top, add(mul(d, reach * 0.55), mul(n, j * 0.9))), [reach * 0.48, 1.55, 1.1], u => u > 0.55 ? (j === 2 ? tone("#fff06a") : lemon) : k % 2 ? mat : (j ? gold2 : deep), [d, q, m]);
        }
      });
      for (let i = 0; i < 9; i++) {
        const a = i * 2.4, r = 1.4 * Math.sqrt(i);
        ell(add(top, add(mul(n, 8.5), add(mul(e1, Math.cos(a) * r), mul(e2, Math.sin(a) * r)))), 1.2, i % 2 ? gold2 : lemon);
      }
    });
    twinkle(t, 4, 17, 14, hex("#ffe45c"), 24);
    twinkle(t, 15, 66, 27, hex("#ffe45c"), 24);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return nat_dandelion_yellow_iso;
}
]);
