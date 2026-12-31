window.pixelBatch("8651-iso",[
function(){
const street_harbor_life_ladder_iso = (() => {
  // 港の岸壁に埋め込まれた黄色い救助はしご　12fps・48コマ（2:1アイソメ立体）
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

  OY = 55;
  const stone = ramp("#8f90a4"), stoneB = ramp("#a7a6b4"), cap = ramp("#c4c2c8"), mortar = ramp("#575470");
  const groove = ramp("#4a4762"), yellow = ramp("#ffcc22", 0.4), sea = ramp("#2484c4"), foam = flat("#c9f4ff"), lite = flat("#5cc4e8");
  const tire = ramp("#3b3848"), moss = ramp("#5f8a4a");
  const wallPat = (x, y, z) => {
    if (z > 31.5) return (((x + 30) % 12) < 1 || ((y + 30) % 8) < 1) ? mortar : cap;
    if (Math.abs(x) < 8 && y > -2.6) return Math.abs(x) > 6.8 ? mortar : groove;
    const row = Math.floor(z / 7), u = (x > 16.9 ? y : x) + (row & 1) * 6;
    if (z % 7 < 1 || ((u + 48) % 12) < 1) return mortar;
    if (z < 10 && (Math.floor(x) * 7 + Math.floor(z) * 5 + 99) % 9 < 2) return moss;
    return (Math.floor((u + 48) / 12) + row) % 3 === 0 ? stoneB : stone;
  };
  function build(t, S) {
    const a = t * Math.PI / 24;
    S.box(0, -7, 15, 17, 5, 15, stone, wallPat);
    S.box(0, -7.5, 32, 18, 6, 2, cap, wallPat);
    // 水面（波は手前へ流れる）
    S.box(0, 5, 2.5, 18, 8, 2.5, sea, (x, y, z, m, nx, ny, nz) => {
      if (nz < 0.5) return z > 3.8 ? lite : sea;
      const w = Math.sin(y * 0.95 + Math.sin(x * 0.42) * 1.6 - a * 2);
      if (y < -0.6 && Math.sin(x * 1.3 + a * 3) > -0.2) return foam;
      if (Math.abs(Math.abs(x) - 5) < 3 && y < 3.2 + Math.sin(a * 2) && y > 1.6) return foam;
      return w > 0.86 ? foam : w > 0.45 ? lite : sea;
    });
    S.ink(() => {
      S.grp(() => {
        for (const s of [-5, 5]) {
          S.box(s, 0, 20.5, 1.3, 1.3, 17.5, yellow);
          S.chain([[s, 0, 37], [s, -1.5, 40.5], [s, -5, 41], [s, -6.5, 34]], 1.3, 1.3, yellow);
        }
        for (let z = 8; z <= 34; z += 5) S.box(0, 0, z, 5, 0.8, 0.9, yellow);
      });
      // 防舷タイヤ
      const ring = [];
      for (let i = 0; i <= 12; i++) { const q = i * Math.PI / 6; ring.push([-12 + Math.cos(q) * 3.6, -1, 17 + Math.sin(q) * 4.2]); }
      S.chain(ring, 1.5, 1.5, tire);
      S.line([-12, -1.5, 22], [-12, -2, 30], hex("#3a2e3a"), 2);
    });
    S.tw(t, 4, [-5, 1.5, 33]);
    S.tw(t, 28, [5, 1.5, 22]);
    S.tw(t, 16, [-10, 9, 5.5], hex("#8ee6ff"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    px.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_harbor_life_ladder_iso;
},
function(){
const sci_copper_eddy_current_iso = (() => {
  // 銅パイプの中を磁石がゆっくり落ちる実験　12fps・48コマ（2:1アイソメ立体）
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

  OY = 58;
  const copper = ramp("#c8683a", 0.55), bright = ramp("#f0a060"), deep = ramp("#4a2030"), silver = ramp("#c9d2e4", 0.55);
  const base = ramp("#57506c"), blue = hex("#4fd2ff"), pale = hex("#d4f8ff");
  function build(t, S) {
    const z = 27 - (((t + 24) % 48) - 24) * 0.78;
    S.cyl(0, 0, 0, 3, 17, 17, base);
    S.cyl(0, 0, 3, 6, 14.5, 14.5, bright);
    // 胴体。手前は切り欠いて内側が見える
    const open = (x, y, h) => h > 10 && h < 41 && Math.abs(x - y) < 12.4 && x + y > 0;
    S.cyl(0, 0, 6, 44, 12, 12, copper, (x, y, h) => {
      const u = x - y;
      if (open(x, y, h)) {
        if (Math.abs(u) > 11 || h < 11.4 || h > 39.6) return bright;
        return Math.abs(u) > 7.5 ? copper : deep;
      }
      if (Math.abs(u + 11) < 1.6) return bright;
      return copper;
    });
    S.tube(0, 0, 44, 49, 14, 14, 3.5, 40, bright, (x, y, h, m, nx, ny, nz, inr) => inr ? deep : m);
    // 磁石（窓の中だけに見える）
    const clip = (x, y, h, m) => (h > 11.5 && h < 39.5 ? m : null);
    S.lift(40, () => S.ink(() => {
      S.cyl(0, 0, z - 6, z + 6, 6.2, 6.2, silver, (x, y, h, m, nx, ny, nz) => {
        if (h < 11.5 || h > 39.5) return null;
        if (nz > 0.7) return silver;
        return Math.abs(x - y + 4) < 1.6 ? flat("#ffffff") : Math.abs(h - z) < 1 ? base : silver;
      });
    }));
    // 渦電流の青い輪
    const ring = (h, r, c, tol) => {
      const pts = [];
      for (let i = 0; i <= 32; i++) { const q = i * Math.PI / 16; pts.push([Math.cos(q) * r, Math.sin(q) * r, h]); }
      S.path(pts, c, tol);
    };
    const pulse = (t % 12) / 12;
    if (z > 8 && z < 43) {
      ring(z, 15.5 + pulse * 2.5, blue, 4);
      ring(z, 14.5 + pulse * 2.5, pale, 4);
    }
    if (z - 8 > 9 && z - 8 < 42) ring(z - 8, 14, blue, 3);
    if (z + 8 > 9 && z + 8 < 42) ring(z + 8, 14, blue, 3);
    S.tw(t, 6, [-4, 13, 47]);
    S.tw(t, 30, [-7, 9, 16]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    px.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sci_copper_eddy_current_iso;
},
function(){
const terr_granite_tor_stack_iso = (() => {
  // 巨岩が積み木のように重なる花崗岩の岩塔　12fps・48コマ（2:1アイソメ立体）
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
  const granite = ramp("#b9b4bc"), graniteB = ramp("#aaa3b0"), fleck = ramp("#8a8296"), pink = ramp("#dcc2bc");
  const lichen = ramp("#b9b866"), grass = ramp("#62a844"), grassB = ramp("#86c250"), soil = ramp("#8a5a3c");
  const speck = seed => (x, y, z, m) => {
    const h = (Math.floor(x * 0.9 + seed) * 37 + Math.floor(y * 0.9) * 57 + Math.floor(z * 1.1) * 91 + 9999) % 23;
    if (h === 0 || h === 7) return fleck;
    if (h === 3) return pink;
    if (z > 0 && (x + y * 2 + seed * 7 + 99) % 29 < 3 && h < 12) return lichen;
    return m;
  };
  function build(t, S) {
    S.cyl(0, 0, -5, 0, 17, 21, soil, (x, y, z) => (z > -1.5 ? grass : soil));
    S.ell(0, 0, 0, 21, 21, 6, grass, (x, y, z, m) => ((Math.floor(x) * 5 + Math.floor(y) * 3 + 99) % 11 < 2 ? grassB : z < 0 ? soil : m));
    // 四段の丸い花崗岩
    const rock = (cx, cy, cz, rx, ry, rz, mat, seed) => S.ink(() => S.grp(() => {
      S.ell(cx, cy, cz, rx, ry, rz, mat, speck(seed));
      S.ell(cx - rx * 0.4, cy + ry * 0.2, cz + rz * 0.15, rx * 0.66, ry * 0.7, rz * 0.9, mat, speck(seed));
      S.ell(cx + rx * 0.3, cy - ry * 0.3, cz - rz * 0.1, rx * 0.75, ry * 0.7, rz * 0.95, mat, speck(seed + 3));
    }));
    rock(0, 0, 9.5, 13.5, 13, 5.5, graniteB, 1);
    rock(2, -1, 18.5, 11, 12, 5, granite, 5);
    rock(-2, 1, 27, 12.5, 10, 4.8, graniteB, 9);
    rock(0, 0, 36.5, 14, 13, 6.2, granite, 13);
    S.line([9, 9, 38], [5, 11, 34], hex("#6d637c"), 8);
    // 麓の草花は風でそろって揺れる
    const sway = Math.sin(t * Math.PI / 12);
    const flowers = [[17, 3, "#ffd83c"], [13, 12, "#ffffff"], [3, 17, "#ff7ca8"], [-9, 16, "#ffd83c"], [18, -8, "#ffffff"], [-15, 9, "#ff7ca8"]];
    flowers.forEach((f, i) => {
      const k = Math.round(Math.sin(t * Math.PI / 12 + i) * 1.4);
      const top = [f[0] + k, f[1] - k, 11];
      S.line([f[0], f[1], 3], top, hex("#3e7a34"), 6);
      S.stamp(top, [".p.", "pyp", ".p."], { p: hex(f[2]), y: hex("#e8902c") }, 30);
      const s = S.scr(top[0], top[1], top[2]);
      S.px(s[0], s[1] - 1, hex(f[2])); S.px(s[0] - 1, s[1], hex(f[2])); S.px(s[0] + 1, s[1], hex(f[2])); S.px(s[0], s[1] + 1, hex(f[2])); S.px(s[0], s[1], hex("#e8902c"));
    });
    for (const g of [[19, 6], [8, 16], [-4, 19], [15, -12], [-12, 14], [11, 4]]) {
      S.line([g[0], g[1], 2], [g[0] + sway - 1.5, g[1] - sway + 1.5, 8], hex("#9fd65a"), 5);
      S.line([g[0], g[1], 2], [g[0] + sway + 1.5, g[1] - sway - 1.5, 7], hex("#4c9238"), 5);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    px.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_granite_tor_stack_iso;
},
function(){
const bg_desert_stargazing_dome_iso = (() => {
  // 砂漠の岩台に透明ドームが灯る星空キャンプ景　12fps・48コマ（2:1アイソメ立体）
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

  OY = 52;
  const sand = flat("#a24a38"), sandB = flat("#b65a3e"), sandD = flat("#853848"), cliff = ramp("#8c3a38"), strata = ramp("#b05a3c");
  const sky = [flat("#171240"), flat("#201a54"), flat("#2c2468"), flat("#433078")];
  const mesa = ramp("#6e2e48"), amber = ramp("#ffbc4a", 0.4), glow = flat("#ffe59a"), frameC = flat("#c47a3c"), bed = flat("#a8485c");
  const stoneR = ramp("#7c6878"), fireA = flat("#ff7a24"), fireB = flat("#ffd23c"), fireC = flat("#fff3b0"), wood = ramp("#6a3a2a");
  const H = 16;
  const star = [hex("#ffffff"), hex("#cfd4ff"), hex("#8f8ad0"), hex("#ffe7a0")];
  function build(t, S) {
    const a = t * Math.PI / 24;
    // 台座と二面の夜空
    S.box(0, 0, -3, H, H, 3, cliff, (x, y, z, m, nx, ny, nz) => {
      if (nz > 0.5) {
        const d = Math.hypot(x - 4, y - 8);
        if (d < 6 + Math.sin(a * 4)) return d < 3.5 ? flat("#f08c48") : sandB;
        if (Math.hypot(x + 3, y + 3) < 12.5) return sandB;
        return (Math.floor(x * 0.8 + y * 0.3) + Math.floor(y * 0.5) * 3 + 99) % 7 === 0 ? sandD : sand;
      }
      return (z > -2 || (z < -3.5 && z > -4.6)) ? strata : cliff;
    });
    const skyPat = (x, y, z) => sky[z > 22 ? 0 : z > 13 ? 1 : z > 7 ? 2 : 3];
    S.box(-H - 1, -0.5, 14, 1, H + 1.5, 16, sky[1], (x, y, z, m, nx) => (nx > 0.5 ? skyPat(x, y, z) : sky[0]));
    S.box(0, -H - 1, 14, H, 1, 16, sky[1], (x, y, z, m, nx, ny) => (ny > 0.5 ? skyPat(x, y, z) : sky[0]));
    // 星（左の壁は y、右の壁は x の位置）
    const stars = [[0, 13, 24], [0, 5, 27], [0, -4, 20], [0, 9, 16], [0, -11, 26], [0, -1, 13], [1, -12, 25], [1, -5, 19], [1, 2, 27], [1, 8, 22], [1, 13, 15], [1, -1, 14], [0, 14, 11], [1, 5, 10], [0, -13, 17], [1, 15, 26]];
    stars.forEach((s, i) => {
      const p = s[0] ? [s[1], -H, s[2]] : [-H, s[1], s[2]];
      const q = S.scr(p[0], p[1], p[2]);
      const tw = (t + i * 11) % 24;
      S.px(q[0], q[1], star[tw < 6 ? 0 : tw < 16 ? 1 : 2]);
      if (i % 4 === 1 && tw < 6) { S.px(q[0] - 1, q[1], star[2]); S.px(q[0] + 1, q[1], star[2]); S.px(q[0], q[1] - 1, star[2]); S.px(q[0], q[1] + 1, star[2]); }
    });
    // 流れ星がドームの上を横切る
    if (t >= 6 && t < 26) {
      const q = S.scr(-H, -H, 25), hx = q[0] - 24 + (t - 6) * 2.4, hy = q[1] - 2 + (t - 6) * 0.55;
      for (let k = 0; k < 9; k++) S.px(hx - k, hy - k * 0.25, star[k < 2 ? 0 : k < 5 ? 3 : 2]);
    }
    // 赤い岩山
    S.zpr(0, 9, [[-17, -17], [-7, -17], [-9, -12], [-17, -9]], mesa);
    S.zpr(9, 13, [[-17, -17], [-11, -17], [-12, -14], [-17, -13]], mesa, (x, y, z, m) => (z > 11.5 ? strata : m));
    S.zpr(0, 6, [[10, -17], [17, -17], [17, -11], [13, -12]], mesa);
    // 透明ドーム
    S.ink(() => {
      S.cyl(-4, -4, 0, 1.6, 11.5, 11.5, wood);
      S.ell(-4, -4, 1.6, 10, 10, 13, amber, (x, y, z, m, nx, ny) => {
        if (z < 1.6) return null;
        const th = Math.atan2(y + 4, x + 4);
        if (Math.abs(((th + 6.29) % 1.047) - 0.52) < 0.07 || Math.abs(z - 8) < 0.55) return frameC;
        if (z < 6 && x - y > -7 && x - y < 6) return z < 4 ? bed : (x - y < -2 ? flat("#fff2dc") : amber);
        if (z > 11 && z < 13 && x - y < -3) return flat("#fff8d8");
        return Math.hypot(x - y, z - 6) < 9 ? glow : amber;
      });
      S.ball([-4, -4, 15], 1.4, amber);
    });
    // 焚き火
    for (let i = 0; i < 7; i++) { const q = i * Math.PI * 2 / 7; S.ell(7 + Math.cos(q) * 4, 9 + Math.sin(q) * 4, 0.8, 1.5, 1.5, 1.2, stoneR); }
    S.chain([[4.5, 9, 1], [9.5, 9, 2]], 1, 1, wood);
    S.chain([[7, 6.5, 2], [7, 11.5, 1]], 1, 1, wood);
    const f = Math.sin(a * 6), g = Math.sin(a * 4 + 2);
    S.lift(4, () => {
      S.cyl(7, 9, 1.5, 9 + f * 1.6, 2.8, 0.2, fireA);
      S.cyl(8.2, 7.8, 1.5, 6 + g * 1.4, 1.7, 0.2, fireA);
      S.cyl(7.3, 9.6, 1.5, 6.5 + g, 1.7, 0.2, fireB);
      S.ball([8, 10, 2.5], 1.1, fireC);
    });
    for (let i = 0; i < 3; i++) {
      const p = ((t + i * 16) % 48) / 48, q = S.scr(7, 9, 9 + p * 10);
      S.px(q[0] + Math.sin(p * 9 + i * 2) * 2, q[1], hex(p < 0.5 ? "#ffd23c" : "#ff7a24"));
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    px.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_desert_stargazing_dome_iso;
},
function(){
const sport_baseball_chalk_bag_iso = (() => {
  // 投手が握って白い粉が舞うロジンバッグ　12fps・48コマ（2:1アイソメ立体）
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

  OY = 52;
  const cloth = ramp("#f1ecec", 0.42), fold = ramp("#cfc6d6", 0.4), dirt = ramp("#a86a40"), dirtB = ramp("#c08452");
  const rubber = ramp("#ece6dc", 0.4), ball = ramp("#f8f4ea", 0.42), seam = ramp("#d83440"), cord = ramp("#c9a46a");
  const dust = hex("#ffffff"), dust2 = hex("#e2dcee"), dustRim = hex("#8c80a8");
  function build(t, S) {
    const p = t % 24;
    const lift = p < 14 ? Math.sin(p / 14 * Math.PI) * 9 : 0;
    const sq = p >= 14 && p < 19 ? [0, 0, 0, 0, 0][p - 14] + Math.sin((p - 13) / 6 * Math.PI) : 0;
    // マウンドと投手板
    S.cyl(0, 0, -5, 0, 24, 20, dirt, (x, y, z, m, nx, ny, nz) => (nz > 0.5 && (Math.floor(x * 0.7) * 5 + Math.floor(y * 0.7) * 3 + 99) % 9 < 2 ? dirtB : m));
    S.box(-9, -7, 1.2, 3.5, 9, 1.2, rubber);
    // ロジンバッグ
    const z = lift + 8 - sq * 1.8, rx = 11 + sq * 1.8;
    const weave = (x, y, h, m) => {
      if (Math.abs(x + y * 0.3 - 4 - Math.sin(h * 0.4)) < 0.8 && h < z + 4) return fold;
      return (Math.floor(x) + Math.floor(y) + Math.floor(h) * 2 + 99) % 7 === 0 ? fold : m;
    };
    S.ink(() => {
      S.grp(() => {
        S.ell(2, 2, z, rx, rx, 8 - sq * 1.8, cloth, weave);
        S.ell(-1.5, 5, z - 1.5, rx * 0.7, rx * 0.68, 6 - sq, cloth, weave);
        S.ell(5.5, -1.5, z - 1.5, rx * 0.68, rx * 0.7, 6 - sq, cloth, weave);
        S.cyl(2, 2, z + 4, z + 10 - sq * 2, 7, 2.6, cloth, weave);
      });
      S.cyl(2, 2, z + 9.6 - sq * 2, z + 11.6 - sq * 2, 3.2, 3.2, cord);
      S.grp(() => {
        const zz = z + 11 - sq * 2;
        S.cyl(2, 2, zz, zz + 4, 2.4, 5, cloth);
        for (const d of [[-3, 3], [3, -3], [3.2, 3.2], [-2, -2]]) S.ell(2 + d[0], 2 + d[1], zz + 4.2, 2.4, 2.4, 2, cloth);
      });
      S.chain([[3.5, 4.5, z + 10 - sq * 2], [7, 10, z + 6], [8, 12, z + 2]], 0.9, 0.9, cord);
    });
    // 硬球
    S.ink(() => S.ell(15, -4, 6, 5.6, 5.6, 5.6, ball, (x, y, h, m) => {
      const dx = x - 15, dy = y + 4, dz = h - 6;
      const c = (dx - dy) * 0.71;
      if (Math.abs(Math.abs(c) - 3 + dz * dz * 0.09) < 0.7) return (Math.floor(dz + 9) % 2) ? seam : ball;
      return m;
    }));
    // 松脂の白い粉
    if (p >= 13 || p < 8) {
      const k = ((p - 13 + 24) % 24) / 19;
      for (let i = 0; i < 12; i++) {
        const q = i * Math.PI / 6 + 0.3, r = 11 + k * (10 + (i % 3) * 3);
        const c = S.scr(2 + Math.cos(q) * r, 2 + Math.sin(q) * r * 0.9, 3 + k * (5 + (i * 7) % 11));
        const rad = Math.max(0, Math.round((i % 2 ? 3.4 : 4.4) * (1 - k * 0.75)));
        for (let y = -rad - 1; y <= rad + 1; y++) for (let x = -rad - 1; x <= rad + 1; x++) {
          const d = x * x + y * y;
          if (d <= rad * rad) S.px(c[0] + x, c[1] + y, y > 0 && x > -1 ? dust2 : dust);
          else if (d <= rad * rad + rad + 1 && rad > 0) S.under(c[0] + x, c[1] + y, dustRim);
        }
        if (i % 3 === 0) S.px(c[0] + 4, c[1] - 3, dust2);
      }
    }
    // 上に舞う細かい粉はいつも少し漂う
    for (let i = 0; i < 7; i++) {
      const k = ((t + i * 7) % 48) / 48, c = S.scr(-8 + i * 2.6, 6 - i * 3, 14 + k * 22);
      S.px(c[0] + Math.sin(k * 8 + i) * 2, c[1], k < 0.6 ? dust : dustRim);
    }
    S.tw(t, 20, [3, 3, 32]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    px.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sport_baseball_chalk_bag_iso;
},
function(){
const cloth_korean_jokduri_crown_iso = (() => {
  // 宝石と金飾りが輝く韓国の小さな花冠帽　12fps・48コマ（2:1アイソメ立体）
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
  const silk = ramp("#35304c", 0.55), silkTop = ramp("#46405f", 0.5), gold = ramp("#eeb93c", 0.5);
  const jade = ramp("#3fc494"), ruby = ramp("#e0304c"), pearl = ramp("#f7f0e8", 0.4), red = ramp("#d8262e"), redD = ramp("#a3162c");
  const hexa = (r, turn) => [0, 1, 2, 3, 4, 5].map(i => { const q = i * Math.PI / 3 + turn; return [Math.cos(q) * r, Math.sin(q) * r]; });
  function build(t, S) {
    const a = t * Math.PI / 24;
    const T = Math.PI / 4;
    // 六角の布冠（下が締まり上が広い）
    S.zpr(0, 4, hexa(15, T), gold, (x, y, z, m) => {
      const u = Math.floor(Math.atan2(y, x) * 15);
      if (z > 1 && z < 3 && u % 4 === 0) return ruby;
      return z < 0.8 || z > 3.2 ? gold : silk;
    });
    S.zpr(4, 11, hexa(15, T), silk, (x, y, z, m) => {
      const u = Math.atan2(y, x) * 15;
      if (Math.abs(((u + 99) % 8) - 4) + Math.abs(z - 7.5) < 2.2) return Math.abs(z - 7.5) < 0.8 ? jade : gold;
      return m;
    });
    S.ink(() => S.zpr(11, 14, hexa(17.5, T), silkTop, (x, y, z, m) => {
      const d = Math.hypot(x, y);
      if (z < 12) return gold;
      if (z > 13.5 && d > 11 && d < 12.3) return gold;
      return m;
    }));
    // 頂の花飾り
    S.ink(() => {
      S.cyl(0, 0, 14, 16.5, 7.5, 6, gold);
      const petals = [ruby, jade, pearl, jade, ruby, pearl];
      for (let i = 0; i < 6; i++) {
        const q = i * Math.PI / 3 + T + 0.5;
        S.grp(() => S.ell(Math.cos(q) * 8.5, Math.sin(q) * 8.5, 16.5, 3, 3, 2.4, petals[i]));
        S.grp(() => S.ball([Math.cos(q + 0.52) * 11.5, Math.sin(q + 0.52) * 11.5, 15.4], 1.5, pearl));
      }
      S.cyl(0, 0, 16.5, 21, 1.6, 1.6, gold);
      S.grp(() => {
        for (let i = 0; i < 5; i++) { const q = i * Math.PI * 2 / 5; S.ell(Math.cos(q) * 3, Math.sin(q) * 3, 22, 2.4, 2.4, 1.8, jade); }
      });
      S.grp(() => S.ball([0, 0, 24.5], 3.4, ruby));
      const bob = Math.sin(a * 2) * 0.8;
      for (const s of [[-6, -1, 25], [-1, -6, 25]]) {
        S.line([s[0] * 0.5, s[1] * 0.5, 18], [s[0], s[1], s[2] + bob], hex("#d89a30"), 3);
        S.ball([s[0], s[1], s[2] + bob], 2.2, pearl);
      }
    });
    // 左右の赤い垂れ房
    for (const side of [-1, 1]) {
      const bx = side * -9.3, by = side * 9.3;
      const sw = Math.sin(a + (side > 0 ? 0.9 : 0)) * 2.4;
      const p = [[bx, by, 12], [bx * 1.3, by * 1.3, 6], [bx * 1.34 + sw * 0.5, by * 1.34 - sw * 0.5, -4]];
      S.ink(() => {
        S.chain(p, 1.2, 1.2, red);
        const e = p[2];
        S.ball([e[0], e[1], e[2] - 1], 2.4, gold);
        S.grp(() => {
          S.cyl(e[0] + sw * 0.3, e[1] - sw * 0.3, e[2] - 13, e[2] - 2.5, 3.6, 1.8, red, (x, y, z) => ((Math.floor((x - y) * 0.9) + 99) % 3 === 0 ? redD : red));
        });
      });
    }
    S.tw(t, 2, [0, 0, 28]);
    S.tw(t, 14, [2, 10, 17]);
    S.tw(t, 26, [10, -2, 18]);
    S.tw(t, 38, [-4, 14, 8]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    px.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_korean_jokduri_crown_iso;
},
function(){
const drink_indian_kesar_badam_milk_iso = (() => {
  // サフランと砕きアーモンドが浮く黄金乳杯　12fps・48コマ（2:1アイソメ立体）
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

  OY = 54;
  const silver = ramp("#c3cbdc", 0.55), silverD = ramp("#8d96b4", 0.5), silverL = ramp("#eef2fc", 0.45);
  const milk = ramp("#f6c23e", 0.3), cream = ramp("#ffdc78", 0.25), pist = ramp("#8cbc48"), saffron = hex("#d6401c");
  const almond = ramp("#c88450"), nut = ramp("#f2d6a4", 0.35);
  function build(t, S) {
    const a = t * Math.PI / 24;
    // 銀の受け皿
    S.cyl(0, 0, 0, 1.5, 17, 19, silverD);
    S.tube(0, 0, 1.5, 4, 20, 23, 3.5, 2.6, silver, (x, y, z, m, nx, ny, nz, inr) => (inr && nz > 0.5 ? silverL : m));
    // 台座と杯
    S.cyl(0, 0, 2.6, 5, 8, 6, silver);
    S.cyl(0, 0, 5, 7, 4.5, 4.5, silverD);
    S.ink(() => S.tube(0, 0, 7, 29, 9.5, 14.5, 1.8, 26.5, silver, (x, y, z, m, nx, ny, nz, inr) => {
      if (inr) {
        if (nz > 0.5) {
          const d = Math.hypot(x + 2, y - 2);
          if (Math.abs(d - 6 - Math.sin(Math.atan2(y, x) * 3 + a) * 1.5) < 1) return cream;
          return milk;
        }
        return silverD;
      }
      if (nz > 0.5) return silverL;
      const u = Math.atan2(y, x) * 13;
      if (z > 24.5 && z < 27.5) return Math.abs(((u + 99) % 5) - 2.5) < 1 ? silverD : silverL;
      if ((z > 22.8 && z < 24) || (z > 10.5 && z < 11.7)) return silverD;
      if (Math.abs(((u + 99) % 8) - 4) + Math.abs(z - 17) * 0.8 < 3.4) return Math.abs(((u + 99) % 8) - 4) + Math.abs(z - 17) * 0.8 < 1.6 ? silverD : silverL;
      return Math.abs(x - y + 9) < 1.6 ? silverL : m;
    }));
    // 浮かぶピスタチオとサフラン糸
    const bits = [[-5, 3], [2, -4], [4, 4], [-2, -2], [6, -1], [0, 7]];
    S.lift(2, () => bits.forEach((b, i) => S.ell(b[0] + Math.sin(a + i) * 0.7, b[1] + Math.cos(a + i) * 0.7, 26.8, 1.7, 1.4, 1, i % 3 === 2 ? nut : pist)));
    [[-7, -1], [1, 2], [-3, 7], [5, -6], [-1, -6]].forEach((b, i) => {
      const w = Math.sin(a * 2 + i * 1.7) * 1.3;
      S.path([[b[0], b[1], 28.2], [b[0] + 2 + w, b[1] - 1, 28.2], [b[0] + 3.5, b[1] - 3 + w, 28.2]], saffron, 8);
    });
    // 皿のアーモンドとサフラン
    S.ink(() => {
      S.ell(17, 3, 5.5, 4.5, 3, 2.4, almond);
      S.ell(12, 13, 5.5, 3, 4.5, 2.4, almond);
      S.ell(5, 18, 4.8, 3.2, 2.4, 1.8, nut);
    });
    S.line([15.5, 2.5, 8], [19, 3.5, 8], hex("#8a4e30"), 3);
    for (const s of [[-6, 17], [-10, 15], [-2, 18]]) S.path([[s[0], s[1], 3.5], [s[0] + 3, s[1] + 1, 4], [s[0] + 4, s[1] - 1, 3.5]], saffron, 4);
    S.steam([-6, 2, 34], 17, t, 0);
    S.steam([1, -3, 34], 20, t, 1);
    S.steam([5, 3, 32], 14, t, 2);
    S.tw(t, 10, [-3, 13, 25]);
    S.tw(t, 32, [-12, 17, 4]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    px.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_indian_kesar_badam_milk_iso;
},
function(){
const toy_plush_red_panda_iso = (() => {
  // ふさふさ縞尾が愛らしいレッサーパンダ人形　12fps・48コマ（2:1アイソメ立体）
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
  const fur = ramp("#d85a26", 0.55), furD = ramp("#a83c20"), dark = ramp("#4a2430", 0.55);
  const white = ramp("#fbf0e2", 0.38), cream = ramp("#f4cf94", 0.4), stripe = ramp("#8a4426");
  function build(t, S) {
    const a = t * Math.PI / 24;
    const b = Math.sin(a * 2), squash = b * 0.7;
    const hop = Math.max(0, b) * 1.2;
    // ふさふさの縞しっぽ（右側に立ち上がる）
    const w = Math.sin(a * 2 - 1.2) * 3;
    S.ink(() => S.chain([[2, -10, 5], [9, -13, 4], [15, -15 - w * 0.3, 8], [16 + w * 0.5, -16 - w * 0.5, 17], [13 + w, -13 - w, 25]], 5, 6.2, k => ((Math.floor(k * 7.5) % 2) ? cream : (k > 0.9 ? stripe : fur))));
    // 胴
    S.ell(-1, -1, 11 + squash * 0.5, 11.5, 11.5, 11 + squash, fur, (x, y, z, m) => (x + y > 5 && z < 17 ? dark : m));
    // 後ろ足（前へ投げ出す）
    S.ink(() => {
      for (const s of [[-6, 10], [10, -6]]) {
        S.ell(s[0], s[1], 4, 5.2, 5.2, 4, dark);
        const c = [s[0] + (s[0] > 0 ? 3.2 : 1.6), s[1] + (s[1] > 0 ? 3.2 : 1.6), 4.5];
        S.stamp(c, [".pp.", "pppp", "pppp", ".pp."], { p: hex("#d98a86") }, 5);
      }
    });
    // 前足
    S.ink(() => {
      for (const s of [[0, 9], [9, 0]]) S.chain([[s[0] * 0.75, s[1] * 0.75, 17 + hop], [s[0] + 1, s[1] + 1, 9 + hop]], 3.4, 3.8, dark);
    });
    // 頭
    const hz = 29 + hop + squash * 0.3;
    S.ink(() => S.grp(() => {
      const face = (x, y, z, m) => {
        const u = (x - y) * 0.707, v = (x + y) * 0.707, h = z - hz;
        if (v < 4) return m;
        if (Math.hypot(u, (h + 5) * 1.25) < 6.2) return white;
        if (Math.hypot((Math.abs(u) - 8.5) * 0.95, h + 3.5) < 4.2) return white;
        if (Math.hypot((Math.abs(u) - 5.8) * 0.9, (h - 5.2) * 1.4) < 2.7) return white;
        if (Math.abs(Math.abs(u) - 5.6 - (h < 0 ? -h * 0.4 : 0)) < 1.2 && h < 2 && h > -4.5) return furD;
        return m;
      };
      S.ell(0, 0, hz, 13.5, 13.5, 11.5, fur, face);
      S.ell(-6, 6, hz - 4, 6.5, 6.5, 5.5, fur, face);
      S.ell(6, -6, hz - 4, 6.5, 6.5, 5.5, fur, face);
    }));
    // 耳
    const ear = Math.round(Math.sin(a * 4) * 0.8);
    S.ink(() => {
      for (const s of [-1, 1]) {
        const c = [s * 8.5 - 1, -s * 8.5 - 1, hz + 11 + (s > 0 ? ear * 0.6 : -ear * 0.6)];
        S.grp(() => {
          const inside = (x, y, z, m) => (Math.hypot((x - y - (c[0] - c[1])) * 0.75, z - c[2] + 0.5) < 3.6 && x + y - c[0] - c[1] > 0 ? white : m);
          S.ell(c[0], c[1], c[2], 5, 5, 5.5, fur, inside);
          S.ell(c[0] + s * 1.6, c[1] - s * 1.6, c[2] + 3.6, 2.4, 2.4, 3.2, fur, inside);
        });
      }
    });
    const E = { k: hex("#251728"), w: hex("#ffffff"), p: hex("#f08a8a") };
    const blink = t >= 36 && t < 39;
    const eyeRows = blink ? ["...", "...", "kkk", "..."] : [".k.", "wkk", "kkk", "kkk"];
    S.stamp([5.5, 12.1, hz + 0.5], eyeRows, E, 8);
    S.stamp([12.1, 5.5, hz + 0.5], eyeRows, E, 8);
    S.ell(9.7, 9.7, hz - 3, 2.6, 2.6, 1.9, dark);
    S.stamp([11.6, 11.6, hz - 2], ["w."], E, 6);
    S.stamp([10, 10, hz - 6.5], ["k.k.k", ".k.k."], E, 8);
    // 縫い目
    for (let z = 4; z < 15; z += 3) S.stamp([7.6, 7.6, z], ["s", "s"], { s: hex("#8a6472") }, 8);
    S.tw(t, 6, [-14, 8, 38]);
    S.tw(t, 30, [8, -16, 40]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    px.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_plush_red_panda_iso;
},
function(){
const deco_porcelain_delft_windmill_iso = (() => {
  // 青と白の絵付けが繊細なオランダ陶器の風車像　12fps・48コマ（2:1アイソメ立体）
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
  const china = ramp("#f4f6fc", 0.38), chinaD = ramp("#d5dcf0", 0.4), cobalt = ramp("#2a52c0", 0.5), sky = ramp("#7ca4e8", 0.45);
  const gloss = flat("#ffffff");
  function build(t, S) {
    const a = t * Math.PI / 24;
    // 飾り台
    S.cyl(0, 0, 0, 3, 18, 19, china, (x, y, z, m, nx, ny, nz) => {
      if (nz > 0.5) { const d = Math.hypot(x, y); return d > 16 ? cobalt : d > 14.6 ? china : (Math.sin(x * 0.8) + Math.sin(y * 0.8) > 1.1 ? sky : china); }
      return z > 1 && z < 2.2 ? cobalt : m;
    });
    // 塔（絵付け入り）
    const paint = (x, y, z, m) => {
      const u = Math.atan2(y, x) * 11;
      if (z < 5) return cobalt;
      if (z > 26.5 && z < 28.5) return cobalt;
      if (Math.abs(x - y + 8) < 1.1 && z > 7) return gloss;
      // 扉
      if (Math.abs(u - 17.5) < 3 && z < 13 - Math.max(0, Math.abs(u - 17.5) - 1.5)) return Math.abs(u - 17.5) < 1.8 && z < 11.5 ? sky : cobalt;
      const wave = 8.5 + Math.sin(u * 0.8) * 1.5;
      if (Math.abs(z - wave) < 0.9) return cobalt;
      if (Math.hypot(((u + 99) % 9) - 4.5, z - 20) < 2.4) return Math.hypot(((u + 99) % 9) - 4.5, z - 20) < 1 ? china : cobalt;
      if (Math.abs(z - 16) < 0.6 || Math.abs(z - 24) < 0.6) return sky;
      return m;
    };
    S.ink(() => S.cyl(0, 0, 3, 32, 13, 8.5, china, paint));
    S.ink(() => {
      S.cyl(0, 0, 32, 34, 10.5, 10.5, cobalt);
      S.ell(0, 0, 34, 9, 9, 10, cobalt, (x, y, z, m) => {
        if (z < 34) return null;
        if (Math.abs(x - y + 6) < 1.2 && z > 37 && z < 41) return gloss;
        return (Math.floor(Math.atan2(y, x) * 4 + 20) % 2) && z < 37 ? china : m;
      });
      S.ball([0, 0, 45], 2, china);
    });
    // 羽根（左前の面で回る。4枚なので1周期で90度）
    const hub = [1, 13.5, 29];
    S.chain([[0, 7, 29], [1, 13, 29]], 2, 2, chinaD);
    const spin = t * Math.PI / 96 + 0.42;
    for (let k = 0; k < 4; k++) {
      S.rot(Ry(spin + k * Math.PI / 2), hub);
      S.ink(() => {
        S.box(hub[0], hub[1] + 0.5, hub[2] + 12, 0.8, 0.8, 10, cobalt);
        S.box(hub[0] + 3.4, hub[1], hub[2] + 14, 3.4, 0.7, 8.5, china, (x, y, z, m) => {
          const u = x - hub[0] - 3.4, v = z - hub[2] - 14;
          if (Math.abs(u) > 2.4 || Math.abs(v) > 7.4) return cobalt;
          return Math.abs(u) < 0.6 || ((v + 40) % 4) < 1.1 ? sky : china;
        });
      });
      S.end();
    }
    S.ink(() => S.ball([hub[0], hub[1] + 1.5, hub[2]], 3, cobalt));
    S.stamp([hub[0] - 0.5, hub[1] + 4.5, hub[2] + 1], ["ww", "w."], { w: hex("#ffffff") }, 4);
    S.tw(t, 4, [-4, 10, 20]);
    S.tw(t, 20, [-5, 5, 41]);
    S.tw(t, 36, [8, 16, 3]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    px.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_porcelain_delft_windmill_iso;
},
function(){
const mat_raw_kintsugi_gold_powder_iso = (() => {
  // 漆器を継ぐ純金粉が入った小さな紙包み　12fps・48コマ（2:1アイソメ立体）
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

  OY = 45;
  const washi = ramp("#f4ead6", 0.3), washiB = ramp("#ddceb4", 0.35), back = ramp("#e9dcc0", 0.35);
  const gold = ramp("#f0b820", 0.5), goldB = ramp("#ffd84c", 0.35), goldD = ramp("#c88a14"), lac = ramp("#38202c", 0.55), red = ramp("#b03430");
  const wood = ramp("#a85c34"), hair = ramp("#4a3030"), seamG = ramp("#ffcc30", 0.3);
  function build(t, S) {
    // 折り畳んだ和紙（開いた正方形）
    const fiber = (x, y, z, m) => {
      if (Math.abs(x - y) < 0.7 || Math.abs(x + y) < 0.7) return washiB;
      return (Math.floor(x) * 13 + Math.floor(y) * 7 + 999) % 31 === 0 ? washiB : m;
    };
    S.zpr(0, 1.6, [[-17, -17], [17, -17], [17, 17], [-17, 17]], washi, fiber);
    // 奥の二つの角は立ち上がった折り返し
    S.ink(() => {
      S.rot(Rz(Math.PI / 4), [0, 0, 0]);
      S.xpr(-24, -22.5, [[-11, 1], [11, 1], [0, 7]], back);
      S.end();
    });
    S.ink(() => {
      S.ypr(16, 17.6, [[-17, 1.6], [-3, 1.6], [-17, 7]], back);
      S.xpr(16, 17.6, [[-17, 1.6], [-3, 1.6], [-17, 7]], back);
    });
    S.zpr(1.6, 2.2, [[17, 17], [6, 17], [17, 6]], washiB);
    // 金泥粉の山
    const grain = (x, y, z, m) => {
      const h = (Math.floor(x * 1.1 + 40) * 29 + Math.floor(y * 1.1 + 40) * 53 + Math.floor(z * 1.2) * 17) % 19;
      if (h === Math.floor(t / 3) % 19) return flat("#fffbe0");
      if (h === 4 || h === 11) return goldD;
      return h === 8 || h === 15 ? goldB : m;
    };
    S.ink(() => S.grp(() => {
      S.cyl(0, 0, 1.6, 9, 12.5, 6, gold, grain);
      S.cyl(0, 0, 9, 14.5, 6, 1, gold, grain);
      S.ell(4, 6, 2.5, 7, 6, 3.6, gold, grain);
      S.ell(-6, 2, 2.5, 5.5, 5.5, 3, gold, grain);
    }));
    for (const p of [[13, 2], [11, 10], [2, 13], [-11, 10], [14, -6], [-4, 13]]) S.stamp([p[0], p[1], 2.2], ["g"], { g: hex("#e8a818") }, 3);
    // 継ぎ目が金の漆器のかけら
    S.ink(() => S.zpr(2, 6, [[-18, 11], [-11, 8], [-7, 16], [-14, 19]], lac, (x, y, z, m, nx, ny, nz) => {
      if (Math.abs(x + 12.5 + Math.sin(y * 0.9) * 1.6 + (y - 13) * 0.25) < 0.8) return seamG;
      if (nz > 0.5) return Math.abs(x + y - 1) < 3.5 ? red : m;
      return m;
    }));
    // 粉筆
    S.ink(() => {
      S.chain([[6, -13, 4], [13, -19, 19]], 1.3, 1.3, wood);
      S.chain([[5.6, -12.6, 4], [3.5, -10.6, 2.5]], 1.8, 0.8, hair);
      S.chain([[7, -14, 6], [7.8, -14.7, 8]], 1.8, 1.8, gold);
    });
    // 星屑のようなきらめき
    S.tw(t, 0, [0, 0, 16]);
    S.tw(t, 8, [-6, 5, 7]);
    S.tw(t, 16, [6, -3, 11]);
    S.tw(t, 24, [5, 9, 6]);
    S.tw(t, 32, [-2, -4, 19]);
    S.tw(t, 40, [10, 3, 8]);
    for (let i = 0; i < 6; i++) {
      const p = ((t + i * 8) % 48) / 48, q = S.scr(-5 + i * 2.2, 3 - (i % 3) * 3, 14 + p * 14);
      S.px(q[0] + Math.sin(p * 7 + i) * 3, q[1], hex(p < 0.55 ? "#ffd23c" : "#c88a14"));
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    px.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_raw_kintsugi_gold_powder_iso;
}
]);
