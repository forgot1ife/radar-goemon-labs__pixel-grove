window.pixelBatch("7731-iso",[
function(){
const street_salt_grit_bin_iso = (() => {
  // 凍結防止の砂が入った黄色い街角の融雪箱　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の各点から視線(1,1,1)で立体を調べ、面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 41.18, OY = 59.65, K = 0.786;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const memo = {};
  function hx(h) { return memo[h] || (memo[h] = pack(rgb(h))); }
  // 基準色から5段階の色を作る。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [46, 16, 58], L = [255, 249, 228];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#24172a"), WHITE = hx("#ffffff");

  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, x, y, z) { return [M[0] * x + M[1] * y + M[2] * z, M[3] * x + M[4] * y + M[5] * z, M[6] * x + M[7] * y + M[8] * z]; }

  let prims = [], over = [], M = ID, T = [0, 0, 0], nid = 0, gid = 0;
  function world(p) { const q = mv(M, p[0], p[1], p[2]); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  function scr(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1]) - 0.5), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]) - 0.5), w[0] + w[1] + w[2]]; }
  function add(o, x0, x1, y0, y1, z0, z1) {
    // 回転後の外接箱から、画面上で調べる範囲を決める
    const hx_ = (x1 - x0) / 2, hy_ = (y1 - y0) / 2, hz_ = (z1 - z0) / 2, mx = x0 + hx_, my = y0 + hy_, mz = z0 + hz_;
    const cx = M[0] * mx + M[1] * my + M[2] * mz + T[0], cy = M[3] * mx + M[4] * my + M[5] * mz + T[1], cz = M[6] * mx + M[7] * my + M[8] * mz + T[2];
    let ex, ey, ez, du, dv, df;
    if (o.k === 2 && hx_ === hy_ && hy_ === hz_) { du = hx_ * 1.415; dv = hx_ * 1.225; df = hx_ * 1.733; }
    else {
      ex = Math.abs(M[0]) * hx_ + Math.abs(M[1]) * hy_ + Math.abs(M[2]) * hz_;
      ey = Math.abs(M[3]) * hx_ + Math.abs(M[4]) * hy_ + Math.abs(M[5]) * hz_;
      ez = Math.abs(M[6]) * hx_ + Math.abs(M[7]) * hy_ + Math.abs(M[8]) * hz_;
      du = ex + ey; dv = du * 0.5 + ez; df = du + ez;
    }
    const sx = OX + K * (cx - cy), sy = OY + K * ((cx + cy) * 0.5 - cz);
    o.xa = Math.max(1, Math.floor(sx - K * du - 0.5)); o.xb = Math.min(size - 2, Math.ceil(sx + K * du - 0.5));
    o.ya = Math.max(1, Math.floor(sy - K * dv - 0.5)); o.yb = Math.min(size - 2, Math.ceil(sy + K * dv - 0.5));
    o.far = cx + cy + cz + df; o.M = M; o.T = T; o.id = gid || ++nid;
    prims.push(o);
  }

  const S = {
    // 点pivotを中心に回転Rをかけ、moveだけ動かした座標系で fn を描く
    at(R, pivot, move, fn) {
      const om = M, ot = T, p = pivot, v = move || [0, 0, 0], r = mv(R, p[0], p[1], p[2]);
      const t = [p[0] - r[0] + v[0], p[1] - r[1] + v[1], p[2] - r[2] + v[2]];
      T = world(t); M = mm(om, R); fn(); M = om; T = ot;
    },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    poly(planes, b, mat, pat) { add({ k: 0, pl: planes, mat, pat }, b[0], b[1], b[2], b[3], b[4], b[5]); },
    box(x, y, z, a, b, c, mat, pat) {
      S.poly([1, 0, 0, x + a, -1, 0, 0, a - x, 0, 1, 0, y + b, 0, -1, 0, b - y, 0, 0, 1, z + c, 0, 0, -1, c - z], [x - a, x + a, y - b, y + b, z - c, z + c], mat, pat);
    },
    // 凸多角形の押し出し。axis "z"はxy、"y"はxz、"x"はyz の点列
    prism(axis, u0, u1, pts, mat, pat) {
      const i = axis === "x" ? 1 : 0, j = axis === "z" ? 1 : 2, k = 3 - i - j, pl = [];
      let area = 0, a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
      for (let n = 0; n < pts.length; n++) { const p = pts[n], q = pts[(n + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
      for (let n = 0; n < pts.length; n++) {
        const p = pts[n], q = pts[(n + 1) % pts.length];
        const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, s = area > 0 ? 1 : -1;
        const nu = s * (q[1] - p[1]) / l, nv = -s * (q[0] - p[0]) / l, e = [0, 0, 0, nu * p[0] + nv * p[1]];
        e[i] = nu; e[j] = nv; pl.push(e[0], e[1], e[2], e[3]);
        a0 = Math.min(a0, p[0]); a1 = Math.max(a1, p[0]); b0 = Math.min(b0, p[1]); b1 = Math.max(b1, p[1]);
      }
      const hi = [0, 0, 0, u1], lo = [0, 0, 0, -u0];
      hi[k] = 1; lo[k] = -1;
      pl.push(hi[0], hi[1], hi[2], hi[3], lo[0], lo[1], lo[2], lo[3]);
      const bd = [0, 0, 0, 0, 0, 0];
      bd[i * 2] = a0; bd[i * 2 + 1] = a1; bd[j * 2] = b0; bd[j * 2 + 1] = b1; bd[k * 2] = u0; bd[k * 2 + 1] = u1;
      S.poly(pl, bd, mat, pat);
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat, inner) {
      const r = Math.max(r0, r1);
      add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], inner, mat, pat }, x - r, x + r, y - r, y + r, z0, z1);
    },
    // 2点を結ぶ円柱・円すい。patのzは始点からの距離
    rod(p, q, r0, r1, mat, pat) {
      const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], L = Math.hypot(dx, dy, dz);
      const R = mm(Rz(Math.atan2(dy, dx)), Ry(Math.acos(dz / L)));
      S.at(R, [0, 0, 0], p, () => S.cyl(0, 0, 0, L, r0, r1, mat, pat));
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add({ k: 2, c: [x, y, z], e: [rx, ry, rz], mat, pat }, x - rx, x + rx, y - ry, y + ry, z - rz, z + rz); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 点列に沿って球を並べる（ひも・管・毛束）
    chain(pts, r0, r1, mat, step) {
      let tot = 0; const seg = [];
      for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.7))));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat);
        }
      });
    },
    line(p, q, c, bias) { over.push([0, scr(p), scr(q), c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, bias); },
    // w×wの点。edge を指定すると周りに縁取り
    dot(p, c, w, edge, bias) { over.push([1, scr(p), c, w || 1, edge, bias === undefined ? 2 : bias]); },
    stamp(p, rows, pal, edge, bias) { over.push([2, scr(p), rows, pal, edge, bias === undefined ? 4 : bias]); },
    spark(p, r, c) { if (r >= 0) over.push([3, scr(p), r, c || hx("#ffe680")]); },
    // at コマ目から8コマだけ瞬く十字の光
    tw(t, at, p, c) { const u = (t - at + N) % N; if (u < 8) S.spark(p, [0, 1, 2, 3, 3, 2, 1, 0][u], c); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const m = p.M;
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    if (m !== ID) { // 回転した部品は視線を部品側の座標へ戻す
      const ax = X0 - p.T[0], ay = Y0 - p.T[1], az = -p.T[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = (m[2] + m[5] + m[8]) || 1e-9;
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(sa, za), hi = Math.min(sb, zb);
      if (hi < lo) return false;
      if (p.inner) {
        if (sa < za) return false;
        s = sa;
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = -x / l; hny = -y / l; hnz = 0;
      } else if (zb < sb) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) out[y * size + x] = c; }
  function seen(x, y, d) { const i = y * size + x; return !col[i] || dep[i] <= d; }
  function render(t) {
    prims = []; over = []; M = ID; T = [0, 0, 0]; nid = 0; gid = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); out.fill(0);
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const m = p.M;
      for (let y = p.ya; y <= p.yb; y++) {
        for (let x = p.xa; x <= p.xb; x++) {
          const i = y * size + x;
          if (dep[i] >= p.far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * hs;
          if (d <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (m !== ID) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
          const l = (nx * LX + ny * LY + nz * LZ) / LL;
          dep[i] = d; oid[i] = p.id;
          col[i] = r[l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    // 部品どうしの段差に濃い線、外周に輪郭線
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 3.5) { c = lin[j]; break; }
          }
          out[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) out[i] = OUT;
      }
    }
    for (const o of over) {
      const s = o[1];
      if (o[0] === 0) {
        const e = o[2], n = Math.max(Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(s[0] + (e[0] - s[0]) * k / n), y = Math.round(s[1] + (e[1] - s[1]) * k / n);
          if (seen(x, y, s[2] + (e[2] - s[2]) * k / n + o[4])) put(x, y, o[3]);
        }
      } else if (o[0] === 1) {
        const w = o[3], x0 = s[0] - (w >> 1), y0 = s[1] - (w >> 1), d = s[2] + o[5];
        if (o[4]) for (let j = 0; j < w; j++) for (let q = -1; q <= w; q += w + 1) {
          if (seen(x0 + q, y0 + j, d)) put(x0 + q, y0 + j, o[4]);
          if (seen(x0 + j, y0 + q, d)) put(x0 + j, y0 + q, o[4]);
        }
        for (let j = 0; j < w; j++) for (let q = 0; q < w; q++) if (seen(x0 + q, y0 + j, d)) put(x0 + q, y0 + j, o[2]);
      } else if (o[0] === 2) {
        const rows = o[2], w = rows[0].length, h = rows.length, x0 = s[0] - (w >> 1), y0 = s[1] - (h >> 1), d = s[2] + o[5];
        const on = (q, j) => j >= 0 && j < h && q >= 0 && q < w && rows[j][q] !== ".";
        for (let j = -1; j <= h; j++) for (let q = -1; q <= w; q++) {
          const x = x0 + q, y = y0 + j;
          if (on(q, j)) { if (seen(x, y, d)) put(x, y, o[3][rows[j][q]]); }
          else if (o[4] && (on(q - 1, j) || on(q + 1, j) || on(q, j - 1) || on(q, j + 1)) && seen(x, y, d)) put(x, y, o[4]);
        }
      } else {
        const r = o[2];
        put(s[0], s[1], WHITE);
        for (let k = 1; k <= r; k++) {
          const c = k === r ? o[3] : WHITE;
          put(s[0] - k, s[1], c); put(s[0] + k, s[1], c); put(s[0], s[1] - k, c); put(s[0], s[1] + k, c);
        }
      }
    }
  }

  const build = (function () {
    const yellow = ramp("#f6bf1e"), lid = ramp("#ffd12e", 0.45), dark = ramp("#8a6410"), snow = ramp("#eef4ff", 0.22), black = ramp("#35304a", 0.6), white = ramp("#fbfbf5", 0.2), salt = ramp("#d9b98a");
    return function (t, S) {
      S.ell(0, 1, 0.5, 25, 19, 2.2, snow);
      S.grp(() => {
        S.prism("x", -18, 18, [[-11, 2], [11, 2], [13, 19], [-13, 19]], yellow, (x, y, z, nx, ny) => {
          if (ny > 0.5 && Math.abs(x) < 9 && z > 5 && z < 16) return Math.abs(x) > 7.8 || z < 6.2 || z > 14.8 ? black : white;
          if (ny > 0.5 && Math.abs(Math.abs(x) - 13.5) < 0.8) return dark;
          if (nx > 0.5 && Math.abs(y) < 5 && Math.abs(z - 11) < 1.5) return dark;
          return yellow;
        });
      });
      const py = z => 11 + (z - 2) * 2 / 17 + 0.6;
      for (const [dx, dz] of [[5, 0], [-5, 0], [0, 4], [0, -4], [3.5, 2.8], [-3.5, -2.8], [3.5, -2.8], [-3.5, 2.8]]) S.line([0, py(10.5), 10.5], [dx, py(10.5 + dz), 10.5 + dz], hx("#2f62c4"), 3);
      S.prism("x", -20, 20, [[-15, 19], [15, 19], [15, 22], [-15, 33]], lid, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.abs(Math.abs(x) - 9) < 0.7 ? yellow : lid));
      S.box(0, 15.4, 20.4, 3, 0.9, 2.2, black);
      const zl = y => 22 + (15 - y) * 11 / 30;
      S.grp(() => {
        for (const [x, y, rx, ry] of [[-10, -9, 10, 6], [2, -10, 11, 5.5], [13, -8, 7, 6], [-13, -1, 6, 5], [10, -2, 5, 4]]) {
          S.at(Rx(-Math.atan(11 / 30)), [x, y, zl(y)], null, () => S.ell(x, y, zl(y), rx, ry, 2.8, snow));
        }
      });
      S.ell(20, 8, 2.5, 6, 5, 3.6, snow);
      for (let i = 0; i < 9; i++) S.dot([-21 + (i % 3) * 3, 15 + (i * 5) % 7, 2.6], salt[2 + i % 2], 1);
      for (let i = 0; i < 9; i++) {
        const u = ((t + i * 17) % 48) / 48, x = -20 + (i * 13) % 41, y = -10 + (i * 7) % 19;
        S.dot([x + Math.sin(u * TAU + i) * 2, y, 52 - u * 30], hx("#ffffff"), 1, hx("#7f93c4"));
      }
      S.tw(t, 6, [-14, 13, 17]);
      S.tw(t, 28, [8, -8, 34]);
    };
  })();

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = out.slice(); }
    out.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_salt_grit_bin_iso;
},
function(){
const conveyor_sand_dune_iso = (() => {
  // 砂粒が一方向に流れ続ける動く砂漠の床　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の各点から視線(1,1,1)で立体を調べ、面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 39.61, OY = 48.1, K = 0.771;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const memo = {};
  function hx(h) { return memo[h] || (memo[h] = pack(rgb(h))); }
  // 基準色から5段階の色を作る。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [46, 16, 58], L = [255, 249, 228];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#24172a"), WHITE = hx("#ffffff");

  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, x, y, z) { return [M[0] * x + M[1] * y + M[2] * z, M[3] * x + M[4] * y + M[5] * z, M[6] * x + M[7] * y + M[8] * z]; }

  let prims = [], over = [], M = ID, T = [0, 0, 0], nid = 0, gid = 0;
  function world(p) { const q = mv(M, p[0], p[1], p[2]); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  function scr(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1]) - 0.5), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]) - 0.5), w[0] + w[1] + w[2]]; }
  function add(o, x0, x1, y0, y1, z0, z1) {
    // 回転後の外接箱から、画面上で調べる範囲を決める
    const hx_ = (x1 - x0) / 2, hy_ = (y1 - y0) / 2, hz_ = (z1 - z0) / 2, mx = x0 + hx_, my = y0 + hy_, mz = z0 + hz_;
    const cx = M[0] * mx + M[1] * my + M[2] * mz + T[0], cy = M[3] * mx + M[4] * my + M[5] * mz + T[1], cz = M[6] * mx + M[7] * my + M[8] * mz + T[2];
    let ex, ey, ez, du, dv, df;
    if (o.k === 2 && hx_ === hy_ && hy_ === hz_) { du = hx_ * 1.415; dv = hx_ * 1.225; df = hx_ * 1.733; }
    else {
      ex = Math.abs(M[0]) * hx_ + Math.abs(M[1]) * hy_ + Math.abs(M[2]) * hz_;
      ey = Math.abs(M[3]) * hx_ + Math.abs(M[4]) * hy_ + Math.abs(M[5]) * hz_;
      ez = Math.abs(M[6]) * hx_ + Math.abs(M[7]) * hy_ + Math.abs(M[8]) * hz_;
      du = ex + ey; dv = du * 0.5 + ez; df = du + ez;
    }
    const sx = OX + K * (cx - cy), sy = OY + K * ((cx + cy) * 0.5 - cz);
    o.xa = Math.max(1, Math.floor(sx - K * du - 0.5)); o.xb = Math.min(size - 2, Math.ceil(sx + K * du - 0.5));
    o.ya = Math.max(1, Math.floor(sy - K * dv - 0.5)); o.yb = Math.min(size - 2, Math.ceil(sy + K * dv - 0.5));
    o.far = cx + cy + cz + df; o.M = M; o.T = T; o.id = gid || ++nid;
    prims.push(o);
  }

  const S = {
    // 点pivotを中心に回転Rをかけ、moveだけ動かした座標系で fn を描く
    at(R, pivot, move, fn) {
      const om = M, ot = T, p = pivot, v = move || [0, 0, 0], r = mv(R, p[0], p[1], p[2]);
      const t = [p[0] - r[0] + v[0], p[1] - r[1] + v[1], p[2] - r[2] + v[2]];
      T = world(t); M = mm(om, R); fn(); M = om; T = ot;
    },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    poly(planes, b, mat, pat) { add({ k: 0, pl: planes, mat, pat }, b[0], b[1], b[2], b[3], b[4], b[5]); },
    box(x, y, z, a, b, c, mat, pat) {
      S.poly([1, 0, 0, x + a, -1, 0, 0, a - x, 0, 1, 0, y + b, 0, -1, 0, b - y, 0, 0, 1, z + c, 0, 0, -1, c - z], [x - a, x + a, y - b, y + b, z - c, z + c], mat, pat);
    },
    // 凸多角形の押し出し。axis "z"はxy、"y"はxz、"x"はyz の点列
    prism(axis, u0, u1, pts, mat, pat) {
      const i = axis === "x" ? 1 : 0, j = axis === "z" ? 1 : 2, k = 3 - i - j, pl = [];
      let area = 0, a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
      for (let n = 0; n < pts.length; n++) { const p = pts[n], q = pts[(n + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
      for (let n = 0; n < pts.length; n++) {
        const p = pts[n], q = pts[(n + 1) % pts.length];
        const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, s = area > 0 ? 1 : -1;
        const nu = s * (q[1] - p[1]) / l, nv = -s * (q[0] - p[0]) / l, e = [0, 0, 0, nu * p[0] + nv * p[1]];
        e[i] = nu; e[j] = nv; pl.push(e[0], e[1], e[2], e[3]);
        a0 = Math.min(a0, p[0]); a1 = Math.max(a1, p[0]); b0 = Math.min(b0, p[1]); b1 = Math.max(b1, p[1]);
      }
      const hi = [0, 0, 0, u1], lo = [0, 0, 0, -u0];
      hi[k] = 1; lo[k] = -1;
      pl.push(hi[0], hi[1], hi[2], hi[3], lo[0], lo[1], lo[2], lo[3]);
      const bd = [0, 0, 0, 0, 0, 0];
      bd[i * 2] = a0; bd[i * 2 + 1] = a1; bd[j * 2] = b0; bd[j * 2 + 1] = b1; bd[k * 2] = u0; bd[k * 2 + 1] = u1;
      S.poly(pl, bd, mat, pat);
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat, inner) {
      const r = Math.max(r0, r1);
      add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], inner, mat, pat }, x - r, x + r, y - r, y + r, z0, z1);
    },
    // 2点を結ぶ円柱・円すい。patのzは始点からの距離
    rod(p, q, r0, r1, mat, pat) {
      const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], L = Math.hypot(dx, dy, dz);
      const R = mm(Rz(Math.atan2(dy, dx)), Ry(Math.acos(dz / L)));
      S.at(R, [0, 0, 0], p, () => S.cyl(0, 0, 0, L, r0, r1, mat, pat));
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add({ k: 2, c: [x, y, z], e: [rx, ry, rz], mat, pat }, x - rx, x + rx, y - ry, y + ry, z - rz, z + rz); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 点列に沿って球を並べる（ひも・管・毛束）
    chain(pts, r0, r1, mat, step) {
      let tot = 0; const seg = [];
      for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.7))));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat);
        }
      });
    },
    line(p, q, c, bias) { over.push([0, scr(p), scr(q), c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, bias); },
    // w×wの点。edge を指定すると周りに縁取り
    dot(p, c, w, edge, bias) { over.push([1, scr(p), c, w || 1, edge, bias === undefined ? 2 : bias]); },
    stamp(p, rows, pal, edge, bias) { over.push([2, scr(p), rows, pal, edge, bias === undefined ? 4 : bias]); },
    spark(p, r, c) { if (r >= 0) over.push([3, scr(p), r, c || hx("#ffe680")]); },
    // at コマ目から8コマだけ瞬く十字の光
    tw(t, at, p, c) { const u = (t - at + N) % N; if (u < 8) S.spark(p, [0, 1, 2, 3, 3, 2, 1, 0][u], c); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const m = p.M;
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    if (m !== ID) { // 回転した部品は視線を部品側の座標へ戻す
      const ax = X0 - p.T[0], ay = Y0 - p.T[1], az = -p.T[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = (m[2] + m[5] + m[8]) || 1e-9;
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(sa, za), hi = Math.min(sb, zb);
      if (hi < lo) return false;
      if (p.inner) {
        if (sa < za) return false;
        s = sa;
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = -x / l; hny = -y / l; hnz = 0;
      } else if (zb < sb) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) out[y * size + x] = c; }
  function seen(x, y, d) { const i = y * size + x; return !col[i] || dep[i] <= d; }
  function render(t) {
    prims = []; over = []; M = ID; T = [0, 0, 0]; nid = 0; gid = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); out.fill(0);
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const m = p.M;
      for (let y = p.ya; y <= p.yb; y++) {
        for (let x = p.xa; x <= p.xb; x++) {
          const i = y * size + x;
          if (dep[i] >= p.far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * hs;
          if (d <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (m !== ID) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
          const l = (nx * LX + ny * LY + nz * LZ) / LL;
          dep[i] = d; oid[i] = p.id;
          col[i] = r[l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    // 部品どうしの段差に濃い線、外周に輪郭線
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 3.5) { c = lin[j]; break; }
          }
          out[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) out[i] = OUT;
      }
    }
    for (const o of over) {
      const s = o[1];
      if (o[0] === 0) {
        const e = o[2], n = Math.max(Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(s[0] + (e[0] - s[0]) * k / n), y = Math.round(s[1] + (e[1] - s[1]) * k / n);
          if (seen(x, y, s[2] + (e[2] - s[2]) * k / n + o[4])) put(x, y, o[3]);
        }
      } else if (o[0] === 1) {
        const w = o[3], x0 = s[0] - (w >> 1), y0 = s[1] - (w >> 1), d = s[2] + o[5];
        if (o[4]) for (let j = 0; j < w; j++) for (let q = -1; q <= w; q += w + 1) {
          if (seen(x0 + q, y0 + j, d)) put(x0 + q, y0 + j, o[4]);
          if (seen(x0 + j, y0 + q, d)) put(x0 + j, y0 + q, o[4]);
        }
        for (let j = 0; j < w; j++) for (let q = 0; q < w; q++) if (seen(x0 + q, y0 + j, d)) put(x0 + q, y0 + j, o[2]);
      } else if (o[0] === 2) {
        const rows = o[2], w = rows[0].length, h = rows.length, x0 = s[0] - (w >> 1), y0 = s[1] - (h >> 1), d = s[2] + o[5];
        const on = (q, j) => j >= 0 && j < h && q >= 0 && q < w && rows[j][q] !== ".";
        for (let j = -1; j <= h; j++) for (let q = -1; q <= w; q++) {
          const x = x0 + q, y = y0 + j;
          if (on(q, j)) { if (seen(x, y, d)) put(x, y, o[3][rows[j][q]]); }
          else if (o[4] && (on(q - 1, j) || on(q + 1, j) || on(q, j - 1) || on(q, j + 1)) && seen(x, y, d)) put(x, y, o[4]);
        }
      } else {
        const r = o[2];
        put(s[0], s[1], WHITE);
        for (let k = 1; k <= r; k++) {
          const c = k === r ? o[3] : WHITE;
          put(s[0] - k, s[1], c); put(s[0] + k, s[1], c); put(s[0], s[1] - k, c); put(s[0], s[1] + k, c);
        }
      }
    }
  }

  const build = (function () {
    const sand = ramp("#eeb43e", 0.45), ripple = ramp("#ffe6a0", 0.3), shade = ramp("#c9852a"), rock = ramp("#a8662c", 0.55), rock2 = ramp("#7e4522", 0.55), stone = ramp("#d39a55"), green = ramp("#4fa544");
    return function (t, S) {
      const flow = t / 48 * 52;
      S.box(0, 0, 6.5, 28, 13, 6.5, rock, (x, y, z, nx, ny, nz) => {
        if (nz > 0.5) {
          const w = ((x - flow * 0.5 + Math.sin(y * 0.45) * 3 + 520) % 13);
          return w < 2 ? ripple : w > 10.6 ? shade : sand;
        }
        const u = ny > 0.5 ? x : y, lip = 10 + Math.sin(u * 0.5) * 1.1;
        if (z > lip) return sand;
        if (z > lip - 1.2) return shade;
        const cx = ((u + 100) % 9) - 4.5, cz = z - 4.5 - (Math.floor((u + 100) / 9) % 2) * 1.6;
        if (cx * cx / 7 + cz * cz / 3 < 1) return stone;
        return Math.sin(z * 1.5 + u * 0.18) > 0.45 ? rock2 : rock;
      });
      for (let i = 0; i < 4; i++) {
        const x = ((i * 13 + flow) % 52) - 26, k = Math.min(1, (26 - Math.abs(x)) / 8);
        if (k > 0.15) S.ell(x, [-6, 4, -1, 8][i], 12.6, 9 * Math.min(1, k + 0.3), 4.4, 4.2 * k, sand, (lx, ly, lz) => (lz > 12.6 + 3.1 * k ? ripple : sand));
      }
      for (let i = 0; i < 18; i++) {
        const x = ((i * 23 + flow * 2) % 52) - 26, y = -11 + (i * 7) % 23;
        S.line([x, y, 17 + (i % 3)], [x + 2 + (i % 2), y, 17 + (i % 3)], hx(i % 3 ? "#fff1b8" : "#d8922e"), 6);
      }
      for (let i = 0; i < 7; i++) {
        const u = ((t + i * 7) % 24) / 24;
        S.dot([28.5 + u * 4, -9 + (i * 5) % 19, 12 - u * u * 12], hx("#f2bb48"), i % 2 ? 2 : 1, hx("#8a5520"));
      }
      S.rod([-22, -8, 13], [-22, -8, 24], 2.2, 1.8, green);
      S.ball([-22, -8, 24], 1.8, green);
      S.chain([[-22, -8, 17], [-18, -8, 18], [-18, -8, 22]], 1.4, 1.4, green);
      S.tw(t, 12, [6, 2, 17]);
      S.tw(t, 34, [-12, 9, 16]);
    };
  })();

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = out.slice(); }
    out.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return conveyor_sand_dune_iso;
},
function(){
const bg_snowy_tram_boulevard_iso = (() => {
  // 粉雪が舞う夕暮れの路面電車並木通り　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の各点から視線(1,1,1)で立体を調べ、面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 49.72, K = 0.627;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const memo = {};
  function hx(h) { return memo[h] || (memo[h] = pack(rgb(h))); }
  // 基準色から5段階の色を作る。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [46, 16, 58], L = [255, 249, 228];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#24172a"), WHITE = hx("#ffffff");

  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, x, y, z) { return [M[0] * x + M[1] * y + M[2] * z, M[3] * x + M[4] * y + M[5] * z, M[6] * x + M[7] * y + M[8] * z]; }

  let prims = [], over = [], M = ID, T = [0, 0, 0], nid = 0, gid = 0;
  function world(p) { const q = mv(M, p[0], p[1], p[2]); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  function scr(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1]) - 0.5), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]) - 0.5), w[0] + w[1] + w[2]]; }
  function add(o, x0, x1, y0, y1, z0, z1) {
    // 回転後の外接箱から、画面上で調べる範囲を決める
    const hx_ = (x1 - x0) / 2, hy_ = (y1 - y0) / 2, hz_ = (z1 - z0) / 2, mx = x0 + hx_, my = y0 + hy_, mz = z0 + hz_;
    const cx = M[0] * mx + M[1] * my + M[2] * mz + T[0], cy = M[3] * mx + M[4] * my + M[5] * mz + T[1], cz = M[6] * mx + M[7] * my + M[8] * mz + T[2];
    let ex, ey, ez, du, dv, df;
    if (o.k === 2 && hx_ === hy_ && hy_ === hz_) { du = hx_ * 1.415; dv = hx_ * 1.225; df = hx_ * 1.733; }
    else {
      ex = Math.abs(M[0]) * hx_ + Math.abs(M[1]) * hy_ + Math.abs(M[2]) * hz_;
      ey = Math.abs(M[3]) * hx_ + Math.abs(M[4]) * hy_ + Math.abs(M[5]) * hz_;
      ez = Math.abs(M[6]) * hx_ + Math.abs(M[7]) * hy_ + Math.abs(M[8]) * hz_;
      du = ex + ey; dv = du * 0.5 + ez; df = du + ez;
    }
    const sx = OX + K * (cx - cy), sy = OY + K * ((cx + cy) * 0.5 - cz);
    o.xa = Math.max(1, Math.floor(sx - K * du - 0.5)); o.xb = Math.min(size - 2, Math.ceil(sx + K * du - 0.5));
    o.ya = Math.max(1, Math.floor(sy - K * dv - 0.5)); o.yb = Math.min(size - 2, Math.ceil(sy + K * dv - 0.5));
    o.far = cx + cy + cz + df; o.M = M; o.T = T; o.id = gid || ++nid;
    prims.push(o);
  }

  const S = {
    // 点pivotを中心に回転Rをかけ、moveだけ動かした座標系で fn を描く
    at(R, pivot, move, fn) {
      const om = M, ot = T, p = pivot, v = move || [0, 0, 0], r = mv(R, p[0], p[1], p[2]);
      const t = [p[0] - r[0] + v[0], p[1] - r[1] + v[1], p[2] - r[2] + v[2]];
      T = world(t); M = mm(om, R); fn(); M = om; T = ot;
    },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    poly(planes, b, mat, pat) { add({ k: 0, pl: planes, mat, pat }, b[0], b[1], b[2], b[3], b[4], b[5]); },
    box(x, y, z, a, b, c, mat, pat) {
      S.poly([1, 0, 0, x + a, -1, 0, 0, a - x, 0, 1, 0, y + b, 0, -1, 0, b - y, 0, 0, 1, z + c, 0, 0, -1, c - z], [x - a, x + a, y - b, y + b, z - c, z + c], mat, pat);
    },
    // 凸多角形の押し出し。axis "z"はxy、"y"はxz、"x"はyz の点列
    prism(axis, u0, u1, pts, mat, pat) {
      const i = axis === "x" ? 1 : 0, j = axis === "z" ? 1 : 2, k = 3 - i - j, pl = [];
      let area = 0, a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
      for (let n = 0; n < pts.length; n++) { const p = pts[n], q = pts[(n + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
      for (let n = 0; n < pts.length; n++) {
        const p = pts[n], q = pts[(n + 1) % pts.length];
        const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, s = area > 0 ? 1 : -1;
        const nu = s * (q[1] - p[1]) / l, nv = -s * (q[0] - p[0]) / l, e = [0, 0, 0, nu * p[0] + nv * p[1]];
        e[i] = nu; e[j] = nv; pl.push(e[0], e[1], e[2], e[3]);
        a0 = Math.min(a0, p[0]); a1 = Math.max(a1, p[0]); b0 = Math.min(b0, p[1]); b1 = Math.max(b1, p[1]);
      }
      const hi = [0, 0, 0, u1], lo = [0, 0, 0, -u0];
      hi[k] = 1; lo[k] = -1;
      pl.push(hi[0], hi[1], hi[2], hi[3], lo[0], lo[1], lo[2], lo[3]);
      const bd = [0, 0, 0, 0, 0, 0];
      bd[i * 2] = a0; bd[i * 2 + 1] = a1; bd[j * 2] = b0; bd[j * 2 + 1] = b1; bd[k * 2] = u0; bd[k * 2 + 1] = u1;
      S.poly(pl, bd, mat, pat);
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat, inner) {
      const r = Math.max(r0, r1);
      add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], inner, mat, pat }, x - r, x + r, y - r, y + r, z0, z1);
    },
    // 2点を結ぶ円柱・円すい。patのzは始点からの距離
    rod(p, q, r0, r1, mat, pat) {
      const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], L = Math.hypot(dx, dy, dz);
      const R = mm(Rz(Math.atan2(dy, dx)), Ry(Math.acos(dz / L)));
      S.at(R, [0, 0, 0], p, () => S.cyl(0, 0, 0, L, r0, r1, mat, pat));
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add({ k: 2, c: [x, y, z], e: [rx, ry, rz], mat, pat }, x - rx, x + rx, y - ry, y + ry, z - rz, z + rz); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 点列に沿って球を並べる（ひも・管・毛束）
    chain(pts, r0, r1, mat, step) {
      let tot = 0; const seg = [];
      for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.7))));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat);
        }
      });
    },
    line(p, q, c, bias) { over.push([0, scr(p), scr(q), c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, bias); },
    // w×wの点。edge を指定すると周りに縁取り
    dot(p, c, w, edge, bias) { over.push([1, scr(p), c, w || 1, edge, bias === undefined ? 2 : bias]); },
    stamp(p, rows, pal, edge, bias) { over.push([2, scr(p), rows, pal, edge, bias === undefined ? 4 : bias]); },
    spark(p, r, c) { if (r >= 0) over.push([3, scr(p), r, c || hx("#ffe680")]); },
    // at コマ目から8コマだけ瞬く十字の光
    tw(t, at, p, c) { const u = (t - at + N) % N; if (u < 8) S.spark(p, [0, 1, 2, 3, 3, 2, 1, 0][u], c); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const m = p.M;
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    if (m !== ID) { // 回転した部品は視線を部品側の座標へ戻す
      const ax = X0 - p.T[0], ay = Y0 - p.T[1], az = -p.T[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = (m[2] + m[5] + m[8]) || 1e-9;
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(sa, za), hi = Math.min(sb, zb);
      if (hi < lo) return false;
      if (p.inner) {
        if (sa < za) return false;
        s = sa;
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = -x / l; hny = -y / l; hnz = 0;
      } else if (zb < sb) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) out[y * size + x] = c; }
  function seen(x, y, d) { const i = y * size + x; return !col[i] || dep[i] <= d; }
  function render(t) {
    prims = []; over = []; M = ID; T = [0, 0, 0]; nid = 0; gid = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); out.fill(0);
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const m = p.M;
      for (let y = p.ya; y <= p.yb; y++) {
        for (let x = p.xa; x <= p.xb; x++) {
          const i = y * size + x;
          if (dep[i] >= p.far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * hs;
          if (d <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (m !== ID) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
          const l = (nx * LX + ny * LY + nz * LZ) / LL;
          dep[i] = d; oid[i] = p.id;
          col[i] = r[l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    // 部品どうしの段差に濃い線、外周に輪郭線
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 3.5) { c = lin[j]; break; }
          }
          out[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) out[i] = OUT;
      }
    }
    for (const o of over) {
      const s = o[1];
      if (o[0] === 0) {
        const e = o[2], n = Math.max(Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(s[0] + (e[0] - s[0]) * k / n), y = Math.round(s[1] + (e[1] - s[1]) * k / n);
          if (seen(x, y, s[2] + (e[2] - s[2]) * k / n + o[4])) put(x, y, o[3]);
        }
      } else if (o[0] === 1) {
        const w = o[3], x0 = s[0] - (w >> 1), y0 = s[1] - (w >> 1), d = s[2] + o[5];
        if (o[4]) for (let j = 0; j < w; j++) for (let q = -1; q <= w; q += w + 1) {
          if (seen(x0 + q, y0 + j, d)) put(x0 + q, y0 + j, o[4]);
          if (seen(x0 + j, y0 + q, d)) put(x0 + j, y0 + q, o[4]);
        }
        for (let j = 0; j < w; j++) for (let q = 0; q < w; q++) if (seen(x0 + q, y0 + j, d)) put(x0 + q, y0 + j, o[2]);
      } else if (o[0] === 2) {
        const rows = o[2], w = rows[0].length, h = rows.length, x0 = s[0] - (w >> 1), y0 = s[1] - (h >> 1), d = s[2] + o[5];
        const on = (q, j) => j >= 0 && j < h && q >= 0 && q < w && rows[j][q] !== ".";
        for (let j = -1; j <= h; j++) for (let q = -1; q <= w; q++) {
          const x = x0 + q, y = y0 + j;
          if (on(q, j)) { if (seen(x, y, d)) put(x, y, o[3][rows[j][q]]); }
          else if (o[4] && (on(q - 1, j) || on(q + 1, j) || on(q, j - 1) || on(q, j + 1)) && seen(x, y, d)) put(x, y, o[4]);
        }
      } else {
        const r = o[2];
        put(s[0], s[1], WHITE);
        for (let k = 1; k <= r; k++) {
          const c = k === r ? o[3] : WHITE;
          put(s[0] - k, s[1], c); put(s[0] + k, s[1], c); put(s[0], s[1] - k, c); put(s[0], s[1] + k, c);
        }
      }
    }
  }

  const build = (function () {
    const stone = ramp("#8d8fb4", 0.4), gap = ramp("#686a94", 0.45), bed = ramp("#4a4a6e", 0.5), rail = ramp("#cfd6ee", 0.35), snow = ramp("#eef3ff", 0.25), trunk = ramp("#5c4350"), leaf = ramp("#4d6f7c"),
      red = ramp("#d5343c"), cream = ramp("#f7e6bd", 0.3), roof = ramp("#8e2a3c"), lit = flat("#ffd566"), lit2 = flat("#fff1ae"), black = ramp("#2f2a42", 0.6), soil = ramp("#54456c", 0.55);
    return function (t, S) {
      const scroll = t / 48 * 24;
      S.box(0, 0, -3, 24, 27, 3, soil, (x, y, z, nx, ny, nz) => {
        if (nz < 0.5) return z > -2 ? snow : soil;
        const yy = y - scroll + 480;
        if (Math.abs(x) < 12) return (yy % 6) < 1.3 ? soil : bed;
        if (Math.abs(x) > 19.5) return snow;
        const row = Math.floor(yy / 4);
        return (yy % 4) < 0.9 || ((x + (row & 1) * 3 + 120) % 6) < 0.9 ? gap : stone;
      });
      for (const x of [-8.5, 8.5]) S.box(x, 0, 0.6, 0.9, 27, 0.6, rail);
      // 並木と街灯
      for (const [x, y] of [[-20, -22], [-20, -3], [-20, 17], [20, -22]]) {
        S.rod([x, y, 0], [x, y, 11], 1.6, 1.2, trunk);
        S.cyl(x, y, 8, 18, 6, 2, leaf, (a, b, z) => (z > 16 ? snow : leaf));
        S.cyl(x, y, 14, 24, 4.6, 0.6, leaf, (a, b, z) => (z > 19 ? snow : leaf));
      }
      for (const [x, y] of [[-18, -12], [20, 22], [-18, 27]]) {
        S.rod([x, y, 0], [x, y, 20], 0.8, 0.8, black);
        S.ball([x, y, 22], 2.6, lit);
        S.ball([x, y, 24.4], 1.8, black, (a, b, z) => (z > 25 ? snow : black));
        for (let i = 0; i < 10; i++) {
          const a = i * TAU / 10;
          if ((i + (t >> 3)) % 2) S.dot([x + Math.cos(a) * 4.6, y - Math.cos(a) * 1.5 + Math.sin(a) * 2, 22 + Math.sin(a) * 4], hx("#ffe49a"), 1);
        }
      }
      const bob = (t % 12) < 6 ? 0 : 0.7;
      for (const x of [-8.5, 8.5]) for (const y of [-13, 6]) S.rod([x - 2, y, 3.6], [x + 2, y, 3.6], 3.4, 3.4, black);
      S.box(0, -4, 16 + bob, 10.5, 15, 11, red, (x, y, z, nx, ny) => {
        const zz = z - bob;
        if (ny > 0.5) {
          if (zz > 14 && zz < 22 && Math.abs(x) < 8.5 && Math.abs(Math.abs(x) - 2.9) > 0.7) return zz > 19.5 ? lit2 : lit;
          if (zz > 23 && zz < 25.6 && Math.abs(x) < 4.4) return Math.abs(x) < 3 && Math.abs(zz - 24.3) < 0.7 ? lit : black;
          if (Math.abs(zz - 11.5) < 1.4) return cream;
          if (Math.abs(zz - 8) < 1.3 && Math.abs(Math.abs(x) - 7) < 1.5) return lit2;
          return red;
        }
        if (nx > 0.5) {
          if (zz > 14 && zz < 21.5 && Math.abs(y + 4) < 13 && ((y + 40) % 6.2) > 1.4) return lit;
          if (Math.abs(zz - 11.5) < 1.4) return cream;
          if (zz < 7.4) return roof;
        }
        return red;
      });
      S.box(0, -4, 28 + bob, 11, 15.6, 1.2, roof);
      S.box(0, -4, 29.8 + bob, 7, 12, 0.8, snow);
      S.path([[0, -4, 31 + bob], [0, -8, 35], [0, -4, 38]], hx("#2f2a42"), 4);
      S.line([-5, -4, 38], [5, -4, 38], hx("#2f2a42"), 4);
      S.line([0, -27, 38.8], [0, 27, 38.8], hx("#6a6590"), 0);
      for (let i = 0; i < 26; i++) {
        const u = ((t + i * 11) % 48) / 48, x = -20 + (i * 19) % 41, y = -22 + (i * 31) % 45;
        S.dot([x + u * 8 - 4 + Math.sin(u * TAU * 2 + i), y - u * 6 + 3, 40 - u * 40], hx("#ffffff"), i % 4 === 0 ? 1 : i % 4 === 1 ? 2 : 1, i % 4 === 0 ? hx("#8c97c4") : null, 3);
      }
    };
  })();

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = out.slice(); }
    out.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_snowy_tram_boulevard_iso;
},
function(){
const toy_balance_scale_owl_iso = (() => {
  // 数の重りを乗せるフクロウ型の天秤玩具　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の各点から視線(1,1,1)で立体を調べ、面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 55.6, K = 0.78;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const memo = {};
  function hx(h) { return memo[h] || (memo[h] = pack(rgb(h))); }
  // 基準色から5段階の色を作る。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [46, 16, 58], L = [255, 249, 228];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#24172a"), WHITE = hx("#ffffff");

  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, x, y, z) { return [M[0] * x + M[1] * y + M[2] * z, M[3] * x + M[4] * y + M[5] * z, M[6] * x + M[7] * y + M[8] * z]; }

  let prims = [], over = [], M = ID, T = [0, 0, 0], nid = 0, gid = 0;
  function world(p) { const q = mv(M, p[0], p[1], p[2]); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  function scr(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1]) - 0.5), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]) - 0.5), w[0] + w[1] + w[2]]; }
  function add(o, x0, x1, y0, y1, z0, z1) {
    // 回転後の外接箱から、画面上で調べる範囲を決める
    const hx_ = (x1 - x0) / 2, hy_ = (y1 - y0) / 2, hz_ = (z1 - z0) / 2, mx = x0 + hx_, my = y0 + hy_, mz = z0 + hz_;
    const cx = M[0] * mx + M[1] * my + M[2] * mz + T[0], cy = M[3] * mx + M[4] * my + M[5] * mz + T[1], cz = M[6] * mx + M[7] * my + M[8] * mz + T[2];
    let ex, ey, ez, du, dv, df;
    if (o.k === 2 && hx_ === hy_ && hy_ === hz_) { du = hx_ * 1.415; dv = hx_ * 1.225; df = hx_ * 1.733; }
    else {
      ex = Math.abs(M[0]) * hx_ + Math.abs(M[1]) * hy_ + Math.abs(M[2]) * hz_;
      ey = Math.abs(M[3]) * hx_ + Math.abs(M[4]) * hy_ + Math.abs(M[5]) * hz_;
      ez = Math.abs(M[6]) * hx_ + Math.abs(M[7]) * hy_ + Math.abs(M[8]) * hz_;
      du = ex + ey; dv = du * 0.5 + ez; df = du + ez;
    }
    const sx = OX + K * (cx - cy), sy = OY + K * ((cx + cy) * 0.5 - cz);
    o.xa = Math.max(1, Math.floor(sx - K * du - 0.5)); o.xb = Math.min(size - 2, Math.ceil(sx + K * du - 0.5));
    o.ya = Math.max(1, Math.floor(sy - K * dv - 0.5)); o.yb = Math.min(size - 2, Math.ceil(sy + K * dv - 0.5));
    o.far = cx + cy + cz + df; o.M = M; o.T = T; o.id = gid || ++nid;
    prims.push(o);
  }

  const S = {
    // 点pivotを中心に回転Rをかけ、moveだけ動かした座標系で fn を描く
    at(R, pivot, move, fn) {
      const om = M, ot = T, p = pivot, v = move || [0, 0, 0], r = mv(R, p[0], p[1], p[2]);
      const t = [p[0] - r[0] + v[0], p[1] - r[1] + v[1], p[2] - r[2] + v[2]];
      T = world(t); M = mm(om, R); fn(); M = om; T = ot;
    },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    poly(planes, b, mat, pat) { add({ k: 0, pl: planes, mat, pat }, b[0], b[1], b[2], b[3], b[4], b[5]); },
    box(x, y, z, a, b, c, mat, pat) {
      S.poly([1, 0, 0, x + a, -1, 0, 0, a - x, 0, 1, 0, y + b, 0, -1, 0, b - y, 0, 0, 1, z + c, 0, 0, -1, c - z], [x - a, x + a, y - b, y + b, z - c, z + c], mat, pat);
    },
    // 凸多角形の押し出し。axis "z"はxy、"y"はxz、"x"はyz の点列
    prism(axis, u0, u1, pts, mat, pat) {
      const i = axis === "x" ? 1 : 0, j = axis === "z" ? 1 : 2, k = 3 - i - j, pl = [];
      let area = 0, a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
      for (let n = 0; n < pts.length; n++) { const p = pts[n], q = pts[(n + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
      for (let n = 0; n < pts.length; n++) {
        const p = pts[n], q = pts[(n + 1) % pts.length];
        const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, s = area > 0 ? 1 : -1;
        const nu = s * (q[1] - p[1]) / l, nv = -s * (q[0] - p[0]) / l, e = [0, 0, 0, nu * p[0] + nv * p[1]];
        e[i] = nu; e[j] = nv; pl.push(e[0], e[1], e[2], e[3]);
        a0 = Math.min(a0, p[0]); a1 = Math.max(a1, p[0]); b0 = Math.min(b0, p[1]); b1 = Math.max(b1, p[1]);
      }
      const hi = [0, 0, 0, u1], lo = [0, 0, 0, -u0];
      hi[k] = 1; lo[k] = -1;
      pl.push(hi[0], hi[1], hi[2], hi[3], lo[0], lo[1], lo[2], lo[3]);
      const bd = [0, 0, 0, 0, 0, 0];
      bd[i * 2] = a0; bd[i * 2 + 1] = a1; bd[j * 2] = b0; bd[j * 2 + 1] = b1; bd[k * 2] = u0; bd[k * 2 + 1] = u1;
      S.poly(pl, bd, mat, pat);
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat, inner) {
      const r = Math.max(r0, r1);
      add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], inner, mat, pat }, x - r, x + r, y - r, y + r, z0, z1);
    },
    // 2点を結ぶ円柱・円すい。patのzは始点からの距離
    rod(p, q, r0, r1, mat, pat) {
      const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], L = Math.hypot(dx, dy, dz);
      const R = mm(Rz(Math.atan2(dy, dx)), Ry(Math.acos(dz / L)));
      S.at(R, [0, 0, 0], p, () => S.cyl(0, 0, 0, L, r0, r1, mat, pat));
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add({ k: 2, c: [x, y, z], e: [rx, ry, rz], mat, pat }, x - rx, x + rx, y - ry, y + ry, z - rz, z + rz); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 点列に沿って球を並べる（ひも・管・毛束）
    chain(pts, r0, r1, mat, step) {
      let tot = 0; const seg = [];
      for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.7))));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat);
        }
      });
    },
    line(p, q, c, bias) { over.push([0, scr(p), scr(q), c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, bias); },
    // w×wの点。edge を指定すると周りに縁取り
    dot(p, c, w, edge, bias) { over.push([1, scr(p), c, w || 1, edge, bias === undefined ? 2 : bias]); },
    stamp(p, rows, pal, edge, bias) { over.push([2, scr(p), rows, pal, edge, bias === undefined ? 4 : bias]); },
    spark(p, r, c) { if (r >= 0) over.push([3, scr(p), r, c || hx("#ffe680")]); },
    // at コマ目から8コマだけ瞬く十字の光
    tw(t, at, p, c) { const u = (t - at + N) % N; if (u < 8) S.spark(p, [0, 1, 2, 3, 3, 2, 1, 0][u], c); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const m = p.M;
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    if (m !== ID) { // 回転した部品は視線を部品側の座標へ戻す
      const ax = X0 - p.T[0], ay = Y0 - p.T[1], az = -p.T[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = (m[2] + m[5] + m[8]) || 1e-9;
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(sa, za), hi = Math.min(sb, zb);
      if (hi < lo) return false;
      if (p.inner) {
        if (sa < za) return false;
        s = sa;
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = -x / l; hny = -y / l; hnz = 0;
      } else if (zb < sb) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) out[y * size + x] = c; }
  function seen(x, y, d) { const i = y * size + x; return !col[i] || dep[i] <= d; }
  function render(t) {
    prims = []; over = []; M = ID; T = [0, 0, 0]; nid = 0; gid = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); out.fill(0);
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const m = p.M;
      for (let y = p.ya; y <= p.yb; y++) {
        for (let x = p.xa; x <= p.xb; x++) {
          const i = y * size + x;
          if (dep[i] >= p.far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * hs;
          if (d <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (m !== ID) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
          const l = (nx * LX + ny * LY + nz * LZ) / LL;
          dep[i] = d; oid[i] = p.id;
          col[i] = r[l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    // 部品どうしの段差に濃い線、外周に輪郭線
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 3.5) { c = lin[j]; break; }
          }
          out[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) out[i] = OUT;
      }
    }
    for (const o of over) {
      const s = o[1];
      if (o[0] === 0) {
        const e = o[2], n = Math.max(Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(s[0] + (e[0] - s[0]) * k / n), y = Math.round(s[1] + (e[1] - s[1]) * k / n);
          if (seen(x, y, s[2] + (e[2] - s[2]) * k / n + o[4])) put(x, y, o[3]);
        }
      } else if (o[0] === 1) {
        const w = o[3], x0 = s[0] - (w >> 1), y0 = s[1] - (w >> 1), d = s[2] + o[5];
        if (o[4]) for (let j = 0; j < w; j++) for (let q = -1; q <= w; q += w + 1) {
          if (seen(x0 + q, y0 + j, d)) put(x0 + q, y0 + j, o[4]);
          if (seen(x0 + j, y0 + q, d)) put(x0 + j, y0 + q, o[4]);
        }
        for (let j = 0; j < w; j++) for (let q = 0; q < w; q++) if (seen(x0 + q, y0 + j, d)) put(x0 + q, y0 + j, o[2]);
      } else if (o[0] === 2) {
        const rows = o[2], w = rows[0].length, h = rows.length, x0 = s[0] - (w >> 1), y0 = s[1] - (h >> 1), d = s[2] + o[5];
        const on = (q, j) => j >= 0 && j < h && q >= 0 && q < w && rows[j][q] !== ".";
        for (let j = -1; j <= h; j++) for (let q = -1; q <= w; q++) {
          const x = x0 + q, y = y0 + j;
          if (on(q, j)) { if (seen(x, y, d)) put(x, y, o[3][rows[j][q]]); }
          else if (o[4] && (on(q - 1, j) || on(q + 1, j) || on(q, j - 1) || on(q, j + 1)) && seen(x, y, d)) put(x, y, o[4]);
        }
      } else {
        const r = o[2];
        put(s[0], s[1], WHITE);
        for (let k = 1; k <= r; k++) {
          const c = k === r ? o[3] : WHITE;
          put(s[0] - k, s[1], c); put(s[0] + k, s[1], c); put(s[0], s[1] - k, c); put(s[0], s[1] + k, c);
        }
      }
    }
  }

  const build = (function () {
    const blue = ramp("#3d7fdc"), deep = ramp("#2a57ad"), belly = ramp("#f0b35a"), yellow = ramp("#ffd23e"), white = ramp("#fdfbf2", 0.2), black = ramp("#251c36", 0.5), wood = ramp("#b0713a"), beak = ramp("#f08a24"),
      red = ramp("#e8504e"), green = ramp("#4fbb5c"), purple = ramp("#9c62d8");
    return function (t, S) {
      const tilt = 0.2 * Math.sin(t / 48 * TAU * 2);
      S.at(Rz(-0.55), [0, 0, 0], null, () => {
        S.cyl(0, 0, 0, 3.6, 13, 12, wood);
        for (const x of [-5, 5]) S.ell(x, 6, 4.6, 3.4, 4, 1.8, beak);
        S.ell(0, 0, 18, 11.5, 10, 14.5, blue, (x, y, z) => {
          if (y > 2 && x * x / 62 + (z - 14) * (z - 14) / 92 < 1) return ((z + Math.abs((x + 40) % 5 - 2.5)) % 4.4) < 1 ? yellow : belly;
          return blue;
        });
        S.ell(0, 0, 33, 12, 9.6, 9.6, blue);
        for (const s of [-1, 1]) {
          S.rod([s * 7, 0, 39], [s * 11, 0, 47], 3.4, 0.4, deep);
          S.ell(s * 5, 8.3, 34, 5, 2.4, 5, white);
          S.ell(s * 4.7, 10.3, 33.8, 2.4, 1.2, 2.6, black);
          S.dot([s * 4.7 - 1, 11.8, 35.2], hx("#ffffff"), 1, null, 4);
        }
        S.rod([0, 9.4, 30], [0, 13.6, 27], 2.4, 0.3, beak);
        // 両翼の天秤
        S.at(Ry(tilt), [0, 0, 23], null, () => {
          for (const s of [-1, 1]) {
            S.ell(s * 14, 0, 23, 7.6, 3.4, 3.2, deep);
            S.ell(s * 21, 0, 23, 3.6, 2.4, 2.2, blue);
          }
        });
        for (const s of [-1, 1]) {
          const tipx = s * 22 * Math.cos(tilt), tipz = 23 - s * 22 * Math.sin(tilt), pz = tipz - 13;
          for (const [dx, dy] of [[-6.5, 0], [6.5, 0], [0, 6]]) S.line([tipx, 0, tipz], [tipx + dx, dy, pz + 1], hx("#6a4a2a"), 3);
          S.cyl(tipx, 0, pz - 1.6, pz + 0.6, 5.4, 7.6, yellow);
          if (s < 0) {
            S.box(tipx - 2.4, 0, pz + 3, 2.4, 2.4, 2.4, red);
            S.box(tipx + 2.8, 1, pz + 2.6, 2, 2, 2, green);
          } else {
            S.cyl(tipx, 0, pz + 0.6, pz + 6, 3.2, 3.2, purple);
            S.cyl(tipx, 0, pz + 6, pz + 8, 1.4, 1.4, yellow);
          }
        }
      });
      S.tw(t, 8, [-6, 6, 42]);
      S.tw(t, 32, [10, 8, 20]);
    };
  })();

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = out.slice(); }
    out.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_balance_scale_owl_iso;
},
function(){
const medicine_ball_slam_iso = (() => {
  // 握り革の模様が入った重いメディシン球　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の各点から視線(1,1,1)で立体を調べ、面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 52.88, K = 0.696;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const memo = {};
  function hx(h) { return memo[h] || (memo[h] = pack(rgb(h))); }
  // 基準色から5段階の色を作る。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [46, 16, 58], L = [255, 249, 228];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#24172a"), WHITE = hx("#ffffff");

  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, x, y, z) { return [M[0] * x + M[1] * y + M[2] * z, M[3] * x + M[4] * y + M[5] * z, M[6] * x + M[7] * y + M[8] * z]; }

  let prims = [], over = [], M = ID, T = [0, 0, 0], nid = 0, gid = 0;
  function world(p) { const q = mv(M, p[0], p[1], p[2]); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  function scr(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1]) - 0.5), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]) - 0.5), w[0] + w[1] + w[2]]; }
  function add(o, x0, x1, y0, y1, z0, z1) {
    // 回転後の外接箱から、画面上で調べる範囲を決める
    const hx_ = (x1 - x0) / 2, hy_ = (y1 - y0) / 2, hz_ = (z1 - z0) / 2, mx = x0 + hx_, my = y0 + hy_, mz = z0 + hz_;
    const cx = M[0] * mx + M[1] * my + M[2] * mz + T[0], cy = M[3] * mx + M[4] * my + M[5] * mz + T[1], cz = M[6] * mx + M[7] * my + M[8] * mz + T[2];
    let ex, ey, ez, du, dv, df;
    if (o.k === 2 && hx_ === hy_ && hy_ === hz_) { du = hx_ * 1.415; dv = hx_ * 1.225; df = hx_ * 1.733; }
    else {
      ex = Math.abs(M[0]) * hx_ + Math.abs(M[1]) * hy_ + Math.abs(M[2]) * hz_;
      ey = Math.abs(M[3]) * hx_ + Math.abs(M[4]) * hy_ + Math.abs(M[5]) * hz_;
      ez = Math.abs(M[6]) * hx_ + Math.abs(M[7]) * hy_ + Math.abs(M[8]) * hz_;
      du = ex + ey; dv = du * 0.5 + ez; df = du + ez;
    }
    const sx = OX + K * (cx - cy), sy = OY + K * ((cx + cy) * 0.5 - cz);
    o.xa = Math.max(1, Math.floor(sx - K * du - 0.5)); o.xb = Math.min(size - 2, Math.ceil(sx + K * du - 0.5));
    o.ya = Math.max(1, Math.floor(sy - K * dv - 0.5)); o.yb = Math.min(size - 2, Math.ceil(sy + K * dv - 0.5));
    o.far = cx + cy + cz + df; o.M = M; o.T = T; o.id = gid || ++nid;
    prims.push(o);
  }

  const S = {
    // 点pivotを中心に回転Rをかけ、moveだけ動かした座標系で fn を描く
    at(R, pivot, move, fn) {
      const om = M, ot = T, p = pivot, v = move || [0, 0, 0], r = mv(R, p[0], p[1], p[2]);
      const t = [p[0] - r[0] + v[0], p[1] - r[1] + v[1], p[2] - r[2] + v[2]];
      T = world(t); M = mm(om, R); fn(); M = om; T = ot;
    },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    poly(planes, b, mat, pat) { add({ k: 0, pl: planes, mat, pat }, b[0], b[1], b[2], b[3], b[4], b[5]); },
    box(x, y, z, a, b, c, mat, pat) {
      S.poly([1, 0, 0, x + a, -1, 0, 0, a - x, 0, 1, 0, y + b, 0, -1, 0, b - y, 0, 0, 1, z + c, 0, 0, -1, c - z], [x - a, x + a, y - b, y + b, z - c, z + c], mat, pat);
    },
    // 凸多角形の押し出し。axis "z"はxy、"y"はxz、"x"はyz の点列
    prism(axis, u0, u1, pts, mat, pat) {
      const i = axis === "x" ? 1 : 0, j = axis === "z" ? 1 : 2, k = 3 - i - j, pl = [];
      let area = 0, a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
      for (let n = 0; n < pts.length; n++) { const p = pts[n], q = pts[(n + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
      for (let n = 0; n < pts.length; n++) {
        const p = pts[n], q = pts[(n + 1) % pts.length];
        const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, s = area > 0 ? 1 : -1;
        const nu = s * (q[1] - p[1]) / l, nv = -s * (q[0] - p[0]) / l, e = [0, 0, 0, nu * p[0] + nv * p[1]];
        e[i] = nu; e[j] = nv; pl.push(e[0], e[1], e[2], e[3]);
        a0 = Math.min(a0, p[0]); a1 = Math.max(a1, p[0]); b0 = Math.min(b0, p[1]); b1 = Math.max(b1, p[1]);
      }
      const hi = [0, 0, 0, u1], lo = [0, 0, 0, -u0];
      hi[k] = 1; lo[k] = -1;
      pl.push(hi[0], hi[1], hi[2], hi[3], lo[0], lo[1], lo[2], lo[3]);
      const bd = [0, 0, 0, 0, 0, 0];
      bd[i * 2] = a0; bd[i * 2 + 1] = a1; bd[j * 2] = b0; bd[j * 2 + 1] = b1; bd[k * 2] = u0; bd[k * 2 + 1] = u1;
      S.poly(pl, bd, mat, pat);
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat, inner) {
      const r = Math.max(r0, r1);
      add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], inner, mat, pat }, x - r, x + r, y - r, y + r, z0, z1);
    },
    // 2点を結ぶ円柱・円すい。patのzは始点からの距離
    rod(p, q, r0, r1, mat, pat) {
      const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], L = Math.hypot(dx, dy, dz);
      const R = mm(Rz(Math.atan2(dy, dx)), Ry(Math.acos(dz / L)));
      S.at(R, [0, 0, 0], p, () => S.cyl(0, 0, 0, L, r0, r1, mat, pat));
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add({ k: 2, c: [x, y, z], e: [rx, ry, rz], mat, pat }, x - rx, x + rx, y - ry, y + ry, z - rz, z + rz); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 点列に沿って球を並べる（ひも・管・毛束）
    chain(pts, r0, r1, mat, step) {
      let tot = 0; const seg = [];
      for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.7))));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat);
        }
      });
    },
    line(p, q, c, bias) { over.push([0, scr(p), scr(q), c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, bias); },
    // w×wの点。edge を指定すると周りに縁取り
    dot(p, c, w, edge, bias) { over.push([1, scr(p), c, w || 1, edge, bias === undefined ? 2 : bias]); },
    stamp(p, rows, pal, edge, bias) { over.push([2, scr(p), rows, pal, edge, bias === undefined ? 4 : bias]); },
    spark(p, r, c) { if (r >= 0) over.push([3, scr(p), r, c || hx("#ffe680")]); },
    // at コマ目から8コマだけ瞬く十字の光
    tw(t, at, p, c) { const u = (t - at + N) % N; if (u < 8) S.spark(p, [0, 1, 2, 3, 3, 2, 1, 0][u], c); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const m = p.M;
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    if (m !== ID) { // 回転した部品は視線を部品側の座標へ戻す
      const ax = X0 - p.T[0], ay = Y0 - p.T[1], az = -p.T[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = (m[2] + m[5] + m[8]) || 1e-9;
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(sa, za), hi = Math.min(sb, zb);
      if (hi < lo) return false;
      if (p.inner) {
        if (sa < za) return false;
        s = sa;
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = -x / l; hny = -y / l; hnz = 0;
      } else if (zb < sb) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) out[y * size + x] = c; }
  function seen(x, y, d) { const i = y * size + x; return !col[i] || dep[i] <= d; }
  function render(t) {
    prims = []; over = []; M = ID; T = [0, 0, 0]; nid = 0; gid = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); out.fill(0);
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const m = p.M;
      for (let y = p.ya; y <= p.yb; y++) {
        for (let x = p.xa; x <= p.xb; x++) {
          const i = y * size + x;
          if (dep[i] >= p.far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * hs;
          if (d <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (m !== ID) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
          const l = (nx * LX + ny * LY + nz * LZ) / LL;
          dep[i] = d; oid[i] = p.id;
          col[i] = r[l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    // 部品どうしの段差に濃い線、外周に輪郭線
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 3.5) { c = lin[j]; break; }
          }
          out[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) out[i] = OUT;
      }
    }
    for (const o of over) {
      const s = o[1];
      if (o[0] === 0) {
        const e = o[2], n = Math.max(Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(s[0] + (e[0] - s[0]) * k / n), y = Math.round(s[1] + (e[1] - s[1]) * k / n);
          if (seen(x, y, s[2] + (e[2] - s[2]) * k / n + o[4])) put(x, y, o[3]);
        }
      } else if (o[0] === 1) {
        const w = o[3], x0 = s[0] - (w >> 1), y0 = s[1] - (w >> 1), d = s[2] + o[5];
        if (o[4]) for (let j = 0; j < w; j++) for (let q = -1; q <= w; q += w + 1) {
          if (seen(x0 + q, y0 + j, d)) put(x0 + q, y0 + j, o[4]);
          if (seen(x0 + j, y0 + q, d)) put(x0 + j, y0 + q, o[4]);
        }
        for (let j = 0; j < w; j++) for (let q = 0; q < w; q++) if (seen(x0 + q, y0 + j, d)) put(x0 + q, y0 + j, o[2]);
      } else if (o[0] === 2) {
        const rows = o[2], w = rows[0].length, h = rows.length, x0 = s[0] - (w >> 1), y0 = s[1] - (h >> 1), d = s[2] + o[5];
        const on = (q, j) => j >= 0 && j < h && q >= 0 && q < w && rows[j][q] !== ".";
        for (let j = -1; j <= h; j++) for (let q = -1; q <= w; q++) {
          const x = x0 + q, y = y0 + j;
          if (on(q, j)) { if (seen(x, y, d)) put(x, y, o[3][rows[j][q]]); }
          else if (o[4] && (on(q - 1, j) || on(q + 1, j) || on(q, j - 1) || on(q, j + 1)) && seen(x, y, d)) put(x, y, o[4]);
        }
      } else {
        const r = o[2];
        put(s[0], s[1], WHITE);
        for (let k = 1; k <= r; k++) {
          const c = k === r ? o[3] : WHITE;
          put(s[0] - k, s[1], c); put(s[0] + k, s[1], c); put(s[0], s[1] - k, c); put(s[0], s[1] + k, c);
        }
      }
    }
  }

  const build = (function () {
    const brown = ramp("#a85a2c"), black = ramp("#3b2c34", 0.6), seam = ramp("#2a1820", 0.5), stitch = ramp("#e8c28a", 0.3), mat = ramp("#565c7a", 0.5), dust = ramp("#e3d8cc", 0.25);
    const c0 = ramp("#34364e", 0.5);
    return function (t, S) {
      let h, sq = 0;
      if (t < 14) h = 17 * Math.sin((t / 14) * Math.PI / 2);
      else if (t < 18) h = 17;
      else if (t < 24) h = 17 * (1 - Math.pow((t - 18) / 6, 2));
      else if (t < 28) { h = 0; sq = [0.2, 0.16, 0.08, 0.02][t - 24]; }
      else if (t < 38) h = 5 * Math.sin((t - 28) / 10 * Math.PI);
      else { h = 0; sq = t < 41 ? [0.07, 0.04, 0.02][t - 38] : 0; }
      const rxy = 18 * (1 + sq * 0.6), rz = 18 * (1 - sq), z = 2 + rz + h;
      S.box(0, 0, 1, 23, 23, 1, mat, (x, y, zz, nx, ny, nz) => (nz > 0.5 && Math.hypot(x, y) < 15 - h * 0.45 ? c0 : mat));
      S.ell(0, 0, z, rxy, rxy, rz, brown, (x, y, zz) => {
        const u = x / rxy, v = y / rxy, w = (zz - z) / rz;
        const a = Math.atan2(v, u) + 0.35, q = ((a / (Math.PI / 2)) % 4 + 4) % 4, f = q % 1;
        const eq = Math.abs(w);
        const edge = Math.min(f, 1 - f) * Math.hypot(u, v);
        if (edge < 0.035 || Math.abs(eq - 0.5) < 0.035) return seam;
        if (edge < 0.11 && edge > 0.065 && Math.floor(w * 11 + 40) % 2 === 0) return stitch;
        if (Math.abs(eq - 0.5) < 0.11 && Math.abs(eq - 0.5) > 0.065 && Math.floor(a * 9 + 90) % 2 === 0) return stitch;
        return (Math.floor(q) + (eq > 0.5 ? 1 : 0)) % 2 ? black : brown;
      });
      if (t >= 24 && t < 34) {
        const u = (t - 24) / 10;
        for (let i = 0; i < 10; i++) {
          const a = i * TAU / 10 + 0.3, r = 19 + u * 9;
          S.ball([Math.cos(a) * r, Math.sin(a) * r, 3 + u * 5], Math.max(0.6, 3.2 * (1 - u)), dust);
        }
      }
      if (t >= 20 && t < 24) for (const [x, y] of [[-15, 9], [9, -15], [13, 13]]) S.line([x, y, z + 14], [x, y, z + 22], hx("#8d93b5"), 8);
      S.dot([0, 0, 48], hx("#8d93b5"), 1, null, -200);
    };
  })();

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = out.slice(); }
    out.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return medicine_ball_slam_iso;
},
function(){
const canvas_deck_shoes_iso = (() => {
  // 白い波底と革紐が爽やかな紺のデッキ靴　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の各点から視線(1,1,1)で立体を調べ、面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40.87, OY = 56, K = 0.865;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const memo = {};
  function hx(h) { return memo[h] || (memo[h] = pack(rgb(h))); }
  // 基準色から5段階の色を作る。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [46, 16, 58], L = [255, 249, 228];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#24172a"), WHITE = hx("#ffffff");

  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, x, y, z) { return [M[0] * x + M[1] * y + M[2] * z, M[3] * x + M[4] * y + M[5] * z, M[6] * x + M[7] * y + M[8] * z]; }

  let prims = [], over = [], M = ID, T = [0, 0, 0], nid = 0, gid = 0;
  function world(p) { const q = mv(M, p[0], p[1], p[2]); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  function scr(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1]) - 0.5), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]) - 0.5), w[0] + w[1] + w[2]]; }
  function add(o, x0, x1, y0, y1, z0, z1) {
    // 回転後の外接箱から、画面上で調べる範囲を決める
    const hx_ = (x1 - x0) / 2, hy_ = (y1 - y0) / 2, hz_ = (z1 - z0) / 2, mx = x0 + hx_, my = y0 + hy_, mz = z0 + hz_;
    const cx = M[0] * mx + M[1] * my + M[2] * mz + T[0], cy = M[3] * mx + M[4] * my + M[5] * mz + T[1], cz = M[6] * mx + M[7] * my + M[8] * mz + T[2];
    let ex, ey, ez, du, dv, df;
    if (o.k === 2 && hx_ === hy_ && hy_ === hz_) { du = hx_ * 1.415; dv = hx_ * 1.225; df = hx_ * 1.733; }
    else {
      ex = Math.abs(M[0]) * hx_ + Math.abs(M[1]) * hy_ + Math.abs(M[2]) * hz_;
      ey = Math.abs(M[3]) * hx_ + Math.abs(M[4]) * hy_ + Math.abs(M[5]) * hz_;
      ez = Math.abs(M[6]) * hx_ + Math.abs(M[7]) * hy_ + Math.abs(M[8]) * hz_;
      du = ex + ey; dv = du * 0.5 + ez; df = du + ez;
    }
    const sx = OX + K * (cx - cy), sy = OY + K * ((cx + cy) * 0.5 - cz);
    o.xa = Math.max(1, Math.floor(sx - K * du - 0.5)); o.xb = Math.min(size - 2, Math.ceil(sx + K * du - 0.5));
    o.ya = Math.max(1, Math.floor(sy - K * dv - 0.5)); o.yb = Math.min(size - 2, Math.ceil(sy + K * dv - 0.5));
    o.far = cx + cy + cz + df; o.M = M; o.T = T; o.id = gid || ++nid;
    prims.push(o);
  }

  const S = {
    // 点pivotを中心に回転Rをかけ、moveだけ動かした座標系で fn を描く
    at(R, pivot, move, fn) {
      const om = M, ot = T, p = pivot, v = move || [0, 0, 0], r = mv(R, p[0], p[1], p[2]);
      const t = [p[0] - r[0] + v[0], p[1] - r[1] + v[1], p[2] - r[2] + v[2]];
      T = world(t); M = mm(om, R); fn(); M = om; T = ot;
    },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    poly(planes, b, mat, pat) { add({ k: 0, pl: planes, mat, pat }, b[0], b[1], b[2], b[3], b[4], b[5]); },
    box(x, y, z, a, b, c, mat, pat) {
      S.poly([1, 0, 0, x + a, -1, 0, 0, a - x, 0, 1, 0, y + b, 0, -1, 0, b - y, 0, 0, 1, z + c, 0, 0, -1, c - z], [x - a, x + a, y - b, y + b, z - c, z + c], mat, pat);
    },
    // 凸多角形の押し出し。axis "z"はxy、"y"はxz、"x"はyz の点列
    prism(axis, u0, u1, pts, mat, pat) {
      const i = axis === "x" ? 1 : 0, j = axis === "z" ? 1 : 2, k = 3 - i - j, pl = [];
      let area = 0, a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
      for (let n = 0; n < pts.length; n++) { const p = pts[n], q = pts[(n + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
      for (let n = 0; n < pts.length; n++) {
        const p = pts[n], q = pts[(n + 1) % pts.length];
        const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, s = area > 0 ? 1 : -1;
        const nu = s * (q[1] - p[1]) / l, nv = -s * (q[0] - p[0]) / l, e = [0, 0, 0, nu * p[0] + nv * p[1]];
        e[i] = nu; e[j] = nv; pl.push(e[0], e[1], e[2], e[3]);
        a0 = Math.min(a0, p[0]); a1 = Math.max(a1, p[0]); b0 = Math.min(b0, p[1]); b1 = Math.max(b1, p[1]);
      }
      const hi = [0, 0, 0, u1], lo = [0, 0, 0, -u0];
      hi[k] = 1; lo[k] = -1;
      pl.push(hi[0], hi[1], hi[2], hi[3], lo[0], lo[1], lo[2], lo[3]);
      const bd = [0, 0, 0, 0, 0, 0];
      bd[i * 2] = a0; bd[i * 2 + 1] = a1; bd[j * 2] = b0; bd[j * 2 + 1] = b1; bd[k * 2] = u0; bd[k * 2 + 1] = u1;
      S.poly(pl, bd, mat, pat);
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat, inner) {
      const r = Math.max(r0, r1);
      add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], inner, mat, pat }, x - r, x + r, y - r, y + r, z0, z1);
    },
    // 2点を結ぶ円柱・円すい。patのzは始点からの距離
    rod(p, q, r0, r1, mat, pat) {
      const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], L = Math.hypot(dx, dy, dz);
      const R = mm(Rz(Math.atan2(dy, dx)), Ry(Math.acos(dz / L)));
      S.at(R, [0, 0, 0], p, () => S.cyl(0, 0, 0, L, r0, r1, mat, pat));
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add({ k: 2, c: [x, y, z], e: [rx, ry, rz], mat, pat }, x - rx, x + rx, y - ry, y + ry, z - rz, z + rz); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 点列に沿って球を並べる（ひも・管・毛束）
    chain(pts, r0, r1, mat, step) {
      let tot = 0; const seg = [];
      for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.7))));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat);
        }
      });
    },
    line(p, q, c, bias) { over.push([0, scr(p), scr(q), c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, bias); },
    // w×wの点。edge を指定すると周りに縁取り
    dot(p, c, w, edge, bias) { over.push([1, scr(p), c, w || 1, edge, bias === undefined ? 2 : bias]); },
    stamp(p, rows, pal, edge, bias) { over.push([2, scr(p), rows, pal, edge, bias === undefined ? 4 : bias]); },
    spark(p, r, c) { if (r >= 0) over.push([3, scr(p), r, c || hx("#ffe680")]); },
    // at コマ目から8コマだけ瞬く十字の光
    tw(t, at, p, c) { const u = (t - at + N) % N; if (u < 8) S.spark(p, [0, 1, 2, 3, 3, 2, 1, 0][u], c); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const m = p.M;
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    if (m !== ID) { // 回転した部品は視線を部品側の座標へ戻す
      const ax = X0 - p.T[0], ay = Y0 - p.T[1], az = -p.T[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = (m[2] + m[5] + m[8]) || 1e-9;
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(sa, za), hi = Math.min(sb, zb);
      if (hi < lo) return false;
      if (p.inner) {
        if (sa < za) return false;
        s = sa;
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = -x / l; hny = -y / l; hnz = 0;
      } else if (zb < sb) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) out[y * size + x] = c; }
  function seen(x, y, d) { const i = y * size + x; return !col[i] || dep[i] <= d; }
  function render(t) {
    prims = []; over = []; M = ID; T = [0, 0, 0]; nid = 0; gid = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); out.fill(0);
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const m = p.M;
      for (let y = p.ya; y <= p.yb; y++) {
        for (let x = p.xa; x <= p.xb; x++) {
          const i = y * size + x;
          if (dep[i] >= p.far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * hs;
          if (d <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (m !== ID) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
          const l = (nx * LX + ny * LY + nz * LZ) / LL;
          dep[i] = d; oid[i] = p.id;
          col[i] = r[l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    // 部品どうしの段差に濃い線、外周に輪郭線
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 3.5) { c = lin[j]; break; }
          }
          out[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) out[i] = OUT;
      }
    }
    for (const o of over) {
      const s = o[1];
      if (o[0] === 0) {
        const e = o[2], n = Math.max(Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(s[0] + (e[0] - s[0]) * k / n), y = Math.round(s[1] + (e[1] - s[1]) * k / n);
          if (seen(x, y, s[2] + (e[2] - s[2]) * k / n + o[4])) put(x, y, o[3]);
        }
      } else if (o[0] === 1) {
        const w = o[3], x0 = s[0] - (w >> 1), y0 = s[1] - (w >> 1), d = s[2] + o[5];
        if (o[4]) for (let j = 0; j < w; j++) for (let q = -1; q <= w; q += w + 1) {
          if (seen(x0 + q, y0 + j, d)) put(x0 + q, y0 + j, o[4]);
          if (seen(x0 + j, y0 + q, d)) put(x0 + j, y0 + q, o[4]);
        }
        for (let j = 0; j < w; j++) for (let q = 0; q < w; q++) if (seen(x0 + q, y0 + j, d)) put(x0 + q, y0 + j, o[2]);
      } else if (o[0] === 2) {
        const rows = o[2], w = rows[0].length, h = rows.length, x0 = s[0] - (w >> 1), y0 = s[1] - (h >> 1), d = s[2] + o[5];
        const on = (q, j) => j >= 0 && j < h && q >= 0 && q < w && rows[j][q] !== ".";
        for (let j = -1; j <= h; j++) for (let q = -1; q <= w; q++) {
          const x = x0 + q, y = y0 + j;
          if (on(q, j)) { if (seen(x, y, d)) put(x, y, o[3][rows[j][q]]); }
          else if (o[4] && (on(q - 1, j) || on(q + 1, j) || on(q, j - 1) || on(q, j + 1)) && seen(x, y, d)) put(x, y, o[4]);
        }
      } else {
        const r = o[2];
        put(s[0], s[1], WHITE);
        for (let k = 1; k <= r; k++) {
          const c = k === r ? o[3] : WHITE;
          put(s[0] - k, s[1], c); put(s[0] + k, s[1], c); put(s[0], s[1] - k, c); put(s[0], s[1] + k, c);
        }
      }
    }
  }

  const build = (function () {
    const navy = ramp("#27407c", 0.5), sole = ramp("#f6f4ec", 0.22), tread = ramp("#c9a06a"), lace = ramp("#a0602c"), inside = ramp("#c9925a"), dark = ramp("#5b3a2a", 0.55), red = ramp("#d8454a"), eye = ramp("#e8d9a8"), sea = ramp("#57bfe0", 0.3);
    const foot = [[-18, -6], [-15, -8.6], [-2, -8], [11, -8.8], [17, -6], [19.5, 0], [17, 6], [11, 8.8], [-2, 8], [-15, 8.6], [-18, 6], [-19.5, 0]];
    return function (t, S) {
      const shoe = (cx, cy, h) => {
        S.at([1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0, 0], [cx, cy, h], () => {
          S.prism("z", 0, 1.4, foot, tread);
          S.prism("z", 1.4, 5.4, foot, sole, (x, y, z) => (Math.abs(z - 3.8) < 0.55 ? red : sole));
          S.grp(() => {
            S.ell(8, 0, 5.4, 11, 7.8, 7, navy, (x, y, z) => (z < 5.4 ? null : navy));
            S.ell(-9, 0, 5.4, 9.4, 7.8, 10, navy, (x, y, z) => (z < 5.4 ? null : navy));
            S.box(0, 0, 8, 9, 7, 2.8, navy);
          });
          S.ell(-9.4, 0, 14.4, 6.6, 5, 1.4, inside, (x, y) => ((x + 9.4) * (x + 9.4) / 20 + y * y / 10 < 1 ? dark : inside));
          const ring = [];
          for (let i = 0; i <= 18; i++) { const a = i * TAU / 18; ring.push([-9 + Math.cos(a) * 7.6, Math.sin(a) * 6.2, 14.2]); }
          S.chain(ring, 1.1, 1.1, lace, 1.1);
          S.chain([[-2, 6.8, 11], [5, 7.8, 8], [12, 6.6, 8]], 0.8, 0.8, lace, 1);
          S.ell(2.5, 0, 12.4, 4.6, 3.8, 1.8, navy);
          for (const x of [0, 4]) {
            S.rod([x, -3.6, 13.6], [x, 3.6, 13.6], 0.8, 0.8, lace);
            S.ball([x, 4, 13], 1, eye);
          }
          S.chain([[2, 0, 14.6], [0, 4, 16], [-2, 2, 14.6]], 0.8, 0.8, lace, 0.8);
          S.chain([[2, 0, 14.6], [5, 3, 16], [7, 1, 14]], 0.8, 0.8, lace, 0.8);
        });
      };
      const h1 = 3.4 * Math.max(0, Math.sin(t / 24 * TAU)), h2 = 3.4 * Math.max(0, -Math.sin(t / 24 * TAU));
      shoe(2, -11, h1);
      shoe(-3, 11, h2);
      for (let i = 0; i < 3; i++) {
        const s = ((t + i * 16) % 48) / 48, x = -28 + s * 10, y = -18 + i * 3;
        const z = 26 + i * 4;
        S.path([[x, y + 6, z], [x + 3, y + 3, z + 1.6], [x + 6, y, z], [x + 9, y - 3, z + 1.6]], hx(i % 2 ? "#8fd6ee" : "#4fb4da"), 8);
      }
      S.tw(t, 10, [20, 14, 8]);
      S.tw(t, 34, [-6, -12, 18]);
    };
  })();

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = out.slice(); }
    out.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return canvas_deck_shoes_iso;
},
function(){
const amaretto_almond_milk_iso = (() => {
  // ほのかに香る真っ白なアーモンドミルク杯　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の各点から視線(1,1,1)で立体を調べ、面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 57.63, K = 0.904;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const memo = {};
  function hx(h) { return memo[h] || (memo[h] = pack(rgb(h))); }
  // 基準色から5段階の色を作る。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [46, 16, 58], L = [255, 249, 228];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#24172a"), WHITE = hx("#ffffff");

  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, x, y, z) { return [M[0] * x + M[1] * y + M[2] * z, M[3] * x + M[4] * y + M[5] * z, M[6] * x + M[7] * y + M[8] * z]; }

  let prims = [], over = [], M = ID, T = [0, 0, 0], nid = 0, gid = 0;
  function world(p) { const q = mv(M, p[0], p[1], p[2]); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  function scr(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1]) - 0.5), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]) - 0.5), w[0] + w[1] + w[2]]; }
  function add(o, x0, x1, y0, y1, z0, z1) {
    // 回転後の外接箱から、画面上で調べる範囲を決める
    const hx_ = (x1 - x0) / 2, hy_ = (y1 - y0) / 2, hz_ = (z1 - z0) / 2, mx = x0 + hx_, my = y0 + hy_, mz = z0 + hz_;
    const cx = M[0] * mx + M[1] * my + M[2] * mz + T[0], cy = M[3] * mx + M[4] * my + M[5] * mz + T[1], cz = M[6] * mx + M[7] * my + M[8] * mz + T[2];
    let ex, ey, ez, du, dv, df;
    if (o.k === 2 && hx_ === hy_ && hy_ === hz_) { du = hx_ * 1.415; dv = hx_ * 1.225; df = hx_ * 1.733; }
    else {
      ex = Math.abs(M[0]) * hx_ + Math.abs(M[1]) * hy_ + Math.abs(M[2]) * hz_;
      ey = Math.abs(M[3]) * hx_ + Math.abs(M[4]) * hy_ + Math.abs(M[5]) * hz_;
      ez = Math.abs(M[6]) * hx_ + Math.abs(M[7]) * hy_ + Math.abs(M[8]) * hz_;
      du = ex + ey; dv = du * 0.5 + ez; df = du + ez;
    }
    const sx = OX + K * (cx - cy), sy = OY + K * ((cx + cy) * 0.5 - cz);
    o.xa = Math.max(1, Math.floor(sx - K * du - 0.5)); o.xb = Math.min(size - 2, Math.ceil(sx + K * du - 0.5));
    o.ya = Math.max(1, Math.floor(sy - K * dv - 0.5)); o.yb = Math.min(size - 2, Math.ceil(sy + K * dv - 0.5));
    o.far = cx + cy + cz + df; o.M = M; o.T = T; o.id = gid || ++nid;
    prims.push(o);
  }

  const S = {
    // 点pivotを中心に回転Rをかけ、moveだけ動かした座標系で fn を描く
    at(R, pivot, move, fn) {
      const om = M, ot = T, p = pivot, v = move || [0, 0, 0], r = mv(R, p[0], p[1], p[2]);
      const t = [p[0] - r[0] + v[0], p[1] - r[1] + v[1], p[2] - r[2] + v[2]];
      T = world(t); M = mm(om, R); fn(); M = om; T = ot;
    },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    poly(planes, b, mat, pat) { add({ k: 0, pl: planes, mat, pat }, b[0], b[1], b[2], b[3], b[4], b[5]); },
    box(x, y, z, a, b, c, mat, pat) {
      S.poly([1, 0, 0, x + a, -1, 0, 0, a - x, 0, 1, 0, y + b, 0, -1, 0, b - y, 0, 0, 1, z + c, 0, 0, -1, c - z], [x - a, x + a, y - b, y + b, z - c, z + c], mat, pat);
    },
    // 凸多角形の押し出し。axis "z"はxy、"y"はxz、"x"はyz の点列
    prism(axis, u0, u1, pts, mat, pat) {
      const i = axis === "x" ? 1 : 0, j = axis === "z" ? 1 : 2, k = 3 - i - j, pl = [];
      let area = 0, a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
      for (let n = 0; n < pts.length; n++) { const p = pts[n], q = pts[(n + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
      for (let n = 0; n < pts.length; n++) {
        const p = pts[n], q = pts[(n + 1) % pts.length];
        const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, s = area > 0 ? 1 : -1;
        const nu = s * (q[1] - p[1]) / l, nv = -s * (q[0] - p[0]) / l, e = [0, 0, 0, nu * p[0] + nv * p[1]];
        e[i] = nu; e[j] = nv; pl.push(e[0], e[1], e[2], e[3]);
        a0 = Math.min(a0, p[0]); a1 = Math.max(a1, p[0]); b0 = Math.min(b0, p[1]); b1 = Math.max(b1, p[1]);
      }
      const hi = [0, 0, 0, u1], lo = [0, 0, 0, -u0];
      hi[k] = 1; lo[k] = -1;
      pl.push(hi[0], hi[1], hi[2], hi[3], lo[0], lo[1], lo[2], lo[3]);
      const bd = [0, 0, 0, 0, 0, 0];
      bd[i * 2] = a0; bd[i * 2 + 1] = a1; bd[j * 2] = b0; bd[j * 2 + 1] = b1; bd[k * 2] = u0; bd[k * 2 + 1] = u1;
      S.poly(pl, bd, mat, pat);
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat, inner) {
      const r = Math.max(r0, r1);
      add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], inner, mat, pat }, x - r, x + r, y - r, y + r, z0, z1);
    },
    // 2点を結ぶ円柱・円すい。patのzは始点からの距離
    rod(p, q, r0, r1, mat, pat) {
      const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], L = Math.hypot(dx, dy, dz);
      const R = mm(Rz(Math.atan2(dy, dx)), Ry(Math.acos(dz / L)));
      S.at(R, [0, 0, 0], p, () => S.cyl(0, 0, 0, L, r0, r1, mat, pat));
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add({ k: 2, c: [x, y, z], e: [rx, ry, rz], mat, pat }, x - rx, x + rx, y - ry, y + ry, z - rz, z + rz); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 点列に沿って球を並べる（ひも・管・毛束）
    chain(pts, r0, r1, mat, step) {
      let tot = 0; const seg = [];
      for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.7))));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat);
        }
      });
    },
    line(p, q, c, bias) { over.push([0, scr(p), scr(q), c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, bias); },
    // w×wの点。edge を指定すると周りに縁取り
    dot(p, c, w, edge, bias) { over.push([1, scr(p), c, w || 1, edge, bias === undefined ? 2 : bias]); },
    stamp(p, rows, pal, edge, bias) { over.push([2, scr(p), rows, pal, edge, bias === undefined ? 4 : bias]); },
    spark(p, r, c) { if (r >= 0) over.push([3, scr(p), r, c || hx("#ffe680")]); },
    // at コマ目から8コマだけ瞬く十字の光
    tw(t, at, p, c) { const u = (t - at + N) % N; if (u < 8) S.spark(p, [0, 1, 2, 3, 3, 2, 1, 0][u], c); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const m = p.M;
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    if (m !== ID) { // 回転した部品は視線を部品側の座標へ戻す
      const ax = X0 - p.T[0], ay = Y0 - p.T[1], az = -p.T[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = (m[2] + m[5] + m[8]) || 1e-9;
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(sa, za), hi = Math.min(sb, zb);
      if (hi < lo) return false;
      if (p.inner) {
        if (sa < za) return false;
        s = sa;
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = -x / l; hny = -y / l; hnz = 0;
      } else if (zb < sb) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) out[y * size + x] = c; }
  function seen(x, y, d) { const i = y * size + x; return !col[i] || dep[i] <= d; }
  function render(t) {
    prims = []; over = []; M = ID; T = [0, 0, 0]; nid = 0; gid = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); out.fill(0);
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const m = p.M;
      for (let y = p.ya; y <= p.yb; y++) {
        for (let x = p.xa; x <= p.xb; x++) {
          const i = y * size + x;
          if (dep[i] >= p.far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * hs;
          if (d <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (m !== ID) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
          const l = (nx * LX + ny * LY + nz * LZ) / LL;
          dep[i] = d; oid[i] = p.id;
          col[i] = r[l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    // 部品どうしの段差に濃い線、外周に輪郭線
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 3.5) { c = lin[j]; break; }
          }
          out[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) out[i] = OUT;
      }
    }
    for (const o of over) {
      const s = o[1];
      if (o[0] === 0) {
        const e = o[2], n = Math.max(Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(s[0] + (e[0] - s[0]) * k / n), y = Math.round(s[1] + (e[1] - s[1]) * k / n);
          if (seen(x, y, s[2] + (e[2] - s[2]) * k / n + o[4])) put(x, y, o[3]);
        }
      } else if (o[0] === 1) {
        const w = o[3], x0 = s[0] - (w >> 1), y0 = s[1] - (w >> 1), d = s[2] + o[5];
        if (o[4]) for (let j = 0; j < w; j++) for (let q = -1; q <= w; q += w + 1) {
          if (seen(x0 + q, y0 + j, d)) put(x0 + q, y0 + j, o[4]);
          if (seen(x0 + j, y0 + q, d)) put(x0 + j, y0 + q, o[4]);
        }
        for (let j = 0; j < w; j++) for (let q = 0; q < w; q++) if (seen(x0 + q, y0 + j, d)) put(x0 + q, y0 + j, o[2]);
      } else if (o[0] === 2) {
        const rows = o[2], w = rows[0].length, h = rows.length, x0 = s[0] - (w >> 1), y0 = s[1] - (h >> 1), d = s[2] + o[5];
        const on = (q, j) => j >= 0 && j < h && q >= 0 && q < w && rows[j][q] !== ".";
        for (let j = -1; j <= h; j++) for (let q = -1; q <= w; q++) {
          const x = x0 + q, y = y0 + j;
          if (on(q, j)) { if (seen(x, y, d)) put(x, y, o[3][rows[j][q]]); }
          else if (o[4] && (on(q - 1, j) || on(q + 1, j) || on(q, j - 1) || on(q, j + 1)) && seen(x, y, d)) put(x, y, o[4]);
        }
      } else {
        const r = o[2];
        put(s[0], s[1], WHITE);
        for (let k = 1; k <= r; k++) {
          const c = k === r ? o[3] : WHITE;
          put(s[0] - k, s[1], c); put(s[0] + k, s[1], c); put(s[0], s[1] - k, c); put(s[0], s[1] + k, c);
        }
      }
    }
  }

  const build = (function () {
    const milk = ramp("#f7f3e6", 0.24), glass = ramp("#a9d8ea", 0.3), rim = ramp("#e4f6fc", 0.22), base = ramp("#7fbdd6", 0.4), nut = ramp("#b8692f"), nutd = ramp("#8a471f"), coaster = ramp("#a9764a");
    const c0 = ramp("#e3d9c2", 0.2);
    return function (t, S) {
      const a = t / 48 * TAU * 2;
      S.cyl(0, 0, 0, 2, 19, 19, coaster, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.abs(Math.hypot(x, y) - 16) < 0.8 ? nutd : coaster));
      S.cyl(0, 0, 2, 7, 12.4, 13, base);
      S.cyl(0, 0, 7, 44, 13, 16, glass, null, true);
      const top = 33;
      S.cyl(0, 0, 7, top + 3, 12.8, 15, milk, (x, y, z) => {
        const surf = top + Math.sin(x * 0.28 + a) * 1.2 + Math.cos(y * 0.33 - a) * 0.8;
        return z > surf ? null : milk;
      });
      S.ell(0, 0, top - 1.6, 14.2, 14.2, 1.4, milk, (x, y, z) => {
        const r = Math.hypot(x, y), w = (r - t * 0.45 + 96) % 6;
        return w < 1.1 && r > 3 && r < 13 ? c0 : milk;
      });
      const ring = [];
      for (let i = 0; i <= 40; i++) { const q = i * TAU / 40; ring.push([Math.cos(q) * 16, Math.sin(q) * 16, 44]); }
      S.chain(ring, 0.9, 0.9, rim, 1.5);
      for (const q of [2.36 - 0.12, -0.78 + 0.1]) S.line([Math.cos(q) * 13, Math.sin(q) * 13, 7], [Math.cos(q) * 16, Math.sin(q) * 16, 44], hx("#6aa8c6"), 6);
      S.line([2.5, 14.2, 12], [3.2, 16.4, 39], hx("#ffffff"), 8);
      S.line([4, 13.9, 14], [4.4, 15.4, 30], hx("#ffffff"), 8);
      S.line([14, 2, 16], [15.4, 2.4, 30], hx("#dff4fb"), 8);
      const almond = (x, y, z, ang, lean) => S.at(Rz(ang), [x, y, z], null, () => {
        S.grp(() => {
          const pat = (u, v, w) => (w > z + 1.2 && Math.abs(((u - x) * 1.2 + (v - y) * 2.4 + 40) % 3.4) < 0.8 ? nutd : nut);
          S.ell(x, y, z, 6.4, 4.4, 2.9, nut, pat);
          S.rod([x + 4.4, y, z], [x + 8.4, y, z + lean], 2.4, 0.3, nut);
        });
      });
      almond(19, 9, 3.4, 0.5, 0);
      almond(9, 19, 3.4, 2.3, 0);
      almond(17, 18, 6, 1.2, 0.6);
      S.tw(t, 8, [-8, 14, 42]);
      S.tw(t, 30, [6, -4, top]);
    };
  })();

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = out.slice(); }
    out.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return amaretto_almond_milk_iso;
},
function(){
const wooden_ship_wheel_mirror_iso = (() => {
  // 舵輪の枠に丸鏡を嵌めた海辺の壁掛け飾り　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の各点から視線(1,1,1)で立体を調べ、面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 70, K = 1;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const memo = {};
  function hx(h) { return memo[h] || (memo[h] = pack(rgb(h))); }
  // 基準色から5段階の色を作る。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [46, 16, 58], L = [255, 249, 228];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#24172a"), WHITE = hx("#ffffff");

  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, x, y, z) { return [M[0] * x + M[1] * y + M[2] * z, M[3] * x + M[4] * y + M[5] * z, M[6] * x + M[7] * y + M[8] * z]; }

  let prims = [], over = [], M = ID, T = [0, 0, 0], nid = 0, gid = 0;
  function world(p) { const q = mv(M, p[0], p[1], p[2]); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  function scr(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1]) - 0.5), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]) - 0.5), w[0] + w[1] + w[2]]; }
  function add(o, x0, x1, y0, y1, z0, z1) {
    // 回転後の外接箱から、画面上で調べる範囲を決める
    const hx_ = (x1 - x0) / 2, hy_ = (y1 - y0) / 2, hz_ = (z1 - z0) / 2, mx = x0 + hx_, my = y0 + hy_, mz = z0 + hz_;
    const cx = M[0] * mx + M[1] * my + M[2] * mz + T[0], cy = M[3] * mx + M[4] * my + M[5] * mz + T[1], cz = M[6] * mx + M[7] * my + M[8] * mz + T[2];
    let ex, ey, ez, du, dv, df;
    if (o.k === 2 && hx_ === hy_ && hy_ === hz_) { du = hx_ * 1.415; dv = hx_ * 1.225; df = hx_ * 1.733; }
    else {
      ex = Math.abs(M[0]) * hx_ + Math.abs(M[1]) * hy_ + Math.abs(M[2]) * hz_;
      ey = Math.abs(M[3]) * hx_ + Math.abs(M[4]) * hy_ + Math.abs(M[5]) * hz_;
      ez = Math.abs(M[6]) * hx_ + Math.abs(M[7]) * hy_ + Math.abs(M[8]) * hz_;
      du = ex + ey; dv = du * 0.5 + ez; df = du + ez;
    }
    const sx = OX + K * (cx - cy), sy = OY + K * ((cx + cy) * 0.5 - cz);
    o.xa = Math.max(1, Math.floor(sx - K * du - 0.5)); o.xb = Math.min(size - 2, Math.ceil(sx + K * du - 0.5));
    o.ya = Math.max(1, Math.floor(sy - K * dv - 0.5)); o.yb = Math.min(size - 2, Math.ceil(sy + K * dv - 0.5));
    o.far = cx + cy + cz + df; o.M = M; o.T = T; o.id = gid || ++nid;
    prims.push(o);
  }

  const S = {
    // 点pivotを中心に回転Rをかけ、moveだけ動かした座標系で fn を描く
    at(R, pivot, move, fn) {
      const om = M, ot = T, p = pivot, v = move || [0, 0, 0], r = mv(R, p[0], p[1], p[2]);
      const t = [p[0] - r[0] + v[0], p[1] - r[1] + v[1], p[2] - r[2] + v[2]];
      T = world(t); M = mm(om, R); fn(); M = om; T = ot;
    },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    poly(planes, b, mat, pat) { add({ k: 0, pl: planes, mat, pat }, b[0], b[1], b[2], b[3], b[4], b[5]); },
    box(x, y, z, a, b, c, mat, pat) {
      S.poly([1, 0, 0, x + a, -1, 0, 0, a - x, 0, 1, 0, y + b, 0, -1, 0, b - y, 0, 0, 1, z + c, 0, 0, -1, c - z], [x - a, x + a, y - b, y + b, z - c, z + c], mat, pat);
    },
    // 凸多角形の押し出し。axis "z"はxy、"y"はxz、"x"はyz の点列
    prism(axis, u0, u1, pts, mat, pat) {
      const i = axis === "x" ? 1 : 0, j = axis === "z" ? 1 : 2, k = 3 - i - j, pl = [];
      let area = 0, a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
      for (let n = 0; n < pts.length; n++) { const p = pts[n], q = pts[(n + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
      for (let n = 0; n < pts.length; n++) {
        const p = pts[n], q = pts[(n + 1) % pts.length];
        const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, s = area > 0 ? 1 : -1;
        const nu = s * (q[1] - p[1]) / l, nv = -s * (q[0] - p[0]) / l, e = [0, 0, 0, nu * p[0] + nv * p[1]];
        e[i] = nu; e[j] = nv; pl.push(e[0], e[1], e[2], e[3]);
        a0 = Math.min(a0, p[0]); a1 = Math.max(a1, p[0]); b0 = Math.min(b0, p[1]); b1 = Math.max(b1, p[1]);
      }
      const hi = [0, 0, 0, u1], lo = [0, 0, 0, -u0];
      hi[k] = 1; lo[k] = -1;
      pl.push(hi[0], hi[1], hi[2], hi[3], lo[0], lo[1], lo[2], lo[3]);
      const bd = [0, 0, 0, 0, 0, 0];
      bd[i * 2] = a0; bd[i * 2 + 1] = a1; bd[j * 2] = b0; bd[j * 2 + 1] = b1; bd[k * 2] = u0; bd[k * 2 + 1] = u1;
      S.poly(pl, bd, mat, pat);
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat, inner) {
      const r = Math.max(r0, r1);
      add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], inner, mat, pat }, x - r, x + r, y - r, y + r, z0, z1);
    },
    // 2点を結ぶ円柱・円すい。patのzは始点からの距離
    rod(p, q, r0, r1, mat, pat) {
      const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], L = Math.hypot(dx, dy, dz);
      const R = mm(Rz(Math.atan2(dy, dx)), Ry(Math.acos(dz / L)));
      S.at(R, [0, 0, 0], p, () => S.cyl(0, 0, 0, L, r0, r1, mat, pat));
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add({ k: 2, c: [x, y, z], e: [rx, ry, rz], mat, pat }, x - rx, x + rx, y - ry, y + ry, z - rz, z + rz); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 点列に沿って球を並べる（ひも・管・毛束）
    chain(pts, r0, r1, mat, step) {
      let tot = 0; const seg = [];
      for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.7))));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat);
        }
      });
    },
    line(p, q, c, bias) { over.push([0, scr(p), scr(q), c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, bias); },
    // w×wの点。edge を指定すると周りに縁取り
    dot(p, c, w, edge, bias) { over.push([1, scr(p), c, w || 1, edge, bias === undefined ? 2 : bias]); },
    stamp(p, rows, pal, edge, bias) { over.push([2, scr(p), rows, pal, edge, bias === undefined ? 4 : bias]); },
    spark(p, r, c) { if (r >= 0) over.push([3, scr(p), r, c || hx("#ffe680")]); },
    // at コマ目から8コマだけ瞬く十字の光
    tw(t, at, p, c) { const u = (t - at + N) % N; if (u < 8) S.spark(p, [0, 1, 2, 3, 3, 2, 1, 0][u], c); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const m = p.M;
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    if (m !== ID) { // 回転した部品は視線を部品側の座標へ戻す
      const ax = X0 - p.T[0], ay = Y0 - p.T[1], az = -p.T[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = (m[2] + m[5] + m[8]) || 1e-9;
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(sa, za), hi = Math.min(sb, zb);
      if (hi < lo) return false;
      if (p.inner) {
        if (sa < za) return false;
        s = sa;
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = -x / l; hny = -y / l; hnz = 0;
      } else if (zb < sb) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) out[y * size + x] = c; }
  function seen(x, y, d) { const i = y * size + x; return !col[i] || dep[i] <= d; }
  function render(t) {
    prims = []; over = []; M = ID; T = [0, 0, 0]; nid = 0; gid = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); out.fill(0);
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const m = p.M;
      for (let y = p.ya; y <= p.yb; y++) {
        for (let x = p.xa; x <= p.xb; x++) {
          const i = y * size + x;
          if (dep[i] >= p.far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * hs;
          if (d <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (m !== ID) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
          const l = (nx * LX + ny * LY + nz * LZ) / LL;
          dep[i] = d; oid[i] = p.id;
          col[i] = r[l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    // 部品どうしの段差に濃い線、外周に輪郭線
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 3.5) { c = lin[j]; break; }
          }
          out[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) out[i] = OUT;
      }
    }
    for (const o of over) {
      const s = o[1];
      if (o[0] === 0) {
        const e = o[2], n = Math.max(Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(s[0] + (e[0] - s[0]) * k / n), y = Math.round(s[1] + (e[1] - s[1]) * k / n);
          if (seen(x, y, s[2] + (e[2] - s[2]) * k / n + o[4])) put(x, y, o[3]);
        }
      } else if (o[0] === 1) {
        const w = o[3], x0 = s[0] - (w >> 1), y0 = s[1] - (w >> 1), d = s[2] + o[5];
        if (o[4]) for (let j = 0; j < w; j++) for (let q = -1; q <= w; q += w + 1) {
          if (seen(x0 + q, y0 + j, d)) put(x0 + q, y0 + j, o[4]);
          if (seen(x0 + j, y0 + q, d)) put(x0 + j, y0 + q, o[4]);
        }
        for (let j = 0; j < w; j++) for (let q = 0; q < w; q++) if (seen(x0 + q, y0 + j, d)) put(x0 + q, y0 + j, o[2]);
      } else if (o[0] === 2) {
        const rows = o[2], w = rows[0].length, h = rows.length, x0 = s[0] - (w >> 1), y0 = s[1] - (h >> 1), d = s[2] + o[5];
        const on = (q, j) => j >= 0 && j < h && q >= 0 && q < w && rows[j][q] !== ".";
        for (let j = -1; j <= h; j++) for (let q = -1; q <= w; q++) {
          const x = x0 + q, y = y0 + j;
          if (on(q, j)) { if (seen(x, y, d)) put(x, y, o[3][rows[j][q]]); }
          else if (o[4] && (on(q - 1, j) || on(q + 1, j) || on(q, j - 1) || on(q, j + 1)) && seen(x, y, d)) put(x, y, o[4]);
        }
      } else {
        const r = o[2];
        put(s[0], s[1], WHITE);
        for (let k = 1; k <= r; k++) {
          const c = k === r ? o[3] : WHITE;
          put(s[0] - k, s[1], c); put(s[0] + k, s[1], c); put(s[0], s[1] - k, c); put(s[0], s[1] + k, c);
        }
      }
    }
  }

  const build = (function () {
    const wood = ramp("#a9622a"), light = ramp("#c9843c"), dark = ramp("#70401f"), brass = ramp("#efc04a"), sky = ramp("#8fd3f0", 0.3), sea = ramp("#3f96c8", 0.4), foam = ramp("#e9f8ff", 0.2);
    return function (t, S) {
      const C = 30;
      const at = (r, a, y) => [Math.cos(a) * r, y || 0, C + Math.sin(a) * r];
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8 + TAU / 16 * 0;
        S.rod(at(17, a), at(23.5, a), 1.7, 1.7, wood);
        S.rod(at(21.5, a), at(27, a), 2.4, 2.8, light);
        S.ball(at(27.6, a), 2.9, light);
        S.rod(at(23, a), at(24, a), 3, 3, brass);
      }
      for (let i = 0; i < 24; i++) {
        const a = i * TAU / 24, b = (i + 1) * TAU / 24;
        const q = [[13, a], [19, a], [19, b], [13, b]].map(p => { const w = at(p[0], p[1]); return [w[0], w[2]]; });
        S.grp(() => S.prism("y", -2.6, 2.6, q, i % 3 === 0 ? dark : wood));
      }
      const ring = [];
      for (let i = 0; i <= 32; i++) ring.push(at(18.6, i * TAU / 32, 2.4));
      S.chain(ring, 1.1, 1.1, light, 1.2);
      for (let i = 0; i < 8; i++) S.ball(at(16, (i + 0.5) * TAU / 8, 3), 1.3, brass);
      const sweep = -30 + (t / 48) * 80;
      S.prism("y", -0.5, 1.4, Array.from({ length: 28 }, (_, i) => { const w = at(13.4, i * TAU / 28); return [w[0], w[2]]; }), sky, (x, y, z) => {
        const d = x + (z - C) * 0.8 - sweep + 14;
        if (Math.abs(d) < 1.8) return foam;
        if (Math.abs(d - 4.6) < 0.8) return foam;
        const wave = C - 2 + Math.sin(x * 0.55 + t / 48 * TAU * 2) * 1.4;
        if (z < wave) return Math.abs(z - wave + 1) < 0.7 || Math.abs(z - (wave - 6 + Math.sin(x * 0.7) * 0.6)) < 0.6 ? foam : sea;
        return sky;
      });
      const rim = [];
      for (let i = 0; i <= 32; i++) rim.push(at(13.2, i * TAU / 32, 1.8));
      S.chain(rim, 0.9, 0.9, brass, 1);
      S.line(at(9, 2.6, 2), at(9, 2.0, 2), hx("#ffffff"), 3);
      S.tw(t, 12, at(10, 0.8, 3));
      S.tw(t, 34, at(19, 3.9, 4));
    };
  })();

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = out.slice(); }
    out.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_ship_wheel_mirror_iso;
},
function(){
const corrugated_zinc_sheet_iso = (() => {
  // 銀色に波打つレトロなトタン波板パネル　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の各点から視線(1,1,1)で立体を調べ、面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 57.77, K = 0.846;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const memo = {};
  function hx(h) { return memo[h] || (memo[h] = pack(rgb(h))); }
  // 基準色から5段階の色を作る。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [46, 16, 58], L = [255, 249, 228];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#24172a"), WHITE = hx("#ffffff");

  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, x, y, z) { return [M[0] * x + M[1] * y + M[2] * z, M[3] * x + M[4] * y + M[5] * z, M[6] * x + M[7] * y + M[8] * z]; }

  let prims = [], over = [], M = ID, T = [0, 0, 0], nid = 0, gid = 0;
  function world(p) { const q = mv(M, p[0], p[1], p[2]); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  function scr(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1]) - 0.5), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]) - 0.5), w[0] + w[1] + w[2]]; }
  function add(o, x0, x1, y0, y1, z0, z1) {
    // 回転後の外接箱から、画面上で調べる範囲を決める
    const hx_ = (x1 - x0) / 2, hy_ = (y1 - y0) / 2, hz_ = (z1 - z0) / 2, mx = x0 + hx_, my = y0 + hy_, mz = z0 + hz_;
    const cx = M[0] * mx + M[1] * my + M[2] * mz + T[0], cy = M[3] * mx + M[4] * my + M[5] * mz + T[1], cz = M[6] * mx + M[7] * my + M[8] * mz + T[2];
    let ex, ey, ez, du, dv, df;
    if (o.k === 2 && hx_ === hy_ && hy_ === hz_) { du = hx_ * 1.415; dv = hx_ * 1.225; df = hx_ * 1.733; }
    else {
      ex = Math.abs(M[0]) * hx_ + Math.abs(M[1]) * hy_ + Math.abs(M[2]) * hz_;
      ey = Math.abs(M[3]) * hx_ + Math.abs(M[4]) * hy_ + Math.abs(M[5]) * hz_;
      ez = Math.abs(M[6]) * hx_ + Math.abs(M[7]) * hy_ + Math.abs(M[8]) * hz_;
      du = ex + ey; dv = du * 0.5 + ez; df = du + ez;
    }
    const sx = OX + K * (cx - cy), sy = OY + K * ((cx + cy) * 0.5 - cz);
    o.xa = Math.max(1, Math.floor(sx - K * du - 0.5)); o.xb = Math.min(size - 2, Math.ceil(sx + K * du - 0.5));
    o.ya = Math.max(1, Math.floor(sy - K * dv - 0.5)); o.yb = Math.min(size - 2, Math.ceil(sy + K * dv - 0.5));
    o.far = cx + cy + cz + df; o.M = M; o.T = T; o.id = gid || ++nid;
    prims.push(o);
  }

  const S = {
    // 点pivotを中心に回転Rをかけ、moveだけ動かした座標系で fn を描く
    at(R, pivot, move, fn) {
      const om = M, ot = T, p = pivot, v = move || [0, 0, 0], r = mv(R, p[0], p[1], p[2]);
      const t = [p[0] - r[0] + v[0], p[1] - r[1] + v[1], p[2] - r[2] + v[2]];
      T = world(t); M = mm(om, R); fn(); M = om; T = ot;
    },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    poly(planes, b, mat, pat) { add({ k: 0, pl: planes, mat, pat }, b[0], b[1], b[2], b[3], b[4], b[5]); },
    box(x, y, z, a, b, c, mat, pat) {
      S.poly([1, 0, 0, x + a, -1, 0, 0, a - x, 0, 1, 0, y + b, 0, -1, 0, b - y, 0, 0, 1, z + c, 0, 0, -1, c - z], [x - a, x + a, y - b, y + b, z - c, z + c], mat, pat);
    },
    // 凸多角形の押し出し。axis "z"はxy、"y"はxz、"x"はyz の点列
    prism(axis, u0, u1, pts, mat, pat) {
      const i = axis === "x" ? 1 : 0, j = axis === "z" ? 1 : 2, k = 3 - i - j, pl = [];
      let area = 0, a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
      for (let n = 0; n < pts.length; n++) { const p = pts[n], q = pts[(n + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
      for (let n = 0; n < pts.length; n++) {
        const p = pts[n], q = pts[(n + 1) % pts.length];
        const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, s = area > 0 ? 1 : -1;
        const nu = s * (q[1] - p[1]) / l, nv = -s * (q[0] - p[0]) / l, e = [0, 0, 0, nu * p[0] + nv * p[1]];
        e[i] = nu; e[j] = nv; pl.push(e[0], e[1], e[2], e[3]);
        a0 = Math.min(a0, p[0]); a1 = Math.max(a1, p[0]); b0 = Math.min(b0, p[1]); b1 = Math.max(b1, p[1]);
      }
      const hi = [0, 0, 0, u1], lo = [0, 0, 0, -u0];
      hi[k] = 1; lo[k] = -1;
      pl.push(hi[0], hi[1], hi[2], hi[3], lo[0], lo[1], lo[2], lo[3]);
      const bd = [0, 0, 0, 0, 0, 0];
      bd[i * 2] = a0; bd[i * 2 + 1] = a1; bd[j * 2] = b0; bd[j * 2 + 1] = b1; bd[k * 2] = u0; bd[k * 2 + 1] = u1;
      S.poly(pl, bd, mat, pat);
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat, inner) {
      const r = Math.max(r0, r1);
      add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], inner, mat, pat }, x - r, x + r, y - r, y + r, z0, z1);
    },
    // 2点を結ぶ円柱・円すい。patのzは始点からの距離
    rod(p, q, r0, r1, mat, pat) {
      const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], L = Math.hypot(dx, dy, dz);
      const R = mm(Rz(Math.atan2(dy, dx)), Ry(Math.acos(dz / L)));
      S.at(R, [0, 0, 0], p, () => S.cyl(0, 0, 0, L, r0, r1, mat, pat));
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add({ k: 2, c: [x, y, z], e: [rx, ry, rz], mat, pat }, x - rx, x + rx, y - ry, y + ry, z - rz, z + rz); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 点列に沿って球を並べる（ひも・管・毛束）
    chain(pts, r0, r1, mat, step) {
      let tot = 0; const seg = [];
      for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.7))));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat);
        }
      });
    },
    line(p, q, c, bias) { over.push([0, scr(p), scr(q), c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, bias); },
    // w×wの点。edge を指定すると周りに縁取り
    dot(p, c, w, edge, bias) { over.push([1, scr(p), c, w || 1, edge, bias === undefined ? 2 : bias]); },
    stamp(p, rows, pal, edge, bias) { over.push([2, scr(p), rows, pal, edge, bias === undefined ? 4 : bias]); },
    spark(p, r, c) { if (r >= 0) over.push([3, scr(p), r, c || hx("#ffe680")]); },
    // at コマ目から8コマだけ瞬く十字の光
    tw(t, at, p, c) { const u = (t - at + N) % N; if (u < 8) S.spark(p, [0, 1, 2, 3, 3, 2, 1, 0][u], c); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const m = p.M;
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    if (m !== ID) { // 回転した部品は視線を部品側の座標へ戻す
      const ax = X0 - p.T[0], ay = Y0 - p.T[1], az = -p.T[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = (m[2] + m[5] + m[8]) || 1e-9;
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(sa, za), hi = Math.min(sb, zb);
      if (hi < lo) return false;
      if (p.inner) {
        if (sa < za) return false;
        s = sa;
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = -x / l; hny = -y / l; hnz = 0;
      } else if (zb < sb) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) out[y * size + x] = c; }
  function seen(x, y, d) { const i = y * size + x; return !col[i] || dep[i] <= d; }
  function render(t) {
    prims = []; over = []; M = ID; T = [0, 0, 0]; nid = 0; gid = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); out.fill(0);
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const m = p.M;
      for (let y = p.ya; y <= p.yb; y++) {
        for (let x = p.xa; x <= p.xb; x++) {
          const i = y * size + x;
          if (dep[i] >= p.far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * hs;
          if (d <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (m !== ID) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
          const l = (nx * LX + ny * LY + nz * LZ) / LL;
          dep[i] = d; oid[i] = p.id;
          col[i] = r[l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    // 部品どうしの段差に濃い線、外周に輪郭線
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 3.5) { c = lin[j]; break; }
          }
          out[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) out[i] = OUT;
      }
    }
    for (const o of over) {
      const s = o[1];
      if (o[0] === 0) {
        const e = o[2], n = Math.max(Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(s[0] + (e[0] - s[0]) * k / n), y = Math.round(s[1] + (e[1] - s[1]) * k / n);
          if (seen(x, y, s[2] + (e[2] - s[2]) * k / n + o[4])) put(x, y, o[3]);
        }
      } else if (o[0] === 1) {
        const w = o[3], x0 = s[0] - (w >> 1), y0 = s[1] - (w >> 1), d = s[2] + o[5];
        if (o[4]) for (let j = 0; j < w; j++) for (let q = -1; q <= w; q += w + 1) {
          if (seen(x0 + q, y0 + j, d)) put(x0 + q, y0 + j, o[4]);
          if (seen(x0 + j, y0 + q, d)) put(x0 + j, y0 + q, o[4]);
        }
        for (let j = 0; j < w; j++) for (let q = 0; q < w; q++) if (seen(x0 + q, y0 + j, d)) put(x0 + q, y0 + j, o[2]);
      } else if (o[0] === 2) {
        const rows = o[2], w = rows[0].length, h = rows.length, x0 = s[0] - (w >> 1), y0 = s[1] - (h >> 1), d = s[2] + o[5];
        const on = (q, j) => j >= 0 && j < h && q >= 0 && q < w && rows[j][q] !== ".";
        for (let j = -1; j <= h; j++) for (let q = -1; q <= w; q++) {
          const x = x0 + q, y = y0 + j;
          if (on(q, j)) { if (seen(x, y, d)) put(x, y, o[3][rows[j][q]]); }
          else if (o[4] && (on(q - 1, j) || on(q + 1, j) || on(q, j - 1) || on(q, j + 1)) && seen(x, y, d)) put(x, y, o[4]);
        }
      } else {
        const r = o[2];
        put(s[0], s[1], WHITE);
        for (let k = 1; k <= r; k++) {
          const c = k === r ? o[3] : WHITE;
          put(s[0] - k, s[1], c); put(s[0] + k, s[1], c); put(s[0], s[1] - k, c); put(s[0], s[1] + k, c);
        }
      }
    }
  }

  const build = (function () {
    const shine = flat("#ffffff"), zinc = ramp("#a7b4c8", 0.55), lite = ramp("#dfe8f6", 0.35), fleck = ramp("#bcc8da", 0.45), screw = ramp("#6c7490", 0.55), rust = ramp("#a9765a"), board = ramp("#8a6446", 0.55);
    return function (t, S) {
      S.box(0, 0, 1.2, 29, 8, 1.2, board);
      const sweep = -30 + (t / 48) * 66;
      S.grp(() => {
        for (let i = 0; i < 8; i++) {
          const x = -22.4 + i * 6.4;
          const pat = (u, v, w) => {
            if (Math.abs(u + v * 0.2 - sweep - (w - 24) * 0.12) < 2) return shine;
            const h = ((Math.floor((u + 60) / 2.2) * 37 + Math.floor((w + (u > x ? 3 : 0)) / 3.4) * 91) % 13 + 13) % 13;
            const f = (u - x - (v - u + x) * 0) / 3.4;
            if (h === 1 && w < 9) return rust;
            if (f > -0.62 && f < -0.12) return lite;
            if (f > 0.55) return screw;
            return h === 0 ? fleck : zinc;
          };
          S.cyl(x, 0, 2.4, 46 + (i % 2) * 0.01, 3.4, 3.4, zinc, pat);
          S.box(x + 3.2, -2.2, 23.4, 1.7, 0.8, 21, screw);
        }
      });
      for (let i = 0; i < 8; i += 2) {
        const x = -22.4 + i * 6.4;
        for (const z of [7, 40]) {
          S.ell(x, 3.6, z, 1.6, 1, 1.6, screw);
          S.dot([x - 0.6, 5, z + 0.8], hx("#ffffff"), 1, null, 3);
        }
      }
      S.spark([sweep * 0.8 - 1, 3.6, 38 - (t % 24) * 0.3], sweep > -21 && sweep < 24 ? 2 : -1, hx("#cfe4ff"));
      S.tw(t, 6, [-20, 4, 45]);
      S.tw(t, 30, [18, 4, 14]);
    };
  })();

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = out.slice(); }
    out.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return corrugated_zinc_sheet_iso;
},
function(){
const valiha_bamboo_tube_iso = (() => {
  // 竹筒の周囲に弦を張ったマダガスカルのヴァリハ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の各点から視線(1,1,1)で立体を調べ、面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40.84, OY = 57.68, K = 0.842;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);
  const cache = [];

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const memo = {};
  function hx(h) { return memo[h] || (memo[h] = pack(rgb(h))); }
  // 基準色から5段階の色を作る。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [46, 16, 58], L = [255, 249, 228];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#24172a"), WHITE = hx("#ffffff");

  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, x, y, z) { return [M[0] * x + M[1] * y + M[2] * z, M[3] * x + M[4] * y + M[5] * z, M[6] * x + M[7] * y + M[8] * z]; }

  let prims = [], over = [], M = ID, T = [0, 0, 0], nid = 0, gid = 0;
  function world(p) { const q = mv(M, p[0], p[1], p[2]); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  function scr(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1]) - 0.5), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]) - 0.5), w[0] + w[1] + w[2]]; }
  function add(o, x0, x1, y0, y1, z0, z1) {
    // 回転後の外接箱から、画面上で調べる範囲を決める
    const hx_ = (x1 - x0) / 2, hy_ = (y1 - y0) / 2, hz_ = (z1 - z0) / 2, mx = x0 + hx_, my = y0 + hy_, mz = z0 + hz_;
    const cx = M[0] * mx + M[1] * my + M[2] * mz + T[0], cy = M[3] * mx + M[4] * my + M[5] * mz + T[1], cz = M[6] * mx + M[7] * my + M[8] * mz + T[2];
    let ex, ey, ez, du, dv, df;
    if (o.k === 2 && hx_ === hy_ && hy_ === hz_) { du = hx_ * 1.415; dv = hx_ * 1.225; df = hx_ * 1.733; }
    else {
      ex = Math.abs(M[0]) * hx_ + Math.abs(M[1]) * hy_ + Math.abs(M[2]) * hz_;
      ey = Math.abs(M[3]) * hx_ + Math.abs(M[4]) * hy_ + Math.abs(M[5]) * hz_;
      ez = Math.abs(M[6]) * hx_ + Math.abs(M[7]) * hy_ + Math.abs(M[8]) * hz_;
      du = ex + ey; dv = du * 0.5 + ez; df = du + ez;
    }
    const sx = OX + K * (cx - cy), sy = OY + K * ((cx + cy) * 0.5 - cz);
    o.xa = Math.max(1, Math.floor(sx - K * du - 0.5)); o.xb = Math.min(size - 2, Math.ceil(sx + K * du - 0.5));
    o.ya = Math.max(1, Math.floor(sy - K * dv - 0.5)); o.yb = Math.min(size - 2, Math.ceil(sy + K * dv - 0.5));
    o.far = cx + cy + cz + df; o.M = M; o.T = T; o.id = gid || ++nid;
    prims.push(o);
  }

  const S = {
    // 点pivotを中心に回転Rをかけ、moveだけ動かした座標系で fn を描く
    at(R, pivot, move, fn) {
      const om = M, ot = T, p = pivot, v = move || [0, 0, 0], r = mv(R, p[0], p[1], p[2]);
      const t = [p[0] - r[0] + v[0], p[1] - r[1] + v[1], p[2] - r[2] + v[2]];
      T = world(t); M = mm(om, R); fn(); M = om; T = ot;
    },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    poly(planes, b, mat, pat) { add({ k: 0, pl: planes, mat, pat }, b[0], b[1], b[2], b[3], b[4], b[5]); },
    box(x, y, z, a, b, c, mat, pat) {
      S.poly([1, 0, 0, x + a, -1, 0, 0, a - x, 0, 1, 0, y + b, 0, -1, 0, b - y, 0, 0, 1, z + c, 0, 0, -1, c - z], [x - a, x + a, y - b, y + b, z - c, z + c], mat, pat);
    },
    // 凸多角形の押し出し。axis "z"はxy、"y"はxz、"x"はyz の点列
    prism(axis, u0, u1, pts, mat, pat) {
      const i = axis === "x" ? 1 : 0, j = axis === "z" ? 1 : 2, k = 3 - i - j, pl = [];
      let area = 0, a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
      for (let n = 0; n < pts.length; n++) { const p = pts[n], q = pts[(n + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
      for (let n = 0; n < pts.length; n++) {
        const p = pts[n], q = pts[(n + 1) % pts.length];
        const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, s = area > 0 ? 1 : -1;
        const nu = s * (q[1] - p[1]) / l, nv = -s * (q[0] - p[0]) / l, e = [0, 0, 0, nu * p[0] + nv * p[1]];
        e[i] = nu; e[j] = nv; pl.push(e[0], e[1], e[2], e[3]);
        a0 = Math.min(a0, p[0]); a1 = Math.max(a1, p[0]); b0 = Math.min(b0, p[1]); b1 = Math.max(b1, p[1]);
      }
      const hi = [0, 0, 0, u1], lo = [0, 0, 0, -u0];
      hi[k] = 1; lo[k] = -1;
      pl.push(hi[0], hi[1], hi[2], hi[3], lo[0], lo[1], lo[2], lo[3]);
      const bd = [0, 0, 0, 0, 0, 0];
      bd[i * 2] = a0; bd[i * 2 + 1] = a1; bd[j * 2] = b0; bd[j * 2 + 1] = b1; bd[k * 2] = u0; bd[k * 2 + 1] = u1;
      S.poly(pl, bd, mat, pat);
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat, inner) {
      const r = Math.max(r0, r1);
      add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], inner, mat, pat }, x - r, x + r, y - r, y + r, z0, z1);
    },
    // 2点を結ぶ円柱・円すい。patのzは始点からの距離
    rod(p, q, r0, r1, mat, pat) {
      const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], L = Math.hypot(dx, dy, dz);
      const R = mm(Rz(Math.atan2(dy, dx)), Ry(Math.acos(dz / L)));
      S.at(R, [0, 0, 0], p, () => S.cyl(0, 0, 0, L, r0, r1, mat, pat));
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add({ k: 2, c: [x, y, z], e: [rx, ry, rz], mat, pat }, x - rx, x + rx, y - ry, y + ry, z - rz, z + rz); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 点列に沿って球を並べる（ひも・管・毛束）
    chain(pts, r0, r1, mat, step) {
      let tot = 0; const seg = [];
      for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / (step || Math.max(0.7, Math.min(r0, r1) * 0.7))));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat);
        }
      });
    },
    line(p, q, c, bias) { over.push([0, scr(p), scr(q), c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, bias); },
    // w×wの点。edge を指定すると周りに縁取り
    dot(p, c, w, edge, bias) { over.push([1, scr(p), c, w || 1, edge, bias === undefined ? 2 : bias]); },
    stamp(p, rows, pal, edge, bias) { over.push([2, scr(p), rows, pal, edge, bias === undefined ? 4 : bias]); },
    spark(p, r, c) { if (r >= 0) over.push([3, scr(p), r, c || hx("#ffe680")]); },
    // at コマ目から8コマだけ瞬く十字の光
    tw(t, at, p, c) { const u = (t - at + N) % N; if (u < 8) S.spark(p, [0, 1, 2, 3, 3, 2, 1, 0][u], c); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const m = p.M;
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    if (m !== ID) { // 回転した部品は視線を部品側の座標へ戻す
      const ax = X0 - p.T[0], ay = Y0 - p.T[1], az = -p.T[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = (m[2] + m[5] + m[8]) || 1e-9;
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = Math.min((-B - sq) / A, (-B + sq) / A), sb = Math.max((-B - sq) / A, (-B + sq) / A);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(sa, za), hi = Math.min(sb, zb);
      if (hi < lo) return false;
      if (p.inner) {
        if (sa < za) return false;
        s = sa;
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = -x / l; hny = -y / l; hnz = 0;
      } else if (zb < sb) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) out[y * size + x] = c; }
  function seen(x, y, d) { const i = y * size + x; return !col[i] || dep[i] <= d; }
  function render(t) {
    prims = []; over = []; M = ID; T = [0, 0, 0]; nid = 0; gid = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); out.fill(0);
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const m = p.M;
      for (let y = p.ya; y <= p.yb; y++) {
        for (let x = p.xa; x <= p.xb; x++) {
          const i = y * size + x;
          if (dep[i] >= p.far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * hs;
          if (d <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (m !== ID) { nx = m[0] * hnx + m[1] * hny + m[2] * hnz; ny = m[3] * hnx + m[4] * hny + m[5] * hnz; nz = m[6] * hnx + m[7] * hny + m[8] * hnz; }
          const l = (nx * LX + ny * LY + nz * LZ) / LL;
          dep[i] = d; oid[i] = p.id;
          col[i] = r[l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    // 部品どうしの段差に濃い線、外周に輪郭線
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 3.5) { c = lin[j]; break; }
          }
          out[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) out[i] = OUT;
      }
    }
    for (const o of over) {
      const s = o[1];
      if (o[0] === 0) {
        const e = o[2], n = Math.max(Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(s[0] + (e[0] - s[0]) * k / n), y = Math.round(s[1] + (e[1] - s[1]) * k / n);
          if (seen(x, y, s[2] + (e[2] - s[2]) * k / n + o[4])) put(x, y, o[3]);
        }
      } else if (o[0] === 1) {
        const w = o[3], x0 = s[0] - (w >> 1), y0 = s[1] - (w >> 1), d = s[2] + o[5];
        if (o[4]) for (let j = 0; j < w; j++) for (let q = -1; q <= w; q += w + 1) {
          if (seen(x0 + q, y0 + j, d)) put(x0 + q, y0 + j, o[4]);
          if (seen(x0 + j, y0 + q, d)) put(x0 + j, y0 + q, o[4]);
        }
        for (let j = 0; j < w; j++) for (let q = 0; q < w; q++) if (seen(x0 + q, y0 + j, d)) put(x0 + q, y0 + j, o[2]);
      } else if (o[0] === 2) {
        const rows = o[2], w = rows[0].length, h = rows.length, x0 = s[0] - (w >> 1), y0 = s[1] - (h >> 1), d = s[2] + o[5];
        const on = (q, j) => j >= 0 && j < h && q >= 0 && q < w && rows[j][q] !== ".";
        for (let j = -1; j <= h; j++) for (let q = -1; q <= w; q++) {
          const x = x0 + q, y = y0 + j;
          if (on(q, j)) { if (seen(x, y, d)) put(x, y, o[3][rows[j][q]]); }
          else if (o[4] && (on(q - 1, j) || on(q + 1, j) || on(q, j - 1) || on(q, j + 1)) && seen(x, y, d)) put(x, y, o[4]);
        }
      } else {
        const r = o[2];
        put(s[0], s[1], WHITE);
        for (let k = 1; k <= r; k++) {
          const c = k === r ? o[3] : WHITE;
          put(s[0] - k, s[1], c); put(s[0] + k, s[1], c); put(s[0], s[1] - k, c); put(s[0], s[1] + k, c);
        }
      }
    }
  }

  const build = (function () {
    const green = ramp("#8dbb3e"), node = ramp("#c9d46a"), dark = ramp("#4d7428"), string = ramp("#f4edc0", 0.25), live = ramp("#ffffff", 0.1), bridge = ramp("#8a4a24"), end = ramp("#e4c47a"), hole = ramp("#4a2c1a", 0.5);
    return function (t, S) {
      const p = [-22, 10, 9], q = [18, -12, 35];
      const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], L = Math.hypot(d[0], d[1], d[2]);
      const u = d.map(v => v / L);
      const hot = Math.floor(t / 4) % 12;
      const R = (function () {
        const a = Math.atan2(d[1], d[0]), b = Math.acos(d[2] / L), ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
        return [ca * cb, -sa, ca * sb, sa * cb, ca, sa * sb, -sb, 0, cb];
      })();
      S.at(R, [0, 0, 0], p, () => {
        S.cyl(0, 0, 0, L, 9, 9, green, (x, y, z) => {
          const r = Math.hypot(x, y);
          if (z > L - 0.2) return r < 6 ? hole : r < 7.6 ? end : green;
          if (z < 2.4 || z > L - 2.4) return node;
          const a = ((Math.atan2(y, x) / TAU * 12) % 12 + 12) % 12, idx = Math.floor(a), f = a - idx;
          if (z > 6 && z < L - 6 && Math.abs(f - 0.5) < 0.13) return idx === hot ? live : string;
          if (z > 6 && z < L - 6 && Math.abs(f - 0.72) < 0.1) return dark;
          return green;
        });
        for (const z of [4.6, L - 4.6]) S.cyl(0, 0, z - 1.3, z + 1.3, 10, 10, bridge);
        for (let i = 0; i < 12; i++) {
          const a = (i + 0.5) * TAU / 12, z = 11 + (i % 4) * 7;
          S.ball([Math.cos(a) * 9.6, Math.sin(a) * 9.6, z], 1.4, bridge);
          S.ball([Math.cos(a) * 9.8, Math.sin(a) * 9.8, z + 1.6], 0.8, end);
        }
      });
      const k = (t % 4) / 4, c = 0.25 + (hot % 4) * 0.17;
      const mid = [p[0] + u[0] * L * c, p[1] + u[1] * L * c, p[2] + u[2] * L * c];
      for (const s of [1, -1]) {
        const r = 13 + k * 5;
        const arc = [];
        for (let i = -3; i <= 3; i++) {
          const a = i * 0.22;
          arc.push([mid[0] + u[0] * Math.sin(a) * r, mid[1] + u[1] * Math.sin(a) * r, mid[2] + u[2] * Math.sin(a) * r + s * Math.cos(a) * r]);
        }
        S.path(arc, hx(k < 0.5 ? "#2fb8de" : "#8fdcf0"), 40);
      }
      S.rod([-14, 8, 0], [-14, 8, 10], 2.2, 1.6, bridge);
      S.rod([10, -8, 0], [10, -8, 24], 2.2, 1.6, bridge);
      S.tw(t, 14, q);
      S.tw(t, 38, [-10, 8, 22]);
    };
  })();

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = out.slice(); }
    out.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return valiha_bamboo_tube_iso;
}
]);
