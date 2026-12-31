window.pixelBatch("8671-iso",[
function(){
const ui_mask_clipping_frame_iso = (() => {
  // 星形の枠で中の写真を切り抜くマスクUI　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)方向の交点を求め、上面・左面・右面を塗り分ける。
  const size = 80, N = 48, len = size * size, OX = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), edge = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), ink = new Uint8Array(len);
  const cache = [];
  let OY = 48;

  function hex(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 65280) | (n >> 16)) >>> 0; }
  // 基準色から暗→明の5段階を作る。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const n = parseInt(h.slice(1), 16), b = [n >> 16, (n >> 8) & 255, n & 255], d = dk === undefined ? 0.5 : dk;
    const mix = (to, k) => {
      const c = b.map((v, i) => Math.round(v + (to[i] - v) * k));
      return (0xff000000 | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0;
    };
    const D = [52, 18, 58], L = [255, 248, 224];
    return [mix(D, d), mix(D, d * 0.48), mix(D, 0), mix(L, 0.24), mix(L, 0.55)];
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  let prims, post, curM = null, curT = null, nid = 0, gid = 0, strong = 0, bias = 0;

  const Rx = a => [1, 0, 0, 0, Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a)];
  const Ry = a => [Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a)];
  const Rz = a => [Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0, 0, 0, 1];
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  function world(x, y, z) {
    const m = curM, t = curT;
    if (!m) return [x, y, z];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2] + bias];
  }
  function add(k, c, r, data, mat, pat) {
    prims.push({ k, c, r, q: data, mat, pat, M: curM, t: curT, id: gid || ++nid, s: strong, b: bias, bc: world(c[0], c[1], c[2]) });
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function seen(x, y, d) { return x >= 0 && y >= 0 && x < size && y < size && (!col[y * size + x] || dep[y * size + x] <= d); }
  // 多角形柱。axis 0:z方向(点はxy) 1:y方向(点はxz) 2:x方向(点はyz)
  function prism(axis, u0, u1, pts, mat, pat) {
    const P = [], n = pts.length, to3 = (a, b, u) => axis === 0 ? [a, b, u] : axis === 1 ? [a, u, b] : [u, a, b];
    let area = 0, ca = 0, cb = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; ca += p[0] / n; cb += p[1] / n; }
    const sg = area > 0 ? 1 : -1;
    let rad = 0;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const a = sg * (q[1] - p[1]) / l, b = -sg * (q[0] - p[0]) / l;
      P.push(...to3(a, b, 0), a * p[0] + b * p[1]);
      rad = Math.max(rad, Math.hypot(p[0] - ca, p[1] - cb, (u1 - u0) / 2));
    }
    P.push(...to3(0, 0, 1), u1, ...to3(0, 0, -1), -u0);
    add(0, to3(ca, cb, (u0 + u1) / 2), rad, P, mat, pat);
  }

  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    ink(fn) { strong++; fn(); strong--; },
    lift(b, fn) { const o = bias; bias = b; fn(); bias = o; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, [cx, cy, cz], Math.hypot(a, b, c), [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], mat, pat);
    },
    zpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat);
    },
    // 器。厚みwの壁と、高さzfの中身を持つ
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], mat, pat);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, [cx, cy, cz], Math.max(rx, ry, rz), [rx, ry, rz], mat, pat); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 点列に沿って球を並べる（枝・腕・しっぽ・めん）
    chain(pts, r0, r1, mat, pat) {
      const seg = [];
      let tot = 0;
      for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.8, Math.min(r0, r1) * 0.6)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) d -= seg[i++];
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n) : mat, pat);
        }
      });
    },
    scr,
    // 立体の表面に貼る小さなドット絵（目・口など）
    stamp(p, rows, pal, tol, dx, dy) {
      const s = scr(p[0], p[1], p[2]), lim = s[2] + (tol === undefined ? 4 : tol);
      post.push(() => {
        const w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
          const c = pal[rows[j][i]], x = s[0] + (dx || 0) - (w >> 1) + i, y = s[1] + (dy || 0) - (h >> 1) + j;
          if (c && col[y * size + x] && seen(x, y, lim)) put(x, y, c);
        }
      });
    },
    line(p, q, c, tol) {
      const a = scr(p[0], p[1], p[2]), b = scr(q[0], q[1], q[2]), t = tol === undefined ? 3 : tol;
      post.push(() => {
        const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (seen(x, y, a[2] + (b[2] - a[2]) * k / n + t)) put(x, y, c);
        }
      });
    },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    px(x, y, c) { post.push(() => put(Math.round(x), Math.round(y), c)); },
    // 何も無い場所だけに置く（光のにじみなど）
    under(x, y, c) { post.push(() => { x = Math.round(x); y = Math.round(y); if (!buf[y * size + x]) put(x, y, c); }); },
    spark(x, y, r, c) {
      post.push(() => {
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const v = k === r ? c : WHITE;
          put(x - k, y, v); put(x + k, y, v); put(x, y - k, v); put(x, y + k, v);
        }
      });
    },
    // 8コマだけ光る十字のきらめき
    tw(t, at, p, c) {
      const d = (t - at + N) % N;
      if (d < 8) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], [0, 1, 2, 3, 3, 2, 1, 0][d], c || hex("#ffe66d")); }
    },
    // 立ちのぼる湯気（淡い縁取りつき）
    steam(p, h, t, seed, c, rim) {
      const s = scr(p[0], p[1], p[2]), a = c || hex("#ffffff"), b = rim || hex("#a99fc0");
      for (let k = 0; k < h; k++) {
        if ((k - (t >> 1) + seed * 5 + 48) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.45 - t * Math.PI / 12 + seed * 2) * 2), y = s[1] - k;
        S.under(x - 1, y, b); S.under(x + 1, y, b); S.px(x, y, a);
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, inner = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M, q = p.q;
    inner = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      for (let i = 0; i < q.length; i += 4) {
        const den = q[i] * dx + q[i + 1] * dy + q[i + 2] * dz, num = q[i + 3] - q[i] * ox - q[i + 1] * oy - q[i + 2] * oz;
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; bi = i; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = q[bi]; hny = q[bi + 1]; hnz = q[bi + 2];
    } else if (p.k === 2) {
      const c = p.c, x = (ox - c[0]) / q[0], y = (oy - c[1]) / q[1], z = (oz - c[2]) / q[2], ex = dx / q[0], ey = dy / q[1], ez = dz / q[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / q[0], ny = (y + s * ey) / q[1], nz = (z + s * ez) / q[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A, za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            inner = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) s = sf;
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null; nid = 0; gid = 0; strong = 0; bias = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); ink.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const xa = Math.max(2, Math.floor(bx - p.r * 1.42 - 1)), xb = Math.min(size - 3, Math.ceil(bx + p.r * 1.42 + 1));
      const ya = Math.max(2, Math.floor(by - p.r * 1.23 - 1)), yb = Math.min(size - 3, Math.ceil(by + p.r * 1.23 + 1));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, d = X0 + Y0 + 3 * hs + p.b;
          if (d <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz, p.mat, hnx, hny, hnz, inner) : p.mat;
          if (!r) continue;
          const l = (-0.256 * nx + 0.513 * ny + 0.82 * nz) / (Math.hypot(nx, ny, nz) || 1);
          dep[i] = d; oid[i] = p.id; ink[i] = p.s;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0];
          edge[i] = r[0];
        }
      }
    }
    // 部品の境目は濃い色、外周は共通の輪郭色
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = col[i];
        if (c) {
          for (const k of near) {
            const j = i + k;
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (ink[j] ? 0.6 : 6)) { c = edge[i]; break; }
          }
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) c = OUT;
        buf[i] = c;
      }
    }
    for (const f of post) f();
    return buf.slice();
  }

  OY = 57;
  const card = flat("#eef1fb"), check = flat("#d4daee"), side = ramp("#b4bcd8", 0.4), dash = hex("#5a6cc0"), handle = ramp("#4a8cf0", 0.45);
  const gold = ramp("#ffc42c", 0.45), goldL = flat("#ffe880"), goldD = ramp("#c4820c", 0.45);
  const skyA = flat("#2c86e8"), skyB = flat("#56aef4"), skyC = flat("#9cd8fc"), cloud = flat("#ffffff"), sun = flat("#ffe040");
  const rock = flat("#4a5a9c"), rockL = flat("#7486c4"), snow = flat("#f4f8ff"), hill = flat("#48a84c"), hillD = flat("#2e7c44");
  // 星形の内外と縁までの距離
  const starPts = (cx, cz, R) => Array.from({ length: 10 }, (_, i) => {
    const q = i * Math.PI / 5 + Math.PI / 2, r = i % 2 ? R * 0.52 : R;
    return [cx + Math.cos(q) * r, cz + Math.sin(q) * r];
  });
  function measure(p, x, z) {
    let inside = false, d = 99;
    for (let i = 0; i < 10; i++) {
      const a = p[i], b = p[(i + 1) % 10];
      if ((a[1] > z) !== (b[1] > z) && x < a[0] + (z - a[1]) * (b[0] - a[0]) / (b[1] - a[1])) inside = !inside;
      const vx = b[0] - a[0], vz = b[1] - a[1], k = Math.max(0, Math.min(1, ((x - a[0]) * vx + (z - a[1]) * vz) / (vx * vx + vz * vz)));
      d = Math.min(d, Math.hypot(x - a[0] - vx * k, z - a[1] - vz * k));
    }
    return inside ? d : -d;
  }
  function build(t, S) {
    const a = t * Math.PI / 24;
    const grow = 1 + Math.max(0, Math.sin(a * 2)) * 0.09;
    // 立てた画像枠（市松は透明部分）
    S.ink(() => S.box(0, -2, 23, 23, 2, 23, side, (x, y, z, m, nx, ny) => {
      if (ny < 0.5) return m;
      return ((Math.floor((x + 46) / 6) + Math.floor((z + 48) / 6)) % 2) ? check : card;
    }));
    // 点線の選択枠
    const march = t / 4;
    const dashLine = (p, q) => {
      for (let i = 0; i < 40; i++) {
        if (((i - march + 80) % 4) >= 2) continue;
        const k0 = i / 40, k1 = (i + 0.7) / 40;
        S.line([p[0] + (q[0] - p[0]) * k0, 0.5, p[2] + (q[2] - p[2]) * k0], [p[0] + (q[0] - p[0]) * k1, 0.5, p[2] + (q[2] - p[2]) * k1], dash, 4);
      }
    };
    const c = [[-20, 0, 3], [20, 0, 3], [20, 0, 43], [-20, 0, 43]];
    for (let i = 0; i < 4; i++) dashLine(c[i], c[(i + 1) % 4]);
    S.ink(() => c.forEach(p => S.box(p[0], 0.8, p[2], 2.2, 1.2, 2.2, handle, (x, y, z, m, nx, ny) => (ny > 0.5 && Math.abs(x - p[0]) < 1 && Math.abs(z - p[2]) < 1 ? cloud : m))));
    // 影と星形の窓
    const R = 19 * grow, P = starPts(0, 21.5, R);
    S.ypr(0, 0.7, [[-20, 3], [20, 3], [20, 43], [-20, 43]], side, (x, y, z) => (measure(P, x + 2.5, z + 2) > -0.5 && measure(P, x, z) <= 0 ? flat("#aab2d4") : null));
    const picture = (x, z) => {
      const drift = ((t * 0.5) % 24) - 12;
      if (z < 14 + Math.sin(x * 0.3 + 2) * 2) return z < 11 ? hillD : hill;
      const m1 = 27 - Math.abs(x + 4) * 1.15, m2 = 23 - Math.abs(x - 7) * 1.0;
      if (z < m1) return z > m1 - 4 && z > 22.5 ? snow : (x < -4 ? rockL : rock);
      if (z < m2) return z > m2 - 3 && z > 19.5 ? snow : (x < 7 ? rockL : rock);
      if (Math.hypot(x - 2, z - 33) < 3.4) return sun;
      for (const cl of [[-6 + drift, 28], [9 - drift * 0.5, 30]]) if (Math.hypot((x - cl[0]) * 0.6, z - cl[1]) < 2.2 || Math.hypot(x - cl[0] - 2, z - cl[1] - 1.4) < 2) return cloud;
      return z > 29 ? skyA : z > 22 ? skyB : skyC;
    };
    const rim = (x, z, d) => (d < 0.8 ? goldD : d < 2.2 ? (((x + z - t * 2 + 240) % 48) < 6 ? goldL : gold) : null);
    S.lift(2, () => S.ink(() => S.ypr(0.6, 3.6, [[-21, 1], [21, 1], [21, 45], [-21, 45]], gold, (x, y, z, m, nx, ny) => {
      const d = measure(P, x, z);
      if (d < 0) return null;
      if (ny < 0.5) return goldD;
      return rim(x, z, d) || picture(x, z);
    })));
    // 縁のきらめき
    S.tw(t, 2, [0, 4, 21.5 + R]);
    S.tw(t, 14, [-R * 0.93, 4, 21.5 + R * 0.3]);
    S.tw(t, 26, [R * 0.93, 4, 21.5 + R * 0.3]);
    S.tw(t, 38, [R * 0.58, 4, 21.5 - R * 0.8]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    px.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_mask_clipping_frame_iso;
},
function(){
const ani_red_lipped_batfish_iso = (() => {
  // 真っ赤な唇と胸びれ脚で歩くアカグツの仲間魚　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)方向の交点を求め、上面・左面・右面を塗り分ける。
  const size = 80, N = 48, len = size * size, OX = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), edge = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), ink = new Uint8Array(len);
  const cache = [];
  let OY = 48;

  function hex(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 65280) | (n >> 16)) >>> 0; }
  // 基準色から暗→明の5段階を作る。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const n = parseInt(h.slice(1), 16), b = [n >> 16, (n >> 8) & 255, n & 255], d = dk === undefined ? 0.5 : dk;
    const mix = (to, k) => {
      const c = b.map((v, i) => Math.round(v + (to[i] - v) * k));
      return (0xff000000 | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0;
    };
    const D = [52, 18, 58], L = [255, 248, 224];
    return [mix(D, d), mix(D, d * 0.48), mix(D, 0), mix(L, 0.24), mix(L, 0.55)];
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  let prims, post, curM = null, curT = null, nid = 0, gid = 0, strong = 0, bias = 0;

  const Rx = a => [1, 0, 0, 0, Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a)];
  const Ry = a => [Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a)];
  const Rz = a => [Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0, 0, 0, 1];
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  function world(x, y, z) {
    const m = curM, t = curT;
    if (!m) return [x, y, z];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2] + bias];
  }
  function add(k, c, r, data, mat, pat) {
    prims.push({ k, c, r, q: data, mat, pat, M: curM, t: curT, id: gid || ++nid, s: strong, b: bias, bc: world(c[0], c[1], c[2]) });
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function seen(x, y, d) { return x >= 0 && y >= 0 && x < size && y < size && (!col[y * size + x] || dep[y * size + x] <= d); }
  // 多角形柱。axis 0:z方向(点はxy) 1:y方向(点はxz) 2:x方向(点はyz)
  function prism(axis, u0, u1, pts, mat, pat) {
    const P = [], n = pts.length, to3 = (a, b, u) => axis === 0 ? [a, b, u] : axis === 1 ? [a, u, b] : [u, a, b];
    let area = 0, ca = 0, cb = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; ca += p[0] / n; cb += p[1] / n; }
    const sg = area > 0 ? 1 : -1;
    let rad = 0;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const a = sg * (q[1] - p[1]) / l, b = -sg * (q[0] - p[0]) / l;
      P.push(...to3(a, b, 0), a * p[0] + b * p[1]);
      rad = Math.max(rad, Math.hypot(p[0] - ca, p[1] - cb, (u1 - u0) / 2));
    }
    P.push(...to3(0, 0, 1), u1, ...to3(0, 0, -1), -u0);
    add(0, to3(ca, cb, (u0 + u1) / 2), rad, P, mat, pat);
  }

  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    ink(fn) { strong++; fn(); strong--; },
    lift(b, fn) { const o = bias; bias = b; fn(); bias = o; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, [cx, cy, cz], Math.hypot(a, b, c), [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], mat, pat);
    },
    zpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat);
    },
    // 器。厚みwの壁と、高さzfの中身を持つ
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], mat, pat);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, [cx, cy, cz], Math.max(rx, ry, rz), [rx, ry, rz], mat, pat); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 点列に沿って球を並べる（枝・腕・しっぽ・めん）
    chain(pts, r0, r1, mat, pat) {
      const seg = [];
      let tot = 0;
      for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.8, Math.min(r0, r1) * 0.6)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) d -= seg[i++];
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n) : mat, pat);
        }
      });
    },
    scr,
    // 立体の表面に貼る小さなドット絵（目・口など）
    stamp(p, rows, pal, tol, dx, dy) {
      const s = scr(p[0], p[1], p[2]), lim = s[2] + (tol === undefined ? 4 : tol);
      post.push(() => {
        const w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
          const c = pal[rows[j][i]], x = s[0] + (dx || 0) - (w >> 1) + i, y = s[1] + (dy || 0) - (h >> 1) + j;
          if (c && col[y * size + x] && seen(x, y, lim)) put(x, y, c);
        }
      });
    },
    line(p, q, c, tol) {
      const a = scr(p[0], p[1], p[2]), b = scr(q[0], q[1], q[2]), t = tol === undefined ? 3 : tol;
      post.push(() => {
        const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (seen(x, y, a[2] + (b[2] - a[2]) * k / n + t)) put(x, y, c);
        }
      });
    },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    px(x, y, c) { post.push(() => put(Math.round(x), Math.round(y), c)); },
    // 何も無い場所だけに置く（光のにじみなど）
    under(x, y, c) { post.push(() => { x = Math.round(x); y = Math.round(y); if (!buf[y * size + x]) put(x, y, c); }); },
    spark(x, y, r, c) {
      post.push(() => {
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const v = k === r ? c : WHITE;
          put(x - k, y, v); put(x + k, y, v); put(x, y - k, v); put(x, y + k, v);
        }
      });
    },
    // 8コマだけ光る十字のきらめき
    tw(t, at, p, c) {
      const d = (t - at + N) % N;
      if (d < 8) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], [0, 1, 2, 3, 3, 2, 1, 0][d], c || hex("#ffe66d")); }
    },
    // 立ちのぼる湯気（淡い縁取りつき）
    steam(p, h, t, seed, c, rim) {
      const s = scr(p[0], p[1], p[2]), a = c || hex("#ffffff"), b = rim || hex("#a99fc0");
      for (let k = 0; k < h; k++) {
        if ((k - (t >> 1) + seed * 5 + 48) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.45 - t * Math.PI / 12 + seed * 2) * 2), y = s[1] - k;
        S.under(x - 1, y, b); S.under(x + 1, y, b); S.px(x, y, a);
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, inner = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M, q = p.q;
    inner = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      for (let i = 0; i < q.length; i += 4) {
        const den = q[i] * dx + q[i + 1] * dy + q[i + 2] * dz, num = q[i + 3] - q[i] * ox - q[i + 1] * oy - q[i + 2] * oz;
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; bi = i; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = q[bi]; hny = q[bi + 1]; hnz = q[bi + 2];
    } else if (p.k === 2) {
      const c = p.c, x = (ox - c[0]) / q[0], y = (oy - c[1]) / q[1], z = (oz - c[2]) / q[2], ex = dx / q[0], ey = dy / q[1], ez = dz / q[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / q[0], ny = (y + s * ey) / q[1], nz = (z + s * ez) / q[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A, za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            inner = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) s = sf;
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null; nid = 0; gid = 0; strong = 0; bias = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); ink.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const xa = Math.max(2, Math.floor(bx - p.r * 1.42 - 1)), xb = Math.min(size - 3, Math.ceil(bx + p.r * 1.42 + 1));
      const ya = Math.max(2, Math.floor(by - p.r * 1.23 - 1)), yb = Math.min(size - 3, Math.ceil(by + p.r * 1.23 + 1));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, d = X0 + Y0 + 3 * hs + p.b;
          if (d <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz, p.mat, hnx, hny, hnz, inner) : p.mat;
          if (!r) continue;
          const l = (-0.256 * nx + 0.513 * ny + 0.82 * nz) / (Math.hypot(nx, ny, nz) || 1);
          dep[i] = d; oid[i] = p.id; ink[i] = p.s;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0];
          edge[i] = r[0];
        }
      }
    }
    // 部品の境目は濃い色、外周は共通の輪郭色
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = col[i];
        if (c) {
          for (const k of near) {
            const j = i + k;
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (ink[j] ? 0.6 : 6)) { c = edge[i]; break; }
          }
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) c = OUT;
        buf[i] = c;
      }
    }
    for (const f of post) f();
    return buf.slice();
  }

  OY = 49;
  const sand = ramp("#d0a460", 0.55), sandB = ramp("#a8824c"), belly = ramp("#f0dcaa", 0.4), spot = ramp("#8a6438"), finC = ramp("#b88c50", 0.55);
  const lip = ramp("#e8142c", 0.5), lipD = ramp("#a40c2c"), sea = ramp("#64a4b8", 0.45), seaD = ramp("#4c84a0"), shell = ramp("#f4b4a4", 0.4), weed = ramp("#4a9c68");
  const bubble = hex("#4cb4e8"), bubbleL = hex("#d8f4ff");
  function build(t, S) {
    const a = t * Math.PI / 24;
    const step = Math.sin(a * 4);
    const bob = Math.abs(Math.cos(a * 4)) * 1.2;
    const open = (Math.sin(a * 4 - 1) + 1) / 2;
    // 海底の砂地
    const ripple = (x, y, z, m, nx, ny, nz) => {
      if (nz < 0.5) return seaD;
      return Math.sin((x - y) * 0.55 + Math.sin((x + y) * 0.2) * 2) > 0.88 ? seaD : m;
    };
    S.cyl(0, 0, -5, 0, 18, 22, sea, ripple);
    S.ink(() => {
      S.ell(-15, 8, 0.6, 3.6, 3, 2.4, shell, (x, y, z, m) => ((Math.floor((x - y) * 0.9 + 40) % 3) === 0 ? belly : m));
      for (let i = 0; i < 3; i++) {
        const s = Math.sin(a * 2 + i) * 1.5;
        S.chain([[9 + i * 2.5, -18 + i * 2, 0], [10 + i * 2.5 + s, -18 + i * 2 - s, 7], [9 + i * 2.5 - s, -18 + i * 2 + s, 12 + i * 2]], 1.6, 0.9, weed);
      }
    });
    // 体は左手前を向く
    const R = Rz(1.02);
    const move = [0, 0, bob];
    S.rot(R, [0, 0, 0], move);
    const skin = (x, y, z, m) => {
      if (z < 9) return belly;
      const h = (Math.floor(x * 0.55 + 30) * 41 + Math.floor(y * 0.55 + 30) * 23 + Math.floor(z * 0.4) * 7) % 17;
      return h === 0 || h === 5 ? spot : h === 9 ? sandB : m;
    };
    // 尾
    const tw = Math.sin(a * 4 + 1) * 2.4;
    S.ink(() => {
      S.chain([[-8, 0, 10], [-15, tw * 0.5, 9], [-19, tw, 10]], 5.5, 2, sand, skin);
      S.zpr(9, 11, [[-18, tw], [-24, tw - 5], [-22.5, tw], [-24, tw + 5]], finC);
    });
    // 平たい体と尖った鼻先
    S.ink(() => S.grp(() => {
      S.ell(0, 0, 11, 12.5, 14, 7.5, sand, skin);
      S.ell(3, 0, 16, 9, 9.5, 8, sand, skin);
    }));
    S.ink(() => S.chain([[8, 0, 21], [11.5, 0, 24.5], [13.5, 0, 28]], 2.4, 0.9, sand));
    // 胸びれの脚（よちよち交互に）
    for (const s of [-1, 1]) {
      const k = step * s;
      const foot = [3 + k * 4, s * 18, 2 + Math.max(0, k) * 2.5 - bob];
      S.ink(() => {
        S.chain([[-1, s * 11, 9], [-2 + k, s * 17, 9], [foot[0], foot[1], foot[2]]], 3.2, 2.2, finC);
        S.grp(() => {
          for (const f of [[5.5, -2], [5.5, 2], [3, 4 * s]]) S.chain([foot, [foot[0] + f[0], foot[1] + f[1], foot[2] - 0.5]], 1.8, 1.2, finC);
        });
      });
      S.ink(() => S.chain([[-6, s * 8, 6], [-9 - k * 2, s * 11, 2 - bob]], 2.4, 1.6, finC));
    }
    // 真っ赤なぷっくり唇
    const gap = open * 2.2;
    S.ink(() => S.grp(() => {
      for (const s of [-1, 0, 1]) S.ell(12.4 - Math.abs(s) * 1.2, s * 4.4, 13 + gap * 0.5 - (s === 0 ? 0.3 : -0.3), 3.6, 3.8, 2.6 - (s === 0 ? 0.4 : 0), lip);
    }));
    S.ink(() => S.ell(11.6, 0, 8.4 - gap * 0.6, 4, 7, 2.8, lip));
    S.ell(10.4, 0, 10.6, 3, 4.8, 1.2 + gap * 0.5, lipD);
    S.stamp([14.6, 2.5, 13.4 + gap * 0.5], ["ww"], { w: hex("#ffb8c4") }, 8);
    // 飛び出た目
    S.ink(() => {
      for (const s of [-1, 1]) S.ball([8, s * 7, 20.5], 4.2, belly);
    });
    const blink = t >= 40 && t < 43;
    const E = { k: hex("#251728"), w: hex("#ffffff") };
    for (const s of [-1, 1]) S.stamp([12, s * 7.8, 21.2], blink ? ["....", "....", "kkkk", "...."] : [".kk.", "kwkk", "kkkk", ".kk."], E, 8);
    S.end();
    // 泡
    for (let i = 0; i < 4; i++) {
      const k = ((t + i * 12) % 48) / 48;
      const c = S.scr(-14 - i, 12 - i * 2, 14 + k * 26);
      const x = c[0] + Math.round(Math.sin(k * 10 + i) * 2), y = c[1], r = i % 2 ? 1 : 2;
      for (let q = 0; q < 12; q++) S.under(x + Math.round(Math.cos(q * Math.PI / 6) * r), y + Math.round(Math.sin(q * Math.PI / 6) * r), bubble);
      S.under(x - (r > 1 ? 1 : 0), y - (r > 1 ? 1 : 0), bubbleL);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    px.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_red_lipped_batfish_iso;
},
function(){
const food_italian_pesto_trofie_iso = (() => {
  // 鮮やかな緑のバジルソースが絡むねじりパスタ　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)方向の交点を求め、上面・左面・右面を塗り分ける。
  const size = 80, N = 48, len = size * size, OX = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), edge = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), ink = new Uint8Array(len);
  const cache = [];
  let OY = 48;

  function hex(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 65280) | (n >> 16)) >>> 0; }
  // 基準色から暗→明の5段階を作る。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const n = parseInt(h.slice(1), 16), b = [n >> 16, (n >> 8) & 255, n & 255], d = dk === undefined ? 0.5 : dk;
    const mix = (to, k) => {
      const c = b.map((v, i) => Math.round(v + (to[i] - v) * k));
      return (0xff000000 | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0;
    };
    const D = [52, 18, 58], L = [255, 248, 224];
    return [mix(D, d), mix(D, d * 0.48), mix(D, 0), mix(L, 0.24), mix(L, 0.55)];
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  let prims, post, curM = null, curT = null, nid = 0, gid = 0, strong = 0, bias = 0;

  const Rx = a => [1, 0, 0, 0, Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a)];
  const Ry = a => [Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a)];
  const Rz = a => [Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0, 0, 0, 1];
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  function world(x, y, z) {
    const m = curM, t = curT;
    if (!m) return [x, y, z];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2] + bias];
  }
  function add(k, c, r, data, mat, pat) {
    prims.push({ k, c, r, q: data, mat, pat, M: curM, t: curT, id: gid || ++nid, s: strong, b: bias, bc: world(c[0], c[1], c[2]) });
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function seen(x, y, d) { return x >= 0 && y >= 0 && x < size && y < size && (!col[y * size + x] || dep[y * size + x] <= d); }
  // 多角形柱。axis 0:z方向(点はxy) 1:y方向(点はxz) 2:x方向(点はyz)
  function prism(axis, u0, u1, pts, mat, pat) {
    const P = [], n = pts.length, to3 = (a, b, u) => axis === 0 ? [a, b, u] : axis === 1 ? [a, u, b] : [u, a, b];
    let area = 0, ca = 0, cb = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; ca += p[0] / n; cb += p[1] / n; }
    const sg = area > 0 ? 1 : -1;
    let rad = 0;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const a = sg * (q[1] - p[1]) / l, b = -sg * (q[0] - p[0]) / l;
      P.push(...to3(a, b, 0), a * p[0] + b * p[1]);
      rad = Math.max(rad, Math.hypot(p[0] - ca, p[1] - cb, (u1 - u0) / 2));
    }
    P.push(...to3(0, 0, 1), u1, ...to3(0, 0, -1), -u0);
    add(0, to3(ca, cb, (u0 + u1) / 2), rad, P, mat, pat);
  }

  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    ink(fn) { strong++; fn(); strong--; },
    lift(b, fn) { const o = bias; bias = b; fn(); bias = o; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, [cx, cy, cz], Math.hypot(a, b, c), [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], mat, pat);
    },
    zpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat);
    },
    // 器。厚みwの壁と、高さzfの中身を持つ
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], mat, pat);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, [cx, cy, cz], Math.max(rx, ry, rz), [rx, ry, rz], mat, pat); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 点列に沿って球を並べる（枝・腕・しっぽ・めん）
    chain(pts, r0, r1, mat, pat) {
      const seg = [];
      let tot = 0;
      for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.8, Math.min(r0, r1) * 0.6)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) d -= seg[i++];
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n) : mat, pat);
        }
      });
    },
    scr,
    // 立体の表面に貼る小さなドット絵（目・口など）
    stamp(p, rows, pal, tol, dx, dy) {
      const s = scr(p[0], p[1], p[2]), lim = s[2] + (tol === undefined ? 4 : tol);
      post.push(() => {
        const w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
          const c = pal[rows[j][i]], x = s[0] + (dx || 0) - (w >> 1) + i, y = s[1] + (dy || 0) - (h >> 1) + j;
          if (c && col[y * size + x] && seen(x, y, lim)) put(x, y, c);
        }
      });
    },
    line(p, q, c, tol) {
      const a = scr(p[0], p[1], p[2]), b = scr(q[0], q[1], q[2]), t = tol === undefined ? 3 : tol;
      post.push(() => {
        const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (seen(x, y, a[2] + (b[2] - a[2]) * k / n + t)) put(x, y, c);
        }
      });
    },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    px(x, y, c) { post.push(() => put(Math.round(x), Math.round(y), c)); },
    // 何も無い場所だけに置く（光のにじみなど）
    under(x, y, c) { post.push(() => { x = Math.round(x); y = Math.round(y); if (!buf[y * size + x]) put(x, y, c); }); },
    spark(x, y, r, c) {
      post.push(() => {
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const v = k === r ? c : WHITE;
          put(x - k, y, v); put(x + k, y, v); put(x, y - k, v); put(x, y + k, v);
        }
      });
    },
    // 8コマだけ光る十字のきらめき
    tw(t, at, p, c) {
      const d = (t - at + N) % N;
      if (d < 8) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], [0, 1, 2, 3, 3, 2, 1, 0][d], c || hex("#ffe66d")); }
    },
    // 立ちのぼる湯気（淡い縁取りつき）
    steam(p, h, t, seed, c, rim) {
      const s = scr(p[0], p[1], p[2]), a = c || hex("#ffffff"), b = rim || hex("#a99fc0");
      for (let k = 0; k < h; k++) {
        if ((k - (t >> 1) + seed * 5 + 48) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.45 - t * Math.PI / 12 + seed * 2) * 2), y = s[1] - k;
        S.under(x - 1, y, b); S.under(x + 1, y, b); S.px(x, y, a);
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, inner = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M, q = p.q;
    inner = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      for (let i = 0; i < q.length; i += 4) {
        const den = q[i] * dx + q[i + 1] * dy + q[i + 2] * dz, num = q[i + 3] - q[i] * ox - q[i + 1] * oy - q[i + 2] * oz;
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; bi = i; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = q[bi]; hny = q[bi + 1]; hnz = q[bi + 2];
    } else if (p.k === 2) {
      const c = p.c, x = (ox - c[0]) / q[0], y = (oy - c[1]) / q[1], z = (oz - c[2]) / q[2], ex = dx / q[0], ey = dy / q[1], ez = dz / q[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / q[0], ny = (y + s * ey) / q[1], nz = (z + s * ez) / q[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A, za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            inner = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) s = sf;
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null; nid = 0; gid = 0; strong = 0; bias = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); ink.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const xa = Math.max(2, Math.floor(bx - p.r * 1.42 - 1)), xb = Math.min(size - 3, Math.ceil(bx + p.r * 1.42 + 1));
      const ya = Math.max(2, Math.floor(by - p.r * 1.23 - 1)), yb = Math.min(size - 3, Math.ceil(by + p.r * 1.23 + 1));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, d = X0 + Y0 + 3 * hs + p.b;
          if (d <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz, p.mat, hnx, hny, hnz, inner) : p.mat;
          if (!r) continue;
          const l = (-0.256 * nx + 0.513 * ny + 0.82 * nz) / (Math.hypot(nx, ny, nz) || 1);
          dep[i] = d; oid[i] = p.id; ink[i] = p.s;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0];
          edge[i] = r[0];
        }
      }
    }
    // 部品の境目は濃い色、外周は共通の輪郭色
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = col[i];
        if (c) {
          for (const k of near) {
            const j = i + k;
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (ink[j] ? 0.6 : 6)) { c = edge[i]; break; }
          }
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) c = OUT;
        buf[i] = c;
      }
    }
    for (const f of post) f();
    return buf.slice();
  }

  OY = 50;
  const plate = ramp("#f2f0f6", 0.38), well = ramp("#fbfaff", 0.3), rim = ramp("#4c6cb8", 0.4);
  const pasta = [ramp("#a4c43c", 0.5), ramp("#c0d454", 0.45), ramp("#8cb02c", 0.5)], pasto = ramp("#4c8a20"), basil = ramp("#2f9038", 0.55), basilL = ramp("#8cd060");
  const nut = ramp("#f8e4ac", 0.35), cheese = ramp("#fff6d8", 0.2), tom = ramp("#e8402c");
  function build(t, S) {
    const a = t * Math.PI / 24;
    // 白い丸皿
    S.cyl(0, 0, -3, 0, 15, 19, plate);
    S.tube(0, 0, 0, 3.5, 21, 24, 5, 1.6, plate, (x, y, z, m, nx, ny, nz, inr) => {
      const d = Math.hypot(x, y);
      if (!inr && nz > 0.5 && d > 21.6 && d < 22.8) return rim;
      if (inr && nz > 0.5) return Math.hypot(x - 2, y - 2) > 15 && ((Math.floor(x * 1.3) * 5 + Math.floor(y * 1.3) * 3 + 99) % 29 === 0) ? pasto : well;
      return m;
    });
    // ソースをまとったトロフィエ（ねじれ麺）
    const noodle = (cx, cy, cz, dir, col, i) => {
      const dx = Math.cos(dir), dy = Math.sin(dir), pts = [];
      for (let k = -3; k <= 3; k++) {
        const u = k * 1.7, w = Math.sin(k * 1.5 + i) * 1.1;
        pts.push([cx + dx * u - dy * w, cy + dy * u + dx * w, cz + Math.cos(k * 1.5 + i) * 0.7]);
      }
      S.ink(() => S.grp(() => {
        for (let k = 0; k < pts.length - 1; k++) {
          const r = k === 0 || k === 5 ? 1.5 : 2.3, r2 = k === 4 || k === 5 ? 1.5 : 2.3;
          S.chain([pts[k], pts[k + 1]], r, r2, col, (x, y, z, m) => ((Math.floor(((x - cx) * dx + (y - cy) * dy) * 0.75 + (z - cz) * 0.9 + 40) % 3) === 0 ? pasto : m));
        }
      }));
    };
    const layout = [
      [-9, -5, 4, 0.4], [-2, -10, 4, 2.2], [7, -8, 4, 0.9], [11, 0, 4, 1.9], [8, 8, 4, 2.9], [0, 11, 4, 0.2], [-8, 7, 4, 1.3], [-11, 2, 4, 2.5],
      [-3, -2, 5.5, 1.1], [4, -2, 5.5, 2.7], [2, 5, 5.5, 0.6], [-5, 3, 5.5, 2.1],
      [-2, -5, 8.5, 0.2], [5, 2, 8.5, 1.6], [-3, 3, 8.5, 2.8], [0, -1, 11.5, 0.9]
    ];
    layout.forEach((p, i) => noodle(p[0], p[1], p[2], p[3], pasta[i % 3], i));
    // 松の実とチーズ
    S.lift(5, () => S.ink(() => {
      for (const p of [[-7, 8, 7], [8, 4, 8], [-1, 9, 7.5], [10, -6, 7], [-10, -3, 7], [3, 0, 13]]) S.ell(p[0], p[1], p[2], 1.9, 1.5, 1.3, nut);
      for (const p of [[-4, 6, 10], [6, -3, 11], [-7, -2, 9]]) S.box(p[0], p[1], p[2], 1.3, 1.6, 0.6, cheese);
    }));
    S.lift(6, () => S.ink(() => S.ball([9, 9, 6.5], 2.8, tom)));
    S.stamp([9, 9, 9.5], ["w"], { w: hex("#ffd0c4") }, 10);
    // てっぺんのバジル
    const sway = Math.sin(a * 2) * 0.5;
    const leafB = (cx, cy, cz, ang, len) => {
      const c = Math.cos(ang), s = Math.sin(ang);
      const at = (u, v) => [cx + c * u - s * v, cy + s * u + c * v];
      S.ink(() => S.zpr(cz, cz + 1.4, [at(0, 0), at(len * 0.3, -len * 0.36), at(len * 0.72, -len * 0.28), at(len, 0), at(len * 0.72, len * 0.28), at(len * 0.3, len * 0.36)], basil, (x, y, z, m) => {
        const v = -(x - cx) * s + (y - cy) * c;
        return Math.abs(v) < 0.55 ? basilL : v < 0 ? basil : ramp("#44a844", 0.5);
      }));
    };
    S.lift(8, () => {
      leafB(1, 0, 14 + sway, 2.5, 10);
      leafB(1, 0, 14.4 - sway, -0.7, 9);
      leafB(1, 0, 15.4, 0.9, 7);
    });
    // ソースのつやと湯気
    S.tw(t, 2, [-8, 8, 8]);
    S.tw(t, 18, [9, -3, 9]);
    S.tw(t, 34, [-2, 4, 13]);
    S.steam([-9, -2, 16], 17, t, 0);
    S.steam([-2, -9, 17], 22, t, 1);
    S.steam([6, -10, 15], 16, t, 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    px.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_italian_pesto_trofie_iso;
},
function(){
const med_urine_test_strip_iso = (() => {
  // 色見本が並ぶ健康診断の試験紙瓶　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)方向の交点を求め、上面・左面・右面を塗り分ける。
  const size = 80, N = 48, len = size * size, OX = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), edge = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), ink = new Uint8Array(len);
  const cache = [];
  let OY = 48;

  function hex(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 65280) | (n >> 16)) >>> 0; }
  // 基準色から暗→明の5段階を作る。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const n = parseInt(h.slice(1), 16), b = [n >> 16, (n >> 8) & 255, n & 255], d = dk === undefined ? 0.5 : dk;
    const mix = (to, k) => {
      const c = b.map((v, i) => Math.round(v + (to[i] - v) * k));
      return (0xff000000 | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0;
    };
    const D = [52, 18, 58], L = [255, 248, 224];
    return [mix(D, d), mix(D, d * 0.48), mix(D, 0), mix(L, 0.24), mix(L, 0.55)];
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  let prims, post, curM = null, curT = null, nid = 0, gid = 0, strong = 0, bias = 0;

  const Rx = a => [1, 0, 0, 0, Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a)];
  const Ry = a => [Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a)];
  const Rz = a => [Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0, 0, 0, 1];
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  function world(x, y, z) {
    const m = curM, t = curT;
    if (!m) return [x, y, z];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2] + bias];
  }
  function add(k, c, r, data, mat, pat) {
    prims.push({ k, c, r, q: data, mat, pat, M: curM, t: curT, id: gid || ++nid, s: strong, b: bias, bc: world(c[0], c[1], c[2]) });
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function seen(x, y, d) { return x >= 0 && y >= 0 && x < size && y < size && (!col[y * size + x] || dep[y * size + x] <= d); }
  // 多角形柱。axis 0:z方向(点はxy) 1:y方向(点はxz) 2:x方向(点はyz)
  function prism(axis, u0, u1, pts, mat, pat) {
    const P = [], n = pts.length, to3 = (a, b, u) => axis === 0 ? [a, b, u] : axis === 1 ? [a, u, b] : [u, a, b];
    let area = 0, ca = 0, cb = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; ca += p[0] / n; cb += p[1] / n; }
    const sg = area > 0 ? 1 : -1;
    let rad = 0;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const a = sg * (q[1] - p[1]) / l, b = -sg * (q[0] - p[0]) / l;
      P.push(...to3(a, b, 0), a * p[0] + b * p[1]);
      rad = Math.max(rad, Math.hypot(p[0] - ca, p[1] - cb, (u1 - u0) / 2));
    }
    P.push(...to3(0, 0, 1), u1, ...to3(0, 0, -1), -u0);
    add(0, to3(ca, cb, (u0 + u1) / 2), rad, P, mat, pat);
  }

  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    ink(fn) { strong++; fn(); strong--; },
    lift(b, fn) { const o = bias; bias = b; fn(); bias = o; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, [cx, cy, cz], Math.hypot(a, b, c), [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], mat, pat);
    },
    zpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat);
    },
    // 器。厚みwの壁と、高さzfの中身を持つ
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], mat, pat);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, [cx, cy, cz], Math.max(rx, ry, rz), [rx, ry, rz], mat, pat); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 点列に沿って球を並べる（枝・腕・しっぽ・めん）
    chain(pts, r0, r1, mat, pat) {
      const seg = [];
      let tot = 0;
      for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.8, Math.min(r0, r1) * 0.6)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) d -= seg[i++];
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n) : mat, pat);
        }
      });
    },
    scr,
    // 立体の表面に貼る小さなドット絵（目・口など）
    stamp(p, rows, pal, tol, dx, dy) {
      const s = scr(p[0], p[1], p[2]), lim = s[2] + (tol === undefined ? 4 : tol);
      post.push(() => {
        const w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
          const c = pal[rows[j][i]], x = s[0] + (dx || 0) - (w >> 1) + i, y = s[1] + (dy || 0) - (h >> 1) + j;
          if (c && col[y * size + x] && seen(x, y, lim)) put(x, y, c);
        }
      });
    },
    line(p, q, c, tol) {
      const a = scr(p[0], p[1], p[2]), b = scr(q[0], q[1], q[2]), t = tol === undefined ? 3 : tol;
      post.push(() => {
        const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (seen(x, y, a[2] + (b[2] - a[2]) * k / n + t)) put(x, y, c);
        }
      });
    },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    px(x, y, c) { post.push(() => put(Math.round(x), Math.round(y), c)); },
    // 何も無い場所だけに置く（光のにじみなど）
    under(x, y, c) { post.push(() => { x = Math.round(x); y = Math.round(y); if (!buf[y * size + x]) put(x, y, c); }); },
    spark(x, y, r, c) {
      post.push(() => {
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const v = k === r ? c : WHITE;
          put(x - k, y, v); put(x + k, y, v); put(x, y - k, v); put(x, y + k, v);
        }
      });
    },
    // 8コマだけ光る十字のきらめき
    tw(t, at, p, c) {
      const d = (t - at + N) % N;
      if (d < 8) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], [0, 1, 2, 3, 3, 2, 1, 0][d], c || hex("#ffe66d")); }
    },
    // 立ちのぼる湯気（淡い縁取りつき）
    steam(p, h, t, seed, c, rim) {
      const s = scr(p[0], p[1], p[2]), a = c || hex("#ffffff"), b = rim || hex("#a99fc0");
      for (let k = 0; k < h; k++) {
        if ((k - (t >> 1) + seed * 5 + 48) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.45 - t * Math.PI / 12 + seed * 2) * 2), y = s[1] - k;
        S.under(x - 1, y, b); S.under(x + 1, y, b); S.px(x, y, a);
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, inner = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M, q = p.q;
    inner = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      for (let i = 0; i < q.length; i += 4) {
        const den = q[i] * dx + q[i + 1] * dy + q[i + 2] * dz, num = q[i + 3] - q[i] * ox - q[i + 1] * oy - q[i + 2] * oz;
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; bi = i; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = q[bi]; hny = q[bi + 1]; hnz = q[bi + 2];
    } else if (p.k === 2) {
      const c = p.c, x = (ox - c[0]) / q[0], y = (oy - c[1]) / q[1], z = (oz - c[2]) / q[2], ex = dx / q[0], ey = dy / q[1], ez = dz / q[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / q[0], ny = (y + s * ey) / q[1], nz = (z + s * ez) / q[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A, za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            inner = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) s = sf;
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null; nid = 0; gid = 0; strong = 0; bias = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); ink.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const xa = Math.max(2, Math.floor(bx - p.r * 1.42 - 1)), xb = Math.min(size - 3, Math.ceil(bx + p.r * 1.42 + 1));
      const ya = Math.max(2, Math.floor(by - p.r * 1.23 - 1)), yb = Math.min(size - 3, Math.ceil(by + p.r * 1.23 + 1));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, d = X0 + Y0 + 3 * hs + p.b;
          if (d <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz, p.mat, hnx, hny, hnz, inner) : p.mat;
          if (!r) continue;
          const l = (-0.256 * nx + 0.513 * ny + 0.82 * nz) / (Math.hypot(nx, ny, nz) || 1);
          dep[i] = d; oid[i] = p.id; ink[i] = p.s;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0];
          edge[i] = r[0];
        }
      }
    }
    // 部品の境目は濃い色、外周は共通の輪郭色
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = col[i];
        if (c) {
          for (const k of near) {
            const j = i + k;
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (ink[j] ? 0.6 : 6)) { c = edge[i]; break; }
          }
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) c = OUT;
        buf[i] = c;
      }
    }
    for (const f of post) f();
    return buf.slice();
  }

  OY = 57;
  const bottle = ramp("#f4f4fa", 0.42), blue = ramp("#2c74d0", 0.45), label = ramp("#e4f0ff", 0.3), cap = ramp("#38a0e0", 0.45);
  const strip = ramp("#fbfaf4", 0.3), tray = ramp("#b8c4dc", 0.4), trayL = ramp("#dce4f4", 0.3), stick = ramp("#f0eee0", 0.3);
  const pads = ["#f4d428", "#58b848", "#38a0e8", "#f47c28"], pale = ["#f4ecc4", "#cce4c4", "#c4e0f4", "#f4dcc8"];
  const lit = pads.map(c => ramp(c, 0.45)), off = pale.map(c => ramp(c, 0.3));
  function build(t, S) {
    // 検査台
    S.box(0, 0, -2, 17, 17, 2, tray, (x, y, z, m, nx, ny, nz) => (nz > 0.5 ? (Math.abs(x) < 14.5 && Math.abs(y) < 14.5 ? trayL : m) : m));
    // 円筒ボトル（画面左奥）
    const bx = -6, by = 4;
    S.ink(() => {
      S.cyl(bx, by, 0, 31, 9.5, 9.5, bottle, (x, y, z, m) => {
        const u = (x - bx) - (y - by), v = x - bx + y - by;
        if (z > 7 && z < 25) {
          if (z > 21.5 || z < 10) return blue;
          // ラベルの色見本表
          if (v > 0 && Math.abs(u) < 8.5 && z > 11.5 && z < 20) {
            const col = Math.floor((u + 8.5) / 4.3), row = Math.floor((z - 11.5) / 2.9);
            if (((u + 8.5) % 4.3) < 3 && ((z - 11.5) % 2.9) < 1.9) return row === 1 ? off[col % 4] : lit[col % 4];
          }
          return label;
        }
        return Math.abs(u + 9) < 1.2 ? flat("#ffffff") : m;
      });
      S.cyl(bx, by, 31, 33, 8, 8, bottle);
    });
    S.ink(() => S.tube(bx, by, 33, 38, 8.6, 8.6, 1.6, 35, bottle, (x, y, z, m, nx, ny, nz, inr) => (inr ? tray : (z < 34 ? tray : m))));
    // 中の予備の試験紙
    S.lift(3, () => {
      for (const p of [[-3, -1, 9], [0, 2, 11], [2, -2, 8], [-1, 3, 7]]) {
        S.ink(() => S.chain([[bx + p[0], by + p[1], 35], [bx + p[0] * 1.3, by + p[1] * 1.3, 35 + p[2]]], 0.9, 0.9, stick));
      }
    });
    // 外したふた
    S.ink(() => S.cyl(6, 12, 0, 4.5, 6, 6, cap, (x, y, z, m, nx, ny, nz) => {
      if (nz > 0.5) return Math.hypot(x - 6, y - 12) < 4 ? trayL : m;
      return (Math.floor(Math.atan2(y - 12, x - 6) * 7 + 40) % 2) ? blue : m;
    }));
    // 立てた試験紙（下から順に色づく）
    const sx = 10, sy = -6, step = Math.floor(((t + 32) % 48) / 8); // 0..5
    const newest = Math.min(3, step);
    S.ink(() => {
      S.box(sx, sy, 2, 6, 3.5, 2, tray);
      S.ypr(sy - 0.8, sy + 0.8, [[sx - 4.2, 3], [sx + 4.2, 3], [sx + 4.2, 42], [sx + 2.6, 44], [sx - 2.6, 44], [sx - 4.2, 42]], strip);
    });
    S.ink(() => {
      for (let i = 0; i < 4; i++) {
        const z = 10 + i * 8.6, on = i <= step;
        S.box(sx, sy + 1.4, z, 3.4, 0.8, 3, on ? lit[i] : off[i]);
        if (on) S.stamp([sx - 2, sy + 2.2, z + 1.5], ["ww", "w."], { w: hex("#ffffff") }, 6);
      }
    });
    if (step < 5) {
      const z = 10 + newest * 8.6, age = step > 3 ? 9 : t % 8;
      if (age < 6) {
        const s = S.scr(sx, sy + 2.2, z);
        for (const d of [[-8, -1], [-7, -1], [8, 3], [9, 3], [-7, -5], [8, -1], [-8, 3], [7, -4]]) S.under(s[0] + d[0] + (d[0] < 0 ? -age * 0.3 : age * 0.3), s[1] + d[1], hex(pads[newest]));
      }
    }
    // 判定の矢印
    const p = S.scr(sx + 9, sy - 1, 10 + newest * 8.6 + Math.sin(t * Math.PI / 6));
    [[0, 0], [1, -1], [1, 0], [1, 1], [2, -2], [2, -1], [2, 0], [2, 1], [2, 2], [3, 0], [4, 0], [3, -1], [4, -1], [3, 1], [4, 1]].forEach(d => {
      S.px(p[0] + d[0], p[1] + d[1] + 1, hex("#251728"));
      S.px(p[0] + d[0], p[1] + d[1], hex("#38b860"));
    });
    S.tw(t, 34, [sx, sy + 2, 44]);
    S.tw(t, 20, [bx - 3, by + 9, 27]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    px.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return med_urine_test_strip_iso;
},
function(){
const body_frog_sticky_pad_iso = (() => {
  // 枝に吸い付くアマガエルの丸吸盤指　12fps・48コマ（2:1アイソメ立体）
  // 画面の1点ごとに視線(1,1,1)方向の交点を求め、上面・左面・右面を塗り分ける。
  const size = 80, N = 48, len = size * size, OX = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), edge = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), ink = new Uint8Array(len);
  const cache = [];
  let OY = 48;

  function hex(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 65280) | (n >> 16)) >>> 0; }
  // 基準色から暗→明の5段階を作る。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const n = parseInt(h.slice(1), 16), b = [n >> 16, (n >> 8) & 255, n & 255], d = dk === undefined ? 0.5 : dk;
    const mix = (to, k) => {
      const c = b.map((v, i) => Math.round(v + (to[i] - v) * k));
      return (0xff000000 | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0;
    };
    const D = [52, 18, 58], L = [255, 248, 224];
    return [mix(D, d), mix(D, d * 0.48), mix(D, 0), mix(L, 0.24), mix(L, 0.55)];
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  let prims, post, curM = null, curT = null, nid = 0, gid = 0, strong = 0, bias = 0;

  const Rx = a => [1, 0, 0, 0, Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a)];
  const Ry = a => [Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a)];
  const Rz = a => [Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0, 0, 0, 1];
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  function world(x, y, z) {
    const m = curM, t = curT;
    if (!m) return [x, y, z];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2] + bias];
  }
  function add(k, c, r, data, mat, pat) {
    prims.push({ k, c, r, q: data, mat, pat, M: curM, t: curT, id: gid || ++nid, s: strong, b: bias, bc: world(c[0], c[1], c[2]) });
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function seen(x, y, d) { return x >= 0 && y >= 0 && x < size && y < size && (!col[y * size + x] || dep[y * size + x] <= d); }
  // 多角形柱。axis 0:z方向(点はxy) 1:y方向(点はxz) 2:x方向(点はyz)
  function prism(axis, u0, u1, pts, mat, pat) {
    const P = [], n = pts.length, to3 = (a, b, u) => axis === 0 ? [a, b, u] : axis === 1 ? [a, u, b] : [u, a, b];
    let area = 0, ca = 0, cb = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; ca += p[0] / n; cb += p[1] / n; }
    const sg = area > 0 ? 1 : -1;
    let rad = 0;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const a = sg * (q[1] - p[1]) / l, b = -sg * (q[0] - p[0]) / l;
      P.push(...to3(a, b, 0), a * p[0] + b * p[1]);
      rad = Math.max(rad, Math.hypot(p[0] - ca, p[1] - cb, (u1 - u0) / 2));
    }
    P.push(...to3(0, 0, 1), u1, ...to3(0, 0, -1), -u0);
    add(0, to3(ca, cb, (u0 + u1) / 2), rad, P, mat, pat);
  }

  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    ink(fn) { strong++; fn(); strong--; },
    lift(b, fn) { const o = bias; bias = b; fn(); bias = o; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, [cx, cy, cz], Math.hypot(a, b, c), [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], mat, pat);
    },
    zpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat);
    },
    // 器。厚みwの壁と、高さzfの中身を持つ
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], mat, pat);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, [cx, cy, cz], Math.max(rx, ry, rz), [rx, ry, rz], mat, pat); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 点列に沿って球を並べる（枝・腕・しっぽ・めん）
    chain(pts, r0, r1, mat, pat) {
      const seg = [];
      let tot = 0;
      for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.8, Math.min(r0, r1) * 0.6)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) d -= seg[i++];
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n) : mat, pat);
        }
      });
    },
    scr,
    // 立体の表面に貼る小さなドット絵（目・口など）
    stamp(p, rows, pal, tol, dx, dy) {
      const s = scr(p[0], p[1], p[2]), lim = s[2] + (tol === undefined ? 4 : tol);
      post.push(() => {
        const w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
          const c = pal[rows[j][i]], x = s[0] + (dx || 0) - (w >> 1) + i, y = s[1] + (dy || 0) - (h >> 1) + j;
          if (c && col[y * size + x] && seen(x, y, lim)) put(x, y, c);
        }
      });
    },
    line(p, q, c, tol) {
      const a = scr(p[0], p[1], p[2]), b = scr(q[0], q[1], q[2]), t = tol === undefined ? 3 : tol;
      post.push(() => {
        const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (seen(x, y, a[2] + (b[2] - a[2]) * k / n + t)) put(x, y, c);
        }
      });
    },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    px(x, y, c) { post.push(() => put(Math.round(x), Math.round(y), c)); },
    // 何も無い場所だけに置く（光のにじみなど）
    under(x, y, c) { post.push(() => { x = Math.round(x); y = Math.round(y); if (!buf[y * size + x]) put(x, y, c); }); },
    spark(x, y, r, c) {
      post.push(() => {
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const v = k === r ? c : WHITE;
          put(x - k, y, v); put(x + k, y, v); put(x, y - k, v); put(x, y + k, v);
        }
      });
    },
    // 8コマだけ光る十字のきらめき
    tw(t, at, p, c) {
      const d = (t - at + N) % N;
      if (d < 8) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], [0, 1, 2, 3, 3, 2, 1, 0][d], c || hex("#ffe66d")); }
    },
    // 立ちのぼる湯気（淡い縁取りつき）
    steam(p, h, t, seed, c, rim) {
      const s = scr(p[0], p[1], p[2]), a = c || hex("#ffffff"), b = rim || hex("#a99fc0");
      for (let k = 0; k < h; k++) {
        if ((k - (t >> 1) + seed * 5 + 48) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.45 - t * Math.PI / 12 + seed * 2) * 2), y = s[1] - k;
        S.under(x - 1, y, b); S.under(x + 1, y, b); S.px(x, y, a);
      }
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, inner = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M, q = p.q;
    inner = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      for (let i = 0; i < q.length; i += 4) {
        const den = q[i] * dx + q[i + 1] * dy + q[i + 2] * dz, num = q[i + 3] - q[i] * ox - q[i + 1] * oy - q[i + 2] * oz;
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; bi = i; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = q[bi]; hny = q[bi + 1]; hnz = q[bi + 2];
    } else if (p.k === 2) {
      const c = p.c, x = (ox - c[0]) / q[0], y = (oy - c[1]) / q[1], z = (oz - c[2]) / q[2], ex = dx / q[0], ey = dy / q[1], ez = dz / q[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / q[0], ny = (y + s * ey) / q[1], nz = (z + s * ez) / q[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A, za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            inner = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) s = sf;
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null; nid = 0; gid = 0; strong = 0; bias = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); ink.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const xa = Math.max(2, Math.floor(bx - p.r * 1.42 - 1)), xb = Math.min(size - 3, Math.ceil(bx + p.r * 1.42 + 1));
      const ya = Math.max(2, Math.floor(by - p.r * 1.23 - 1)), yb = Math.min(size - 3, Math.ceil(by + p.r * 1.23 + 1));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, d = X0 + Y0 + 3 * hs + p.b;
          if (d <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz, p.mat, hnx, hny, hnz, inner) : p.mat;
          if (!r) continue;
          const l = (-0.256 * nx + 0.513 * ny + 0.82 * nz) / (Math.hypot(nx, ny, nz) || 1);
          dep[i] = d; oid[i] = p.id; ink[i] = p.s;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0];
          edge[i] = r[0];
        }
      }
    }
    // 部品の境目は濃い色、外周は共通の輪郭色
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = col[i];
        if (c) {
          for (const k of near) {
            const j = i + k;
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (ink[j] ? 0.6 : 6)) { c = edge[i]; break; }
          }
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) c = OUT;
        buf[i] = c;
      }
    }
    for (const f of post) f();
    return buf.slice();
  }

  OY = 50;
  const skin = ramp("#72d028", 0.55), skinD = ramp("#4ca024"), belly = ramp("#c8ec74", 0.35), pad = ramp("#ff9a20", 0.5), padL = ramp("#ffc04c", 0.35);
  const bark = ramp("#9a6438", 0.55), barkB = ramp("#764628"), ringC = ramp("#e4bc80", 0.35), leaf = ramp("#3c9c44", 0.5), leafL = ramp("#8cd058");
  const water = hex("#58c4f4"), waterL = hex("#e4f8ff"), waterD = hex("#2474b8");
  function build(t, S) {
    const a = t * Math.PI / 24;
    // 開く(1)と握る(0)をなめらかに繰り返す
    const open = Math.max(0, Math.min(1, 0.5 + Math.sin(a * 2) * 0.78));
    // 枝（画面を横切る）
    const barkPat = (x, y, z, m) => {
      const u = (x - y) * 0.7, v = (x + y) * 0.7;
      return Math.sin(v * 1.3 + Math.sin(u * 0.35) * 2) > 0.7 ? barkB : m;
    };
    S.ink(() => {
      S.chain([[-13.5, 13.5, -4], [-5, 5, -1], [5, -5, -2], [14, -14, 1]], 5.6, 4.6, bark, barkPat);
      S.chain([[8, -8, 0], [4, -14, 3], [3, -17, 8]], 2.8, 1.8, bark, barkPat);
    });
    S.ink(() => S.ell(-15.8, 15.8, -4, 2, 2, 4.4, ringC, (x, y, z, m) => (Math.abs(Math.hypot(x - y + 31.6, z + 4) - 2.4) < 0.7 ? barkB : m)));
    // 葉
    const at = (u, v) => [9 + u * 0.24 - v * 0.76, -13 + u * 0.76 + v * 0.24];
    S.ink(() => S.zpr(5, 6.5, [at(-13, 0), at(-7, -6), at(1, -5), at(6, 0), at(1, 5), at(-7, 6)], leaf, (x, y, z, m) => {
      const v = -(x - 9) * 0.95 + (y + 13) * 0.3;
      return Math.abs(v) < 0.6 ? leafL : m;
    }));
    // 腕と手のひら（右奥から伸びる）
    const palm = [1, 1, 15];
    S.ink(() => S.chain([[9, -15, 27], [8, -9, 24], palm], 4.2, 3, skin));
    for (const p of [[8.6, -12, 26], [6, -6, 22]]) S.stamp([p[0] + 2.5, p[1] + 2.5, p[2] + 2], [".d.", "ddd"], { d: skinD[2] }, 8);
    S.ink(() => S.ell(palm[0], palm[1], palm[2], 6.2, 6.2, 3.8, skin));
    // 四本の指（大きく開いて、先に丸い吸盤）
    const fingers = [{ ang: 3.6, len: 19 }, { ang: 2.55, len: 20 }, { ang: 1.45, len: 21 }, { ang: 0.2, len: 17 }];
    fingers.forEach((f, i) => {
      const spread = 1.95 + (f.ang - 1.95) * (0.55 + open * 0.45);
      const reach = f.len * (0.58 + open * 0.42);
      const c = Math.cos(spread), s = Math.sin(spread);
      const mid = [palm[0] + c * reach * 0.55, palm[1] + s * reach * 0.55, palm[2] + 1 + (1 - open) * 5];
      const tip = [palm[0] + c * reach, palm[1] + s * reach, 8 + open * 2];
      S.ink(() => S.chain([palm, mid, tip], 2.3, 1.5, skin));
      S.ink(() => S.ell(tip[0], tip[1], tip[2], 4.4, 4.4, 3.6, pad, (x, y, z, m) => (Math.hypot(x - tip[0] + 1.2, y - tip[1] - 0.2) < 2.1 && z > tip[2] + 1.6 ? padL : m)));
      S.stamp([tip[0] - 1, tip[1] + 1, tip[2] + 3.8], ["ww", "w."], { w: hex("#fff4d0") }, 8);
      if (open > 0.9) S.tw(t, 6 + i * 2, [tip[0], tip[1], tip[2] + 6]);
    });
    S.stamp([palm[0] + 1, palm[1] + 1, palm[2] + 4], ["ll..", "llll", ".ll."], { l: belly[3] }, 8);
    // 水滴
    const drip = (t % 24) / 24;
    const d = S.scr(-9, 13, -8 - drip * drip * 12);
    const big = drip < 0.3;
    const drop = (x, y) => {
      for (const q of [[0, -2, waterD], [-1, -1, waterD], [0, -1, water], [1, -1, waterD], [-2, 0, waterD], [-1, 0, waterL], [0, 0, water], [1, 0, water], [2, 0, waterD], [-1, 1, waterD], [0, 1, water], [1, 1, waterD], [0, 2, waterD]]) S.px(x + q[0], y + q[1], q[2]);
    };
    if (!big || drip > 0.1) drop(d[0], d[1]);
    S.stamp([-5, 5, 6.5], [".dd.", "dwbd", "dbbd", ".dd."], { d: waterD, w: waterL, b: water }, 8);
    S.stamp([9, -9, 5.8], [".dd.", "dwbd", ".dd."], { d: waterD, w: waterL, b: water }, 8);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    px.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_frog_sticky_pad_iso;
},
function(){
const play_amusement_caterpillar_iso = (() => {
  // 緑の幌が閉じる遊園地の青虫列車遊具　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 52, MIRROR = false, K = 1; // K：画面への拡大率

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の各辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
  }
  const S = {
    // world = M * local + t（pivotを中心に回す）
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に輪郭線を付ける
    pl(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    oval(cx, cy, z0, z1, rx, ry, mat, pat) {
      const pts = [];
      for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
      prism(0, z0, z1, pts, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・手足・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 表面に貼る小さなドット絵（目・口など）。手前の部品に隠れる
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#ffe66d")]); },
    glint(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + 48) % 48; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
        mist.push([x, s[1] - k]);
        if (k < h - 4) mist.push([x + 1, s[1] - k]);
      }
    },
    puff(x, y, r) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r) mist.push([x + i, y + j]); },
    scr
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = 1;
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) { // 器の内側
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const lx = MIRROR ? LY : LX, ly = MIRROR ? LX : LY;
    LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75; // これより手前が描かれた点は計算を省く
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * lx + ny * ly + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目に濃い線を入れる
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      }
    }
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (!buf[y * size + x]) put(x, y, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    if (MIRROR) {
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) px[y * size + x] = buf[y * size + size - 1 - x];
    } else px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const TAU = Math.PI * 2;
  function ccw(p) { let a = 0; for (let i = 0; i < p.length; i++) { const u = p[i], v = p[(i + 1) % p.length]; a += u[0] * v[1] - v[0] * u[1]; } return a < 0 ? p.slice().reverse() : p; }
  function disc(cx, cy, rx, ry, n) { const p = []; for (let i = 0; i < n; i++) p.push([cx + Math.cos(i * TAU / n) * rx, cy + Math.sin(i * TAU / n) * ry]); return p; }

