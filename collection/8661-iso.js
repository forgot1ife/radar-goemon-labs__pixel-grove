window.pixelBatch("8661-iso",[
function(){
const inst_greek_aulos_double_iso = (() => {
  // 二本の管を同時に吹く古代ギリシャの双管笛　12fps・48コマ（2:1アイソメ立体）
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

  OY = 61;
  const wood = ramp("#c07a3c", 0.55), woodD = ramp("#8a4a2a"), silver = ramp("#d8e0ee", 0.55), ivory = ramp("#f4e4c0", 0.4);
  const ribbon = ramp("#d03438"), marble = ramp("#cfcbd8", 0.42), vein = ramp("#a49db8");
  const hole = hex("#2a1420"), waveA = hex("#3aa8e8"), waveB = hex("#a8e4ff"), noteC = hex("#e8a020");
  function build(t, S) {
    const a = t * Math.PI / 24;
    // 大理石の小さな台
    const stone = (x, y, z, m) => (Math.abs(Math.sin(x * 0.35 + y * 0.6 + z) * 3 - (x - y) * 0.12) < 0.35 ? vein : m);
    S.cyl(3, 3, -5, -1, 14, 14, marble, stone);
    S.cyl(3, 3, -1, 1, 11.5, 11.5, marble, stone);
    // 二本の管（画面の左右へ開くV字）
    const bob = Math.sin(a * 2) * 0.8;
    const pipes = [{ e: [-12, 10, 35.5 + bob], s: -1 }, { e: [10, -12, 35.5 - bob], s: 1 }];
    for (const p of pipes) {
      const from = [3 + p.s * 1.6, 3 - p.s * 1.6, 5], e = p.e;
      const at = k => [from[0] + (e[0] - from[0]) * k, from[1] + (e[1] - from[1]) * k, from[2] + (e[2] - from[2]) * k];
      S.ink(() => {
        S.chain([from, e], 2.7, 3.2, k => ((k > 0.18 && k < 0.23) || (k > 0.82 && k < 0.87) || k > 0.965 ? silver : (k < 0.08 ? ivory : wood)));
        // 吹き口と先端の開き
        S.chain([at(-0.09), from], 1.3, 2.2, ivory);
        S.chain([at(1), at(1.035)], 3.3, 3.6, woodD);
      });
      for (let i = 0; i < 4; i++) {
        const q = at(0.36 + i * 0.115);
        S.stamp([q[0] + 2.2, q[1] + 2.2, q[2] + 1], ["kk", "kk"], { k: hole }, 4);
      }
      S.line([at(0.3)[0] + 3, at(0.3)[1] + 3, at(0.3)[2]], [at(0.78)[0] + 3, at(0.78)[1] + 3, at(0.78)[2]], woodD[2], -1);
    }
    for (const p of pipes) S.stamp([p.e[0] + (p.e[0] - 3) * 0.04, p.e[1] + (p.e[1] - 3) * 0.04, p.e[2] + 4.5], [".ss.", "skks", ".ss."], { k: hole, s: silver[3] }, 8);
    // 結び紐
    S.ink(() => {
      S.chain([[-1.5, 5.5, 10], [3, 7, 9], [7.5, 2, 10]], 1.5, 1.5, ribbon);
      const sw = Math.sin(a * 2 + 1);
      S.chain([[3, 8, 9], [3 + sw, 11, 4], [1 + sw * 2, 13, 1.5]], 1.3, 1.8, ribbon);
      S.chain([[4, 7.5, 9], [8 - sw, 9, 4], [11 - sw, 9, 1.5]], 1.3, 1.8, ribbon);
      S.ball([3.5, 8, 9.5], 2.2, ribbon);
    });
    // 音の波紋が左右交互にのぼる
    pipes.forEach((p, i) => {
      const k = ((t + i * 12) % 24) / 24;
      const c = S.scr(p.e[0], p.e[1], p.e[2] + 4);
      for (const d of [0, 0.5]) {
        const u = (k + d) % 1, r = 3 + u * 6, cy = c[1] - 1 - u * 7;
        for (let q = -1.05; q <= 1.06; q += 0.12) {
          const x = c[0] + Math.sin(q) * r, y = cy - Math.cos(q) * r * 0.6;
          S.px(x, y, u < 0.55 ? waveA : waveB);
          if (u < 0.55) S.under(x, y - 1, waveB);
        }
      }
    });
    // 中央に浮かぶ音符
    const n = S.scr(-1, -1, 38 + Math.sin(a * 3) * 2);
    [[0, 0], [1, 0], [0, 1], [1, 1], [-1, 1], [-1, 0], [2, -1], [2, -2], [2, -3], [2, -4], [2, -5], [2, -6], [3, -6], [4, -5], [5, -4], [2, 0]].forEach(d => S.px(n[0] + d[0] - 1, n[1] + d[1], noteC));
    S.tw(t, 8, [-12, 13, 39]);
    S.tw(t, 32, [13, -9, 39]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    px.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_greek_aulos_double_iso;
},
function(){
const bld_icelandic_turf_church_iso = (() => {
  // 草屋根と真っ白な木造正面が映える極北の小教会　12fps・48コマ（2:1アイソメ立体）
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
  const turf = ramp("#5ea23c", 0.55), turfB = ramp("#7cbc48"), turfD = ramp("#3f7a34"), white = ramp("#f4f2f6", 0.36), board = ramp("#cfccda", 0.4);
  const red = ramp("#d8323a"), stone = ramp("#8a8698"), win = ramp("#ffd45c", 0.3), dark = ramp("#4a3448"), bell = ramp("#f0b830", 0.5);
  function build(t, S) {
    const a = t * Math.PI / 24;
    const grass = (x, y, z, m) => {
      const h = (Math.floor(x * 0.8 + 40) * 31 + Math.floor(y * 0.8 + 40) * 17 + Math.floor(z * 0.9 + 9) * 47) % 13;
      return h < 2 ? turfB : h === 5 ? turfD : m;
    };
    // 地面と踏み石
    S.box(0, 0, -2, 16.5, 16.5, 2, turf, (x, y, z, m, nx, ny, nz) => {
      if (nz < 0.5) return z > -1.5 ? turfD : dark;
      if (Math.abs(x) < 4 && y > 10) return (Math.floor((y + x * 0.3) / 3) % 2) ? stone : board;
      return grass(x, y, z, m);
    });
    // 白い板壁
    const plank = (x, y, z, m, nx, ny) => {
      if (z < 2) return stone;
      const u = ny > 0.5 ? x : y;
      return ((u + 40) % 3) < 0.8 ? board : m;
    };
    S.box(0, -3, 8, 10, 13, 8, white, plank);
    S.ink(() => S.ypr(9, 11.5, [[-10, 0], [10, 0], [10, 15], [0, 26], [-10, 15]], white, plank));
    // 芝屋根
    S.ink(() => S.grp(() => {
      S.ypr(-17, 9.4, [[-13.5, 13], [-10, 12], [0, 23], [0, 30]], turf, grass);
      S.ypr(-17, 9.4, [[13.5, 13], [10, 12], [0, 23], [0, 30]], turf, grass);
    }));
    // 芝を積んだ側壁
    S.ink(() => {
      for (const s of [-1, 1]) S.ypr(-17, 8, [[s * 9, 0], [s * 15.5, 0], [s * 11.5, 13.5], [s * 9, 13]], turfD, (x, y, z, m) => (((z + 20) % 4) < 1 ? dark : grass(x, y, z, turf)));
    });
    // 白い破風の縁どり
    S.ink(() => {
      S.ypr(11, 13, [[-12, 14], [-10, 12.5], [0, 25], [0, 28.5]], red);
      S.ypr(11, 13, [[12, 14], [10, 12.5], [0, 25], [0, 28.5]], red);
    });
    // 扉（赤に白い十字）と窓
    S.ink(() => S.ypr(11.5, 12.5, [[-4.5, 0], [4.5, 0], [4.5, 11], [0, 15], [-4.5, 11]], red, (x, y, z) => {
      if ((Math.abs(x) < 0.8 && z > 3.5 && z < 11.5) || (Math.abs(z - 8.8) < 0.8 && Math.abs(x) < 2.8)) return white;
      return Math.abs(x) > 3.5 || z > 12.4 ? dark : red;
    }));
    for (const s of [-1, 1]) S.ypr(11.5, 12.2, [[s * 6, 6], [s * 9.6, 6], [s * 9.6, 12], [s * 6, 12]], win, (x, y, z) => (Math.abs(Math.abs(x) - 7.8) < 0.6 || Math.abs(z - 9) < 0.6 || z > 11.2 || z < 6.8 ? dark : win));
    S.ypr(11.5, 12.6, [[-2, 18], [0, 16.5], [2, 18], [2, 21], [0, 22.5], [-2, 21]], win, (x, y, z) => (Math.hypot(x, z - 19.5) > 1.7 ? red : win));
    // 小さな鐘楼
    S.ink(() => {
      S.box(0, 6, 28, 4.6, 4.6, 1.2, white);
      for (const d of [[-3.6, -3.6], [3.6, -3.6], [-3.6, 3.6], [3.6, 3.6]]) S.box(d[0], 6 + d[1], 32, 0.9, 0.9, 3.5, white);
      S.box(0, 6, 36, 4.8, 4.8, 0.9, white);
      S.grp(() => {
        for (let i = 0; i < 6; i++) { const r = 6 - i; S.box(0, 6, 37.3 + i * 1.2, r, r, 0.75, red); }
      });
      S.box(0, 6, 46, 0.6, 0.6, 2.6, white);
      S.box(0, 6, 46.8, 2, 0.6, 0.6, white);
    });
    const sw = Math.round(Math.sin(a * 2) * 1.6);
    S.lift(8, () => {
      S.cyl(sw * 0.5, 6 - sw * 0.5, 30.5, 34, 2.6, 1.2, bell);
      S.ball([sw * 0.9, 6 - sw * 0.9, 29.8], 0.9, dark);
    });
    // 屋根と地面の草が北風にそよぐ
    const blade = (p, i, h) => {
      const k = Math.sin(a * 2 - (p[0] - p[1]) * 0.16 + i) * 1.8;
      S.line(p, [p[0] + k * 0.6 + 0.4, p[1] - k * 0.6 - 0.4, p[2] + h], i % 2 ? turfB[3] : turf[1], 4);
    };
    for (let i = 0; i < 8; i++) {
      const y = -15 + i * 3.4;
      blade([0, y, 29.6], i, 3);
      blade([-9 - (i % 3), y + 1, 19 - (i % 3) * 1.4], i + 3, 3);
      blade([9 + (i % 3), y, 19 - (i % 3) * 1.4], i + 5, 3);
    }
    [[-14, 14], [-9, 15], [10, 15], [15, 11], [15, 3], [-6, 14], [7, 13]].forEach((p, i) => {
      blade([p[0], p[1], 0], i, 4);
      blade([p[0] + 1, p[1] - 1, 0], i + 1, 3);
    });
    S.stamp([11, 14, 2], [".w.", "wyw", ".w."], { w: hex("#ffffff"), y: hex("#f0b830") }, 6);
    S.stamp([-11, 14, 2], [".w.", "wyw", ".w."], { w: hex("#ffffff"), y: hex("#f0b830") }, 6);
    S.tw(t, 12, [2.6, 9, 34]);
    S.tw(t, 34, [-8, 13, 11]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    px.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_icelandic_turf_church_iso;
},
function(){
const eq_amber_fossil_hammer_iso = (() => {
  // 巨大な琥珀塊を鉄枠で抱えた古代の戦槌　12fps・48コマ（2:1アイソメ立体）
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

  OY = 62;
  const amber = ramp("#f09a14", 0.5), amberL = flat("#ffc83c"), amberH = flat("#ffe68a"), amberD = ramp("#c46410", 0.45);
  const iron = ramp("#7c829c", 0.6), steel = ramp("#c4cce0", 0.55), leather = ramp("#8a4a2c"), strap = ramp("#c4884c"), fern = flat("#5a5a14"), fern2 = flat("#86741c");
  const gem = ramp("#e8b038");
  function build(t, S) {
    const a = t * Math.PI / 24;
    const turn = Math.sin(a) * 0.14 - 0.1;
    const zc = 37 + Math.sin(a * 2) * 0.6;
    S.rot(Rz(turn), [0, 0, 0]);
    // 柄
    S.ink(() => {
      S.cyl(0, 0, -5, 0, 4.2, 4.6, iron);
      S.cyl(0, 0, 0, 2.5, 3.4, 3.4, steel);
      S.cyl(0, 0, 2.5, 23, 2.8, 2.8, leather, (x, y, z) => (((z + Math.atan2(y, x) * 2.2 + 40) % 4) < 1.2 ? strap : leather));
      S.cyl(0, 0, 23, 26, 4.4, 4.4, steel);
    });
    // 琥珀の塊（中にシダの葉が透ける）
    const pulse = Math.sin(a * 2);
    const inside = (x, y, z, m, nx, ny) => {
      const u = Math.abs(ny) > 0.5 ? x : -y, v = z - zc;
      const stemU = v * 0.45 - 0.5;
      if (Math.abs(u - stemU) < 0.8 && Math.abs(v) < 8.5) return fern;
      for (let k = -6; k <= 6; k += 3.4) {
        const du = u - (k * 0.45 - 0.5), dv = v - k, len = 5.5 - Math.abs(k) * 0.35;
        if (Math.abs(du) < len && Math.abs(dv - Math.abs(du) * 0.55) < 0.8) return Math.abs(du) > len - 1.6 ? fern2 : fern;
      }
      const d = Math.hypot(u * 0.8, v);
      if (u < -6 && v > 3 && u + v * 0.3 < -5.5) return amberH;
      if (d < 6.5 + pulse * 1.6) return amberL;
      return d > 11 ? amberD : m;
    };
    const topFace = (x, y, z, m, nx, ny, nz) => (nz > 0.5 ? (Math.abs(x - y * 0.6 + 4) < 1.3 ? amberH : amberL) : inside(x, y, z, m, nx, ny, nz));
    S.ink(() => S.box(0, 0, zc, 12, 10, 11, amber, topFace));
    // 四隅をつかむ鉄の爪と上下の帯
    const shine = (x, y, z, m) => (Math.abs(z - zc - ((t % 24) * 2 - 24)) < 1.2 ? steel : m);
    S.ink(() => S.grp(() => {
      S.box(0, 0, zc - 12.2, 13.5, 11.5, 1.8, iron, shine);
      for (const s of [-1, 1]) for (const f of [-1, 1]) {
        S.box(s * 12, f * 10, zc - 4, 1.6, 1.6, 9, iron, shine);
        S.box(s * 10.4, f * 10, zc + 6, 3, 1.6, 1.4, steel);
        S.box(s * 12, f * 8.4, zc + 6, 1.6, 3, 1.4, steel);
      }
    }));
    S.ink(() => {
      S.box(0, 0, zc + 11.8, 6, 5, 1.2, iron, shine);
    });
    S.ink(() => {
      S.cyl(0, 0, zc + 13, zc + 15, 3.2, 3.2, steel);
      S.ball([0, 0, zc + 16.5], 2.2, gem);
    });
    S.tw(t, 4, [13, 11, zc + 7]);
    S.tw(t, 20, [-7, 10, zc + 7]);
    S.tw(t, 36, [3.4, 3.4, 24]);
    S.end();
    // 琥珀からこぼれる暖かな光の粒
    for (let i = 0; i < 7; i++) {
      const p = ((t + i * 7) % 48) / 48, q = i * 2.4, r = 20 + p * 3;
      const c = S.scr(Math.cos(q) * r * 0.8, Math.sin(q) * r * 0.8, zc - 10 + p * 18 + (i % 3) * 3);
      const col = hex(p < 0.5 ? "#ffb428" : "#e8861c");
      S.under(c[0], c[1], col);
      if (p > 0.2 && p < 0.6) { S.under(c[0] + 1, c[1], col); S.under(c[0], c[1] + 1, col); }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    px.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return eq_amber_fossil_hammer_iso;
},
function(){
const nat_skeleton_flower_diphylleia_iso = (() => {
  // 雨に濡れると花弁が透明になるサンカヨウ　12fps・48コマ（2:1アイソメ立体）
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
  const leaf = ramp("#2f8a46", 0.55), leafB = ramp("#54ae54"), vein = ramp("#9cd470"), stem = ramp("#5f9838");
  const petal = ramp("#f8f8ff", 0.3), glass = ramp("#b4e4ee", 0.3), glassV = ramp("#eefcff", 0.2), rim = ramp("#7cc0d8", 0.3);
  const yellow = ramp("#f4cc30"), green = ramp("#a4c83c");
  const drop = hex("#8ee0ff"), dropW = hex("#ffffff"), dropD = hex("#3a9ccc");
  function build(t, S) {
    const a = t * Math.PI / 24;
    // ぎざぎざの大きな葉
    const leafAt = (cx, cy, z, R, turn) => {
      const pts = [];
      for (let i = 0; i < 16; i++) {
        const q = i * Math.PI / 8 + turn, r = R * (i % 2 ? 0.82 : 1) * (i === 8 ? 0.45 : 1);
        pts.push([cx + Math.cos(q) * r, cy + Math.sin(q) * r]);
      }
      const pat = (x, y, h, m) => {
        const th = Math.atan2(y - cy, x - cx) - turn, d = Math.hypot(x - cx, y - cy);
        const k = ((th + 12.566) % 0.785) - 0.39;
        if (d < R * 0.82 && Math.abs(k * d) < 0.65) return vein;
        return Math.cos(th * 1.0 + 1.2) > 0.2 ? leafB : m;
      };
      S.ink(() => S.grp(() => {
        for (let i = 0; i < 16; i++) S.zpr(z, z + 1.8, [[cx, cy], pts[i], pts[(i + 1) % 16]], leaf, pat);
      }));
    };
    leafAt(-2, 2, 2, 21, 0.55);
    leafAt(8, -8, 8, 12.5, -0.9);
    S.chain([[0, 0, -10], [-1, 1, 0], [0, 0, 6]], 2, 1.8, stem);
    // 花（雨を受けた花びらほど硝子のように透ける）
    const flower = (cx, cy, z, R, phase, turn) => {
      S.chain([[0, 0, 4], [cx * 0.7, cy * 0.7, z - 4], [cx, cy, z]], 1.3, 1.1, stem);
      const clear = (Math.sin(a - phase) + 1) / 2;
      for (let i = 0; i < 6; i++) {
        const q = i * Math.PI / 3 + turn;
        const c = Math.cos(q), s = Math.sin(q);
        const local = Math.max(0, Math.min(1, clear * 1.5 - ((i * 5) % 6) * 0.08));
        const px0 = cx + c * R * 0.62, py0 = cy + s * R * 0.62;
        S.ink(() => S.ell(px0, py0, z + 1 + (i % 2) * 0.6, R * 0.56, R * 0.56, R * 0.27, petal, (x, y, h, m) => {
          const u = (x - px0) * c + (y - py0) * s, v = -(x - px0) * s + (y - py0) * c;
          const edgeD = Math.hypot(u, v) / (R * 0.56);
          if (local < 0.3) return Math.abs(v) < 0.5 && u < 1 ? glass : petal;
          const lineV = Math.abs(v) < 0.55 || Math.abs(Math.abs(v) - u * 0.55 - 1.6) < 0.5;
          if (edgeD > 0.88) return local > 0.65 ? rim : glass;
          if (lineV) return glassV;
          const cell = (Math.floor(x) + Math.floor(y)) & 1;
          if (local > 0.65) return cell ? null : glass;
          return cell ? glass : petal;
        }));
      }
      S.ink(() => {
        S.ball([cx, cy, z + 2.4], R * 0.3, green);
        for (let i = 0; i < 6; i++) {
          const q = i * Math.PI / 3 + turn + 0.52;
          S.ball([cx + Math.cos(q) * R * 0.42, cy + Math.sin(q) * R * 0.42, z + 3.4], 1.35, yellow);
        }
      });
    };
    flower(-3, 9, 14, 11, 0.6, 0.3);
    flower(-9, -8, 31, 9, 2.6, 0.8);
    flower(10, -5, 22, 8.5, 4.4, 0);
    // 雨粒と波紋
    const drops = [[-3, 10, 16, 0], [-9, -8, 34, 16], [10, -5, 24, 32], [8, 13, 5, 8], [-15, 8, 5, 40], [13, -11, 11, 24]];
    drops.forEach(d => {
      const k = (t - d[3] + 48) % 24;
      const c = S.scr(d[0], d[1], d[2]);
      if (k < 10) {
        const y = c[1] - (10 - k) * 2.4;
        if (y > 3) { S.px(c[0], y, drop); S.px(c[0], y - 1, drop); S.px(c[0], y - 2, dropD); S.px(c[0] - 1, y, dropD); S.px(c[0] + 1, y, dropD); S.px(c[0], y + 1, dropD); }
      } else if (k < 16) {
        const r = 1 + (k - 10) * 0.8;
        S.px(c[0] - r, c[1], dropW); S.px(c[0] + r, c[1], dropW); S.px(c[0] - r, c[1] - r * 0.6, drop); S.px(c[0] + r, c[1] - r * 0.6, drop); S.px(c[0], c[1] - r, dropW);
      }
    });
    // 葉にのった水玉
    for (const b of [[9, 14, 5], [-16, 11, 5], [15, -11, 11]]) S.stamp(b, [".dd.", "dwbd", "dbbd", ".dd."], { d: dropD, w: dropW, b: drop }, 6);
    S.tw(t, 10, [-8, 13, 20]);
    S.tw(t, 28, [-9, -8, 37]);
    S.tw(t, 42, [14, -6, 27]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    px.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_skeleton_flower_diphylleia_iso;
},
function(){
const mon_honeycomb_golem_iso = (() => {
  // 黄金の六角巣板で体が組まれた丸い蜂蜜精　12fps・48コマ（2:1アイソメ立体）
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
  const comb = ramp("#f4b41c", 0.55), cell = ramp("#d88a10", 0.55), wax = ramp("#ffd860", 0.4), honey = ramp("#e8920c", 0.45);
  const cheek = hex("#f0643c"), shineC = hex("#fff6c0"), lineC = ramp("#9c5a0c");
  // 六角の巣房。境目は濃く、内側は少しくぼませる
  const hexPat = (u, v, m) => {
    const w = 7.2, h = 6.24;
    let best = 99, next = 99;
    const row = Math.round(v / h);
    for (let j = row - 1; j <= row + 1; j++) {
      const off = (j & 1) * w / 2, col = Math.round((u - off) / w);
      for (let i = col - 1; i <= col + 1; i++) {
        const d = Math.hypot(u - i * w - off, v - j * h);
        if (d < best) { next = best; best = d; } else if (d < next) next = d;
      }
    }
    if (next - best < 1.25) return lineC;
    return best < 1.7 ? cell : m;
  };
  function build(t, S) {
    const a = t * Math.PI / 24;
    const b = Math.sin(a * 2);
    const sq = -b * 1.3, up = Math.max(0, b) * 2.4;
    const cz = 20 + up - sq * 0.5;
    // 足元の蜜だまり
    S.cyl(1, 1, -2, -0.4, 12, 11, honey, (x, y, z, m) => (Math.hypot(x - 5, y - 8) < 2.5 ? wax : m));
    // 足
    S.ink(() => {
      for (const s of [[-6, 9], [9, -6]]) S.cyl(s[0], s[1], 0, 8 + up, 4.8, 4.4, comb, (x, y, z, m) => (z > 5.6 + up || z < 1.4 ? cell : m));
    });
    // 体
    const skin = (x, y, z, m) => {
      const th = Math.atan2(y, x) - Math.PI / 4, u = th * 14, v = z - cz;
      if ((x + y) * 0.707 > 8 && Math.hypot(u * 0.95, (v + 0.8) * 1.3) < 8.8) return wax;
      return hexPat(u + 3.6, v, m);
    };
    S.ink(() => S.ell(0, 0, cz, 14 + sq * 0.6, 14 + sq * 0.6, 13 - sq, comb, skin));
    // 両腕（六角の巣ブロック）
    const wave = Math.sin(a * 2 + 1) * 2.5;
    for (const s of [-1, 1]) {
      const hx0 = s * -13, hy0 = s * 13, z = cz - 4 + s * wave;
      S.ink(() => S.grp(() => {
        S.zpr(z - 4.5, z + 4.5, [0, 1, 2, 3, 4, 5].map(i => [hx0 + Math.cos(i * Math.PI / 3 + 0.26) * 5, hy0 + Math.sin(i * Math.PI / 3 + 0.26) * 5]), comb, (x, y, h, m) => {
          const d = Math.hypot(x - hx0, y - hy0);
          return h > z + 3.8 ? (d < 2.4 ? cell : wax) : m;
        });
      }));
    }
    for (const s of [-1, 1]) S.chain([[s * -7, s * 7, cz - 1], [s * -12, s * 12, cz - 4 + s * wave]], 3, 2.6, cell);
    // 頭の上のとろり蜜
    const top = cz + 13 - sq;
    S.ink(() => S.grp(() => {
      S.ell(0, 0, top - 1.2, 7, 7, 2.4, honey);
      const drips = [[-0.45, 7], [2.05, 8], [-1.5, 4]];
      drips.forEach((d, i) => {
        const q = d[0], len = d[1] + Math.sin(a * 2 + i * 2) * 1.4;
        const at = (r, z) => [Math.cos(q) * r, Math.sin(q) * r, z];
        S.chain([at(7, top - 0.5), at(11, top - 2.6), at(13.4 + sq * 0.6, top - len)], 2.4, 1.3, honey);
        S.ball(at(13.6 + sq * 0.6, top - len - 0.6), 1.9, honey);
      });
    }));
    S.ink(() => S.grp(() => {
      S.ball([0, 0, top + 2.6], 3.2, comb);
      S.chain([[0, 0, top + 4], [1.5, -1.5, top + 7.5], [3.5, -3.5, top + 7]], 1.4, 1, honey);
    }));
    S.stamp([-3, 2, top + 2.4], ["ww", "w."], { w: shineC }, 10);
    // にっこり瞬く目と口
    const happy = b > 0.55 || (t >= 40 && t < 44);
    const E = { k: hex("#3a1c20"), w: hex("#ffffff") };
    const eye = happy ? [".....", ".kkk.", "k...k", "....."] : [".kk.", "kwkk", "kkkk", ".kk."];
    S.stamp([6, 12.6, cz + 1.5], eye, E, 9);
    S.stamp([12.6, 6, cz + 1.5], eye, E, 9);
    S.stamp([10.1, 10.1, cz - 3], b > 0.55 ? ["kkkkk", "krrrk", ".kkk."] : ["k...k", ".kkk."], { k: E.k, r: cheek }, 9);
    S.stamp([3.6, 13.4, cz - 2.5], ["ppp", "ppp"], { p: cheek }, 9);
    S.stamp([13.4, 3.6, cz - 2.5], ["ppp", "ppp"], { p: cheek }, 9);
    // 蜜のしずくときらめき
    const k = (t % 24) / 24;
    if (k < 0.8) {
      const q = S.scr(Math.cos(1.75) * 16, Math.sin(1.75) * 16, top - 13 - k * k * 14);
      S.px(q[0], q[1] - 1, honey[1]); S.px(q[0], q[1], honey[3]); S.px(q[0] - 1, q[1], honey[2]); S.px(q[0] + 1, q[1], honey[1]); S.px(q[0], q[1] + 1, honey[1]);
    }
    S.tw(t, 4, [-8, 10, cz + 8]);
    S.tw(t, 20, [12, -12, cz + 10]);
    S.tw(t, 34, [8, 14, cz - 8]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    px.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_honeycomb_golem_iso;
},
function(){
const char_umbrella_craftsman_iso = (() => {
  // 竹骨に色和紙を丁寧に貼る和傘職人　12fps・48コマ（2:1アイソメ立体）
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
  const indigo = ramp("#2e3c74", 0.55), indigoL = ramp("#4a60a0"), obi = ramp("#b8a078"), skin = ramp("#f6c49c", 0.35);
  const hair = ramp("#37303e", 0.55), red = ramp("#e0362e"), redB = ramp("#f4603c"), redD = ramp("#a81c2c");
  const bamboo = ramp("#d8b060"), wood = ramp("#9a5c34"), mat = ramp("#b8b06c", 0.4), matD = ramp("#8a8448"), paste = ramp("#f4eedc", 0.35), pot = ramp("#e8e4ee", 0.4);
  function build(t, S) {
    const a = t * Math.PI / 24;
    // 畳の敷物
    S.box(0, 0, -1.5, 17, 17, 1.5, mat, (x, y, z, m, nx, ny, nz) => {
      if (Math.abs(x) > 15 || Math.abs(y) > 15) return indigoL;
      if (nz < 0.5) return matD;
      return ((Math.floor((y + 40) / 3)) % 2 && (Math.floor(x + 40) % 2)) ? matD : m;
    });
    // 和傘（手前上を向けて、軸を中心にくるりと回る）
    const hub = [5, -7, 21];
    const spin = Math.sin(a) * 0.55;
    const tilt = mul(Rz(-Math.PI / 4 + 0.15), Rx(-0.85));
    S.rot(tilt, [0, 0, 0], hub);
    const paper = (x, y, z, m) => {
      const r = Math.hypot(x, y), th = Math.atan2(y, x) + spin;
      const k = ((th * 16 / (Math.PI * 2)) % 1 + 2) % 1;
      if (r > 14.8) return redD;
      if (r < 3.2) return hair;
      if (k < 0.13) return r > 13.2 ? bamboo : redD;
      if (Math.abs(r - 10.4) < 0.8) return paste;
      return (Math.floor(th * 16 / (Math.PI * 2) + 32) % 2) ? redB : red;
    };
    S.ink(() => S.ell(0, 0, 0, 16.2, 16.2, 6.5, red, (x, y, z, m) => (z < -0.2 ? null : paper(x, y, z, m))));
    S.cyl(0, 0, 5.5, 9.5, 1.8, 1.4, hair);
    for (let i = 0; i < 16; i++) {
      const q = i * Math.PI / 8 - spin;
      S.ball([Math.cos(q) * 16, Math.sin(q) * 16, 0.5], 0.8, bamboo);
    }
    S.end();
    // 傘の柄
    S.chain([[5, -7, 19], [2, -2, 3]], 1.2, 1.2, wood);
    // 職人（正座）
    const cx = -6, cy = 7;
    S.ink(() => S.grp(() => {
      S.ell(cx + 1, cy + 1, 4, 10.5, 10.5, 4.5, indigo);
      S.ell(cx + 4, cy - 1, 3.5, 7, 6, 3.5, indigo);
    }));
    const kimono = (x, y, z, m) => {
      const u = (x - cx) - (y - cy), v = x - cx + y - cy;
      if (z > 9 && z < 12.5) return obi;
      if (v > 3 && z > 12.5) {
        const w = (z - 12.5) * 0.55;
        if (Math.abs(u) < w - 1) return skin;
        if (Math.abs(u) < w + 0.8) return indigoL;
      }
      return ((Math.floor(x) * 3 + Math.floor(z) * 5 + 99) % 17 === 0) ? indigoL : m;
    };
    S.ink(() => S.cyl(cx, cy, 6, 21, 7.6, 5.4, indigo, kimono));
    // 頭（眼鏡と結い髪）
    const nod = Math.sin(a * 2) * 0.5;
    const hz = 28 + nod;
    S.ink(() => S.grp(() => {
      S.ell(cx, cy, hz, 8, 8, 8, skin, (x, y, z, m) => {
        const v = (x - cx + y - cy) * 0.707, h = z - hz, u = (x - cx - y + cy) * 0.707;
        if (h > 3.8 - Math.abs(u) * 0.1 || v < -0.5 || (Math.abs(u) > 6.3 && h > -2)) return hair;
        return m;
      });
      S.ball([cx - 2, cy - 2, hz + 9], 3.4, hair);
    }));
    const G = { g: hex("#3a2838"), w: hex("#d4f0ff"), k: hex("#251728"), p: hex("#e8847c") };
    const look = [".ggg.", "gwkwg", "gwkwg", ".ggg."];
    S.stamp([cx + 2.6, cy + 7.4, hz - 0.5], look, G, 8);
    S.stamp([cx + 7.4, cy + 2.6, hz - 0.5], look, G, 8);
    S.stamp([cx + 5.6, cy + 5.6, hz - 0.5], ["gg"], G, 8);
    S.stamp([cx + 5.4, cy + 5.4, hz - 4.6], ["kk"], G, 8);
    S.stamp([cx + 1.6, cy + 7.6, hz - 3], ["pp"], G, 8);
    S.stamp([cx + 7.6, cy + 1.6, hz - 3], ["pp"], G, 8);
    // 袖と手、糊の筆
    const dab = Math.sin(a * 4);
    const hand = [5 + dab, 3 - dab, 17 + dab * 1.2];
    S.ink(() => {
      S.chain([[cx + 5, cy - 4, 18], [cx + 7, cy - 4, 13], [hand[0] - 2, hand[1] + 0.5, hand[2] - 1]], 3.2, 3, indigo);
      S.ball(hand, 2.2, skin);
    });
    S.ink(() => {
      S.chain([[hand[0] - 1, hand[1] + 1, hand[2] - 1], [hand[0] + 4.5, hand[1] - 3.5, hand[2] + 5]], 0.9, 0.9, bamboo);
      S.ball([hand[0] + 5.3, hand[1] - 4.2, hand[2] + 6], 1.7, paste);
    });
    S.ink(() => S.chain([[cx - 4, cy + 5, 18], [cx - 1, cy + 9, 11], [cx + 5, cy + 8, 8]], 3.2, 2.8, indigo));
    S.ball([cx + 6.5, cy + 7.5, 8], 2.2, skin);
    // 糊壺
    S.ink(() => S.tube(9, 8, 0, 7, 4.2, 5, 1.4, 5.5, pot, (x, y, z, m, nx, ny, nz, inr) => (inr ? paste : (Math.abs(z - 3.5) < 1 ? indigoL : m))));
    S.tw(t, 10, [9, -3, 36]);
    S.tw(t, 34, [15, -9, 24]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    px.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_umbrella_craftsman_iso;
},
function(){
const daily_glass_cruet_vinegar_spray_iso = (() => {
  // 細霧で油を吹きかける銀蓋のオイルスプレー瓶　12fps・48コマ（2:1アイソメ立体）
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

  OY = 60;
  const glass = ramp("#cfe8ee", 0.35), glassD = ramp("#98bcc8", 0.4), oil = ramp("#e8b81c", 0.45), oilL = ramp("#ffdc48", 0.3);
  const silver = ramp("#c4ccdc", 0.6), steel = ramp("#8890a8", 0.55), white = flat("#ffffff"), label = ramp("#f6efd8", 0.3);
  const olive = ramp("#6a8a30", 0.55), oliveD = ramp("#4a3858"), leaf = ramp("#4f8a3c"), twig = ramp("#8a6038"), board = ramp("#c8905c", 0.45);
  function build(t, S) {
    const a = t * Math.PI / 24;
    const p = t % 24;
    const press = p >= 4 && p < 12 ? [1, 2, 3, 3, 3, 2, 1, 0.5][p - 4] : 0;
    // 木の台
    S.cyl(2, 2, -2.5, 0, 16.5, 16.5, board, (x, y, z, m, nx, ny, nz) => (nz > 0.5 && Math.abs(Math.hypot(x - 8, y - 14) % 4.4 - 2) < 0.45 ? twig : m));
    // ガラス瓶
    const level = 22 + Math.sin(a * 2) * 0.4;
    const body = (x, y, z, m) => {
      const u = x - y;
      if (u > -10 && u < -7 && z > 3 && z < 28) return white;
      if (u > 10.5 && u < 12 && z > 4 && z < 26) return white;
      if (z < 2) return glassD;
      if (z > level) return m;
      if (z > level - 1.4) return oilL;
      for (let i = 0; i < 3; i++) {
        const h = 3 + ((t / 48 + i / 3) % 1) * 18;
        if (Math.hypot(u - [3, 6, -3][i], z - h) < 1.1) return oilL;
      }
      return oil;
    };
    S.ink(() => {
      S.cyl(0, 0, 0, 30, 9.5, 9.5, glass, body);
      S.ell(0, 0, 30, 9.5, 9.5, 5, glass, (x, y, z, m) => (z < 30 ? null : (x - y > -9 && x - y < -6 ? white : m)));
      S.cyl(0, 0, 32, 38, 4.6, 4.2, glass, (x, y, z, m) => (Math.abs(x - y + 3) < 1 ? white : (z < 35 ? glassD : m)));
    });
    S.line([0.5, 0.5, 4], [3, 3, 34], hex("#c89018"), 16);
    // ラベル
    S.cyl(0, 0, 7, 17, 9.9, 9.9, label, (x, y, z, m) => {
      const u = x - y, v = z - 12;
      if (x + y < 3 || Math.abs(u) > 8.5) return null;
      if (Math.hypot((u - 1) * 0.9, (v - u * 0.25) * 2) < 4.6) return Math.abs(v - u * 0.25) < 0.5 ? oilL : leaf;
      return Math.abs(v) > 3.8 ? olive : label;
    });
    // 銀の噴射ノズル
    S.ink(() => {
      S.cyl(0, 0, 37, 41, 6, 6, silver, (x, y, z, m) => ((Math.floor(Math.atan2(y, x) * 9 + 40) % 2) ? steel : m));
      S.cyl(0, 0, 41, 45 - press, 2.2, 2.2, steel);
    });
    S.ink(() => S.grp(() => {
      S.box(0, 0, 47.5 - press, 4.4, 4.4, 2.8, silver);
      S.box(-4.5, 4.5, 47.5 - press, 1.8, 1.8, 1.6, steel);
    }));
    S.stamp([4.4, 4.4, 47.5 - press], ["w", "w"], { w: hex("#ffffff") }, 5);
    // 黄金の細霧（画面の左手へ）
    if (p >= 5 && p < 18) {
      const k = (p - 5) / 13, s = S.scr(-6.5, 6.5, 44.5);
      for (let i = 0; i < 46; i++) {
        const r = ((i * 37) % 46) / 46, spread = ((i * 17) % 23) / 23 - 0.5;
        const d = 2 + (r * 0.6 + k * 0.7) * 17;
        if (k > 0.55 && i % 3 === 0) continue;
        if (d > k * 30 + 4) continue;
        const x = s[0] - d, y = s[1] + spread * d * 0.95 + k * k * 4;
        S.px(x, y, hex(i % 5 === 0 ? "#fff4a8" : i % 2 ? "#f0b818" : "#c89010"));
        if (i % 7 === 0 && k < 0.6) { S.px(x - 1, y, hex("#ffe058")); S.px(x, y - 1, hex("#ffe058")); }
      }
    }
    // オリーブの小枝と実
    S.ink(() => S.chain([[17, -5, 1], [13, 4, 2], [8, 14, 1.5]], 0.9, 0.9, twig));
    for (const l of [[15.5, 1, 2, 5, 2.4], [10, 6, 3, 2.4, 5], [13, 12, 1.5, 5, 2.4], [14, -7, 3, 2.4, 4.5]]) S.ink(() => S.ell(l[0], l[1], l[2], l[3], l[4], 1.3, leaf));
    for (const o of [[13, 7, 4, olive], [7, 15, 3, oliveD], [2, 17.5, 3, olive]]) {
      S.ink(() => S.ell(o[0], o[1], o[2], 3.2, 3.2, 3.4, o[3]));
      S.stamp([o[0], o[1] + 1, o[2] + 3], ["w"], { w: hex("#e8f0b0") }, 8);
    }
    S.tw(t, 14, [-4, 9, 28]);
    S.tw(t, 34, [3, -3, 50]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    px.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_glass_cruet_vinegar_spray_iso;
},
function(){
const fx_firefly_lantern_spiral_iso = (() => {
  // 若緑の蛍火が螺旋を描いて集まる夜の光効果　12fps・48コマ（2:1アイソメ立体）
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

  OY = 48;
  const g1 = hex("#eaff7a"), g2 = hex("#a8e030"), g3 = hex("#5ea824"), g4 = hex("#3c7a2c");
  function build(t, S) {
    const a = t * Math.PI / 24;
    const pulse = Math.sin(a * 4);
    const cz = 16;
    // 中央の温かな光玉（明るさを重ねた円）
    const o = S.scr(0, 0, cz);
    const R = 8.6 + pulse * 0.9;
    for (let y = -11; y <= 11; y++) for (let x = -11; x <= 11; x++) {
      const d = Math.hypot(x, y), h = Math.hypot(x + 2.5, y + 2.5);
      if (d > R) continue;
      S.px(o[0] + x, o[1] + y, d > R - 1 ? g3 : h < R * 0.36 ? hex("#ffffff") : h < R * 0.68 ? hex("#fbffc8") : h < R * 1.02 ? g1 : g2);
    }
    // まわりのにじみと放射光
    const r0 = 16 + pulse * 1.2;
    for (let y = -18; y <= 18; y++) for (let x = -18; x <= 18; x++) {
      const d = Math.hypot(x, y);
      if (d < r0 - 2 && ((x + y) & 1) === 0) S.under(o[0] + x, o[1] + y, d < r0 - 4 ? g1 : g2);
      else if (d >= r0 - 2 && d < r0 && (x & 1) === 0 && (y & 1) === 0) S.under(o[0] + x, o[1] + y, g2);
    }
    for (let i = 0; i < 8; i++) {
      const q = i * Math.PI / 4 + a * 0.5, len = 19 + (i % 2) * 3 + pulse * 2;
      for (let r = 16; r < len; r++) S.under(o[0] + Math.cos(q) * r, o[1] + Math.sin(q) * r, r < 18 ? g1 : g2);
    }
    // 地面に映る淡い螺旋
    for (let i = 0; i < 150; i++) {
      const k = i / 150, r = 23 * (1 - k * 0.7), q = k * Math.PI * 3.5 + a;
      if (i % 3) continue;
      const s = S.scr(Math.cos(q) * r, Math.sin(q) * r, -7);
      S.under(s[0], s[1], k < 0.5 ? g4 : g3);
    }
    // 螺旋を描いて集まる蛍
    const path = p => {
      const r = 23 - 16 * p, q = p * Math.PI * 2.5;
      return [r, q];
    };
    for (let n = 0; n < 12; n++) {
      const p = (t / 48 + n / 12) % 1, lane = (n * 5) % 12;
      const at = v => {
        const [r, q] = path(v);
        const th = q + n * Math.PI * 2 / 3;
        return [Math.cos(th) * r, Math.sin(th) * r, -4 + v * 19 + Math.sin(v * 9 + lane) * 2.5 + (lane % 4) * 3 * (1 - v)];
      };
      const size = 2.8 - p * 0.8;
      for (let j = 1; j <= 9; j++) {
        const v = p - j * 0.014;
        if (v < 0) break;
        const u = at(v), q = S.scr(u[0], u[1], u[2]), c = j < 4 ? g1 : j < 7 ? g2 : g3;
        S.under(q[0], q[1], c);
        if (j < 5) S.under(q[0], q[1] + 1, c);
      }
      const w = at(p), s = S.scr(w[0], w[1], w[2]);
      // 光玉より奥の蛍は隠れる
      if (w[0] + w[1] + w[2] < cz && Math.hypot(s[0] - o[0], s[1] - o[1]) < R + 1) continue;
      const far = Math.hypot(s[0] - o[0], s[1] - o[1]) > R + 3;
      const big = p < 0.6;
      const rows = big ? [".ooo.", "oyyyo", "oywyo", "oyyyo", ".ooo."] : [".o.", "oyo", ".o."];
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          if (row[i] === ".") continue;
          S.px(s[0] + i - (row.length >> 1), s[1] + j - (rows.length >> 1), row[i] === "o" ? g4 : row[i] === "w" ? hex("#ffffff") : g1);
        }
      });
      if (big && far) {
        const flap = (t + n) % 4 < 2 ? 0 : 1;
        for (const side of [-1, 1]) {
          S.px(s[0] + side * 2, s[1] - 3, hex("#4a5a34"));
          S.px(s[0] + side * 3, s[1] - 3 - flap, hex("#8fb8c8"));
          S.px(s[0] + side * 4, s[1] - 3 - flap, hex("#8fb8c8"));
        }
      }
      if (big && (t + n * 7) % 16 < 8) for (const d of [[-4, 0], [4, 0], [0, 4]]) S.under(s[0] + d[0], s[1] + d[1], g2);
    }
    S.tw(t, 0, [-3, 3, cz + 9], g1);
    S.tw(t, 16, [10, -10, cz + 14], g1);
    S.tw(t, 32, [-12, 12, cz - 6], g1);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    px.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_firefly_lantern_spiral_iso;
},
function(){
const gui_crop_growth_stage_iso = (() => {
  // 芽から実りまでを示す三段階の農作成長UI　12fps・48コマ（2:1アイソメ立体）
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
  const wood = ramp("#b8763a", 0.55), woodD = ramp("#7a4628"), woodL = ramp("#e0a864", 0.45), face = ramp("#f4dca4", 0.3), gold = ramp("#ffc83c", 0.45);
  const soil = ramp("#7a4a34"), soilB = ramp("#a06c48"), sprout = ramp("#64c040"), sproutD = ramp("#3c9038"), bud = ramp("#ff8cae"), fruit = ramp("#e83838");
  const lit = ramp("#6cf04c", 0.3), dim = ramp("#8a7a80"), lightC = hex("#d4ff9c"), lightD = hex("#48d038");
  function build(t, S) {
    const a = t * Math.PI / 24;
    const stage = Math.floor(t / 12); // 0,1,2: 順に点灯、3: 全点灯
    // 斜め奥から手前へ延びる木の盤
    const grain = (x, y, z, m) => ((Math.floor(y * 1.1 + Math.sin(x * 0.25) * 1.6 + 40) % 4) === 0 ? woodD : m);
    S.box(0, 0, -1, 24, 10.5, 3, wood, grain);
    S.box(0, 0, 2.5, 22.8, 9.4, 0.6, face, (x, y, z, m) => (Math.abs(x) > 21.6 || Math.abs(y) > 8.2 ? woodL : m));
    S.ink(() => {
      for (const s of [-1, 1]) for (const f of [-1, 1]) S.cyl(s * 22, f * 8.6, 1.5, 4.5, 2, 1.6, gold);
    });
    // 三つの丸窓（画面左から右へ）
    const at = i => (i - 1) * 15.8;
    for (let i = 0; i < 3; i++) {
      const cx = at(i), cy = -1;
      const on = stage === 3 || i <= stage;
      const now = stage === i;
      S.ink(() => {
        S.tube(cx, cy, 3, 6.5, 7.2, 7.2, 1.7, 5, on ? lit : woodL, (x, y, z, m, nx, ny, nz, inr) => {
          if (!inr) return m;
          if (nz > 0.5) return (Math.floor(x * 0.9) * 3 + Math.floor(y * 0.9) * 5 + 99) % 7 === 0 ? soilB : soil;
          return woodD;
        });
      });
      const sway = Math.sin(a * 2 + i * 2) * 0.7;
      const hop = now ? Math.max(0, Math.sin((t % 12) / 12 * Math.PI)) * 2.5 : 0;
      const top = [cx + sway, cy - sway, 0];
      S.ink(() => {
        if (i === 0) {
          S.chain([[cx, cy, 5], [top[0], top[1], 12 + hop]], 1.1, 1, sproutD);
          for (const s of [-1, 1]) S.ell(top[0] + s * 3.4, top[1] - s * 3.4, 13.5 + hop, 3.6, 3.6, 2, sprout);
        } else if (i === 1) {
          S.chain([[cx, cy, 5], [top[0], top[1], 17 + hop]], 1.2, 1, sproutD);
          for (const s of [-1, 1]) S.ell(top[0] + s * 3.4, top[1] - s * 3.4, 10.5 + hop * 0.5 + s, 3.4, 3.4, 1.6, sprout);
          S.ell(top[0], top[1], 20 + hop, 3.2, 3.2, 4.2, bud, (x, y, z, m) => (z < 19 + hop + Math.abs((x - y) - (top[0] - top[1])) * 0.3 ? sprout : m));
          S.ball([top[0], top[1], 24.5 + hop], 1.2, bud);
        } else {
          S.chain([[cx, cy, 5], [top[0], top[1], 14 + hop]], 1.4, 1.1, sproutD);
          for (const s of [-1, 1]) S.ell(top[0] + s * 4.2, top[1] - s * 4.2, 9.5 + s, 3.2, 3.2, 1.6, sprout);
          S.ball([top[0], top[1], 18 + hop], 5.2, fruit);
          for (let k = 0; k < 5; k++) { const q = k * Math.PI * 0.4; S.ell(top[0] + Math.cos(q) * 2.6, top[1] + Math.sin(q) * 2.6, 23.4 + hop, 2, 2, 0.9, sproutD); }
          S.cyl(top[0], top[1], 23.5 + hop, 27 + hop, 0.9, 0.7, sproutD);
        }
      });
      if (i === 2) S.stamp([top[0], top[1] + 4, 21 + hop], ["ww", "w."], { w: hex("#ffffff") }, 8);
      // 下の完了ランプ
      const l = [cx, 8.4, 4];
      S.ink(() => S.ell(l[0], l[1], l[2], 2.2, 2.2, 1.8, on ? lit : dim));
      if (on) S.stamp([l[0], l[1], l[2] + 2], ["w"], { w: hex("#ffffff") }, 6);
      if (now) {
        const s = S.scr(cx, cy, 6), r = 10 + (t % 12) * 0.2;
        for (let q = 0; q < 24; q++) {
          const th = q * Math.PI / 12 + a;
          if (q % 2) S.under(s[0] + Math.cos(th) * r, s[1] + Math.sin(th) * r * 0.62 - 3, lightD);
        }
        if ((t % 12) < 8) S.tw(t, i * 12, [cx - 4, cy + 4, 24], lightC);
      }
    }
    // 窓をつなぐ矢印
    for (let i = 0; i < 2; i++) {
      const p = S.scr(at(i) + 8.2, -1, 6);
      const on = stage === 3 || stage > i;
      const col = on ? lightD : dim[1];
      const y = p[1] - 9;
      [[-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [0, -2], [1, -1], [1, 1], [0, 2]].forEach(d => {
        S.px(p[0] + d[0], y + d[1] + 1, hex("#251728"));
        S.px(p[0] + d[0], y + d[1], col);
      });
    }
    if (stage === 3) { S.tw(t, 36, [-18, 6, 26], lightC); S.tw(t, 40, [14, -6, 32], lightC); }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    px.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_crop_growth_stage_iso;
},
function(){
const veh_london_black_cab_iso = (() => {
  // 丸いおでこが愛らしい漆黒のクラシック乗合車　12fps・48コマ（2:1アイソメ立体）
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

  OY = 53;
  const black = ramp("#35324a", 0.6), blackH = ramp("#6c6890"), glass = ramp("#8cc4ec", 0.4), glassH = flat("#e4f6ff");
  const chrome = ramp("#d0d8ea", 0.55), tire = ramp("#2e2a38", 0.6), lamp = ramp("#fff2b0", 0.25), orange = ramp("#ff9a20", 0.45), orangeOn = ramp("#ffcc44", 0.2);
  const red = ramp("#d83438"), road = ramp("#6e6a82"), line = ramp("#e8e4d0", 0.3), kerb = ramp("#b8b4c4");
  function build(t, S) {
    const a = t * Math.PI / 24;
    // 路面（白線が流れる）
    S.box(0, 0, -2, 21.5, 13, 2, road, (x, y, z, m, nx, ny, nz) => {
      if (nz > 0.5) {
        if (Math.abs(y - 11.2) < 0.8 && ((x + t * 1.0 + 48) % 12) < 7) return line;
        return (Math.floor(x + t) * 7 + Math.floor(y) * 3 + 999) % 23 === 0 ? kerb : m;
      }
      return z > -1 ? kerb : m;
    });
    const bounce = Math.round(Math.max(0, Math.sin(a * 6)) * 1);
    const b = bounce;
    // 車輪
    const wheel = (x, y, front) => {
      const spin = t * Math.PI / 12;
      S.ink(() => S.ypr(y - 2, y + 2, Array.from({ length: 16 }, (_, i) => [x + Math.cos(i * Math.PI / 8) * 5.6, 5.6 + Math.sin(i * Math.PI / 8) * 5.6]), tire, (px0, py, z, m, nx, ny) => {
        const r = Math.hypot(px0 - x, z - 5.6);
        if (ny < 0.5 || r > 3.4) return m;
        if (r < 1.2) return blackH;
        const th = Math.atan2(z - 5.6, px0 - x) + spin;
        return (((th * 4 / Math.PI) % 2 + 2) % 2) < 0.7 ? blackH : chrome;
      }));
    };
    wheel(-12, -9); wheel(14, -9);
    // 下まわりの車体
    const bodyPat = (x, y, z, m, nx, ny) => {
      const h = z - b;
      if (ny > 0.5) {
        if (Math.hypot(x + 12, h - 5.6) < 7 || Math.hypot(x - 14, h - 5.6) < 7) return tire;
        if (Math.abs(x - 1) < 0.5 || Math.abs(x + 11) < 0.5) return h > 8 ? tire : m;
        if (Math.abs(h - 14.5) < 0.6) return blackH;
        if ((Math.abs(x + 2) < 1.3 || Math.abs(x + 14) < 1.3) && Math.abs(h - 12.5) < 0.7) return chrome;
        if (h < 7) return chrome;
      }
      if (nx > 0.5) {
        if (h < 7.5) return chrome;
        if (Math.abs(y) < 4.6 && h < 14) return (Math.floor(y + 10) % 2) ? chrome : tire;
      }
      return m;
    };
    S.ink(() => {
      S.ypr(-10, 10, [[-21, 5 + b], [20, 5 + b], [21.5, 8 + b], [21, 13 + b], [17, 16 + b], [-20, 18 + b], [-21.5, 12 + b]], black, bodyPat);
      S.ell(11, 0, 14 + b, 10, 9, 4.6, black, (x, y, z, m) => (z < 14 + b ? null : (Math.abs(y - 3) < 0.6 && x > 8 ? blackH : m)));
    });
    // 丸いおでこの客室
    const cabin = (x, y, z, m, nx, ny) => {
      const h = z - b;
      if (ny > 0.5 && h > 19 && h < 27.5) {
        const top = 27.5 - Math.max(0, x - 3) * 1.5 - Math.max(0, -x - 13) * 1.2;
        const front = 9.5 - (h - 19) * 0.7;
        if (x > -16 && x < front && h < top && Math.abs(x + 3.5) > 0.9) return Math.abs(x + h * 0.6 - 15) < 1.3 || Math.abs(x + h * 0.6 - 1) < 0.8 ? glassH : glass;
        if (x >= -17 && x <= front + 1 && h < top + 1) return chrome;
      }
      if (nx > 0.2 && h > 19.5 && h < 28 && Math.abs(y) < 7.6) return Math.abs(y - h * 0.8 + 17) < 1.2 ? glassH : glass;
      return m;
    };
    S.ink(() => {
      S.ypr(-9, 9, [[-20, 17 + b], [11, 16 + b], [5.5, 28 + b], [1, 31 + b], [-13, 31.5 + b], [-18.5, 27 + b]], black, cabin);
      S.ell(-6, 0, 30 + b, 12, 8.6, 3.4, black, (x, y, z, m) => (z < 30 + b ? null : m));
    });
    wheel(-12, 9); wheel(14, 9);
    // 前照灯・尾灯・取っ手
    S.ink(() => {
      for (const s of [-7, 7]) {
        S.ell(21.5, s, 11.5 + b, 1.8, 2.8, 2.8, chrome);
        S.ell(22.8, s, 11.5 + b, 1.2, 1.9, 1.9, lamp);
      }
      S.box(22, 0, 6.2 + b, 1.2, 10.4, 1.3, chrome);
      S.box(-22, 0, 7 + b, 1, 10, 1.3, chrome);
      S.ell(-20.5, 9, 14 + b, 1.6, 1.6, 2.4, red);
    });
    S.ball([8, 11.5, 19 + b], 1.8, black);
    // 屋根の空車灯
    const on = (t % 16) < 9;
    S.ink(() => {
      S.box(-2, 0, 34 + b, 3.4, 4.6, 1, black);
      S.box(-2, 0, 37 + b, 2.6, 4, 2.2, on ? orangeOn : orange);
    });
    if (on) {
      const s = S.scr(-2, 0, 41 + b);
      for (const d of [[-9, -1], [-8, -1], [-7, 0], [9, 2], [10, 2], [8, 1], [0, -4], [0, -5], [-5, -3], [-6, -4], [6, -2], [7, -3]]) S.under(s[0] + d[0], s[1] + d[1], hex("#ffb428"));
    }
    // 排気の煙
    for (let i = 0; i < 3; i++) {
      const k = ((t + i * 8) % 24) / 24, c = S.scr(-21 - k * 3, 4, 6 + k * 9), r = Math.round(1 + k * 2);
      for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
        if (x * x + y * y > r * r + 0.5 || (k > 0.6 && ((x + y) & 1))) continue;
        S.under(c[0] + x, c[1] + y, hex(y < 0 ? "#ffffff" : "#c4bed4"));
      }
    }
    S.tw(t, 6, [15, 9, 17]);
    S.tw(t, 28, [-12, 9, 30]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    px.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_london_black_cab_iso;
}
]);
