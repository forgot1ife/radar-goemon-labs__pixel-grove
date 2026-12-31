window.pixelBatch("8041-iso",[
function(){
const tufa_limestone_towers_iso = (() => {
  // 湖から白く突き出す石灰華の奇岩塔　12fps・48コマ
  // 2:1アイソメ投影（右下が +x、左下が +y、上が +z）。画素ごとに視線(1,1,1)と立体の交点を取り、面の向きで明暗を決める
  const N = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(N * N), lin = new Uint32Array(N * N), buf = new Uint32Array(N * N);
  const dep = new Float32Array(N * N), oid = new Int16Array(N * N), top = new Uint8Array(N * N);
  let OX = 40, OY = 48, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 暗い順の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [50, 20, 62], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], marks = [], M0 = null, T0 = null, nid = 0, gid = 0, strong = false;
  function apply(M, t, p) {
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + t[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + t[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + t[2]];
  }
  function world(p) { return M0 ? apply(M0, T0, p) : p; }
  function scr(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = M0; o.t = T0; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c);
    prims.push(o);
  }
  // pivot を中心に M で回し、move だけずらす
  function rot(M, pivot, move = [0, 0, 0]) {
    const q = apply(M, [0, 0, 0], pivot);
    M0 = M;
    T0 = [pivot[0] - q[0] + move[0], pivot[1] - q[1] + move[1], pivot[2] - q[2] + move[2]];
  }
  function end() { M0 = null; T0 = null; }
  function grp(fn, line) {
    const g = gid, s = strong;
    gid = g || ++nid; strong = line || s;
    fn();
    gid = g; strong = s;
  }
  function edge(fn) { const s = strong; strong = true; fn(); strong = s; }

  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
  }
  // 凸多角形の柱。ax は押し出す軸（0:x 1:y 2:z）
  function prism(ax, u0, u1, pts, mat, pat) {
    const i = ax === 0 ? 1 : 0, j = ax === 2 ? 1 : 2;
    let area = 0;
    pts.forEach((p, n) => { const q = pts[(n + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [];
    for (let n = 0; n < P.length; n++) {
      const p = P[n], q = P[(n + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const v = [0, 0, 0, ey * p[0] - ex * p[1]];
      v[i] = ey; v[j] = -ex;
      pl.push(...v);
    }
    const hi = [0, 0, 0, u1], lo = [0, 0, 0, -u0];
    hi[ax] = 1; lo[ax] = -1;
    pl.push(...hi, ...lo);
    const c = [0, 0, 0];
    c[ax] = (u0 + u1) / 2;
    for (const p of P) { c[i] += p[0] / P.length; c[j] += p[1] / P.length; }
    let r = 0;
    for (const p of P) r = Math.max(r, Math.hypot(p[0] - c[i], p[1] - c[j], (u1 - u0) / 2));
    add(0, { pl, c, r, mat, pat });
  }
  const xpr = (x0, x1, yz, mat, pat) => prism(0, x0, x1, yz, mat, pat);
  const ypr = (y0, y1, xz, mat, pat) => prism(1, y0, y1, xz, mat, pat);
  const zpr = (z0, z1, xy, mat, pat) => prism(2, z0, z1, xy, mat, pat);
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  // 器。壁の厚み w、中身の表面の高さ zf
  function cup(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  function ball(p, r, mat, pat) { ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  // 2点間の丸棒。模様関数の z は p からの距離
  function rod(p, q, r0, r1, mat, pat) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d);
    const R = mul(Rz(Math.atan2(d[1], d[0])), Ry(Math.acos(d[2] / l)));
    const m = M0, t = T0;
    M0 = m ? mul(m, R) : R;
    T0 = m ? apply(m, t, p) : p.slice();
    cyl(0, 0, 0, l, r0, r1, mat, pat);
    M0 = m; T0 = t;
  }
  // 点列に沿って球を連ねる（ひも・手足・枝）
  function chain(pts, r0, r1, mat, pat) {
    const seg = [];
    let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
      seg.push(l); tot += l;
    }
    const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.6)));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r, typeof mat === "function" ? mat(j / n) : mat, pat);
      }
    });
  }
  // 画面上の小さな書き込み。手前の立体があれば隠れる
  function stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) { const s = scr(p); marks.push([0, s[0] + dx, s[1] + dy, s[2] + tol, rows, pal]); }
  function line(p, q, c, tol = 3) { marks.push([1, scr(p), scr(q), hx(c), tol]); }
  function path(pts, c, tol) { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], c, tol); }
  function dot(p, c, dx = 0, dy = 0) { const s = scr(p); marks.push([2, s[0] + dx, s[1] + dy, hx(c)]); }
  // 立体に隠れない湯気・粉などの粒。縁取り色つき
  function puff(p, c = "#ffffff", rim = "#968db3", big, dx = 0, dy = 0) { const s = scr(p); marks.push([3, s[0] + dx, s[1] + dy, hx(c), hx(rim), big]); }
  function spark(p, r, c = "#ffe66d", dx = 0, dy = 0) { const s = scr(p); if (r > 0) marks.push([4, s[0] + dx, s[1] + dy, r, hx(c)]); }
  // at コマ目から8コマだけ光る星
  function tw(t, at, p, c) { const u = (t - at + 48) % 48; if (u < 8) spark(p, [1, 1, 2, 3, 3, 2, 1, 1][u], c); }
  function steam(p, h, t, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(t / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const dx = Math.round(Math.sin(k * 0.5 - t * Math.PI / 12 + seed) * 1.6);
      puff(p, "#f4f6ff", "#968db3", k < h - 4, dx, -k);
    }
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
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
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let lo = -1e9, hi = 1e9;
      if (Math.abs(dz) > 1e-9) {
        const a = (q[2] - oz) / dz, b = (q[3] - oz) / dz;
        lo = Math.min(a, b); hi = Math.max(a, b);
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * C;
        if (D < 0 && A > 0) return false;
        const sq = Math.sqrt(Math.max(0, D)), ra = Math.min((-B - sq) / A, (-B + sq) / A), rb = Math.max((-B - sq) / A, (-B + sq) / A);
        if (D < 0) { sa = -1e9; }
        else if (A > 0) { sa = ra; sb = rb; }
        else if (hi > ra && hi < rb) sb = ra;
        else if (hi >= rb) sa = rb;
      } else if (C > 0) return false;
      if (Math.min(sb, hi) < Math.max(sa, lo)) return false;
      if (sb >= hi) {
        s = hi; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) buf[y * N + x] = c; }
  function render(t) {
    prims = []; marks = []; M0 = null; T0 = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); top.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.415 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, nx, ny, nz, hin); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; top[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (top[j] ? 0.6 : 6)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) buf[i] = OUT;
      }
    }
    for (const m of marks) {
      if (m[0] === 0) {
        const rows = m[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = m[1] - (w >> 1) + k, y = m[2] - (h >> 1) + j, i = y * N + x;
          if (col[i] && dep[i] <= m[3]) put(x, y, hx(m[5][ch]));
        }
      } else if (m[0] === 1) {
        const a = m[1], b = m[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * N + x] || dep[y * N + x] <= a[2] + (b[2] - a[2]) * k / n + m[4]) put(x, y, m[3]);
        }
      } else if (m[0] === 2) put(m[1], m[2], m[3]);
    }
    const dots = marks.filter(m => m[0] === 3), cross = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const cells = [];
    for (const m of dots) {
      cells.push([m[1], m[2], m[3], m[4]]);
      if (m[5]) cells.push([m[1] + 1, m[2], m[3], m[4]]);
    }
    for (const c of cells) for (const d of cross) { const x = c[0] + d[0], y = c[1] + d[1]; if (!buf[y * N + x]) put(x, y, c[3]); }
    for (const c of cells) put(c[0], c[1], c[2]);
    for (const m of marks) {
      if (m[0] !== 4) continue;
      const [, x, y, r, c] = m;
      for (let k = 1; k <= r; k++) for (const d of cross) put(x + d[0] * k, y + d[1] * k, k === r ? c : WHITE);
      put(x, y, WHITE);
    }
  }
  const cache = [];
  const TAU = Math.PI * 2;
  const wave = (t, n = 1, ph = 0) => Math.sin(t / 48 * TAU * n + ph);
  function draw(frame) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    out.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

OX = 40; OY = 57; K = 0.88;
const rock = ramp("#e6dcc8", 0.42), rockL = ramp("#f8f2e4", 0.3), rockD = ramp("#bcae98", 0.45), moss = ramp("#a8a87c"), water = ramp("#2066a8"), deep = ramp("#154680"), shal = ramp("#38a0c0"), foam = ramp("#d8f4f8", 0.2);
function build(t) {
  const towers = [[-9, -5, 46, 8.5], [8, -9, 33, 7], [3, 9, 27, 6.8]];
  cyl(0, 0, -4, 1, 24, 24, water, (x, y, z, nx, ny, nz) => {
    if (nz < 0.5) return z < -1.5 ? deep : water;
    const d = Math.hypot(x, y);
    for (let i = 0; i < 3; i++) {
      const [tx, ty, , r] = towers[i], q = Math.hypot(x - tx, y - ty) - r - 1;
      if (q < 1.2) return foam;
      if (q < 8 && Math.abs(((q - t / 4 + i * 2 + 48) % 6) - 1) < 0.65) return shal;
    }
    if (Math.abs(((y + Math.sin(x * 0.45 + t / 48 * TAU) * 1.5 + 100) % 7) - 3) < 0.45) return water;
    return d > 20 ? water : deep;
  });
  towers.forEach(([tx, ty, h, r], n) => {
    const tone = (x, y, z) => {
      const v = ((Math.round(x * 0.8) * 7 + Math.round(y * 0.8) * 13 + Math.round(z * 0.7) * 5 + n * 3) % 11 + 11) % 11;
      if (z < 3.5) return moss;
      return v < 2 ? rockD : v === 7 ? rockL : rock;
    };
    edge(() => grp(() => {
      const m = Math.round(h / 4.6);
      for (let i = 0; i < m; i++) {
        const k = i / m, rr = r * (1 - k * 0.72), z = 2 + k * (h - 5);
        const dx = Math.sin(i * 2.4 + n) * 1.4, dy = Math.cos(i * 1.7 + n * 2) * 1.4;
        ell(tx + dx, ty + dy, z, rr, rr, 4.8, rock, tone);
        for (let j = 0; j < 4; j++) {
          const a = j * 1.6 + i * 2.1 + n;
          ball([tx + dx + Math.cos(a) * rr * 0.85, ty + dy + Math.sin(a) * rr * 0.85, z + (j % 2) * 2 - 1], Math.max(1.2, rr * 0.36), rock, tone);
        }
      }
      cyl(tx, ty, h - 5, h + 2, r * 0.32, 0.6, rockL, tone);
    }));
    tw(t, n * 16 + 2, [tx, ty, h + 2], "#bfe4ff");
  });
  for (const [x, y] of [[-12, 13], [17, 3], [-17, 6]]) edge(() => ell(x, y, 1, 3, 3, 2.4, rock));
  for (let i = 0; i < 5; i++) if ((t + i * 11) % 24 < 8) {
    const a = i * 1.3 + 0.2;
    dot([Math.cos(a) * 19, Math.sin(a) * 19, 1.2], "#ffffff");
    dot([Math.cos(a) * 19, Math.sin(a) * 19, 1.2], "#ffffff", 1, 0);
  }
}

  return function(frame = 0) {
    return draw(frame);
  };
})();
return tufa_limestone_towers_iso;
},
function(){
const bg_iceland_black_sand_basalt_iso = (() => {
  // 黒砂の浜と柱状岩に白波が砕ける景　12fps・48コマ
  // 2:1アイソメ投影（右下が +x、左下が +y、上が +z）。画素ごとに視線(1,1,1)と立体の交点を取り、面の向きで明暗を決める
  const N = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(N * N), lin = new Uint32Array(N * N), buf = new Uint32Array(N * N);
  const dep = new Float32Array(N * N), oid = new Int16Array(N * N), top = new Uint8Array(N * N);
  let OX = 40, OY = 48, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 暗い順の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [50, 20, 62], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], marks = [], M0 = null, T0 = null, nid = 0, gid = 0, strong = false;
  function apply(M, t, p) {
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + t[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + t[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + t[2]];
  }
  function world(p) { return M0 ? apply(M0, T0, p) : p; }
  function scr(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = M0; o.t = T0; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c);
    prims.push(o);
  }
  // pivot を中心に M で回し、move だけずらす
  function rot(M, pivot, move = [0, 0, 0]) {
    const q = apply(M, [0, 0, 0], pivot);
    M0 = M;
    T0 = [pivot[0] - q[0] + move[0], pivot[1] - q[1] + move[1], pivot[2] - q[2] + move[2]];
  }
  function end() { M0 = null; T0 = null; }
  function grp(fn, line) {
    const g = gid, s = strong;
    gid = g || ++nid; strong = line || s;
    fn();
    gid = g; strong = s;
  }
  function edge(fn) { const s = strong; strong = true; fn(); strong = s; }

  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
  }
  // 凸多角形の柱。ax は押し出す軸（0:x 1:y 2:z）
  function prism(ax, u0, u1, pts, mat, pat) {
    const i = ax === 0 ? 1 : 0, j = ax === 2 ? 1 : 2;
    let area = 0;
    pts.forEach((p, n) => { const q = pts[(n + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [];
    for (let n = 0; n < P.length; n++) {
      const p = P[n], q = P[(n + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const v = [0, 0, 0, ey * p[0] - ex * p[1]];
      v[i] = ey; v[j] = -ex;
      pl.push(...v);
    }
    const hi = [0, 0, 0, u1], lo = [0, 0, 0, -u0];
    hi[ax] = 1; lo[ax] = -1;
    pl.push(...hi, ...lo);
    const c = [0, 0, 0];
    c[ax] = (u0 + u1) / 2;
    for (const p of P) { c[i] += p[0] / P.length; c[j] += p[1] / P.length; }
    let r = 0;
    for (const p of P) r = Math.max(r, Math.hypot(p[0] - c[i], p[1] - c[j], (u1 - u0) / 2));
    add(0, { pl, c, r, mat, pat });
  }
  const xpr = (x0, x1, yz, mat, pat) => prism(0, x0, x1, yz, mat, pat);
  const ypr = (y0, y1, xz, mat, pat) => prism(1, y0, y1, xz, mat, pat);
  const zpr = (z0, z1, xy, mat, pat) => prism(2, z0, z1, xy, mat, pat);
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  // 器。壁の厚み w、中身の表面の高さ zf
  function cup(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  function ball(p, r, mat, pat) { ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  // 2点間の丸棒。模様関数の z は p からの距離
  function rod(p, q, r0, r1, mat, pat) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d);
    const R = mul(Rz(Math.atan2(d[1], d[0])), Ry(Math.acos(d[2] / l)));
    const m = M0, t = T0;
    M0 = m ? mul(m, R) : R;
    T0 = m ? apply(m, t, p) : p.slice();
    cyl(0, 0, 0, l, r0, r1, mat, pat);
    M0 = m; T0 = t;
  }
  // 点列に沿って球を連ねる（ひも・手足・枝）
  function chain(pts, r0, r1, mat, pat) {
    const seg = [];
    let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
      seg.push(l); tot += l;
    }
    const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.6)));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r, typeof mat === "function" ? mat(j / n) : mat, pat);
      }
    });
  }
  // 画面上の小さな書き込み。手前の立体があれば隠れる
  function stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) { const s = scr(p); marks.push([0, s[0] + dx, s[1] + dy, s[2] + tol, rows, pal]); }
  function line(p, q, c, tol = 3) { marks.push([1, scr(p), scr(q), hx(c), tol]); }
  function path(pts, c, tol) { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], c, tol); }
  function dot(p, c, dx = 0, dy = 0) { const s = scr(p); marks.push([2, s[0] + dx, s[1] + dy, hx(c)]); }
  // 立体に隠れない湯気・粉などの粒。縁取り色つき
  function puff(p, c = "#ffffff", rim = "#968db3", big, dx = 0, dy = 0) { const s = scr(p); marks.push([3, s[0] + dx, s[1] + dy, hx(c), hx(rim), big]); }
  function spark(p, r, c = "#ffe66d", dx = 0, dy = 0) { const s = scr(p); if (r > 0) marks.push([4, s[0] + dx, s[1] + dy, r, hx(c)]); }
  // at コマ目から8コマだけ光る星
  function tw(t, at, p, c) { const u = (t - at + 48) % 48; if (u < 8) spark(p, [1, 1, 2, 3, 3, 2, 1, 1][u], c); }
  function steam(p, h, t, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(t / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const dx = Math.round(Math.sin(k * 0.5 - t * Math.PI / 12 + seed) * 1.6);
      puff(p, "#f4f6ff", "#968db3", k < h - 4, dx, -k);
    }
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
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
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let lo = -1e9, hi = 1e9;
      if (Math.abs(dz) > 1e-9) {
        const a = (q[2] - oz) / dz, b = (q[3] - oz) / dz;
        lo = Math.min(a, b); hi = Math.max(a, b);
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * C;
        if (D < 0 && A > 0) return false;
        const sq = Math.sqrt(Math.max(0, D)), ra = Math.min((-B - sq) / A, (-B + sq) / A), rb = Math.max((-B - sq) / A, (-B + sq) / A);
        if (D < 0) { sa = -1e9; }
        else if (A > 0) { sa = ra; sb = rb; }
        else if (hi > ra && hi < rb) sb = ra;
        else if (hi >= rb) sa = rb;
      } else if (C > 0) return false;
      if (Math.min(sb, hi) < Math.max(sa, lo)) return false;
      if (sb >= hi) {
        s = hi; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) buf[y * N + x] = c; }
  function render(t) {
    prims = []; marks = []; M0 = null; T0 = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); top.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.415 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, nx, ny, nz, hin); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; top[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (top[j] ? 0.6 : 6)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) buf[i] = OUT;
      }
    }
    for (const m of marks) {
      if (m[0] === 0) {
        const rows = m[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = m[1] - (w >> 1) + k, y = m[2] - (h >> 1) + j, i = y * N + x;
          if (col[i] && dep[i] <= m[3]) put(x, y, hx(m[5][ch]));
        }
      } else if (m[0] === 1) {
        const a = m[1], b = m[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * N + x] || dep[y * N + x] <= a[2] + (b[2] - a[2]) * k / n + m[4]) put(x, y, m[3]);
        }
      } else if (m[0] === 2) put(m[1], m[2], m[3]);
    }
    const dots = marks.filter(m => m[0] === 3), cross = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const cells = [];
    for (const m of dots) {
      cells.push([m[1], m[2], m[3], m[4]]);
      if (m[5]) cells.push([m[1] + 1, m[2], m[3], m[4]]);
    }
    for (const c of cells) for (const d of cross) { const x = c[0] + d[0], y = c[1] + d[1]; if (!buf[y * N + x]) put(x, y, c[3]); }
    for (const c of cells) put(c[0], c[1], c[2]);
    for (const m of marks) {
      if (m[0] !== 4) continue;
      const [, x, y, r, c] = m;
      for (let k = 1; k <= r; k++) for (const d of cross) put(x + d[0] * k, y + d[1] * k, k === r ? c : WHITE);
      put(x, y, WHITE);
    }
  }
  const cache = [];
  const TAU = Math.PI * 2;
  const wave = (t, n = 1, ph = 0) => Math.sin(t / 48 * TAU * n + ph);
  function draw(frame) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    out.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