OY = 49;
const green = ramp("#55bd45"), leaf = ramp("#b4e352"), dkg = ramp("#2f8a45"), rail = ramp("#e2643c"), wood = ramp("#c9925a"),
  yel = ramp("#ffc936"), pole = ramp("#e8e2f0", 0.35), red = ramp("#e8404c");
const eye = hx("#251728"), cheek = hx("#ff8a80"), mouth = hx("#14361f"), W = WHITE, tongue = hx("#ff6f8b");
const face = ["..ek.....ek..", "..ee.....ee..", "..ee.....ee..", "cc.........cc", "cc.m.....m.cc", "....mmmmm....", ".....ttt....."];
K = 0.904; OX = 40; OY = 57; // fit
function build(t, S) {
  const R = 18, railZ = a => 6 + 3.2 * Math.sin(3 * a + 2.2);
  const at = (a, r, z) => [Math.cos(a) * r, Math.sin(a) * r, z];
  for (const r of [R - 3, R + 3]) {
    const pts = [];
    for (let i = 0; i <= 48; i++) pts.push(at(i * TAU / 48, r, railZ(i * TAU / 48)));
    S.chain(pts, 1, 1, rail, null, 1);
  }
  for (let i = 0; i < 12; i++) {
    const a = i * TAU / 12 + 0.1, z = railZ(a);
    S.chain([at(a, R - 3, z - 0.8), at(a, R + 3, z - 0.8)], 0.9, 0.9, wood);
    S.cyl(Math.cos(a) * R, Math.sin(a) * R, 0, z - 1, 1.1, 1.1, wood);
  }
  // 中央の旗ポール
  S.cyl(0, 0, 0, 2, 7, 6, dkg);
  S.cyl(0, 0, 2, 20, 1.3, 1.3, pole, (x, y, z) => (Math.floor(z / 3) % 2 ? red : pole));
  S.ball([0, 0, 21], 2.2, yel);
  const fw = Math.sin(t * TAU / 16);
  S.xpr(-0.5, 0.5, ccw([[-1, 19], [-9, 16.5 + fw * 1.2], [-1, 14]]), red);
  const head = t * TAU / 48 + 0.8, sway = 1.3 * Math.sin(t * TAU / 24);
  for (let i = 2; i >= 0; i--) {
    const a = head - i * 0.6, z = railZ(a), c = at(a, R, z + 7);
    S.grp(() => {
      for (const d of [-0.14, 0.14]) S.ball(at(a + d, R + 2.5, railZ(a + d) + 2), 2.2, ramp("#6a6488"));
    });
    if (i === 0) {
      S.line_(() => S.ell(c[0], c[1], c[2] + 2, 8.2, 8.2, 8.6, green));
      for (const s of [-1, 1]) {
        const tip = [c[0] + s * 4.5, c[1] - s * 4.5, c[2] + 16 + s * sway * 0.6];
        S.chain([[c[0] + s * 2, c[1] - s * 2, c[2] + 9], tip], 0.8, 0.8, dkg);
        S.ball(tip, 2.1, yel);
      }
      S.stamp([c[0] + 2, c[1] + 2, c[2] + 2], face, { e: eye, k: W, c: cheek, m: mouth, t: tongue }, 14, 0, 0);
    } else {
      S.line_(() => S.ell(c[0], c[1], c[2], 6.6, 6.6, 6.4, green, (x, y, z) => (z < c[2] - 2.5 ? yel : green)));
    }
  }
  // 後ろ二両の上の緑の幌
  const hoodZ = railZ(head - 0.95) + 13 + sway * 0.5;
  for (const d of [0.55, 1.35]) for (const s of [-7.5, 7.5]) {
    const a = head - d;
    S.chain([at(a, R + s, railZ(a) + 2), at(a, R + s, hoodZ)], 0.6, 0.6, pole);
  }
  S.grp(() => {
    for (let i = 0; i <= 14; i++) for (let j = 0; j <= 12; j++) {
      const a = head - 0.5 - i * 0.064, w = j / 12 * Math.PI, p = at(a, R - Math.cos(w) * 7.8, hoodZ + Math.sin(w) * 5.2);
      S.ball(p, 1.45, j === 0 || j === 12 ? yel : (i >> 1) % 2 ? leaf : dkg);
    }
  }, true);
  S.tw(t, 6, [0, 0, 24]);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return play_amusement_caterpillar_iso;
},
function(){
const appl_electric_carpet_cleaner_iso = (() => {
  // 布ソファの汚れを吸い上げる水洗い掃除機　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 52, MIRROR = false, K = 1; // K：画面への拡大率

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の各辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
  }
  const S = {
    // world = M * local + t（pivotを中心に回す）
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に輪郭線を付ける
    pl(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    oval(cx, cy, z0, z1, rx, ry, mat, pat) {
      const pts = [];
      for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
      prism(0, z0, z1, pts, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・手足・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 表面に貼る小さなドット絵（目・口など）。手前の部品に隠れる
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#ffe66d")]); },
    glint(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + 48) % 48; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
        mist.push([x, s[1] - k]);
        if (k < h - 4) mist.push([x + 1, s[1] - k]);
      }
    },
    puff(x, y, r) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r) mist.push([x + i, y + j]); },
    scr
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = 1;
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) { // 器の内側
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const lx = MIRROR ? LY : LX, ly = MIRROR ? LX : LY;
    LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75; // これより手前が描かれた点は計算を省く
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * lx + ny * ly + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目に濃い線を入れる
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      }
    }
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (!buf[y * size + x]) put(x, y, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    if (MIRROR) {
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) px[y * size + x] = buf[y * size + size - 1 - x];
    } else px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const TAU = Math.PI * 2;
  function ccw(p) { let a = 0; for (let i = 0; i < p.length; i++) { const u = p[i], v = p[(i + 1) % p.length]; a += u[0] * v[1] - v[0] * u[1]; } return a < 0 ? p.slice().reverse() : p; }
  function disc(cx, cy, rx, ry, n) { const p = []; for (let i = 0; i < n; i++) p.push([cx + Math.cos(i * TAU / n) * rx, cy + Math.sin(i * TAU / n) * ry]); return p; }

