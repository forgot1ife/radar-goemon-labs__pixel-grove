window.pixelBatch("8031-iso",[
function(){
const food_korokke_cabbage_iso = (() => {
  // 揚げたて俵型コロッケと千切りキャベツ　12fps・48コマ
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

OX = 38.5; OY = 52; K = 0.89;
const plate = ramp("#eef1fa", 0.3), rim = ramp("#8fa2d8", 0.4), crust = ramp("#e09030"), crumbL = ramp("#f8bc50"), crumbD = ramp("#b86420"), sauce = ramp("#a82a1c"), cab = ramp("#a8d860"), cabL = ramp("#d8f098", 0.35), cabD = ramp("#62a83c"), lemon = ramp("#ffdf48"), tom = ramp("#e8402c");
function build(t) {
  cyl(0, 0, 0, 2, 19, 22, plate);
  cup(0, 0, 2, 4.5, 24, 26, 2.2, 2.5, plate, (x, y, z, nx, ny, nz, inside) => {
    const d = Math.hypot(x, y);
    return (!inside && d > 24) || (inside && Math.abs(d - 20) < 0.8) ? rim : plate;
  });
  let n = 0;
  const rnd = () => ((Math.sin(++n * 91.7) * 43758.5453) % 1 + 1) % 1;
  ell(-7, -8, 5, 10, 10, 9, cabD);
  for (let i = 0; i < 44; i++) {
    const a = rnd() * TAU, d = Math.sqrt(rnd()) * 11, x = -7 + Math.cos(a) * d, y = -8 + Math.sin(a) * d, z = 4 + (11 - d) * 1.05 + rnd() * 2;
    const b = rnd() * TAU;
    chain([[x, y, z], [x + Math.cos(b) * 3, y + Math.sin(b) * 3, z + 2], [x + Math.cos(b + 1) * 6, y + Math.sin(b + 1) * 6, z + 0.5]], 1.2, 0.8, [cab, cabL, cabD][i % 3]);
  }
  const crumb = base => (x, y, z) => {
    const h = ((Math.round(x * 0.9) * 13 + Math.round(y * 0.9) * 29 + Math.round(z) * 17) % 11 + 11) % 11;
    return h < 2 ? crumbL : h === 4 ? crumbD : base;
  };
  for (const [cx, cy, cz] of [[9, -5, 9], [-1, 9, 9.5]]) {
    const ang = 0.35, ca = Math.cos(ang), sa = Math.sin(ang);
    rot(Rz(ang), [cx, cy, cz]);
    edge(() => ell(cx, cy, cz, 11.5, 7.2, 6.6, crust, crumb(crust)));
    end();
    const pts = [];
    for (let i = -3; i <= 3; i++) {
      const u = i * 2.6, v = (i % 2 ? 2.2 : -2.2), z = cz + 6.9 * Math.sqrt(Math.max(0.1, 1 - (u / 11.5) ** 2 - (v / 7.2) ** 2));
      pts.push([cx + u * ca - v * sa, cy + u * sa + v * ca, z]);
    }
    chain(pts, 1.25, 1.25, sauce);
  }
  edge(() => ell(17, 10, 6, 4.5, 4.5, 4.5, tom));
  chain([[17, 10, 10], [18, 9, 12]], 1.2, 0.8, cabD);
  edge(() => ypr(-18.5, -16, [[10, 4], [22, 4], [20, 11], [16, 13], [12, 11]], lemon));
  dot([15, 12, 9], "#ffc8b0");
  steam([8, -7, 19], 17, t, 0);
  steam([0, 8, 20], 16, t, 2);
  steam([-8, -8, 22], 14, t, 4);
  tw(t, 16, [2, 11, 15], "#ffe66d");
}

  return function(frame = 0) {
    return draw(frame);
  };
})();
return food_korokke_cabbage_iso;
},
function(){
const olfactory_bulb_scent_iso = (() => {
  // 香りを捉える黄金の鼻腔嗅球　12fps・48コマ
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

OX = 40; OY = 42; K = 0.92;
const gold = ramp("#f2b32c"), goldOn = ramp("#ffdf62", 0.35), fiber = ramp("#d8901c"), bone = ramp("#f6e8c4", 0.35), pore = ramp("#b08a5a"), muc = ramp("#f0869c"), mucD = ramp("#c4506e"), cil = ramp("#e86888"), scent = ramp("#4ce0d0", 0.35), mint = ramp("#a8f8e8", 0.3);
function build(t) {
  const phase = Math.floor(t / 12);
  for (let i = 0; i < 6; i++) for (const y of [-4, 5]) {
    const x = -17 + i * 6.8 + (y > 0 ? 2.5 : 0), sw = wave(t, 2, i * 1.1 + y) * 2;
    chain([[x, y, 1], [x + sw * 0.5, y, -4], [x + sw, y + 1, -9 - (i % 2) * 2]], 1.5, 0.9, cil);
  }
  box(-20, 20, -10, 10, 0, 7, muc, (x, y, z, nx, ny, nz) => {
    if (nz > 0.5) return muc;
    const u = ny > 0.5 ? x : y;
    const c = ((u % 5.5) + 5.5) % 5.5;
    return Math.hypot(c - 2.7, z - 3.5) < 1.4 ? mucD : muc;
  });
  box(-21, 21, -11, 11, 7, 11, bone, (x, y, z) => ((((x % 6) + 6) % 6 < 2.4 && z > 8.2 && z < 10) ? pore : bone));
  for (let i = 0; i < 4; i++) {
    const x = -15 + i * 10, on = phase === i;
    for (const d of [-2.5, 2.5]) rod([x + d, 0, 10], [x + d * 0.4, 0, 16], 0.9, 0.9, fiber);
    edge(() => ell(x, 0, 19.5 + (on ? 0.8 : 0), 5.4, 6.5, 6 + (on ? 0.5 : 0), on ? goldOn : gold, (a, b, c) => {
      const h = ((Math.round(a) * 7 + Math.round(b) * 5 + Math.round(c) * 3) % 9 + 9) % 9;
      return h === 0 ? fiber : on ? goldOn : gold;
    }));
    if (on) spark([x, 2, 27], [1, 2, 3, 3, 2, 1][(t % 12) >> 1], "#fff3a0");
  }
  chain([[-15, -4, 24], [-8, -5, 28], [2, -5, 29], [12, -4, 27], [20, -3, 24], [24, -3, 24]], 2.2, 1.6, fiber);
  for (const x of [-15, -5, 5, 15]) chain([[x, -3, 23], [x + 2, -5, 28]], 1.3, 1.3, fiber);
  for (let i = 0; i < 6; i++) {
    const u = ((t + i * 8) % 48) / 48, x = -16 + i * 6.4 + Math.sin(u * TAU + i) * 2, z = -20 + u * 13;
    const p = [x + 4, 9 + Math.cos(i) * 2, z];
    edge(() => ball(p, i % 2 ? 1.7 : 2.3, i % 2 ? mint : scent));
    dot(p, "#ffffff", -1, -1);
  }
}

  return function(frame = 0) {
    return draw(frame);
  };
})();
return olfactory_bulb_scent_iso;
},
function(){
const orthodontic_palatal_expander_iso = (() => {
  // 歯列を広げる金属の歯列拡大器　12fps・48コマ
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

OX = 40; OY = 45; K = 0.85;
const steel = ramp("#aab8cc", 0.55), steelL = ramp("#e2eaf6", 0.35), dark = ramp("#667090", 0.5), gold = ramp("#e4b848"), pad = ramp("#8c9cc0", 0.5), hole = ramp("#3c4260");
function build(t) {
  const u = t % 24, turn = Math.floor(t / 24) * 6 + Math.min(1, u / 6) * 6;
  const k = t < 24 ? Math.min(1, t / 8) : Math.max(0, 1 - (t - 24) / 16);
  const sp = k * 2.4, ang = (turn / 12) * TAU / 2;
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    const px = sx * (14 + sp), py = sy * 15;
    edge(() => chain([[sx * (6 + sp), sy * 6, 8], [sx * (11.5 + sp), sy * 7, 9], [sx * (13 + sp), sy * 11, 5], [px, py, 4]], 1.8, 1.8, steelL));
    edge(() => grp(() => {
      cup(px, py, 0, 6, 6.2, 6.2, 2.4, 2, pad, (x, y, z, nx, ny, nz, inside) => (inside && nz > 0.9 ? hole : inside ? dark : nz > 0.9 ? steelL : steel));
      cyl(px, py, 2, 4.5, 2.2, 2.2, steelL);
    }));
  }
  for (const y of [-6, 6]) rod([-8, y, 8], [8, y, 8], 1.4, 1.4, steel);
  for (const s of [-1, 1]) {
    const x0 = s * (4 + sp), x1 = s * (8.5 + sp);
    edge(() => box(Math.min(x0, x1), Math.max(x0, x1), -10, 10, 4, 13, steel, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.abs(Math.abs(y) - 7) < 1.4 ? hole : steel)));
  }
  rod([-5 - sp, 0, 9], [5 + sp, 0, 9], 2.2, 2.2, dark);
  edge(() => rod([-3, 0, 9], [3, 0, 9], 7.5, 7.5, gold, (x, y, z) => {
    const a = Math.atan2(y, x) + ang, r = Math.hypot(x, y);
    if (r > 5.6 && Math.abs(((a / (TAU / 10)) % 1 + 1) % 1 - 0.5) < 0.17) return ramp("#8a6420");
    if (r < 1.8) return hole;
    return gold;
  }));
  const s1 = [3.5, Math.cos(ang) * 3.5, 9 + Math.sin(ang) * 3.5], s2 = [3.5, -Math.cos(ang) * 3.5, 9 - Math.sin(ang) * 3.5];
  line(s1, s2, "#7a5014", 8);
  if (u >= 6 && u < 14) spark([0, 0, 19], [1, 2, 3, 2][(u - 6) >> 1], "#ffe66d");
  tw(t, 16, [15 + sp, -15, 8], "#9ad0ff");
  tw(t, 36, [-15 - sp, 15, 8], "#9ad0ff");
}

  return function(frame = 0) {
    return draw(frame);
  };
})();
return orthodontic_palatal_expander_iso;
},
function(){
const horseshoe_pit_stake_iso = (() => {
  // 鉄杭へ弧を描く蹄鉄投げ遊び　12fps・48コマ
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

OX = 41; OY = 55; K = 0.83;
const wood = ramp("#b0743c"), woodD = ramp("#7c4c28"), sand = ramp("#ecca88", 0.4), sandD = ramp("#c89c5c"), red = ramp("#e23b34"), redD = ramp("#98202a"), iron = ramp("#bcc7da", 0.55), dust = ramp("#f4dcae", 0.3);
function build(frame) {
  const t = (frame + 13) % 48;
  box(-18, 18, -18, 18, -2, 1, woodD);
  box(-16, 16, -16, 16, 1, 2.5, sand, (x, y) => (((Math.round(x) * 7 + Math.round(y) * 13 + 900) % 9 === 0 || Math.hypot(x - 7, y - 8) < 2.5) ? sandD : sand));
  for (const s of [-1, 1]) {
    edge(() => box(-19, 19, s * 17.5 - 1.8, s * 17.5 + 1.8, 0, 6, wood, (x, y, z, nx, ny, nz) => ((nz < 0.5 && Math.abs(z - 3) < 0.4) ? woodD : wood)));
    edge(() => box(s * 17.5 - 1.8, s * 17.5 + 1.8, -16, 16, 0, 6, wood, (x, y, z, nx, ny, nz) => ((nz < 0.5 && Math.abs(z - 3) < 0.4) ? woodD : wood)));
  }
  const hitK = t >= 24 && t < 32 ? (32 - t) / 8 : 0, q = Math.sin(t * 2.6) * hitK * 1.3;
  edge(() => grp(() => {
    cyl(q * 0.5, -q * 0.5, 2, 36, 2.8, 2.8, red, (x, y, z) => (z > 29 && z < 32 ? ramp("#f6f0e4", 0.3) : red));
    ell(q * 0.5, -q * 0.5, 36, 2.8, 2.8, 2, red);
  }));
  let cx, cy, cz, spin, tilt;
  if (t < 24) {
    const u = t / 24;
    cx = -15 + 15 * u; cy = 11 - 11 * u; cz = 16 + Math.sin(u * Math.PI * 0.75) * 27 - u * 8;
    spin = u * TAU * 2; tilt = -0.45 * (1 - u);
  } else {
    const u = Math.min(1, (t - 24) / 9);
    cx = 0; cy = 0; cz = 8 + 16.7 * (1 - u * u) + Math.abs(Math.sin((t - 33) * 0.7)) * (t > 33 && t < 38 ? 2 : 0);
    spin = 0; tilt = 0;
    if (t > 40) {
      const v = (t - 40) / 8;
      cx = -15 * v; cy = 11 * v; cz = 8 + Math.sin(v * Math.PI * 0.75) * 12 + v * 8; tilt = -0.45 * v;
    }
  }
  rot(mul(Rz(spin - 0.8), Rx(tilt)), [cx, cy, cz]);
  const pts = [];
  for (let i = 0; i <= 14; i++) {
    const a = -0.35 + i / 14 * (Math.PI + 0.7);
    pts.push([cx + Math.cos(a) * 8.5, cy - Math.sin(a) * 9.5 + 2, cz]);
  }
  edge(() => {
    chain(pts, 2.4, 2.4, iron);
    for (const p of [pts[0], pts[14]]) ball([p[0], p[1] + 1.2, p[2] + 0.6], 2.8, iron);
  });
  for (const i of [3, 7, 11]) dot([pts[i][0], pts[i][1], pts[i][2] + 2.4], "#3c4260");
  end();
  if (t < 24 && t % 8 < 4) dot([cx - 9, cy + 6, cz + 3], "#ffffff");
  if (t >= 32 && t < 42) {
    const u = (t - 32) / 10;
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * TAU + 0.4, r = 6 + u * 9;
      edge(() => ball([Math.cos(a) * r, Math.sin(a) * r, 3.5 + Math.sin(u * Math.PI) * 4], Math.max(0.8, 2.6 * (1 - u)), dust));
    }
  }
  if (t >= 30 && t < 38) for (const [dx, dy] of [[-5, 0], [5, -2], [2, -6]]) spark([0, 0, 12], t < 34 ? 2 : 1, "#ffb02a", dx * (1 + (t - 30) * 0.15), dy);
}

  return function(frame = 0) {
    return draw(frame);
  };
})();
return horseshoe_pit_stake_iso;
},
function(){
const electric_rice_cake_grill_iso = (() => {
  // 網の上で切り餅が膨らむ電気餅焼き　12fps・48コマ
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

OX = 40; OY = 57; K = 0.89;
const body = ramp("#e8483a"), trim = ramp("#a52a30"), steel = ramp("#c4cede", 0.5), dark = ramp("#4a3440"), coil = ramp("#ff7c2a", 0.3), coilHot = ramp("#ffb83a", 0.2), mochi = ramp("#fbf7ee", 0.28), toast = ramp("#e8a552"), burn = ramp("#b4682c"), black = ramp("#3c3550", 0.4), cream = ramp("#ffe6b8");
function build(t) {
  for (const x of [-19, 15]) for (const y of [-12, 9]) box(x, x + 4, y, y + 4, -3, 0, black);
  box(-21, 21, -14, 14, 0, 11, body, (x, y, z, nx, ny, nz) => {
    if (nz > 0.5) return Math.abs(x) < 18 && Math.abs(y) < 11 ? dark : body;
    if (z > 9 || z < 1.6) return trim;
    if (ny > 0.5 && x > -16 && x < -4 && z > 4 && z < 7.5) return cream;
    return body;
  });
  for (let i = -2; i <= 2; i++) rod([-17, i * 4.4, 11.6], [17, i * 4.4, 11.6], 0.9, 0.9, (t + i * 5 + 48) % 12 < 6 ? coilHot : coil);
  for (const x of [-18, 18]) box(x - 1, x + 1, -13, 13, 11, 14, steel);
  for (const y of [-12, 12]) box(-19, 19, y - 1, y + 1, 11, 14, steel);
  for (let i = -4; i <= 4; i++) rod([i * 4, -11, 13.6], [i * 4, 11, 13.6], 0.55, 0.55, steel);
  [[-9, 1, 0], [9, -1, 24]].forEach(([cx, cy, off]) => {
    const u = (t + off) % 48;
    const puffK = u < 30 ? Math.sin(Math.min(1, u / 22) * Math.PI / 2) : Math.max(0, 1 - (u - 30) / 7);
    const skin = (x, y, z) => {
      const d = Math.hypot(x - cx - 1.5, y - cy - 1);
      const h = ((Math.round(x) * 5 + Math.round(y) * 9) % 7 + 7) % 7;
      if (z > 18 && d < 3.2) return h < 2 ? burn : toast;
      if (z > 18 && Math.hypot(x - cx + 4, y - cy + 4) < 1.8) return toast;
      return mochi;
    };
    edge(() => grp(() => {
      box(cx - 6.5, cx + 6.5, cy - 7, cy + 7, 14, 19.5, mochi, skin);
      if (puffK > 0.05) {
        ell(cx + 0.5, cy + 1, 19, 5.5 * puffK + 1, 5.5 * puffK + 1, 9 * puffK, mochi, skin);
        ell(cx + 1, cy + 1.5, 19 + 7 * puffK, 3.6 * puffK, 3.6 * puffK, 3.6 * puffK, mochi, skin);
      }
    }));
    if (puffK > 0.75) dot([cx - 1, cy + 3, 19 + 9 * puffK], "#ffffff");
  });
  edge(() => rod([10, 14, 5.5], [10, 17, 5.5], 3.8, 3.2, black));
  const a = Math.floor(t / 24) * 0.9 - 0.4;
  line([10, 17.4, 5.5], [10 + Math.sin(a) * 3, 17.4, 5.5 + Math.cos(a) * 3], "#ffffff", 5);
  edge(() => ball([0, 14.5, 5.5], 1.4, t % 16 < 10 ? ramp("#ffe44a", 0.2) : ramp("#8a6a20")));
  steam([-12, -8, 31], 17, t, 0);
  steam([2, -4, 31], 20, t, 2);
  steam([9, -10, 30], 15, t, 4);
}

  return function(frame = 0) {
    return draw(frame);
  };
})();
return electric_rice_cake_grill_iso;
},
function(){
const japanese_mizuhiki_bundle_iso = (() => {
  // 紅白金銀が揃う祝儀の水引紐束　12fps・48コマ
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

OX = 40; OY = 46; K = 0.82;
const red = ramp("#de2f34"), white = ramp("#f4f2ee", 0.34), gold = ramp("#e8b028"), silver = ramp("#b4c0d6", 0.45), paper = ramp("#fbf6ea", 0.24), pink = ramp("#e8566a");
function build(t) {
  const cols = [[red, "#ffb4a8"], [white, "#ffffff"], [gold, "#fff6b0"], [silver, "#ffffff"]];
  const shine = 34 - (t % 48) * 1.45;
  cols.forEach(([c, hl], i) => {
    for (let j = 0; j < 2; j++) {
      const x = -10.5 + i * 6 + j * 2.6;
      const pts = [[x * 1.45, 25, 2 + j], [x * 1.05, 17, 3], [x * 0.55, 6, 5], [x * 0.55, -6, 5], [x * 1.05, -17, 3], [x * 1.45, -25, 2 + j]];
      edge(() => chain(pts, 1.25, 1.25, c));
      for (const [y0, dir] of [[shine, 1], [shine - 26, -1]]) {
        if (Math.abs(y0) < 7 || Math.abs(y0) > 23) continue;
        const u = Math.abs(y0), k = u < 20 ? 0.55 + (u - 6) / 14 * 0.55 : 1.1 + (u - 20) / 11 * 0.45;
        const z = u < 20 ? 5 - (u - 6) / 14 * 2 : 3;
        line([x * k, y0, z + 1.6], [x * k, y0 - 3, z + 1.6], hl, 5);
      }
    }
  });
  const sway = wave(t, 2) * 0.8;
  for (const [s, c, r] of [[-1, red, 10], [1, gold, 10], [-1, white, 6.5], [1, silver, 6.5]]) {
    const pts = [];
    for (let i = 0; i <= 18; i++) {
      const a = i / 18 * TAU;
      const u = (1 - Math.cos(a)) * r * 0.95, v = Math.sin(a) * r * 0.55;
      pts.push([s * (u * 0.72 + v * 0.4) + sway, -s * (u * 0.72 - v * 0.4) * 0.6 - sway, 9 + u * (r > 8 ? 0.95 : 1.55)]);
    }
    edge(() => chain(pts, 1.35, 1.35, c));
  }
  edge(() => box(-9.5, 9.5, -6, 6, 1, 11, paper, (x, y, z, nx, ny, nz) => {
    if (Math.abs(y) < 1.3) return red;
    if (Math.abs(y - 2.8) < 0.8 || Math.abs(y + 2.8) < 0.8) return gold;
    return paper;
  }));
  edge(() => ell(0, 0, 12.5, 4, 4, 3.2, pink));
  for (const s of [-1, 1]) edge(() => chain([[s * 2, 0, 12], [s * 8, s * 1.5, 14], [s * 10, s * 2, 11.5]], 2, 1.4, red));
  tw(t, 6, [-4, 2, 15], "#ffe66d");
  tw(t, 22, [9, -17, 8], "#ffe66d");
  tw(t, 38, [-12, 20, 6], "#bfe4ff");
}

  return function(frame = 0) {
    return draw(frame);
  };
})();
return japanese_mizuhiki_bundle_iso;
},
function(){
const stained_glass_room_divider_iso = (() => {
  // 色ガラスが嵌まる三連の装飾衝立　12fps・48コマ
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

OX = 40; OY = 63;
const wood = ramp("#8a4a28"), woodD = ramp("#5c2e1c"), brass = ramp("#eab844"), lead = ramp("#33243c", 0.3);
const glass = ["#e2413c", "#2f7ce0", "#f6c62e", "#2fae6c"].map(c => [ramp(c, 0.4), ramp(c, 0.05), flat("#fff6cc")]);
function build(t) {
  const sweep = (t % 48) * 2.6 - 34;
  const ang = 0.42, ca = Math.cos(ang), sa = Math.sin(ang), W = 16.5;
  const hinges = [[-23, 8]];
  [-ang, ang, -ang].forEach(a => {
    const p = hinges[hinges.length - 1];
    hinges.push([p[0] + W * Math.cos(a), p[1] + W * Math.sin(a)]);
  });
  const cx = (hinges[0][0] + hinges[3][0]) / 2, cy = (hinges[0][1] + hinges[3][1]) / 2;
  for (let i = 0; i < 3; i++) {
    const a = i === 1 ? ang : -ang;
    const hx0 = hinges[i][0] - cx, hy0 = hinges[i][1] - cy;
    rot(Rz(a), [0, 0, 0], [hx0, hy0, 0]);
    const pat = (x, y, z, nx, ny, nz) => {
      if (x < 1.7 || x > W - 1.7 || z > 43 || (z > 18.5 && z < 21.5) || z < 6.5) return wood;
      if (z > 21.5) {
        const u = x - W / 2, v = z - 32.2;
        const d = Math.abs(u) + Math.abs(v) * 0.62;
        if (Math.abs(d - 5.6) < 0.55 || Math.abs(d - 2.5) < 0.5 || (d > 5.6 && (Math.abs(u) < 0.55 || Math.abs(v) < 0.55))) return lead;
        const k = d < 2.5 ? 2 : d < 5.6 ? i % 2 : ((u > 0 ? 1 : 0) + (v > 0 ? 2 : 0) + i) % 4;
        const s = x + i * 15 - 23 + (z - 32) * 0.55 - sweep;
        return glass[k][s > -1.2 && s < 1.2 ? 2 : (s > 3 && s < 6) || d < 2.5 ? 1 : 0];
      }
      const u = Math.abs(x - W / 2), v = Math.abs(z - 12.8);
      if (u > W / 2 - 3.6 || v > 4.4) return woodD;
      return u + v * 0.9 < 3 ? wood : woodD;
    };
    edge(() => grp(() => {
      box(0.3, W - 0.3, -1.3, 1.3, 4, 45, wood, pat);
      for (const x of [1.8, W - 1.8]) box(x - 1.5, x + 1.5, -1.3, 1.3, 0, 4, woodD);
      box(0.3, W - 0.3, -1.6, 1.6, 45, 47, woodD);
      ell(W / 2, 0, 47, 3.2, 1.4, 2.4, wood);
    }));
    end();
  }
  for (const h of hinges.slice(1, 3)) for (const z of [13, 36]) edge(() => box(h[0] - cx - 1.2, h[0] - cx + 1.2, h[1] - cy - 1.2, h[1] - cy + 1.8, z, z + 5, brass));
  tw(t, 10, [-14, 6, 40], "#ffffff");
  tw(t, 30, [12, -4, 30], "#ffe66d");
}

  return function(frame = 0) {
    return draw(frame);
  };
})();
return stained_glass_room_divider_iso;
},
function(){
const timecode_smart_slate_iso = (() => {
  // 赤い電子光が走る電子カチンコ機　12fps・48コマ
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

OX = 39; OY = 57;
const black = ramp("#343048", 0.45), panel = ramp("#181424", 0.2), rim = ramp("#5c5678"), white = ramp("#f4f5fb", 0.3), stripeK = ramp("#2a2438", 0.4), steel = ramp("#b8c2d4", 0.5), ledOff = ramp("#6a1822", 0.3), led = flat("#ff3b3b"), ledHot = flat("#ffb0a0"), green = flat("#4cf08a");
function build(t) {
  const closeAt = t < 20 ? 0 : t < 25 ? (t - 20) / 5 : t < 36 ? 1 : t < 46 ? 1 - (t - 36) / 10 : 0;
  const open = 0.46 * (1 - closeAt * closeAt);
  const flash = t >= 25 && t < 36 && (t - 25) % 4 < 2;
  const stripes = (x, z) => ((((x + z * 1.2 + 100) % 8.4) < 4.2) ? white : stripeK);
  box(-21, 21, -4, 2, 0, 27, black, (x, y, z, nx, ny, nz) => {
    if (ny < 0.5) return black;
    if (Math.abs(x) > 19 || z < 2 || z > 25) return rim;
    if (z > 19.5) return (Math.abs(z - 22.2) < 0.7 && ((x + 40) % 13 > 3)) ? white : panel;
    if (z > 6 && z < 17) {
      const col = Math.floor((x + 17) / 3.4), row = Math.floor((z - 7) / 3);
      const u = (x + 17) % 3.4, v = (z - 7) % 3;
      if (col >= 0 && col < 10 && row >= 0 && row < 3 && u > 0.7 && v > 0.8) {
        if (flash) return ledHot;
        const seed = (col * 7 + row * 3 + Math.floor(t / 4) * (col > 5 ? 5 : col > 2 ? 2 : 0)) % 5;
        return col === 2 || col === 5 ? (row === 1 ? ledOff : led) : seed < 3 ? led : ledOff;
      }
      return panel;
    }
    if (z < 5 && z > 2.6 && Math.abs(x - 14) < 1.6) return green;
    return panel;
  });
  box(-21, 21, -4, 2.4, 27.3, 32, stripeK, (x, y, z) => stripes(x, z));
  rot(Ry(-open), [-21, 0, 32.4]);
  edge(() => box(-21, 21, -4, 2.6, 32.6, 38, stripeK, (x, y, z) => stripes(x, -z)));
  end();
  edge(() => rod([-19.5, -1, 32.4], [-19.5, 3.6, 32.4], 3.2, 3.2, steel));
  dot([-19.5, 3.8, 32.4], "#3c4260");
  if (t >= 25 && t < 31) {
    const u = t - 25;
    for (const [dx, dy] of [[2, -5], [6, 0], [3, 5]]) spark([21, 2, 34], u < 3 ? 2 : 1, "#ffe66d", dx + u, dy);
  }
  if (flash) for (const x of [-14, 0, 14]) spark([x, 3, 4], 1, "#ff5a4a");
}

  return function(frame = 0) {
    return draw(frame);
  };
})();
return timecode_smart_slate_iso;
},
function(){
const trailhead_boot_brush_post_iso = (() => {
  // 登山口の靴泥を落とす木柱ブラシ台　12fps・48コマ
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

OX = 41; OY = 52; K = 0.91;
const plank = ramp("#a2723e"), plankD = ramp("#6e4626"), log = ramp("#c88a46"), bark = ramp("#8a5630"), ring = ramp("#eec886", 0.4), brush = ramp("#3a3448", 0.45), bri = ramp("#4a4258", 0.5), briL = ramp("#8a8098"), steel = ramp("#aab4c6"), sign = ramp("#f6cc36"), dirt = ramp("#b98a58"), grass = ramp("#72ac3c"), stone = ramp("#9aa0b0");
function build(t) {
  box(-20, 18, -18, 20, -4, 0, dirt, (x, y, z, nx, ny, nz) => (nz > 0.5 && ((Math.round(x) * 7 + Math.round(y) * 5 + 900) % 13 === 0) ? plankD : dirt));
  box(-13, 14, -9, 17, 0, 3, plank, (x, y, z, nx, ny, nz) => (nz > 0.5 && ((x + 40) % 6.8) < 0.8 ? plankD : plank));
  edge(() => grp(() => {
    cyl(0, -10, 0, 38, 6.2, 5.8, log, (x, y, z, nx, ny, nz) => {
      if (nz > 0.9) { const d = Math.hypot(x, y + 10); return Math.abs(d - 3.4) < 0.6 || d < 1 ? bark : ring; }
      const a = Math.atan2(y + 10, x);
      if (z > 24 && z < 33 && Math.abs(a - 1.15) < 0.75) {
        const u = (a - 1.15) * 6, v = z - 28.5;
        return Math.abs(v - 2 + Math.abs(u) * 0.9) < 1 || Math.abs(v + 2 + Math.abs(u) * 0.9) < 1 ? bark : sign;
      }
      return (Math.floor(a * 6 + 20) % 3 === 0 && (z + a * 13 + 40) % 11 < 7) ? bark : log;
    });
  }));
  const shake = t % 12 < 6 ? 0.4 : -0.4;
  const tuft = (x, y, z, dx, dz) => {
    for (const k of [-0.7, 0.7]) chain([[x, y + k, z], [x + dx, y + k + shake * 0.4, z + dz]], 0.85, 0.65, ((Math.round(y) + Math.round(x)) & 1) ? briL : bri);
  };
  for (const s of [-1, 1]) {
    edge(() => box(s * 11 - 2.2, s * 11 + 2.2, -4, 15, 3, 14, plank, (x, y, z) => (z > 12 ? plankD : plank)));
    edge(() => box(s * 8 - 1.4, s * 8 + 1.4, -3, 14, 5, 13, brush));
    for (let y = -2; y <= 13; y += 2.6) for (const z of [6.5, 9.5, 12]) tuft(s * 7, y, z, -s * 3.4, 0);
    for (const y of [-2, 13]) edge(() => ball([s * 11, y, 14.5], 1.3, steel));
  }
  edge(() => box(-6, 6, -3, 14, 3, 5.5, brush));
  for (let y = -2; y <= 13; y += 2.5) for (let x = -4.5; x <= 4.6; x += 3) tuft(x, y, 5.5, 0, 3.5);
  for (const [x, y, r] of [[-17, 12, 3.2], [15, -13, 2.6], [13, 18, 1.8]]) edge(() => ell(x, y, 0.5, r, r, r * 0.7, stone));
  for (const [x, y] of [[-16, -8], [-13, 17], [15, 9]]) for (const d of [-1, 0, 1]) chain([[x, y, 0], [x + d * 2, y - d * 2, 4 + (d === 0 ? 2 : 0) + wave(t, 2, x)]], 1, 0.6, grass);
  for (let i = 0; i < 7; i++) {
    const u = ((t + i * 7) % 24) / 24;
    if (u > 0.65) continue;
    const k = u / 0.65, a = i * 2.3, x0 = Math.sin(a) * 5, y0 = 6 + Math.cos(a) * 5;
    const p = [x0 + Math.sin(a) * k * 12, y0 + 4 * k + Math.cos(a) * k * 6, 11 + Math.sin(k * Math.PI) * 13 - k * 4];
    puff(p, "#e8c48c", "#7c5434", k < 0.6 && i % 2 === 0);
  }
}

  return function(frame = 0) {
    return draw(frame);
  };
})();
return trailhead_boot_brush_post_iso;
},
function(){
const helmholtz_resonator_brass_iso = (() => {
  // 特定の音に共鳴する真鍮の共鳴球　12fps・48コマ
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

OX = 40; OY = 56; K = 0.91;
const brass = ramp("#e8ab2e"), brassL = ramp("#ffd45a", 0.4), brassD = ramp("#a86c1c"), hole = ramp("#4a2614", 0.3), wood = ramp("#8c4e2a"), woodD = ramp("#5e301e"), felt = ramp("#a52c38");
function build(t) {
  box(-14, 14, -14, 14, 0, 4, wood, (x, y, z, nx, ny, nz) => (nz > 0.5 && (Math.abs(x) > 12 || Math.abs(y) > 12) ? woodD : wood));
  cyl(0, 0, 4, 9, 7, 4.5, woodD);
  cyl(0, 0, 9, 12, 5, 9, felt);
  const Z = 26, pulse = Math.max(0, wave(t, 4)) * 0.5;
  edge(() => ell(0, 0, Z, 16 + pulse, 16 + pulse, 16 + pulse, brass, (x, y, z, nx, ny, nz) => {
    if (Math.abs(z - Z + 1) < 0.8) return brassD;
    if (Math.abs(z - Z - 0.6) < 0.8) return brassL;
    if (Math.hypot(nx - 0.05, ny - 0.5, nz - 0.86) < 0.16) return flat("#fff6c8");
    return brass;
  }));
  const mouth = (p, q, r, lip) => {
    edge(() => rod(p, q, r, r, brass));
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d);
    const at = k => [q[0] + d[0] / l * k, q[1] + d[1] / l * k, q[2] + d[2] / l * k];
    edge(() => rod(q, at(2.4), lip, lip, brassL, (x, y) => (Math.hypot(x, y) < r - 1.2 ? hole : brassL)));
  };
  mouth([0, 12, Z], [0, 20, Z], 6, 7.8);
  mouth([12, -3, Z + 5], [19, -4.8, Z + 8], 2.6, 3.8);
  const ringArc = (c, axis, r, color) => {
    for (let i = 0; i < 40; i++) {
      const a = i / 40 * TAU;
      if (Math.sin(a) < -0.55) continue;
      const p = axis === 1 ? [c[0] + Math.cos(a) * r, c[1], c[2] + Math.sin(a) * r] : [c[0], c[1] + Math.cos(a) * r, c[2] + Math.sin(a) * r];
      dot(p, color);
      dot(p, color, 1, 0);
    }
  };
  for (let i = 0; i < 2; i++) {
    const u = ((t + i * 12) % 24) / 24;
    ringArc([0, 29 - u * 6, Z], 1, 9 - u * 5, u < 0.5 ? "#62b4ea" : "#2f7cc4");
  }
  for (let i = 0; i < 2; i++) {
    const u = ((t + i * 12 + 6) % 24) / 24;
    ringArc([21 + u * 3, -5.2 - u * 0.8, Z + 9 + u * 2], 0, 3 + u * 5, u < 0.5 ? "#ff9a3c" : "#e8602c");
  }
  tw(t, 6, [-6, 6, Z + 14], "#ffe66d");
  tw(t, 30, [7, 8, Z - 8], "#ffe66d");
}

  return function(frame = 0) {
    return draw(frame);
  };
})();
return helmholtz_resonator_brass_iso;
}
]);