OX = 39; OY = 52; K = 0.81;
const sand = ramp("#35303e", 0.45), sandL = ramp("#565064", 0.4), grain = ramp("#7a7488"), rock = ramp("#474256", 0.55), rockD = ramp("#332e40", 0.5), cap = ramp("#716a82"), sea = ramp("#2a5c74"), seaD = ramp("#1c4058"), foam = ramp("#eef8fc", 0.22), mistF = ramp("#9cc4d0", 0.3), cloud = ramp("#9698ac", 0.35), cloudD = ramp("#6c6e86", 0.4), sun = flat("#ffeeb0");
function build(t) {
  const surge = wave(t, 2) * 3;
  const shore = (x, y) => y - x * 0.25 - 3 - surge - Math.sin(x * 0.45 + t / 48 * TAU) * 1.6;
  box(-19, 19, -19, 19, -8, 0, sand, (x, y, z, nx, ny, nz) => {
    const q = shore(x, y);
    if (nz > 0.5) {
      if (q > 0) {
        if (q < 2.2) return foam;
        const band = ((q + t / 3) % 8 + 8) % 8;
        return band < 1.4 ? (((x + 40) % 7 < 5) ? foam : mistF) : band < 2.6 ? mistF : q > 10 ? seaD : sea;
      }
      if (q > -2) return sandL;
      return (Math.round(x) * 11 + Math.round(y) * 7 + 900) % 17 === 0 ? grain : sand;
    }
    const front = nx > 0.5 ? shore(19, y) : shore(x, 19);
    if (front > 0) return z > -1.5 ? foam : z > -4 ? sea : seaD;
    return Math.abs(z + 4) < 0.6 ? sandL : sand;
  });
  const hex = (cx, cy, h, r) => edge(() => {
    const pts = [];
    for (let i = 0; i < 6; i++) pts.push([cx + Math.cos(i * TAU / 6 + 0.26) * r, cy + Math.sin(i * TAU / 6 + 0.26) * r]);
    zpr(0, h, pts, rock, (x, y, z, nx, ny, nz) => (nz > 0.5 ? cap : (z + cx * 3 + cy) % 9 < 0.8 ? rockD : rock));
  });
  const cols = [[-16, -16, 30], [-10, -16, 34], [-4, -16, 27], [2, -16, 21], [-16, -10, 26], [-10, -10, 22], [-4, -10, 16], [2, -11, 11], [8, -15, 13], [-16, -4, 19], [-10, -4, 12], [-16, 2, 9], [13, -15, 6]];
  for (const [x, y, h] of cols) hex(x, y, h, 3.5);
  edge(() => {
    cyl(14, 9, 0, 17, 4.6, 1.6, rock, (x, y, z) => ((z + x) % 6 < 0.8 ? rockD : rock));
    cyl(11, 13, 0, 8, 2.8, 1.2, rockD);
  });
  const splash = (t % 24) / 24;
  for (let i = 0; i < 7; i++) {
    const a = i / 6 * 2.6 - 0.4, r = 4 + splash * 4;
    if (splash < 0.7) puff([14 + Math.cos(a) * r, 9 + Math.sin(a) * r, 1 + Math.sin(splash / 0.7 * Math.PI) * (4 + (i % 3) * 2)], "#ffffff", "#7ca8bc", i % 3 === 0);
  }
  const drift = wave(t, 1) * 2.5;
  const puffs = [[-22, -2, 34, 5], [-20, -6, 36, 6.5], [-16, -10, 35, 4.5]];
  grp(() => { for (const [x, y, z, r] of puffs) ell(x + drift * 0.4, y - drift * 0.4 + 6, z + 5, r, r, r * 0.65, cloud, (a, b, c) => (c < z + 3.5 ? cloudD : cloud)); }, true);
  grp(() => { for (const [x, y, z, r] of [[2, -20, 34, 4], [6, -20, 36, 5.5], [11, -21, 34, 4]]) ell(x - drift, y + drift, z, r, r, r * 0.65, cloud, (a, b, c) => (c < z - 1 ? cloudD : cloud)); }, true);
  for (let i = 0; i < 3; i++) {
    const x = 9 + i * 4, y = -18 + i;
    for (let k = 0; k < 14; k++) if ((k + Math.floor(t / 3) + i * 3) % 7 < 4) dot([x - k * 0.1, y + k * 0.55, 29 - k * 1.25], "#ffeeb0");
  }
  for (const [x, y, p] of [[-8, 4, 0], [5, 0, 1]]) edge(() => ell(x, y, 0.8, 1.8 + p * 0.4, 2, 1.4, rock));
  tw(t, 20, [-4, 14, 1], "#bfe4ff");
}

  return function(frame = 0) {
    return draw(frame);
  };
})();
return bg_iceland_black_sand_basalt_iso;
},
function(){
const curling_hack_rubber_iso = (() => {
  // 氷に埋め込むカーリングの蹴り台　12fps・48コマ
  // 2:1アイソメ投影（右下が +x、左下が +y、上が +z）。画素ごとに視線(1,1,1)と立体の交点を取り、面の向きで明暗を決める
  const N = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(N * N), lin = new Uint32Array(N * N), buf = new Uint32Array(N * N);
  const dep = new Float32Array(N * N), oid = new Int16Array(N * N), top = new Uint8Array(N * N);
  let OX = 40, OY = 48, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 暗い順の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [50, 20, 62], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], marks = [], M0 = null, T0 = null, nid = 0, gid = 0, strong = false;
  function apply(M, t, p) {
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + t[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + t[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + t[2]];
  }
  function world(p) { return M0 ? apply(M0, T0, p) : p; }
  function scr(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = M0; o.t = T0; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c);
    prims.push(o);
  }
  // pivot を中心に M で回し、move だけずらす
  function rot(M, pivot, move = [0, 0, 0]) {
    const q = apply(M, [0, 0, 0], pivot);
    M0 = M;
    T0 = [pivot[0] - q[0] + move[0], pivot[1] - q[1] + move[1], pivot[2] - q[2] + move[2]];
  }
  function end() { M0 = null; T0 = null; }
  function grp(fn, line) {
    const g = gid, s = strong;
    gid = g || ++nid; strong = line || s;
    fn();
    gid = g; strong = s;
  }
  function edge(fn) { const s = strong; strong = true; fn(); strong = s; }

  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
  }
  // 凸多角形の柱。ax は押し出す軸（0:x 1:y 2:z）
  function prism(ax, u0, u1, pts, mat, pat) {
    const i = ax === 0 ? 1 : 0, j = ax === 2 ? 1 : 2;
    let area = 0;
    pts.forEach((p, n) => { const q = pts[(n + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [];
    for (let n = 0; n < P.length; n++) {
      const p = P[n], q = P[(n + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const v = [0, 0, 0, ey * p[0] - ex * p[1]];
      v[i] = ey; v[j] = -ex;
      pl.push(...v);
    }
    const hi = [0, 0, 0, u1], lo = [0, 0, 0, -u0];
    hi[ax] = 1; lo[ax] = -1;
    pl.push(...hi, ...lo);
    const c = [0, 0, 0];
    c[ax] = (u0 + u1) / 2;
    for (const p of P) { c[i] += p[0] / P.length; c[j] += p[1] / P.length; }
    let r = 0;
    for (const p of P) r = Math.max(r, Math.hypot(p[0] - c[i], p[1] - c[j], (u1 - u0) / 2));
    add(0, { pl, c, r, mat, pat });
  }
  const xpr = (x0, x1, yz, mat, pat) => prism(0, x0, x1, yz, mat, pat);
  const ypr = (y0, y1, xz, mat, pat) => prism(1, y0, y1, xz, mat, pat);
  const zpr = (z0, z1, xy, mat, pat) => prism(2, z0, z1, xy, mat, pat);
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  // 器。壁の厚み w、中身の表面の高さ zf
  function cup(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  function ball(p, r, mat, pat) { ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  // 2点間の丸棒。模様関数の z は p からの距離
  function rod(p, q, r0, r1, mat, pat) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d);
    const R = mul(Rz(Math.atan2(d[1], d[0])), Ry(Math.acos(d[2] / l)));
    const m = M0, t = T0;
    M0 = m ? mul(m, R) : R;
    T0 = m ? apply(m, t, p) : p.slice();
    cyl(0, 0, 0, l, r0, r1, mat, pat);
    M0 = m; T0 = t;
  }
  // 点列に沿って球を連ねる（ひも・手足・枝）
  function chain(pts, r0, r1, mat, pat) {
    const seg = [];
    let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
      seg.push(l); tot += l;
    }
    const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.6)));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r, typeof mat === "function" ? mat(j / n) : mat, pat);
      }
    });
  }
  // 画面上の小さな書き込み。手前の立体があれば隠れる
  function stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) { const s = scr(p); marks.push([0, s[0] + dx, s[1] + dy, s[2] + tol, rows, pal]); }
  function line(p, q, c, tol = 3) { marks.push([1, scr(p), scr(q), hx(c), tol]); }
  function path(pts, c, tol) { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], c, tol); }
  function dot(p, c, dx = 0, dy = 0) { const s = scr(p); marks.push([2, s[0] + dx, s[1] + dy, hx(c)]); }
  // 立体に隠れない湯気・粉などの粒。縁取り色つき
  function puff(p, c = "#ffffff", rim = "#968db3", big, dx = 0, dy = 0) { const s = scr(p); marks.push([3, s[0] + dx, s[1] + dy, hx(c), hx(rim), big]); }
  function spark(p, r, c = "#ffe66d", dx = 0, dy = 0) { const s = scr(p); if (r > 0) marks.push([4, s[0] + dx, s[1] + dy, r, hx(c)]); }
  // at コマ目から8コマだけ光る星
  function tw(t, at, p, c) { const u = (t - at + 48) % 48; if (u < 8) spark(p, [1, 1, 2, 3, 3, 2, 1, 1][u], c); }
  function steam(p, h, t, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(t / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const dx = Math.round(Math.sin(k * 0.5 - t * Math.PI / 12 + seed) * 1.6);
      puff(p, "#f4f6ff", "#968db3", k < h - 4, dx, -k);
    }
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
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
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let lo = -1e9, hi = 1e9;
      if (Math.abs(dz) > 1e-9) {
        const a = (q[2] - oz) / dz, b = (q[3] - oz) / dz;
        lo = Math.min(a, b); hi = Math.max(a, b);
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * C;
        if (D < 0 && A > 0) return false;
        const sq = Math.sqrt(Math.max(0, D)), ra = Math.min((-B - sq) / A, (-B + sq) / A), rb = Math.max((-B - sq) / A, (-B + sq) / A);
        if (D < 0) { sa = -1e9; }
        else if (A > 0) { sa = ra; sb = rb; }
        else if (hi > ra && hi < rb) sb = ra;
        else if (hi >= rb) sa = rb;
      } else if (C > 0) return false;
      if (Math.min(sb, hi) < Math.max(sa, lo)) return false;
      if (sb >= hi) {
        s = hi; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) buf[y * N + x] = c; }
  function render(t) {
    prims = []; marks = []; M0 = null; T0 = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); top.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.415 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, nx, ny, nz, hin); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; top[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (top[j] ? 0.6 : 6)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) buf[i] = OUT;
      }
    }
    for (const m of marks) {
      if (m[0] === 0) {
        const rows = m[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = m[1] - (w >> 1) + k, y = m[2] - (h >> 1) + j, i = y * N + x;
          if (col[i] && dep[i] <= m[3]) put(x, y, hx(m[5][ch]));
        }
      } else if (m[0] === 1) {
        const a = m[1], b = m[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * N + x] || dep[y * N + x] <= a[2] + (b[2] - a[2]) * k / n + m[4]) put(x, y, m[3]);
        }
      } else if (m[0] === 2) put(m[1], m[2], m[3]);
    }
    const dots = marks.filter(m => m[0] === 3), cross = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const cells = [];
    for (const m of dots) {
      cells.push([m[1], m[2], m[3], m[4]]);
      if (m[5]) cells.push([m[1] + 1, m[2], m[3], m[4]]);
    }
    for (const c of cells) for (const d of cross) { const x = c[0] + d[0], y = c[1] + d[1]; if (!buf[y * N + x]) put(x, y, c[3]); }
    for (const c of cells) put(c[0], c[1], c[2]);
    for (const m of marks) {
      if (m[0] !== 4) continue;
      const [, x, y, r, c] = m;
      for (let k = 1; k <= r; k++) for (const d of cross) put(x + d[0] * k, y + d[1] * k, k === r ? c : WHITE);
      put(x, y, WHITE);
    }
  }
  const cache = [];
  const TAU = Math.PI * 2;
  const wave = (t, n = 1, ph = 0) => Math.sin(t / 48 * TAU * n + ph);
  function draw(frame) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    out.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

