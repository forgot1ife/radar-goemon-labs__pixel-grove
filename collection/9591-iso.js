window.pixelBatch("9591-iso",[
function(){
const daily_shopping_bag_iso = (() => {
  // エコ買い物袋　12fps・48コマ（アイソメトリック立体）
  // 投影は sx = OX + x - y, sy = OY + (x + y) / 2 - z。画面の各点から視線(1,1,1)を飛ばし、
  // 立体との交点の面の向きで上面・左面・右面の明暗を決める。
  const SIZE = 80, N = 48, LEN = SIZE * SIZE, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階を作る（影は紫寄り、光は暖色寄り）
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [52, 18, 58], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function glossy(h, dk) { const r = ramp(h, dk); r.gloss = true; return r; }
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
  function apply(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }

  // 断面の形（反時計回りの凸多角形）
  function circle(cu, cv, ru, rv, n = 24) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([cu + Math.cos(i / n * TAU) * ru, cv + Math.sin(i / n * TAU) * rv]);
    return p;
  }
  function rrect(u0, u1, v0, v1, r) {
    const p = [], cs = [[u1 - r, v1 - r], [u0 + r, v1 - r], [u0 + r, v0 + r], [u1 - r, v0 + r]];
    cs.forEach((c, k) => {
      for (let i = 0; i <= 3; i++) { const a = (k + i / 3) * Math.PI / 2; p.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); }
    });
    return p;
  }

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const w = apply(curM, [x, y, z]);
    return [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const res = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (l < 1e-6) continue;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      res.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return res;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const all = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)));
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    const c = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
    const r = Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2;
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
  }

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c;
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function lineAt(a, b, c, tol) {
    const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    for (let k = 0; k <= n; k++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
      const i = y * SIZE + x;
      if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + tol) put(x, y, c);
    }
  }

  const S = {
    scr,
    tf(M, pivot, move, fn) {
      const pm = curM, pt = curT, v = move || [0, 0, 0], mp = apply(M, pivot);
      let t = [pivot[0] - mp[0] + v[0], pivot[1] - mp[1] + v[1], pivot[2] - mp[2] + v[2]], MM = M;
      if (pm) { const a = apply(pm, t); t = [a[0] + pt[0], a[1] + pt[1], a[2] + pt[2]]; MM = mul(pm, M); }
      curM = MM; curT = t; fn(); curM = pm; curT = pt;
    },
    move(v, fn) { S.tf([1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0, 0], v, fn); },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    hard(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0],
        c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    planes(list, c, r, mat, pat) { add(0, { pl: list.flat(), c, r, mat, pat }); },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // pts は xy
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：外側の円すい台に、厚み w の壁と高さ zf の底を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r * 1.18, mat, pat); }, // 画面で丸く見える球
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（取っ手・管）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.7))));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, mat, pat);
        }
      });
    },
    // ここから下は立体の上に重ねる画面上の描き込み
    line(p, q, c, tol = 2) { const a = scr(p[0], p[1], p[2]), b = scr(q[0], q[1], q[2]); over.push(() => lineAt(a, b, c, tol)); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) {
      const s = scr(p[0], p[1], p[2]);
      over.push(() => rows.forEach((row, j) => {
        for (let k = 0; k < row.length; k++) {
          if (row[k] === ".") continue;
          const x = s[0] + dx - (row.length >> 1) + k, y = s[1] + dy - (rows.length >> 1) + j, i = y * SIZE + x;
          if (!col[i] || dep[i] <= s[2] + tol) put(x, y, pal[row[k]]);
        }
      }));
    },
    pix(x, y, c) { over.push(() => put(x, y, c)); },
    // 丸い粒（湯気・泡・しずく）。fill の右下に shade、外周に edge
    blob(cx, cy, r, fill, shade, edge) {
      over.push(() => {
        const R = Math.ceil(r + 1);
        const inside = (i, j) => i * i + j * j <= r * r + r * 0.6;
        for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
          if (inside(i, j)) put(cx + i, cy + j, (i + j > r * 0.6) ? shade : fill);
          else if (edge && (inside(i - 1, j) || inside(i + 1, j) || inside(i, j - 1) || inside(i, j + 1))) put(cx + i, cy + j, edge);
        }
      });
    },
    steam(p, h, t, seed) { // 24コマで1周する立ち昇る湯気
      const s = scr(p[0], p[1], p[2]);
      over.push(() => {
        const m = [];
        for (let k = 0; k < h; k++) {
          if ((k - Math.floor(t / 2) + seed * 5 + 48) % 12 >= 8) continue;
          const x = Math.round(s[0] + Math.sin(k * 0.5 - t * Math.PI / 12 + seed) * 1.7);
          m.push([x, s[1] - k]);
          if (k < h - 4) m.push([x + 1, s[1] - k]);
        }
        const edge = hx("#968db3"), mist = hx("#f6f7ff");
        for (const q of m) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!buf[(q[1] + d[1]) * SIZE + q[0] + d[0]]) put(q[0] + d[0], q[1] + d[1], edge);
        for (const q of m) put(q[0], q[1], mist);
      });
    },
    spark(x, y, r, c) {
      over.push(() => {
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const q = k === r ? c : WHITE;
          put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
        }
      });
    },
    tw(t, at, p, c, dx = 0, dy = 0) {
      const a = (t - at + N) % N;
      if (a < 8) { const s = scr(p[0], p[1], p[2]); S.spark(s[0] + dx, s[1] + dy, [1, 2, 3, 3, 3, 2, 1, 1][a], c || hx("#ffd84a")); }
    }
  };

  // 光は左手前の上から。上面＝明、左面＝中、右面＝暗
  const LL = Math.hypot(-0.25, 0.5, 0.8), LX = -0.25 / LL, LY = 0.5 / LL, LZ = 0.8 / LL;
  function level(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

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
          if (x * x + y * y < ri * ri) {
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
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZE - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZE - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * SIZE + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz, hin, hnx, hny) || null; if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          let c = r[level(nx * LX + ny * LY + nz * LZ)];
          if (r.gloss) { const h = nx * 0.178 + ny * 0.605 + nz * 0.776; if (h > 0.988) c = WHITE; else if (h > 0.95) c = r[4]; }
          col[i] = c;
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの段差に濃い線を入れる
    const near = [-1, 1, -SIZE, SIZE];
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    // 外周の輪郭
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const i = y * SIZE + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < SIZE - 1 && col[i + 1]) || (y > 0 && col[i - SIZE]) || (y < SIZE - 1 && col[i + SIZE])) buf[i] = OUT;
      }
    }
    for (const draw of over) draw();
  }

  const OX = 41, OY = 64;
  const mint = ramp("#8fd6b4", 0.45), mintRim = ramp("#b5ead2", 0.4), deep = ramp("#3f8f7a"), strap = ramp("#5cb89a", 0.45), stitch = ramp("#66b296", 0.4);
  const crust = ramp("#d98f3f"), crumb = ramp("#f6cd85", 0.4), apple = glossy("#dc3540"), leaf = ramp("#4ea644"), stem = ramp("#7a4a28");
  const leekW = ramp("#eef1d8", 0.38), leekG = ramp("#4f9a3c"), leekL = ramp("#8cc152", 0.45);

  function build(t, S) {
    const hop = d => Math.round(Math.abs(Math.sin((t + d) / 24 * Math.PI)) * 2.6);
    const lean = Math.sin(t / 24 * TAU) * 0.035;
    S.tf(Ry(lean), [0, 0, 0], null, () => {
      const k = 3 / 28;
      S.hard(() => S.chain([[-7, -9.5, 26], [-5, -10.5, 36], [0, -11, 39], [5, -10.5, 36], [7, -9.5, 26]], 1.3, 1.3, deep));
      // フランスパン
      S.move([0, 0, hop(0)], () => {
        S.hard(() => S.chain([[-5, -2, 14], [-8, -4, 30.5], [-10.3, -5, 41]], 4.3, 3.9, crust, (x, y, z) =>
          z > 27 && ((z + x * 0.9) % 6.5 + 6.5) % 6.5 < 1.8 ? crumb : crust, 1));
      });
      // 長ねぎ
      S.move([0, 0, hop(8)], () => {
        S.hard(() => S.chain([[2, -5, 16], [5, -7, 36]], 2.4, 2.3, leekW, null, 1));
        S.hard(() => S.chain([[5, -7, 36], [6, -8, 42]], 2.3, 2.1, leekL, null, 1));
        S.hard(() => S.chain([[6, -8, 41], [12.5, -10, 47]], 1.7, 0.8, leekG, null, 0.8));
        S.hard(() => S.chain([[6, -8, 41], [5, -10, 49.5]], 1.7, 0.8, leekG, null, 0.8));
      });
      // りんご
      S.move([0, 0, hop(16)], () => {
        S.hard(() => S.ball(5, 2.5, 30, 6.6, apple));
        S.hard(() => S.chain([[5, 2.5, 37], [5.5, 2, 40]], 0.8, 0.8, stem));
        S.hard(() => S.ell(8, 1, 39.5, 3, 1.8, 1.4, leaf));
      });
      // 布のバッグ本体（上ほど広い台形）
      const planes = [[0, 0, -1, 0], [0, 0, 1, 28], [1, 0, -k, 11], [-1, 0, -k, 11], [0, 1, -k, 8], [0, -1, -k, 8]];
      S.planes(planes, [0, 0, 14], 23, mint, (x, y, z, nz) => {
        if (nz > 0.9) return Math.abs(x) < 12.4 && Math.abs(y) < 9.4 ? deep : mintRim;
        if (z > 24.3 && z < 25.4) return (Math.floor(x + y + 60) % 3 ? stitch : mint);
        if (z < 2.5) return strap;
        if (y > 7 + z * k - 0.4) {
          // とがった葉と軸の刺しゅう
          const u = (x + 1) * 0.45 + (z - 13) * 0.89, v = -(x + 1) * 0.89 + (z - 13) * 0.45;
          if (Math.abs(u) < 6 && Math.abs(v) < 4.2 * (1 - (u / 6) ** 2)) return u < 1.5 && Math.abs(v) < 0.6 ? mintRim : deep;
          if (u > -9 && u <= -6 && Math.abs(v) < 0.8) return deep;
        }
        return mint;
      });
      S.hard(() => S.chain([[-7, 11.2, 26], [-5, 12.5, 34], [0, 13, 36.5], [5, 12.5, 34], [7, 11.2, 26]], 1.3, 1.3, strap));
    });
    S.tw(t, 6, [8, 6, 34]);
    S.tw(t, 30, [-12, -4, 44]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (!cache[f]) { render(f); cache[f] = buf.slice(); }
    out.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_shopping_bag_iso;
},
function(){
const daily_lunch_box_red_iso = (() => {
  // 赤いお弁当箱　12fps・48コマ（アイソメトリック立体）
  // 投影は sx = OX + x - y, sy = OY + (x + y) / 2 - z。画面の各点から視線(1,1,1)を飛ばし、
  // 立体との交点の面の向きで上面・左面・右面の明暗を決める。
  const SIZE = 80, N = 48, LEN = SIZE * SIZE, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階を作る（影は紫寄り、光は暖色寄り）
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [52, 18, 58], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function glossy(h, dk) { const r = ramp(h, dk); r.gloss = true; return r; }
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
  function apply(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }

  // 断面の形（反時計回りの凸多角形）
  function circle(cu, cv, ru, rv, n = 24) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([cu + Math.cos(i / n * TAU) * ru, cv + Math.sin(i / n * TAU) * rv]);
    return p;
  }
  function rrect(u0, u1, v0, v1, r) {
    const p = [], cs = [[u1 - r, v1 - r], [u0 + r, v1 - r], [u0 + r, v0 + r], [u1 - r, v0 + r]];
    cs.forEach((c, k) => {
      for (let i = 0; i <= 3; i++) { const a = (k + i / 3) * Math.PI / 2; p.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); }
    });
    return p;
  }

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const w = apply(curM, [x, y, z]);
    return [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const res = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (l < 1e-6) continue;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      res.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return res;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const all = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)));
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    const c = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
    const r = Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2;
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
  }

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c;
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function lineAt(a, b, c, tol) {
    const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    for (let k = 0; k <= n; k++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
      const i = y * SIZE + x;
      if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + tol) put(x, y, c);
    }
  }

  const S = {
    scr,
    tf(M, pivot, move, fn) {
      const pm = curM, pt = curT, v = move || [0, 0, 0], mp = apply(M, pivot);
      let t = [pivot[0] - mp[0] + v[0], pivot[1] - mp[1] + v[1], pivot[2] - mp[2] + v[2]], MM = M;
      if (pm) { const a = apply(pm, t); t = [a[0] + pt[0], a[1] + pt[1], a[2] + pt[2]]; MM = mul(pm, M); }
      curM = MM; curT = t; fn(); curM = pm; curT = pt;
    },
    move(v, fn) { S.tf([1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0, 0], v, fn); },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    hard(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0],
        c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    planes(list, c, r, mat, pat) { add(0, { pl: list.flat(), c, r, mat, pat }); },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // pts は xy
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：外側の円すい台に、厚み w の壁と高さ zf の底を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r * 1.18, mat, pat); }, // 画面で丸く見える球
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（取っ手・管）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.7))));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, mat, pat);
        }
      });
    },
    // ここから下は立体の上に重ねる画面上の描き込み
    line(p, q, c, tol = 2) { const a = scr(p[0], p[1], p[2]), b = scr(q[0], q[1], q[2]); over.push(() => lineAt(a, b, c, tol)); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) {
      const s = scr(p[0], p[1], p[2]);
      over.push(() => rows.forEach((row, j) => {
        for (let k = 0; k < row.length; k++) {
          if (row[k] === ".") continue;
          const x = s[0] + dx - (row.length >> 1) + k, y = s[1] + dy - (rows.length >> 1) + j, i = y * SIZE + x;
          if (!col[i] || dep[i] <= s[2] + tol) put(x, y, pal[row[k]]);
        }
      }));
    },
    pix(x, y, c) { over.push(() => put(x, y, c)); },
    // 丸い粒（湯気・泡・しずく）。fill の右下に shade、外周に edge
    blob(cx, cy, r, fill, shade, edge) {
      over.push(() => {
        const R = Math.ceil(r + 1);
        const inside = (i, j) => i * i + j * j <= r * r + r * 0.6;
        for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
          if (inside(i, j)) put(cx + i, cy + j, (i + j > r * 0.6) ? shade : fill);
          else if (edge && (inside(i - 1, j) || inside(i + 1, j) || inside(i, j - 1) || inside(i, j + 1))) put(cx + i, cy + j, edge);
        }
      });
    },
    steam(p, h, t, seed) { // 24コマで1周する立ち昇る湯気
      const s = scr(p[0], p[1], p[2]);
      over.push(() => {
        const m = [];
        for (let k = 0; k < h; k++) {
          if ((k - Math.floor(t / 2) + seed * 5 + 48) % 12 >= 8) continue;
          const x = Math.round(s[0] + Math.sin(k * 0.5 - t * Math.PI / 12 + seed) * 1.7);
          m.push([x, s[1] - k]);
          if (k < h - 4) m.push([x + 1, s[1] - k]);
        }
        const edge = hx("#968db3"), mist = hx("#f6f7ff");
        for (const q of m) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!buf[(q[1] + d[1]) * SIZE + q[0] + d[0]]) put(q[0] + d[0], q[1] + d[1], edge);
        for (const q of m) put(q[0], q[1], mist);
      });
    },
    spark(x, y, r, c) {
      over.push(() => {
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const q = k === r ? c : WHITE;
          put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
        }
      });
    },
    tw(t, at, p, c, dx = 0, dy = 0) {
      const a = (t - at + N) % N;
      if (a < 8) { const s = scr(p[0], p[1], p[2]); S.spark(s[0] + dx, s[1] + dy, [1, 2, 3, 3, 3, 2, 1, 1][a], c || hx("#ffd84a")); }
    }
  };

  // 光は左手前の上から。上面＝明、左面＝中、右面＝暗
  const LL = Math.hypot(-0.25, 0.5, 0.8), LX = -0.25 / LL, LY = 0.5 / LL, LZ = 0.8 / LL;
  function level(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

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
          if (x * x + y * y < ri * ri) {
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
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZE - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZE - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * SIZE + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz, hin, hnx, hny) || null; if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          let c = r[level(nx * LX + ny * LY + nz * LZ)];
          if (r.gloss) { const h = nx * 0.178 + ny * 0.605 + nz * 0.776; if (h > 0.988) c = WHITE; else if (h > 0.95) c = r[4]; }
          col[i] = c;
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの段差に濃い線を入れる
    const near = [-1, 1, -SIZE, SIZE];
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    // 外周の輪郭
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const i = y * SIZE + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < SIZE - 1 && col[i + 1]) || (y > 0 && col[i - SIZE]) || (y < SIZE - 1 && col[i + SIZE])) buf[i] = OUT;
      }
    }
    for (const draw of over) draw();
  }

  const OX = 43, OY = 50;
  const red = glossy("#d8333e", 0.5), lid = glossy("#e74b4c", 0.48), seam = ramp("#8c1c32"), band = ramp("#403a66"), bandHi = ramp("#7a72b0");
  const chop = glossy("#f2d6a4", 0.45), chopBand = ramp("#d8333e"), chopLine = ramp("#b98a58");
  const shine = flat("#ffd9d0"), white = flat("#fff6ee"), petal = hx("#ffffff"), heart = hx("#f6a62c"), pink = hx("#ffc4cc");

  function build(t, S) {
    const p = t % 24;
    const up = p < 16 ? Math.round(Math.sin(p / 16 * Math.PI) * 6) : 0;
    const squash = p >= 16 && p < 20 ? (p === 17 || p === 18 ? 1.6 : 0.8) : 0;
    const sweep = t * 2.4 - 48;
    const strap = (x, base) => (Math.abs(x - 6) < 2.6 ? (Math.abs(x - 6) < 0.8 ? bandHi : band) : base);
    S.move([0, 0, up], () => {
      const g = squash * 0.5, h = 1 - squash / 24;
      S.vpr(0, 10 * h, rrect(-14 - g, 14 + g, -10 - g, 10 + g, 6), red, x => strap(x, red));
      S.hard(() => S.vpr(10 * h, 11.3 * h, rrect(-13, 13, -9, 9, 5), seam, x => strap(x, seam)));
      S.hard(() => S.vpr(11.3 * h, 20 * h, rrect(-14 - g, 14 + g, -10 - g, 10 + g, 6), red, x => strap(x, red)));
      S.hard(() => S.vpr(20 * h, 24.5 * h, rrect(-14.8 - g, 14.8 + g, -10.8 - g, 10.8 + g, 6.6), lid, (x, y, z, nz) => {
        if (Math.abs(x - 6) < 2.6) return strap(x, lid);
        if (nz > 0.5) {
          const d = x - y * 0.6 - sweep;
          if (Math.abs(d) < 1.3 || Math.abs(d - 4) < 0.6) return shine;
          if (Math.abs(x) < 12 && Math.abs(y) < 8 && (Math.abs(x) > 11 || Math.abs(y) > 7)) return seam;
        }
        return lid;
      }));
      S.stamp([-4, 0, 24.5 * h], [".ww.ww.", "wpwwwww", "wwwwwww", ".wwwww.", "..www..", "...w..."], { w: petal, p: pink }, 6);
    });
    // 手前の箸ケース
    S.grp(() => {
      S.vpr(0, 5, rrect(-16, 15, 14, 20.5, 3), chop, (x, y, z, nz) => {
        if (x > -11 && x < -6.5) return chopBand;
        if (z > 2.6 && z < 3.6 && nz < 0.5) return chopLine;
        return chop;
      });
    });
    S.stamp([5, 17, 5], [".w.", "wyw", ".w."], { w: petal, y: heart }, 6);
    if (p >= 16 && p < 20) {
      const a = S.scr(-18, 8, 1), b = S.scr(18, -8, 1);
      for (const [c, d] of [[a, -1], [b, 1]]) for (let i = 0; i < 3; i++) {
        S.pix(c[0] + d * (p - 15 + i), c[1] - i, hx("#8f86b0"));
        S.pix(c[0] + d * (p - 15 + i), c[1] + 2, hx("#8f86b0"));
      }
    }
    S.tw(t, 6, [-12, 6, 26 + up]);
    S.tw(t, 26, [12, -8, 26 + up]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (!cache[f]) { render(f); cache[f] = buf.slice(); }
    out.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_lunch_box_red_iso;
},
function(){
const daily_thermos_flask_iso = (() => {
  // 銀の保温ポット　12fps・48コマ（アイソメトリック立体）
  // 投影は sx = OX + x - y, sy = OY + (x + y) / 2 - z。画面の各点から視線(1,1,1)を飛ばし、
  // 立体との交点の面の向きで上面・左面・右面の明暗を決める。
  const SIZE = 80, N = 48, LEN = SIZE * SIZE, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階を作る（影は紫寄り、光は暖色寄り）
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [52, 18, 58], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function glossy(h, dk) { const r = ramp(h, dk); r.gloss = true; return r; }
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
  function apply(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }

  // 断面の形（反時計回りの凸多角形）
  function circle(cu, cv, ru, rv, n = 24) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([cu + Math.cos(i / n * TAU) * ru, cv + Math.sin(i / n * TAU) * rv]);
    return p;
  }
  function rrect(u0, u1, v0, v1, r) {
    const p = [], cs = [[u1 - r, v1 - r], [u0 + r, v1 - r], [u0 + r, v0 + r], [u1 - r, v0 + r]];
    cs.forEach((c, k) => {
      for (let i = 0; i <= 3; i++) { const a = (k + i / 3) * Math.PI / 2; p.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); }
    });
    return p;
  }

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const w = apply(curM, [x, y, z]);
    return [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const res = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (l < 1e-6) continue;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      res.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return res;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const all = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)));
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    const c = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
    const r = Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2;
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
  }

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c;
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function lineAt(a, b, c, tol) {
    const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    for (let k = 0; k <= n; k++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
      const i = y * SIZE + x;
      if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + tol) put(x, y, c);
    }
  }

  const S = {
    scr,
    tf(M, pivot, move, fn) {
      const pm = curM, pt = curT, v = move || [0, 0, 0], mp = apply(M, pivot);
      let t = [pivot[0] - mp[0] + v[0], pivot[1] - mp[1] + v[1], pivot[2] - mp[2] + v[2]], MM = M;
      if (pm) { const a = apply(pm, t); t = [a[0] + pt[0], a[1] + pt[1], a[2] + pt[2]]; MM = mul(pm, M); }
      curM = MM; curT = t; fn(); curM = pm; curT = pt;
    },
    move(v, fn) { S.tf([1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0, 0], v, fn); },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    hard(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0],
        c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    planes(list, c, r, mat, pat) { add(0, { pl: list.flat(), c, r, mat, pat }); },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // pts は xy
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：外側の円すい台に、厚み w の壁と高さ zf の底を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r * 1.18, mat, pat); }, // 画面で丸く見える球
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（取っ手・管）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.7))));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, mat, pat);
        }
      });
    },
    // ここから下は立体の上に重ねる画面上の描き込み
    line(p, q, c, tol = 2) { const a = scr(p[0], p[1], p[2]), b = scr(q[0], q[1], q[2]); over.push(() => lineAt(a, b, c, tol)); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) {
      const s = scr(p[0], p[1], p[2]);
      over.push(() => rows.forEach((row, j) => {
        for (let k = 0; k < row.length; k++) {
          if (row[k] === ".") continue;
          const x = s[0] + dx - (row.length >> 1) + k, y = s[1] + dy - (rows.length >> 1) + j, i = y * SIZE + x;
          if (!col[i] || dep[i] <= s[2] + tol) put(x, y, pal[row[k]]);
        }
      }));
    },
    pix(x, y, c) { over.push(() => put(x, y, c)); },
    // 丸い粒（湯気・泡・しずく）。fill の右下に shade、外周に edge
    blob(cx, cy, r, fill, shade, edge) {
      over.push(() => {
        const R = Math.ceil(r + 1);
        const inside = (i, j) => i * i + j * j <= r * r + r * 0.6;
        for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
          if (inside(i, j)) put(cx + i, cy + j, (i + j > r * 0.6) ? shade : fill);
          else if (edge && (inside(i - 1, j) || inside(i + 1, j) || inside(i, j - 1) || inside(i, j + 1))) put(cx + i, cy + j, edge);
        }
      });
    },
    steam(p, h, t, seed) { // 24コマで1周する立ち昇る湯気
      const s = scr(p[0], p[1], p[2]);
      over.push(() => {
        const m = [];
        for (let k = 0; k < h; k++) {
          if ((k - Math.floor(t / 2) + seed * 5 + 48) % 12 >= 8) continue;
          const x = Math.round(s[0] + Math.sin(k * 0.5 - t * Math.PI / 12 + seed) * 1.7);
          m.push([x, s[1] - k]);
          if (k < h - 4) m.push([x + 1, s[1] - k]);
        }
        const edge = hx("#968db3"), mist = hx("#f6f7ff");
        for (const q of m) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!buf[(q[1] + d[1]) * SIZE + q[0] + d[0]]) put(q[0] + d[0], q[1] + d[1], edge);
        for (const q of m) put(q[0], q[1], mist);
      });
    },
    spark(x, y, r, c) {
      over.push(() => {
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const q = k === r ? c : WHITE;
          put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
        }
      });
    },
    tw(t, at, p, c, dx = 0, dy = 0) {
      const a = (t - at + N) % N;
      if (a < 8) { const s = scr(p[0], p[1], p[2]); S.spark(s[0] + dx, s[1] + dy, [1, 2, 3, 3, 3, 2, 1, 1][a], c || hx("#ffd84a")); }
    }
  };

  // 光は左手前の上から。上面＝明、左面＝中、右面＝暗
  const LL = Math.hypot(-0.25, 0.5, 0.8), LX = -0.25 / LL, LY = 0.5 / LL, LZ = 0.8 / LL;
  function level(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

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
          if (x * x + y * y < ri * ri) {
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
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZE - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZE - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * SIZE + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz, hin, hnx, hny) || null; if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          let c = r[level(nx * LX + ny * LY + nz * LZ)];
          if (r.gloss) { const h = nx * 0.178 + ny * 0.605 + nz * 0.776; if (h > 0.988) c = WHITE; else if (h > 0.95) c = r[4]; }
          col[i] = c;
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの段差に濃い線を入れる
    const near = [-1, 1, -SIZE, SIZE];
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    // 外周の輪郭
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const i = y * SIZE + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < SIZE - 1 && col[i + 1]) || (y > 0 && col[i - SIZE]) || (y < SIZE - 1 && col[i + SIZE])) buf[i] = OUT;
      }
    }
    for (const draw of over) draw();
  }

  const OX = 38, OY = 63;
  const black = glossy("#453e52", 0.55), steel = glossy("#c2ccda", 0.5);
  const m0 = flat("#646b82"), m1 = flat("#919bb2"), m2 = flat("#bcc6d7"), m3 = flat("#e2eaf4"), m4 = flat("#ffffff");

  function build(t, S) {
    const pos = 1.7 - (t % 48) * 0.1; // ボディを横切る光
    const metal = (x, y, z) => {
      const u = Math.atan2(y, x) - Math.PI / 4 + (z - 20) * 0.006; // 0が正面、+が画面の左
      if (Math.abs(u - pos) < 0.12) return m4;
      if (Math.abs(u - pos - 0.3) < 0.06) return m3;
      if (u > 1.3) return m1;
      if (u > 0.95) return m3;
      if (u > 0.72) return m4;
      if (u > 0.45) return m3;
      if (u > -0.2) return m2;
      if (u > -0.8) return m1;
      if (u > -1.15) return m0;
      return m2;
    };
    // 右の黒い取っ手
    S.hard(() => S.chain([[8, -8, 36], [14.5, -14.5, 37], [17.5, -17.5, 27], [15, -15, 15], [9, -9, 10]], 2.7, 2.7, black, null, 1.1));
    S.cyl(0, 0, 0, 3.5, 13.8, 13.8, black);
    S.hard(() => S.cyl(0, 0, 3.5, 34, 13.2, 12.2, steel, metal));
    S.cyl(0, 0, 34, 40, 12.2, 8.6, steel, metal);
    S.hard(() => S.cyl(0, 0, 40, 44, 9.4, 9.4, black));
    S.ell(0, 0, 44, 8.4, 8.4, 4.6, steel, metal);
    S.hard(() => S.ball(0, 0, 50, 2.9, black));
    // 左の注ぎ口
    S.hard(() => S.chain([[-7, 7, 34], [-11, 11, 39], [-14, 14, 45]], 3.1, 1.7, steel, null, 0.9));
    S.stamp([9.4, 9.4, 26], ["ww", "ww", "ww", "ww"], { w: hx("#ffffff") }, 4);
    S.steam([-15, 15, 47], 13, t, 0);
    S.tw(t, 14, [7, 10, 33], hx("#9fd8ff"));
    S.tw(t, 36, [10, 8, 10], hx("#9fd8ff"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (!cache[f]) { render(f); cache[f] = buf.slice(); }
    out.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_thermos_flask_iso;
},
function(){
const daily_cutting_board_iso = (() => {
  // 木のまな板と包丁　12fps・48コマ（アイソメトリック立体）
  // 投影は sx = OX + x - y, sy = OY + (x + y) / 2 - z。画面の各点から視線(1,1,1)を飛ばし、
  // 立体との交点の面の向きで上面・左面・右面の明暗を決める。
  const SIZE = 80, N = 48, LEN = SIZE * SIZE, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階を作る（影は紫寄り、光は暖色寄り）
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [52, 18, 58], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function glossy(h, dk) { const r = ramp(h, dk); r.gloss = true; return r; }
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
  function apply(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }

  // 断面の形（反時計回りの凸多角形）
  function circle(cu, cv, ru, rv, n = 24) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([cu + Math.cos(i / n * TAU) * ru, cv + Math.sin(i / n * TAU) * rv]);
    return p;
  }
  function rrect(u0, u1, v0, v1, r) {
    const p = [], cs = [[u1 - r, v1 - r], [u0 + r, v1 - r], [u0 + r, v0 + r], [u1 - r, v0 + r]];
    cs.forEach((c, k) => {
      for (let i = 0; i <= 3; i++) { const a = (k + i / 3) * Math.PI / 2; p.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); }
    });
    return p;
  }

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const w = apply(curM, [x, y, z]);
    return [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const res = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (l < 1e-6) continue;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      res.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return res;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const all = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)));
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    const c = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
    const r = Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2;
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
  }

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c;
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function lineAt(a, b, c, tol) {
    const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    for (let k = 0; k <= n; k++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
      const i = y * SIZE + x;
      if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + tol) put(x, y, c);
    }
  }

  const S = {
    scr,
    tf(M, pivot, move, fn) {
      const pm = curM, pt = curT, v = move || [0, 0, 0], mp = apply(M, pivot);
      let t = [pivot[0] - mp[0] + v[0], pivot[1] - mp[1] + v[1], pivot[2] - mp[2] + v[2]], MM = M;
      if (pm) { const a = apply(pm, t); t = [a[0] + pt[0], a[1] + pt[1], a[2] + pt[2]]; MM = mul(pm, M); }
      curM = MM; curT = t; fn(); curM = pm; curT = pt;
    },
    move(v, fn) { S.tf([1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0, 0], v, fn); },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    hard(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0],
        c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    planes(list, c, r, mat, pat) { add(0, { pl: list.flat(), c, r, mat, pat }); },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // pts は xy
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：外側の円すい台に、厚み w の壁と高さ zf の底を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r * 1.18, mat, pat); }, // 画面で丸く見える球
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（取っ手・管）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.7))));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, mat, pat);
        }
      });
    },
    // ここから下は立体の上に重ねる画面上の描き込み
    line(p, q, c, tol = 2) { const a = scr(p[0], p[1], p[2]), b = scr(q[0], q[1], q[2]); over.push(() => lineAt(a, b, c, tol)); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) {
      const s = scr(p[0], p[1], p[2]);
      over.push(() => rows.forEach((row, j) => {
        for (let k = 0; k < row.length; k++) {
          if (row[k] === ".") continue;
          const x = s[0] + dx - (row.length >> 1) + k, y = s[1] + dy - (rows.length >> 1) + j, i = y * SIZE + x;
          if (!col[i] || dep[i] <= s[2] + tol) put(x, y, pal[row[k]]);
        }
      }));
    },
    pix(x, y, c) { over.push(() => put(x, y, c)); },
    // 丸い粒（湯気・泡・しずく）。fill の右下に shade、外周に edge
    blob(cx, cy, r, fill, shade, edge) {
      over.push(() => {
        const R = Math.ceil(r + 1);
        const inside = (i, j) => i * i + j * j <= r * r + r * 0.6;
        for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
          if (inside(i, j)) put(cx + i, cy + j, (i + j > r * 0.6) ? shade : fill);
          else if (edge && (inside(i - 1, j) || inside(i + 1, j) || inside(i, j - 1) || inside(i, j + 1))) put(cx + i, cy + j, edge);
        }
      });
    },
    steam(p, h, t, seed) { // 24コマで1周する立ち昇る湯気
      const s = scr(p[0], p[1], p[2]);
      over.push(() => {
        const m = [];
        for (let k = 0; k < h; k++) {
          if ((k - Math.floor(t / 2) + seed * 5 + 48) % 12 >= 8) continue;
          const x = Math.round(s[0] + Math.sin(k * 0.5 - t * Math.PI / 12 + seed) * 1.7);
          m.push([x, s[1] - k]);
          if (k < h - 4) m.push([x + 1, s[1] - k]);
        }
        const edge = hx("#968db3"), mist = hx("#f6f7ff");
        for (const q of m) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!buf[(q[1] + d[1]) * SIZE + q[0] + d[0]]) put(q[0] + d[0], q[1] + d[1], edge);
        for (const q of m) put(q[0], q[1], mist);
      });
    },
    spark(x, y, r, c) {
      over.push(() => {
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const q = k === r ? c : WHITE;
          put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
        }
      });
    },
    tw(t, at, p, c, dx = 0, dy = 0) {
      const a = (t - at + N) % N;
      if (a < 8) { const s = scr(p[0], p[1], p[2]); S.spark(s[0] + dx, s[1] + dy, [1, 2, 3, 3, 3, 2, 1, 1][a], c || hx("#ffd84a")); }
    }
  };

  // 光は左手前の上から。上面＝明、左面＝中、右面＝暗
  const LL = Math.hypot(-0.25, 0.5, 0.8), LX = -0.25 / LL, LY = 0.5 / LL, LZ = 0.8 / LL;
  function level(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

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
          if (x * x + y * y < ri * ri) {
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
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZE - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZE - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * SIZE + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz, hin, hnx, hny) || null; if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          let c = r[level(nx * LX + ny * LY + nz * LZ)];
          if (r.gloss) { const h = nx * 0.178 + ny * 0.605 + nz * 0.776; if (h > 0.988) c = WHITE; else if (h > 0.95) c = r[4]; }
          col[i] = c;
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの段差に濃い線を入れる
    const near = [-1, 1, -SIZE, SIZE];
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    // 外周の輪郭
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const i = y * SIZE + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < SIZE - 1 && col[i + 1]) || (y > 0 && col[i - SIZE]) || (y < SIZE - 1 && col[i + SIZE])) buf[i] = OUT;
      }
    }
    for (const draw of over) draw();
  }

  const OX = 40, OY = 45;
  const wood = ramp("#dca05e", 0.45), grain = ramp("#c4833f", 0.45), edge = ramp("#b06f37"), holeC = ramp("#6e4026");
  const blade = glossy("#bfcbdb", 0.5), bladeEdge = ramp("#e8f0fa", 0.4), bladeSpine = ramp("#8f9db4"), grip = ramp("#6d3f2c", 0.55), rivet = hx("#f2d9a0");
  const carrot = ramp("#f07a22"), core = ramp("#ffb14a", 0.4), ringC = ramp("#d95f14"), leaf = ramp("#4fa046"), shine = flat("#ffffff");

  function build(t, S) {
    S.vpr(0, 5, rrect(-19, 19, -15, 15, 4), wood, (x, y, z, nz) => {
      if (nz < 0.5) return edge;
      if (Math.hypot(x - 14.5, y + 10.5) < 2.3) return holeC;
      const g = ((y + Math.sin(x * 0.21) * 1.8 + Math.sin(x * 0.57 + y) * 0.5) % 6 + 6) % 6;
      return g < 0.9 ? grain : wood;
    });
    // 奥の人参（葉つき）
    S.hard(() => S.chain([[-9, -8, 9], [3, -9, 7.5]], 4.3, 2.4, carrot, x => ((x + 30) % 4.5 < 0.9 ? ringC : carrot), 1));
    S.hard(() => S.chain([[-11, -8, 9], [-16, -11, 13]], 1.5, 1, leaf, null, 0.8));
    S.hard(() => S.chain([[-11, -8, 9], [-17, -6, 11]], 1.5, 1, leaf, null, 0.8));
    S.hard(() => S.chain([[-11, -8, 9], [-12, -11, 15]], 1.5, 1, leaf, null, 0.8));
    // 輪切り
    [[1, -2.5, 7.4], [8.5, -3, 7.4], [15, -2, 7.4]].forEach(([cx, cy, top], i) => {
      S.hard(() => S.cyl(cx, cy, 5, top, 4.1, 4.1, carrot, (x, y, z, nz) => {
        if (nz < 0.5) return carrot;
        const r = Math.hypot(x - cx, y - cy);
        if (r < 1.3) return (t + i * 9) % 24 < 4 ? shine : core;
        return r < 2.3 ? ringC : r < 3.1 ? core : carrot;
      }));
    });
    // 三徳包丁（刃先を支点に柄が軽く上下する）
    const rock = Math.max(0, Math.sin(t / 24 * TAU)) * 0.13;
    const glint = (t % 24) * 2.6 - 16;
    S.tf(Ry(rock), [17, 9, 5], null, () => {
      S.hard(() => S.vpr(5.2, 6.8, [[-6, 2.5], [6, 2.5], [11.5, 4], [15.5, 6.8], [19, 11.4], [-6, 11.4]], blade, (x, y, z, nz) => {
        if (nz < 0.5) return bladeSpine;
        if (Math.abs(x + y * 0.5 - glint - 4) < 1.1) return shine;
        if (y > 9) return bladeEdge;
        if (y < 4) return bladeSpine;
        return blade;
      }));
      S.hard(() => S.box(-7.5, -5, 3.5, 9, 4.8, 8, bladeSpine));
      S.hard(() => S.vpr(4.8, 8.2, rrect(-19, -7.5, 4, 9, 2), grip));
      S.stamp([-10.5, 6.5, 8.2], ["r"], { r: rivet }, 4);
      S.stamp([-15.5, 6.5, 8.2], ["r"], { r: rivet }, 4);
    });
    S.tw(t, 8, [11, 7, 9], hx("#8fd8ff"));
    S.tw(t, 32, [-2, 8, 9], hx("#8fd8ff"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (!cache[f]) { render(f); cache[f] = buf.slice(); }
    out.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_cutting_board_iso;
},
function(){
const daily_frying_pan_egg_iso = (() => {
  // フライパンと目玉焼き　12fps・48コマ（アイソメトリック立体）
  // 投影は sx = OX + x - y, sy = OY + (x + y) / 2 - z。画面の各点から視線(1,1,1)を飛ばし、
  // 立体との交点の面の向きで上面・左面・右面の明暗を決める。
  const SIZE = 80, N = 48, LEN = SIZE * SIZE, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階を作る（影は紫寄り、光は暖色寄り）
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [52, 18, 58], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function glossy(h, dk) { const r = ramp(h, dk); r.gloss = true; return r; }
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
  function apply(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }

  // 断面の形（反時計回りの凸多角形）
  function circle(cu, cv, ru, rv, n = 24) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([cu + Math.cos(i / n * TAU) * ru, cv + Math.sin(i / n * TAU) * rv]);
    return p;
  }
  function rrect(u0, u1, v0, v1, r) {
    const p = [], cs = [[u1 - r, v1 - r], [u0 + r, v1 - r], [u0 + r, v0 + r], [u1 - r, v0 + r]];
    cs.forEach((c, k) => {
      for (let i = 0; i <= 3; i++) { const a = (k + i / 3) * Math.PI / 2; p.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); }
    });
    return p;
  }

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const w = apply(curM, [x, y, z]);
    return [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const res = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (l < 1e-6) continue;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      res.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return res;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const all = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)));
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    const c = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
    const r = Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2;
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
  }

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c;
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function lineAt(a, b, c, tol) {
    const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    for (let k = 0; k <= n; k++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
      const i = y * SIZE + x;
      if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + tol) put(x, y, c);
    }
  }

  const S = {
    scr,
    tf(M, pivot, move, fn) {
      const pm = curM, pt = curT, v = move || [0, 0, 0], mp = apply(M, pivot);
      let t = [pivot[0] - mp[0] + v[0], pivot[1] - mp[1] + v[1], pivot[2] - mp[2] + v[2]], MM = M;
      if (pm) { const a = apply(pm, t); t = [a[0] + pt[0], a[1] + pt[1], a[2] + pt[2]]; MM = mul(pm, M); }
      curM = MM; curT = t; fn(); curM = pm; curT = pt;
    },
    move(v, fn) { S.tf([1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0, 0], v, fn); },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    hard(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0],
        c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    planes(list, c, r, mat, pat) { add(0, { pl: list.flat(), c, r, mat, pat }); },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // pts は xy
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：外側の円すい台に、厚み w の壁と高さ zf の底を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r * 1.18, mat, pat); }, // 画面で丸く見える球
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（取っ手・管）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.7))));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, mat, pat);
        }
      });
    },
    // ここから下は立体の上に重ねる画面上の描き込み
    line(p, q, c, tol = 2) { const a = scr(p[0], p[1], p[2]), b = scr(q[0], q[1], q[2]); over.push(() => lineAt(a, b, c, tol)); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) {
      const s = scr(p[0], p[1], p[2]);
      over.push(() => rows.forEach((row, j) => {
        for (let k = 0; k < row.length; k++) {
          if (row[k] === ".") continue;
          const x = s[0] + dx - (row.length >> 1) + k, y = s[1] + dy - (rows.length >> 1) + j, i = y * SIZE + x;
          if (!col[i] || dep[i] <= s[2] + tol) put(x, y, pal[row[k]]);
        }
      }));
    },
    pix(x, y, c) { over.push(() => put(x, y, c)); },
    // 丸い粒（湯気・泡・しずく）。fill の右下に shade、外周に edge
    blob(cx, cy, r, fill, shade, edge) {
      over.push(() => {
        const R = Math.ceil(r + 1);
        const inside = (i, j) => i * i + j * j <= r * r + r * 0.6;
        for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
          if (inside(i, j)) put(cx + i, cy + j, (i + j > r * 0.6) ? shade : fill);
          else if (edge && (inside(i - 1, j) || inside(i + 1, j) || inside(i, j - 1) || inside(i, j + 1))) put(cx + i, cy + j, edge);
        }
      });
    },
    steam(p, h, t, seed) { // 24コマで1周する立ち昇る湯気
      const s = scr(p[0], p[1], p[2]);
      over.push(() => {
        const m = [];
        for (let k = 0; k < h; k++) {
          if ((k - Math.floor(t / 2) + seed * 5 + 48) % 12 >= 8) continue;
          const x = Math.round(s[0] + Math.sin(k * 0.5 - t * Math.PI / 12 + seed) * 1.7);
          m.push([x, s[1] - k]);
          if (k < h - 4) m.push([x + 1, s[1] - k]);
        }
        const edge = hx("#968db3"), mist = hx("#f6f7ff");
        for (const q of m) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!buf[(q[1] + d[1]) * SIZE + q[0] + d[0]]) put(q[0] + d[0], q[1] + d[1], edge);
        for (const q of m) put(q[0], q[1], mist);
      });
    },
    spark(x, y, r, c) {
      over.push(() => {
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const q = k === r ? c : WHITE;
          put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
        }
      });
    },
    tw(t, at, p, c, dx = 0, dy = 0) {
      const a = (t - at + N) % N;
      if (a < 8) { const s = scr(p[0], p[1], p[2]); S.spark(s[0] + dx, s[1] + dy, [1, 2, 3, 3, 3, 2, 1, 1][a], c || hx("#ffd84a")); }
    }
  };

  // 光は左手前の上から。上面＝明、左面＝中、右面＝暗
  const LL = Math.hypot(-0.25, 0.5, 0.8), LX = -0.25 / LL, LY = 0.5 / LL, LZ = 0.8 / LL;
  function level(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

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
          if (x * x + y * y < ri * ri) {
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
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZE - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZE - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * SIZE + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz, hin, hnx, hny) || null; if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          let c = r[level(nx * LX + ny * LY + nz * LZ)];
          if (r.gloss) { const h = nx * 0.178 + ny * 0.605 + nz * 0.776; if (h > 0.988) c = WHITE; else if (h > 0.95) c = r[4]; }
          col[i] = c;
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの段差に濃い線を入れる
    const near = [-1, 1, -SIZE, SIZE];
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    // 外周の輪郭
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const i = y * SIZE + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < SIZE - 1 && col[i + 1]) || (y > 0 && col[i - SIZE]) || (y < SIZE - 1 && col[i + SIZE])) buf[i] = OUT;
      }
    }
    for (const draw of over) draw();
  }

  const OX = 33, OY = 49;
  const pan = ramp("#3b3648", 0.55), inner = ramp("#4a4558", 0.5), sheen = ramp("#645e77"), lip = ramp("#77718c"), metal = glossy("#aab6c9"), grip = ramp("#38303f", 0.5);
  const white = ramp("#fbfaf6", 0.22), crispy = ramp("#f3cf82", 0.35), yolk = glossy("#ffb91f", 0.4), pepper = hx("#5a4a42");
  const blobs = [[-3, 1.5, 9.5, 8.5], [3.5, -3, 8, 7.5], [-2, -5.5, 6.5, 5.5], [4, 4.5, 6.5, 6], [-7, 6, 4.5, 4]];
  const oil = hx("#ffd86b"), oilEdge = hx("#b9772a");

  function build(t, S) {
    S.tube(0, 0, 0, 8.5, 17, 20, 2.3, 3, pan, (x, y, z, nz, hin) => {
      if (hin) {
        if (nz > 0.9) return Math.abs(Math.hypot(x, y) - 13.5) < 0.8 && x - y < -6 ? sheen : inner;
        return inner;
      }
      if (nz > 0.5) return lip;
      return z > 7 ? lip : pan;
    });
    S.hard(() => S.box(18.5, 24, -2.6, 2.6, 5.4, 7.8, metal));
    S.hard(() => S.vpr(5, 9.4, rrect(23, 40, -3.6, 3.6, 3), grip, (x, y, z, nz) =>
      nz > 0.5 && Math.hypot(x - 36, y) < 1.6 ? lip : grip));
    // 白身（端はこんがり）
    const sizzle = t % 8 < 4 ? 0 : 0.25;
    S.grp(() => {
      blobs.forEach(([cx, cy, rx, ry]) => {
        S.ell(cx, cy, 3, rx + sizzle, ry + sizzle, 2.1, white, (x, y) => {
          let best = 0;
          for (const b of blobs) best = Math.max(best, 1 - ((x - b[0]) / (b[2] + sizzle)) ** 2 - ((y - b[1]) / (b[3] + sizzle)) ** 2);
          return best < 0.24 ? crispy : white;
        });
      });
    });
    const wob = Math.sin(t / 16 * TAU);
    S.hard(() => S.ell(-1.5, -0.5, 4.5, 6.6 + wob * 0.25, 6.6 + wob * 0.25, 5.8 - wob * 0.4, yolk));
    S.stamp([-2.5, 1.5, 10], ["ww.", "www", ".w."], { w: hx("#fff8d8") }, 5);
    for (const p of [[-8, 1, 5], [3, -7, 5], [6, 3, 5], [0, 9, 5], [-4, -8, 5], [8, -3, 5]]) S.stamp(p, ["p"], { p: pepper }, 4);
    // はぜる油と湯気
    [[-13, 4, 0], [-6, 12, 5], [8, 9, 10], [13, -3, 15], [2, -12, 3], [-11, -7, 12]].forEach(([x, y, d]) => {
      const k = (t + d) % 16, s = S.scr(x, y, 4);
      if (k < 4) { S.pix(s[0], s[1], oil); S.pix(s[0] - 1, s[1], oilEdge); S.pix(s[0] + 1, s[1], oilEdge); }
      else if (k < 7) { S.pix(s[0], s[1] - (k - 3) * 2, oil); S.pix(s[0] - (k - 3), s[1] - k + 3, oil); S.pix(s[0] + (k - 3), s[1] - k + 3, oil); }
    });
    S.steam([-9, -3, 12], 18, t, 0);
    S.steam([0, -7, 13], 22, (t + 5) % 48, 1);
    S.steam([8, -2, 10], 15, t, 2);
    S.tw(t, 12, [-3, 3, 10], hx("#ffd84a"));
    S.tw(t, 34, [-17, 8, 8], hx("#8fd8ff"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (!cache[f]) { render(f); cache[f] = buf.slice(); }
    out.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_frying_pan_egg_iso;
},
function(){
const daily_kettle_whistle_iso = (() => {
  // 赤いホーローやかん　12fps・48コマ（アイソメトリック立体）
  // 投影は sx = OX + x - y, sy = OY + (x + y) / 2 - z。画面の各点から視線(1,1,1)を飛ばし、
  // 立体との交点の面の向きで上面・左面・右面の明暗を決める。
  const SIZE = 80, N = 48, LEN = SIZE * SIZE, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階を作る（影は紫寄り、光は暖色寄り）
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [52, 18, 58], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function glossy(h, dk) { const r = ramp(h, dk); r.gloss = true; return r; }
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
  function apply(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }

  // 断面の形（反時計回りの凸多角形）
  function circle(cu, cv, ru, rv, n = 24) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([cu + Math.cos(i / n * TAU) * ru, cv + Math.sin(i / n * TAU) * rv]);
    return p;
  }
  function rrect(u0, u1, v0, v1, r) {
    const p = [], cs = [[u1 - r, v1 - r], [u0 + r, v1 - r], [u0 + r, v0 + r], [u1 - r, v0 + r]];
    cs.forEach((c, k) => {
      for (let i = 0; i <= 3; i++) { const a = (k + i / 3) * Math.PI / 2; p.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); }
    });
    return p;
  }

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const w = apply(curM, [x, y, z]);
    return [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const res = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (l < 1e-6) continue;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      res.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return res;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const all = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)));
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    const c = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
    const r = Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2;
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
  }

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c;
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function lineAt(a, b, c, tol) {
    const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    for (let k = 0; k <= n; k++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
      const i = y * SIZE + x;
      if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + tol) put(x, y, c);
    }
  }

  const S = {
    scr,
    tf(M, pivot, move, fn) {
      const pm = curM, pt = curT, v = move || [0, 0, 0], mp = apply(M, pivot);
      let t = [pivot[0] - mp[0] + v[0], pivot[1] - mp[1] + v[1], pivot[2] - mp[2] + v[2]], MM = M;
      if (pm) { const a = apply(pm, t); t = [a[0] + pt[0], a[1] + pt[1], a[2] + pt[2]]; MM = mul(pm, M); }
      curM = MM; curT = t; fn(); curM = pm; curT = pt;
    },
    move(v, fn) { S.tf([1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0, 0], v, fn); },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    hard(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0],
        c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    planes(list, c, r, mat, pat) { add(0, { pl: list.flat(), c, r, mat, pat }); },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // pts は xy
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：外側の円すい台に、厚み w の壁と高さ zf の底を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r * 1.18, mat, pat); }, // 画面で丸く見える球
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（取っ手・管）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.7))));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, mat, pat);
        }
      });
    },
    // ここから下は立体の上に重ねる画面上の描き込み
    line(p, q, c, tol = 2) { const a = scr(p[0], p[1], p[2]), b = scr(q[0], q[1], q[2]); over.push(() => lineAt(a, b, c, tol)); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) {
      const s = scr(p[0], p[1], p[2]);
      over.push(() => rows.forEach((row, j) => {
        for (let k = 0; k < row.length; k++) {
          if (row[k] === ".") continue;
          const x = s[0] + dx - (row.length >> 1) + k, y = s[1] + dy - (rows.length >> 1) + j, i = y * SIZE + x;
          if (!col[i] || dep[i] <= s[2] + tol) put(x, y, pal[row[k]]);
        }
      }));
    },
    pix(x, y, c) { over.push(() => put(x, y, c)); },
    // 丸い粒（湯気・泡・しずく）。fill の右下に shade、外周に edge
    blob(cx, cy, r, fill, shade, edge) {
      over.push(() => {
        const R = Math.ceil(r + 1);
        const inside = (i, j) => i * i + j * j <= r * r + r * 0.6;
        for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
          if (inside(i, j)) put(cx + i, cy + j, (i + j > r * 0.6) ? shade : fill);
          else if (edge && (inside(i - 1, j) || inside(i + 1, j) || inside(i, j - 1) || inside(i, j + 1))) put(cx + i, cy + j, edge);
        }
      });
    },
    steam(p, h, t, seed) { // 24コマで1周する立ち昇る湯気
      const s = scr(p[0], p[1], p[2]);
      over.push(() => {
        const m = [];
        for (let k = 0; k < h; k++) {
          if ((k - Math.floor(t / 2) + seed * 5 + 48) % 12 >= 8) continue;
          const x = Math.round(s[0] + Math.sin(k * 0.5 - t * Math.PI / 12 + seed) * 1.7);
          m.push([x, s[1] - k]);
          if (k < h - 4) m.push([x + 1, s[1] - k]);
        }
        const edge = hx("#968db3"), mist = hx("#f6f7ff");
        for (const q of m) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!buf[(q[1] + d[1]) * SIZE + q[0] + d[0]]) put(q[0] + d[0], q[1] + d[1], edge);
        for (const q of m) put(q[0], q[1], mist);
      });
    },
    spark(x, y, r, c) {
      over.push(() => {
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const q = k === r ? c : WHITE;
          put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
        }
      });
    },
    tw(t, at, p, c, dx = 0, dy = 0) {
      const a = (t - at + N) % N;
      if (a < 8) { const s = scr(p[0], p[1], p[2]); S.spark(s[0] + dx, s[1] + dy, [1, 2, 3, 3, 3, 2, 1, 1][a], c || hx("#ffd84a")); }
    }
  };

  // 光は左手前の上から。上面＝明、左面＝中、右面＝暗
  const LL = Math.hypot(-0.25, 0.5, 0.8), LX = -0.25 / LL, LY = 0.5 / LL, LZ = 0.8 / LL;
  function level(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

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
          if (x * x + y * y < ri * ri) {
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
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZE - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZE - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * SIZE + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz, hin, hnx, hny) || null; if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          let c = r[level(nx * LX + ny * LY + nz * LZ)];
          if (r.gloss) { const h = nx * 0.178 + ny * 0.605 + nz * 0.776; if (h > 0.988) c = WHITE; else if (h > 0.95) c = r[4]; }
          col[i] = c;
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの段差に濃い線を入れる
    const near = [-1, 1, -SIZE, SIZE];
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    // 外周の輪郭
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const i = y * SIZE + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < SIZE - 1 && col[i + 1]) || (y > 0 && col[i - SIZE]) || (y < SIZE - 1 && col[i + SIZE])) buf[i] = OUT;
      }
    }
    for (const draw of over) draw();
  }

  const OX = 48, OY = 58;
  const red = glossy("#d32632", 0.52), redBand = ramp("#8e1426"), redHi = ramp("#f26a60", 0.4), black = glossy("#423a4c", 0.55);
  const chrome = glossy("#c2cddc"), grip = flat("#38303f"), gripHi = flat("#6c6480");
  const steamFill = hx("#ffffff"), steamShade = hx("#d8dcf0"), steamEdge = hx("#8d86ad");
  const D = [-0.707, 0.707]; // 注ぎ口の向き（画面の左）
  const at = (r, z) => [D[0] * r, D[1] * r, z];

  function build(t, S) {
    const shake = t % 4 < 2 ? 0 : 0.5;
    S.cyl(0, 0, 0, 4, 13.5, 15.5, redBand);
    S.hard(() => S.ell(0, 0, 15.5, 17, 17, 15, red, (x, y, z) => {
      if (z < 3) return null;
      const u = Math.atan2(y, x) - Math.PI / 4;
      if (Math.abs(u - (1.6 - (t % 48) * 0.09)) < 0.09 && z > 9 && z < 26) return redHi;
      return red;
    }));
    // 取っ手の金具
    S.hard(() => S.chain([at(10.5, 26), at(12, 34), at(10, 40)], 1.4, 1.4, chrome, null, 0.8));
    S.hard(() => S.chain([at(-12, 24), at(-12.5, 34), at(-10, 40)], 1.4, 1.4, chrome, null, 0.8));
    S.move([0, 0, shake], () => {
      S.hard(() => S.ell(0, 0, 29.5, 8.5, 8.5, 3.6, red));
      S.hard(() => S.ball(0, 0, 34.5, 3, black));
    });
    S.hard(() => S.chain([at(10, 40), at(7, 44.5), at(2.5, 46.5), at(-2.5, 46.5), at(-7, 44.5), at(-10, 40)], 2.1, 2.1, grip, (x, y, z, nz) => (nz > 0.6 ? gripHi : grip), 0.8));
    // 注ぎ口と笛ふた
    S.hard(() => S.chain([at(13, 15), at(19, 21), at(22, 28)], 3.8, 2.3, red, null, 0.7));
    S.hard(() => S.ball(D[0] * 22.5, D[1] * 22.5, 30, 2.8, chrome));
    // ぽこぽこ昇る湯気
    const tip = S.scr(D[0] * 23, D[1] * 23, 31);
    for (let i = 0; i < 4; i++) {
      const p = ((t + i * 6) % 24) / 24;
      const x = Math.round(tip[0] - 1 - p * 4 + Math.sin(p * 6 + i) * 2), y = Math.round(tip[1] - 3 - p * 17);
      S.blob(x, y, p < 0.15 ? 1 : p < 0.35 ? 2 : p < 0.8 ? 3 : 2, steamFill, steamShade, steamEdge);
    }
    if (t % 8 < 5) for (const [dx, dy] of [[-6, 1], [-7, 1], [-6, -4], [-7, -5]]) S.pix(tip[0] + dx, tip[1] + dy, steamEdge);
    S.tw(t, 12, [3, 12, 22], hx("#ffd84a"));
    S.tw(t, 34, [-4, 14, 14], hx("#ffd84a"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (!cache[f]) { render(f); cache[f] = buf.slice(); }
    out.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_kettle_whistle_iso;
},
function(){
const daily_soap_pump_white_iso = (() => {
  // 白い泡ソープ瓶　12fps・48コマ（アイソメトリック立体）
  // 投影は sx = OX + x - y, sy = OY + (x + y) / 2 - z。画面の各点から視線(1,1,1)を飛ばし、
  // 立体との交点の面の向きで上面・左面・右面の明暗を決める。
  const SIZE = 80, N = 48, LEN = SIZE * SIZE, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階を作る（影は紫寄り、光は暖色寄り）
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [52, 18, 58], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function glossy(h, dk) { const r = ramp(h, dk); r.gloss = true; return r; }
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
  function apply(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }

  // 断面の形（反時計回りの凸多角形）
  function circle(cu, cv, ru, rv, n = 24) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([cu + Math.cos(i / n * TAU) * ru, cv + Math.sin(i / n * TAU) * rv]);
    return p;
  }
  function rrect(u0, u1, v0, v1, r) {
    const p = [], cs = [[u1 - r, v1 - r], [u0 + r, v1 - r], [u0 + r, v0 + r], [u1 - r, v0 + r]];
    cs.forEach((c, k) => {
      for (let i = 0; i <= 3; i++) { const a = (k + i / 3) * Math.PI / 2; p.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); }
    });
    return p;
  }

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const w = apply(curM, [x, y, z]);
    return [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const res = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (l < 1e-6) continue;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      res.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return res;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const all = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)));
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    const c = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
    const r = Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2;
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
  }

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c;
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function lineAt(a, b, c, tol) {
    const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    for (let k = 0; k <= n; k++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
      const i = y * SIZE + x;
      if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + tol) put(x, y, c);
    }
  }

  const S = {
    scr,
    tf(M, pivot, move, fn) {
      const pm = curM, pt = curT, v = move || [0, 0, 0], mp = apply(M, pivot);
      let t = [pivot[0] - mp[0] + v[0], pivot[1] - mp[1] + v[1], pivot[2] - mp[2] + v[2]], MM = M;
      if (pm) { const a = apply(pm, t); t = [a[0] + pt[0], a[1] + pt[1], a[2] + pt[2]]; MM = mul(pm, M); }
      curM = MM; curT = t; fn(); curM = pm; curT = pt;
    },
    move(v, fn) { S.tf([1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0, 0], v, fn); },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    hard(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0],
        c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    planes(list, c, r, mat, pat) { add(0, { pl: list.flat(), c, r, mat, pat }); },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // pts は xy
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：外側の円すい台に、厚み w の壁と高さ zf の底を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r * 1.18, mat, pat); }, // 画面で丸く見える球
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（取っ手・管）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.7))));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, mat, pat);
        }
      });
    },
    // ここから下は立体の上に重ねる画面上の描き込み
    line(p, q, c, tol = 2) { const a = scr(p[0], p[1], p[2]), b = scr(q[0], q[1], q[2]); over.push(() => lineAt(a, b, c, tol)); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) {
      const s = scr(p[0], p[1], p[2]);
      over.push(() => rows.forEach((row, j) => {
        for (let k = 0; k < row.length; k++) {
          if (row[k] === ".") continue;
          const x = s[0] + dx - (row.length >> 1) + k, y = s[1] + dy - (rows.length >> 1) + j, i = y * SIZE + x;
          if (!col[i] || dep[i] <= s[2] + tol) put(x, y, pal[row[k]]);
        }
      }));
    },
    pix(x, y, c) { over.push(() => put(x, y, c)); },
    // 丸い粒（湯気・泡・しずく）。fill の右下に shade、外周に edge
    blob(cx, cy, r, fill, shade, edge) {
      over.push(() => {
        const R = Math.ceil(r + 1);
        const inside = (i, j) => i * i + j * j <= r * r + r * 0.6;
        for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
          if (inside(i, j)) put(cx + i, cy + j, (i + j > r * 0.6) ? shade : fill);
          else if (edge && (inside(i - 1, j) || inside(i + 1, j) || inside(i, j - 1) || inside(i, j + 1))) put(cx + i, cy + j, edge);
        }
      });
    },
    steam(p, h, t, seed) { // 24コマで1周する立ち昇る湯気
      const s = scr(p[0], p[1], p[2]);
      over.push(() => {
        const m = [];
        for (let k = 0; k < h; k++) {
          if ((k - Math.floor(t / 2) + seed * 5 + 48) % 12 >= 8) continue;
          const x = Math.round(s[0] + Math.sin(k * 0.5 - t * Math.PI / 12 + seed) * 1.7);
          m.push([x, s[1] - k]);
          if (k < h - 4) m.push([x + 1, s[1] - k]);
        }
        const edge = hx("#968db3"), mist = hx("#f6f7ff");
        for (const q of m) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!buf[(q[1] + d[1]) * SIZE + q[0] + d[0]]) put(q[0] + d[0], q[1] + d[1], edge);
        for (const q of m) put(q[0], q[1], mist);
      });
    },
    spark(x, y, r, c) {
      over.push(() => {
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const q = k === r ? c : WHITE;
          put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
        }
      });
    },
    tw(t, at, p, c, dx = 0, dy = 0) {
      const a = (t - at + N) % N;
      if (a < 8) { const s = scr(p[0], p[1], p[2]); S.spark(s[0] + dx, s[1] + dy, [1, 2, 3, 3, 3, 2, 1, 1][a], c || hx("#ffd84a")); }
    }
  };

  // 光は左手前の上から。上面＝明、左面＝中、右面＝暗
  const LL = Math.hypot(-0.25, 0.5, 0.8), LX = -0.25 / LL, LY = 0.5 / LL, LZ = 0.8 / LL;
  function level(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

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
          if (x * x + y * y < ri * ri) {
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
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZE - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZE - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * SIZE + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz, hin, hnx, hny) || null; if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          let c = r[level(nx * LX + ny * LY + nz * LZ)];
          if (r.gloss) { const h = nx * 0.178 + ny * 0.605 + nz * 0.776; if (h > 0.988) c = WHITE; else if (h > 0.95) c = r[4]; }
          col[i] = c;
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの段差に濃い線を入れる
    const near = [-1, 1, -SIZE, SIZE];
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    // 外周の輪郭
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const i = y * SIZE + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < SIZE - 1 && col[i + 1]) || (y > 0 && col[i - SIZE]) || (y < SIZE - 1 && col[i + SIZE])) buf[i] = OUT;
      }
    }
    for (const draw of over) draw();
  }

  const OX = 45, OY = 63;
  const white = glossy("#e9edf6", 0.45), label = ramp("#8fd3e4", 0.42), labelRim = ramp("#54adc8"), silver = glossy("#b9c5d8"), foam = ramp("#fbfbff", 0.3), head = glossy("#b6c4de", 0.48);
  const drop = hx("#ffffff"), dropShade = hx("#2f86b0"), bubbleEdge = hx("#7a86b8"), bubbleFill = hx("#f4fbff");

  function build(t, S) {
    const c = t % 48;
    const dip = c < 8 ? c * 0.45 : c < 18 ? 3.6 : c < 28 ? (28 - c) * 0.36 : 0;
    const grow = c < 6 ? 0.72 : c < 24 ? 0.72 + (c - 6) / 18 * 0.36 : c < 40 ? 1.08 : 1.08 - (c - 40) / 8 * 0.36;
    S.cyl(0, 0, 0, 3, 12.8, 14, silver);
    S.cyl(0, 0, 3, 25, 14, 14, white, (x, y, z) => {
      if (z > 8 && z < 20) return z < 9.3 || z > 18.7 ? labelRim : label;
      return white;
    });
    S.ell(0, 0, 25, 14, 14, 9, white);
    S.hard(() => S.cyl(0, 0, 32.5, 36, 6, 6, silver));
    // しずくのマーク
    S.stamp([9.9, 9.9, 14], ["..w..", "..w..", ".www.", "wwwww", "wwwsw", ".wss."], { w: drop, s: dropShade }, 4);
    S.move([0, 0, -dip], () => {
      S.cyl(0, 0, 36, 40, 2.8, 2.8, silver);
      S.tf(Rz(Math.PI * 0.75), [0, 0, 0], null, () => {
        S.hard(() => S.grp(() => {
          S.vpr(39.5, 45, rrect(-5.5, 5.5, -5, 5, 3.5), head);
          S.box(3, 15, -2.3, 2.3, 40.5, 44, head);
          S.box(12, 15.5, -2.3, 2.3, 38.5, 41, head);
        }));
      });
    });
    // ノズル先の泡玉
    const fx = -9.4, fy = 9.4, z = 44 - dip + 4.2 * grow;
    S.hard(() => {
      S.ball(fx - 3.4 * grow, fy + 3.4 * grow, z - 1.4, 3.8 * grow, foam);
      S.ball(fx + 3.4 * grow, fy - 3.4 * grow, z - 1.2, 3.9 * grow, foam);
      S.ball(fx, fy, z + 1.8, 5 * grow, foam);
      S.ball(fx + 2, fy + 2.6, z - 1.8, 3 * grow, foam);
    });
    [[-22, -30, 0, 2], [15, -38, 14, 1], [-25, -12, 28, 1], [20, -24, 36, 2]].forEach(([dx, dy, d, r]) => {
      const k = (t + d) % 48;
      if (k < 30) {
        const s = S.scr(0, 0, 0), x = Math.round(s[0] + dx + Math.sin(k * 0.3 + d) * 1.5), y = Math.round(s[1] + dy - k * 0.35);
        S.blob(x, y, k < 4 ? 1 : r, bubbleFill, hx("#bfe4f4"), bubbleEdge);
      }
    });
    S.tw(t, 20, [-10, 10, 52], hx("#8fd8ff"));
    S.tw(t, 40, [4, 13, 24], hx("#8fd8ff"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (!cache[f]) { render(f); cache[f] = buf.slice(); }
    out.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_soap_pump_white_iso;
},
function(){
const daily_towel_folded_pink_iso = (() => {
  // ピンクのフェイスタオル　12fps・48コマ（アイソメトリック立体）
  // 投影は sx = OX + x - y, sy = OY + (x + y) / 2 - z。画面の各点から視線(1,1,1)を飛ばし、
  // 立体との交点の面の向きで上面・左面・右面の明暗を決める。
  const SIZE = 80, N = 48, LEN = SIZE * SIZE, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階を作る（影は紫寄り、光は暖色寄り）
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [52, 18, 58], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function glossy(h, dk) { const r = ramp(h, dk); r.gloss = true; return r; }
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
  function apply(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }

  // 断面の形（反時計回りの凸多角形）
  function circle(cu, cv, ru, rv, n = 24) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([cu + Math.cos(i / n * TAU) * ru, cv + Math.sin(i / n * TAU) * rv]);
    return p;
  }
  function rrect(u0, u1, v0, v1, r) {
    const p = [], cs = [[u1 - r, v1 - r], [u0 + r, v1 - r], [u0 + r, v0 + r], [u1 - r, v0 + r]];
    cs.forEach((c, k) => {
      for (let i = 0; i <= 3; i++) { const a = (k + i / 3) * Math.PI / 2; p.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); }
    });
    return p;
  }

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const w = apply(curM, [x, y, z]);
    return [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const res = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (l < 1e-6) continue;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      res.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return res;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const all = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)));
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    const c = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
    const r = Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2;
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
  }

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c;
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function lineAt(a, b, c, tol) {
    const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    for (let k = 0; k <= n; k++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
      const i = y * SIZE + x;
      if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + tol) put(x, y, c);
    }
  }

  const S = {
    scr,
    tf(M, pivot, move, fn) {
      const pm = curM, pt = curT, v = move || [0, 0, 0], mp = apply(M, pivot);
      let t = [pivot[0] - mp[0] + v[0], pivot[1] - mp[1] + v[1], pivot[2] - mp[2] + v[2]], MM = M;
      if (pm) { const a = apply(pm, t); t = [a[0] + pt[0], a[1] + pt[1], a[2] + pt[2]]; MM = mul(pm, M); }
      curM = MM; curT = t; fn(); curM = pm; curT = pt;
    },
    move(v, fn) { S.tf([1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0, 0], v, fn); },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    hard(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0],
        c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    planes(list, c, r, mat, pat) { add(0, { pl: list.flat(), c, r, mat, pat }); },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // pts は xy
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：外側の円すい台に、厚み w の壁と高さ zf の底を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r * 1.18, mat, pat); }, // 画面で丸く見える球
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（取っ手・管）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.7))));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, mat, pat);
        }
      });
    },
    // ここから下は立体の上に重ねる画面上の描き込み
    line(p, q, c, tol = 2) { const a = scr(p[0], p[1], p[2]), b = scr(q[0], q[1], q[2]); over.push(() => lineAt(a, b, c, tol)); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) {
      const s = scr(p[0], p[1], p[2]);
      over.push(() => rows.forEach((row, j) => {
        for (let k = 0; k < row.length; k++) {
          if (row[k] === ".") continue;
          const x = s[0] + dx - (row.length >> 1) + k, y = s[1] + dy - (rows.length >> 1) + j, i = y * SIZE + x;
          if (!col[i] || dep[i] <= s[2] + tol) put(x, y, pal[row[k]]);
        }
      }));
    },
    pix(x, y, c) { over.push(() => put(x, y, c)); },
    // 丸い粒（湯気・泡・しずく）。fill の右下に shade、外周に edge
    blob(cx, cy, r, fill, shade, edge) {
      over.push(() => {
        const R = Math.ceil(r + 1);
        const inside = (i, j) => i * i + j * j <= r * r + r * 0.6;
        for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
          if (inside(i, j)) put(cx + i, cy + j, (i + j > r * 0.6) ? shade : fill);
          else if (edge && (inside(i - 1, j) || inside(i + 1, j) || inside(i, j - 1) || inside(i, j + 1))) put(cx + i, cy + j, edge);
        }
      });
    },
    steam(p, h, t, seed) { // 24コマで1周する立ち昇る湯気
      const s = scr(p[0], p[1], p[2]);
      over.push(() => {
        const m = [];
        for (let k = 0; k < h; k++) {
          if ((k - Math.floor(t / 2) + seed * 5 + 48) % 12 >= 8) continue;
          const x = Math.round(s[0] + Math.sin(k * 0.5 - t * Math.PI / 12 + seed) * 1.7);
          m.push([x, s[1] - k]);
          if (k < h - 4) m.push([x + 1, s[1] - k]);
        }
        const edge = hx("#968db3"), mist = hx("#f6f7ff");
        for (const q of m) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!buf[(q[1] + d[1]) * SIZE + q[0] + d[0]]) put(q[0] + d[0], q[1] + d[1], edge);
        for (const q of m) put(q[0], q[1], mist);
      });
    },
    spark(x, y, r, c) {
      over.push(() => {
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const q = k === r ? c : WHITE;
          put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
        }
      });
    },
    tw(t, at, p, c, dx = 0, dy = 0) {
      const a = (t - at + N) % N;
      if (a < 8) { const s = scr(p[0], p[1], p[2]); S.spark(s[0] + dx, s[1] + dy, [1, 2, 3, 3, 3, 2, 1, 1][a], c || hx("#ffd84a")); }
    }
  };

  // 光は左手前の上から。上面＝明、左面＝中、右面＝暗
  const LL = Math.hypot(-0.25, 0.5, 0.8), LX = -0.25 / LL, LY = 0.5 / LL, LZ = 0.8 / LL;
  function level(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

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
          if (x * x + y * y < ri * ri) {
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
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZE - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZE - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * SIZE + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz, hin, hnx, hny) || null; if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          let c = r[level(nx * LX + ny * LY + nz * LZ)];
          if (r.gloss) { const h = nx * 0.178 + ny * 0.605 + nz * 0.776; if (h > 0.988) c = WHITE; else if (h > 0.95) c = r[4]; }
          col[i] = c;
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの段差に濃い線を入れる
    const near = [-1, 1, -SIZE, SIZE];
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    // 外周の輪郭
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const i = y * SIZE + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < SIZE - 1 && col[i + 1]) || (y > 0 && col[i - SIZE]) || (y < SIZE - 1 && col[i + SIZE])) buf[i] = OUT;
      }
    }
    for (const draw of over) draw();
  }

  const OX = 40, OY = 50;
  const pink = ramp("#f6a9c3", 0.42), pinkHi = ramp("#fbc4d6", 0.38), pinkLo = ramp("#ec93b2", 0.42), hem = ramp("#de6f99", 0.45), hemHi = ramp("#ffdbe7", 0.3);
  const petal = ramp("#ffffff", 0.22), core = flat("#ffc93c"), green = ramp("#6fbf86", 0.4), stitch = hx("#d9688f");

  function hash(a, b, c) {
    const v = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453;
    return v - Math.floor(v);
  }

  function build(t, S) {
    let z = 0;
    for (let i = 0; i < 3; i++) {
      const h = 8.2 + Math.sin(t / 24 * TAU - i * 1.1) * 0.65;
      const sway = Math.sin(t / 48 * TAU + i * 0.8) * (i * 0.6);
      const z0 = z, z1 = z + h, top = i === 2;
      S.hard(() => S.xpr(-19 + sway, 19 + sway, rrect(-13, 13, z0, z1, 3.6), pink, (x, y, zz, nz, inside, nx) => {
        const u = x - sway;
        if (top && nz > 0.9) {
          const fx = u + 6, fy = y + 0.5;
          if (Math.hypot(fx, fy) < 2) return core;
          for (let k = 0; k < 5; k++) {
            const a = k / 5 * TAU + 0.5;
            if (Math.hypot(fx - Math.cos(a) * 3.8, fy - Math.sin(a) * 3.8) < 2.4) return petal;
          }
          if (((fx - 6.8) / 3) ** 2 + ((fy - 3) / 1.6) ** 2 < 1 || ((fx + 5.5) / 1.8) ** 2 + ((fy - 5.8) / 2.8) ** 2 < 1) return green;
        }
        if (u > 9 && u < 13.5) return u < 10 || u > 12.5 ? hemHi : hem;
        const n = hash(Math.floor(x * 0.9), Math.floor(y * 0.9), Math.floor(zz * 0.9) + i * 17);
        return n > 0.87 ? pinkHi : n < 0.09 ? pinkLo : pink;
      }));
      // 端のステッチ
      for (let x = -16; x < 8; x += 4) S.line([x + sway, 13, z0 + h * 0.5], [x + 1.4 + sway, 13, z0 + h * 0.5], stitch, 2);
      z = z1 - 0.3;
    }
    S.tw(t, 8, [6, -8, z + 1], hx("#ffd84a"));
    S.tw(t, 24, [-18, 10, z - 2], hx("#ff8fb4"));
    S.tw(t, 38, [15, 9, z], hx("#ffd84a"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (!cache[f]) { render(f); cache[f] = buf.slice(); }
    out.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_towel_folded_pink_iso;
},
function(){
const daily_watering_can_green_iso = (() => {
  // 緑のじょうろ　12fps・48コマ（アイソメトリック立体）
  // 投影は sx = OX + x - y, sy = OY + (x + y) / 2 - z。画面の各点から視線(1,1,1)を飛ばし、
  // 立体との交点の面の向きで上面・左面・右面の明暗を決める。
  const SIZE = 80, N = 48, LEN = SIZE * SIZE, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階を作る（影は紫寄り、光は暖色寄り）
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [52, 18, 58], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function glossy(h, dk) { const r = ramp(h, dk); r.gloss = true; return r; }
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
  function apply(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }

  // 断面の形（反時計回りの凸多角形）
  function circle(cu, cv, ru, rv, n = 24) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([cu + Math.cos(i / n * TAU) * ru, cv + Math.sin(i / n * TAU) * rv]);
    return p;
  }
  function rrect(u0, u1, v0, v1, r) {
    const p = [], cs = [[u1 - r, v1 - r], [u0 + r, v1 - r], [u0 + r, v0 + r], [u1 - r, v0 + r]];
    cs.forEach((c, k) => {
      for (let i = 0; i <= 3; i++) { const a = (k + i / 3) * Math.PI / 2; p.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); }
    });
    return p;
  }

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const w = apply(curM, [x, y, z]);
    return [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const res = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (l < 1e-6) continue;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      res.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return res;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const all = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)));
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    const c = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
    const r = Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2;
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
  }

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c;
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function lineAt(a, b, c, tol) {
    const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    for (let k = 0; k <= n; k++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
      const i = y * SIZE + x;
      if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + tol) put(x, y, c);
    }
  }

  const S = {
    scr,
    tf(M, pivot, move, fn) {
      const pm = curM, pt = curT, v = move || [0, 0, 0], mp = apply(M, pivot);
      let t = [pivot[0] - mp[0] + v[0], pivot[1] - mp[1] + v[1], pivot[2] - mp[2] + v[2]], MM = M;
      if (pm) { const a = apply(pm, t); t = [a[0] + pt[0], a[1] + pt[1], a[2] + pt[2]]; MM = mul(pm, M); }
      curM = MM; curT = t; fn(); curM = pm; curT = pt;
    },
    move(v, fn) { S.tf([1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0, 0], v, fn); },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    hard(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0],
        c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    planes(list, c, r, mat, pat) { add(0, { pl: list.flat(), c, r, mat, pat }); },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // pts は xy
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：外側の円すい台に、厚み w の壁と高さ zf の底を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r * 1.18, mat, pat); }, // 画面で丸く見える球
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（取っ手・管）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.7))));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, mat, pat);
        }
      });
    },
    // ここから下は立体の上に重ねる画面上の描き込み
    line(p, q, c, tol = 2) { const a = scr(p[0], p[1], p[2]), b = scr(q[0], q[1], q[2]); over.push(() => lineAt(a, b, c, tol)); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) {
      const s = scr(p[0], p[1], p[2]);
      over.push(() => rows.forEach((row, j) => {
        for (let k = 0; k < row.length; k++) {
          if (row[k] === ".") continue;
          const x = s[0] + dx - (row.length >> 1) + k, y = s[1] + dy - (rows.length >> 1) + j, i = y * SIZE + x;
          if (!col[i] || dep[i] <= s[2] + tol) put(x, y, pal[row[k]]);
        }
      }));
    },
    pix(x, y, c) { over.push(() => put(x, y, c)); },
    // 丸い粒（湯気・泡・しずく）。fill の右下に shade、外周に edge
    blob(cx, cy, r, fill, shade, edge) {
      over.push(() => {
        const R = Math.ceil(r + 1);
        const inside = (i, j) => i * i + j * j <= r * r + r * 0.6;
        for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
          if (inside(i, j)) put(cx + i, cy + j, (i + j > r * 0.6) ? shade : fill);
          else if (edge && (inside(i - 1, j) || inside(i + 1, j) || inside(i, j - 1) || inside(i, j + 1))) put(cx + i, cy + j, edge);
        }
      });
    },
    steam(p, h, t, seed) { // 24コマで1周する立ち昇る湯気
      const s = scr(p[0], p[1], p[2]);
      over.push(() => {
        const m = [];
        for (let k = 0; k < h; k++) {
          if ((k - Math.floor(t / 2) + seed * 5 + 48) % 12 >= 8) continue;
          const x = Math.round(s[0] + Math.sin(k * 0.5 - t * Math.PI / 12 + seed) * 1.7);
          m.push([x, s[1] - k]);
          if (k < h - 4) m.push([x + 1, s[1] - k]);
        }
        const edge = hx("#968db3"), mist = hx("#f6f7ff");
        for (const q of m) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!buf[(q[1] + d[1]) * SIZE + q[0] + d[0]]) put(q[0] + d[0], q[1] + d[1], edge);
        for (const q of m) put(q[0], q[1], mist);
      });
    },
    spark(x, y, r, c) {
      over.push(() => {
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const q = k === r ? c : WHITE;
          put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
        }
      });
    },
    tw(t, at, p, c, dx = 0, dy = 0) {
      const a = (t - at + N) % N;
      if (a < 8) { const s = scr(p[0], p[1], p[2]); S.spark(s[0] + dx, s[1] + dy, [1, 2, 3, 3, 3, 2, 1, 1][a], c || hx("#ffd84a")); }
    }
  };

  // 光は左手前の上から。上面＝明、左面＝中、右面＝暗
  const LL = Math.hypot(-0.25, 0.5, 0.8), LX = -0.25 / LL, LY = 0.5 / LL, LZ = 0.8 / LL;
  function level(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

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
          if (x * x + y * y < ri * ri) {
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
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZE - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZE - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * SIZE + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz, hin, hnx, hny) || null; if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          let c = r[level(nx * LX + ny * LY + nz * LZ)];
          if (r.gloss) { const h = nx * 0.178 + ny * 0.605 + nz * 0.776; if (h > 0.988) c = WHITE; else if (h > 0.95) c = r[4]; }
          col[i] = c;
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの段差に濃い線を入れる
    const near = [-1, 1, -SIZE, SIZE];
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    // 外周の輪郭
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const i = y * SIZE + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < SIZE - 1 && col[i + 1]) || (y > 0 && col[i - SIZE]) || (y < SIZE - 1 && col[i + SIZE])) buf[i] = OUT;
      }
    }
    for (const draw of over) draw();
  }

  const OX = 49, OY = 52;
  const green = glossy("#35b060", 0.52), deep = ramp("#237a4c", 0.5), rimC = ramp("#6fd486", 0.4), inner = ramp("#1f5a44", 0.45);
  const water = ramp("#57bff0", 0.35), rose = glossy("#e0b552", 0.45), hole = hx("#6e4a26");
  const dropC = hx("#8fdcff"), dropHi = hx("#ffffff"), dropEdge = hx("#2a7fc4");

  function build(t, S) {
    // ローカル座標の +x が注ぎ口の向き
    S.tf(Rz(Math.PI / 2), [0, 0, 0], null, () => {
      S.hard(() => S.chain([[-10, 0, 23], [-17, 0, 22], [-19, 0, 13], [-16, 0, 6], [-11, 0, 5]], 2.2, 2.2, deep, null, 0.8));
      S.tube(0, 0, 0, 26, 13, 12, 1.6, 20, green, (x, y, z, nz, hin) => {
        if (hin) return nz > 0.9 ? (Math.hypot(x - Math.sin(t / 24 * TAU) * 3, y) < 4 ? rimC : water) : inner;
        if (nz > 0.5) return rimC;
        if (z < 3 || (z > 16.5 && z < 19)) return deep;
        return green;
      });
      // 上ぶた（注ぎ口側の半分）
      S.hard(() => S.vpr(25, 27, [[1, -11.5], [6, -10], [9.5, -7], [11.5, -3], [12, 0], [11.5, 3], [9.5, 7], [6, 10], [1, 11.5]], green));
      S.hard(() => S.chain([[7, 0, 26], [4, 0, 36], [-3, 0, 39], [-10, 0, 35], [-11.5, 0, 26]], 2, 2, deep, null, 0.8));
      S.hard(() => S.chain([[11, 0, 6], [18, 0, 15], [25, 0, 24]], 3.3, 2, green, null, 0.7));
      S.hard(() => S.chain([[11, 0, 20], [19, 0, 18]], 1, 1, deep, null, 0.7));
      // ハス口
      const ang = 0.72;
      S.tf(Ry(ang), [25, 0, 24], null, () => {
        S.hard(() => S.cyl(25, 0, 23, 27, 2.2, 6, green));
        S.hard(() => S.cyl(25, 0, 27, 28.8, 6.2, 6.2, rose));
        for (const [dx, dy] of [[0, 0], [3, 0], [-3, 0], [0, 3], [0, -3], [2, 2], [-2, -2]]) S.stamp([25 + dx, dy, 28.8], ["h"], { h: hole }, 3);
      });
      // 降り注ぐシャワー（流れる筋と、しずく形の水滴）
      for (let i = 0; i < 5; i++) {
        const spread = (i - 2) * 1.1, reach = 6 + (i % 2) * 3;
        const at = q => S.scr(29 + reach * q, spread * (1 + q * 2.4), 26 + 5 * q - 29 * q * q);
        for (let j = 0; j < 24; j++) {
          if ((j - t + i * 3 + 96) % 8 >= 4) continue;
          const s = at(j / 26);
          S.pix(s[0], s[1], j % 8 < 4 ? dropC : dropEdge);
        }
      }
      for (let i = 0; i < 7; i++) {
        const k = (t + i * 7) % 16, q = 0.3 + k / 16 * 0.7;
        const spread = (i % 5) - 2, reach = 6 + (i % 3) * 2.2;
        const s = S.scr(29 + reach * q, spread * (1.2 + q * 2.7), 26 + 5 * q - 29 * q * q);
        for (const [dx, dy, c] of [[0, -2, dropEdge], [0, -1, dropC], [-1, 0, dropEdge], [0, 0, dropHi], [1, 0, dropEdge],
          [-1, 1, dropEdge], [0, 1, dropC], [1, 1, dropEdge], [0, 2, dropEdge]]) S.pix(s[0] + dx, s[1] + dy, c);
      }
      // 地面の小さな跳ね
      for (const [x, y, d] of [[35, -3, 0], [38, 2, 5], [33, 5, 10]]) {
        const k = (t + d) % 16;
        if (k < 8) {
          const s = S.scr(x, y, 1), w = 1 + (k >> 1);
          S.pix(s[0] - w, s[1], dropEdge); S.pix(s[0] + w, s[1], dropEdge);
          S.pix(s[0] - w + 1, s[1] - 1, dropC); S.pix(s[0] + w - 1, s[1] - 1, dropC);
        }
      }
    });
    S.tw(t, 16, [6, 10, 20], hx("#ffe58a"));
    S.tw(t, 40, [10, -4, 34], hx("#ffe58a"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (!cache[f]) { render(f); cache[f] = buf.slice(); }
    out.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_watering_can_green_iso;
},
function(){
const daily_calendar_desk_iso = (() => {
  // 卓上ミニカレンダー　12fps・48コマ（アイソメトリック立体）
  // 投影は sx = OX + x - y, sy = OY + (x + y) / 2 - z。画面の各点から視線(1,1,1)を飛ばし、
  // 立体との交点の面の向きで上面・左面・右面の明暗を決める。
  const SIZE = 80, N = 48, LEN = SIZE * SIZE, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階を作る（影は紫寄り、光は暖色寄り）
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [52, 18, 58], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function glossy(h, dk) { const r = ramp(h, dk); r.gloss = true; return r; }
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
  function apply(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }

  // 断面の形（反時計回りの凸多角形）
  function circle(cu, cv, ru, rv, n = 24) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([cu + Math.cos(i / n * TAU) * ru, cv + Math.sin(i / n * TAU) * rv]);
    return p;
  }
  function rrect(u0, u1, v0, v1, r) {
    const p = [], cs = [[u1 - r, v1 - r], [u0 + r, v1 - r], [u0 + r, v0 + r], [u1 - r, v0 + r]];
    cs.forEach((c, k) => {
      for (let i = 0; i <= 3; i++) { const a = (k + i / 3) * Math.PI / 2; p.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); }
    });
    return p;
  }

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const w = apply(curM, [x, y, z]);
    return [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) {
    const res = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (l < 1e-6) continue;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      res.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return res;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const all = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)));
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    const c = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
    const r = Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2;
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
  }

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c;
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function lineAt(a, b, c, tol) {
    const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    for (let k = 0; k <= n; k++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
      const i = y * SIZE + x;
      if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + tol) put(x, y, c);
    }
  }

  const S = {
    scr,
    tf(M, pivot, move, fn) {
      const pm = curM, pt = curT, v = move || [0, 0, 0], mp = apply(M, pivot);
      let t = [pivot[0] - mp[0] + v[0], pivot[1] - mp[1] + v[1], pivot[2] - mp[2] + v[2]], MM = M;
      if (pm) { const a = apply(pm, t); t = [a[0] + pt[0], a[1] + pt[1], a[2] + pt[2]]; MM = mul(pm, M); }
      curM = MM; curT = t; fn(); curM = pm; curT = pt;
    },
    move(v, fn) { S.tf([1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0, 0], v, fn); },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    hard(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0],
        c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    planes(list, c, r, mat, pat) { add(0, { pl: list.flat(), c, r, mat, pat }); },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // pts は xy
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：外側の円すい台に、厚み w の壁と高さ zf の底を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r * 1.18, mat, pat); }, // 画面で丸く見える球
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（取っ手・管）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.7))));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, mat, pat);
        }
      });
    },
    // ここから下は立体の上に重ねる画面上の描き込み
    line(p, q, c, tol = 2) { const a = scr(p[0], p[1], p[2]), b = scr(q[0], q[1], q[2]); over.push(() => lineAt(a, b, c, tol)); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) {
      const s = scr(p[0], p[1], p[2]);
      over.push(() => rows.forEach((row, j) => {
        for (let k = 0; k < row.length; k++) {
          if (row[k] === ".") continue;
          const x = s[0] + dx - (row.length >> 1) + k, y = s[1] + dy - (rows.length >> 1) + j, i = y * SIZE + x;
          if (!col[i] || dep[i] <= s[2] + tol) put(x, y, pal[row[k]]);
        }
      }));
    },
    pix(x, y, c) { over.push(() => put(x, y, c)); },
    // 丸い粒（湯気・泡・しずく）。fill の右下に shade、外周に edge
    blob(cx, cy, r, fill, shade, edge) {
      over.push(() => {
        const R = Math.ceil(r + 1);
        const inside = (i, j) => i * i + j * j <= r * r + r * 0.6;
        for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
          if (inside(i, j)) put(cx + i, cy + j, (i + j > r * 0.6) ? shade : fill);
          else if (edge && (inside(i - 1, j) || inside(i + 1, j) || inside(i, j - 1) || inside(i, j + 1))) put(cx + i, cy + j, edge);
        }
      });
    },
    steam(p, h, t, seed) { // 24コマで1周する立ち昇る湯気
      const s = scr(p[0], p[1], p[2]);
      over.push(() => {
        const m = [];
        for (let k = 0; k < h; k++) {
          if ((k - Math.floor(t / 2) + seed * 5 + 48) % 12 >= 8) continue;
          const x = Math.round(s[0] + Math.sin(k * 0.5 - t * Math.PI / 12 + seed) * 1.7);
          m.push([x, s[1] - k]);
          if (k < h - 4) m.push([x + 1, s[1] - k]);
        }
        const edge = hx("#968db3"), mist = hx("#f6f7ff");
        for (const q of m) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!buf[(q[1] + d[1]) * SIZE + q[0] + d[0]]) put(q[0] + d[0], q[1] + d[1], edge);
        for (const q of m) put(q[0], q[1], mist);
      });
    },
    spark(x, y, r, c) {
      over.push(() => {
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const q = k === r ? c : WHITE;
          put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
        }
      });
    },
    tw(t, at, p, c, dx = 0, dy = 0) {
      const a = (t - at + N) % N;
      if (a < 8) { const s = scr(p[0], p[1], p[2]); S.spark(s[0] + dx, s[1] + dy, [1, 2, 3, 3, 3, 2, 1, 1][a], c || hx("#ffd84a")); }
    }
  };

  // 光は左手前の上から。上面＝明、左面＝中、右面＝暗
  const LL = Math.hypot(-0.25, 0.5, 0.8), LX = -0.25 / LL, LY = 0.5 / LL, LZ = 0.8 / LL;
  function level(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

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
          if (x * x + y * y < ri * ri) {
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
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZE - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZE - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * SIZE + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz, hin, hnx, hny) || null; if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          let c = r[level(nx * LX + ny * LY + nz * LZ)];
          if (r.gloss) { const h = nx * 0.178 + ny * 0.605 + nz * 0.776; if (h > 0.988) c = WHITE; else if (h > 0.95) c = r[4]; }
          col[i] = c;
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの段差に濃い線を入れる
    const near = [-1, 1, -SIZE, SIZE];
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    // 外周の輪郭
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const i = y * SIZE + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < SIZE - 1 && col[i + 1]) || (y > 0 && col[i - SIZE]) || (y < SIZE - 1 && col[i + SIZE])) buf[i] = OUT;
      }
    }
    for (const draw of over) draw();
  }

  const OX = 40, OY = 56;
  const stand = ramp("#e6e7f0", 0.42), side = ramp("#d2d3e2", 0.45), foot = ramp("#9a9cb8"), paper = ramp("#fdfcf8", 0.25), backPaper = ramp("#dfe0ea", 0.35);
  const head = ramp("#e2515e", 0.42), headDot = flat("#ffe4e2"), red = flat("#e23c48"), blue = flat("#3f79d8"), ringMark = flat("#f7a62a"), rule = flat("#d9dbe8");
  const silver = glossy("#b4bfd4");
  const H = 28, FY = 11, SLOPE = Math.hypot(FY, H);

  // s は綴じ目からの長さ（0〜1）。曜日の列と週の行に点を並べる
  function sheet(u, s) {
    if (s < 0.24) return s > 0.12 && s < 0.18 && Math.abs(u) < 7 && Math.floor(u + 40) % 4 < 2 ? headDot : head;
    if (s > 0.93) return paper;
    const gx = (u + 12.95) / 3.7, gy = (s - 0.3) / 0.125;
    const col = Math.floor(gx), row = Math.floor(gy);
    if (col >= 0 && col < 7 && row >= 0 && row < 5) {
      const du = (gx - col - 0.5) * 3.7, dv = (gy - row - 0.5) * 0.125;
      if (col === 3 && row === 2 && Math.hypot(du / 2.1, dv / 0.066) < 1 && Math.hypot(du / 1.1, dv / 0.036) >= 1) return ringMark;
      if (Math.abs(du) < 1.05 && Math.abs(dv) < 0.036) return col === 0 || (col === 4 && row === 1) ? red : blue;
    }
    return s > 0.262 && s < 0.29 ? rule : paper;
  }

  function page(S, a0, a1, len, s0, s1, apex) { // 綴じ目を軸にめくれる紙の一片
    const A = [apex[0], apex[1]], B = [A[0] + Math.sin(a0) * len, A[1] - Math.cos(a0) * len];
    const C = [B[0] + Math.sin(a1) * len, B[1] - Math.cos(a1) * len];
    [[A, B, a0, s0], [B, C, a1, s1]].forEach(([p, q, a, from]) => {
      const n = [Math.cos(a) * 0.9, Math.sin(a) * 0.9];
      const pts = [p, q, [q[0] + n[0], q[1] + n[1]], [p[0] + n[0], p[1] + n[1]]];
      let area = 0;
      for (let i = 0; i < 4; i++) area += pts[i][0] * pts[(i + 1) % 4][1] - pts[(i + 1) % 4][0] * pts[i][1];
      if (area < 0) pts.reverse();
      S.hard(() => S.xpr(-14, 14, pts, paper, (x, y, z, nz, inside, nx, ny) => {
        if (ny * Math.cos(a) + nz * Math.sin(a) < 0.5) return backPaper;
        const d = (y - p[0]) * Math.sin(a) - (z - p[1]) * Math.cos(a);
        return sheet(x, from + d / SLOPE * 0.95);
      }));
    });
  }

  function build(t, S) {
    S.vpr(0, 2.5, rrect(-17, 17, -12.5, 12.5, 3), foot);
    S.xpr(-16, 16, [[-FY, 2], [FY, 2], [0, H + 2]], stand, (x, y, z, nz, inside, nx, ny) => {
      if (nx > 0.9 || nx < -0.9) return side;
      if (ny > 0.5) {
        const s = (H + 2 - z) / H;
        if (Math.abs(x) < 14 && s > 0.05 && s < 0.95) return sheet(x, s);
      }
      return stand;
    });
    const apex = [0.4, H + 2.6], rest = Math.atan2(FY, H);
    if (t >= 8 && t < 36) {
      const q = (t - 8) / 28, e = q * q * (3 - 2 * q), lift = Math.sin(e * Math.PI);
      const a = rest + 0.07 + (TAU - 2 * rest - 0.14) * e;
      const len = SLOPE * 0.95 * (1 - 0.52 * lift - 0.3 * e) / 2;
      page(S, a, a - 0.55 * lift, len, 0, 0.5, apex);
    }
    for (let i = 0; i < 6; i++) {
      const x = -12 + i * 4.8, pts = [];
      for (let k = 0; k <= 12; k++) pts.push([x, Math.cos(k / 12 * TAU) * 2.1, H + 3 + Math.sin(k / 12 * TAU) * 2.6]);
      S.hard(() => S.chain(pts, 0.7, 0.7, silver, null, 0.9));
    }
    S.tw(t, 40, [13, 8, 11], hx("#ffd84a"));
    S.tw(t, 2, [-15, 2, 30], hx("#8fd8ff"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (!cache[f]) { render(f); cache[f] = buf.slice(); }
    out.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_calendar_desk_iso;
}
]);