OY = 49;
const white = ramp("#eef2fa", 0.4), blue = ramp("#52b4ea"), navy = ramp("#2f5c9a"), dirty = ramp("#b59a72"),
  glass = ramp("#cdeefc", 0.3), fab = ramp("#e6b79a", 0.42), stain = ramp("#a67a5c"), dark = ramp("#4a4668"), foam = flat("#ffffff"), aqua = flat("#8fdcff");
const bub = hx("#ffffff"), bubE = hx("#4aa6de");
K = 0.873; OX = 38; OY = 52; // fit
function build(t, S) {
  const a = t * TAU / 48;
  const BX = 2, BY = 12;
  // 布ソファの座面
  S.vpr(0, 4, ccw([[4, -18], [23, -18], [25, -16], [25, 6], [23, 8], [4, 8], [2, 6], [2, -16]]), fab, (x, y, z) => {
    if (z > 3.6) {
      const d = Math.hypot((x - 18) / 1.2, y - 2);
      if (d < 3.6 && x > 16) return stain;
      if (Math.round(x + 40) % 6 === 0 || Math.round(y + 40) % 6 === 0) return stain.map((c, i) => fab[Math.max(0, i - 1)]);
    }
    return fab;
  });
  // 本体
  S.vpr(2, 17, ccw([[-20, -15], [-4, -15], [-1, -12], [-1, 1], [-4, 4], [-20, 4], [-23, 1], [-23, -12]].map(p => [p[0] + BX, p[1] + BY])), white, (x, y, z) => (z < 8 ? blue : z < 9.2 ? navy : white));
  S.ell(-12 + BX, -5.5 + BY, 17, 9.5, 8, 3, blue);
  for (const [x, y] of [[-19, 3.5], [-4, 3.5], [-2, -13]]) S.ell(x + BX, y + BY, 2.5, 3, 3, 3, dark);
  // 汚水タンク
  const lv = 25 + Math.sin(a * 2) * 0.8;
  S.line_(() => S.cyl(-13 + BX, -6 + BY, 19, 31, 6.6, 6.6, glass, (x, y, z) => {
    const w = z < lv + Math.sin(x * 0.9 + a * 4) * 0.6;
    if (x - y > -20.5 && x - y < -18.5) return foam;
    return w ? (z > lv - 1.2 ? foam : dirty) : glass;
  }));
  S.cyl(-13 + BX, -6 + BY, 31, 33.5, 7.2, 6, navy);
  S.cyl(-13 + BX, -6 + BY, 33.5, 35, 2.5, 2.5, white);
  S.ball([-4 + BX, 3 + BY, 13], 2, flat("#ff6a5c"));
  // ホース
  const hose = [[-4, 9, 17], [2, 5, 27], [8, -1, 26], [13, -5, 19], [14, -5, 12]];
  S.chain(hose, 2.1, 2.1, navy, null, 1.6);
  const along = u => { const n = hose.length - 1, i = Math.min(n - 1, Math.floor(u * n)), k = u * n - i, p = hose[i], q = hose[i + 1]; return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k]; };
  for (let i = 0; i < 4; i++) {
    const u = 1 - (((t + i * 6) % 24) / 24), p = along(u);
    S.glint([p[0], p[1], p[2] + 2], hx("#aee6ff")); S.glint([p[0] - 0.6, p[1] - 0.6, p[2] + 2], hx("#aee6ff"));
  }
  // T字の透明ノズル
  const nx = 14 + Math.round(Math.sin(a) * 2);
  S.line_(() => {
    S.cyl(nx, -5, 8, 13, 3, 2.6, glass);
    S.vpr(4.5, 9, ccw([[nx - 3, -15], [nx + 3, -15], [nx + 4, -13], [nx + 4, 3], [nx + 3, 5], [nx - 3, 5]]), glass, (x, y, z) => (z < 5.6 ? blue : y > 3.6 && z > 6 ? aqua : (x - nx > 0.5 && x - nx < 2 && z > 8) ? foam : glass));
  });
  // 吸い込まれる泡と水しぶき
  for (let i = 0; i < 8; i++) {
    const u = ((t * 2 + i * 6) % 48) / 48, sx = nx + 11 - u * 8, sy = -13 + (i * 37 % 17);
    const p = [sx, sy + (-5 - sy) * u * 0.5, 6 + Math.sin(u * Math.PI) * (3 + i % 3 * 2)];
    if (i % 2) S.stamp(p, ["bbe", "bee", "ee."], { b: bub, e: bubE }, 12);
    else S.stamp(p, [".ee.", "ebbe", "ebee", ".ee."], { b: bub, e: bubE }, 12);
  }
  S.tw(t, 12, [-14, 10, 30]);
  S.tw(t, 36, [nx + 4, -4, 10]);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return appl_electric_carpet_cleaner_iso;
},
function(){
const stat_magnetic_pushpin_pawn_iso = (() => {
  // チェス駒形の可愛い色とりどり磁石ピン　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 52, MIRROR = false, K = 1; // K：画面への拡大率

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の各辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
  }
  const S = {
    // world = M * local + t（pivotを中心に回す）
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に輪郭線を付ける
    pl(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    oval(cx, cy, z0, z1, rx, ry, mat, pat) {
      const pts = [];
      for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
      prism(0, z0, z1, pts, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・手足・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 表面に貼る小さなドット絵（目・口など）。手前の部品に隠れる
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#ffe66d")]); },
    glint(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + 48) % 48; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
        mist.push([x, s[1] - k]);
        if (k < h - 4) mist.push([x + 1, s[1] - k]);
      }
    },
    puff(x, y, r) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r) mist.push([x + i, y + j]); },
    scr
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = 1;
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) { // 器の内側
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const lx = MIRROR ? LY : LX, ly = MIRROR ? LX : LY;
    LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75; // これより手前が描かれた点は計算を省く
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * lx + ny * ly + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目に濃い線を入れる
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      }
    }
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (!buf[y * size + x]) put(x, y, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    if (MIRROR) {
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) px[y * size + x] = buf[y * size + size - 1 - x];
    } else px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const TAU = Math.PI * 2;
  function ccw(p) { let a = 0; for (let i = 0; i < p.length; i++) { const u = p[i], v = p[(i + 1) % p.length]; a += u[0] * v[1] - v[0] * u[1]; } return a < 0 ? p.slice().reverse() : p; }
  function disc(cx, cy, rx, ry, n) { const p = []; for (let i = 0; i < n; i++) p.push([cx + Math.cos(i * TAU / n) * rx, cy + Math.sin(i * TAU / n) * ry]); return p; }