OX = 40; OY = 45; K = 0.86;
const ice = ramp("#d4ecfa", 0.34), iceD = ramp("#8cc0e4", 0.4), iceL = ramp("#f4fcff", 0.2), line1 = ramp("#e23440"), red = ramp("#d8303a"), redD = ramp("#8a1c2e"), blk = ramp("#46405c", 0.5), blkD = ramp("#241f34"), plate = ramp("#9aa6be", 0.5);
function build(t) {
  const sw = (t % 48) * 2.4 - 46;
  box(-21, 21, -18, 20, -9, 0, ice, (x, y, z, nx, ny, nz) => {
    const d = x - y * 0.6 - sw;
    if (nz > 0.5) {
      if (Math.abs(y - 13) < 1.6) return line1;
      if (Math.abs(d) < 1.6 || Math.abs(d + 5) < 0.6) return iceL;
      return (Math.round(x) * 13 + Math.round(y) * 7 + 900) % 19 === 0 ? iceD : ice;
    }
    const u = ny > 0.5 ? x : y;
    if (z > -1.5) return iceL;
    if (Math.abs(z + 6 + Math.sin(u * 0.5) * 1.6) < 0.6) return ice;
    return iceD;
  });
  const hack = (cx, base, dark) => {
    edge(() => box(cx - 8.5, cx + 8.5, -12, 9, 0, 1.5, plate));
    edge(() => xpr(cx - 6.8, cx + 6.8, [[-10, 1.5], [7, 1.5], [7, 4], [-6, 13], [-10, 13]], base, (x, y, z, nx, ny, nz) => {
      if (nz > 0.45 && y > -6) return ((y + 40) % 3.6) < 1.3 ? dark : (Math.abs(x - cx - (sw - 4) * 0.35) < 0.8 ? ramp("#c8c2e0", 0.2) : base);
      if (Math.abs(nx) > 0.5 && Math.abs(z - 4) < 0.6) return dark;
      return base;
    }));
    for (const s of [-5, 5]) dot([cx + s, 8.3, 2], "#38405c");
  };
  hack(-10, red, redD);
  hack(10, blk, blkD);
  tw(t, 6, [-18, 6, 1], "#ffffff");
  tw(t, 22, [15, -9, 13], "#ffffff");
  tw(t, 36, [2, 17, 1], "#7cc8ff");
  for (let i = 0; i < 5; i++) {
    const u = ((t + i * 10) % 48) / 48;
    if (u < 0.5) dot([-17 + i * 9 + u * 4, -14 + (i % 2) * 3, 3 + u * 20], i % 2 ? "#8cc8f0" : "#ffffff");
  }
}

  return function(frame = 0) {
    return draw(frame);
  };
})();
return curling_hack_rubber_iso;
},
function(){
const scottish_sporran_pouch_iso = (() => {
  // 三本の房が揺れる革と毛皮の腰袋　12fps・48コマ
  // 2:1アイソメ投影（右下が +x、左下が +y、上が +z）。画素ごとに視線(1,1,1)と立体の交点を取り、面の向きで明暗を決める
  const N = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(N * N), lin = new Uint32Array(N * N), buf = new Uint32Array(N * N);
  const dep = new Float32Array(N * N), oid = new Int16Array(N * N), top = new Uint8Array(N * N);
  let OX = 40, OY = 48, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 暗い順の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [50, 20, 62], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], marks = [], M0 = null, T0 = null, nid = 0, gid = 0, strong = false;
  function apply(M, t, p) {
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + t[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + t[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + t[2]];
  }
  function world(p) { return M0 ? apply(M0, T0, p) : p; }
  function scr(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = M0; o.t = T0; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c);
    prims.push(o);
  }
  // pivot を中心に M で回し、move だけずらす
  function rot(M, pivot, move = [0, 0, 0]) {
    const q = apply(M, [0, 0, 0], pivot);
    M0 = M;
    T0 = [pivot[0] - q[0] + move[0], pivot[1] - q[1] + move[1], pivot[2] - q[2] + move[2]];
  }
  function end() { M0 = null; T0 = null; }
  function grp(fn, line) {
    const g = gid, s = strong;
    gid = g || ++nid; strong = line || s;
    fn();
    gid = g; strong = s;
  }
  function edge(fn) { const s = strong; strong = true; fn(); strong = s; }

  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
  }
  // 凸多角形の柱。ax は押し出す軸（0:x 1:y 2:z）
  function prism(ax, u0, u1, pts, mat, pat) {
    const i = ax === 0 ? 1 : 0, j = ax === 2 ? 1 : 2;
    let area = 0;
    pts.forEach((p, n) => { const q = pts[(n + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [];
    for (let n = 0; n < P.length; n++) {
      const p = P[n], q = P[(n + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const v = [0, 0, 0, ey * p[0] - ex * p[1]];
      v[i] = ey; v[j] = -ex;
      pl.push(...v);
    }
    const hi = [0, 0, 0, u1], lo = [0, 0, 0, -u0];
    hi[ax] = 1; lo[ax] = -1;
    pl.push(...hi, ...lo);
    const c = [0, 0, 0];
    c[ax] = (u0 + u1) / 2;
    for (const p of P) { c[i] += p[0] / P.length; c[j] += p[1] / P.length; }
    let r = 0;
    for (const p of P) r = Math.max(r, Math.hypot(p[0] - c[i], p[1] - c[j], (u1 - u0) / 2));
    add(0, { pl, c, r, mat, pat });
  }
  const xpr = (x0, x1, yz, mat, pat) => prism(0, x0, x1, yz, mat, pat);
  const ypr = (y0, y1, xz, mat, pat) => prism(1, y0, y1, xz, mat, pat);
  const zpr = (z0, z1, xy, mat, pat) => prism(2, z0, z1, xy, mat, pat);
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  // 器。壁の厚み w、中身の表面の高さ zf
  function cup(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  function ball(p, r, mat, pat) { ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  // 2点間の丸棒。模様関数の z は p からの距離
  function rod(p, q, r0, r1, mat, pat) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d);
    const R = mul(Rz(Math.atan2(d[1], d[0])), Ry(Math.acos(d[2] / l)));
    const m = M0, t = T0;
    M0 = m ? mul(m, R) : R;
    T0 = m ? apply(m, t, p) : p.slice();
    cyl(0, 0, 0, l, r0, r1, mat, pat);
    M0 = m; T0 = t;
  }
  // 点列に沿って球を連ねる（ひも・手足・枝）
  function chain(pts, r0, r1, mat, pat) {
    const seg = [];
    let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
      seg.push(l); tot += l;
    }
    const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.6)));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r, typeof mat === "function" ? mat(j / n) : mat, pat);
      }
    });
  }
  // 画面上の小さな書き込み。手前の立体があれば隠れる
  function stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) { const s = scr(p); marks.push([0, s[0] + dx, s[1] + dy, s[2] + tol, rows, pal]); }
  function line(p, q, c, tol = 3) { marks.push([1, scr(p), scr(q), hx(c), tol]); }
  function path(pts, c, tol) { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], c, tol); }
  function dot(p, c, dx = 0, dy = 0) { const s = scr(p); marks.push([2, s[0] + dx, s[1] + dy, hx(c)]); }
  // 立体に隠れない湯気・粉などの粒。縁取り色つき
  function puff(p, c = "#ffffff", rim = "#968db3", big, dx = 0, dy = 0) { const s = scr(p); marks.push([3, s[0] + dx, s[1] + dy, hx(c), hx(rim), big]); }
  function spark(p, r, c = "#ffe66d", dx = 0, dy = 0) { const s = scr(p); if (r > 0) marks.push([4, s[0] + dx, s[1] + dy, r, hx(c)]); }
  // at コマ目から8コマだけ光る星
  function tw(t, at, p, c) { const u = (t - at + 48) % 48; if (u < 8) spark(p, [1, 1, 2, 3, 3, 2, 1, 1][u], c); }
  function steam(p, h, t, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(t / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const dx = Math.round(Math.sin(k * 0.5 - t * Math.PI / 12 + seed) * 1.6);
      puff(p, "#f4f6ff", "#968db3", k < h - 4, dx, -k);
    }
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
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
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let lo = -1e9, hi = 1e9;
      if (Math.abs(dz) > 1e-9) {
        const a = (q[2] - oz) / dz, b = (q[3] - oz) / dz;
        lo = Math.min(a, b); hi = Math.max(a, b);
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * C;
        if (D < 0 && A > 0) return false;
        const sq = Math.sqrt(Math.max(0, D)), ra = Math.min((-B - sq) / A, (-B + sq) / A), rb = Math.max((-B - sq) / A, (-B + sq) / A);
        if (D < 0) { sa = -1e9; }
        else if (A > 0) { sa = ra; sb = rb; }
        else if (hi > ra && hi < rb) sb = ra;
        else if (hi >= rb) sa = rb;
      } else if (C > 0) return false;
      if (Math.min(sb, hi) < Math.max(sa, lo)) return false;
      if (sb >= hi) {
        s = hi; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) buf[y * N + x] = c; }
  function render(t) {
    prims = []; marks = []; M0 = null; T0 = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); top.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.415 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, nx, ny, nz, hin); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; top[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (top[j] ? 0.6 : 6)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) buf[i] = OUT;
      }
    }
    for (const m of marks) {
      if (m[0] === 0) {
        const rows = m[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = m[1] - (w >> 1) + k, y = m[2] - (h >> 1) + j, i = y * N + x;
          if (col[i] && dep[i] <= m[3]) put(x, y, hx(m[5][ch]));
        }
      } else if (m[0] === 1) {
        const a = m[1], b = m[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * N + x] || dep[y * N + x] <= a[2] + (b[2] - a[2]) * k / n + m[4]) put(x, y, m[3]);
        }
      } else if (m[0] === 2) put(m[1], m[2], m[3]);
    }
    const dots = marks.filter(m => m[0] === 3), cross = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const cells = [];
    for (const m of dots) {
      cells.push([m[1], m[2], m[3], m[4]]);
      if (m[5]) cells.push([m[1] + 1, m[2], m[3], m[4]]);
    }
    for (const c of cells) for (const d of cross) { const x = c[0] + d[0], y = c[1] + d[1]; if (!buf[y * N + x]) put(x, y, c[3]); }
    for (const c of cells) put(c[0], c[1], c[2]);
    for (const m of marks) {
      if (m[0] !== 4) continue;
      const [, x, y, r, c] = m;
      for (let k = 1; k <= r; k++) for (const d of cross) put(x + d[0] * k, y + d[1] * k, k === r ? c : WHITE);
      put(x, y, WHITE);
    }
  }
  const cache = [];
  const TAU = Math.PI * 2;
  const wave = (t, n = 1, ph = 0) => Math.sin(t / 48 * TAU * n + ph);
  function draw(frame) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    out.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

