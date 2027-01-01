window.pixelBatch("9851-iso",[
function(){
const nat_bamboo_shoot_iso = (() => {
  // たけのこ　12fps・24コマ（アイソメトリック立体）
  const N = 24, OX = 40, OY = 56, K = 0.88;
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

  const husk = tone("#a8602e"), husk2 = tone("#87451f"), dark = tone("#5c2e1c"), edge = tone("#d89a55"), tip = tone("#6fae30"), young = tone("#a6dc3e"), soil = tone("#6d4630"), soil2 = tone("#8a5d3c"), pink = tone("#d9707a"), grass = tone("#4fa334"), stone = tone("#a29aa8"), gloss = flat("#ffe2ae");
  function scene(t) {
    const w = t / N * TAU;
    const pop = t < 12 ? Math.sin(t / 12 * Math.PI) : -0.35 * Math.sin((t - 12) / 12 * Math.PI);
    const sz = 1 + 0.085 * pop, sr = 1 - 0.035 * pop, sweep = (t / N) * 70 - 12;
    const radius = z => 16.5 * Math.pow(Math.max(0, 1 - z / 50), 0.72) + 0.6;
    ell([0, 0, 0], [21, 21, 3.2], (u, v) => ((Math.floor(u * 7) * 3 + Math.floor(v * 7) * 5) % 7 === 0) ? soil2 : soil);
    const P3 = (r, a, z) => [r * sr * Math.cos(a), r * sr * Math.sin(a), 2 + z * sz];
    grp(() => { cyl([0, 0, 2], [0, 0, 2 + 20 * sz], radius(0) * sr - 1, radius(20) * sr - 1, dark); cyl([0, 0, 2 + 20 * sz], [0, 0, 2 + 44 * sz], radius(20) * sr - 1, 1.5, dark); });
    // 若い穂先
    cyl(P3(0, 0, 37), P3(0, 0, 51), 4.6, 0.5, (th, z) => z > 9 ? tip : young);
    // 重なり合う皮（上の段から描き、下の段ほど外側へ）
    const layers = [[27, 20, 1.83, 0.5, 2.6], [18, 22, 0.79, 1.2, 2.5], [9, 23, 1.83, 1.9, 2.4], [0, 23, 0.79, 2.6, 2.3]];
    layers.forEach(([z0, H, base, out, span], j) => {
      for (let k = 0; k < 3; k++) {
        const th = base + k * TAU / 3;
        const at = (u, v) => {
          const a = 2 * u - 1, z = z0 + v * H * (1 - 0.5 * Math.pow(Math.abs(a), 1.4));
          return P3(radius(z) + out * (1 - v * 0.4) + Math.pow(v, 4) * 3.2, th + a * span / 2 * (1 - 0.35 * v), z);
        };
        surf(at, 8, 5, (u, v) => {
          const a = 2 * u - 1, z = z0 + v * H;
          if (v > 0.86 && Math.abs(a) < 0.45) return tip;
          if (Math.abs(a) > 0.84) return edge;
          if (j === 3 && v < 0.14) return Math.sin(u * 26) > 0.3 ? pink : husk2;
          if (Math.abs(z + a * 9 - sweep) < 1.1 && a < -0.2 && a > -0.75 && v < 0.8) return gloss;
          if (Math.abs(a) < 0.08 && v > 0.25) return edge;
          return Math.sin(u * 19 + k) > 0.45 ? husk2 : husk;
        });
      }
    });
    // 皮の先の小さな葉
    for (const [z, a, len, j] of [[27, 2.6, 11, 0], [31, -0.5, 10, 1], [40, 1.9, 9, 2], [41, -0.1, 9, 3], [18, -0.9, 10, 4], [18, 2.5, 10, 5]]) {
      const from = P3(radius(z) + 1, a, z), to = P3(radius(z) + 5 + Math.sin(w + j), a, z + len);
      cyl(from, to, 2, 0.3, tip);
    }
    for (const [x, y, h] of [[17, -6, 9], [19, -2, 6], [-6, 18, 9], [-2, 19, 6], [12, 14, 5]]) {
      for (let i = -1; i <= 1; i++) cyl([x, y, 2], [x + i * 2.6 + 0.6 * Math.sin(w + x), y - i * 2.6, 2 + h - Math.abs(i) * 2], 1.3, 0.2, grass);
    }
    ell([8, 18, 2.5], [2.6, 2.6, 1.8], stone);
    ell([18, 7, 2.5], [2, 2, 1.5], stone);
    twinkle(t, 10, 17, 19, hex("#ffe9a0"), 24);
    twinkle(t, 20, 62, 31, hex("#ffe9a0"), 24);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return nat_bamboo_shoot_iso;
},
function(){
const nat_green_bush_iso = (() => {
  // 丸い緑の茂み　12fps・24コマ（アイソメトリック立体）
  const N = 24, OX = 40, OY = 56, K = 0.89;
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

  const deep = tone("#276b34"), mid = tone("#3f9a38"), light = tone("#6bc23e"), lime = tone("#a4e04c"), berry = tone("#e8333c"), wood = tone("#7a4a2a"), grass = tone("#57a836");
  function scene(t) {
    const w = t / N * TAU;
    for (const [x, y] of [[-3, 3], [3, -3], [2, 2]]) cyl([x, y, 0], [x * 1.8, y * 1.8, 14], 2.6, 1.6, wood);
    const view = norm([1, 1, 1]);
    // [x, y, z, 半径, 色の段]
    const clumps = [[-10, -6, 20, 10.5, 0], [-5, -11, 18, 9.5, 0], [-1, -3, 31, 11, 1], [-11, 9, 14, 10, 0], [11, -10, 15, 10, 0], [3, -10, 25, 9, 1], [-9, 5, 24, 9.5, 1], [6, 3, 22, 10.5, 1], [2, 11, 12, 10, 1], [12, 0, 11, 10, 0], [9, 10, 9, 8, 1]];
    clumps.forEach(([x, y, z, r, tn], i) => {
      const c = [x + 0.9 * Math.sin(w + i * 1.7), y - 0.9 * Math.sin(w + i * 1.7), z + 0.5 * Math.sin(w * 2 + i)];
      const base = tn ? mid : deep, hi = tn ? light : mid;
      ell(c, r - 1.2, base);
      for (let k = 0; k < 30; k++) {
        const h = 1 - (k + 0.5) / 15, q = Math.sqrt(1 - h * h), a = k * 2.399 + i;
        const d = [q * Math.cos(a), q * Math.sin(a), h];
        if (dot(d, view) < 0.05 || h < -0.35) continue;
        const e = norm(cross(d, [0, 0, 1])), f = cross(d, e);
        const top = h + d[1] * 0.4 > 0.62;
        ell(add(c, mul(d, r - 1)), [2.9, 2.1, 1.1], top ? (tn && k % 3 === 0 ? lime : hi) : k % 4 === 0 ? hi : base, [norm(add(e, f)), norm(sub(f, e)), d]);
      }
    });
    for (const [x, y, z, i] of [[17, 5, 16, 0], [10, 17, 17, 1], [9, 6, 31, 2]]) {
      const c = [x + 0.8 * Math.sin(w + i * 2), y - 0.8 * Math.sin(w + i * 2), z];
      ell(c, 3.1, berry);
      spot(add(c, [0, 1, 2]), WHITE, 9);
    }
    for (const [x, y] of [[19, -9], [20, 12], [-9, 20], [15, 17]]) {
      for (let i = -1; i <= 1; i++) cyl([x, y, 0], [x + i * 2.4 + 0.7 * Math.sin(w + x), y - i * 2.4, 8 - Math.abs(i) * 2], 1.4, 0.2, grass);
    }
    // 舞う葉
    const q = t / N, p = [-6 + q * 14, -16 - q * 2, 43 - q * 7 + 2 * Math.sin(w * 2)];
    const d = norm([1, -1, 0.5 * Math.sin(w * 3)]), side = norm([-1, -1, 2]);
    if (q < 0.9) surf((u, v) => add(p, add(mul(d, (u - 0.5) * 8), mul(side, (v - 0.5) * 5.4 * Math.sin(Math.PI * u)))), 5, 2, (u, v) => Math.abs(v - 0.5) < 0.2 ? light : lime);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return nat_green_bush_iso;
},
function(){
const nat_tree_stump_sprout_iso = (() => {
  // 芽の出た切り株　12fps・24コマ（アイソメトリック立体）
  const N = 24, OX = 40, OY = 51, K = 0.86;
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

  const bark = tone("#8a5230"), bark2 = tone("#6b3b24"), wood = tone("#e2b06a"), ring = tone("#b97e43"), moss = tone("#4f9a38"), stem = tone("#6fbf34"), leaf = tone("#7fd23c"), vein = tone("#d2f57a"), grass = tone("#57a836"), cap = tone("#e23c34"), cream = tone("#f3e6cf");
  function leafpad(base, dir, len, wide, up) {
    const d = norm(dir), side = norm(cross([0, 0, 1], d));
    surf((u, v) => {
      const s = Math.pow(Math.sin(Math.PI * Math.min(0.98, u * 0.9 + 0.06)), 0.75), a = (v - 0.5) * 2;
      return add(base, add(mul(d, len * u), add(mul(side, a * wide * s), [0, 0, up * u + 2.5 * Math.sin(u * 3) + Math.abs(a) * 2.2 * s])));
    }, 8, 4, (u, v) => Math.abs(v - 0.5) < 0.08 || ((u * 4 - Math.abs(v - 0.5) * 3.2) % 1 < 0.16 && u > 0.2 && u < 0.85) ? vein : leaf);
  }
  function scene(t) {
    const w = t / N * TAU;
    for (const [a, len] of [[2.3, 25], [3.4, 20], [1.25, 23], [-0.75, 23], [-1.9, 19], [0.45, 20]]) {
      cyl([Math.cos(a) * 9, Math.sin(a) * 9, 5], [Math.cos(a) * len, Math.sin(a) * len, 0.5], 5.2, 1.2, bark2);
    }
    cyl([0, 0, 0], [0, 0, 20], 16, 14.2, (th, z, rho) => {
      if (rho >= 0) {
        if (rho > 0.84) return bark;
        if (rho < 0.08) return ring;
        const r = rho + 0.025 * Math.sin(th * 5);
        if (Math.abs(th - 1.9) < 0.05 / (rho + 0.05) && rho > 0.45) return bark2;
        return (r * 5.2) % 1 < 0.24 ? ring : wood;
      }
      const s = Math.sin(th * 13 + Math.sin(z * 0.5) * 1.4);
      return s > 0.55 ? bark2 : s < -0.85 && z > 4 ? ring : bark;
    });
    // こけ
    for (const [a, z, r] of [[2.0, 14, 4.2], [2.35, 11, 3.4], [1.75, 17, 2.8]]) ell([Math.cos(a) * 14.6, Math.sin(a) * 14.6, z], [r, r, r * 0.7], moss);
    // きのこ
    cyl([3, 19, 0], [3, 19, 7], 2.4, 1.8, cream);
    ell([3, 19, 8], [5.6, 5.6, 4], (u, v, z) => z < -0.15 ? cream : Math.hypot(u - 0.35, v - 0.35) < 0.24 || Math.hypot(u + 0.3, v - 0.5) < 0.2 || Math.hypot(u - 0.5, v + 0.35) < 0.2 ? cream : cap);
    // 双葉
    const hop = Math.abs(Math.sin(w)), top = [17 + Math.sin(w), -3 - Math.sin(w), 27 + hop * 3];
    const knee = [20, 4, 11];
    grp(() => { cyl([14, 8, 0], knee, 2.2, 1.9, stem); ell(knee, 1.9, stem); cyl(knee, top, 1.9, 1.4, stem); });
    const flap = Math.sin(w * 2) * 2.6;
    leafpad(top, [-1, 0.55, 0], 16, 7, 7 + flap);
    leafpad(top, [0.65, -1, 0], 15, 7, 9 - flap * 0.5 + hop);
    ell(add(top, [0, 0, 1]), 2, stem);
    leafpad(knee, [0.9, 0.25, 0], 8, 3.6, 3 + flap * 0.4);
    for (const [x, y] of [[18, 14], [-6, 21], [21, -9]]) {
      for (let i = -1; i <= 1; i++) cyl([x, y, 0], [x + i * 2.4 + 0.6 * Math.sin(w + y), y - i * 2.4, 7.5 - Math.abs(i) * 2], 1.3, 0.2, grass);
    }
    twinkle(t, 5, 66, 17, hex("#d8ff7a"), 24);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return nat_tree_stump_sprout_iso;
},
function(){
const nat_red_maple_leaf_iso = (() => {
  // 赤いもみじ葉　12fps・24コマ（アイソメトリック立体）
  const N = 24, OX = 40, OY = 68, K = 1;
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

  const red = tone("#e8291f"), warm = tone("#fa5420"), crimson = tone("#c4141f"), vein = tone("#ffa53c"), stalk = tone("#a3232a");
  // [上向きから時計回りの角度, 長さ]  先端・切れ込み・ぎざぎざ
  const half = [[0, 31], [7, 23], [11, 24], [15, 17], [24, 10.5], [36, 18], [41, 17], [49, 28], [54, 20], [60, 21], [65, 13], [73, 9], [83, 16], [93, 23], [101, 15], [108, 15.5], [117, 6.5], [135, 12], [146, 14.5], [160, 6], [180, 3]];
  const edgeline = half.concat(half.slice(1, -1).reverse().map(([a, r]) => [360 - a, r]));
  const tips = [0, 49, 93, 146, 214, 267, 311, 360];
  function scene(t) {
    const w = t / N * TAU, sway = Math.sin(w);
    const U = norm([1, -1, 0]), Vv = norm([-0.32, -0.32, 0.9]), Nn = cross(Vv, U), C = [0, 0, 33];
    const foot = add(C, mul(Vv, -22));
    pose(mul(U, sway * 3), Nn, -0.17 * sway, foot, () => {
      pose([0, 0, 1.2 * Math.sin(w * 2)], Vv, 0.5 * Math.sin(w + 1.1), C, () => {
        const n = edgeline.length;
        const shape = (u, v, depth) => {
          const k = u * n, i = Math.floor(k) % n, f = k - Math.floor(k);
          const p = edgeline[i], q = edgeline[(i + 1) % n];
          const pa = p[0] * Math.PI / 180, qa = q[0] * Math.PI / 180;
          const a = (p[1] * Math.sin(pa) * (1 - f) + q[1] * Math.sin(qa) * f) * v, b = (p[1] * Math.cos(pa) * (1 - f) + q[1] * Math.cos(qa) * f) * v;
          const h = 4.2 * (a * a) / 520 - 2.4 * Math.max(0, b) * Math.max(0, b) / 900 + 0.8 * Math.sin(b * 0.25) * v + depth;
          return add(C, add(add(mul(U, a), mul(Vv, b)), mul(Nn, h)));
        };
        const paint = (u, v) => {
          const k = u * n, i = Math.floor(k) % n, f = k - Math.floor(k), p = edgeline[i], q = edgeline[(i + 1) % n];
          const pa = p[0] * Math.PI / 180, qa = q[0] * Math.PI / 180;
          const a = (p[1] * Math.sin(pa) * (1 - f) + q[1] * Math.sin(qa) * f) * v, b = (p[1] * Math.cos(pa) * (1 - f) + q[1] * Math.cos(qa) * f) * v;
          for (let j = 0; j < 7; j++) {
            const g = tips[j] * Math.PI / 180, along = a * Math.sin(g) + b * Math.cos(g), off = Math.abs(a * Math.cos(g) - b * Math.sin(g));
            const len = [31, 28, 23, 14.5, 14.5, 23, 28][j];
            if (along >= 0 && along < len * 0.86 && off < 0.95 - along / len * 0.35) return vein;
            const side = off - Math.abs((along % 7) - 3.5) * 0.9;
            if (along > 7 && along < len * 0.68 && off > 1 && off < 4 && Math.abs(side) < 0.45) return warm;
          }
          const d = Math.hypot(a, b);
          return d < 11 ? warm : d > 22 ? crimson : red;
        };
        surf((u, v) => shape(u, v, -1.6), n, 2, crimson, crimson);
        surf((u, v) => shape(u, v, 0), n, 5, paint, paint);
      });
      const a = add(C, mul(Nn, 0.6)), b = add(C, add(mul(Vv, -13), mul(U, 0.5))), c = add(foot, mul(U, 3));
      grp(() => { cyl(a, b, 1.2, 1.5, stalk); ell(b, 1.5, stalk); cyl(b, c, 1.5, 1.8, stalk); });
    });
    twinkle(t, 6, 16, 17, hex("#ffb04a"), 24);
    twinkle(t, 17, 64, 50, hex("#ffb04a"), 24);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return nat_red_maple_leaf_iso;
},
function(){
const nat_ginkgo_leaf_gold_iso = (() => {
  // 黄色い銀杏葉　12fps・24コマ（アイソメトリック立体）
  const N = 24, OX = 40, OY = 61, K = 0.82;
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

  const gold = tone("#ffc819"), lemon = tone("#ffe347"), amber = tone("#ee9d0c"), deep = tone("#c97c0a"), stalk = tone("#b9801c"), shine = flat("#fff7c2");
  function scene(t) {
    const w = t / N * TAU, glide = -30 + (t / N) * 70;
    const U = norm([1, -1, 0]), Vv = norm([-0.3, -0.3, 0.9]), Nn = cross(Vv, U), C = [0, 0, 20];
    const at = (a, b, d) => add(C, add(add(mul(U, a), mul(Vv, b)), mul(Nn, d)));
    const joint = at(0, -13, 0);
    function fan(ox, oy, depth, tilt, R, phase) {
      const apex = at(ox, oy, depth);
      pose([0, 0, 0], Nn, -0.09 * Math.sin(w + phase), joint, () => {
        pose([0, 0, 0], Vv, 0.28 * Math.sin(w + phase + 1.3), apex, () => {
          const shape = (u, v, back) => {
            const s = 2 * u - 1, ang = tilt + s * 1.06;
            const edge = R * (1 - 0.3 * Math.exp(-s * s / 0.012) + 0.045 * Math.cos(s * 19) - 0.1 * Math.pow(s, 4));
            const r = 1.4 + v * (edge - 1.4);
            const h = 2.6 * Math.sin(s * 5 + phase) * v * v + 2 * v * v + back;
            return add(apex, add(add(mul(U, r * Math.sin(ang)), mul(Vv, r * Math.cos(ang))), mul(Nn, h)));
          };
          surf((u, v) => shape(u, v, -1.5), 20, 3, deep, deep);
          const face = (u, v) => {
            const s = 2 * u - 1, r = v * R, x = r * Math.sin(tilt + s * 1.06);
            if (Math.abs(x - glide + v * 8) < 1.5 && v > 0.3) return shine;
            if (v > 0.9) return lemon;
            if (v < 0.22) return amber;
            const vein = Math.abs(((u * 15) % 1) - 0.5);
            return vein < 0.5 / (v * 5 + 0.6) && vein < 0.22 ? amber : v > 0.62 ? lemon : gold;
          };
          surf((u, v) => shape(u, v, 0), 20, 6, face, face);
        });
        const knee = at(ox * 0.6, oy - 7, depth * 0.6);
        grp(() => { cyl(apex, knee, 1.2, 1.35, stalk); ell(knee, 1.35, stalk); cyl(knee, joint, 1.35, 1.6, stalk); });
      });
    }
    fan(5, 1, -5, 0.72, 24, 2.1);
    fan(-4, -2, 2, -0.6, 24, 0);
    ell(joint, 2.3, stalk);
    cyl(joint, at(1, -19, 0), 1.9, 1.6, deep);
    twinkle(t, 3, 15, 18, hex("#ffd83a"), 24);
    twinkle(t, 12, 66, 22, hex("#ffd83a"), 24);
    twinkle(t, 19, 58, 60, hex("#ffd83a"), 24);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return nat_ginkgo_leaf_gold_iso;
},
function(){
const nat_white_cloud_sun_iso = (() => {
  // 太陽と白い雲　12fps・24コマ（アイソメトリック立体）
  const N = 24, OX = 40, OY = 53, K = 0.88;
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

  const white = ["#8f90bc", "#b9bedf", "#dde3f6", "#f5f7ff", "#ffffff"].map(hex), sun = tone("#ffb81c"), core = tone("#ffd230"), ray = tone("#ff9a12"), blush = flat("#ff7a63"), ink = hex("#3a1c24");
  function scene(t) {
    const w = t / N * TAU;
    const U = norm([1, -1, 0]), Vv = norm([-1, -1, 2]), Nn = norm([1, 1, 1]);
    const at = (a, b, d) => add(add(mul(U, a), mul(Vv, b)), add(mul(Nn, d), [0, 0, 20]));
    const S = at(7, 7, -12);
    // 回る光条
    for (let k = 0; k < 8; k++) {
      const a = k / 8 * TAU + t / N * TAU / 8 + 0.1, d = add(mul(U, Math.cos(a)), mul(Vv, Math.sin(a)));
      cyl(add(S, mul(d, 13.5)), add(S, mul(d, 20.5 + 0.9 * Math.sin(w * 2 + k * Math.PI / 2))), 3.4, 0.4, ray);
    }
    ell(S, [12.5, 12.5, 7], (u, v) => u * u + v * v < 0.66 ? core : sun, [U, Vv, Nn]);
    const face = add(S, mul(Nn, 8));
    stamp(face, [
      ".KK.......KK.",
      ".KW.......KW.",
      ".KK.......KK.",
      ".............",
      "....KKKKK....",
      ".....KRK.....",
      "......K......"
    ], { K: ink, W: WHITE, R: hex("#ff6a5c") }, 14, -1, -3);
    for (const s of [-1, 1]) spot(face, hex("#ff8a5a"), 14, -1 + s * 8, -2), spot(face, hex("#ff8a5a"), 14, -1 + s * 7, -2);
    // 手前の雲
    const drift = 2.2 * Math.sin(w), lift = 0.8 * Math.sin(w * 2);
    grp(() => {
      for (const [a, b, d, r, ph] of [[-16, -12, 2, 7.5, 0], [-8, -6, 3, 10, 1], [3, -7, 5, 9.5, 2], [12, -12, 4, 7.5, 3], [-3, -13, 6, 8.5, 4], [-12, -14, 5, 6.5, 5], [6, -15, 7, 6.5, 6]]) {
        ell(at(a + drift, b + lift, d), r + 0.35 * Math.sin(w + ph), white);
      }
    });
    twinkle(t, 2, 14, 20, hex("#ffd83a"), 24);
    twinkle(t, 13, 71, 52, hex("#9fd6ff"), 24);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return nat_white_cloud_sun_iso;
},
function(){
const terr_mountain_green_iso = (() => {
  // 緑の連なる山　12fps・24コマ（アイソメトリック立体）
  const N = 24, OX = 40, OY = 52, K = 0.9;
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

  const grass = tone("#6fc043"), grass2 = tone("#58a838"), soil = tone("#9a6538"), soil2 = tone("#7c4c2c"), high = tone("#5cb244"), low1 = tone("#3f9444"), crest = tone("#a8d95a"), pine = tone("#23704a"), pine2 = tone("#34884c"), trunk = tone("#6e432a"), path = tone("#e6c587"), white = ["#8f90bc", "#b9bedf", "#dde3f6", "#f5f7ff", "#ffffff"].map(hex);
  function peak(cx, cy, R, H, seed, body, ridge) {
    const at = (u, v) => {
      const a = u * TAU, k = 1 - v;
      const r = R * Math.pow(k, 0.88) * (1 + 0.17 * Math.sin(a * 5 + seed) * k + 0.08 * Math.sin(a * 11 + seed * 2));
      return [cx + r * Math.cos(a), cy + r * Math.sin(a), H * (1 - Math.pow(k, 1.35))];
    };
    surf(at, 20, 7, (u, v) => {
      const rib = Math.sin(u * TAU * 5 + seed + v * 3);
      if (v > 0.84 - 0.08 * Math.abs(Math.sin(u * 44))) return crest;
      if (rib > 0.82 && v > 0.2) return ridge;
      if (rib < -0.75) return low1;
      return ((Math.floor(u * 60) * 7 + Math.floor(v * 16) * 5) % 13 === 0) ? ridge : body;
    });
  }
  function fir(x, y, s) {
    cyl([x, y, 0], [x, y, 3 * s], 1.2 * s, 1.2 * s, trunk);
    grp(() => { cyl([x, y, 2 * s], [x, y, 8 * s], 4.4 * s, 1.2 * s, pine); cyl([x, y, 6 * s], [x, y, 12.5 * s], 3.4 * s, 0.3, pine2); });
  }
  function cloud(x, y, z, s) {
    grp(() => { for (const [a, dz, r] of [[-5, 0, 3.4], [0, 2, 4.8], [5, 0, 3.6], [1, -0.5, 4]]) ell([x + a * s * 0.707, y - a * s * 0.707, z + dz * s], r * s, white); });
  }
  function scene(t) {
    const w = t / N * TAU;
    box(-17, 17, -17, 17, -7, 0, (x, y, z, f) => {
      if (f === -1) {
        const trail = 4 + 3.2 * Math.sin(y * 0.3);
        if (y > -2 && Math.abs(x - trail) < 1.5) return path;
        return ((Math.floor(x + 20) * 5 + Math.floor(y + 20) * 3) % 11 === 0) ? grass2 : grass;
      }
      const u = f === 2 ? x : y;
      if (z > -2 - (Math.sin(u * 1.4) > 0.3 ? 1.2 : 0)) return grass2;
      return (Math.floor(u * 0.45 + z) % 4 === 0) || z < -5.5 ? soil2 : soil;
    });
    // 後ろを漂う小雲
    const drift = Math.sin(w);
    cloud(-16 + drift * 3, 3 - drift * 3, 31, 0.95);
    peak(-7, 4, 13, 27, 1.3, low1, high);
    peak(3, -6, 14, 37, 4, high, crest);
    cloud(10 - drift * 2.5, -14 + drift * 2.5, 27, 0.75);
    for (const [x, y, s] of [[12, -2, 1.05], [13, 7, 0.9], [-1, 12, 1], [-9, 13, 0.85], [9, 13, 0.75], [-14, 12, 0.7]]) {
      pose([0, 0, 0], [1, -1, 0], 0.045 * Math.sin(w + x), [x, y, 0], () => fir(x, y, s));
    }
    ell([14, 14, 0.5], [2.2, 2.2, 1.7], tone("#aaa6b8"));
    for (const [x, y] of [[2, 15], [15, 3], [-5, 16]]) spot([x, y, 1], hex("#fff27a"), 5);
    // 鳥
    for (const [bx, by, ph] of [[8, 30, 0], [17, 24, 1.6]]) {
      const x = Math.round(bx + 2 * Math.sin(w + ph)), y = Math.round(by - 12 + Math.sin(w * 2 + ph)), f = (t + ph * 3) % 8 < 4 ? 1 : 0;
      for (const [dx, dy] of [[-2, -f], [-1, 0], [0, 1 - f], [1, 0], [2, -f]]) pix(x + dx, y + dy, hex("#3a3452"));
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
return terr_mountain_green_iso;
},
function(){
const terr_snowy_forest_iso = (() => {
  // 雪の針葉樹林　12fps・24コマ（アイソメトリック立体）
  const N = 24, OX = 40, OY = 52, K = 0.92;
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

  const snow = ["#8486b8", "#b4bfe2", "#dbe6f8", "#f3f8ff", "#ffffff"].map(hex), drift = ["#8486b8", "#a9b7de", "#cbd9f3", "#e9f1fd", "#ffffff"].map(hex), ice = tone("#8fb8e4"), soil = tone("#6d5a70"), pine = tone("#1f6a54"), pine2 = tone("#2b8060"), trunk = tone("#6b4030");
  function fir(x, y, H, R, ph, w) {
    cyl([x, y, 0], [x, y, 7], 2.4, 2.1, trunk);
    for (let j = 0; j < 4; j++) {
      const z = 5 + j * H * 0.19, r = R * (1 - j * 0.19), h = H * 0.33, bend = 0.75 * Math.sin(w + ph + j * 0.6) * (j + 1) / 4;
      grp(() => {
        cyl([x, y, z], [x + bend, y - bend, z + h], r, 0.5, (th, zz) => {
          const q = zz / h;
          if (q < 0) return pine;
          if (q > 0.5 + 0.13 * Math.sin(th * 7 + j * 2)) return snow;
          if (q < 0.14 && Math.sin(th * 9 + j) > 0.25) return snow;
          return Math.sin(th * 13 + zz) > 0.5 ? pine2 : pine;
        });
        // 枝先の雪
        for (let k = 0; k < 7; k++) {
          const a = k * TAU / 7 + j * 0.9 + 0.3;
          ell([x + Math.cos(a) * r * 0.93, y + Math.sin(a) * r * 0.93, z + 0.8], [2.3, 2.3, 1.4], k % 2 ? snow : pine2);
        }
      });
    }
    ell([x + 0.8 * Math.sin(w + ph + 2), y - 0.8 * Math.sin(w + ph + 2), 5 + 3 * H * 0.19 + H * 0.31], [1.9, 1.9, 2.4], snow);
  }
  function scene(t) {
    const w = t / N * TAU;
    prism([0, 0, 0], AX, [[-14, -18], [14, -18], [18, -14], [18, 14], [14, 18], [-14, 18], [-18, 14], [-18, -14]], -6, 0, (x, y, z, f) => {
      if (f === -1) return Math.sin(x * 0.31 + y * 0.17) + Math.sin(y * 0.36 - x * 0.12) > 0.9 ? drift : snow;
      const u = x - y;
      if (z > -2.2 - 1.1 * Math.max(0, Math.sin(u * 0.75))) return snow;
      return z < -4.4 ? soil : Math.sin(u * 0.5 + z) > 0.75 ? snow : ice;
    });
    for (const [x, y, rx, ry, rz] of [[-12, 8, 6, 5, 2.6], [10, 7, 7, 5, 2.4], [6, -13, 5, 5, 2.6], [1, 11, 6, 5, 2]]) ell([x, y, 0], [rx, ry, rz], snow);
    fir(-8, -8, 39, 11, 0, w);
    fir(-7, 10, 29, 9, 2, w);
    fir(10, -6, 32, 9.5, 4, w);
    ell([13, 13, 1], [3, 3, 2.2], drift);
    // 舞う粉雪
    for (let i = 0; i < 16; i++) {
      const y = 5 + ((i * 23 + t * 2.5) % 60), x = Math.round(9 + (i * 29) % 63 + 2 * Math.sin(w + i * 2.1));
      pix(x, y, WHITE);
      if (i % 3 === 0) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) pix(x + dx, y + dy, hex("#a8c4f0"));
      else pix(x, y + 1, hex("#a8c4f0"));
    }
    twinkle(t, 2, 22, 58, hex("#9fd6ff"), 24);
    twinkle(t, 10, 55, 62, hex("#9fd6ff"), 24);
    twinkle(t, 17, 38, 17, hex("#9fd6ff"), 24);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return terr_snowy_forest_iso;
},
function(){
const terr_swamp_marsh_iso = (() => {
  // 紫の毒沼地　12fps・24コマ（アイソメトリック立体）
  const N = 24, OX = 40, OY = 49, K = 0.88;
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

  const mud = tone("#6d5a58"), mud2 = tone("#564650"), side = tone("#5a3c46"), side2 = tone("#3e2a3c"), ooze = tone("#7c32a8"), ooze2 = tone("#9a47c4"), dark = tone("#4c1e74"), froth = tone("#c27ae0"), rock = tone("#6f6684"), wood = tone("#6a4a52"), reed = tone("#c9a855"), reed2 = tone("#9a7e44"), bub = tone("#a6e232"), bone = tone("#e8e2d2");
  function scene(t) {
    const w = t / N * TAU;
    const edge = (x, y) => Math.hypot(x - 1.5, y - 1.5) + 1.4 * Math.sin(Math.atan2(y - 1.5, x - 1.5) * 5);
    box(-17, 17, -17, 17, -7, 0, (x, y, z, f) => {
      if (f === -1) {
        const d = edge(x, y);
        if (d < 13.6) {
          const swirl = Math.sin(d * 0.95 - w * 2 + Math.atan2(y - 1.5, x - 1.5) * 2);
          return d > 12.2 ? froth : swirl > 0.72 ? ooze2 : swirl < -0.5 ? dark : ooze;
        }
        return d < 15.2 || (Math.floor(x + 20) * 7 + Math.floor(y + 20) * 5) % 13 === 0 ? mud2 : mud;
      }
      const u = f === 2 ? x : y;
      if (z > -2) return mud2;
      return Math.sin(u * 0.8 + z * 1.7) > 0.55 ? side2 : side;
    });
    // 枯れ木
    grp(() => {
      cyl([-12, -9, 0], [-13, -8, 17], 3.8, 2.6, wood);
      cyl([-13, -8, 16], [-10, -11, 31], 2.6, 1.2, wood);
      cyl([-13, -8, 14], [-15, 0, 24], 1.9, 0.6, wood);
      cyl([-11.5, -9.5, 24], [-3, -15, 31], 1.5, 0.5, wood);
      cyl([-14, 0, 23], [-13, 1, 29], 0.9, 0.4, wood);
      for (const [x, y] of [[-6, -10], [-13, -2], [-8, -4]]) cyl([-12, -9, 3], [x, y, 0.5], 2.2, 0.7, wood);
    });
    // 沼を囲む岩
    for (const [x, y, r, h] of [[15.5, -9, 3.4, 3], [15.5, -2, 2, 1.8], [-12, 13, 3.6, 3.2], [-6, 15.5, 2.4, 2], [14, 14, 3, 2.4], [4, 16, 1.8, 1.5], [-15.5, 5, 2.6, 2.2], [4, -14.5, 3.6, 3]]) {
      ell([x, y, 1], [r, r * 0.9, h], (u, v, k) => k > 0.65 && u + v < 0.2 ? froth : rock);
    }
    // 枯れ草
    for (const [x, y, h] of [[-14.5, 14.5, 10], [14, -14, 11], [-1, -15, 10], [-15.5, -1, 9], [9, -15, 8]]) {
      for (let i = -2; i <= 2; i++) {
        const lean = i * 2.3 + 0.9 * Math.sin(w + x + i);
        cyl([x, y, 0], [x + lean, y - lean, h - Math.abs(i) * 1.6], 1, 0.25, i & 1 ? reed2 : reed);
      }
    }
    // ドクロ
    ell([12, 5, 3], [3.6, 3.6, 3.4], bone);
    box(11, 14.4, 3.4, 6.8, 0, 2, bone);
    stamp([14.5, 7.5, 3.5], ["KK.KK", "KK.KK", "..K.."], { K: hex("#33203c") }, 6, -1, 0);
    // ふくらんで弾ける泡
    for (const [x, y, ph, R] of [[3, 1, 0, 5.2], [-5, 5, 0.37, 3.8], [6, -6, 0.62, 3.4], [6, 8, 0.2, 3], [-4, -4, 0.82, 3]]) {
      const q = (t / N + ph) % 1;
      if (q < 0.78) {
        const r = 1.2 + (R - 1.2) * Math.sin(q / 0.78 * Math.PI / 2);
        ell([x, y, r * 0.55], r, bub);
        spot([x - r * 0.45, y + r * 0.1, r * 1.45], hex("#f4ffc2"), 5);
      } else if (q < 0.94) {
        const d = R * (0.8 + (q - 0.78) * 5);
        for (let k = 0; k < 7; k++) {
          const a = k / 7 * TAU;
          spot([x + d * Math.cos(a), y + d * Math.sin(a), 2 + (q - 0.78) * 14], k & 1 ? hex("#e4ff7a") : hex("#a6e232"), 9);
        }
      }
    }
    // 立ちのぼる紫の霧
    for (const [x0, y0, ph] of [[14, 24, 0], [60, 20, 0.5], [40, 12, 0.25]]) {
      const q = (t / N + ph) % 1, cx = Math.round(x0 + 3 * Math.sin(q * TAU)), cy = Math.round(y0 + 7 - q * 14), r = q < 0.15 || q > 0.85 ? 0.55 : 1;
      for (let j = -3; j <= 3; j++) for (let i = -7; i <= 7; i++) {
        if (Math.pow(i / (7 * r), 2) + Math.pow((j - Math.sin(i * 0.7 + q * TAU)) / (2.4 * r), 2) <= 1 && ((i + j) & 1) === 0) pix(cx + i, cy + j, j < 0 ? hex("#c58be6") : hex("#9a5cc4"));
      }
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
return terr_swamp_marsh_iso;
},
function(){
const terr_beach_umbrella_iso = (() => {
  // パラソルのある浜　12fps・24コマ（アイソメトリック立体）
  const N = 24, OX = 40, OY = 51, K = 0.89;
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

  const sand = tone("#f2d28e"), grain = tone("#dcb46c"), wet = tone("#c99c60"), sandside = tone("#c8904e"), rockside = tone("#9a6a40"), sea = tone("#1fa4e0"), deep = tone("#1677c4"), shallow = tone("#4fd0e8"), foam = tone("#effcff"), red = tone("#e8333c"), white = ["#9a97bc", "#c6c7de", "#e8e8f2", "#fbfbff", "#ffffff"].map(hex), pole = tone("#c3cbd8"), star5 = tone("#ff8a2a"), blue = tone("#2f7fe0"), yellow = tone("#ffd12c");
  function scene(t) {
    const w = t / N * TAU, tide = 3.6 + 2.8 * Math.sin(w);
    const shore = (x, y) => y - (tide + 1.5 * Math.sin(x * 0.42 + w) - x * 0.08);
    box(-18, 18, -18, 18, -7, 0, (x, y, z, f) => {
      const d = shore(x, f === -1 ? y : f === 2 ? 18 : y);
      if (f === -1) {
        if (d > 1.4) {
          const ripple = Math.sin(y * 0.9 - w * 2 + Math.sin(x * 0.35) * 1.6);
          return d < 3.6 ? shallow : ripple > 0.84 ? foam : d > 9 ? deep : sea;
        }
        if (d > -0.8) return foam;
        if (d > -3.2 && y < 10) return wet;
        return (Math.floor(x + 20) * 7 + Math.floor(y + 20) * 11) % 17 === 0 ? grain : sand;
      }
      if (d > 0) {
        if (z > -1.4 + 0.8 * Math.sin((x + y) * 0.7 + w * 2)) return foam;
        return z < -4.5 ? deep : sea;
      }
      return z < -4.6 || (Math.floor((x + y) * 0.6 + z) % 5 === 0) ? rockside : sandside;
    });
    // レジャーシート
    box(2, 14, -14, -6, 0, 1.2, (x, y, z, f) => Math.floor((x - 2) / 2.4) & 1 ? white : blue);
    // ビーチボール
    ell([12, -2, 3.8], 3.9, (u, v, k) => {
      if (k > 0.86) return white;
      const a = ((Math.floor((Math.atan2(v, u) + w) / TAU * 6) % 6) + 6) % 6;
      return a % 2 ? white : a === 0 ? red : a === 2 ? yellow : blue;
    });
    // ヒトデ
    for (let k = 0; k < 5; k++) {
      const a = k / 5 * TAU + 0.5;
      grp(() => cyl([-11, 3, 1], [-11 + 5.4 * Math.cos(a), 3 + 5.4 * Math.sin(a), 0.6], 1.9, 0.5, star5));
    }
    spot([-11, 3, 3.4], hex("#ffd28a"), 5);
    ell([-13, -11, 1], [2.4, 2.4, 1.8], red);
    // 揺れるパラソル
    const foot = [-5, -6, 0];
    ell([-5, -6, 0.6], [2.8, 2.8, 1.2], wet);
    pose([0, 0, 0], [1, -1, 0], 0.07 * Math.sin(w + 0.8), foot, () => {
      pose([0, 0, 0], [1, 1, 0], 0.08 * Math.sin(w), foot, () => {
        const top = [-3, -4, 35], tip = [-1.5, -2.5, 38];
        cyl(foot, top, 1.2, 1.2, pole);
        const lean = norm([0.16, 0.16, 1]), a1 = norm([1, -1, 0]), a2 = cross(lean, a1);
        const at = (u, v) => {
          const a = u * TAU + 0.2, k = (u * 8) % 1, r = 19 * Math.sin(v * 1.35) / Math.sin(1.35) * (1 - 0.05 * Math.sin(k * Math.PI) * v);
          const h = -10.5 * (1 - Math.cos(v * 1.35)) / (1 - Math.cos(1.35)) + 2.2 * Math.sin(k * Math.PI) * Math.pow(v, 5);
          return add(top, add(add(mul(a1, r * Math.cos(a)), mul(a2, r * Math.sin(a))), mul(lean, h)));
        };
        const stripes = (u, v) => (Math.floor(u * 8 + 0.001) & 1 ? white : red);
        const under = (u, v) => (Math.floor(u * 8 + 0.001) & 1 ? tone("#b9b4d0") : tone("#9c2038"));
        surf(at, 32, 5, under, stripes);
        cyl(top, tip, 1.2, 1, pole);
        ell(tip, 1.9, yellow);
      });
    });
    // かもめ
    for (const [bx, by, ph] of [[65, 15, 0], [12, 20, 2]]) {
      const x = Math.round(bx + 2 * Math.sin(w + ph)), y = Math.round(by + Math.sin(w * 2 + ph)), f = (t + ph * 2) % 8 < 4 ? 1 : 0;
      for (const [dx, dy] of [[-2, -f], [-1, 0], [0, 1 - f], [1, 0], [2, -f]]) pix(x + dx, y + dy, hex("#4a6aa0"));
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
return terr_beach_umbrella_iso;
}
]);