OY = 52;
const cols = [ramp("#ee3f4c"), ramp("#ffc21f"), ramp("#35bb62"), ramp("#2f86ea")];
const steel = ramp("#c4cbe0", 0.55), board = ramp("#8f9ab8", 0.4), W = WHITE, sh = ramp("#66708e"), spark = hx("#ffc93a");
function pawn(S, x, y, z, m, sq) {
  S.grp(() => {
    S.cyl(x, y, z, z + 2, 4.6, 4.6, steel);
    S.cyl(x, y, z + 2, z + 5 - sq * 0.5, 5.2 + sq * 0.5, 4.4 + sq * 0.5, m);
    S.cyl(x, y, z + 5 - sq * 0.5, z + 15 - sq * 2, 3.3 + sq * 0.6, 1.8 + sq * 0.4, m);
    S.cyl(x, y, z + 15 - sq * 2, z + 16.6 - sq * 2, 3.8 + sq * 0.5, 3.8 + sq * 0.5, m);
  });
  const hz = z + 20.6 - sq * 2.2;
  S.ell(x, y, hz, 4.6 + sq * 0.5, 4.6 + sq * 0.5, 4.7 - sq * 0.7, m);
  S.stamp([x - 0.5, y + 2, hz + 2], ["ww", "w."], { w: W }, 9);
  S.line([x, y + 3, z + 13 - sq * 2], [x + 0.5, y + 3.8, z + 7 - sq], m[4], 5);
}
K = 0.771; OX = 35; OY = 49; // fit
function build(t, S) {
  const ax = 9.8, ay = -3.4;
  S.vpr(-3, 0, ccw([[-27, 3], [-21.5, 16], [27, -1], [21.5, -14]]), board, (x, y, z) => (z > -0.4 && Math.abs(((x - y) % 14 + 14) % 14 - 3) < 1 && x + y > -11 ? steel : board));
  let jump = 0, sq = 0;
  if (t >= 6 && t < 10) sq = 2;
  else if (t >= 10 && t < 28) jump = 17 * Math.sin((t - 10) / 18 * Math.PI);
  else if (t >= 28 && t < 31) sq = 2;
  else if (t >= 31 && t < 34) sq = 1;
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * ax, y = (i - 2) * ay, last = i === 4;
    if (last && jump > 2) S.vpr(0, 0.4, disc(x, y, 5 - jump * 0.15, 5 - jump * 0.15, 16), sh);
    pawn(S, x, y, (last ? jump : 0) + 0.4, cols[i % 4], last ? sq : 0);
    S.tw(t, (i * 9 + 2) % 48, [x - 2, y + 2, 23 + (last ? jump : 0)]);
  }
  if (t >= 28 && t < 34) {
    const d = t - 28, x = 2 * ax, y = 2 * ay;
    for (const [dx, dy] of [[-1, 1], [1, -1], [1, 0.6]]) S.line([x + dx * (6 + d), y + dy * (6 + d), 2], [x + dx * (8 + d), y + dy * (8 + d), 5], spark, 30);
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return stat_magnetic_pushpin_pawn_iso;
},
function(){
const furn_french_bistro_table_iso = (() => {
  // 大理石天板と黒鉄脚のパリ風カフェ丸卓　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 52, MIRROR = false, K = 1; // K：画面への拡大率

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の各辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
  }
  const S = {
    // world = M * local + t（pivotを中心に回す）
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に輪郭線を付ける
    pl(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    oval(cx, cy, z0, z1, rx, ry, mat, pat) {
      const pts = [];
      for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
      prism(0, z0, z1, pts, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・手足・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 表面に貼る小さなドット絵（目・口など）。手前の部品に隠れる
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#ffe66d")]); },
    glint(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + 48) % 48; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
        mist.push([x, s[1] - k]);
        if (k < h - 4) mist.push([x + 1, s[1] - k]);
      }
    },
    puff(x, y, r) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r) mist.push([x + i, y + j]); },
    scr
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = 1;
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) { // 器の内側
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const lx = MIRROR ? LY : LX, ly = MIRROR ? LX : LY;
    LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75; // これより手前が描かれた点は計算を省く
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * lx + ny * ly + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目に濃い線を入れる
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      }
    }
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (!buf[y * size + x]) put(x, y, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    if (MIRROR) {
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) px[y * size + x] = buf[y * size + size - 1 - x];
    } else px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const TAU = Math.PI * 2;
  function ccw(p) { let a = 0; for (let i = 0; i < p.length; i++) { const u = p[i], v = p[(i + 1) % p.length]; a += u[0] * v[1] - v[0] * u[1]; } return a < 0 ? p.slice().reverse() : p; }
  function disc(cx, cy, rx, ry, n) { const p = []; for (let i = 0; i < n; i++) p.push([cx + Math.cos(i * TAU / n) * rx, cy + Math.sin(i * TAU / n) * ry]); return p; }