OX = 43; OY = 66; K = 0.86;
const leather = ramp("#8a4a24"), leatherD = ramp("#5a2c18"), leatherL = ramp("#b46c34"), fur = ramp("#ded6d0", 0.42), furD = ramp("#aa9e9c", 0.45), furL = ramp("#f6f0e8", 0.3), silver = ramp("#b4c0d4", 0.55), gem = ramp("#2fa878"), tassel = ramp("#fbfaf6", 0.3), tasselD = ramp("#cfc9da", 0.4);
function build(t) {
  const sw = wave(t, 2);
  const hair = (x, y, z) => {
    const u = ((Math.floor(x / 2) * 5 + Math.floor((z + Math.abs((x % 4) - 2)) / 3) * 3) % 7 + 7) % 7;
    return u < 2 ? furD : u === 4 ? furL : fur;
  };
  rot(Rz(-0.36), [0, 0, 0]);
  grp(() => {
    ell(0, 0, 21, 18, 6, 18, fur, (x, y, z) => (z > 32 ? null : hair(x, y, z)));
    ypr(-4, 4, [[-17.5, 23], [17.5, 23], [15, 37], [-15, 37]], fur, hair);
    for (let i = 0; i < 17; i++) {
      const a = Math.PI + i / 16 * Math.PI, x = Math.cos(a) * 16.8, z = 21 + Math.sin(a) * 16.8;
      chain([[x, 1, z], [x * 1.1 + sw * 0.4, 1.5, z - 2 - (i % 2) * 1.5]], 1.8, 0.7, i % 3 ? fur : furD);
    }
  });
  const flap = [[-16, 40], [16, 40], [16, 31], [13, 26], [7, 23], [0, 22], [-7, 23], [-13, 26], [-16, 31]];
  edge(() => ypr(3, 7.5, flap, leather, (x, y, z, nx, ny) => {
    if (ny < 0.5) return leatherL;
    const d = Math.hypot(x / 1.05, z - 40);
    if (Math.abs(d - 14) < 0.55) return leatherD;
    if (Math.abs(d - 11.2) < 0.7 && ((Math.atan2(z - 40, x) * 7 + 40) % 2) < 1) return leatherL;
    if (Math.abs(x) > 14.6 || Math.abs(d - 16.6) < 0.45) return leatherD;
    return leather;
  }));
  edge(() => ypr(5.5, 8.5, [[-16.5, 38.5], [16.5, 38.5], [15, 41], [8, 42.5], [-8, 42.5], [-15, 41]], silver, (x, y, z, nx, ny) => (ny > 0.5 && Math.abs(z - 40.5) < 0.6 && ((x + 40) % 4) < 2 ? ramp("#6c7690") : silver)));
  edge(() => ell(0, 8, 31, 3.4, 1.4, 3.4, silver));
  edge(() => ell(0, 9.1, 31, 2, 1, 2, gem));
  const links = [];
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) {
    const u = i / 5;
    links.push([s * (14 + u * 9) + sw * u * 1.4, 3, 42 + u * 11 - Math.sin(u * Math.PI) * 2.5]);
  }
  links.forEach((p, i) => edge(() => ell(p[0], p[1], p[2], i % 2 ? 1.3 : 2.1, 1.3, i % 2 ? 2.1 : 1.4, silver)));
  for (const i of [5, 11]) edge(() => ell(links[i][0], links[i][1], links[i][2] + 2, 2.8, 2, 2.8, silver));
  for (const s of [-1, 0, 1]) {
    const x = s * 10.5, k = wave(t, 2, -s * 0.9 - 0.5) * 3, topZ = s ? 23 : 20;
    const knot = [x + k * 0.5, 10, topZ - 8], end = [x * 1.08 + k, 11, topZ - 21];
    edge(() => chain([[x, 8, topZ + 2], [x + k * 0.15, 9.5, topZ - 3], knot], 0.9, 0.9, leatherD));
    edge(() => rod([knot[0] + k * 0.1, knot[1], knot[2] - 2.6], end, 2.6, 4.6, tassel, (a, b) => (((Math.atan2(b, a) * 4 + 30) % 2) < 0.65 ? tasselD : tassel)));
    edge(() => rod(knot, [knot[0] + k * 0.1, knot[1], knot[2] - 3.6], 2.8, 3, leatherD, (a, b, z) => (z > 1.2 && z < 2.6 ? silver : leatherD)));
  }
  end();
  tw(t, 8, [-3, 11, 36], "#ffffff");
  tw(t, 30, [-22, 3, 56], "#bfe4ff");
}

  return function(frame = 0) {
    return draw(frame);
  };
})();
return scottish_sporran_pouch_iso;
},
function(){
const german_spezi_glass_iso = (() => {
  // コーラと橙の二層が美しい泡炭酸杯　12fps・48コマ
  // 2:1アイソメ投影（右下が +x、左下が +y、上が +z）。画素ごとに視線(1,1,1)と立体の交点を取り、面の向きで明暗を決める
  const N = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(N * N), lin = new Uint32Array(N * N), buf = new Uint32Array(N * N);
  const dep = new Float32Array(N * N), oid = new Int16Array(N * N), top = new Uint8Array(N * N);
  let OX = 40, OY = 48, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 暗い順の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [50, 20, 62], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], marks = [], M0 = null, T0 = null, nid = 0, gid = 0, strong = false;
  function apply(M, t, p) {
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + t[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + t[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + t[2]];
  }
  function world(p) { return M0 ? apply(M0, T0, p) : p; }
  function scr(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = M0; o.t = T0; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c);
    prims.push(o);
  }
  // pivot を中心に M で回し、move だけずらす
  function rot(M, pivot, move = [0, 0, 0]) {
    const q = apply(M, [0, 0, 0], pivot);
    M0 = M;
    T0 = [pivot[0] - q[0] + move[0], pivot[1] - q[1] + move[1], pivot[2] - q[2] + move[2]];
  }
  function end() { M0 = null; T0 = null; }
  function grp(fn, line) {
    const g = gid, s = strong;
    gid = g || ++nid; strong = line || s;
    fn();
    gid = g; strong = s;
  }
  function edge(fn) { const s = strong; strong = true; fn(); strong = s; }

  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
  }
  // 凸多角形の柱。ax は押し出す軸（0:x 1:y 2:z）
  function prism(ax, u0, u1, pts, mat, pat) {
    const i = ax === 0 ? 1 : 0, j = ax === 2 ? 1 : 2;
    let area = 0;
    pts.forEach((p, n) => { const q = pts[(n + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [];
    for (let n = 0; n < P.length; n++) {
      const p = P[n], q = P[(n + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const v = [0, 0, 0, ey * p[0] - ex * p[1]];
      v[i] = ey; v[j] = -ex;
      pl.push(...v);
    }
    const hi = [0, 0, 0, u1], lo = [0, 0, 0, -u0];
    hi[ax] = 1; lo[ax] = -1;
    pl.push(...hi, ...lo);
    const c = [0, 0, 0];
    c[ax] = (u0 + u1) / 2;
    for (const p of P) { c[i] += p[0] / P.length; c[j] += p[1] / P.length; }
    let r = 0;
    for (const p of P) r = Math.max(r, Math.hypot(p[0] - c[i], p[1] - c[j], (u1 - u0) / 2));
    add(0, { pl, c, r, mat, pat });
  }
  const xpr = (x0, x1, yz, mat, pat) => prism(0, x0, x1, yz, mat, pat);
  const ypr = (y0, y1, xz, mat, pat) => prism(1, y0, y1, xz, mat, pat);
  const zpr = (z0, z1, xy, mat, pat) => prism(2, z0, z1, xy, mat, pat);
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  // 器。壁の厚み w、中身の表面の高さ zf
  function cup(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  function ball(p, r, mat, pat) { ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  // 2点間の丸棒。模様関数の z は p からの距離
  function rod(p, q, r0, r1, mat, pat) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d);
    const R = mul(Rz(Math.atan2(d[1], d[0])), Ry(Math.acos(d[2] / l)));
    const m = M0, t = T0;
    M0 = m ? mul(m, R) : R;
    T0 = m ? apply(m, t, p) : p.slice();
    cyl(0, 0, 0, l, r0, r1, mat, pat);
    M0 = m; T0 = t;
  }
  // 点列に沿って球を連ねる（ひも・手足・枝）
  function chain(pts, r0, r1, mat, pat) {
    const seg = [];
    let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
      seg.push(l); tot += l;
    }
    const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.6)));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r, typeof mat === "function" ? mat(j / n) : mat, pat);
      }
    });
  }
  // 画面上の小さな書き込み。手前の立体があれば隠れる
  function stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) { const s = scr(p); marks.push([0, s[0] + dx, s[1] + dy, s[2] + tol, rows, pal]); }
  function line(p, q, c, tol = 3) { marks.push([1, scr(p), scr(q), hx(c), tol]); }
  function path(pts, c, tol) { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], c, tol); }
  function dot(p, c, dx = 0, dy = 0) { const s = scr(p); marks.push([2, s[0] + dx, s[1] + dy, hx(c)]); }
  // 立体に隠れない湯気・粉などの粒。縁取り色つき
  function puff(p, c = "#ffffff", rim = "#968db3", big, dx = 0, dy = 0) { const s = scr(p); marks.push([3, s[0] + dx, s[1] + dy, hx(c), hx(rim), big]); }
  function spark(p, r, c = "#ffe66d", dx = 0, dy = 0) { const s = scr(p); if (r > 0) marks.push([4, s[0] + dx, s[1] + dy, r, hx(c)]); }
  // at コマ目から8コマだけ光る星
  function tw(t, at, p, c) { const u = (t - at + 48) % 48; if (u < 8) spark(p, [1, 1, 2, 3, 3, 2, 1, 1][u], c); }
  function steam(p, h, t, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(t / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const dx = Math.round(Math.sin(k * 0.5 - t * Math.PI / 12 + seed) * 1.6);
      puff(p, "#f4f6ff", "#968db3", k < h - 4, dx, -k);
    }
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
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
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let lo = -1e9, hi = 1e9;
      if (Math.abs(dz) > 1e-9) {
        const a = (q[2] - oz) / dz, b = (q[3] - oz) / dz;
        lo = Math.min(a, b); hi = Math.max(a, b);
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * C;
        if (D < 0 && A > 0) return false;
        const sq = Math.sqrt(Math.max(0, D)), ra = Math.min((-B - sq) / A, (-B + sq) / A), rb = Math.max((-B - sq) / A, (-B + sq) / A);
        if (D < 0) { sa = -1e9; }
        else if (A > 0) { sa = ra; sb = rb; }
        else if (hi > ra && hi < rb) sb = ra;
        else if (hi >= rb) sa = rb;
      } else if (C > 0) return false;
      if (Math.min(sb, hi) < Math.max(sa, lo)) return false;
      if (sb >= hi) {
        s = hi; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) buf[y * N + x] = c; }
  function render(t) {
    prims = []; marks = []; M0 = null; T0 = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); top.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.415 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, nx, ny, nz, hin); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; top[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (top[j] ? 0.6 : 6)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) buf[i] = OUT;
      }
    }
    for (const m of marks) {
      if (m[0] === 0) {
        const rows = m[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = m[1] - (w >> 1) + k, y = m[2] - (h >> 1) + j, i = y * N + x;
          if (col[i] && dep[i] <= m[3]) put(x, y, hx(m[5][ch]));
        }
      } else if (m[0] === 1) {
        const a = m[1], b = m[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * N + x] || dep[y * N + x] <= a[2] + (b[2] - a[2]) * k / n + m[4]) put(x, y, m[3]);
        }
      } else if (m[0] === 2) put(m[1], m[2], m[3]);
    }
    const dots = marks.filter(m => m[0] === 3), cross = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const cells = [];
    for (const m of dots) {
      cells.push([m[1], m[2], m[3], m[4]]);
      if (m[5]) cells.push([m[1] + 1, m[2], m[3], m[4]]);
    }
    for (const c of cells) for (const d of cross) { const x = c[0] + d[0], y = c[1] + d[1]; if (!buf[y * N + x]) put(x, y, c[3]); }
    for (const c of cells) put(c[0], c[1], c[2]);
    for (const m of marks) {
      if (m[0] !== 4) continue;
      const [, x, y, r, c] = m;
      for (let k = 1; k <= r; k++) for (const d of cross) put(x + d[0] * k, y + d[1] * k, k === r ? c : WHITE);
      put(x, y, WHITE);
    }
  }
  const cache = [];
  const TAU = Math.PI * 2;
  const wave = (t, n = 1, ph = 0) => Math.sin(t / 48 * TAU * n + ph);
  function draw(frame) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    out.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

