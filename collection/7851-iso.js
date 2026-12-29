window.pixelBatch("7851-iso",[
function(){
const diving_weight_belt_iso = (() => {
  // 青い鉛ブロックが並ぶ素潜り用ウェイト帯　12fps・48コマ（2:1アイソメ立体）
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

  OX = 41; OY = 57; Z = 0.9;
  const belt = ramp("#3b3d4c", 0.6), blue = ramp("#1f7fe0"), steel = ramp("#c3cbd8"), stitch = ramp("#767b90");
  function still() {}
  function move(t, S) {
    const a = t / N * TAU;
    const wy = x => 2.4 * Math.sin(x * 0.15 - a), wz = x => 15 + 3.4 * Math.sin(x * 0.15 - a + 1.2);
    S.rot(Rz(-0.46), [0, 0, 15]);
    S.grp(() => {
      for (let x = -20; x <= 27; x += 1.5) S.box(x, wy(x), wz(x), 1.1, 1.1, 4.6, belt, (px, py, pz) => (Math.abs(Math.abs(pz - wz(x)) - 3) < 0.6 && ((Math.floor(px) + 60) % 3 === 0)) ? stitch : belt);
    });
    for (const x of [-12, -2, 8, 18]) {
      const cy = wy(x) + 1, cz = wz(x);
      S.edge(() => S.box(x, cy, cz, 3.3, 3.4, 8, blue, (px, py, pz) => {
        if (py > cy + 3.2 && Math.abs(pz - cz) < 4 && Math.abs(px - x) < 1.3) return belt;
        if (py > cy + 3.2 && px < x - 1.6 && pz > cz + 2) return flat("#a9dcff");
        return blue;
      }));
    }
    const bx = -23, by = wy(bx) + 0.6, bz = wz(bx);
    S.edge(() => S.grp(() => {
      for (const s of [-1, 1]) {
        S.box(bx, by, bz + s * 6, 4.4, 1.5, 1.2, steel);
        S.box(bx + s * 3.6, by, bz, 1, 1.5, 6.4, steel);
      }
      S.box(bx + 1, by + 0.6, bz, 3.4, 1, 0.8, steel);
    }));
    S.end();
    S.tw(t, 10, 17, 31, hx("#9fe0ff"));
    const tip = hx("#1f5f9e"), rim = hx("#62bdf2"), lit = hx("#e6f8ff");
    const bubble = (x, y, r) => {
      if (r === 1) { S.px(x, y - 1, rim); S.px(x - 1, y, rim); S.px(x + 1, y, tip); S.px(x, y + 1, tip); S.px(x, y, lit); return; }
      for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) {
        const d = Math.hypot(i, j);
        if (d > 2.9) continue;
        S.px(x + i, y + j, d > 2 ? (i + j > 0 ? tip : rim) : (i === -1 && j === -1 ? WHITE : lit));
      }
    };
    const list = [[44, 24, 2, 0], [57, 27, 1, 17], [51, 19, 1, 31], [20, 66, 2, 9], [33, 68, 1, 29], [35, 21, 1, 40]];
    for (const [x, y, r, off] of list) {
      const k = (t + off) % N;
      bubble(x + Math.round(Math.sin(k / N * TAU * 2)), y - Math.round(k * 0.33), k > 42 ? 1 : r);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return diving_weight_belt_iso;
},
function(){
const thai_chut_thai_sash_iso = (() => {
  // 肩から金織布を斜めに掛けるタイ礼装布　12fps・48コマ（2:1アイソメ立体）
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

  OX = 37; OY = 63;
  const form = ramp("#ead9c2", 0.42), wood = ramp("#6b3a26"), gold = ramp("#f0b830"), goldL = ramp("#ffdf6a", 0.4);
  const pur = ramp("#7a2bb0", 0.55), purL = ramp("#a54ad6"), shine = ramp("#d99bff", 0.3);
  function still(S) {
    S.zpr(0, 3, circ(0, 0, 11, 11), wood);
    S.cyl(0, 0, 3, 11, 2.6, 2.2, wood);
    S.cyl(0, 0, 40, 47, 4.4, 3.8, form);
    S.zpr(47, 49, circ(0, 0, 4.6, 4.6, 16), gold);
    S.ell(0, 0, 50.5, 2.2, 2.2, 2.2, gold);
  }
  function move(t, S) {
    const a = t / N * TAU;
    const cloth = (x, y, z) => {
      const d = 0.72 * (x - 0.5) - 0.69 * (z - 27) + 0.25 * y, u = 0.69 * (x - 0.5) + 0.72 * (z - 27);
      if (Math.abs(d) > 7) return (z > 17.6 && z < 20.2) ? gold : form;
      const sh = ((u - t * 1.25) % 30 + 30) % 30 < 3;
      if (Math.abs(d) > 4.8) return sh ? goldL : gold;
      const m = Math.abs((((u % 10) + 10) % 10) - 5) + Math.abs(d);
      if (m < 1.3) return goldL;
      if (m > 2.8 && m < 4) return sh ? goldL : gold;
      return sh ? shine : pur;
    };
    S.grp(() => {
      S.ell(0, 0, 14, 11.4, 8.8, 7, form, cloth);
      S.cyl(0, 0, 14, 25, 9.6, 7.8, form, cloth);
      S.ell(0, 0.6, 30, 12.6, 9, 9.4, form, cloth);
      S.ell(0, 0, 35, 14.6, 7.6, 6.4, form, cloth);
    });
    // 肩から垂れる帯
    S.edge(() => S.grp(() => {
      for (let z = 39; z >= 8; z -= 1.5) {
        const k = (39 - z) / 31;
        const x = 14 + k * 7 + Math.sin(k * 5 - a) * 2.2 * k, y = -3 + k * 5 + Math.cos(k * 4 - a) * 1.6 * k, w = 3.4 + k * 2.4;
        S.box(x, y, z, w, 1.1, 1.1, pur, (px, py, pz) => {
          if (px > x + w - 1.3 || px < x - w + 1.3) return gold;
          if (z < 17 && z > 9 && (Math.floor((z - 9) / 2.6) % 2 === 0)) return goldL;
          const m = Math.abs(((pz + 40) % 8) - 4) + Math.abs(px - x);
          if (m > 1.8 && m < 3.1) return gold;
          return (((pz - t * 1.25) % 30 + 30) % 30 < 2.6) ? shine : pur;
        });
      }
      for (let i = 0; i < 5; i++) {
        const k = 1, x = 21 + Math.sin(k * 5 - a) * 2.2 - 5 + i * 2.5, y = 2 + Math.cos(4 - a) * 1.6;
        S.box(x, y, 4.6, 0.7, 0.8, 2.8, gold);
      }
    }));
    S.edge(() => {
      S.ell(13, 3, 39.5, 3.6, 3.6, 3.6, gold);
      S.ell(13.3, 5, 40.5, 1.6, 1.6, 1.6, ramp("#e0345a"));
    });
    const p = S.scr(13, 6, 42);
    S.tw(t, 6, p[0], p[1]);
    S.tw(t, 26, 33, 38, hx("#ffe58a"));
    S.tw(t, 38, 26, 49, hx("#ffe58a"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return thai_chut_thai_sash_iso;
},
function(){
const pineapple_mint_cooler_iso = (() => {
  // 輪切りパインが映える常夏ミント水杯　12fps・48コマ（2:1アイソメ立体）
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

  OX = 44; OY = 66;
  const glass = ramp("#cfe9f6", 0.32), rim = ramp("#eefaff", 0.3), juice = ramp("#f7d64c", 0.3), juiceL = ramp("#ffef9a", 0.25);
  const ice = ramp("#e8fbff", 0.3), mint = ramp("#2fa84a"), vein = ramp("#8fe07a", 0.3), rind = ramp("#c9741a"), flesh = ramp("#ffd32e", 0.35), pale = ramp("#fff0a0", 0.3);
  const red = ramp("#e23c50"), white = ramp("#f8f4ee", 0.3);
  function still(S) {
    S.zpr(1, 4, circ(0, 0, 11.6, 11.6), glass);
  }
  function move(t, S) {
    const a = t / N * TAU;
    S.tube(0, 0, 4, 37, 11.5, 14.5, 1.8, 31, glass, (x, y, z, inner, nx, ny, nz) => {
      if (inner) return nz > 0.5 ? juiceL : glass;
      const ang = Math.atan2(y, x), u = ang * 14;
      if (z > 35.4) return rim;
      if (ang > 1.75 && ang < 1.98 && z > 8 && z < 33) return WH;
      if (ang > 2.1 && ang < 2.2 && z > 12 && z < 30) return WH;
      if (z > 31) return glass;
      if (z > 29.4) return juiceL;
      for (const [cu, cz, s] of ICES) {
        const du = u - cu - Math.sin(a + cz) * 1.2, dz = z - cz - Math.cos(a + cu) * 1.2;
        const d = Math.max(Math.abs(du + dz * 0.45), Math.abs(dz - du * 0.45));
        if (d < s) return d > s - 1 ? ice : juiceL;
      }
      for (const [cu, off] of BUBS) {
        const cz = 8 + (off + t * 0.5) % 20;
        if (Math.abs(u - cu) < 1 && Math.abs(z - cz) < 1) return WH;
      }
      return z < 9 ? ramp9 : juice;
    });
    for (const [x, y, r, off] of [[3, 5, 0.5, 0], [-6, -1, -0.4, 2], [6, -5, 0.9, 4]]) {
      S.rot(mul(Rz(r), Ry(0.25 * Math.sin(a + off))), [x, y, 32], [0, 0, Math.sin(a + off) * 1.1]);
      S.edge(() => S.box(x, y, 32, 3.6, 3.6, 3, ice));
      S.end();
    }
    const stripe = (x, y, z) => (((z + x) % 8 + 8) % 8) < 4 ? red : white;
    S.edge(() => S.chain([[-1, -4, 30], [-5, -12, 49]], 1.7, 1.7, red, stripe));
    for (const [x, y, z, r, tilt] of [[4, -6, 37, -0.5, -0.5], [10, -2, 36, 0.5, 0.25], [3, -1, 39.5, -1.4, -0.3], [8, -9, 41, -0.9, -0.7]]) {
      S.rot(mul(Rz(r), Ry(tilt + 0.07 * Math.sin(a + z))), [x, y, z]);
      S.edge(() => S.ell(x, y, z, 6, 3.4, 1.4, mint, (px, py) => Math.abs(py - y) < 0.55 && px < x + 4 ? vein : (Math.abs(Math.abs(px - x) * 0.6 - Math.abs(py - y)) < 0.35 ? vein : mint)));
      S.end();
    }
    // 縁に差した輪切りパイン
    const c = [-11.5, 9, 37];
    S.rot(mul(Rz(0.15), Rx(-Math.PI / 2 + 0.06 * Math.sin(a))), c);
    S.edge(() => S.ring(c[0], c[1], c[2] - 1.8, c[2] + 1.8, 11, 2.2, flesh, (x, y) => {
      const dx = x - c[0], dy = y - c[1], r = Math.hypot(dx, dy), g = Math.atan2(dy, dx);
      if (r > 9.3) return rind;
      if (r > 8.3 || r < 4) return pale;
      return Math.abs((g * 9 / TAU + 10) % 1 - 0.5) < 0.09 ? pale : flesh;
    }));
    S.end();
    const p = S.scr(-13, 14, 48);
    S.tw(t, 4, p[0], p[1]);
    S.tw(t, 22, 55, 41);
    S.tw(t, 36, 36, 56);
  }
  const ICES = [[20, 24, 4], [8, 27, 3.4], [13, 16, 3.6], [1, 20, 3.2]], BUBS = [[24, 0], [17, 13], [5, 5], [11, 19], [-4, 9]];
  const WH = flat("#fffdf0"), ramp9 = ramp("#e9b93a", 0.35);

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return pineapple_mint_cooler_iso;
},
function(){
const brass_sundial_ring_charm_iso = (() => {
  // 太陽で時刻を読む真鍮の日時計リング飾り　12fps・48コマ（2:1アイソメ立体）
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

  OX = 38; OY = 73;
  const brass = ramp("#d9a62e", 0.55), deep = ramp("#8d5c17", 0.5), lite = ramp("#f8d968", 0.35), dark = flat("#3a2012");
  const beam = hx("#ffe35c"), beam2 = hx("#fff6bd"), halo = hx("#f0a62a");
  function still() {}
  function move(t, S) {
    const a = t / N * TAU, turn = 0.08 + 0.2 * Math.sin(a), c = [0, 0, 30], R = 23;
    const M = mul(Rz(turn), Rx(-Math.PI / 2));
    S.rot(M, c);
    S.edge(() => S.ring(0, 0, 26, 34, R, 15.5, brass, (x, y, z, inner, nx, ny, nz) => {
      if (inner) return deep;
      const r = Math.hypot(x, y), g = Math.atan2(y, x);
      if (nz < 0.5) return Math.abs(z - 30) < 1 ? lite : brass;
      if (Math.hypot(x - 13.8, y + 13.8) < 2.4) return dark;
      if (Math.hypot(x - 13.8, y + 13.8) < 3.5) return lite;
      if (r > 21.4) return lite;
      if (r > 20.3 || r < 16.8) return deep;
      const k = ((g * 36 / TAU) % 1 + 1) % 1, big = Math.round(g * 36 / TAU) % 3 === 0;
      if ((k < 0.2 || k > 0.8) && r > (big ? 17.2 : 18.6)) return dark;
      return brass;
    }));
    S.end();
    S.rot(Rz(turn), c);
    S.box(0, 0, 54.2, 2.6, 2.6, 1.8, deep);
    S.end();
    S.rot(mul(Rz(turn + 0.5 * Math.sin(a + 1)), Rx(-Math.PI / 2)), [0, 0, 60]);
    S.edge(() => S.ring(0, 0, 58.6, 61.4, 5.6, 3, lite));
    S.end();
    S.rot(Rz(turn), c);
    const h = S.scr(13.8, 4.2, 43.8), spot = S.scr(-9.5, 0, 19);
    S.end();
    for (let i = 0; i <= 18; i++) {
      const x = h[0] + i, y = h[1] - Math.round(i * 0.85);
      S.px(x, y, beam2); S.px(x, y + 1, beam);
      if (i > 2) S.px(x - 1, y, halo);
    }
    const n = Math.max(Math.abs(spot[0] - h[0]), Math.abs(spot[1] - h[1]));
    for (let i = 1; i <= n; i++) {
      const x = Math.round(h[0] + (spot[0] - h[0]) * i / n), y = Math.round(h[1] + (spot[1] - h[1]) * i / n);
      S.px(x, y, ((i - t) % 12 + 12) % 12 < 4 ? WHITE : beam);
    }
    const k = (t % 24) / 24;
    S.spark(Math.round(h[0] + 18 * (1 - k)), Math.round(h[1] - 15.3 * (1 - k)), 1, beam);
    S.spark(h[0], h[1], 2 + (t % 12 < 6 ? 1 : 0), beam);
    S.spark(spot[0], spot[1], [1, 2, 3, 2][Math.floor(t / 6) % 4], beam);
    S.tw(t, 14, 24, 24, beam);
    S.tw(t, 34, 57, 62, beam);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return brass_sundial_ring_charm_iso;
},
function(){
const glass_seed_beads_vial_iso = (() => {
  // 虹色の極小シードビーズが詰まった小瓶　12fps・48コマ（2:1アイソメ立体）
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
  const glass = ramp("#c4e4f4", 0.34), glint = flat("#ffffff"), cork = ramp("#c98e52"), pore = ramp("#94602f"), rimG = ramp("#e9f8ff", 0.3);
  const hues = ["#e8364a", "#f5862a", "#f7d534", "#3fbf58", "#2fb6d8", "#3763dc", "#9b4bd0"].map(h => {
    const r = ramp(h, 0.5);
    return [r, [r[0], r[0], r[0], r[1], r[2]], [r[2], r[3], r[4], r[4], WHITE]];
  });
  function still(S) {
    for (const [x, y, k] of [[16, 2, 0], [14, 10, 2], [18, -6, 5], [0, 17, 3], [6, 16, 6], [-10, 14, 1]]) {
      S.edge(() => S.ell(x, y, 2.4, 2.8, 2.8, 2.4, hues[k][0]));
      S.art([x, y, 4], ["w"], { w: WHITE }, 6, -1, 0);
    }
  }
  function move(t, S) {
    const a = t / N * TAU, tilt = 0.12 * Math.sin(a);
    S.rot(Ry(tilt), [0, 0, 0]);
    S.cyl(0, 0, 0, 35, 13, 13, glass, (x, y, z) => {
      const g = Math.atan2(y, x);
      if (g > 1.85 && g < 2.05 && z > 3 && z < 33) return glint;
      if (z < 2.4) return rimG;
      if (z > 31) return z > 33.5 ? rimG : glass;
      const row = Math.floor((z - 2.4) / 2.7), u = g * 13 / 3.1 + (row % 2 ? 0.5 : 0) + 40;
      const k = Math.min(6, Math.floor((z - 2.4) / 4.1));
      const du = (u % 1) - 0.5, dz = ((z - 2.4) / 2.7) % 1 - 0.5;
      if (du * du + dz * dz > 0.25) return hues[k][1];
      const seed = (Math.floor(u) * 7 + row * 13) % 12;
      if (du < 0.05 && du > -0.3 && dz > 0.02 && dz < 0.36 && (seed + Math.floor(t / 4)) % 4 === 0) return hues[k][2];
      return hues[k][0];
    });
    S.cyl(0, 0, 35, 38, 13, 8.5, glass);
    S.cyl(0, 0, 38, 41, 8, 8, glass, (x, y) => { const g = Math.atan2(y, x); return g > 1.8 && g < 2.15 ? glint : glass; });
    S.zpr(41, 43, circ(0, 0, 9.6, 9.6), rimG);
    S.cyl(0, 0, 43, 49, 6.6, 7.8, cork, (x, y, z) => ((Math.floor(x * 1.3) * 5 + Math.floor(y * 1.3) * 3 + Math.floor(z) * 7) % 11 === 0) ? pore : cork);
    S.end();
    S.rot(Ry(tilt), [0, 0, 0]);
    const p = S.scr(-4, 11, 26), q = S.scr(9, 9, 13), r = S.scr(1, 12, 20);
    S.end();
    S.tw(t, 2, p[0], p[1]);
    S.tw(t, 18, q[0], q[1]);
    S.tw(t, 33, r[0], r[1]);
    S.tw(t, 40, 61, 22, hx("#9fe0ff"));
    S.tw(t, 12, 18, 34, hx("#ffd0f0"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return glass_seed_beads_vial_iso;
},
function(){
const clavichord_table_keys_iso = (() => {
  // 繊細な鍵盤が並ぶ卓上型の古楽器クラヴィコード　12fps・48コマ（2:1アイソメ立体）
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

  OX = 42; OY = 60;
  const wood = ramp("#8a3f22"), woodL = ramp("#b8672f"), woodD = ramp("#55241a"), sound = ramp("#e8bd74", 0.4), brass = hx("#a86a14"), brassL = hx("#fff0a0");
  const ivory = ramp("#f6efdd", 0.3), ebony = ramp("#2c2230", 0.6), gold = ramp("#e6b040"), felt = ramp("#a82a3c");
  const sky = flat("#8fd0e8"), sky2 = flat("#c6ecf2"), sun = flat("#ffdc58"), hill = flat("#5fa858"), hill2 = flat("#3d7d4c"), cloud = flat("#ffffff");
  function still(S) {
    for (const x of [-17, 17]) for (const y of [-6, 6]) S.cyl(x, y, 0, 10, 1.3, 2.3, woodD);
    S.box(0, 0, 13, 21, 9, 3, wood, (x, y, z, i, nz) => (z > 15.2 || z < 11) ? woodL : wood);
    S.box(0, 0, 16.3, 19, 7, 0.4, sound);
    S.edge(() => {
      for (const s of [-1, 1]) S.box(s * 20, 0, 18.5, 1.4, 9, 2.6, woodL);
      S.box(0, -8, 18.5, 21, 1.2, 2.6, woodL);
      S.box(0, 8, 17.6, 21, 1, 1.7, woodL);
    });
    // 立てた蓋の内側の風景画
    S.edge(() => S.box(0, -10, 29, 21, 1.1, 9, wood, (x, y, z) => {
      if (y < -9) return wood;
      if (Math.abs(x) > 18.6 || z > 35.6 || z < 22.4) return (Math.abs(x) > 19.8 || z > 36.8 || z < 21.2) ? woodL : gold;
      if (Math.hypot(x - 10, z - 32) < 2.5) return sun;
      if (Math.hypot((x + 6) / 2.2, z - 32.5) < 1.6 || Math.hypot((x + 2) / 2, z - 31.6) < 1.4) return cloud;
      if (z < 26 + 2.4 * Math.sin(x * 0.2 + 1)) return hill2;
      if (z < 28 + 2.8 * Math.sin(x * 0.16 - 1.6)) return hill;
      return z > 31 ? sky : sky2;
    }));
    S.box(0, 11.6, 12.6, 21, 3, 1.4, woodL);
    for (const s of [-1, 1]) S.box(s * 20, 11.6, 15, 1.2, 3, 1.4, woodL);
    S.box(0, 9.2, 15, 18.8, 0.5, 1, felt);
    S.art([0, 14.8, 12.5], ["g"], { g: hx("#ffd86a") }, 3);
    for (let i = -16; i <= 16; i += 8) S.art([i, 9, 12.5], [".g.", "gog", ".g."], { g: hx("#ffd86a"), o: hx("#8a4a12") }, 8);
  }
  function move(t, S) {
    const a = t / N * TAU;
    const down = i => {
      for (const [k, at] of [[2, 0], [7, 8], [10, 18], [4, 26], [12, 34], [8, 40]]) {
        const d = (t - at + N) % N;
        if (k === i && d < 9) return Math.min(1.8, Math.min(d + 1, 9 - d) * 0.7);
      }
      return 0;
    };
    for (let i = 0; i < 14; i++) {
      const x = -17.55 + i * 2.7, d = down(i);
      S.edge(() => S.box(x, 12, 15 - d, 1.25, 2.8, 1, d > 0.5 ? ramp9 : ivory));
      if (i % 7 !== 2 && i % 7 !== 6 && i < 13) S.edge(() => S.box(x + 1.35, 10.6, 16.6 - d * 0.5, 0.7, 1.5, 0.8, ebony));
    }
    // 斜めに張った弦と、走る光
    for (let k = 0; k < 6; k++) {
      const x0 = -15 + k * 6, p = [x0, -6, 17], q = [x0 + 2, 6, 17];
      S.line(p, q, brass, 1.2);
      const u = ((t + k * 9) % 24) / 24;
      const s = [p[0] + (q[0] - p[0]) * u, p[1] + 12 * u, 17], e = [p[0] + (q[0] - p[0]) * Math.min(1, u + 0.18), p[1] + 12 * Math.min(1, u + 0.18), 17];
      S.line(s, e, brassL, 1.2);
    }
    const p = S.scr(-9, -2, 18), q = S.scr(8, 1, 18);
    S.tw(t, 5, p[0], p[1]);
    S.tw(t, 29, q[0], q[1]);
    const n = [[8, 18], [66, 30]];
    for (let j = 0; j < 2; j++) {
      const k = (t + j * 24) % N, x = n[j][0] + Math.round(Math.sin(k * TAU / 24) * 1.5), y = n[j][1] - Math.round(k * 0.2);
      if (k < 40) {
        const c = hx("#5a2f8a");
        for (const [i, m] of [[0, 4], [1, 4], [0, 5], [1, 5], [2, 4], [2, 3], [2, 2], [2, 1], [2, 0], [3, 1], [4, 2]]) S.px(x + i, y + m, c);
      }
    }
  }
  const ramp9 = ramp("#e8d5ac", 0.3);

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return clavichord_table_keys_iso;
},
function(){
const food_brioche_a_tete_iso = (() => {
  // 小さな頭がちょこんと乗る黄金のブリオッシュ　12fps・48コマ（2:1アイソメ立体）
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

  OX = 40; OY = 63;
  const crust = ramp("#dd8a26", 0.52), dark = ramp("#a9551a", 0.52), light = ramp("#f2ae3c", 0.45), shine = ramp("#ffd878", 0.3), shadow = ramp("#7c3814", 0.45), crumb = ramp("#f8c65a", 0.4);
  function still(S) {
    S.cyl(0, 0, 0, 16, 14, 20, crust, (x, y, z) => {
      const g = Math.atan2(y, x), k = ((g * 16 / TAU) % 1 + 1) % 1;
      if (z > 14.4) return light;
      if (z < 1.6) return shadow;
      if (k < 0.16) return shadow;
      if (k < 0.34) return dark;
      return k < 0.74 ? (z > 10 ? light : crust) : crust;
    });
  }
  function move(t, S) {
    const a = t / N * TAU;
    const glow = base2 => (x, y, z) => {
      const d = (x - y) * 0.7 + z * 0.5, pos = -30 + t * 1.8;
      if (Math.abs(d - pos) < 2.2) return shine;
      const s = (Math.floor(x * 0.9) * 13 + Math.floor(y * 0.9) * 7 + Math.floor(z) * 5) % 29;
      return s === 0 ? dark : (z < 19 ? dark : base2);
    };
    S.grp(() => {
      for (let i = 0; i < 9; i++) {
        const g = i * TAU / 9 + 0.2;
        S.ell(Math.cos(g) * 13.5, Math.sin(g) * 13.5, 19, 7.4, 7.4, 6, crust, glow(crust));
      }
      S.ell(0, 0, 21, 16, 16, 9.5, light, glow(light));
    });
    S.ell(0, 0, 29, 8, 8, 2.4, shadow);
    S.edge(() => S.ell(0.5, 0.5, 37, 10, 10, 9, light, glow(light)));
    const p = S.scr(-1, 6, 44), q = S.scr(-5, 15, 27);
    S.px(p[0] - 1, p[1], WHITE); S.px(p[0], p[1], WHITE); S.px(p[0] - 2, p[1] + 1, WHITE);
    S.px(q[0], q[1], shine[4]); S.px(q[0] + 1, q[1] - 1, shine[4]);
    S.steam(p[0] - 8, p[1] - 3, 14, t, 0);
    S.steam(p[0] + 6, p[1] - 5, 15, t, 2);
    S.tw(t, 9, q[0], q[1]);
    S.tw(t, 33, 57, 33);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return food_brioche_a_tete_iso;
},
function(){
const firefly_glowing_abdomen_iso = (() => {
  // 淡く明滅するホタルの発光腹部　12fps・48コマ（2:1アイソメ立体）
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

  OX = 40; OY = 57; Z = 0.85;
  const body = ramp("#322c46", 0.65), black = ramp("#1e1a2a", 0.6), wing = ramp("#453a52", 0.6), trim = ramp("#d9a84a"), red = ramp("#e0503c"), eye = ramp("#8a2430"), leg = ramp("#4a3a52", 0.6);
  const glows = [["#8fae5a", "#b9d46c"], ["#a6c658", "#d0ea72"], ["#c2de55", "#e8fa80"], ["#d8f25c", "#f6ffa0"], ["#eaff70", "#fdffd0"]].map(p => [ramp(p[0], 0.4), ramp(p[1], 0.3)]);
  const dirA = -0.34, ca = Math.cos(dirA), sa = Math.sin(dirA);
  const K = 0.88;
  const at = (s, w, z) => [K * s * ca - w * sa, K * s * sa + w * ca, z];
  function seg(S, s, z, lx, r, mat, pat) {
    S.rot(Rz(dirA), [0, 0, z]);
    S.ell(s * K, 0, z, lx * K, r * 0.93, r * 0.86, mat, pat && ((x, y, zz, i, nx, ny, nz) => pat(x / K, y, zz, i, nx, ny, nz)));
    S.end();
  }
  function still(S) {
    // 脚
    for (const [s, dx] of [[-19, -7], [-11, 0], [-5, 7]]) {
      for (const w of [-1, 1]) S.edge(() => S.chain([at(s, w * 6, 17), at(s + dx * 0.6, w * 13, 17), at(s + dx, w * 16, 6)], 1.5, 1.1, leg));
    }
    S.edge(() => {
      seg(S, -23, 22, 6, 7.5, body);
      S.rot(Rz(dirA), [0, 0, 22]);
      for (const w of [-1, 1]) S.ell(-25.5 * K, w * 5.4, 24, 3, 3, 3.2, eye);
      S.end();
    });
    for (const w of [-1, 1]) S.edge(() => S.chain([at(-26, w * 3, 27), at(-30, w * 8, 35), at(-27, w * 13, 41)], 1.1, 0.9, leg));
    S.edge(() => seg(S, -15, 23, 6, 10, red, (x, y, z) => (Math.hypot(x + 15, y) < 4.5 || x < -18.5) ? black : red));
    S.edge(() => seg(S, -6, 21, 6.4, 11, body));
  }
  function move(t, S) {
    const a = t / N * TAU, g = 0.5 - 0.5 * Math.cos(a * 2), lv = Math.min(4, Math.floor(g * 5));
    const breathe = 1 + 0.05 * g;
    const lamp = (cx, k) => (x, y, z, i, nx, ny, nz) => {
      const l = glows[Math.max(0, Math.min(4, lv + k))];
      return (Math.abs(x - cx) < 2.2 && z > 16) ? l[1] : l[0];
    };
    S.edge(() => seg(S, 3, 20, 5.6, 11.2, body, (x, y, z) => x > 6 ? trim : body));
    S.edge(() => seg(S, 10.5, 19.5, 5.2, 10.8 * breathe, glows[lv][0], lamp(10.5, -1)));
    S.edge(() => seg(S, 17.5, 19, 5, 9.6 * breathe, glows[lv][0], lamp(17.5, 0)));
    S.edge(() => seg(S, 24, 18.4, 5.2, 7.2 * breathe, glows[lv][1], lamp(24, 1)));
    // 上翅
    const open = 0.06 + 0.05 * Math.sin(a);
    for (const w of [-1, 1]) {
      const p = at(-10, w * 5, 31);
      S.rot(mul(Rz(dirA + w * (0.22 + open)), Ry(-0.12 - open)), p);
      S.edge(() => S.ell(p[0] + 6, p[1], p[2], 10, 4.6, 2.2, wing, (x, y) => Math.abs(y - p[1]) > 3.4 ? trim : (Math.abs(y - p[1] - 1) < 0.5 ? black : wing)));
      S.end();
    }
    const c = S.scr(...at(17, 0, 19));
    const rad = 15 + Math.round(g * 4);
    for (let k = 0; k < 44; k++) {
      const q = k * TAU / 44;
      for (let j = 0; j < 3; j++) {
        const r = rad - j * 3 + ((k + j) % 2);
        if ((k + j) % 2 && g < 0.55) continue;
        if (j === 0 && g < 0.3) continue;
        const x = c[0] + Math.round(Math.cos(q) * r), y = c[1] + Math.round(Math.sin(q) * r * 0.86);
        if (x > 2 && x < 77 && y > 2 && y < 77) S.behind(x, y, j === 2 ? glows[lv][1][3] : glows[lv][0][2]);
      }
    }
    S.tw(t, 9, c[0] + 4, c[1] - 6);
    S.tw(t, 33, c[0] - 2, c[1] - 9);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return firefly_glowing_abdomen_iso;
},
function(){
const moxa_burner_box_iso = (() => {
  // 温熱が広がる木箱型の箱灸セット　12fps・48コマ（2:1アイソメ立体）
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

  OX = 40; OY = 58; Z = 0.97;
  const wood = ramp("#e6c38c", 0.42), grain = ramp("#cfa268", 0.45), joint = ramp("#a8743e", 0.45), brass = ramp("#cf9a2c", 0.55), brassD = ramp("#6e4a14"), hole = flat("#3a2016");
  const felt = ramp("#c23a34");
  function still(S) {
    S.box(0, 0, 3, 15, 15, 3, brass, (x, y, z, i, nx, ny, nz) => {
      if (nz > 0.5) return brass;
      if (z > 4.8 || z < 1) return brass;
      const u = nx > 0.5 ? y : x;
      return (((u + z + 40) % 3) < 1 || ((u - z + 40) % 3) < 1) ? brass : brassD;
    });
    S.edge(() => S.box(0, 0, 14.5, 14.5, 14.5, 8.5, wood, (x, y, z, i, nx, ny, nz) => {
      if (nz > 0.5) return grain;
      const u = nx > 0.5 ? y : x;
      if (Math.abs(u) > 11.6 && Math.floor((z - 6) / 3.4) % 2 === 0) return joint;
      if (Math.abs(z - 21.6) < 0.8) return grain;
      return (((z + Math.sin(u * 0.22) * 2.2) % 5.2 + 5.2) % 5.2 < 0.9) ? grain : wood;
    }));
    S.art([4, 14.6, 13.5], [".rrr.", "rrwrr", "rwwwr", "rrwrr", ".rrr."], { r: felt[2], w: hx("#fff4e0") }, 6);
  }
  function move(t, S) {
    const a = t / N * TAU, g = 0.5 + 0.5 * Math.sin(a * 2);
    S.box(0, 0, 24, 12, 12, 1.6, flat(g > 0.66 ? "#ffb24a" : g > 0.33 ? "#f08a30" : "#c85a22"));
    S.edge(() => S.box(0, 0, 28, 16, 16, 2.6, wood, (x, y, z, i, nx, ny, nz) => {
      if (nz > 0.5) {
        for (const [hxp, hyp] of HOLES) {
          const d = Math.hypot(x - hxp, y - hyp);
          if (d < 2.3) return hole;
          if (d < 3.5) return joint;
        }
        if (Math.abs(x) > 14 || Math.abs(y) > 14) return wood;
        return (((x + Math.sin(y * 0.2) * 2) % 6 + 6) % 6 < 0.9) ? grain : wood;
      }
      return Math.abs(z - 28) < 0.6 ? grain : wood;
    }));
    for (const [i, [x, y]] of HOLES.entries()) {
      const p = S.scr(x, y, 31);
      S.steam(p[0], p[1] - 2, [17, 13, 14, 20, 12][i], t, i * 2 + 1);
    }
    S.tw(t, 12, 18, 38);
    S.tw(t, 36, 60, 56);
  }
  const HOLES = [[-7.5, -7.5], [-7.5, 7.5], [7.5, -7.5], [0, 0], [7.5, 7.5]];

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return moxa_burner_box_iso;
},
function(){
const person_harbor_pilot_iso = (() => {
  // 黄色い雨合羽で船を導く港の水先案内人　12fps・48コマ（2:1アイソメ立体）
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

  OX = 31; OY = 67;
  const coat = ramp("#ffc81e", 0.5), coatD = ramp("#d08a10", 0.5), navy = ramp("#2c3e6e", 0.6), boot = ramp("#2a2432", 0.6), skin = ramp("#f4c096", 0.35), hair = ramp("#6a3a22");
  const white = ramp("#f4f4f8", 0.34), gold = ramp("#e8b040"), flagR = ramp("#e8262e"), black = ramp("#34303e", 0.65), lens = flat("#6fd0f0"), pole = ramp("#b88450");
  function still(S) {
    for (const x of [-4.6, 4.6]) {
      S.edge(() => { S.box(x, 1, 2.4, 3.4, 4.4, 2.4, boot); S.cyl(x, 0, 3, 8, 3, 3, boot); });
      S.cyl(x * 0.8, 0, 7, 14, 2.9, 3.2, navy);
    }
  }
  function move(t, S) {
    const a = t / N * TAU, sway = Math.sin(a * 2);
    // レインコート（裾は海風で波打つ）
    S.edge(() => S.cyl(0, 0, 9, 33, 14.6, 7.6, coat, (x, y, z) => {
      const g = Math.atan2(y, x), hem = 11.6 + 1.9 * Math.sin(g * 4 - a * 2);
      if (z < hem) return null;
      if (Math.abs(g - 1.35) < 0.07) return coatD;
      if (z < hem + 1.8) return coatD;
      if (Math.abs(g - 1.6) < 0.1 && (Math.floor(z) % 5 === 0)) return navy;
      if (Math.abs(z - 19) < 0.7 && ((g > 0.4 && g < 0.95) || (g > 1.95 && g < 2.5))) return coatD;
      return coat;
    }));
    S.ell(0, 0, 33, 8.8, 7.4, 3.6, coatD);
    // 頭
    S.edge(() => S.grp(() => {
      S.ell(0, 0, 41, 8.6, 8.6, 8, skin, (x, y, z) => {
        const front = x * 0.42 + y * 0.9;
        if (front < 1 || z > 46.5 || (front < 4 && z > 43.5)) return hair;
        return skin;
      });
    }));
    const blink = t % 48 > 43;
    S.art([0.5, 8.6, 41.4], blink ? [".......", "kk...kk"] : ["kk...kk", "kw...kw"], { k: hx("#2a1a28"), w: WHITE }, 7);
    S.art([2.2, 8.4, 38], ["p.......p", "..m...m..", "...mmm..."], { m: hx("#a8383a"), p: hx("#f08a7a") }, 7, -1, 0);
    S.edge(() => {
      S.cyl(0, 0, 47.6, 50.2, 8.8, 8.8, navy);
      S.ell(2.4, 4.4, 47.6, 5.6, 6.2, 1.1, black);
      S.cyl(0, 0, 50.2, 54.5, 9.2, 10.6, white);
      S.ell(0, 0, 54.5, 10.6, 10.6, 1.8, white);
    });
    S.art([3.8, 9, 49], [".g.", "ggg", ".g."], { g: gold[3] }, 9);
    // 左手
    S.edge(() => S.chain([[-7, 1, 31], [-12.5, 4, 25], [-12, 7, 19]], 3.2, 2.6, coat));
    S.ell(-11.8, 7.6, 17.6, 2.6, 2.6, 2.6, white);
    // 双眼鏡
    S.line([-5, 6.5, 35], [-2, 10.4, 27], black[1], 4);
    S.line([5, 6.5, 35], [3, 10.4, 27], black[1], 4);
    for (const x of [-2.8, 2.8]) {
      S.edge(() => S.ypr(8.6, 13.4, circ(x, 23.5, 2.6, 3.2, 12), black, (px, py, pz) => (py > 13 && Math.hypot(px - x, pz - 23.5) < 1.8) ? lens : black));
    }
    S.box(0, 11, 24, 1, 1.4, 1.4, black);
    // 旗を持つ右手
    const sw = 0.26 * Math.sin(a * 2), hand = [16.5, -1, 39];
    S.edge(() => S.chain([[7, 0, 31], [13.5, 0.5, 31], hand], 3.2, 2.5, coat));
    S.ell(hand[0], hand[1], hand[2] + 1, 2.7, 2.7, 2.7, white);
    S.rot(Ry(sw), hand);
    S.edge(() => S.chain([[16.5, -1, 34], [16.5, -1, 60]], 1.1, 1.1, pole));
    S.ell(16.5, -1, 61, 1.8, 1.8, 1.8, gold);
    S.edge(() => S.grp(() => {
      for (let i = 0; i < 12; i++) {
        const k = i / 11, x = 18 + i * 1.3, y = -1 + Math.sin(k * 6 - a * 4) * 2.6 * k;
        S.box(x, y, 53.5 - k * 1.5 + Math.sin(a * 4 - k * 5) * k, 0.85, 0.9, 6 - k * 2, flagR, (px, py, pz) => Math.sin(k * 6 - a * 4) > 0.55 ? flagR.map((v, n) => flagR[Math.min(4, n + 1)]) : flagR);
      }
    }));
    S.end();
    S.tw(t, 10, 62, 46);
    S.tw(t, 30, 13, 20, hx("#9fe0ff"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return person_harbor_pilot_iso;
}
]);