OY = 55;
const marble = ramp("#f3f1ee", 0.3), vein = ramp("#c3bfd0", 0.3), brass = ramp("#e2ac3e"), iron = ramp("#37304a", 0.55), shine = flat("#ffffff"), shine2 = flat("#fdf6de");
K = 1; OX = 40; OY = 60; // fit
function build(t, S) {
  const Z = 36;
  // 黒鋳鉄の三本脚
  for (const a of [0.7854, 0.7854 + TAU / 3, 0.7854 - TAU / 3]) {
    const p = (r, z) => [Math.cos(a) * r, Math.sin(a) * r, z];
    S.chain([p(1.5, 19), p(5, 17), p(8, 13), p(9.5, 8), p(12, 3.5), p(15, 1.6), p(18, 1.6)], 2, 1.5, iron, null, 1);
    S.chain([p(18, 1.6), p(19.5, 3), p(18.5, 4.8), p(17, 4)], 1.2, 1, iron, null, 0.8);
    S.chain([p(2, 20), p(6, 19), p(8.5, 22), p(7, 24.5), p(5, 23)], 0.9, 0.9, iron, null, 0.8);
    S.chain([p(2, 26), p(9, 31), p(12, 32)], 1, 1, iron, null, 1);
    S.ell(Math.cos(a) * 18, Math.sin(a) * 18, 1.2, 2.4, 2.4, 1.4, brass);
  }
  S.cyl(0, 0, 10, Z - 2, 2.4, 2.1, iron);
  S.ball([0, 0, 17], 3.6, iron); S.ball([0, 0, 17], 0.1, iron);
  S.cyl(0, 0, 27, 29, 3.4, 3.4, brass);
  S.cyl(0, 0, Z - 3, Z - 1, 7, 9, iron);
  const sweep = (t / 48) * 110 - 55;
  S.line_(() => {
    S.cyl(0, 0, Z - 1, Z + 2.6, 21, 21, brass, (x, y, z) => (z > Z + 2.3 && Math.hypot(x, y) < 19.2 ? null : brass));
    S.cyl(0, 0, Z + 1, Z + 3.4, 19.4, 19.4, marble, (x, y, z) => {
      if (z < Z + 3) return brass;
      const d = x - y * 0.6 - sweep;
      if (Math.abs(d) < 2.4) return shine;
      if (d > 4 && d < 6) return shine2;
      const v1 = Math.sin((x * 0.8 + y * 0.5) * 0.19 + 1.5 * Math.sin(y * 0.23) + 0.6 * Math.sin(x * 0.47) + 0.7), v2 = Math.sin((x * 0.3 - y) * 0.16 + Math.sin(x * 0.29) + 2);
      return Math.abs(v1) < 0.075 || (Math.abs(v2) < 0.05 && x + y > -6) ? vein : marble;
    });
  });
  S.tw(t, 10, [-12, 9, Z + 4]);
  S.tw(t, 32, [10, -13, Z + 4]);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return furn_french_bistro_table_iso;
},
function(){
const dev_barcode_price_gun_iso = (() => {
  // 値札シールを次々貼る赤い手動ラベラー機　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 52, MIRROR = false, K = 1; // K：画面への拡大率

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の各辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
  }
  const S = {
    // world = M * local + t（pivotを中心に回す）
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に輪郭線を付ける
    pl(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    oval(cx, cy, z0, z1, rx, ry, mat, pat) {
      const pts = [];
      for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
      prism(0, z0, z1, pts, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・手足・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 表面に貼る小さなドット絵（目・口など）。手前の部品に隠れる
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#ffe66d")]); },
    glint(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + 48) % 48; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
        mist.push([x, s[1] - k]);
        if (k < h - 4) mist.push([x + 1, s[1] - k]);
      }
    },
    puff(x, y, r) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r) mist.push([x + i, y + j]); },
    scr
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = 1;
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) { // 器の内側
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const lx = MIRROR ? LY : LX, ly = MIRROR ? LX : LY;
    LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75; // これより手前が描かれた点は計算を省く
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * lx + ny * ly + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目に濃い線を入れる
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      }
    }
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (!buf[y * size + x]) put(x, y, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    if (MIRROR) {
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) px[y * size + x] = buf[y * size + size - 1 - x];
    } else px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const TAU = Math.PI * 2;
  function ccw(p) { let a = 0; for (let i = 0; i < p.length; i++) { const u = p[i], v = p[(i + 1) % p.length]; a += u[0] * v[1] - v[0] * u[1]; } return a < 0 ? p.slice().reverse() : p; }
  function disc(cx, cy, rx, ry, n) { const p = []; for (let i = 0; i < n; i++) p.push([cx + Math.cos(i * TAU / n) * rx, cy + Math.sin(i * TAU / n) * ry]); return p; }