OX = 40; OY = 61; K = 0.81;
const orange = ramp("#ff8c1a", 0.35), orangeL = ramp("#ffb43c", 0.25), cola = ramp("#6e2a18", 0.45), colaL = ramp("#a24a20"), foam = ramp("#ffe2b0", 0.3), glass = ramp("#cfe8f8", 0.35), rind = ramp("#ff9a14"), pith = ramp("#fff0c8", 0.2), pulp = ramp("#ffb428", 0.3), straw = ramp("#e8343c"), coaster = ramp("#b07c48"), ice = ramp("#c8865a", 0.3);
function build(t) {
  cyl(0, 0, -3, 0, 19, 19, coaster, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.abs(Math.hypot(x, y) - 16.5) < 0.7 ? ramp("#8a5a34") : coaster));
  const R = z => 11 + z / 50 * 4.5;
  cyl(0, 0, 0, 4, 11.5, 11.8, glass);
  cup(0, 0, 4, 50, R(4), R(50), 1.3, 43, glass, (x, y, z, nx, ny, nz, inside) => {
    const a = Math.atan2(y, x), side = !inside && nz < 0.5;
    if (inside && nz < 0.5) return glass;
    if (side && z > 47.5) return glass;
    if (side && a > 1.86 && a < 2.02 && z > 8 && z < 45) return flat("#fff6e8");
    if (side && a > 2.12 && a < 2.19 && z > 14 && z < 40) return flat("#ffe0c0");
    if (side && a < -0.15 && a > -0.3) return z < 23 ? orangeL : colaL;
    if (inside) return Math.hypot(x + 3, y - 4) < 3.6 || Math.hypot(x - 5, y - 1) < 3 ? ice : foam;
    if (z > 41.5) return ((Math.round(x * 1.3) + Math.round(z * 1.7) * 3) % 4 + 4) % 4 === 0 ? colaL : foam;
    const border = 22 + Math.sin(a * 3 + t / 48 * TAU) * 1.2;
    if (z < border - 1) return z < 9 ? orangeL : orange;
    if (z < border + 1) return colaL;
    return cola;
  });
  rod([-4, -3, 30], [-10, -6, 59], 1.6, 1.6, straw, (x, y, z) => (z % 7 < 2.2 ? pith : straw));
  const bubbles = [[0.35, 0], [0.6, 17], [0.9, 31], [1.15, 7], [1.4, 25], [1.65, 40], [0.75, 44], [1.5, 12], [0.5, 27], [1.05, 38], [1.3, 3]];
  bubbles.forEach(([a, off], i) => {
    const u = ((t + off) % 48) / 48, z = 6 + u * 36, r = R(z) + 0.4, aa = a + Math.sin(u * TAU * 2 + i) * 0.05;
    const p = [Math.cos(aa) * r, Math.sin(aa) * r, z];
    dot(p, "#fffbea");
    if (i % 3 === 0) { dot(p, "#ffe0a0", 1, 0); dot(p, "#ffffff", 0, -1); }
  });
  const sx = 14.5, sy = -3, sz = 49;
  edge(() => ypr(sy - 1.6, sy + 1.6, Array.from({ length: 20 }, (_, i) => [sx + Math.cos(i / 20 * TAU) * 9.5, sz + Math.sin(i / 20 * TAU) * 9.5]), rind, (x, y, z, nx, ny) => {
    if (ny < 0.5) return rind;
    const d = Math.hypot(x - sx, z - sz), a = Math.atan2(z - sz, x - sx);
    if (d > 7.9) return rind;
    if (d > 6.5 || d < 1.2) return pith;
    return Math.abs((((a / (TAU / 8)) % 1) + 1) % 1 - 0.5) > 0.41 ? pith : pulp;
  }));
  tw(t, 12, [-6, 12, 40], "#ffffff");
  tw(t, 34, [sx + 5, sy + 2, sz + 8], "#ffe66d");
}

  return function(frame = 0) {
    return draw(frame);
  };
})();
return german_spezi_glass_iso;
},
function(){
const wooden_ball_cup_catapult_iso = (() => {
  // てこで木玉をカップへ飛ばす投玉玩具　12fps・48コマ
  // 2:1アイソメ投影（右下が +x、左下が +y、上が +z）。画素ごとに視線(1,1,1)と立体の交点を取り、面の向きで明暗を決める
  const N = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(N * N), lin = new Uint32Array(N * N), buf = new Uint32Array(N * N);
  const dep = new Float32Array(N * N), oid = new Int16Array(N * N), top = new Uint8Array(N * N);
  let OX = 40, OY = 48, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 暗い順の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [50, 20, 62], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], marks = [], M0 = null, T0 = null, nid = 0, gid = 0, strong = false;
  function apply(M, t, p) {
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + t[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + t[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + t[2]];
  }
  function world(p) { return M0 ? apply(M0, T0, p) : p; }
  function scr(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = M0; o.t = T0; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c);
    prims.push(o);
  }
  // pivot を中心に M で回し、move だけずらす
  function rot(M, pivot, move = [0, 0, 0]) {
    const q = apply(M, [0, 0, 0], pivot);
    M0 = M;
    T0 = [pivot[0] - q[0] + move[0], pivot[1] - q[1] + move[1], pivot[2] - q[2] + move[2]];
  }
  function end() { M0 = null; T0 = null; }
  function grp(fn, line) {
    const g = gid, s = strong;
    gid = g || ++nid; strong = line || s;
    fn();
    gid = g; strong = s;
  }
  function edge(fn) { const s = strong; strong = true; fn(); strong = s; }

  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
  }
  // 凸多角形の柱。ax は押し出す軸（0:x 1:y 2:z）
  function prism(ax, u0, u1, pts, mat, pat) {
    const i = ax === 0 ? 1 : 0, j = ax === 2 ? 1 : 2;
    let area = 0;
    pts.forEach((p, n) => { const q = pts[(n + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [];
    for (let n = 0; n < P.length; n++) {
      const p = P[n], q = P[(n + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const v = [0, 0, 0, ey * p[0] - ex * p[1]];
      v[i] = ey; v[j] = -ex;
      pl.push(...v);
    }
    const hi = [0, 0, 0, u1], lo = [0, 0, 0, -u0];
    hi[ax] = 1; lo[ax] = -1;
    pl.push(...hi, ...lo);
    const c = [0, 0, 0];
    c[ax] = (u0 + u1) / 2;
    for (const p of P) { c[i] += p[0] / P.length; c[j] += p[1] / P.length; }
    let r = 0;
    for (const p of P) r = Math.max(r, Math.hypot(p[0] - c[i], p[1] - c[j], (u1 - u0) / 2));
    add(0, { pl, c, r, mat, pat });
  }
  const xpr = (x0, x1, yz, mat, pat) => prism(0, x0, x1, yz, mat, pat);
  const ypr = (y0, y1, xz, mat, pat) => prism(1, y0, y1, xz, mat, pat);
  const zpr = (z0, z1, xy, mat, pat) => prism(2, z0, z1, xy, mat, pat);
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  // 器。壁の厚み w、中身の表面の高さ zf
  function cup(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  function ball(p, r, mat, pat) { ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  // 2点間の丸棒。模様関数の z は p からの距離
  function rod(p, q, r0, r1, mat, pat) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d);
    const R = mul(Rz(Math.atan2(d[1], d[0])), Ry(Math.acos(d[2] / l)));
    const m = M0, t = T0;
    M0 = m ? mul(m, R) : R;
    T0 = m ? apply(m, t, p) : p.slice();
    cyl(0, 0, 0, l, r0, r1, mat, pat);
    M0 = m; T0 = t;
  }
  // 点列に沿って球を連ねる（ひも・手足・枝）
  function chain(pts, r0, r1, mat, pat) {
    const seg = [];
    let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
      seg.push(l); tot += l;
    }
    const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.6)));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r, typeof mat === "function" ? mat(j / n) : mat, pat);
      }
    });
  }
  // 画面上の小さな書き込み。手前の立体があれば隠れる
  function stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) { const s = scr(p); marks.push([0, s[0] + dx, s[1] + dy, s[2] + tol, rows, pal]); }
  function line(p, q, c, tol = 3) { marks.push([1, scr(p), scr(q), hx(c), tol]); }
  function path(pts, c, tol) { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], c, tol); }
  function dot(p, c, dx = 0, dy = 0) { const s = scr(p); marks.push([2, s[0] + dx, s[1] + dy, hx(c)]); }
  // 立体に隠れない湯気・粉などの粒。縁取り色つき
  function puff(p, c = "#ffffff", rim = "#968db3", big, dx = 0, dy = 0) { const s = scr(p); marks.push([3, s[0] + dx, s[1] + dy, hx(c), hx(rim), big]); }
  function spark(p, r, c = "#ffe66d", dx = 0, dy = 0) { const s = scr(p); if (r > 0) marks.push([4, s[0] + dx, s[1] + dy, r, hx(c)]); }
  // at コマ目から8コマだけ光る星
  function tw(t, at, p, c) { const u = (t - at + 48) % 48; if (u < 8) spark(p, [1, 1, 2, 3, 3, 2, 1, 1][u], c); }
  function steam(p, h, t, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(t / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const dx = Math.round(Math.sin(k * 0.5 - t * Math.PI / 12 + seed) * 1.6);
      puff(p, "#f4f6ff", "#968db3", k < h - 4, dx, -k);
    }
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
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
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let lo = -1e9, hi = 1e9;
      if (Math.abs(dz) > 1e-9) {
        const a = (q[2] - oz) / dz, b = (q[3] - oz) / dz;
        lo = Math.min(a, b); hi = Math.max(a, b);
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * C;
        if (D < 0 && A > 0) return false;
        const sq = Math.sqrt(Math.max(0, D)), ra = Math.min((-B - sq) / A, (-B + sq) / A), rb = Math.max((-B - sq) / A, (-B + sq) / A);
        if (D < 0) { sa = -1e9; }
        else if (A > 0) { sa = ra; sb = rb; }
        else if (hi > ra && hi < rb) sb = ra;
        else if (hi >= rb) sa = rb;
      } else if (C > 0) return false;
      if (Math.min(sb, hi) < Math.max(sa, lo)) return false;
      if (sb >= hi) {
        s = hi; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) buf[y * N + x] = c; }
  function render(t) {
    prims = []; marks = []; M0 = null; T0 = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); top.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.415 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, nx, ny, nz, hin); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; top[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (top[j] ? 0.6 : 6)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) buf[i] = OUT;
      }
    }
    for (const m of marks) {
      if (m[0] === 0) {
        const rows = m[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = m[1] - (w >> 1) + k, y = m[2] - (h >> 1) + j, i = y * N + x;
          if (col[i] && dep[i] <= m[3]) put(x, y, hx(m[5][ch]));
        }
      } else if (m[0] === 1) {
        const a = m[1], b = m[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * N + x] || dep[y * N + x] <= a[2] + (b[2] - a[2]) * k / n + m[4]) put(x, y, m[3]);
        }
      } else if (m[0] === 2) put(m[1], m[2], m[3]);
    }
    const dots = marks.filter(m => m[0] === 3), cross = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const cells = [];
    for (const m of dots) {
      cells.push([m[1], m[2], m[3], m[4]]);
      if (m[5]) cells.push([m[1] + 1, m[2], m[3], m[4]]);
    }
    for (const c of cells) for (const d of cross) { const x = c[0] + d[0], y = c[1] + d[1]; if (!buf[y * N + x]) put(x, y, c[3]); }
    for (const c of cells) put(c[0], c[1], c[2]);
    for (const m of marks) {
      if (m[0] !== 4) continue;
      const [, x, y, r, c] = m;
      for (let k = 1; k <= r; k++) for (const d of cross) put(x + d[0] * k, y + d[1] * k, k === r ? c : WHITE);
      put(x, y, WHITE);
    }
  }
  const cache = [];
  const TAU = Math.PI * 2;
  const wave = (t, n = 1, ph = 0) => Math.sin(t / 48 * TAU * n + ph);
  function draw(frame) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    out.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

OX = 39.5; OY = 53; K = 0.91;
const wood = ramp("#e8bc78", 0.45), woodL = ramp("#f6d8a0", 0.35), grain = ramp("#c89450"), dark = ramp("#a86c34"), red = ramp("#e23a30"), blue = ramp("#3c94d8"), stripe = ramp("#d8403a");
function build(t) {
  box(-27, 27, -11, 11, -4, 0, wood, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.abs(((y + Math.sin(x * 0.2) * 1.5 + 40) % 5.5) - 2) < 0.45 ? grain : wood));
  const a0 = -0.34, a1 = 0.34;
  let ang;
  if (t < 8) ang = a0;
  else if (t < 13) ang = a0 + (a1 - a0) * (t - 8) / 5;
  else if (t < 34) ang = a1 - Math.abs(Math.sin((t - 13) * 0.55)) * 0.12 * Math.max(0, 1 - (t - 13) / 14);
  else if (t < 44) ang = a1 + (a0 - a1) * (t - 34) / 10;
  else ang = a0;
  const piv = [-11, 0, 13];
  const endAt = (d, up) => [piv[0] + d * Math.cos(ang) + up * Math.sin(ang), 0, piv[2] - d * Math.sin(ang) + up * Math.cos(ang)];
  edge(() => ypr(-8.5, -5.5, [[-17, 0], [-5, 0], [-9, 16], [-13, 16]], blue));
  rot(Ry(ang), piv);
  edge(() => box(-27, 6, -4.5, 4.5, 12.5, 15.5, woodL, (x, y, z, nx, ny, nz) => (nz > 0.5 && (Math.abs(y) > 3.4 || Math.abs(x + 23) < 0.7) ? dark : woodL)));
  edge(() => cup(-23, 0, 15.5, 17.5, 4.6, 4.6, 1.3, 16, dark));
  end();
  edge(() => ypr(5.5, 8.5, [[-17, 0], [-5, 0], [-9, 16], [-13, 16]], blue));
  edge(() => rod([-11, 8, 13], [-11, 10.5, 13], 2.2, 2.2, red));
  const cupX = 16;
  cyl(cupX, 0, 0, 3, 8, 7, dark);
  cyl(cupX, 0, 3, 9, 3.2, 3.2, wood);
  edge(() => cup(cupX, 0, 9, 21, 5.5, 10, 1.8, 11, woodL, (x, y, z, nx, ny, nz, inside) => {
    if (inside) return dark;
    if (nz < 0.5 && z > 15.5 && z < 18) return stripe;
    return woodL;
  }));
  const rest = d => [endAt(-12, 7)[0], 0, endAt(-12, 7)[2]];
  let ball0;
  if (t < 13) ball0 = rest();
  else if (t < 26) {
    const u = (t - 13) / 13, s = [-22, 0, 20], e = [cupX, 0, 21];
    ball0 = [s[0] + (e[0] - s[0]) * u, 0, s[2] + (e[2] - s[2]) * u + Math.sin(u * Math.PI) * 19];
    for (const k of [0.09, 0.18]) {
      const v = u - k;
      if (v > 0) dot([s[0] + (e[0] - s[0]) * v, 0, s[2] + (e[2] - s[2]) * v + Math.sin(v * Math.PI) * 19], "#f08078");
    }
  } else if (t < 38) ball0 = [cupX, 0, 20 - Math.min(1, (t - 26) / 2) * 1.5 + (t === 29 || t === 30 ? 2 : 0)];
  else {
    const u = (t - 38) / 10, s = [cupX, 0, 18.5], e = [endAt(-12, 7)[0], 0, 0];
    const target = endAt(-12, 7);
    ball0 = [s[0] + (target[0] - s[0]) * u, 0, s[2] + (target[2] - s[2]) * u + Math.sin(u * Math.PI) * 17];
  }
  edge(() => ball(ball0, 5.2, red));
  dot([ball0[0] - 1.5, 2, ball0[2] + 4], "#ffffff");
  if (t >= 26 && t < 33) for (const [dx, dy] of [[-9, -5], [0, -9], [9, -5]]) spark([cupX, 0, 24], t < 30 ? 2 : 1, "#ffc22a", dx, dy);
  if (t >= 12 && t < 17) for (const y of [-9, 9]) puff([9 * Math.sign(y) - 7, y, 3], "#f4dcae", "#a86c34", true);
}

  return function(frame = 0) {
    return draw(frame);
  };
})();
return wooden_ball_cup_catapult_iso;
},
function(){
const ceramic_swallow_wall_vase_iso = (() => {
  // 小花を挿す燕型の青い陶器壁掛け花器　12fps・48コマ
  // 2:1アイソメ投影（右下が +x、左下が +y、上が +z）。画素ごとに視線(1,1,1)と立体の交点を取り、面の向きで明暗を決める
  const N = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(N * N), lin = new Uint32Array(N * N), buf = new Uint32Array(N * N);
  const dep = new Float32Array(N * N), oid = new Int16Array(N * N), top = new Uint8Array(N * N);
  let OX = 40, OY = 48, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 暗い順の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [50, 20, 62], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], marks = [], M0 = null, T0 = null, nid = 0, gid = 0, strong = false;
  function apply(M, t, p) {
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + t[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + t[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + t[2]];
  }
  function world(p) { return M0 ? apply(M0, T0, p) : p; }
  function scr(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = M0; o.t = T0; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c);
    prims.push(o);
  }
  // pivot を中心に M で回し、move だけずらす
  function rot(M, pivot, move = [0, 0, 0]) {
    const q = apply(M, [0, 0, 0], pivot);
    M0 = M;
    T0 = [pivot[0] - q[0] + move[0], pivot[1] - q[1] + move[1], pivot[2] - q[2] + move[2]];
  }
  function end() { M0 = null; T0 = null; }
  function grp(fn, line) {
    const g = gid, s = strong;
    gid = g || ++nid; strong = line || s;
    fn();
    gid = g; strong = s;
  }
  function edge(fn) { const s = strong; strong = true; fn(); strong = s; }

  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
  }
  // 凸多角形の柱。ax は押し出す軸（0:x 1:y 2:z）
  function prism(ax, u0, u1, pts, mat, pat) {
    const i = ax === 0 ? 1 : 0, j = ax === 2 ? 1 : 2;
    let area = 0;
    pts.forEach((p, n) => { const q = pts[(n + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [];
    for (let n = 0; n < P.length; n++) {
      const p = P[n], q = P[(n + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const v = [0, 0, 0, ey * p[0] - ex * p[1]];
      v[i] = ey; v[j] = -ex;
      pl.push(...v);
    }
    const hi = [0, 0, 0, u1], lo = [0, 0, 0, -u0];
    hi[ax] = 1; lo[ax] = -1;
    pl.push(...hi, ...lo);
    const c = [0, 0, 0];
    c[ax] = (u0 + u1) / 2;
    for (const p of P) { c[i] += p[0] / P.length; c[j] += p[1] / P.length; }
    let r = 0;
    for (const p of P) r = Math.max(r, Math.hypot(p[0] - c[i], p[1] - c[j], (u1 - u0) / 2));
    add(0, { pl, c, r, mat, pat });
  }
  const xpr = (x0, x1, yz, mat, pat) => prism(0, x0, x1, yz, mat, pat);
  const ypr = (y0, y1, xz, mat, pat) => prism(1, y0, y1, xz, mat, pat);
  const zpr = (z0, z1, xy, mat, pat) => prism(2, z0, z1, xy, mat, pat);
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  // 器。壁の厚み w、中身の表面の高さ zf
  function cup(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  function ball(p, r, mat, pat) { ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  // 2点間の丸棒。模様関数の z は p からの距離
  function rod(p, q, r0, r1, mat, pat) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d);
    const R = mul(Rz(Math.atan2(d[1], d[0])), Ry(Math.acos(d[2] / l)));
    const m = M0, t = T0;
    M0 = m ? mul(m, R) : R;
    T0 = m ? apply(m, t, p) : p.slice();
    cyl(0, 0, 0, l, r0, r1, mat, pat);
    M0 = m; T0 = t;
  }
  // 点列に沿って球を連ねる（ひも・手足・枝）
  function chain(pts, r0, r1, mat, pat) {
    const seg = [];
    let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
      seg.push(l); tot += l;
    }
    const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.6)));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r, typeof mat === "function" ? mat(j / n) : mat, pat);
      }
    });
  }
  // 画面上の小さな書き込み。手前の立体があれば隠れる
  function stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) { const s = scr(p); marks.push([0, s[0] + dx, s[1] + dy, s[2] + tol, rows, pal]); }
  function line(p, q, c, tol = 3) { marks.push([1, scr(p), scr(q), hx(c), tol]); }
  function path(pts, c, tol) { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], c, tol); }
  function dot(p, c, dx = 0, dy = 0) { const s = scr(p); marks.push([2, s[0] + dx, s[1] + dy, hx(c)]); }
  // 立体に隠れない湯気・粉などの粒。縁取り色つき
  function puff(p, c = "#ffffff", rim = "#968db3", big, dx = 0, dy = 0) { const s = scr(p); marks.push([3, s[0] + dx, s[1] + dy, hx(c), hx(rim), big]); }
  function spark(p, r, c = "#ffe66d", dx = 0, dy = 0) { const s = scr(p); if (r > 0) marks.push([4, s[0] + dx, s[1] + dy, r, hx(c)]); }
  // at コマ目から8コマだけ光る星
  function tw(t, at, p, c) { const u = (t - at + 48) % 48; if (u < 8) spark(p, [1, 1, 2, 3, 3, 2, 1, 1][u], c); }
  function steam(p, h, t, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(t / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const dx = Math.round(Math.sin(k * 0.5 - t * Math.PI / 12 + seed) * 1.6);
      puff(p, "#f4f6ff", "#968db3", k < h - 4, dx, -k);
    }
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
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
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let lo = -1e9, hi = 1e9;
      if (Math.abs(dz) > 1e-9) {
        const a = (q[2] - oz) / dz, b = (q[3] - oz) / dz;
        lo = Math.min(a, b); hi = Math.max(a, b);
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * C;
        if (D < 0 && A > 0) return false;
        const sq = Math.sqrt(Math.max(0, D)), ra = Math.min((-B - sq) / A, (-B + sq) / A), rb = Math.max((-B - sq) / A, (-B + sq) / A);
        if (D < 0) { sa = -1e9; }
        else if (A > 0) { sa = ra; sb = rb; }
        else if (hi > ra && hi < rb) sb = ra;
        else if (hi >= rb) sa = rb;
      } else if (C > 0) return false;
      if (Math.min(sb, hi) < Math.max(sa, lo)) return false;
      if (sb >= hi) {
        s = hi; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) buf[y * N + x] = c; }
  function render(t) {
    prims = []; marks = []; M0 = null; T0 = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); top.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.415 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, nx, ny, nz, hin); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; top[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (top[j] ? 0.6 : 6)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) buf[i] = OUT;
      }
    }
    for (const m of marks) {
      if (m[0] === 0) {
        const rows = m[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = m[1] - (w >> 1) + k, y = m[2] - (h >> 1) + j, i = y * N + x;
          if (col[i] && dep[i] <= m[3]) put(x, y, hx(m[5][ch]));
        }
      } else if (m[0] === 1) {
        const a = m[1], b = m[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * N + x] || dep[y * N + x] <= a[2] + (b[2] - a[2]) * k / n + m[4]) put(x, y, m[3]);
        }
      } else if (m[0] === 2) put(m[1], m[2], m[3]);
    }
    const dots = marks.filter(m => m[0] === 3), cross = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const cells = [];
    for (const m of dots) {
      cells.push([m[1], m[2], m[3], m[4]]);
      if (m[5]) cells.push([m[1] + 1, m[2], m[3], m[4]]);
    }
    for (const c of cells) for (const d of cross) { const x = c[0] + d[0], y = c[1] + d[1]; if (!buf[y * N + x]) put(x, y, c[3]); }
    for (const c of cells) put(c[0], c[1], c[2]);
    for (const m of marks) {
      if (m[0] !== 4) continue;
      const [, x, y, r, c] = m;
      for (let k = 1; k <= r; k++) for (const d of cross) put(x + d[0] * k, y + d[1] * k, k === r ? c : WHITE);
      put(x, y, WHITE);
    }
  }
  const cache = [];
  const TAU = Math.PI * 2;
  const wave = (t, n = 1, ph = 0) => Math.sin(t / 48 * TAU * n + ph);
  function draw(frame) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    out.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

