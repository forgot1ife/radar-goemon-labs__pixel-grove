window.pixelBatch("7861-iso",[
function(){
const bamboo_tea_whisk_stand_iso = (() => {
  // 茶筅の形を美しく保つ青磁のくせ直し立て　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48, TAU = Math.PI * 2, LEN = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  let OX = 40, OY = 52, Z = 1, base = null; // Z：立体の表示倍率

  // 2:1アイソメ投影 sx = OX + (x - y), sy = OY + (x + y) / 2 - z
  // 画面の各点から視線(1,1,1)方向に立体との交点を求め、面の向きで明暗を決める。
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [48, 16, 58], L = [255, 249, 226];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f6f7ff"), MISTL = hx("#968db3");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function circ(u, v, ru, rv, n) {
    const pts = [], m = n || 24;
    for (let i = 0; i < m; i++) pts.push([u + Math.cos(i * TAU / m) * ru, v + Math.sin(i * TAU / m) * rv]);
    return pts;
  }

  let prims = [], post = [], cells = [], mist = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + Z * (w[0] - w[1])), Math.round(OY + Z * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(ax, u0, u1, pts, mat, pat) { // 凸多角形(反時計回り)の角柱。ax 0:z 1:y 2:x
    const pl = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      pl.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    const k = ax === 0 ? 2 : ax === 1 ? 1 : 0, cap = [0, 0, 0, u1, 0, 0, 0, -u0];
    cap[k] = 1; cap[4 + k] = -1;
    pl.push(...cap);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (const u of [u0, u1]) {
      const v = ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
      for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], v[i]); hi[i] = Math.max(hi[i], v[i]); }
    }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    rot(M, p, move) { // world = M * (local - p) + p + move
      const v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    edge(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    zpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) { // 器：壁の厚みwと中身の高さzf
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ring(cx, cy, z0, z1, ro, ri, mat, pat) { // 穴の抜けた輪
      add(4, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, ro, ri], r: Math.hypot(ro, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿った丸い棒
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.8, Math.min(r0, r1) * 0.75)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    line(p, q, c, tol) { post.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    art(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); post.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    px(x, y, c) { post.push([2, x, y, c]); },
    behind(x, y, c) { post.push([3, x, y, c]); },
    cell(x, y, d, c, line) { cells.push([Math.round(x), Math.round(y), d, c, line]); },
    spark(x, y, r, c) {
      if (r < 0) return;
      post.push([2, x, y, WHITE]);
      for (let k = 1; k <= r; k++) {
        const v = k === r ? (c || hx("#ffe66d")) : WHITE;
        post.push([2, x - k, y, v], [2, x + k, y, v], [2, x, y - k, v], [2, x, y + k, v]);
      }
    },
    tw(t, at, x, y, c) { const d = (t - at + N) % N; if (d < 8) S.spark(x, y, [0, 1, 2, 3, 3, 2, 1, 0][d], c); },
    puff(x, y) { mist.push([x, y]); },
    steam(x, y, h, t, seed) { // 画面座標(x,y)から立つ湯気・煙
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(t / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const u = Math.round(x + Math.sin(k * 0.45 - t * Math.PI / 12 + seed) * 1.8);
        mist.push([u, y - k]);
        if (k > 2 && k < h - 4) mist.push([u + 1, y - k]);
      }
    },
    scr
  };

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
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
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
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = p.k === 4 ? 0 : q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      let top = sb >= zb;
      s = top ? zb : sb;
      if (s < lo) return false;
      let inner = false;
      if (p.k === 4) {
        const Bi = ux * dx + uy * dy, Di = Bi * Bi - A * (ux * ux + uy * uy - q[5] * q[5]);
        if (Di > 0) {
          const c = (-Bi - Math.sqrt(Di)) / A, d = (-Bi + Math.sqrt(Di)) / A;
          if (s > c && s < d) { if (c < lo) return false; s = c; inner = true; }
        }
      }
      if (inner) {
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = -x / l; hny = -y / l; hnz = 0; hin = true;
      } else if (top) {
        hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
    for (const p of prims) {
      const bx = OX + Z * (p.bc[0] - p.bc[1]), by = OY + Z * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = Z * p.r * 1.4143 + 1, ry = Z * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / Z, sy = (y + 0.5 - OY) / Z, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function compose() {
    for (const c of cells) {
      const x = c[0], y = c[1];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (c[2] <= dep[i]) continue;
      dep[i] = c[2]; col[i] = c[3]; lin[i] = c[4] || c[3]; oid[i] = 999; hard[i] = 0;
    }
    buf.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + (k === 0 ? -1 : k === 1 ? 1 : k === 2 ? -size : size);
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const s of post) {
      if (s[0] === 2) put(s[1], s[2], s[3]);
      else if (s[0] === 3) { if (s[1] >= 0 && s[1] < size && !buf[s[2] * size + s[1]]) put(s[1], s[2], s[3]); }
      else if (s[0] === 0) {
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
      for (const d of [-1, 1, -size, size]) {
        const i = m[1] * size + m[0] + d, x = i % size, y = (i / size) | 0;
        if (!buf[i]) put(x, y, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }
  function render(t) {
    if (!base) { // 動かない部分は一度だけ描いて使い回す
      prims = []; post = []; cells = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0);
      still(S);
      raster();
      base = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), hard: hard.slice(), post: post.slice(), nid };
    }
    col.set(base.col); lin.set(base.lin); dep.set(base.dep); oid.set(base.oid); hard.set(base.hard);
    prims = []; post = base.post.slice(); cells = []; mist = []; curM = null; curT = null; nid = base.nid; gid = 0; strong = false;
    move(t, S);
    raster();
    compose();
  }

  OX = 40; OY = 62;
  const cel = ramp("#a4d8c2", 0.4), celL = ramp("#c4ecd8", 0.3), crack = ramp("#6aa590", 0.4), glaze = ramp("#e6fff2", 0.22), foot = ramp("#b89a7a", 0.45);
  const seeds = [];
  for (let j = 0; j < 9; j++) for (let i = 0; i < 16; i++) seeds.push([i * 9 + ((i * 37 + j * 17) % 7) - 3, j * 7.4 + ((i * 13 + j * 29) % 6) - 3]);
  function still() {}
  function move(t, S) {
    const a = t / N * TAU, phi = 2.9 - (t / N) * 4.2;
    const skin = R => (x, y, z, inner, nx, ny, nz) => {
      const g = Math.atan2(y, x);
      const d = Math.abs(g - phi - (z - 28) * 0.012);
      if (d * R < 1.3) return WH;
      if (d * R < 2.6) return glaze;
      const u = ((g + Math.PI) / TAU) * 144;
      let d1 = 1e9, d2 = 1e9;
      const gi = Math.floor(u / 9), gj = Math.floor(z / 7.4);
      for (let j = Math.max(0, gj - 1); j <= Math.min(8, gj + 1); j++) for (let i = gi - 1; i <= gi + 1; i++) {
        const s = seeds[j * 16 + ((i + 16) % 16)], du = u - (s[0] + (i < 0 ? -144 : i > 15 ? 144 : 0)), v = (du * du) + (z - s[1]) * (z - s[1]);
        if (v < d1) { d2 = d1; d1 = v; } else if (v < d2) d2 = v;
      }
      return Math.sqrt(d2) - Math.sqrt(d1) < 0.85 ? crack : cel;
    };
    S.grp(() => {
      S.cyl(0, 0, 0, 2.4, 14.6, 16, foot);
      S.cyl(0, 0, 2.4, 6, 16.4, 16.4, cel, skin(16));
      S.cyl(0, 0, 6, 17, 16, 7, cel, skin(11));
      S.cyl(0, 0, 17, 25, 7, 6.4, cel, skin(7));
      S.cyl(0, 0, 25, 29, 6.4, 9, cel, skin(8));
      S.ell(0, 0, 38, 14.4, 14.4, 14.5, cel, skin(14));
    });
    S.edge(() => S.ring(0, 0, 5.4, 7, 17, 14.6, celL));
    const p = S.scr(-4, 8, 48), k = Math.round(Math.sin(a));
    S.art(p.length && [-4, 8, 48], [".ww.", "wwww", "ww..", ".w.."], { w: WHITE }, 9, k, 0);
    S.px(S.scr(-6, 11, 39)[0] + k, S.scr(-6, 11, 39)[1], WHITE);
    S.tw(t, 8, 20, 22, hx("#bff5dd"));
    S.tw(t, 24, 63, 38, hx("#bff5dd"));
    S.tw(t, 40, 57, 14, hx("#bff5dd"));
  }
  const WH = flat("#ffffff");

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return bamboo_tea_whisk_stand_iso;
},
function(){
const fx_aurora_ribbon_halo_iso = (() => {
  // 緑と紫の極光帯が八の字に踊る神秘オーラ　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48, TAU = Math.PI * 2, LEN = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  let OX = 40, OY = 52, Z = 1, base = null; // Z：立体の表示倍率

  // 2:1アイソメ投影 sx = OX + (x - y), sy = OY + (x + y) / 2 - z
  // 画面の各点から視線(1,1,1)方向に立体との交点を求め、面の向きで明暗を決める。
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [48, 16, 58], L = [255, 249, 226];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f6f7ff"), MISTL = hx("#968db3");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function circ(u, v, ru, rv, n) {
    const pts = [], m = n || 24;
    for (let i = 0; i < m; i++) pts.push([u + Math.cos(i * TAU / m) * ru, v + Math.sin(i * TAU / m) * rv]);
    return pts;
  }

  let prims = [], post = [], cells = [], mist = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + Z * (w[0] - w[1])), Math.round(OY + Z * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(ax, u0, u1, pts, mat, pat) { // 凸多角形(反時計回り)の角柱。ax 0:z 1:y 2:x
    const pl = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      pl.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    const k = ax === 0 ? 2 : ax === 1 ? 1 : 0, cap = [0, 0, 0, u1, 0, 0, 0, -u0];
    cap[k] = 1; cap[4 + k] = -1;
    pl.push(...cap);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (const u of [u0, u1]) {
      const v = ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
      for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], v[i]); hi[i] = Math.max(hi[i], v[i]); }
    }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    rot(M, p, move) { // world = M * (local - p) + p + move
      const v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    edge(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    zpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) { // 器：壁の厚みwと中身の高さzf
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ring(cx, cy, z0, z1, ro, ri, mat, pat) { // 穴の抜けた輪
      add(4, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, ro, ri], r: Math.hypot(ro, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿った丸い棒
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.8, Math.min(r0, r1) * 0.75)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    line(p, q, c, tol) { post.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    art(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); post.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    px(x, y, c) { post.push([2, x, y, c]); },
    behind(x, y, c) { post.push([3, x, y, c]); },
    cell(x, y, d, c, line) { cells.push([Math.round(x), Math.round(y), d, c, line]); },
    spark(x, y, r, c) {
      if (r < 0) return;
      post.push([2, x, y, WHITE]);
      for (let k = 1; k <= r; k++) {
        const v = k === r ? (c || hx("#ffe66d")) : WHITE;
        post.push([2, x - k, y, v], [2, x + k, y, v], [2, x, y - k, v], [2, x, y + k, v]);
      }
    },
    tw(t, at, x, y, c) { const d = (t - at + N) % N; if (d < 8) S.spark(x, y, [0, 1, 2, 3, 3, 2, 1, 0][d], c); },
    puff(x, y) { mist.push([x, y]); },
    steam(x, y, h, t, seed) { // 画面座標(x,y)から立つ湯気・煙
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(t / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const u = Math.round(x + Math.sin(k * 0.45 - t * Math.PI / 12 + seed) * 1.8);
        mist.push([u, y - k]);
        if (k > 2 && k < h - 4) mist.push([u + 1, y - k]);
      }
    },
    scr
  };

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
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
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
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = p.k === 4 ? 0 : q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      let top = sb >= zb;
      s = top ? zb : sb;
      if (s < lo) return false;
      let inner = false;
      if (p.k === 4) {
        const Bi = ux * dx + uy * dy, Di = Bi * Bi - A * (ux * ux + uy * uy - q[5] * q[5]);
        if (Di > 0) {
          const c = (-Bi - Math.sqrt(Di)) / A, d = (-Bi + Math.sqrt(Di)) / A;
          if (s > c && s < d) { if (c < lo) return false; s = c; inner = true; }
        }
      }
      if (inner) {
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = -x / l; hny = -y / l; hnz = 0; hin = true;
      } else if (top) {
        hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
    for (const p of prims) {
      const bx = OX + Z * (p.bc[0] - p.bc[1]), by = OY + Z * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = Z * p.r * 1.4143 + 1, ry = Z * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / Z, sy = (y + 0.5 - OY) / Z, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function compose() {
    for (const c of cells) {
      const x = c[0], y = c[1];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (c[2] <= dep[i]) continue;
      dep[i] = c[2]; col[i] = c[3]; lin[i] = c[4] || c[3]; oid[i] = 999; hard[i] = 0;
    }
    buf.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + (k === 0 ? -1 : k === 1 ? 1 : k === 2 ? -size : size);
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const s of post) {
      if (s[0] === 2) put(s[1], s[2], s[3]);
      else if (s[0] === 3) { if (s[1] >= 0 && s[1] < size && !buf[s[2] * size + s[1]]) put(s[1], s[2], s[3]); }
      else if (s[0] === 0) {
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
      for (const d of [-1, 1, -size, size]) {
        const i = m[1] * size + m[0] + d, x = i % size, y = (i / size) | 0;
        if (!buf[i]) put(x, y, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }
  function render(t) {
    if (!base) { // 動かない部分は一度だけ描いて使い回す
      prims = []; post = []; cells = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0);
      still(S);
      raster();
      base = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), hard: hard.slice(), post: post.slice(), nid };
    }
    col.set(base.col); lin.set(base.lin); dep.set(base.dep); oid.set(base.oid); hard.set(base.hard);
    prims = []; post = base.post.slice(); cells = []; mist = []; curM = null; curT = null; nid = base.nid; gid = 0; strong = false;
    move(t, S);
    raster();
    compose();
  }

  OX = 40; OY = 52;
  const green = ["#0d6b63", "#12a878", "#2fe39a", "#8cffc4", "#e4fff0"].map(hx), violet = ["#47207e", "#7c3fc4", "#b276f0", "#dcb4ff", "#f8ecff"].map(hx);
  const star = hx("#ffe7a8"), star2 = hx("#bfe9ff");
  function still() {}
  function move(t, S) {
    const a = t / N * TAU;
    for (let i = 0; i < 300; i++) {
      const s = i / 300 * TAU, sn = Math.sin(s), cs = Math.cos(s), den = 1 + sn * sn;
      const u = 22.5 * cs / den, v = 56 * sn * cs / den;
      const x = (u + v) * 0.707, y = (v - u) * 0.707;
      const z0 = 6 + 4.5 * Math.sin(2 * s - a) + 2 * Math.sin(3 * s + a);
      const h = 13 + 4 * Math.sin(5 * s + a * 2) + 2 * Math.sin(9 * s - a);
      const pal = Math.sin(s + a) > 0.12 ? violet : (Math.sin(s + a) < -0.12 || (i % 2) ? green : violet);
      const fold = Math.sin(34 * s - a * 3) + 0.5 * Math.sin(13 * s + a * 2);
      const p = S.scr(x, y, z0), d = x + y, top = Math.round(h);
      for (let k = 0; k <= top; k++) {
        const q = k / top;
        let lv = q < 0.1 ? 4 : q < 0.24 ? 3 : q < 0.66 ? 2 : q < 0.88 ? 1 : 0;
        if (q >= 0.1 && q < 0.9) {
          if (fold > 0.6) lv = Math.min(4, lv + 1);
          else if (fold < -0.6) lv = Math.max(0, lv - 1);
        }
        S.cell(p[0], p[1] - k, d + k * 0.01, pal[lv], pal[0]);
      }
    }
    const spots = [[10, 22, 0, star], [68, 26, 8, star2], [40, 14, 16, star], [22, 66, 24, star2], [58, 66, 32, star], [39, 58, 40, star2]];
    for (const [x, y, at, c] of spots) S.tw(t, at, x, y, c);
    for (let i = 0; i < 14; i++) {
      const q = i * TAU / 14 + a * 0.5, x = 40 + Math.round(Math.cos(q) * 33), y = 41 + Math.round(Math.sin(q) * 25 + Math.sin(q * 3 + a) * 2);
      if ((t + i * 5) % 16 < 10) { S.behind(x, y, i % 2 ? violet[2] : green[2]); if ((t + i * 5) % 16 < 4) { S.behind(x + 1, y, star); S.behind(x, y + 1, star); } }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return fx_aurora_ribbon_halo_iso;
},
function(){
const fire_hose_cabinet_red_iso = (() => {
  // 赤いガラス扉の中に巻かれた屋内消火栓箱　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48, TAU = Math.PI * 2, LEN = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  let OX = 40, OY = 52, Z = 1, base = null; // Z：立体の表示倍率

  // 2:1アイソメ投影 sx = OX + (x - y), sy = OY + (x + y) / 2 - z
  // 画面の各点から視線(1,1,1)方向に立体との交点を求め、面の向きで明暗を決める。
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [48, 16, 58], L = [255, 249, 226];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f6f7ff"), MISTL = hx("#968db3");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function circ(u, v, ru, rv, n) {
    const pts = [], m = n || 24;
    for (let i = 0; i < m; i++) pts.push([u + Math.cos(i * TAU / m) * ru, v + Math.sin(i * TAU / m) * rv]);
    return pts;
  }

  let prims = [], post = [], cells = [], mist = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + Z * (w[0] - w[1])), Math.round(OY + Z * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(ax, u0, u1, pts, mat, pat) { // 凸多角形(反時計回り)の角柱。ax 0:z 1:y 2:x
    const pl = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      pl.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    const k = ax === 0 ? 2 : ax === 1 ? 1 : 0, cap = [0, 0, 0, u1, 0, 0, 0, -u0];
    cap[k] = 1; cap[4 + k] = -1;
    pl.push(...cap);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (const u of [u0, u1]) {
      const v = ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
      for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], v[i]); hi[i] = Math.max(hi[i], v[i]); }
    }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    rot(M, p, move) { // world = M * (local - p) + p + move
      const v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    edge(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    zpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) { // 器：壁の厚みwと中身の高さzf
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ring(cx, cy, z0, z1, ro, ri, mat, pat) { // 穴の抜けた輪
      add(4, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, ro, ri], r: Math.hypot(ro, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿った丸い棒
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.8, Math.min(r0, r1) * 0.75)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    line(p, q, c, tol) { post.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    art(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); post.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    px(x, y, c) { post.push([2, x, y, c]); },
    behind(x, y, c) { post.push([3, x, y, c]); },
    cell(x, y, d, c, line) { cells.push([Math.round(x), Math.round(y), d, c, line]); },
    spark(x, y, r, c) {
      if (r < 0) return;
      post.push([2, x, y, WHITE]);
      for (let k = 1; k <= r; k++) {
        const v = k === r ? (c || hx("#ffe66d")) : WHITE;
        post.push([2, x - k, y, v], [2, x + k, y, v], [2, x, y - k, v], [2, x, y + k, v]);
      }
    },
    tw(t, at, x, y, c) { const d = (t - at + N) % N; if (d < 8) S.spark(x, y, [0, 1, 2, 3, 3, 2, 1, 0][d], c); },
    puff(x, y) { mist.push([x, y]); },
    steam(x, y, h, t, seed) { // 画面座標(x,y)から立つ湯気・煙
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(t / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const u = Math.round(x + Math.sin(k * 0.45 - t * Math.PI / 12 + seed) * 1.8);
        mist.push([u, y - k]);
        if (k > 2 && k < h - 4) mist.push([u + 1, y - k]);
      }
    },
    scr
  };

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
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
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
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = p.k === 4 ? 0 : q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      let top = sb >= zb;
      s = top ? zb : sb;
      if (s < lo) return false;
      let inner = false;
      if (p.k === 4) {
        const Bi = ux * dx + uy * dy, Di = Bi * Bi - A * (ux * ux + uy * uy - q[5] * q[5]);
        if (Di > 0) {
          const c = (-Bi - Math.sqrt(Di)) / A, d = (-Bi + Math.sqrt(Di)) / A;
          if (s > c && s < d) { if (c < lo) return false; s = c; inner = true; }
        }
      }
      if (inner) {
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = -x / l; hny = -y / l; hnz = 0; hin = true;
      } else if (top) {
        hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
    for (const p of prims) {
      const bx = OX + Z * (p.bc[0] - p.bc[1]), by = OY + Z * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = Z * p.r * 1.4143 + 1, ry = Z * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / Z, sy = (y + 0.5 - OY) / Z, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function compose() {
    for (const c of cells) {
      const x = c[0], y = c[1];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (c[2] <= dep[i]) continue;
      dep[i] = c[2]; col[i] = c[3]; lin[i] = c[4] || c[3]; oid[i] = 999; hard[i] = 0;
    }
    buf.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + (k === 0 ? -1 : k === 1 ? 1 : k === 2 ? -size : size);
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const s of post) {
      if (s[0] === 2) put(s[1], s[2], s[3]);
      else if (s[0] === 3) { if (s[1] >= 0 && s[1] < size && !buf[s[2] * size + s[1]]) put(s[1], s[2], s[3]); }
      else if (s[0] === 0) {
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
      for (const d of [-1, 1, -size, size]) {
        const i = m[1] * size + m[0] + d, x = i % size, y = (i / size) | 0;
        if (!buf[i]) put(x, y, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }
  function render(t) {
    if (!base) { // 動かない部分は一度だけ描いて使い回す
      prims = []; post = []; cells = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0);
      still(S);
      raster();
      base = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), hard: hard.slice(), post: post.slice(), nid };
    }
    col.set(base.col); lin.set(base.lin); dep.set(base.dep); oid.set(base.oid); hard.set(base.hard);
    prims = []; post = base.post.slice(); cells = []; mist = []; curM = null; curT = null; nid = base.nid; gid = 0; strong = false;
    move(t, S);
    raster();
    compose();
  }

  OX = 45; OY = 61;
  const red = ramp("#dc2b2e", 0.55), redL = ramp("#f25a48", 0.45), redD = ramp("#8e1622", 0.5), steel = ramp("#c8ced8"), inside = ramp("#4a2430", 0.6);
  const hose = ramp("#eee8da", 0.34), hoseD = ramp("#a8a093", 0.4), brass = ramp("#e0ad3a", 0.55), glass = flat("#cfeaf6"), dk = ramp("#3a2a34", 0.6);
  function still(S) {
    for (const x of [-14, 14]) S.box(x, 0, 1.5, 2.6, 7, 1.5, dk);
    S.box(0, 0, 23, 17, 8, 20, red, (x, y, z, i, nx, ny, nz) => {
      if (ny > 0.5) {
        const ax = Math.abs(x + 1), az = Math.abs(z - 22);
        if (ax > 13.6 || az > 17.6) return (Math.abs(x) > 16 || z > 41.6 || z < 4.4) ? redL : red;
        if (ax > 12 || az > 16) return redD;
        const hr = Math.hypot(x + 2.5, z - 23);
        let r = null;
        if (hr < 2.4) r = brass;
        else if (hr < 11.4) r = ((hr - 2.4) % 2.5) < 0.8 ? hoseD : hose;
        // 垂れたホースとノズル
        if (x > 6.4 && x < 9.8 && z < 25 && z > 14) r = x > 8.8 ? hoseD : hose;
        if (x > 6.8 && x < 9.4 && z <= 14 && z > 8) r = brass;
        if (x > 7.3 && x < 8.9 && z <= 8 && z > 6) r = brass;
        const k = x + z * 0.8;
        if ((k > 25 && k < 26.8) || (k > 29 && k < 29.8)) return glass;
        return r || (z > 35 ? dk : inside);
      }
      if (nz > 0.5) return (Math.abs(x) > 15.6 || Math.abs(y) > 6.6) ? redD : redL;
      return (Math.abs(y) < 5.6 && z > 7 && z < 39) ? (Math.abs(y) > 4.6 || z > 37.8 || z < 8.2 ? redD : red) : red;
    });
    S.edge(() => S.box(14.6, 9, 22, 1, 1, 5, steel));
    S.edge(() => S.cyl(0, 0, 43, 46, 6.4, 6, steel));
  }
  function move(t, S) {
    const on = (t % 24) < 14, hi = on && (t % 24) > 2 && (t % 24) < 11;
    const lamp = ramp(hi ? "#ff5a48" : on ? "#f03028" : "#8c1a24", 0.45);
    S.edge(() => S.ell(0, 0, 47, 5.6, 5.6, 6.4, lamp, (x, y, z) => z < 45.8 ? null : (on && Math.hypot(x + 1, y - 2.5) < 2.4 && z > 49) ? ramp9 : lamp));
    const p = S.scr(0, 0, 49);
    S.px(p[0] - 3, p[1] - 1, WHITE); S.px(p[0] - 2, p[1] - 2, WHITE);
    if (on) {
      const r = hi ? 9 : 8;
      for (let i = 0; i < 9; i++) {
        const q = Math.PI * (0.95 + i * 0.1375), c = hx("#ff6a50");
        S.behind(p[0] + Math.round(Math.cos(q) * r), p[1] + Math.round(Math.sin(q) * r), c);
        if (i % 2 === 0) S.behind(p[0] + Math.round(Math.cos(q) * (r + 1)), p[1] + Math.round(Math.sin(q) * (r + 1)), c);
      }
    }
    const g = S.scr(-6, 8, 30), h = S.scr(8, 8, 13);
    S.tw(t, 18, g[0], g[1]);
    S.tw(t, 40, h[0], h[1]);
  }
  const ramp9 = flat("#ffd0b0");

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return fire_hose_cabinet_red_iso;
},
function(){
const oyster_reef_shoal_iso = (() => {
  // 白い貝殻がびっしり重なる干潟の牡蠣礁　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48, TAU = Math.PI * 2, LEN = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  let OX = 40, OY = 52, Z = 1, base = null; // Z：立体の表示倍率

  // 2:1アイソメ投影 sx = OX + (x - y), sy = OY + (x + y) / 2 - z
  // 画面の各点から視線(1,1,1)方向に立体との交点を求め、面の向きで明暗を決める。
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [48, 16, 58], L = [255, 249, 226];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f6f7ff"), MISTL = hx("#968db3");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function circ(u, v, ru, rv, n) {
    const pts = [], m = n || 24;
    for (let i = 0; i < m; i++) pts.push([u + Math.cos(i * TAU / m) * ru, v + Math.sin(i * TAU / m) * rv]);
    return pts;
  }

  let prims = [], post = [], cells = [], mist = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + Z * (w[0] - w[1])), Math.round(OY + Z * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(ax, u0, u1, pts, mat, pat) { // 凸多角形(反時計回り)の角柱。ax 0:z 1:y 2:x
    const pl = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      pl.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    const k = ax === 0 ? 2 : ax === 1 ? 1 : 0, cap = [0, 0, 0, u1, 0, 0, 0, -u0];
    cap[k] = 1; cap[4 + k] = -1;
    pl.push(...cap);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (const u of [u0, u1]) {
      const v = ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
      for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], v[i]); hi[i] = Math.max(hi[i], v[i]); }
    }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    rot(M, p, move) { // world = M * (local - p) + p + move
      const v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    edge(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    zpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) { // 器：壁の厚みwと中身の高さzf
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ring(cx, cy, z0, z1, ro, ri, mat, pat) { // 穴の抜けた輪
      add(4, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, ro, ri], r: Math.hypot(ro, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿った丸い棒
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.8, Math.min(r0, r1) * 0.75)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    line(p, q, c, tol) { post.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    art(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); post.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    px(x, y, c) { post.push([2, x, y, c]); },
    behind(x, y, c) { post.push([3, x, y, c]); },
    cell(x, y, d, c, line) { cells.push([Math.round(x), Math.round(y), d, c, line]); },
    spark(x, y, r, c) {
      if (r < 0) return;
      post.push([2, x, y, WHITE]);
      for (let k = 1; k <= r; k++) {
        const v = k === r ? (c || hx("#ffe66d")) : WHITE;
        post.push([2, x - k, y, v], [2, x + k, y, v], [2, x, y - k, v], [2, x, y + k, v]);
      }
    },
    tw(t, at, x, y, c) { const d = (t - at + N) % N; if (d < 8) S.spark(x, y, [0, 1, 2, 3, 3, 2, 1, 0][d], c); },
    puff(x, y) { mist.push([x, y]); },
    steam(x, y, h, t, seed) { // 画面座標(x,y)から立つ湯気・煙
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(t / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const u = Math.round(x + Math.sin(k * 0.45 - t * Math.PI / 12 + seed) * 1.8);
        mist.push([u, y - k]);
        if (k > 2 && k < h - 4) mist.push([u + 1, y - k]);
      }
    },
    scr
  };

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
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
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
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = p.k === 4 ? 0 : q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      let top = sb >= zb;
      s = top ? zb : sb;
      if (s < lo) return false;
      let inner = false;
      if (p.k === 4) {
        const Bi = ux * dx + uy * dy, Di = Bi * Bi - A * (ux * ux + uy * uy - q[5] * q[5]);
        if (Di > 0) {
          const c = (-Bi - Math.sqrt(Di)) / A, d = (-Bi + Math.sqrt(Di)) / A;
          if (s > c && s < d) { if (c < lo) return false; s = c; inner = true; }
        }
      }
      if (inner) {
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = -x / l; hny = -y / l; hnz = 0; hin = true;
      } else if (top) {
        hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
    for (const p of prims) {
      const bx = OX + Z * (p.bc[0] - p.bc[1]), by = OY + Z * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = Z * p.r * 1.4143 + 1, ry = Z * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / Z, sy = (y + 0.5 - OY) / Z, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function compose() {
    for (const c of cells) {
      const x = c[0], y = c[1];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (c[2] <= dep[i]) continue;
      dep[i] = c[2]; col[i] = c[3]; lin[i] = c[4] || c[3]; oid[i] = 999; hard[i] = 0;
    }
    buf.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + (k === 0 ? -1 : k === 1 ? 1 : k === 2 ? -size : size);
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const s of post) {
      if (s[0] === 2) put(s[1], s[2], s[3]);
      else if (s[0] === 3) { if (s[1] >= 0 && s[1] < size && !buf[s[2] * size + s[1]]) put(s[1], s[2], s[3]); }
      else if (s[0] === 0) {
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
      for (const d of [-1, 1, -size, size]) {
        const i = m[1] * size + m[0] + d, x = i % size, y = (i / size) | 0;
        if (!buf[i]) put(x, y, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }
  function render(t) {
    if (!base) { // 動かない部分は一度だけ描いて使い回す
      prims = []; post = []; cells = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0);
      still(S);
      raster();
      base = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), hard: hard.slice(), post: post.slice(), nid };
    }
    col.set(base.col); lin.set(base.lin); dep.set(base.dep); oid.set(base.oid); hard.set(base.hard);
    prims = []; post = base.post.slice(); cells = []; mist = []; curM = null; curT = null; nid = base.nid; gid = 0; strong = false;
    move(t, S);
    raster();
    compose();
  }

  OX = 41; OY = 41; Z = 0.97;
  const water = ramp("#2f9fb4", 0.45), wl = ramp("#66cdd6", 0.3), foam = flat("#e2fbff"), deep = ramp("#1f6f8c", 0.5);
  const shells = [ramp("#d8d4cc", 0.5), ramp("#bdbab8", 0.52), ramp("#cfc6b4", 0.5), ramp("#a9aab2", 0.52)], lip = ramp("#f8f5ec", 0.3), ridge = [ramp("#9d978f", 0.5), ramp("#86848a", 0.52), ramp("#978c7c", 0.5), ramp("#75778a", 0.52)];
  const POOL = [[-24, -10], [-12, -23], [8, -22], [23, -12], [24, 7], [14, 21], [-6, 24], [-22, 12]];
  const OYS = [[-12, -10, 3, 0.3, -0.4], [-2, -15, 3, 1.9, 0.3], [9, -12, 3, 2.7, -0.2], [-16, 1, 3, 1.2, 0.5], [15, -3, 3, 0.6, 0.45], [-6, -6, 6, 2.3, -0.7], [4, -5, 7, 0.9, -0.5], [-9, 5, 5, 0.2, 0.4],
    [2, 4, 9, 1.6, -0.9], [11, 6, 4, 2.2, 0.35], [-3, 13, 3, 2.9, 0.2], [7, 14, 2.6, 0.7, -0.3], [-15, 11, 2.4, 2.5, 0.2], [-4, 1, 11, 2.6, -0.6], [6, -1, 12, 0.3, -1], [-1, -4, 14, 1.3, -1.1], [19, 9, 1.6, 1.4, 0.3], [-19, -6, 1.6, 2.1, 0.2]];
  function still(S) {
    S.zpr(-5, -1, POOL, deep);
    OYS.forEach(([x, y, z, th, tl], n) => {
      const k = n % 4;
      S.rot(mul(Rz(th), Ry(tl)), [x, y, z]);
      S.edge(() => S.ell(x, y, z, 7.6, 4.4, 2.8, shells[k], (px, py, pz) => {
        const d = Math.hypot(px - (x - 7), (py - y) * 1.25);
        if (px > x + 5.6 || (Math.abs(py - y) > 3.6 && px > x)) return lip;
        return (d % 2.8) < 0.95 ? ridge[k] : shells[k];
      }));
      S.end();
    });
  }
  function move(t, S) {
    const a = t / N * TAU;
    S.zpr(-1, 0.5, POOL, water, (x, y) => {
      let near = 1e9;
      for (let i = 0; i < OYS.length; i++) {
        const o = OYS[i];
        if (o[2] < 4) near = Math.min(near, Math.hypot(x - o[0], y - o[1]));
      }
      if (near < 8.6 + Math.sin(a * 2 + x * 0.5 + y * 0.3) && near > 7.2) return foam;
      const w = Math.sin(x * 0.42 + Math.sin(y * 0.3 + a) * 1.6 - a) + Math.sin(y * 0.55 - x * 0.18 + a * 2);
      return w > 1.45 ? foam : w > 0.85 ? wl : w < -1.3 ? deep : water;
    });
    for (const [i, at] of [[13, 0], [15, 9], [8, 18], [9, 27], [3, 36], [6, 42]]) {
      const o = OYS[i], p = S.scr(o[0] + Math.cos(o[3]) * 5, o[1] + Math.sin(o[3]) * 5, o[2] + 3);
      S.tw(t, at, p[0], p[1]);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return oyster_reef_shoal_iso;
},
function(){
const bg_cloud_sea_cable_tower_iso = (() => {
  // 白い雲海を突き抜ける山頂の赤い電波塔　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48, TAU = Math.PI * 2, LEN = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  let OX = 40, OY = 52, Z = 1, base = null; // Z：立体の表示倍率

  // 2:1アイソメ投影 sx = OX + (x - y), sy = OY + (x + y) / 2 - z
  // 画面の各点から視線(1,1,1)方向に立体との交点を求め、面の向きで明暗を決める。
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [48, 16, 58], L = [255, 249, 226];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f6f7ff"), MISTL = hx("#968db3");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function circ(u, v, ru, rv, n) {
    const pts = [], m = n || 24;
    for (let i = 0; i < m; i++) pts.push([u + Math.cos(i * TAU / m) * ru, v + Math.sin(i * TAU / m) * rv]);
    return pts;
  }

  let prims = [], post = [], cells = [], mist = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + Z * (w[0] - w[1])), Math.round(OY + Z * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(ax, u0, u1, pts, mat, pat) { // 凸多角形(反時計回り)の角柱。ax 0:z 1:y 2:x
    const pl = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      pl.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    const k = ax === 0 ? 2 : ax === 1 ? 1 : 0, cap = [0, 0, 0, u1, 0, 0, 0, -u0];
    cap[k] = 1; cap[4 + k] = -1;
    pl.push(...cap);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (const u of [u0, u1]) {
      const v = ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
      for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], v[i]); hi[i] = Math.max(hi[i], v[i]); }
    }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    rot(M, p, move) { // world = M * (local - p) + p + move
      const v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    edge(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    zpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) { // 器：壁の厚みwと中身の高さzf
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ring(cx, cy, z0, z1, ro, ri, mat, pat) { // 穴の抜けた輪
      add(4, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, ro, ri], r: Math.hypot(ro, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿った丸い棒
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.8, Math.min(r0, r1) * 0.75)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    line(p, q, c, tol) { post.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    art(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); post.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    px(x, y, c) { post.push([2, x, y, c]); },
    behind(x, y, c) { post.push([3, x, y, c]); },
    cell(x, y, d, c, line) { cells.push([Math.round(x), Math.round(y), d, c, line]); },
    spark(x, y, r, c) {
      if (r < 0) return;
      post.push([2, x, y, WHITE]);
      for (let k = 1; k <= r; k++) {
        const v = k === r ? (c || hx("#ffe66d")) : WHITE;
        post.push([2, x - k, y, v], [2, x + k, y, v], [2, x, y - k, v], [2, x, y + k, v]);
      }
    },
    tw(t, at, x, y, c) { const d = (t - at + N) % N; if (d < 8) S.spark(x, y, [0, 1, 2, 3, 3, 2, 1, 0][d], c); },
    puff(x, y) { mist.push([x, y]); },
    steam(x, y, h, t, seed) { // 画面座標(x,y)から立つ湯気・煙
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(t / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const u = Math.round(x + Math.sin(k * 0.45 - t * Math.PI / 12 + seed) * 1.8);
        mist.push([u, y - k]);
        if (k > 2 && k < h - 4) mist.push([u + 1, y - k]);
      }
    },
    scr
  };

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
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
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
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = p.k === 4 ? 0 : q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      let top = sb >= zb;
      s = top ? zb : sb;
      if (s < lo) return false;
      let inner = false;
      if (p.k === 4) {
        const Bi = ux * dx + uy * dy, Di = Bi * Bi - A * (ux * ux + uy * uy - q[5] * q[5]);
        if (Di > 0) {
          const c = (-Bi - Math.sqrt(Di)) / A, d = (-Bi + Math.sqrt(Di)) / A;
          if (s > c && s < d) { if (c < lo) return false; s = c; inner = true; }
        }
      }
      if (inner) {
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = -x / l; hny = -y / l; hnz = 0; hin = true;
      } else if (top) {
        hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
    for (const p of prims) {
      const bx = OX + Z * (p.bc[0] - p.bc[1]), by = OY + Z * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = Z * p.r * 1.4143 + 1, ry = Z * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / Z, sy = (y + 0.5 - OY) / Z, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function compose() {
    for (const c of cells) {
      const x = c[0], y = c[1];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (c[2] <= dep[i]) continue;
      dep[i] = c[2]; col[i] = c[3]; lin[i] = c[4] || c[3]; oid[i] = 999; hard[i] = 0;
    }
    buf.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + (k === 0 ? -1 : k === 1 ? 1 : k === 2 ? -size : size);
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const s of post) {
      if (s[0] === 2) put(s[1], s[2], s[3]);
      else if (s[0] === 3) { if (s[1] >= 0 && s[1] < size && !buf[s[2] * size + s[1]]) put(s[1], s[2], s[3]); }
      else if (s[0] === 0) {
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
      for (const d of [-1, 1, -size, size]) {
        const i = m[1] * size + m[0] + d, x = i % size, y = (i / size) | 0;
        if (!buf[i]) put(x, y, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }
  function render(t) {
    if (!base) { // 動かない部分は一度だけ描いて使い回す
      prims = []; post = []; cells = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0);
      still(S);
      raster();
      base = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), hard: hard.slice(), post: post.slice(), nid };
    }
    col.set(base.col); lin.set(base.lin); dep.set(base.dep); oid.set(base.oid); hard.set(base.hard);
    prims = []; post = base.post.slice(); cells = []; mist = []; curM = null; curT = null; nid = base.nid; gid = 0; strong = false;
    move(t, S);
    raster();
    compose();
  }

  OX = 40; OY = 54; Z = 0.91;
  const sky = ["#ffd9a0", "#ffb070", "#f67e58", "#e0586a", "#a8468c", "#6c3b8c", "#453072"];
  const skyL = sky.map(flat), skyR = sky.map(h => { const c = rgb(h); return flat("#" + mix(c, [60, 24, 80], 0.2).map(v => Math.round(v).toString(16).padStart(2, "0")).join("")); });
  const sun = flat("#fff4b8"), sunG = flat("#ffd468"), cloud = ramp("#eee6f6", 0.3), cloudD = ramp("#cdbce0", 0.35), rock = ramp("#6c4a6e", 0.55), rockL = ramp("#a9789a", 0.45);
  const steel = hx("#e0303a"), steelD = hx("#8c1830"), pale = hx("#fff0ee"), dk = hx("#3a1a30");
  function wall(S, right) {
    return (x, y, z) => {
      const u = right ? x : y, pal = right ? skyR : skyL;
      if (!right) {
        const d = Math.hypot(u - 5, z - 9.5);
        if (d < 3.6) return sun;
        if (d < 5) return sunG;
      }
      const v = z / 4.6 + Math.sin(u * 0.4 + (right ? 2 : 0)) * 0.28 + ((Math.floor(u) + Math.floor(z)) % 2) * 0.18;
      return pal[Math.max(0, Math.min(6, Math.floor(v)))];
    };
  }
  function still(S) {
    S.edge(() => S.box(-17.8, 0, 13, 0.8, 17, 17, skyL[2], wall(S, false)));
    S.edge(() => S.box(0, -17.8, 13, 18.6, 0.8, 17, skyR[2], wall(S, true)));
    S.box(0, 0, -3, 17, 17, 1.6, cloudD);
    for (const [x, y] of [[-12, -13], [13, -13], [8, -15]]) S.art([x, -17, 25 + (x % 3)], ["w"], { w: WHITE }, 3);
    S.edge(() => S.cyl(-3, -3, -2, 16, 11, 3.2, rock, (x, y, z) => (z > 12.5 - Math.sin(x * 1.3 + y) * 2) ? cloud : ((x * 0.8 - y + z * 0.5) % 5 + 5) % 5 < 1.6 ? rockL : rock));
    S.edge(() => S.cyl(9, -9, -2, 9, 6.5, 0.6, rock, (x, y, z) => z > 6 ? cloud : rock));
    tower(S);
  }
  function tower(S) {
    const lv = [[15, 5.4], [22, 4.3], [29, 3.2], [36, 2.2], [42, 1.3]], cx = -3, cy = -3;
    const c = (i, sx, sy) => [cx + sx * lv[i][1], cy + sy * lv[i][1], lv[i][0]];
    const red = ramp("#e8282e", 0.5), white = ramp("#fbf4f4", 0.3);
    for (const [sx, sy] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
      for (let i = 0; i < 4; i++) S.edge(() => S.chain([c(i, sx, sy), c(i + 1, sx, sy)], 1.15, 1, i % 2 ? white : red));
    }
    for (let i = 0; i < 4; i++) {
      const col = i % 2 ? pale : steel;
      S.line(c(i, -1, 1), c(i + 1, 1, 1), col, 1.5);
      S.line(c(i, 1, 1), c(i + 1, -1, 1), col, 1.5);
      S.line(c(i, 1, 1), c(i + 1, 1, -1), steelD, 1.5);
      S.line(c(i + 1, -1, 1), c(i + 1, 1, 1), col, 1.5);
      S.line(c(i + 1, 1, 1), c(i + 1, 1, -1), steelD, 1.5);
    }
    S.line([cx, cy, 42], [cx, cy, 49], dk, 4);
    S.edge(() => S.box(cx + 3, cy + 3, 30, 1.6, 1.6, 2, ramp("#f0eef4", 0.35)));
  }
  function move(t, S) {
    const a = t / N * TAU, cx = -3, cy = -3;
    const beat = t % 24, on = beat < 14, p = S.scr(cx, cy, 50);
    const red = hx(on ? "#ff3a30" : "#8a2030");
    for (const [i, j] of [[0, -1], [-1, 0], [0, 0], [1, 0], [0, 1]]) S.px(p[0] + i, p[1] + j, red);
    if (on) {
      S.px(p[0], p[1], WHITE);
      const r = 2 + (beat > 3 && beat < 11 ? 2 : 1);
      for (let i = 0; i < 12; i++) S.px(p[0] + Math.round(Math.cos(i * TAU / 12) * r), p[1] + Math.round(Math.sin(i * TAU / 12) * r), hx("#ffb0a0"));
    }
    // 流れる雲海
    const drift = (x0, y, z, r, m) => {
      const x = ((x0 + t * 17 / N + 17) % 34) - 17, k = Math.min(1, (17.5 - Math.abs(x)) / 6);
      if (k > 0.25) S.ell(x, y, z, r * k, r * k, r * 0.6 * k, m);
    };
    S.grp(() => {
      for (const [x, y, r] of [[-12, 12, 6.4], [-3, 14, 5.6], [-14, 3, 5.4], [-9, -9, 4.6], [-4, 7, 6], [-13, -14, 4.2]]) {
        drift(x, y, -0.5, r, cloud);
        drift(x + 17, y, -0.5, r, cloud);
      }
      for (const [x, y, r] of [[-7, 2, 3.8], [-1, -12, 3.6], [-10, 8, 4]]) {
        drift(x, y + 2, 1.5, r, cloud);
        drift(x + 17, y + 2, 1.5, r, cloud);
      }
    });
    S.tw(t, 6, 14, 40, hx("#ffd468"));
    S.tw(t, 30, 66, 33, hx("#ffd468"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return bg_cloud_sea_cable_tower_iso;
},
function(){
const tower_of_hanoi_rings_iso = (() => {
  // 三本の棒で輪を移すハノイの塔盤　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48, TAU = Math.PI * 2, LEN = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  let OX = 40, OY = 52, Z = 1, base = null; // Z：立体の表示倍率

  // 2:1アイソメ投影 sx = OX + (x - y), sy = OY + (x + y) / 2 - z
  // 画面の各点から視線(1,1,1)方向に立体との交点を求め、面の向きで明暗を決める。
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [48, 16, 58], L = [255, 249, 226];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f6f7ff"), MISTL = hx("#968db3");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function circ(u, v, ru, rv, n) {
    const pts = [], m = n || 24;
    for (let i = 0; i < m; i++) pts.push([u + Math.cos(i * TAU / m) * ru, v + Math.sin(i * TAU / m) * rv]);
    return pts;
  }

  let prims = [], post = [], cells = [], mist = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + Z * (w[0] - w[1])), Math.round(OY + Z * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(ax, u0, u1, pts, mat, pat) { // 凸多角形(反時計回り)の角柱。ax 0:z 1:y 2:x
    const pl = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      pl.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    const k = ax === 0 ? 2 : ax === 1 ? 1 : 0, cap = [0, 0, 0, u1, 0, 0, 0, -u0];
    cap[k] = 1; cap[4 + k] = -1;
    pl.push(...cap);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (const u of [u0, u1]) {
      const v = ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
      for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], v[i]); hi[i] = Math.max(hi[i], v[i]); }
    }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    rot(M, p, move) { // world = M * (local - p) + p + move
      const v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    edge(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    zpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) { // 器：壁の厚みwと中身の高さzf
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ring(cx, cy, z0, z1, ro, ri, mat, pat) { // 穴の抜けた輪
      add(4, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, ro, ri], r: Math.hypot(ro, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿った丸い棒
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.8, Math.min(r0, r1) * 0.75)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    line(p, q, c, tol) { post.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    art(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); post.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    px(x, y, c) { post.push([2, x, y, c]); },
    behind(x, y, c) { post.push([3, x, y, c]); },
    cell(x, y, d, c, line) { cells.push([Math.round(x), Math.round(y), d, c, line]); },
    spark(x, y, r, c) {
      if (r < 0) return;
      post.push([2, x, y, WHITE]);
      for (let k = 1; k <= r; k++) {
        const v = k === r ? (c || hx("#ffe66d")) : WHITE;
        post.push([2, x - k, y, v], [2, x + k, y, v], [2, x, y - k, v], [2, x, y + k, v]);
      }
    },
    tw(t, at, x, y, c) { const d = (t - at + N) % N; if (d < 8) S.spark(x, y, [0, 1, 2, 3, 3, 2, 1, 0][d], c); },
    puff(x, y) { mist.push([x, y]); },
    steam(x, y, h, t, seed) { // 画面座標(x,y)から立つ湯気・煙
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(t / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const u = Math.round(x + Math.sin(k * 0.45 - t * Math.PI / 12 + seed) * 1.8);
        mist.push([u, y - k]);
        if (k > 2 && k < h - 4) mist.push([u + 1, y - k]);
      }
    },
    scr
  };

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
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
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
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = p.k === 4 ? 0 : q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      let top = sb >= zb;
      s = top ? zb : sb;
      if (s < lo) return false;
      let inner = false;
      if (p.k === 4) {
        const Bi = ux * dx + uy * dy, Di = Bi * Bi - A * (ux * ux + uy * uy - q[5] * q[5]);
        if (Di > 0) {
          const c = (-Bi - Math.sqrt(Di)) / A, d = (-Bi + Math.sqrt(Di)) / A;
          if (s > c && s < d) { if (c < lo) return false; s = c; inner = true; }
        }
      }
      if (inner) {
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = -x / l; hny = -y / l; hnz = 0; hin = true;
      } else if (top) {
        hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
    for (const p of prims) {
      const bx = OX + Z * (p.bc[0] - p.bc[1]), by = OY + Z * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = Z * p.r * 1.4143 + 1, ry = Z * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / Z, sy = (y + 0.5 - OY) / Z, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function compose() {
    for (const c of cells) {
      const x = c[0], y = c[1];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (c[2] <= dep[i]) continue;
      dep[i] = c[2]; col[i] = c[3]; lin[i] = c[4] || c[3]; oid[i] = 999; hard[i] = 0;
    }
    buf.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + (k === 0 ? -1 : k === 1 ? 1 : k === 2 ? -size : size);
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const s of post) {
      if (s[0] === 2) put(s[1], s[2], s[3]);
      else if (s[0] === 3) { if (s[1] >= 0 && s[1] < size && !buf[s[2] * size + s[1]]) put(s[1], s[2], s[3]); }
      else if (s[0] === 0) {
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
      for (const d of [-1, 1, -size, size]) {
        const i = m[1] * size + m[0] + d, x = i % size, y = (i / size) | 0;
        if (!buf[i]) put(x, y, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }
  function render(t) {
    if (!base) { // 動かない部分は一度だけ描いて使い回す
      prims = []; post = []; cells = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0);
      still(S);
      raster();
      base = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), hard: hard.slice(), post: post.slice(), nid };
    }
    col.set(base.col); lin.set(base.lin); dep.set(base.dep); oid.set(base.oid); hard.set(base.hard);
    prims = []; post = base.post.slice(); cells = []; mist = []; curM = null; curT = null; nid = base.nid; gid = 0; strong = false;
    move(t, S);
    raster();
    compose();
  }

  OX = 40; OY = 56; Z = 0.92;
  const wood = ramp("#c88838", 0.5), woodD = ramp("#8a5424", 0.5), peg = ramp("#a86a30", 0.55), knob = ramp("#d89a48", 0.45);
  const cols = ["#2f62d8", "#2faa4c", "#f4c81e", "#f27c1c", "#e22c3c"].map(h => ramp(h, 0.52));
  const radii = [10.4, 9.1, 7.8, 6.5, 5.2], PX = [-16, 0, 16];
  function disc(S, x, z, i) {
    S.edge(() => S.ring(x, 0, z, z + 4.2, radii[i], 1.8, cols[i], (px, py, pz, inner, nx, ny, nz) => (nz > 0.5 && Math.abs(Math.hypot(px - x, py) - radii[i] + 1.8) < 0.7) ? cols[i].map((v, n) => cols[i][Math.min(4, n + 1)]) : cols[i]));
  }
  function still(S) {
    S.box(0, 0, 2.5, 26, 10.5, 2.5, wood, (x, y, z, i, nx, ny, nz) => {
      if (nz > 0.5) return (Math.abs(x) > 24.6 || Math.abs(y) > 9.2) ? knob : (((y + Math.sin(x * 0.18) * 1.6) % 4 + 4) % 4 < 0.8 ? woodD : wood);
      return z < 1.4 ? woodD : (Math.abs(z - 3) < 0.5 ? knob : wood);
    });
    for (const x of PX) {
      S.cyl(x, 0, 5, 33, 1.7, 1.7, peg);
      S.ell(x, 0, 34, 2.6, 2.6, 2.6, knob);
    }
    for (let i = 0; i < 4; i++) disc(S, PX[0], 5 + i * 4.2, i);
  }
  function move(t, S) {
    const e = k => k * k * (3 - 2 * k), home = 5 + 4 * 4.2, low = 5, top = 39;
    let x = PX[0], z = home;
    const go = (from, to, z0, z1, k) => {
      if (k < 6) { x = from; z = z0 + (top - z0) * e(k / 6); }
      else if (k < 12) { x = from + (to - from) * e((k - 6) / 6); z = top + Math.sin((k - 6) / 6 * Math.PI) * 2.4; }
      else { x = to; z = top + (z1 - top) * e(Math.min(1, (k - 12) / 6)); }
    };
    if (t >= 4 && t < 22) go(PX[0], PX[1], home, low, t - 4);
    else if (t >= 22 && t < 28) { x = PX[1]; z = low; }
    else if (t >= 28 && t < 46) go(PX[1], PX[0], low, home, t - 28);
    disc(S, x, z, 4);
    if (t >= 22 && t < 26) {
      const p = S.scr(PX[1], 0, 5), k = t - 21;
      for (const s of [-1, 1]) { S.px(p[0] + s * (9 + k * 2), p[1] + 3 - k, hx("#ffd86a")); S.px(p[0] + s * (9 + k * 2), p[1] + 4 - k, hx("#c07a20")); }
    }
    const p = S.scr(PX[2], 0, 36), q = S.scr(10, 10, 4);
    S.tw(t, 12, p[0], p[1]);
    S.tw(t, 36, q[0], q[1]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return tower_of_hanoi_rings_iso;
},
function(){
const electric_slushie_maker_iso = (() => {
  // 螺旋羽根が回るフローズンドリンク機　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48, TAU = Math.PI * 2, LEN = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  let OX = 40, OY = 52, Z = 1, base = null; // Z：立体の表示倍率

  // 2:1アイソメ投影 sx = OX + (x - y), sy = OY + (x + y) / 2 - z
  // 画面の各点から視線(1,1,1)方向に立体との交点を求め、面の向きで明暗を決める。
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [48, 16, 58], L = [255, 249, 226];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f6f7ff"), MISTL = hx("#968db3");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function circ(u, v, ru, rv, n) {
    const pts = [], m = n || 24;
    for (let i = 0; i < m; i++) pts.push([u + Math.cos(i * TAU / m) * ru, v + Math.sin(i * TAU / m) * rv]);
    return pts;
  }

  let prims = [], post = [], cells = [], mist = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + Z * (w[0] - w[1])), Math.round(OY + Z * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(ax, u0, u1, pts, mat, pat) { // 凸多角形(反時計回り)の角柱。ax 0:z 1:y 2:x
    const pl = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      pl.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    const k = ax === 0 ? 2 : ax === 1 ? 1 : 0, cap = [0, 0, 0, u1, 0, 0, 0, -u0];
    cap[k] = 1; cap[4 + k] = -1;
    pl.push(...cap);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (const u of [u0, u1]) {
      const v = ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
      for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], v[i]); hi[i] = Math.max(hi[i], v[i]); }
    }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    rot(M, p, move) { // world = M * (local - p) + p + move
      const v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    edge(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    zpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) { // 器：壁の厚みwと中身の高さzf
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ring(cx, cy, z0, z1, ro, ri, mat, pat) { // 穴の抜けた輪
      add(4, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, ro, ri], r: Math.hypot(ro, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿った丸い棒
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.8, Math.min(r0, r1) * 0.75)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    line(p, q, c, tol) { post.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    art(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); post.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    px(x, y, c) { post.push([2, x, y, c]); },
    behind(x, y, c) { post.push([3, x, y, c]); },
    cell(x, y, d, c, line) { cells.push([Math.round(x), Math.round(y), d, c, line]); },
    spark(x, y, r, c) {
      if (r < 0) return;
      post.push([2, x, y, WHITE]);
      for (let k = 1; k <= r; k++) {
        const v = k === r ? (c || hx("#ffe66d")) : WHITE;
        post.push([2, x - k, y, v], [2, x + k, y, v], [2, x, y - k, v], [2, x, y + k, v]);
      }
    },
    tw(t, at, x, y, c) { const d = (t - at + N) % N; if (d < 8) S.spark(x, y, [0, 1, 2, 3, 3, 2, 1, 0][d], c); },
    puff(x, y) { mist.push([x, y]); },
    steam(x, y, h, t, seed) { // 画面座標(x,y)から立つ湯気・煙
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(t / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const u = Math.round(x + Math.sin(k * 0.45 - t * Math.PI / 12 + seed) * 1.8);
        mist.push([u, y - k]);
        if (k > 2 && k < h - 4) mist.push([u + 1, y - k]);
      }
    },
    scr
  };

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
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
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
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = p.k === 4 ? 0 : q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      let top = sb >= zb;
      s = top ? zb : sb;
      if (s < lo) return false;
      let inner = false;
      if (p.k === 4) {
        const Bi = ux * dx + uy * dy, Di = Bi * Bi - A * (ux * ux + uy * uy - q[5] * q[5]);
        if (Di > 0) {
          const c = (-Bi - Math.sqrt(Di)) / A, d = (-Bi + Math.sqrt(Di)) / A;
          if (s > c && s < d) { if (c < lo) return false; s = c; inner = true; }
        }
      }
      if (inner) {
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = -x / l; hny = -y / l; hnz = 0; hin = true;
      } else if (top) {
        hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
    for (const p of prims) {
      const bx = OX + Z * (p.bc[0] - p.bc[1]), by = OY + Z * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = Z * p.r * 1.4143 + 1, ry = Z * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / Z, sy = (y + 0.5 - OY) / Z, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function compose() {
    for (const c of cells) {
      const x = c[0], y = c[1];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (c[2] <= dep[i]) continue;
      dep[i] = c[2]; col[i] = c[3]; lin[i] = c[4] || c[3]; oid[i] = 999; hard[i] = 0;
    }
    buf.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + (k === 0 ? -1 : k === 1 ? 1 : k === 2 ? -size : size);
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const s of post) {
      if (s[0] === 2) put(s[1], s[2], s[3]);
      else if (s[0] === 3) { if (s[1] >= 0 && s[1] < size && !buf[s[2] * size + s[1]]) put(s[1], s[2], s[3]); }
      else if (s[0] === 0) {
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
      for (const d of [-1, 1, -size, size]) {
        const i = m[1] * size + m[0] + d, x = i % size, y = (i / size) | 0;
        if (!buf[i]) put(x, y, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }
  function render(t) {
    if (!base) { // 動かない部分は一度だけ描いて使い回す
      prims = []; post = []; cells = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0);
      still(S);
      raster();
      base = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), hard: hard.slice(), post: post.slice(), nid };
    }
    col.set(base.col); lin.set(base.lin); dep.set(base.dep); oid.set(base.oid); hard.set(base.hard);
    prims = []; post = base.post.slice(); cells = []; mist = []; curM = null; curT = null; nid = base.nid; gid = 0; strong = false;
    move(t, S);
    raster();
    compose();
  }

  OX = 39; OY = 58;
  const body = ramp("#c2cbda", 0.45), bodyD = ramp("#7e889e", 0.45), red = ramp("#e02a3c", 0.55), redD = ramp("#b01832", 0.5), pink = ramp("#ff8a94", 0.3), snow = ramp("#fff0f2", 0.2);
  const clear = ramp("#cdeaf8", 0.3), frame = ramp("#eef8ff", 0.25), black = ramp("#34303e", 0.6), green = flat("#48e070"), amber = flat("#ffc63a");
  function still(S) {
    for (const x of [-15, 15]) for (const y of [-7, 7]) S.box(x, y, 0.8, 2, 2, 0.8, black);
    S.edge(() => S.box(0, 0, 7.5, 19, 11, 6, body, (x, y, z, i, nx, ny, nz) => {
      if (nz > 0.5) return body;
      if (z > 12.4 || z < 2.8) return bodyD;
      if (ny > 0.5) {
        if (x > -15 && x < -1 && z > 4.4 && z < 11) return (z > 6.8 && z < 8.6 && x > -12 && x < -4) ? snow : red;
        if (x > 3 && x < 15 && z > 4 && z < 11) return Math.floor(z * 0.8) % 2 ? bodyD : body;
      }
      return body;
    }));
    S.edge(() => S.box(0, 0, 14.6, 18.4, 10.4, 1.1, bodyD));
    S.edge(() => S.box(20.2, 1, 24, 1.6, 2.6, 4, black));
    S.box(21, 1, 18.5, 1, 1.2, 2.4, bodyD);
  }
  function move(t, S) {
    const a = t / N * TAU;
    S.edge(() => S.box(0, 0, 24.6, 18, 10, 9, clear, (x, y, z, i, nx, ny, nz) => {
      if (nz > 0.5) return clear;
      const front = ny > 0.5, u = front ? x : y, edge = front ? 16.6 : 8.6;
      if (Math.abs(u) > edge) return frame;
      const lvl = 29.4 + Math.sin(u * 0.4 - a * 2) * 0.8;
      if (z > lvl) return (front && u + z * 0.9 > 14 && u + z * 0.9 < 17) ? WH : clear;
      if (front && ((u > -14.6 && u < -13 && z > 18) || (u > -12 && u < -11.2 && z > 20))) return WH;
      if (front) {
        const dz = z - 23, ph = ((u + dz * 0.9 - t * 0.75) % 12 + 12) % 12;
        if (Math.abs(dz) < 5.6 && ph < 3.4) return ph < 1.1 ? snow : pink;
        if (Math.abs(dz) < 0.8) return pink;
      }
      const h = (Math.floor(u + 30) * 31 + Math.floor(z) * 17) % 41;
      if (h === 0) return (Math.floor(u + 30) + Math.floor(t / 4)) % 3 ? pink : WH;
      if (h === 13) return redD;
      return z > lvl - 1.6 ? pink : red;
    }));
    S.edge(() => S.box(0, 0, 35.4, 19, 11, 1.8, red));
    S.box(0, 0, 37.8, 7, 4.5, 0.8, redD);
    S.art([17, 11.2, 9], ["gg", "gg"], { g: (t % 24 < 16 ? green[2] : hx("#1c7a3a")) }, 5);
    S.art([1, 11.2, 10], ["yy"], { y: amber[2] }, 5);
    const p = S.scr(-10, 10, 27), q = S.scr(9, 11, 21), r = S.scr(-8, -2, 37);
    S.tw(t, 3, p[0], p[1]);
    S.tw(t, 19, q[0], q[1]);
    S.tw(t, 34, r[0], r[1]);
  }
  const WH = flat("#ffffff");

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return electric_slushie_maker_iso;
},
function(){
const map_measuring_opisometer_iso = (() => {
  // 地図の曲線を転がして測るキルビメータ　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48, TAU = Math.PI * 2, LEN = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  let OX = 40, OY = 52, Z = 1, base = null; // Z：立体の表示倍率

  // 2:1アイソメ投影 sx = OX + (x - y), sy = OY + (x + y) / 2 - z
  // 画面の各点から視線(1,1,1)方向に立体との交点を求め、面の向きで明暗を決める。
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [48, 16, 58], L = [255, 249, 226];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f6f7ff"), MISTL = hx("#968db3");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function circ(u, v, ru, rv, n) {
    const pts = [], m = n || 24;
    for (let i = 0; i < m; i++) pts.push([u + Math.cos(i * TAU / m) * ru, v + Math.sin(i * TAU / m) * rv]);
    return pts;
  }

  let prims = [], post = [], cells = [], mist = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + Z * (w[0] - w[1])), Math.round(OY + Z * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(ax, u0, u1, pts, mat, pat) { // 凸多角形(反時計回り)の角柱。ax 0:z 1:y 2:x
    const pl = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      pl.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    const k = ax === 0 ? 2 : ax === 1 ? 1 : 0, cap = [0, 0, 0, u1, 0, 0, 0, -u0];
    cap[k] = 1; cap[4 + k] = -1;
    pl.push(...cap);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (const u of [u0, u1]) {
      const v = ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
      for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], v[i]); hi[i] = Math.max(hi[i], v[i]); }
    }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    rot(M, p, move) { // world = M * (local - p) + p + move
      const v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    edge(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    zpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) { // 器：壁の厚みwと中身の高さzf
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ring(cx, cy, z0, z1, ro, ri, mat, pat) { // 穴の抜けた輪
      add(4, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, ro, ri], r: Math.hypot(ro, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿った丸い棒
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.8, Math.min(r0, r1) * 0.75)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    line(p, q, c, tol) { post.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    art(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); post.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    px(x, y, c) { post.push([2, x, y, c]); },
    behind(x, y, c) { post.push([3, x, y, c]); },
    cell(x, y, d, c, line) { cells.push([Math.round(x), Math.round(y), d, c, line]); },
    spark(x, y, r, c) {
      if (r < 0) return;
      post.push([2, x, y, WHITE]);
      for (let k = 1; k <= r; k++) {
        const v = k === r ? (c || hx("#ffe66d")) : WHITE;
        post.push([2, x - k, y, v], [2, x + k, y, v], [2, x, y - k, v], [2, x, y + k, v]);
      }
    },
    tw(t, at, x, y, c) { const d = (t - at + N) % N; if (d < 8) S.spark(x, y, [0, 1, 2, 3, 3, 2, 1, 0][d], c); },
    puff(x, y) { mist.push([x, y]); },
    steam(x, y, h, t, seed) { // 画面座標(x,y)から立つ湯気・煙
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(t / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const u = Math.round(x + Math.sin(k * 0.45 - t * Math.PI / 12 + seed) * 1.8);
        mist.push([u, y - k]);
        if (k > 2 && k < h - 4) mist.push([u + 1, y - k]);
      }
    },
    scr
  };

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
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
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
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = p.k === 4 ? 0 : q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      let top = sb >= zb;
      s = top ? zb : sb;
      if (s < lo) return false;
      let inner = false;
      if (p.k === 4) {
        const Bi = ux * dx + uy * dy, Di = Bi * Bi - A * (ux * ux + uy * uy - q[5] * q[5]);
        if (Di > 0) {
          const c = (-Bi - Math.sqrt(Di)) / A, d = (-Bi + Math.sqrt(Di)) / A;
          if (s > c && s < d) { if (c < lo) return false; s = c; inner = true; }
        }
      }
      if (inner) {
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = -x / l; hny = -y / l; hnz = 0; hin = true;
      } else if (top) {
        hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
    for (const p of prims) {
      const bx = OX + Z * (p.bc[0] - p.bc[1]), by = OY + Z * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = Z * p.r * 1.4143 + 1, ry = Z * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / Z, sy = (y + 0.5 - OY) / Z, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function compose() {
    for (const c of cells) {
      const x = c[0], y = c[1];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (c[2] <= dep[i]) continue;
      dep[i] = c[2]; col[i] = c[3]; lin[i] = c[4] || c[3]; oid[i] = 999; hard[i] = 0;
    }
    buf.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + (k === 0 ? -1 : k === 1 ? 1 : k === 2 ? -size : size);
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const s of post) {
      if (s[0] === 2) put(s[1], s[2], s[3]);
      else if (s[0] === 3) { if (s[1] >= 0 && s[1] < size && !buf[s[2] * size + s[1]]) put(s[1], s[2], s[3]); }
      else if (s[0] === 0) {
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
      for (const d of [-1, 1, -size, size]) {
        const i = m[1] * size + m[0] + d, x = i % size, y = (i / size) | 0;
        if (!buf[i]) put(x, y, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }
  function render(t) {
    if (!base) { // 動かない部分は一度だけ描いて使い回す
      prims = []; post = []; cells = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0);
      still(S);
      raster();
      base = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), hard: hard.slice(), post: post.slice(), nid };
    }
    col.set(base.col); lin.set(base.lin); dep.set(base.dep); oid.set(base.oid); hard.set(base.hard);
    prims = []; post = base.post.slice(); cells = []; mist = []; curM = null; curT = null; nid = base.nid; gid = 0; strong = false;
    move(t, S);
    raster();
    compose();
  }

  OX = 43; OY = 57; Z = 0.91;
  const paper = ramp("#f0dcae", 0.36), paperL = ramp("#f8ecc8", 0.3), sea = ramp("#8cc8d8", 0.35), land = ramp("#a8c878", 0.4), road = ramp("#d8402e", 0.4), ink = ramp("#a8845a", 0.4);
  const silver = ramp("#c4cbd8", 0.5), face = ramp("#fbfaf4", 0.22), brass = ramp("#e0a832", 0.55), brassD = ramp("#8a5c14", 0.5), dark = ramp("#4a3c48", 0.6);
  const path = x => 5 + 4.2 * Math.sin(x * 0.2 + 0.6);
  function still(S) {
    S.box(0, 1, 1, 23, 13, 1, paper, (x, y, z, i, nx, ny, nz) => {
      if (nz < 0.5) return ink;
      if (Math.abs(y - path(x)) < 1.05) return ((Math.floor(x) + 40) % 5 < 3) ? road : paperL;
      if (Math.abs(x) > 21.6 || y < -10.8 || y > 12.8) return paperL;
      if (Math.hypot((x + 12) / 1.5, y + 7) < 5 + Math.sin(x * 1.3) * 0.7) return land;
      if (x > 8 + Math.sin(y * 0.7) * 2.4 && y < -1) return sea;
      if (Math.abs(x - 6) < 0.55 || Math.abs(y + 4) < 0.55) return ink;
      return paper;
    });
  }
  function move(t, S) {
    const a = t / N * TAU, wx = 9 * Math.sin(a), wy = path(wx), spin = wx / 4.2;
    const Y = 4, zc = 8;
    S.edge(() => S.ypr(wy - 1.5, wy + 1.5, circ(wx, zc, 6.2, 6.2, 24), brass, (x, y, z) => {
      const dx = x - wx, dz = z - zc, r = Math.hypot(dx, dz), g = Math.atan2(dz, dx) + spin;
      if (r > 4.6) return ((g * 12 / TAU) % 1 + 1) % 1 < 0.35 ? brassD : brass;
      if (r < 1.5) return dark;
      return ((g * 4 / TAU) % 1 + 1) % 1 < 0.3 ? brass : brassD;
    }));
    S.edge(() => S.box(wx, wy + 2.4, 13, 1.4, 1, 5.6, silver));
    S.edge(() => S.box(wx, Y, 16.6, 2.6, 2.6, 2.2, brass));
    const cz = 30;
    S.edge(() => S.ypr(Y - 2.6, Y + 2.6, circ(wx, cz, 13, 13, 32), silver, (x, y, z, i, nx, ny, nz) => {
      if (y < Y + 2.5) return silver;
      const dx = x - wx, dz = z - cz, r = Math.hypot(dx, dz), g = Math.atan2(dz, dx);
      if (r > 11.2) return silver;
      if (r > 10.2) return dark;
      const k = ((g * 12 / TAU) % 1 + 1) % 1;
      if (r > 7.6 && (k < 0.14 || k > 0.86)) return dark;
      if (r > 8.8 && ((g * 36 / TAU) % 1 + 1) % 1 < 0.22) return ink;
      if (Math.abs(r - 4.6) < 0.45 && dz < -1) return ink;
      const n = 2.2 - wx * 0.15, along = dx * Math.cos(n) + dz * Math.sin(n), side = -dx * Math.sin(n) + dz * Math.cos(n);
      if (r < 1.8) return brass;
      if (along > -3.6 && along < 9.2 && Math.abs(side) < (along > 0 ? 0.85 : 1.2)) return road;
      return face;
    }));
    S.edge(() => S.box(wx, Y, 43.8, 2.2, 2, 1.4, brass));
    S.rot(Rx(-Math.PI / 2), [wx, Y, 49]);
    S.edge(() => S.ring(wx, Y, 47.6, 50.4, 4.8, 2.6, silver));
    S.end();
    const p = S.scr(wx - 6, Y + 3, 36);
    S.px(p[0], p[1], WHITE); S.px(p[0] + 1, p[1] - 1, WHITE); S.px(p[0] - 1, p[1] + 1, WHITE); S.px(p[0] - 1, p[1] + 2, WHITE);
    S.tw(t, 6, 66, 22, hx("#ffe58a"));
    S.tw(t, 30, 17, 33, hx("#ffe58a"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return map_measuring_opisometer_iso;
},
function(){
const fireplace_bellows_stand_iso = (() => {
  // 火かき棒とほうきが掛かる暖炉用具立て　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48, TAU = Math.PI * 2, LEN = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  let OX = 40, OY = 52, Z = 1, base = null; // Z：立体の表示倍率

  // 2:1アイソメ投影 sx = OX + (x - y), sy = OY + (x + y) / 2 - z
  // 画面の各点から視線(1,1,1)方向に立体との交点を求め、面の向きで明暗を決める。
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [48, 16, 58], L = [255, 249, 226];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f6f7ff"), MISTL = hx("#968db3");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function circ(u, v, ru, rv, n) {
    const pts = [], m = n || 24;
    for (let i = 0; i < m; i++) pts.push([u + Math.cos(i * TAU / m) * ru, v + Math.sin(i * TAU / m) * rv]);
    return pts;
  }

  let prims = [], post = [], cells = [], mist = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + Z * (w[0] - w[1])), Math.round(OY + Z * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(ax, u0, u1, pts, mat, pat) { // 凸多角形(反時計回り)の角柱。ax 0:z 1:y 2:x
    const pl = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      pl.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    const k = ax === 0 ? 2 : ax === 1 ? 1 : 0, cap = [0, 0, 0, u1, 0, 0, 0, -u0];
    cap[k] = 1; cap[4 + k] = -1;
    pl.push(...cap);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (const u of [u0, u1]) {
      const v = ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
      for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], v[i]); hi[i] = Math.max(hi[i], v[i]); }
    }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    rot(M, p, move) { // world = M * (local - p) + p + move
      const v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    edge(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    zpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) { // 器：壁の厚みwと中身の高さzf
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ring(cx, cy, z0, z1, ro, ri, mat, pat) { // 穴の抜けた輪
      add(4, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, ro, ri], r: Math.hypot(ro, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿った丸い棒
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.8, Math.min(r0, r1) * 0.75)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    line(p, q, c, tol) { post.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    art(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); post.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    px(x, y, c) { post.push([2, x, y, c]); },
    behind(x, y, c) { post.push([3, x, y, c]); },
    cell(x, y, d, c, line) { cells.push([Math.round(x), Math.round(y), d, c, line]); },
    spark(x, y, r, c) {
      if (r < 0) return;
      post.push([2, x, y, WHITE]);
      for (let k = 1; k <= r; k++) {
        const v = k === r ? (c || hx("#ffe66d")) : WHITE;
        post.push([2, x - k, y, v], [2, x + k, y, v], [2, x, y - k, v], [2, x, y + k, v]);
      }
    },
    tw(t, at, x, y, c) { const d = (t - at + N) % N; if (d < 8) S.spark(x, y, [0, 1, 2, 3, 3, 2, 1, 0][d], c); },
    puff(x, y) { mist.push([x, y]); },
    steam(x, y, h, t, seed) { // 画面座標(x,y)から立つ湯気・煙
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(t / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const u = Math.round(x + Math.sin(k * 0.45 - t * Math.PI / 12 + seed) * 1.8);
        mist.push([u, y - k]);
        if (k > 2 && k < h - 4) mist.push([u + 1, y - k]);
      }
    },
    scr
  };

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
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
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
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = p.k === 4 ? 0 : q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      let top = sb >= zb;
      s = top ? zb : sb;
      if (s < lo) return false;
      let inner = false;
      if (p.k === 4) {
        const Bi = ux * dx + uy * dy, Di = Bi * Bi - A * (ux * ux + uy * uy - q[5] * q[5]);
        if (Di > 0) {
          const c = (-Bi - Math.sqrt(Di)) / A, d = (-Bi + Math.sqrt(Di)) / A;
          if (s > c && s < d) { if (c < lo) return false; s = c; inner = true; }
        }
      }
      if (inner) {
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = -x / l; hny = -y / l; hnz = 0; hin = true;
      } else if (top) {
        hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
    for (const p of prims) {
      const bx = OX + Z * (p.bc[0] - p.bc[1]), by = OY + Z * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = Z * p.r * 1.4143 + 1, ry = Z * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / Z, sy = (y + 0.5 - OY) / Z, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function compose() {
    for (const c of cells) {
      const x = c[0], y = c[1];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (c[2] <= dep[i]) continue;
      dep[i] = c[2]; col[i] = c[3]; lin[i] = c[4] || c[3]; oid[i] = 999; hard[i] = 0;
    }
    buf.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + (k === 0 ? -1 : k === 1 ? 1 : k === 2 ? -size : size);
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const s of post) {
      if (s[0] === 2) put(s[1], s[2], s[3]);
      else if (s[0] === 3) { if (s[1] >= 0 && s[1] < size && !buf[s[2] * size + s[1]]) put(s[1], s[2], s[3]); }
      else if (s[0] === 0) {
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
      for (const d of [-1, 1, -size, size]) {
        const i = m[1] * size + m[0] + d, x = i % size, y = (i / size) | 0;
        if (!buf[i]) put(x, y, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }
  function render(t) {
    if (!base) { // 動かない部分は一度だけ描いて使い回す
      prims = []; post = []; cells = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0);
      still(S);
      raster();
      base = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), hard: hard.slice(), post: post.slice(), nid };
    }
    col.set(base.col); lin.set(base.lin); dep.set(base.dep); oid.set(base.oid); hard.set(base.hard);
    prims = []; post = base.post.slice(); cells = []; mist = []; curM = null; curT = null; nid = base.nid; gid = 0; strong = false;
    move(t, S);
    raster();
    compose();
  }

  OX = 40; OY = 62; Z = 0.91;
  const iron = ramp("#3c3a4c", 0.65), ironL = ramp("#5c5a70", 0.6), brass = ramp("#dca432", 0.55), straw = ramp("#e0b048", 0.5), strawD = ramp("#a87424", 0.5), cord = ramp("#a83430", 0.5);
  function still(S) {
    S.edge(() => S.zpr(0, 2.6, circ(0, 0, 14.5, 14.5), iron));
    S.edge(() => S.zpr(2.6, 4.4, circ(0, 0, 11.5, 11.5), ironL));
    S.edge(() => S.cyl(0, 0, 4.4, 8, 4, 2, iron));
    S.cyl(0, 0, 8, 47, 1.8, 1.8, iron);
    S.edge(() => S.ell(0, 0, 47.5, 3, 3, 2.4, brass));
    S.rot(mul(Rz(-Math.PI / 4), Rx(-Math.PI / 2)), [0, 0, 54.5]);
    S.edge(() => S.ring(0, 0, 53.4, 55.6, 5.2, 2.8, brass));
    S.end();
    S.edge(() => S.chain([[-17, 17, 43], [17, -17, 43]], 1.3, 1.3, ironL));
    for (const s of [-1, 1]) S.edge(() => S.ell(s * 17.6, -s * 17.6, 43, 2.2, 2.2, 2.2, brass));
  }
  function move(t, S) {
    const a = t / N * TAU;
    const hang = (i, u, fn) => {
      const sw = 0.075 * Math.sin(a + i * 1.7), x = u + 2, y = -u + 2;
      const at = (du, z) => { const k = du + sw * (43 - z); return [x + k * 0.707, y - k * 0.707, z]; };
      S.line([u, -u, 43], at(0, 39), iron[1], 8);
      S.edge(() => S.chain([at(0, 39), at(0, 32)], 1.9, 1.9, brass));
      S.ball(at(0, 39.6), 2.2, brass);
      fn(at);
      const p = S.scr(...at(-0.8, 37));
      S.tw(t, i * 12 + 3, p[0], p[1]);
    };
    hang(0, -13.5, at => {
      S.edge(() => S.chain([at(0, 32), at(0, 9)], 1.2, 1.2, iron));
      S.edge(() => S.chain([at(0, 13), at(-2.6, 13), at(-3.6, 16.4)], 1.2, 0.9, iron));
    });
    hang(1, -5, at => {
      S.edge(() => S.chain([at(0, 32), at(-2.6, 22), at(-2.6, 12), at(-1.2, 8.6)], 1.05, 1.05, ironL));
      S.edge(() => S.chain([at(0, 32), at(2.6, 22), at(2.6, 12), at(1.2, 8.6)], 1.05, 1.05, ironL));
      S.ball(at(0, 30), 1.7, brass);
    });
    hang(2, 4.5, at => {
      S.edge(() => S.chain([at(0, 32), at(0, 18)], 1.2, 1.2, iron));
      S.edge(() => S.grp(() => {
        for (let z = 7.5; z <= 18; z += 1.5) {
          const w = 4.6 - Math.max(0, z - 13) * 0.55;
          S.chain([at(-w, z), at(w, z)], 1.2, 1.2, z < 9 ? ironL : iron);
        }
      }));
    });
    hang(3, 13.5, at => {
      S.edge(() => S.chain([at(0, 32), at(0, 21)], 1.2, 1.2, iron));
      S.edge(() => S.chain([at(0, 21), at(0, 18.6)], 2.6, 2.8, cord));
      S.edge(() => S.grp(() => {
        for (let j = -4; j <= 4; j++) S.chain([at(j * 0.45, 17.6), at(j * 1.15, 7 + Math.abs(j) * 0.35)], 1.1, 0.95, j % 2 ? strawD : straw);
      }));
    });
    S.tw(t, 20, 31, 12, hx("#ffe58a"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return fireplace_bellows_stand_iso;
},
function(){
const coin_sorter_counter_iso = (() => {
  // 硬貨が筒ごとに落ちる卓上の硬貨選別機　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48, TAU = Math.PI * 2, LEN = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  let OX = 40, OY = 52, Z = 1, base = null; // Z：立体の表示倍率

  // 2:1アイソメ投影 sx = OX + (x - y), sy = OY + (x + y) / 2 - z
  // 画面の各点から視線(1,1,1)方向に立体との交点を求め、面の向きで明暗を決める。
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [48, 16, 58], L = [255, 249, 226];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f6f7ff"), MISTL = hx("#968db3");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function circ(u, v, ru, rv, n) {
    const pts = [], m = n || 24;
    for (let i = 0; i < m; i++) pts.push([u + Math.cos(i * TAU / m) * ru, v + Math.sin(i * TAU / m) * rv]);
    return pts;
  }

  let prims = [], post = [], cells = [], mist = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + Z * (w[0] - w[1])), Math.round(OY + Z * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(ax, u0, u1, pts, mat, pat) { // 凸多角形(反時計回り)の角柱。ax 0:z 1:y 2:x
    const pl = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      pl.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    const k = ax === 0 ? 2 : ax === 1 ? 1 : 0, cap = [0, 0, 0, u1, 0, 0, 0, -u0];
    cap[k] = 1; cap[4 + k] = -1;
    pl.push(...cap);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (const u of [u0, u1]) {
      const v = ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
      for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], v[i]); hi[i] = Math.max(hi[i], v[i]); }
    }
    add(0, { pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    rot(M, p, move) { // world = M * (local - p) + p + move
      const v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    edge(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    zpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) { // 器：壁の厚みwと中身の高さzf
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ring(cx, cy, z0, z1, ro, ri, mat, pat) { // 穴の抜けた輪
      add(4, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, ro, ri], r: Math.hypot(ro, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿った丸い棒
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.8, Math.min(r0, r1) * 0.75)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    line(p, q, c, tol) { post.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    art(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); post.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    px(x, y, c) { post.push([2, x, y, c]); },
    behind(x, y, c) { post.push([3, x, y, c]); },
    cell(x, y, d, c, line) { cells.push([Math.round(x), Math.round(y), d, c, line]); },
    spark(x, y, r, c) {
      if (r < 0) return;
      post.push([2, x, y, WHITE]);
      for (let k = 1; k <= r; k++) {
        const v = k === r ? (c || hx("#ffe66d")) : WHITE;
        post.push([2, x - k, y, v], [2, x + k, y, v], [2, x, y - k, v], [2, x, y + k, v]);
      }
    },
    tw(t, at, x, y, c) { const d = (t - at + N) % N; if (d < 8) S.spark(x, y, [0, 1, 2, 3, 3, 2, 1, 0][d], c); },
    puff(x, y) { mist.push([x, y]); },
    steam(x, y, h, t, seed) { // 画面座標(x,y)から立つ湯気・煙
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(t / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const u = Math.round(x + Math.sin(k * 0.45 - t * Math.PI / 12 + seed) * 1.8);
        mist.push([u, y - k]);
        if (k > 2 && k < h - 4) mist.push([u + 1, y - k]);
      }
    },
    scr
  };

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
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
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
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = p.k === 4 ? 0 : q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      let top = sb >= zb;
      s = top ? zb : sb;
      if (s < lo) return false;
      let inner = false;
      if (p.k === 4) {
        const Bi = ux * dx + uy * dy, Di = Bi * Bi - A * (ux * ux + uy * uy - q[5] * q[5]);
        if (Di > 0) {
          const c = (-Bi - Math.sqrt(Di)) / A, d = (-Bi + Math.sqrt(Di)) / A;
          if (s > c && s < d) { if (c < lo) return false; s = c; inner = true; }
        }
      }
      if (inner) {
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = -x / l; hny = -y / l; hnz = 0; hin = true;
      } else if (top) {
        hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
    for (const p of prims) {
      const bx = OX + Z * (p.bc[0] - p.bc[1]), by = OY + Z * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = Z * p.r * 1.4143 + 1, ry = Z * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / Z, sy = (y + 0.5 - OY) / Z, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function compose() {
    for (const c of cells) {
      const x = c[0], y = c[1];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (c[2] <= dep[i]) continue;
      dep[i] = c[2]; col[i] = c[3]; lin[i] = c[4] || c[3]; oid[i] = 999; hard[i] = 0;
    }
    buf.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + (k === 0 ? -1 : k === 1 ? 1 : k === 2 ? -size : size);
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const s of post) {
      if (s[0] === 2) put(s[1], s[2], s[3]);
      else if (s[0] === 3) { if (s[1] >= 0 && s[1] < size && !buf[s[2] * size + s[1]]) put(s[1], s[2], s[3]); }
      else if (s[0] === 0) {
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
      for (const d of [-1, 1, -size, size]) {
        const i = m[1] * size + m[0] + d, x = i % size, y = (i / size) | 0;
        if (!buf[i]) put(x, y, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }
  function render(t) {
    if (!base) { // 動かない部分は一度だけ描いて使い回す
      prims = []; post = []; cells = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0);
      still(S);
      raster();
      base = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), hard: hard.slice(), post: post.slice(), nid };
    }
    col.set(base.col); lin.set(base.lin); dep.set(base.dep); oid.set(base.oid); hard.set(base.hard);
    prims = []; post = base.post.slice(); cells = []; mist = []; curM = null; curT = null; nid = base.nid; gid = 0; strong = false;
    move(t, S);
    raster();
    compose();
  }

  OX = 40; OY = 56;
  const body = ramp("#3a3a50", 0.6), bodyL = ramp("#5a5c78", 0.55), black = ramp("#24222e", 0.6), glass = ramp("#cfe6f4", 0.32), rimG = ramp("#eef8ff", 0.25);
  const goldR = ramp("#f0bc30", 0.52), silverR = ramp("#c2cad6", 0.5), green = hx("#4cff8a"), lcd = flat("#122c22"), redB = ramp("#e8404a");
  const TX = [-16.5, -5.5, 5.5, 16.5];
  function coin(S, x, y, z, m, r) {
    S.edge(() => S.zpr(z, z + 1.6, circ(x, y, r, r, 14), m));
  }
  function still(S) {
    for (const x of [-20, 20]) for (const y of [-7, 7]) S.box(x, y, 0.6, 2, 2, 0.6, black);
    S.box(0, 0, 5, 23.5, 10, 4, body, (x, y, z, i, nx, ny, nz) => {
      if (nz > 0.5) return bodyL;
      if (z > 7.8) return bodyL;
      if (ny > 0.5 && x > -9 && x < 9 && z > 2.6 && z < 7.4) return lcd;
      return body;
    });
    for (const x of TX) S.zpr(9, 10.4, circ(x, 0, 5.6, 5.6, 20), bodyL);
    S.art([-17, 10.2, 5], [".rr.", "rrrr", ".rr."], { r: redB[2] }, 4);
    S.art([17, 10.2, 5], [".bb.", "bbbb", ".bb."], { b: hx("#3a8cf0") }, 4);
  }
  function move(t, S) {
    TX.forEach((x, i) => {
      const tp = (t + i * 6) % 24, m = i % 2 ? silverR : goldR, h = 17 + ((i * 3) % 5);
      const top = tp < 8 ? h : h + 3 - 3 * (tp - 8) / 16;
      const fall = tp < 8 ? 29 - (29 - h) * (tp / 8) * (tp / 8) : -9;
      S.cyl(x, 0, 10.4, 31, 4.7, 4.7, glass, (px, py, pz) => {
        const g = Math.atan2(py, px - x), shineBand = g > 1.75 && g < 2.15;
        if (pz < top) {
          if ((top - pz) % 2.6 < 0.95) return m.map((v, n) => m[Math.max(0, n - 2)]);
          return shineBand ? m.map((v, n) => m[Math.min(4, n + 2)]) : m;
        }
        if (pz >= fall && pz < fall + 2.4) return m.map((v, n) => m[Math.min(4, n + 1)]);
        return shineBand ? WH : glass;
      });
      if (tp >= 8 && tp < 12) {
        const p = S.scr(x + 2, 4, h + 4);
        S.spark(p[0], p[1], tp < 10 ? 2 : 1);
      }
    });
    S.edge(() => S.box(0, 0, 33.2, 24, 9, 2.2, black, (x, y, z, i, nx, ny, nz) => {
      if (nz > 0.5) {
        if (Math.abs(x) > 22.2 || Math.abs(y) > 7.4) return bodyL;
        for (let k = 0; k < 4; k++) if (Math.abs(x - TX[k]) < 4 && Math.abs(y) < 1.2) return flat2;
        return black;
      }
      return Math.abs(z - 33.2) < 0.6 ? bodyL : black;
    }));
    coin(S, -11, -3, 35.4, goldR, 4); coin(S, -10, -2.4, 37, goldR, 4); coin(S, 4, -3.6, 35.4, silverR, 3.6); coin(S, 13, 3, 35.4, goldR, 3.8);
    const k = (t % 24) / 24;
    if (k < 0.55) coin(S, -1, 1.5, 47 - 11.6 * (k / 0.55) * (k / 0.55), Math.floor(t / 24) ? silverR : goldR, 4);
    for (let j = 0; j < 6; j++) S.art([-7 + j * 2.8, 10.2, 5], ["g", "g"], { g: (j + Math.floor(t / 4)) % 6 < 4 ? green : hx("#1f6a42") }, 4);
    const p = S.scr(-11, -2, 39), q = S.scr(20, 8, 35);
    S.tw(t, 14, p[0], p[1]);
    S.tw(t, 38, q[0], q[1]);
  }
  const WH = flat("#ffffff"), flat2 = flat("#08070c");

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return coin_sorter_counter_iso;
}
]);