OY = 54; OX = 35;
const red = ramp("#e62f36"), dred = ramp("#a81e32"), black = ramp("#413a55"), paper = ramp("#fbf7ea", 0.25), metal = ramp("#bcc4da", 0.5), tag = ramp("#ffffff", 0.2);
const ink = hx("#2c2038");
function build(t, S) {
  const squeeze = t >= 8 && t < 26 ? Math.sin((t - 8) / 18 * Math.PI) : 0;
  // 握りハンドル（後ろ下へ）と引き金レバー
  S.ypr(-4, 4, ccw([[-12, 16], [-4, 17], [-11, -3], [-14, -6], [-20, -5], [-21, -2]]), red, (x, y, z) => (y > 3.5 && z < 9 && Math.abs(((z - x * 0.3) % 3.4 + 3.4) % 3.4 - 1) < 0.7 ? dred : red));
  const lx = -squeeze * 4;
  S.line_(() => S.ypr(-2.6, 2.6, ccw([[-1, 17], [4, 17], [1 + lx, 8], [-5 + lx, -1], [-8.5 + lx, 0], [-3 + lx, 9]]), dred));
  // 本体
  S.ypr(-6, 6, ccw([[-17, 16], [14, 16], [19, 19], [19, 25], [13, 28], [-13, 28], [-18, 24]]), red, (x, y, z) => {
    if (y > 5.5) {
      if (z > 18 && z < 19.4 && x > -14 && x < 12) return dred;
      if (Math.hypot(x + 9, z - 23) < 2.6) return metal;
    }
    return red;
  });
  // ラベルロールと支え
  S.ypr(-6.5, -5, ccw([[-9, 26], [3, 26], [0, 38], [-6, 38]]), dred);
  S.ypr(-4.5, 4.5, disc(-3, 36, 10, 10, 24), paper, (x, y, z) => {
    const r = Math.hypot(x + 3, z - 36);
    return y > 4 && (Math.abs(r - 7) < 0.55 || Math.abs(r - 4.8) < 0.5) ? metal : paper;
  });
  const spin = squeeze * 2;
  S.ypr(4.5, 6, disc(-3, 36, 3.4, 3.4, 16), red);
  S.stamp([-3 + Math.cos(spin) * 1.2, 6, 36 + Math.sin(spin) * 1.2], ["kk", "kk"], { k: ink }, 4);
  S.ypr(5.8, 6.6, ccw([[-4.2, 25], [-1.8, 25], [-1.8, 36], [-4.2, 36]]), dred);
  S.chain([[5.5, 0, 36], [12, 0, 31], [17, 0, 24]], 1, 1, paper);
  // 先端の押し出しローラー
  S.ypr(-6.5, 6.5, disc(18, 16, 3.8, 3.8, 16), black, (x, y, z) => (Math.abs(Math.sin(Math.atan2(z - 16, x - 18) * 4 + t * 0.6 * (squeeze > 0 ? 1 : 0))) < 0.35 ? metal : black));
  S.box(17, 0, 21, 3, 6.6, 1.2, metal);
  // 飛び出す値札
  const price = [".ww.w.w.ww.", ".k.k.kk.k.k", ".k.k.kk.k.k"];
  const card = (x, y, z) => {
    S.line_(() => S.box(x, y, z, 5, 4, 0.7, tag));
    S.stamp([x, y, z + 1], ["k.kk.k..", "k.kk.k.k", "....rr.."], { k: ink, r: hx("#e62f36") }, 3);
  };
  if (t >= 16 && t < 40) {
    const u = (t - 16) / 24;
    card(21 + u * 7, 0, 13 + Math.sin(u * Math.PI) * 15 - u * 16);
  } else card(20, 0, 12.4);
  if (t >= 16 && t < 22) {
    const d = t - 16;
    for (const [dy, dz] of [[6, 4], [8, -1], [-6, 6]]) S.line([22 + d, dy, 16 + dz], [24 + d, dy * 1.25, 16 + dz * 1.3], hx("#ffc93a"), 40);
  }
  S.tw(t, 34, [10, 6, 27]);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return dev_barcode_price_gun_iso;
}
]);