OX = 39; OY = 69;
const blue = ramp("#2458d0"), blueD = ramp("#16348c"), blueL = ramp("#5c94f4", 0.4), belly = ramp("#f4f2f8", 0.32), throat = ramp("#e05030"), beak = ramp("#4a3a4c"), stem = ramp("#48a038"), petal = ramp("#ffffff", 0.3), yellow = ramp("#ffc828");
function build(t) {
  const sway = wave(t, 2);
  const gl = (t % 48) * 2.2 - 50;
  const glaze = base => (x, y, z) => {
    const d = x + z * 0.7 - 24 - gl;
    return Math.abs(d) < 1.4 ? blueL : Math.abs(d + 5) < 0.5 ? blueL : base;
  };
  edge(() => ypr(-6, -3, [[-6, 30], [4, 27], [8, 13], [14, 2], [2, 10], [-6, 19]], blueD, glaze(blueD)));
  edge(() => grp(() => {
    ypr(-2.5, 1.5, [[10, 25], [20, 28], [33, 40], [21, 32]], blue, glaze(blue));
    ypr(-2.5, 1.5, [[10, 20], [21, 26], [31, 17], [18, 20]], blue, glaze(blue));
  }));
  edge(() => grp(() => {
    ell(0, 0, 24, 16, 7, 10, blue, (x, y, z) => (z < 22.5 + x * 0.3 ? belly : glaze(blue)(x, y, z)));
    ell(-15, 0.5, 30, 9, 7.5, 8.5, blue, (x, y, z) => (z < 27 ? throat : z < 28 && x < -18 ? throat : glaze(blue)(x, y, z)));
  }));
  edge(() => rod([-21.5, 1, 29], [-29, 2, 27.5], 2.8, 0.6, beak));
  stamp([-18, 8, 31.5], t > 40 && t < 43 ? ["...", "KKK", "..."] : [".KK.", "KWKK", "KKKK", ".KK."], { K: "#181028", W: "#ffffff" }, 10);
  const wing = [[[-6, 28], [3, 30], [6, 36], [-4, 35]], [[-4, 35], [6, 36], [14, 47], [-1, 41]], [[-1, 41], [14, 47], [27, 55], [9, 50]]];
  edge(() => grp(() => {
    for (const w of wing) ypr(1, 5.5, w, blue, (x, y, z, nx, ny) => {
      if (ny > 0.5 && z > 36 && Math.abs(((x - z * 0.9 + 60) % 6) - 1) < 0.6) return blueD;
      return glaze(blue)(x, y, z);
    });
    ypr(3, 6.5, [[-7, 27], [3, 29], [8, 36], [-5, 34]], blueL);
  }));
  line([-4, 5.8, 37], [23, 5.8, 53], "#8cb8ff", 5);
  cyl(4, 2.5, 31, 35, 4.6, 5.2, blueD);
  const fx = -1 + sway * 3, fz = 53;
  edge(() => chain([[4, 4, 33], [2 + sway, 6, 43], [fx, 7, fz]], 1, 1, stem));
  edge(() => chain([[2.5 + sway, 6, 42], [8 + sway, 8, 45]], 1.8, 0.8, stem));
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * TAU + 0.3 + sway * 0.1;
    edge(() => ell(fx + Math.cos(a) * 5.4, 7 + (i % 2) * 0.8, fz + Math.sin(a) * 5.4, 3.3, 2, 3.3, petal));
  }
  edge(() => ell(fx, 9, fz, 2.6, 2, 2.6, yellow));
  tw(t, 4, [-17, 8, 36], "#bfe4ff");
  tw(t, 26, [24, 6, 52], "#ffffff");
  if (t % 48 > 24) dot([fx - 8 - (t % 24) * 0.3, 8, fz - 2 - (t % 24) * 0.7], "#ffffff");
}

  return function(frame = 0) {
    return draw(frame);
  };
})();
return ceramic_swallow_wall_vase_iso;
},
function(){
const raw_cobalt_glass_cullet_iso = (() => {
  // 深い群青に透けるコバルト硝子原塊　12fps・48コマ
  // 2:1アイソメ投影（右下が +x、左下が +y、上が +z）。画素ごとに視線(1,1,1)と立体の交点を取り、面の向きで明暗を決める
  const N = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(N * N), lin = new Uint32Array(N * N), buf = new Uint32Array(N * N);
  const dep = new Float32Array(N * N), oid = new Int16Array(N * N), top = new Uint8Array(N * N);
  let OX = 40, OY = 48, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 暗い順の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [50, 20, 62], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], marks = [], M0 = null, T0 = null, nid = 0, gid = 0, strong = false;
  function apply(M, t, p) {
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + t[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + t[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + t[2]];
  }
  function world(p) { return M0 ? apply(M0, T0, p) : p; }
  function scr(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = M0; o.t = T0; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c);
    prims.push(o);
  }
  // pivot を中心に M で回し、move だけずらす
  function rot(M, pivot, move = [0, 0, 0]) {
    const q = apply(M, [0, 0, 0], pivot);
    M0 = M;
    T0 = [pivot[0] - q[0] + move[0], pivot[1] - q[1] + move[1], pivot[2] - q[2] + move[2]];
  }
  function end() { M0 = null; T0 = null; }
  function grp(fn, line) {
    const g = gid, s = strong;
    gid = g || ++nid; strong = line || s;
    fn();
    gid = g; strong = s;
  }
  function edge(fn) { const s = strong; strong = true; fn(); strong = s; }

  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
  }
  // 凸多角形の柱。ax は押し出す軸（0:x 1:y 2:z）
  function prism(ax, u0, u1, pts, mat, pat) {
    const i = ax === 0 ? 1 : 0, j = ax === 2 ? 1 : 2;
    let area = 0;
    pts.forEach((p, n) => { const q = pts[(n + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [];
    for (let n = 0; n < P.length; n++) {
      const p = P[n], q = P[(n + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const v = [0, 0, 0, ey * p[0] - ex * p[1]];
      v[i] = ey; v[j] = -ex;
      pl.push(...v);
    }
    const hi = [0, 0, 0, u1], lo = [0, 0, 0, -u0];
    hi[ax] = 1; lo[ax] = -1;
    pl.push(...hi, ...lo);
    const c = [0, 0, 0];
    c[ax] = (u0 + u1) / 2;
    for (const p of P) { c[i] += p[0] / P.length; c[j] += p[1] / P.length; }
    let r = 0;
    for (const p of P) r = Math.max(r, Math.hypot(p[0] - c[i], p[1] - c[j], (u1 - u0) / 2));
    add(0, { pl, c, r, mat, pat });
  }
  const xpr = (x0, x1, yz, mat, pat) => prism(0, x0, x1, yz, mat, pat);
  const ypr = (y0, y1, xz, mat, pat) => prism(1, y0, y1, xz, mat, pat);
  const zpr = (z0, z1, xy, mat, pat) => prism(2, z0, z1, xy, mat, pat);
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  // 器。壁の厚み w、中身の表面の高さ zf
  function cup(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  function ball(p, r, mat, pat) { ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  // 2点間の丸棒。模様関数の z は p からの距離
  function rod(p, q, r0, r1, mat, pat) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d);
    const R = mul(Rz(Math.atan2(d[1], d[0])), Ry(Math.acos(d[2] / l)));
    const m = M0, t = T0;
    M0 = m ? mul(m, R) : R;
    T0 = m ? apply(m, t, p) : p.slice();
    cyl(0, 0, 0, l, r0, r1, mat, pat);
    M0 = m; T0 = t;
  }
  // 点列に沿って球を連ねる（ひも・手足・枝）
  function chain(pts, r0, r1, mat, pat) {
    const seg = [];
    let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
      seg.push(l); tot += l;
    }
    const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.6)));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r, typeof mat === "function" ? mat(j / n) : mat, pat);
      }
    });
  }
  // 画面上の小さな書き込み。手前の立体があれば隠れる
  function stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) { const s = scr(p); marks.push([0, s[0] + dx, s[1] + dy, s[2] + tol, rows, pal]); }
  function line(p, q, c, tol = 3) { marks.push([1, scr(p), scr(q), hx(c), tol]); }
  function path(pts, c, tol) { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], c, tol); }
  function dot(p, c, dx = 0, dy = 0) { const s = scr(p); marks.push([2, s[0] + dx, s[1] + dy, hx(c)]); }
  // 立体に隠れない湯気・粉などの粒。縁取り色つき
  function puff(p, c = "#ffffff", rim = "#968db3", big, dx = 0, dy = 0) { const s = scr(p); marks.push([3, s[0] + dx, s[1] + dy, hx(c), hx(rim), big]); }
  function spark(p, r, c = "#ffe66d", dx = 0, dy = 0) { const s = scr(p); if (r > 0) marks.push([4, s[0] + dx, s[1] + dy, r, hx(c)]); }
  // at コマ目から8コマだけ光る星
  function tw(t, at, p, c) { const u = (t - at + 48) % 48; if (u < 8) spark(p, [1, 1, 2, 3, 3, 2, 1, 1][u], c); }
  function steam(p, h, t, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(t / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const dx = Math.round(Math.sin(k * 0.5 - t * Math.PI / 12 + seed) * 1.6);
      puff(p, "#f4f6ff", "#968db3", k < h - 4, dx, -k);
    }
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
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
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let lo = -1e9, hi = 1e9;
      if (Math.abs(dz) > 1e-9) {
        const a = (q[2] - oz) / dz, b = (q[3] - oz) / dz;
        lo = Math.min(a, b); hi = Math.max(a, b);
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * C;
        if (D < 0 && A > 0) return false;
        const sq = Math.sqrt(Math.max(0, D)), ra = Math.min((-B - sq) / A, (-B + sq) / A), rb = Math.max((-B - sq) / A, (-B + sq) / A);
        if (D < 0) { sa = -1e9; }
        else if (A > 0) { sa = ra; sb = rb; }
        else if (hi > ra && hi < rb) sb = ra;
        else if (hi >= rb) sa = rb;
      } else if (C > 0) return false;
      if (Math.min(sb, hi) < Math.max(sa, lo)) return false;
      if (sb >= hi) {
        s = hi; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) buf[y * N + x] = c; }
  function render(t) {
    prims = []; marks = []; M0 = null; T0 = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); top.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.415 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, nx, ny, nz, hin); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; top[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (top[j] ? 0.6 : 6)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) buf[i] = OUT;
      }
    }
    for (const m of marks) {
      if (m[0] === 0) {
        const rows = m[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = m[1] - (w >> 1) + k, y = m[2] - (h >> 1) + j, i = y * N + x;
          if (col[i] && dep[i] <= m[3]) put(x, y, hx(m[5][ch]));
        }
      } else if (m[0] === 1) {
        const a = m[1], b = m[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * N + x] || dep[y * N + x] <= a[2] + (b[2] - a[2]) * k / n + m[4]) put(x, y, m[3]);
        }
      } else if (m[0] === 2) put(m[1], m[2], m[3]);
    }
    const dots = marks.filter(m => m[0] === 3), cross = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const cells = [];
    for (const m of dots) {
      cells.push([m[1], m[2], m[3], m[4]]);
      if (m[5]) cells.push([m[1] + 1, m[2], m[3], m[4]]);
    }
    for (const c of cells) for (const d of cross) { const x = c[0] + d[0], y = c[1] + d[1]; if (!buf[y * N + x]) put(x, y, c[3]); }
    for (const c of cells) put(c[0], c[1], c[2]);
    for (const m of marks) {
      if (m[0] !== 4) continue;
      const [, x, y, r, c] = m;
      for (let k = 1; k <= r; k++) for (const d of cross) put(x + d[0] * k, y + d[1] * k, k === r ? c : WHITE);
      put(x, y, WHITE);
    }
  }
  const cache = [];
  const TAU = Math.PI * 2;
  const wave = (t, n = 1, ph = 0) => Math.sin(t / 48 * TAU * n + ph);
  function draw(frame) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    out.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

