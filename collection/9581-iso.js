window.pixelBatch("9581-iso",[
function(){
const furn_stool_step_iso = (() => {
  // 木製踏み台　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 55;
  const frameWood = ramp("#b9733c"), treadWood = ramp("#dda25c", 0.45), grain = ramp("#c4833f", 0.45);
  const shine = flat("#fff6d4"), shineEdge = flat("#ffdf9c"), slot = flat("#6b3a24"), peg = hx("#62321d"), pegHi = hx("#f3c98a");

  function build(t, S) {
    const sweep = t * 1.9 - 42; // 天板を左奥から右手前へ横切る光
    const tread = (x, y, z, nz) => {
      if (nz < 0.5) return treadWood;
      const d = x + y * 0.55 - sweep;
      if (d > -1.6 && d < 1.2) return shine;
      if (d >= 1.2 && d < 3) return shineEdge;
      const g = (x + Math.sin(y * 0.33) * 1.6 + 60) % 5.5;
      return g < 0.9 ? grain : treadWood;
    };
    // 左右の側板（脚と貫）
    for (const [y0, y1] of [[-13, -10], [10, 13]]) {
      S.grp(() => {
        S.box(-15, -10, y0, y1, 0, 27, frameWood);
        S.box(-4, 0, y0, y1, 0, 27, frameWood);
        S.box(10, 14, y0, y1, 0, 13, frameWood);
        S.box(-10, -4, y0, y1, 21, 27, frameWood);
        S.box(-10, -4, y0, y1, 6, 9, frameWood);
        S.box(0, 10, y0, y1, 7, 13, frameWood);
      });
    }
    S.box(-14, -11, -10, 10, 14, 19, frameWood);
    S.box(11, 13, -10, 10, 3, 7, frameWood);
    S.hard(() => {
      S.box(0, 17, -15, 15, 13, 17, treadWood, tread);
      S.box(-17, 1, -15, 15, 27, 31, treadWood, (x, y, z, nz) =>
        nz > 0.5 && Math.abs(x + 9) < 2.2 && Math.abs(y) < 5.5 ? slot : tread(x, y, z, nz));
    });
    for (const p of [[-2, 13, 24], [12, 13, 10], [-12, 13, 24]]) S.stamp(p, ["dd", "dl"], { d: peg, l: pegHi }, 3);
    S.tw(t, 8, [-12, -9, 31]);
    S.tw(t, 30, [11, 7, 17]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (!cache[f]) { render(f); cache[f] = buf.slice(); }
    out.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_stool_step_iso;
},
function(){
const furn_bedside_lamp_iso = (() => {
  // 丸いナイトライト　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 60;
  const wood = ramp("#a9653a"), woodRing = ramp("#7e4628"), woodGlow = ramp("#e2a15c", 0.4), brass = glossy("#d9ae58");
  // 消灯気味の白 → 温かいクリーム色へ、9段階の発光色
  const COOL = ["#ffffff", "#f6f2ec", "#ddd6e4", "#b7acc9"], WARM = ["#fffbe4", "#ffe9a6", "#ffc96c", "#e8964f"];
  const GLOW = [];
  for (let i = 0; i <= 8; i++) GLOW.push(COOL.map((c, k) => { const v = pack(mix(rgb(c), rgb(WARM[k]), i / 8)); return [v, v, v, v, v]; }));
  const spots = [[0.15, 0.93, 0.33, 0.27], [0.83, 0.38, 0.4, 0.2], [0.34, 0.3, 0.89, 0.17], [0.72, 0.68, -0.14, 0.13]];
  const ray = hx("#f0a83c");

  function build(t, S) {
    const p = 0.5 - 0.5 * Math.cos(t / 48 * TAU);
    const lv = GLOW[Math.round(p * 8)];
    S.cyl(0, 0, 0, 3, 14, 14.5, woodRing);
    S.cyl(0, 0, 3, 9, 14.5, 13, wood, (x, y, z, nz) => {
      if (nz > 0.5) return Math.hypot(x, y) < 11.5 && p > 0.35 ? woodGlow : wood;
      return Math.abs(z - 5) < 0.6 ? woodRing : wood;
    });
    S.cyl(0, 0, 9, 11.5, 9.5, 8.5, brass);
    S.hard(() => S.ell(0, 0, 28.5, 16.5, 16.5, 19.5, lv[1], (x, y, z) => {
      const u = x / 16.5, v = y / 16.5, w = (z - 28.5) / 19.5;
      const face = (u + v + w) * 0.577;                 // 視線にまっすぐ向く所ほど明るい
      const lit = face + (v - u) * 0.16 + w * 0.12;
      let k = lit > 0.98 ? 0 : lit > 0.72 ? 1 : lit > 0.4 ? 2 : 3;
      for (const [a, b, c, r] of spots) {
        if (Math.hypot(u - a, v - b, w - c) < r) { k = Math.min(3, k + 1); break; }
      }
      return lv[k];
    }));
    S.stamp([3, 13.8, 6], [".dd.", "dhld", ".dd."], { d: hx("#4a2a20"), h: hx("#fff0c8"), l: hx("#d9ae58") }, 6);
    if (p > 0.25) {
      const [cx, cy] = S.scr(0, 0, 28.5);
      const r0 = 26.5 + Math.round(p * 3), len = p > 0.7 ? 4 : 2;
      for (const deg of [-148, -118, -62, -32, 3, 177]) {
        const a = deg * Math.PI / 180;
        for (let k = 0; k < len; k++) S.pix(cx + Math.cos(a) * (r0 + k), cy + Math.sin(a) * (r0 + k), ray);
      }
    }
    S.tw(t, 20, [-4, 9, 40], hx("#ffe58a"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (!cache[f]) { render(f); cache[f] = buf.slice(); }
    out.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_bedside_lamp_iso;
},
function(){
const app_dishwasher_mini_iso = (() => {
  // 卓上食洗機　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 60;
  const shell = ramp("#e4e7f1", 0.4), trim = ramp("#aeb8cc"), foot = ramp("#5a5570"), chrome = glossy("#c3d1e0");
  const tank = ramp("#3f6fa8", 0.4), tankLight = ramp("#5b8fc6", 0.35), floorC = ramp("#5f93c2"), panel = ramp("#4a4860");
  const china = ramp("#fbfbff", 0.3), chinaWell = ramp("#dfe3f2", 0.3), blueLine = ramp("#e8665a");
  const water = hx("#7fd4ff"), foam = hx("#ffffff"), frame = hx("#8590ad"), bubbleEdge = hx("#4f8fd0");

  function build(t, S) {
    for (const x of [-13, 13]) for (const y of [-8, 8]) S.box(x - 2, x + 2, y - 2, y + 2, 0, 4, foot);
    S.grp(() => {
      S.vpr(3, 9, rrect(-17, 17, -12, 12, 3), shell, (x, y, z, nz) => {
        if (nz > 0.5) return floorC;
        return z < 4.5 ? trim : shell;
      });
      S.vpr(9, 35, rrect(-17, -14, -12, 12, 1.4), shell, (x, y, z, nz, inside, nx) => (nx > 0.7 ? tank : shell));
      S.vpr(9, 35, rrect(14, 17, -12, 12, 1.4), shell, (x, y, z, nz, inside, nx) =>
        nx > 0.7 && Math.abs(y) < 7 && z > 14 && z < 27 && z % 3.5 < 1.3 ? trim : shell);
      S.vpr(35, 41, rrect(-17, 17, -12, 12, 3), shell, (x, y, z, nz) => {
        if (nz > 0.5 && x > 1 && x < 13 && y > 2 && y < 8) return panel;
        if (nz < 0.5 && z < 36.3) return trim;
        return shell;
      });
    });
    S.box(-14, 14, -12, -9, 9, 35, tank, (x, y, z) => (z > 28 || (x + z) % 17 < 3 ? tankLight : tank));
    // 手前側に立てた白い皿3枚
    [[-12, 6, 15, 8.2], [-4.5, 8, 17, 8.4], [3.5, 10, 18.5, 8]].forEach(([cx, y, cz, r]) => {
      S.hard(() => S.ypr(y, y + 1.4, circle(cx, cz, r, r), china, (x, yy, z) => {
        const d = Math.hypot(x - cx, z - cz) / r;
        return d > 0.8 ? china : d > 0.64 ? blueLine : d > 0.5 ? china : chinaWell;
      }));
    });
    const spin = Math.abs(Math.cos(t / 12 * TAU));
    S.box(-2 - 9 * spin, 2 + 9 * spin, 10, 11.6, 9, 11, chrome);
    // 下から吹き上がる水しぶき
    for (let i = 0; i < 6; i++) {
      const k = (t + i * 5) % 12, x = -10 + i * 4 + Math.sin(i * 2.3) * k * 0.2, z = 11 + k * 1.7 - k * k * 0.03;
      S.line([x, 12, z], [x, 12, z + 2], water, 8);
      const s = S.scr(x, 12, z + 3);
      S.pix(s[0], s[1], foam);
      if (k > 8) { S.pix(s[0] - 2, s[1], foam); S.pix(s[0] + 2, s[1] - 1, foam); }
    }
    for (let i = 0; i < 3; i++) {
      const k = (t + i * 8) % 24, s = S.scr(-10 + i * 10, 12, 10 + k * 0.22);
      S.blob(s[0], s[1], 1, foam, hx("#cfe8ff"), bubbleEdge);
    }
    // 扉の枠・取っ手・ガラスの映り込み
    S.path([[-14, 12, 9], [-14, 12, 35], [14, 12, 35], [14, 12, 9], [-14, 12, 9]], frame, 60);
    S.hard(() => S.box(-10, 10, 11.5, 14, 36.5, 39, chrome));
    S.line([-11, 12.5, 25], [-6, 12.5, 33], foam, 60);
    S.line([-11, 12.5, 21], [-9, 12.5, 24], foam, 60);
    S.stamp([4, 5, 41], ["gg"], { g: t % 16 < 8 ? hx("#6dff8a") : hx("#2f9a52") }, 5);
    S.stamp([9, 5, 41], ["bb"], { b: hx("#5ac8ff") }, 5);
    S.tw(t, 14, [-13, 12, 39], hx("#8fd8ff"));
    S.tw(t, 36, [8, -10, 41], hx("#8fd8ff"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (!cache[f]) { render(f); cache[f] = buf.slice(); }
    out.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_dishwasher_mini_iso;
},
function(){
const app_electric_griddle_iso = (() => {
  // たこ焼きホットプレート　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 55;
  const red = glossy("#d8303c"), redDeep = ramp("#a81e32"), chrome = glossy("#c6d4e2"), black = ramp("#46404f");
  const iron = ramp("#4a4556", 0.55), ironHi = ramp("#676176"), well = flat("#1b1521");
  const batter = ramp("#e39a38"), crisp = ramp("#b8641f"), sauce = glossy("#7c3116"), mayo = flat("#fff1c4"), nori = flat("#55b847");
  const balls = [];
  for (const y of [-5.6, 5.4]) for (const x of [-10, 0, 10]) balls.push([x, y]);

  function build(t, S) {
    for (const x of [-13, 13]) for (const y of [-10, 10]) S.cyl(x, y, 0, 3.5, 2.4, 2.8, black);
    S.box(-22, -17, -6, 6, 9, 12.5, black);
    S.box(17, 22, -6, 6, 9, 12.5, black);
    S.vpr(3, 14, rrect(-18, 18, -14, 14, 5), red, (x, y, z, nz) => {
      if (nz > 0.5) {
        if (Math.abs(x) > 15.6 || Math.abs(y) > 11.8) return red;
        for (const [bx, by] of balls) {
          const d = Math.hypot(x - bx, y - by);
          if (d < 5) return well;
          if (d < 5.8) return ironHi;
        }
        return iron;
      }
      if (z > 12.4) return chrome;
      if (z < 5) return redDeep;
      return red;
    });
    balls.forEach(([bx, by], i) => {
      S.hard(() => S.ell(bx, by, 16, 4.3, 4.3, 4.9, batter, (x, y, z) => {
        const u = x - bx, v = y - by, w = z - 16;
        const drip = Math.sin(u * 1.7 + v * 1.3 + i) * 0.7;
        if (w > 1.3 + drip) {
          if (Math.abs(v - u * 0.25 - Math.sin(u * 2.1) * 1.1) < 0.65) return mayo;
          if ((Math.floor(x * 0.9 + 30) * 7 + Math.floor(y * 0.9 + 30) * 3) % 11 === 0) return nori;
          return sauce;
        }
        return w < -0.6 ? crisp : batter;
      }));
    });
    S.ypr(13, 16.4, circle(-8, 8.2, 3.3, 3.3, 18), chrome);
    S.line([-8, 16.4, 8.5], [-8 + Math.round(Math.sin(t / 48 * TAU) * 1.4), 16.4, 11], hx("#3a3244"), 4);
    S.box(1, 12, 13.6, 14.6, 6.5, 10, black);
    S.box(3 + Math.round(2.5 + 2.5 * Math.sin(t / 48 * TAU)), 6 + Math.round(2.5 + 2.5 * Math.sin(t / 48 * TAU)), 14.2, 15.6, 6.8, 9.8, chrome);
    S.stamp([14.5, 14, 8.5], ["oo", "oo"], { o: t % 24 < 14 ? hx("#ffd23c") : hx("#e0761c") }, 8);
    S.steam([-10, -6, 23], 13, t, 0);
    S.steam([0, -5, 23], 16, (t + 8) % 48, 1);
    S.steam([11, -5, 22], 12, t, 2);
    S.tw(t, 2, [-11, -3, 21], hx("#ffe58a"));
    S.tw(t, 18, [9, 8, 21], hx("#ffe58a"));
    S.tw(t, 32, [-1, 8, 21], hx("#ffe58a"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (!cache[f]) { render(f); cache[f] = buf.slice(); }
    out.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_electric_griddle_iso;
},
function(){
const app_hand_blender_iso = (() => {
  // ハンドブレンダー　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 62;
  const white = glossy("#e9ecf4", 0.42), whiteShade = ramp("#c9cede"), silver = glossy("#b7c5d8"), steel = ramp("#7f8da6");
  const accent = glossy("#ef6448"), grip = ramp("#6c6784"), inner = ramp("#565a74");
  const soup = ramp("#f08f2e"), soupHi = ramp("#ffbd5c"), soupLip = ramp("#d8701f");
  const spoke = hx("#f2f7ff"), pop = hx("#fff4dc"), popEdge = hx("#c8621a");

  function build(t, S) {
    S.cyl(0, 0, 0, 2.5, 17, 18, soup, (x, y, z, nz) => {
      if (nz < 0.5) return soupLip;
      const r = Math.hypot(x, y), a = Math.atan2(y, x);
      const k = (r - t * 0.5 + Math.sin(a * 3 + t * TAU / 24) * 1.2 + 48) % 6;
      return k < 1.3 && r > 9 ? soupHi : soup;
    });
    // 回る銀ガードと、その内側の刃
    const rot = t * TAU / 48;
    S.cyl(0, 0, 2.5, 13, 2, 2, steel);
    S.tf(Rz(t * TAU / 16), [0, 0, 0], null, () => {
      S.hard(() => S.box(-7, 7, -1.1, 1.1, 5, 6.4, silver));
      S.hard(() => S.box(-1.1, 1.1, -6, 6, 6.8, 8.2, silver));
    });
    S.cyl(0, 0, 3, 14, 10.5, 7.5, silver, (x, y, z, nz) => {
      if (nz > 0.5) return silver;
      const a = Math.atan2(y, x) + rot;
      if (z > 4.6 && z < 10.6 && ((a / TAU * 6) % 1 + 1) % 1 < 0.6) return null;
      return z < 4.6 ? steel : silver;
    });
    S.cyl(0, 0, 14, 17, 6, 3.8, steel);
    S.cyl(0, 0, 17, 31, 3.8, 3.8, silver, (x, y) => {
      const a = Math.atan2(y, x) - Math.PI / 4;
      return a > 0.35 && a < 0.8 ? white : a < -0.6 ? steel : silver;
    });
    S.hard(() => S.cyl(0, 0, 31, 34.5, 5.6, 6.6, steel));
    S.cyl(0, 0, 34.5, 50, 7, 8.2, white, (x, y, z) => {
      const a = Math.atan2(y, x) - Math.PI / 4;
      if (a < -0.55 && z > 36 && z < 47 && z % 3 < 1.3) return whiteShade;
      return z < 36 ? accent : white;
    });
    S.ell(0, 0, 50, 8.2, 8.2, 4.5, white);
    S.hard(() => S.cyl(0, 0, 53, 56, 3.2, 2.8, accent));
    S.hard(() => S.ell(0, 7.6, 43, 2.3, 1.6, 5, accent));
    S.line([-1, 8.6, 39], [-1, 8.6, 37], grip[2], 12);
    // 小さな泡粒がはじける
    [[-14, 5, 0], [-6, 13, 9], [6, 12, 18], [13, -3, 27], [-12, 9, 33], [3, 15, 40], [15, -9, 13]].forEach(([x, y, d]) => {
      const k = (t + d) % 24, s = S.scr(x, y, 3 + k * 0.45);
      if (k < 17) S.blob(s[0], s[1], 0.6 + k * 0.09, pop, hx("#ffd69a"), popEdge);
      else if (k < 20) for (const [i, j] of [[-3, 0], [3, 0], [0, -3], [-2, -2], [2, -2]]) S.pix(s[0] + i * (k - 16) / 2, s[1] + j * (k - 16) / 2, popEdge);
    });
    const g = S.scr(0, 10.5, 10);
    const wob = t % 8 < 4 ? 0 : 1;
    for (const [i, j] of [[-17, -3], [-18, -2], [-18, -1], [17, -4], [18, -3], [18, -2]]) S.pix(g[0] + i + (i < 0 ? -wob : wob), g[1] + j, spoke === 0 ? pop : steel[2]);
    S.tw(t, 10, [-3, 7, 50], hx("#9fd8ff"));
    S.tw(t, 34, [4, 9, 10], hx("#9fd8ff"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (!cache[f]) { render(f); cache[f] = buf.slice(); }
    out.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_hand_blender_iso;
},
function(){
const app_desk_heater_iso = (() => {
  // 小型足元ヒーター　12fps・48コマ（アイソメトリック立体）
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

  const OX = 47, OY = 59;
  const shell = ramp("#e9e6ee", 0.42), shade = ramp("#b9b4c8"), base = ramp("#8c88a4"), rim = ramp("#6d6884");
  const dark = ramp("#4a3448"), glowA = flat("#ff8a28"), glowB = flat("#ffb648"), glowC = flat("#ffe08a"), knob = glossy("#f08a4a");
  const air = hx("#ff7b2e"), airHi = hx("#ffd267");

  function build(t, S) {
    S.vpr(0, 4, rrect(-11, 11, -7, 7, 4), base);
    const beat = Math.sin(t / 24 * TAU);
    S.grp(() => {
      S.vpr(4, 34, rrect(-13, 13, -9, 9, 5), shell, (x, y, z, nz, inside, nx, ny) => {
        if (ny > 0.9) {
          const u = Math.abs(x) / 9.5, v = Math.abs(z - 19) / 11.5, d = u * u * u + v * v * v;
          if (d < 0.78) {
            if ((z + 40) % 4 < 1.5) return dark;
            const heat = Math.hypot(x / 9, (z - 19) / 11) + beat * 0.1;
            return heat < 0.45 ? glowC : heat < 0.8 ? glowB : glowA;
          }
          if (d < 1.25) return rim;
        }
        if (nx > 0.9 && Math.abs(y) < 4.5 && z > 11 && z < 27 && z % 4 < 1.4) return shade;
        if (z < 7) return shade;
        return shell;
      });
      S.vpr(34, 36, rrect(-12, 12, -8, 8, 4.5), shell);
      S.vpr(36, 37.5, rrect(-10, 10, -6, 6, 4), shell, (x, y, z, nz) =>
        nz > 0.5 && Math.abs(x + 2) < 5 && Math.abs(y + 1) < 1.6 ? rim : shell);
    });
    S.hard(() => S.cyl(6.5, 1, 37.5, 40, 2.6, 2.3, knob));
    // 前へ流れる暖気の波
    [[-2, 11, 0], [0, 19, 9], [2, 28, 4]].forEach(([x, z, d]) => {
      let prev = null;
      for (let y = 11; y <= 33; y++) {
        const p = [x + Math.sin(y * 0.55 - t * TAU / 16 + d) * 1.3, y, z + Math.sin(y * 0.55 - t * TAU / 16 + d) * 1.7];
        if (prev && (y - t * 0.75 + d + 96) % 12 < 8) {
          S.line(prev, p, air, 3);
          S.line([prev[0], prev[1], prev[2] + 1], [p[0], p[1], p[2] + 1], airHi, 3);
        }
        prev = p;
      }
    });
    S.stamp([9, 9, 32], ["rr", "rr"], { r: t % 48 < 40 ? hx("#ff5a3c") : hx("#ffb0a0") }, 6);
    S.tw(t, 6, [-10, 9, 31]);
    S.tw(t, 28, [8, -7, 36]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (!cache[f]) { render(f); cache[f] = buf.slice(); }
    out.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_desk_heater_iso;
},
function(){
const app_electric_fan_stand_iso = (() => {
  // リビング扇風機　12fps・48コマ（アイソメトリック立体）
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

  const OX = 42, OY = 65;
  const white = glossy("#e6e9f3", 0.42), gray = ramp("#a6aec4"), guard = ramp("#cfd8ea", 0.55), motor = ramp("#d5dae8", 0.45);
  const blade = glossy("#3f97e8", 0.45), bladeHi = ramp("#7cc4ff", 0.4), badge = glossy("#2f6fc4");
  const wire = hx("#8290b0"), wind = hx("#5fb8ff"), windHi = hx("#c6ecff");
  const CZ = 40, R = 17;

  function ring(S, y, r, thick) { // 中を抜いた円板でガードの輪を作る
    S.ypr(y - thick, y + thick, circle(0, CZ, r + thick, r + thick, 28), guard, (x, yy, z) =>
      Math.hypot(x, z - CZ) > r - thick ? guard : null);
  }

  function build(t, S) {
    S.cyl(0, 0, 0, 3.5, 13, 12.5, white);
    S.cyl(0, 0, 3.5, 5.5, 9, 6, white);
    S.cyl(0, 0, 5.5, 27, 2.3, 2.3, white);
    S.hard(() => S.cyl(0, 0, 17, 21, 3.4, 3.4, gray));
    for (const [x, c] of [[1, "#4aa3f0"], [5, "#f0b43c"], [9, "#e8606a"]]) S.stamp([x - 2, 8.5, 3.5], ["cc", "cc"], { c: hx(c) }, 6);
    const swing = Math.sin(t / 48 * TAU) * 0.2;
    S.tf(Rz(swing), [0, 0, 0], null, () => {
      S.box(-2.5, 2.5, -6, 0, 24, 33, white);
      S.ell(0, -6, CZ, 6.5, 6, 8, motor);
      ring(S, -3.5, R - 2, 0.6);
      const rot = t * TAU / 40;
      S.hard(() => S.ypr(-0.5, 0.5, circle(0, CZ, 15.5, 15.5, 28), blade, (x, y, z) => {
        const r = Math.hypot(x, z - CZ), a = Math.atan2(z - CZ, x) - rot - r * 0.075;
        const k = ((a / TAU * 5) % 1 + 1) % 1;
        if (r < 3 || k > 0.66 || r > 15 - (k < 0.12 ? 2.5 : 0)) return null;
        return k < 0.2 ? bladeHi : blade;
      }));
      S.hard(() => ring(S, 3.5, R, 1.15));
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * TAU + 0.3;
        S.line([Math.cos(a) * 5, 5, CZ + Math.sin(a) * 5], [Math.cos(a) * R, 3.5, CZ + Math.sin(a) * R], wire, 4);
      }
      S.hard(() => S.ypr(3, 6, circle(0, CZ, 4.6, 4.6, 18), white, (x, y, z, nz, inside, nx, ny) =>
        ny > 0.8 && Math.hypot(x, z - CZ) < 2.2 ? badge : white));
    });
    // 前へ流れる涼しい風の筋
    [[-10, 49, 0], [12, 41, 6], [-7, 27, 11]].forEach(([x, z, d]) => {
      const k = (t + d) % 16, y = 6 + k * 0.65;
      let prev = null;
      for (let i = 0; i <= 8; i++) {
        const p = [x + Math.sin(i * 0.7 + t * TAU / 16) * 0.7, y + i, z + Math.sin(i * 0.7 + t * TAU / 16) * 1.2];
        if (prev) {
          S.line(prev, p, wind, 30);
          if (i > 2 && i < 7) S.line([prev[0], prev[1], prev[2] + 1], [p[0], p[1], p[2] + 1], windHi, 30);
        }
        prev = p;
      }
    });
    S.tw(t, 12, [-9, 4, 51], hx("#8fd8ff"));
    S.tw(t, 36, [-8, 8, 3], hx("#8fd8ff"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (!cache[f]) { render(f); cache[f] = buf.slice(); }
    out.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_electric_fan_stand_iso;
},
function(){
const app_futon_dryer_iso = (() => {
  // 白い布団乾燥機　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 60;
  const white = glossy("#e8eaf2", 0.42), shade = ramp("#b4bbd0"), top = ramp("#9fd0d6", 0.4), foot = ramp("#6a6684");
  const hose = ramp("#c9cbdc", 0.45), rib = ramp("#9a9cb8", 0.45), nozzle = ramp("#8fc6cc", 0.45), mouth = ramp("#5a3448"), ember = flat("#ff9b35");
  const air = hx("#ff7b2e"), airHi = hx("#ffd267"), lamp = hx("#ffb02e");

  const path = [[-9, 0, 23], [-9, 0, 34], [-4, 0, 42], [4, -1, 43], [11, -2, 38], [13, -2, 30]];
  function along(u) {
    const i = Math.min(path.length - 2, Math.floor(u * (path.length - 1))), k = u * (path.length - 1) - i;
    const p0 = path[Math.max(0, i - 1)], p1 = path[i], p2 = path[i + 1], p3 = path[Math.min(path.length - 1, i + 2)];
    return [0, 1, 2].map(n => 0.5 * (2 * p1[n] + (p2[n] - p0[n]) * k + (2 * p0[n] - 5 * p1[n] + 4 * p2[n] - p3[n]) * k * k + (3 * p1[n] - p0[n] - 3 * p2[n] + p3[n]) * k * k * k));
  }

  function build(t, S) {
    for (const x of [-14, -1]) for (const y of [-6, 8]) S.box(x - 2, x + 2, y - 2, y + 2, 0, 3, foot);
    S.grp(() => {
      S.vpr(2.5, 20, rrect(-18, 3, -9, 11, 5), white, (x, y, z, nz, inside, nx) => {
        if (z > 8 && z < 10.5) return top;
        if (nx > 0.9 && Math.abs(y - 1) < 6 && z > 12 && z < 18 && z % 3 < 1.2) return shade;
        return z < 5 ? shade : white;
      });
      S.vpr(20, 23, rrect(-16, 1, -7, 9, 4.5), white);
    });
    // 蛇腹ホース（ゆるく揺れる）
    const sway = Math.sin(t / 24 * TAU) * 0.8;
    S.hard(() => S.grp(() => {
      for (let j = 0; j <= 46; j++) {
        const u = j / 46, p = along(u), ridge = j % 4 < 2;
        S.ball(p[0] + sway * u * u, p[1], p[2] + sway * u * 0.6, ridge ? 3.7 : 3.1, ridge ? hose : rib);
      }
    }));
    S.cyl(-9, 0, 23, 26, 4.8, 4.4, nozzle);
    S.move([sway, 0, sway * 0.6], () => {
      S.hard(() => S.xpr(11, 19, rrect(-9, 6, 22, 31, 3.5), nozzle, (x, y, z, nz, inside, nx) => {
        if (nx > 0.8) {
          if (Math.abs(z - 26.5) < 2.6 && y > -7 && y < 4) return (y + 40) % 3 < 1 ? ember : mouth;
          return white;
        }
        return nozzle;
      }));
      // 温かな風の線
      [[-6, 27, 0], [-1.5, 23.5, 7], [3, 27, 3]].forEach(([y, z, d]) => {
        let prev = null;
        for (let x = 20; x <= 32; x++) {
          const w = Math.sin(x * 0.6 - t * TAU / 16 + d);
          const p = [x, y + w * 1.1, z - (x - 20) * 0.35 + w * 1.4];
          if (prev && (x - t * 0.75 + d + 96) % 12 < 8) {
            S.line(prev, p, air, 3);
            S.line([prev[0], prev[1], prev[2] + 1], [p[0], p[1], p[2] + 1], airHi, 3);
          }
          prev = p;
        }
      });
    });
    S.hard(() => S.ypr(11, 13, circle(-11, 15, 3.6, 3.6, 18), white));
    S.line([-11, 13, 15.5], [-9, 13, 17], hx("#5a5478"), 5);
    S.stamp([-3, 11, 15.5], ["aa", "aa"], { a: t % 24 < 16 ? lamp : hx("#ffe39a") }, 6);
    S.tw(t, 10, [-14, 8, 23]);
    S.tw(t, 34, [2, -2, 46]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (!cache[f]) { render(f); cache[f] = buf.slice(); }
    out.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_futon_dryer_iso;
},
function(){
const app_mini_radio_clock_iso = (() => {
  // 卓上時計ラジオ　12fps・48コマ（アイソメトリック立体）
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

  const OX = 43, OY = 57;
  const cream = glossy("#efdcae", 0.45), wood = ramp("#b0703f"), feet = ramp("#6e452e"), chrome = glossy("#c9d3df");
  const ringC = ramp("#8a5a38"), mesh = ramp("#7c6150"), hole = ramp("#3b2a30");
  const lcd = flat("#1f56b8"), lcdHi = flat("#56b7ff"), lcdTop = flat("#a8e6ff"), lcdFrame = ramp("#6c7890");
  const note = hx("#ffd23c"), noteHi = hx("#fff6b8"), noteEdge = hx("#d9731c"), tick = hx("#e2553f");

  function build(t, S) {
    for (const x of [-13, 13]) for (const y of [-5, 5]) S.cyl(x, y, 0, 4, 2, 2.6, feet);
    S.grp(() => {
      S.vpr(3.5, 29, rrect(-18, 18, -9, 9, 4), cream, (x, y, z, nz, inside, nx, ny) => {
        if (ny > 0.9) {
          const beat = 0.35 * Math.max(0, Math.sin(t / 8 * TAU));
          const r = Math.hypot(x + 7.5, z - 16.5);
          if (r < 8 + beat) return (Math.floor(x + 40) + Math.floor(z)) % 3 === 0 || (Math.floor(x + 40) - Math.floor(z) + 90) % 3 === 0 ? mesh : hole;
          if (r < 10) return ringC;
          if (x > 3.5 && x < 15.5 && z > 16 && z < 25.5) {
            if (x < 4.6 || x > 14.4 || z < 17.1 || z > 24.4) return lcdFrame;
            const bar = Math.floor((x - 4.6) / 2), h = 2 + 2.4 * (1 + Math.sin(t * TAU / 12 + bar * 1.9));
            if ((x - 4.6) % 2 < 1.3 && z - 17.1 < h) return z - 17.1 > h - 1.2 ? lcdTop : lcdHi;
            return lcd;
          }
        }
        return z < 6.5 ? wood : cream;
      });
      S.vpr(29, 32, rrect(-16.5, 16.5, -7.5, 7.5, 3.5), wood, (x, y, z, nz) =>
        nz > 0.5 && Math.abs(x) < 13 && Math.abs(y) < 5 ? cream : wood);
    });
    for (const x of [6, 13]) {
      S.hard(() => S.ypr(9, 11.5, circle(x, 10.5, 2.5, 2.5, 16), wood));
      S.line([x, 11.5, 10.5], [x + (x > 9 ? 1 : -1), 11.5, 12], cream[4], 5);
    }
    // 上面の選局つまみと目盛り、アンテナ
    S.hard(() => S.box(-10, -3, -2, 2, 32, 34.5, chrome));
    for (let x = 1; x <= 10; x += 3) S.line([x, -2, 32], [x, 2, 32], wood[1], 3);
    S.line([2 + Math.round(4 + 4 * Math.sin(t / 48 * TAU)), -3, 32.3], [2 + Math.round(4 + 4 * Math.sin(t / 48 * TAU)), 3, 32.3], tick, 4);
    S.hard(() => S.chain([[11, -5, 31], [13, -9, 47]], 0.8, 0.8, chrome));
    S.hard(() => S.ball(13.3, -9.5, 48.5, 1.9, glossy("#e2553f")));
    // スピーカーから広がる音の光
    const c = S.scr(-7.5, 9, 16.5);
    for (let k = 0; k < 2; k++) {
      const p = ((t + k * 12) % 24) / 24, r = 11 + p * 5;
      for (let a = -30; a <= 30; a += 4) {
        const q = (163 + a) * Math.PI / 180;
        if (p > 0.75 && a % 8 === 0) continue;
        S.pix(c[0] + Math.cos(q) * r - 1, c[1] + Math.sin(q) * r + 4, noteEdge);
        S.pix(c[0] + Math.cos(q) * r, c[1] + Math.sin(q) * r + 4, note);
      }
    }
    [[0, -14, 3], [16, -11, -9], [32, -16, -3]].forEach(([d, dx, dy]) => {
      const k = (t + d) % 48;
      if (k < 24) S.blob(c[0] + dx - k * 0.15, c[1] + dy - k * 0.45, k < 5 || k > 18 ? 1 : 2, noteHi, note, noteEdge);
    });
    S.tw(t, 22, [15, 9, 27]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (!cache[f]) { render(f); cache[f] = buf.slice(); }
    out.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_mini_radio_clock_iso;
},
function(){
const app_water_flosser_iso = (() => {
  // 卓上ジェットウォッシャー　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 59;
  const white = glossy("#e9ecf5", 0.42), shade = ramp("#b8c0d6"), blue = glossy("#3a8fe0"), tube = ramp("#4b6fb0");
  const air = ramp("#d4eefb", 0.25), water = ramp("#57b8f0", 0.4), surface = ramp("#b6ecff", 0.2), shine = flat("#ffffff");
  const jet = hx("#35b6f5"), jetHi = hx("#e4fbff"), jetEdge = hx("#2170b8"), bubble = hx("#ffffff"), bubbleEdge = hx("#2f86c8");

  function build(t, S) {
    S.grp(() => {
      S.vpr(0, 3, rrect(-19, 1, -9, 11, 5), shade);
      S.vpr(3, 14, rrect(-18, 0, -8, 10, 5), white, (x, y, z, nz) => (nz < 0.5 && z > 11.5 ? blue : white));
    });
    S.hard(() => S.ypr(10, 12, circle(-9, 7.3, 3.2, 3.2, 18), blue));
    S.line([-9, 12, 7.6], [-9 + Math.round(Math.sin(t / 48 * TAU) * 1.6), 12, 10], white[4], 5);
    // 透明タンクと水面
    const slosh = t * TAU / 24;
    S.hard(() => S.vpr(14, 36, rrect(-16, -2, -6, 8, 4), air, (x, y, z, nz) => {
      const wl = 28 + Math.sin(x * 0.45 + slosh) * 0.9 + Math.sin(y * 0.5 - slosh) * 0.6;
      if ((Math.abs(x + 12.5) < 0.8 && y > 6) && z > 17 && z < 33) return shine;
      if (nz > 0.5) return air;
      if (z > wl + 0.8) return air;
      return z > wl - 0.6 ? surface : water;
    }));
    S.vpr(36, 39.5, rrect(-17, -1, -7, 9, 4.5), white);
    S.cyl(-9, 1, 39.5, 41, 4, 3.4, blue);
    for (let i = 0; i < 4; i++) {
      const k = (t + i * 6) % 24, s = S.scr(-13 + i * 3, 8, 16 + k * 0.45);
      S.blob(s[0], s[1], k % 12 < 6 ? 1 : 1.4, bubble, hx("#cdefff"), bubbleEdge);
    }
    // 手持ちノズルと受け台
    S.cyl(11, 4, 0, 3, 5.5, 5, shade);
    S.cyl(11, 4, 3, 24, 3.3, 3.8, white, (x, y, z) => (z > 9 && z < 17 && x + y > 16.6 ? blue : white));
    S.hard(() => S.cyl(11, 4, 24, 28, 3, 2, blue));
    S.hard(() => S.chain([[11, 4, 28], [11, 4, 39], [12, 4, 42], [16, 4, 43]], 1.15, 0.9, glossy("#aebdd0")));
    S.stamp([13, 6.5, 19], ["w", "w"], { w: hx("#ffffff") }, 6);
    S.hard(() => S.chain([[-1, 7, 7], [3, 12, 2], [9, 11, 1.5], [11, 7, 3]], 1.2, 1.2, tube));
    // まっすぐ伸びる水流と飛ぶしずく
    for (let x = 17; x <= 29; x++) {
      const s = S.scr(x, 4, 43), bright = (x - t + 96) % 6 < 3;
      S.pix(s[0], s[1] - 1, jetEdge);
      S.pix(s[0], s[1], bright ? jetHi : jet);
      S.pix(s[0], s[1] + 1, jet);
      S.pix(s[0], s[1] + 2, jetEdge);
    }
    const end = S.scr(29, 4, 43);
    [[3, -4, 0], [6, 1, 3], [2, 6, 6], [8, -2, 9]].forEach(([dx, dy, d]) => {
      const k = (t + d) % 12, q = k / 12;
      S.blob(end[0] + dx * q * 1.3, end[1] + dy * q * 1.3 + q * q * 5, k < 7 ? 1 : 0, jetHi, jet, jetEdge);
    });
    S.tw(t, 18, [17, 4, 43], hx("#7fd4ff"));
    S.tw(t, 40, [-14, 8, 38], hx("#7fd4ff"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (!cache[f]) { render(f); cache[f] = buf.slice(); }
    out.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return app_water_flosser_iso;
}
]);