OX = 40; OY = 56;
const tones = ["#141c6a", "#1c2c9c", "#2444cc", "#2f62ea", "#4e8cfa", "#8cc0ff", "#d4ecff"].map(flat);
const slab = ramp("#8a8ca4", 0.45);
function gem(cx, cy, cz, faces, seed, shift) {
  const pl = [];
  let r = 0;
  for (const [a, e, d] of faces) {
    const n = [Math.cos(e) * Math.cos(a), Math.cos(e) * Math.sin(a), Math.sin(e)];
    pl.push(n[0], n[1], n[2], d + n[0] * cx + n[1] * cy + n[2] * cz);
    r = Math.max(r, d);
  }
  add(0, {
    pl, c: [cx, cy, cz], r: r * 2.1, mat: tones[2],
    pat: (x, y, z, nx, ny, nz) => {
      const l = (-nx * 0.15 + ny * 0.55 + nz * 0.75);
      const id = Math.floor((Math.atan2(ny, nx) + 4) * 2.3 + nz * 5 + seed);
      let k = Math.max(0, Math.min(5, Math.floor(1.3 + l * 3.2 + ((id % 3) - 1) * 0.8)));
      const sweep = x - y + (z - cz) * 0.8 - shift;
      if (Math.abs(sweep) < 1.6) k = Math.min(6, k + 2);
      if ((x + y * 0.5 + z * 0.8 + seed * 3 + 100) % 13 < 1.1) k = Math.min(6, k + 1);
      return tones[k];
    }
  });
}
function facets(s, seed) {
  const out = [];
  const spec = [[0.2, 0.15, 1], [1.45, 0.3, 0.92], [2.5, 0.05, 1.05], [3.6, 0.25, 0.9], [4.7, 0.1, 1], [5.6, 0.35, 0.93], [0.9, 0.85, 1.02], [2.9, 0.7, 0.96], [5.0, 0.95, 1.08], [0, 1.5, 1.12], [0.7, -0.5, 0.9], [2.1, -0.6, 0.95], [4.2, -0.4, 0.95], [0, -1.5708, 0.7]];
  spec.forEach(([a, e, d], i) => out.push([a + Math.sin(seed * 3 + i) * 0.22, e === -1.5708 ? e : e + Math.cos(seed * 5 + i * 2) * 0.12, s * d * (1 + Math.sin(seed * 7 + i * 3) * 0.08)]));
  return out;
}
function build(t) {
  const shift = (t % 48) * 2.4 - 54;
  zpr(-3, 0, [[-22, -8], [-10, -20], [12, -18], [22, -4], [16, 18], [-6, 22], [-20, 10]], slab);
  const tall = facets(13, 2).map(([a, e, d], i) => [a, e, e > 1.3 ? d * 1.75 : e > 0.6 ? d * 1.35 : d]);
  edge(() => gem(-5, -5, 14, tall, 1, shift));
  edge(() => gem(12, -4, 8, facets(9, 5), 4, shift));
  edge(() => gem(-4, 13, 6, facets(7.5, 9), 7, shift));
  edge(() => gem(14, 11, 3.5, facets(4.5, 4), 2, shift));
  edge(() => gem(-18, 4, 2.5, facets(3.2, 11), 5, shift));
  tw(t, 4, [-6, 1, 37], "#bfe4ff");
  tw(t, 20, [18, -1, 17], "#ffffff");
  tw(t, 33, [-6, 20, 11], "#8cd0ff");
}

  return function(frame = 0) {
    return draw(frame);
  };
})();
return raw_cobalt_glass_cullet_iso;
},
function(){
const korean_gayageum_zither_iso = (() => {
  // 十二本の雁足と絹弦が並ぶ韓国の伽耶琴　12fps・48コマ
  // 2:1アイソメ投影（右下が +x、左下が +y、上が +z）。画素ごとに視線(1,1,1)と立体の交点を取り、面の向きで明暗を決める
  const N = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(N * N), lin = new Uint32Array(N * N), buf = new Uint32Array(N * N);
  const dep = new Float32Array(N * N), oid = new Int16Array(N * N), top = new Uint8Array(N * N);
  let OX = 40, OY = 48, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 暗い順の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [50, 20, 62], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], marks = [], M0 = null, T0 = null, nid = 0, gid = 0, strong = false;
  function apply(M, t, p) {
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + t[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + t[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + t[2]];
  }
  function world(p) { return M0 ? apply(M0, T0, p) : p; }
  function scr(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = M0; o.t = T0; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c);
    prims.push(o);
  }
  // pivot を中心に M で回し、move だけずらす
  function rot(M, pivot, move = [0, 0, 0]) {
    const q = apply(M, [0, 0, 0], pivot);
    M0 = M;
    T0 = [pivot[0] - q[0] + move[0], pivot[1] - q[1] + move[1], pivot[2] - q[2] + move[2]];
  }
  function end() { M0 = null; T0 = null; }
  function grp(fn, line) {
    const g = gid, s = strong;
    gid = g || ++nid; strong = line || s;
    fn();
    gid = g; strong = s;
  }
  function edge(fn) { const s = strong; strong = true; fn(); strong = s; }

  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
  }
  // 凸多角形の柱。ax は押し出す軸（0:x 1:y 2:z）
  function prism(ax, u0, u1, pts, mat, pat) {
    const i = ax === 0 ? 1 : 0, j = ax === 2 ? 1 : 2;
    let area = 0;
    pts.forEach((p, n) => { const q = pts[(n + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [];
    for (let n = 0; n < P.length; n++) {
      const p = P[n], q = P[(n + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const v = [0, 0, 0, ey * p[0] - ex * p[1]];
      v[i] = ey; v[j] = -ex;
      pl.push(...v);
    }
    const hi = [0, 0, 0, u1], lo = [0, 0, 0, -u0];
    hi[ax] = 1; lo[ax] = -1;
    pl.push(...hi, ...lo);
    const c = [0, 0, 0];
    c[ax] = (u0 + u1) / 2;
    for (const p of P) { c[i] += p[0] / P.length; c[j] += p[1] / P.length; }
    let r = 0;
    for (const p of P) r = Math.max(r, Math.hypot(p[0] - c[i], p[1] - c[j], (u1 - u0) / 2));
    add(0, { pl, c, r, mat, pat });
  }
  const xpr = (x0, x1, yz, mat, pat) => prism(0, x0, x1, yz, mat, pat);
  const ypr = (y0, y1, xz, mat, pat) => prism(1, y0, y1, xz, mat, pat);
  const zpr = (z0, z1, xy, mat, pat) => prism(2, z0, z1, xy, mat, pat);
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  // 器。壁の厚み w、中身の表面の高さ zf
  function cup(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  function ball(p, r, mat, pat) { ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  // 2点間の丸棒。模様関数の z は p からの距離
  function rod(p, q, r0, r1, mat, pat) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d);
    const R = mul(Rz(Math.atan2(d[1], d[0])), Ry(Math.acos(d[2] / l)));
    const m = M0, t = T0;
    M0 = m ? mul(m, R) : R;
    T0 = m ? apply(m, t, p) : p.slice();
    cyl(0, 0, 0, l, r0, r1, mat, pat);
    M0 = m; T0 = t;
  }
  // 点列に沿って球を連ねる（ひも・手足・枝）
  function chain(pts, r0, r1, mat, pat) {
    const seg = [];
    let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
      seg.push(l); tot += l;
    }
    const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.6)));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r, typeof mat === "function" ? mat(j / n) : mat, pat);
      }
    });
  }
  // 画面上の小さな書き込み。手前の立体があれば隠れる
  function stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) { const s = scr(p); marks.push([0, s[0] + dx, s[1] + dy, s[2] + tol, rows, pal]); }
  function line(p, q, c, tol = 3) { marks.push([1, scr(p), scr(q), hx(c), tol]); }
  function path(pts, c, tol) { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], c, tol); }
  function dot(p, c, dx = 0, dy = 0) { const s = scr(p); marks.push([2, s[0] + dx, s[1] + dy, hx(c)]); }
  // 立体に隠れない湯気・粉などの粒。縁取り色つき
  function puff(p, c = "#ffffff", rim = "#968db3", big, dx = 0, dy = 0) { const s = scr(p); marks.push([3, s[0] + dx, s[1] + dy, hx(c), hx(rim), big]); }
  function spark(p, r, c = "#ffe66d", dx = 0, dy = 0) { const s = scr(p); if (r > 0) marks.push([4, s[0] + dx, s[1] + dy, r, hx(c)]); }
  // at コマ目から8コマだけ光る星
  function tw(t, at, p, c) { const u = (t - at + 48) % 48; if (u < 8) spark(p, [1, 1, 2, 3, 3, 2, 1, 1][u], c); }
  function steam(p, h, t, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(t / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const dx = Math.round(Math.sin(k * 0.5 - t * Math.PI / 12 + seed) * 1.6);
      puff(p, "#f4f6ff", "#968db3", k < h - 4, dx, -k);
    }
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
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
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let lo = -1e9, hi = 1e9;
      if (Math.abs(dz) > 1e-9) {
        const a = (q[2] - oz) / dz, b = (q[3] - oz) / dz;
        lo = Math.min(a, b); hi = Math.max(a, b);
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * C;
        if (D < 0 && A > 0) return false;
        const sq = Math.sqrt(Math.max(0, D)), ra = Math.min((-B - sq) / A, (-B + sq) / A), rb = Math.max((-B - sq) / A, (-B + sq) / A);
        if (D < 0) { sa = -1e9; }
        else if (A > 0) { sa = ra; sb = rb; }
        else if (hi > ra && hi < rb) sb = ra;
        else if (hi >= rb) sa = rb;
      } else if (C > 0) return false;
      if (Math.min(sb, hi) < Math.max(sa, lo)) return false;
      if (sb >= hi) {
        s = hi; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) buf[y * N + x] = c; }
  function render(t) {
    prims = []; marks = []; M0 = null; T0 = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); top.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.415 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, nx, ny, nz, hin); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; top[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (top[j] ? 0.6 : 6)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) buf[i] = OUT;
      }
    }
    for (const m of marks) {
      if (m[0] === 0) {
        const rows = m[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = m[1] - (w >> 1) + k, y = m[2] - (h >> 1) + j, i = y * N + x;
          if (col[i] && dep[i] <= m[3]) put(x, y, hx(m[5][ch]));
        }
      } else if (m[0] === 1) {
        const a = m[1], b = m[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * N + x] || dep[y * N + x] <= a[2] + (b[2] - a[2]) * k / n + m[4]) put(x, y, m[3]);
        }
      } else if (m[0] === 2) put(m[1], m[2], m[3]);
    }
    const dots = marks.filter(m => m[0] === 3), cross = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const cells = [];
    for (const m of dots) {
      cells.push([m[1], m[2], m[3], m[4]]);
      if (m[5]) cells.push([m[1] + 1, m[2], m[3], m[4]]);
    }
    for (const c of cells) for (const d of cross) { const x = c[0] + d[0], y = c[1] + d[1]; if (!buf[y * N + x]) put(x, y, c[3]); }
    for (const c of cells) put(c[0], c[1], c[2]);
    for (const m of marks) {
      if (m[0] !== 4) continue;
      const [, x, y, r, c] = m;
      for (let k = 1; k <= r; k++) for (const d of cross) put(x + d[0] * k, y + d[1] * k, k === r ? c : WHITE);
      put(x, y, WHITE);
    }
  }
  const cache = [];
  const TAU = Math.PI * 2;
  const wave = (t, n = 1, ph = 0) => Math.sin(t / 48 * TAU * n + ph);
  function draw(frame) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    out.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

OX = 39; OY = 46; K = 0.85;
const paulownia = ramp("#a4602a"), side = ramp("#8a4c24"), edgeW = ramp("#5a2c1c"), ivory = ramp("#fff4d8", 0.3), red = ramp("#dc2e3c"), redD = ramp("#9a1a30"), gold = ramp("#e8b83c");
function build(t) {
  box(-13, 13, -23, 23, 3, 9, side, (x, y, z, nx, ny, nz) => {
    if (nz > 0.5) {
      if (Math.abs(x) > 11.8 || Math.abs(y - 17) < 1 || Math.abs(y + 20) < 1) return edgeW;
      if (y > 18) return ((Math.abs(x % 5) + Math.abs(y % 4)) < 1.8) ? gold : edgeW;
      if (y > -20 && y < 17 && Math.abs(x) < 11.6 && Math.floor(x + 12) % 2 === 0) return ivory;
      return (((x + Math.sin(y * 0.16) * 2.5 + 40) % 4.3) < 0.6) ? ramp("#8c4e22") : paulownia;
    }
    return Math.abs(z - 4.6) < 0.6 ? gold : side;
  });
  for (const y of [-19, 16]) box(-11, 11, y - 2.5, y + 2.5, 0, 3, edgeW);
  for (const s of [-1, 1]) edge(() => chain([[s * 8, -23, 7], [s * 11.5, -26, 8], [s * 14, -25.5, 10.5], [s * 13.5, -23, 12]], 2.4, 1.5, side));
  edge(() => box(-12, 12, 16, 18, 9, 11, ivory));
  edge(() => box(-12, 12, -21, -19, 9, 11.5, edgeW));
  const phase = (t % 24) / 24 * 14 - 1;
  for (let i = 0; i < 12; i++) {
    const x = -11 + i * 2, by = -12 + i * 1.9;
    edge(() => ypr(by - 0.9, by + 0.9, [[x - 1, 9], [x + 1, 9], [x + 0.4, 12], [x - 0.4, 12]], ivory));
    const amp = Math.max(0, 1 - Math.abs(phase - i) / 2.2);
    const bend = amp * ((t % 4 < 2) ? 1.5 : -1.5);
    const col = amp > 0.55 ? "#ffffff" : "#f2e6c4";
    if (bend) path([[x, -20, 11.6], [x + bend, by, 12.4], [x, 17, 11.2]], col, 5);
    if (amp > 0.8) dot([x + bend, (by + 17) / 2, 13], "#ffe66d");
  }
  const sway = wave(t, 2);
  for (const [x, k] of [[-7, 0], [0, 0.8], [7, 1.6]]) {
    const s = wave(t, 2, -k) * 2;
    edge(() => chain([[x, 18, 10], [x, 23.5, 9], [x + s * 0.3, 24.5, 4]], 1, 1, redD));
    edge(() => ball([x + s * 0.3, 24.5, 3], 1.9, gold));
    edge(() => rod([x + s * 0.3, 24.5, 2], [x + s, 25.5, -8], 1.6, 3.1, red, (a, b) => (((Math.atan2(b, a) * 3 + 20) % 2) < 0.6 ? redD : red)));
  }
  const nx = 17 + sway, u = (t % 48) / 48;
  for (const [ox, oy, off] of [[nx, -8, 0], [-19, 6, 0.5]]) {
    const v = (u + off) % 1, p = [ox, oy, 12 + v * 16];
    if (v < 0.75) {
      for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1], [2, -1], [2, -2], [2, -3], [2, -4], [3, -4], [4, -3]]) dot(p, "#8a4ab8", dx, dy);
    }
  }
}

  return function(frame = 0) {
    return draw(frame);
  };
})();
return korean_gayageum_zither_iso;
},
function(){
const linen_banneton_basket_iso = (() => {
  // 渦巻き粉模様が残る籐のパン発酵かご　12fps・48コマ
  // 2:1アイソメ投影（右下が +x、左下が +y、上が +z）。画素ごとに視線(1,1,1)と立体の交点を取り、面の向きで明暗を決める
  const N = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(N * N), lin = new Uint32Array(N * N), buf = new Uint32Array(N * N);
  const dep = new Float32Array(N * N), oid = new Int16Array(N * N), top = new Uint8Array(N * N);
  let OX = 40, OY = 48, K = 1;
  let baked = false; // 立体はすべて静止しているので初回だけ描き、以後は粒ときらめきだけ重ねる

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 暗い順の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [50, 20, 62], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], marks = [], M0 = null, T0 = null, nid = 0, gid = 0, strong = false;
  function apply(M, t, p) {
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + t[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + t[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + t[2]];
  }
  function world(p) { return M0 ? apply(M0, T0, p) : p; }
  function scr(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = M0; o.t = T0; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c);
    prims.push(o);
  }
  // pivot を中心に M で回し、move だけずらす
  function rot(M, pivot, move = [0, 0, 0]) {
    const q = apply(M, [0, 0, 0], pivot);
    M0 = M;
    T0 = [pivot[0] - q[0] + move[0], pivot[1] - q[1] + move[1], pivot[2] - q[2] + move[2]];
  }
  function end() { M0 = null; T0 = null; }
  function grp(fn, line) {
    const g = gid, s = strong;
    gid = g || ++nid; strong = line || s;
    fn();
    gid = g; strong = s;
  }
  function edge(fn) { const s = strong; strong = true; fn(); strong = s; }

  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
  }
  // 凸多角形の柱。ax は押し出す軸（0:x 1:y 2:z）
  function prism(ax, u0, u1, pts, mat, pat) {
    const i = ax === 0 ? 1 : 0, j = ax === 2 ? 1 : 2;
    let area = 0;
    pts.forEach((p, n) => { const q = pts[(n + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
    const P = area < 0 ? pts.slice().reverse() : pts, pl = [];
    for (let n = 0; n < P.length; n++) {
      const p = P[n], q = P[(n + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const v = [0, 0, 0, ey * p[0] - ex * p[1]];
      v[i] = ey; v[j] = -ex;
      pl.push(...v);
    }
    const hi = [0, 0, 0, u1], lo = [0, 0, 0, -u0];
    hi[ax] = 1; lo[ax] = -1;
    pl.push(...hi, ...lo);
    const c = [0, 0, 0];
    c[ax] = (u0 + u1) / 2;
    for (const p of P) { c[i] += p[0] / P.length; c[j] += p[1] / P.length; }
    let r = 0;
    for (const p of P) r = Math.max(r, Math.hypot(p[0] - c[i], p[1] - c[j], (u1 - u0) / 2));
    add(0, { pl, c, r, mat, pat });
  }
  const xpr = (x0, x1, yz, mat, pat) => prism(0, x0, x1, yz, mat, pat);
  const ypr = (y0, y1, xz, mat, pat) => prism(1, y0, y1, xz, mat, pat);
  const zpr = (z0, z1, xy, mat, pat) => prism(2, z0, z1, xy, mat, pat);
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  // 器。壁の厚み w、中身の表面の高さ zf
  function cup(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  function ball(p, r, mat, pat) { ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  // 2点間の丸棒。模様関数の z は p からの距離
  function rod(p, q, r0, r1, mat, pat) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d);
    const R = mul(Rz(Math.atan2(d[1], d[0])), Ry(Math.acos(d[2] / l)));
    const m = M0, t = T0;
    M0 = m ? mul(m, R) : R;
    T0 = m ? apply(m, t, p) : p.slice();
    cyl(0, 0, 0, l, r0, r1, mat, pat);
    M0 = m; T0 = t;
  }
  // 点列に沿って球を連ねる（ひも・手足・枝）
  function chain(pts, r0, r1, mat, pat) {
    const seg = [];
    let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
      seg.push(l); tot += l;
    }
    const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.6)));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r, typeof mat === "function" ? mat(j / n) : mat, pat);
      }
    });
  }
  // 画面上の小さな書き込み。手前の立体があれば隠れる
  function stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) { const s = scr(p); marks.push([0, s[0] + dx, s[1] + dy, s[2] + tol, rows, pal]); }
  function line(p, q, c, tol = 3) { marks.push([1, scr(p), scr(q), hx(c), tol]); }
  function path(pts, c, tol) { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], c, tol); }
  function dot(p, c, dx = 0, dy = 0) { const s = scr(p); marks.push([2, s[0] + dx, s[1] + dy, hx(c)]); }
  // 立体に隠れない湯気・粉などの粒。縁取り色つき
  function puff(p, c = "#ffffff", rim = "#968db3", big, dx = 0, dy = 0) { const s = scr(p); marks.push([3, s[0] + dx, s[1] + dy, hx(c), hx(rim), big]); }
  function spark(p, r, c = "#ffe66d", dx = 0, dy = 0) { const s = scr(p); if (r > 0) marks.push([4, s[0] + dx, s[1] + dy, r, hx(c)]); }
  // at コマ目から8コマだけ光る星
  function tw(t, at, p, c) { const u = (t - at + 48) % 48; if (u < 8) spark(p, [1, 1, 2, 3, 3, 2, 1, 1][u], c); }
  function steam(p, h, t, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(t / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const dx = Math.round(Math.sin(k * 0.5 - t * Math.PI / 12 + seed) * 1.6);
      puff(p, "#f4f6ff", "#968db3", k < h - 4, dx, -k);
    }
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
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
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let lo = -1e9, hi = 1e9;
      if (Math.abs(dz) > 1e-9) {
        const a = (q[2] - oz) / dz, b = (q[3] - oz) / dz;
        lo = Math.min(a, b); hi = Math.max(a, b);
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * C;
        if (D < 0 && A > 0) return false;
        const sq = Math.sqrt(Math.max(0, D)), ra = Math.min((-B - sq) / A, (-B + sq) / A), rb = Math.max((-B - sq) / A, (-B + sq) / A);
        if (D < 0) { sa = -1e9; }
        else if (A > 0) { sa = ra; sb = rb; }
        else if (hi > ra && hi < rb) sb = ra;
        else if (hi >= rb) sa = rb;
      } else if (C > 0) return false;
      if (Math.min(sb, hi) < Math.max(sa, lo)) return false;
      if (sb >= hi) {
        s = hi; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) buf[y * N + x] = c; }
  function render(t) {
    prims = []; marks = []; M0 = null; T0 = null; nid = 0; gid = 0; strong = false;
    build(t);
    buf.fill(0);
    if (!baked) dep.fill(-1e9);
    for (const p of baked ? [] : prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.415 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, nx, ny, nz, hin); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; top[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    baked = true;
    const near = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (top[j] ? 0.6 : 6)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) buf[i] = OUT;
      }
    }
    for (const m of marks) {
      if (m[0] === 0) {
        const rows = m[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = m[1] - (w >> 1) + k, y = m[2] - (h >> 1) + j, i = y * N + x;
          if (col[i] && dep[i] <= m[3]) put(x, y, hx(m[5][ch]));
        }
      } else if (m[0] === 1) {
        const a = m[1], b = m[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * N + x] || dep[y * N + x] <= a[2] + (b[2] - a[2]) * k / n + m[4]) put(x, y, m[3]);
        }
      } else if (m[0] === 2) put(m[1], m[2], m[3]);
    }
    const dots = marks.filter(m => m[0] === 3), cross = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const cells = [];
    for (const m of dots) {
      cells.push([m[1], m[2], m[3], m[4]]);
      if (m[5]) cells.push([m[1] + 1, m[2], m[3], m[4]]);
    }
    for (const c of cells) for (const d of cross) { const x = c[0] + d[0], y = c[1] + d[1]; if (!buf[y * N + x]) put(x, y, c[3]); }
    for (const c of cells) put(c[0], c[1], c[2]);
    for (const m of marks) {
      if (m[0] !== 4) continue;
      const [, x, y, r, c] = m;
      for (let k = 1; k <= r; k++) for (const d of cross) put(x + d[0] * k, y + d[1] * k, k === r ? c : WHITE);
      put(x, y, WHITE);
    }
  }
  const cache = [];
  const TAU = Math.PI * 2;
  const wave = (t, n = 1, ph = 0) => Math.sin(t / 48 * TAU * n + ph);
  function draw(frame) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    out.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

OX = 40; OY = 52; K = 0.95;
const rattan = ramp("#d8a860", 0.45), rattanL = ramp("#ecc884", 0.38), wrap = ramp("#a87438"), flour = ramp("#fbf6ea", 0.26), flourD = ramp("#e6d4ac", 0.3), floor = ramp("#c89858"), cloth = ramp("#e8dcc0", 0.35);
function build(t) {
  const RX = 24, RY = 18.5;
  const oval = (k, n = 28) => Array.from({ length: n }, (_, i) => [Math.cos(i / n * TAU) * RX * k, Math.sin(i / n * TAU) * RY * k]);
  zpr(0, 4, oval(0.93), floor, (x, y, z, nx, ny, nz) => {
    if (nz < 0.5) return rattan;
    const r = Math.hypot(x / RX, y / RY), a = Math.atan2(y / RY, x / RX);
    const s = ((r * 6.6 - a / TAU) % 1 + 1) % 1;
    if (r < 0.13) return flour;
    return s < 0.42 ? flour : s < 0.58 ? flourD : floor;
  });
  [[0.9, 2.4, 0], [0.96, 6.4, 1], [1.02, 10.4, 0], [1.07, 14.4, 1]].forEach(([k, z, j]) => {
    const coil = (x, y) => {
      const a = Math.atan2(y / RY, x / RX);
      return (((a * 22 / TAU * 2 + j * 0.5 + 40) % 1) < 0.2) ? wrap : j ? rattanL : rattan;
    };
    edge(() => grp(() => {
      for (const p of oval(k, 68)) ball([p[0], p[1], z], 2.35, rattan, coil);
    }));
  });
  for (let i = 0; i < 26; i++) {
    const a = i * 2.39, p = [Math.cos(a) * RX * 1.07, Math.sin(a) * RY * 1.07, 17];
    if (i % 2 === 0) dot(p, "#fff8e8");
    if (i % 5 === 0) dot(p, "#fff8e8", 1, 0);
  }
  for (const [x, y, r] of [[-7, -4, 2.4], [6, 5, 1.8], [9, -5, 1.4], [-4, 7, 1.3]]) ell(x, y, 4, r * 1.5, r * 1.3, r, flour);
  for (let i = 0; i < 15; i++) {
    const u = ((t + i * 13) % 48) / 48;
    if (u > 0.72) continue;
    const a = i * 2.39 + 0.5, r = 0.45 + (i % 4) * 0.2;
    const p = [Math.cos(a) * RX * r + Math.sin(u * TAU + i) * 2, Math.sin(a) * RY * r - Math.sin(u * TAU + i) * 2, 9 + u * 30];
    puff(p, "#ffffff", "#c4a878", i % 3 === 0 && u < 0.45);
  }
  tw(t, 14, [-RX, 4, 20], "#ffe66d");
  tw(t, 36, [14, -12, 20], "#ffffff");
}

  return function(frame = 0) {
    return draw(frame);
  };
})();
return linen_banneton_basket_iso;
}
]);
