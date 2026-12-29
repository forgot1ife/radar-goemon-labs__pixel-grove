window.pixelBatch("7741-iso",[
function(){
const wooden_laundry_dolly_iso = (() => {
  // たらいの衣類を回して洗う昔ながらの洗濯棒　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の各点から視線(1,1,1)で立体を調べ、面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 61.7, K = 0.868;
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
    const wood = ramp("#d08f43"), dark = ramp("#8d5222"), foam = ramp("#f4f8ff", 0.25), water = ramp("#7cc4e8", 0.35), deep = ramp("#4d98c8", 0.4), tub = ramp("#a8652c"), band = ramp("#8e96ac", 0.55);
    return function (t, S) {
      const spin = 0.9 * Math.sin(t / 48 * TAU * 2);
      S.cyl(0, 0, 0, 5, 19, 20.5, tub, (x, y, z) => {
        if (z > 1 && z < 2.4) return band;
        return Math.floor((Math.atan2(y, x) + Math.PI) / TAU * 28) % 2 ? dark : tub;
      });
      S.cyl(0, 0, 4, 5.8, 18.6, 18.6, water, (x, y) => {
        const r = Math.hypot(x, y), a = Math.atan2(y, x);
        return ((r + a * 3 - spin * 8 + 90) % 7) < 1.4 && r > 9 ? deep : water;
      });
      S.at(Rz(spin), [0, 0, 0], null, () => {
        for (let i = 0; i < 5; i++) {
          const a = i * TAU / 5 + 0.3, c = Math.cos(a), s = Math.sin(a);
          S.rod([c * 4, s * 4, 17], [c * 11, s * 11, 6], 2.6, 3, wood);
          S.ball([c * 11, s * 11, 6.4], 3, wood);
        }
        S.cyl(0, 0, 15, 20, 7.6, 5.6, wood, (x, y, z) => (z < 16.4 ? dark : wood));
        S.rod([0, 0, 20], [0, 0, 47], 2.4, 2.4, wood);
        S.cyl(0, 0, 22, 25, 3.3, 3.3, dark);
        S.rod([-13, 0, 49], [13, 0, 49], 2.8, 2.8, wood);
        for (const s of [-1, 1]) S.rod([s * 12, 0, 49], [s * 15.4, 0, 49], 3.5, 3.5, dark);
        S.ball([0, 0, 49], 3.6, wood);
      });
      for (let i = 0; i < 14; i++) {
        const a = i * TAU / 14 + spin * 0.6, r = 13 + (i % 3) * 2, k = ((t + i * 7) % 24) / 24;
        S.ball([Math.cos(a) * r, Math.sin(a) * r, 6.4], 1.6 + 1.6 * Math.sin(k * Math.PI), foam);
      }
      for (let i = 0; i < 6; i++) {
        const u = ((t + i * 8) % 24) / 24, a = i * TAU / 6 + 0.7;
        const p = [Math.cos(a) * (15 + u * 6), Math.sin(a) * (15 + u * 6), 10 + u * 14 + (i % 2) * 4];
        if (u < 0.82) S.dot(p, hx("#f4fbff"), u > 0.45 ? 2 : 1, hx("#4f93c4"));
        else S.spark(p, 2, hx("#9fdcf5"));
      }
      S.tw(t, 18, [12, 3, 51]);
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
return wooden_laundry_dolly_iso;
},
function(){
const fx_sand_hourglass_burst_iso = (() => {
  // 黄金の砂粒が逆さまに昇り渦巻く時間魔法光　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の各点から視線(1,1,1)で立体を調べ、面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 59.96, K = 0.868;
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
    const gold = ramp("#f4b62a", 0.45), pale = ramp("#ffe27a", 0.25), frame = ramp("#8a4f1e", 0.55), glass = ramp("#cfefff", 0.3), magic = flat("#4cc6f0"), magicL = flat("#c4f2ff");
    return function (t, S) {
      const u = t / 48, spin = -u * TAU / 4;
      const circle = (r, z, c, step, phase) => {
        for (let i = 0; i < step; i++) {
          const a = i * TAU / step + phase;
          S.ball([Math.cos(a) * r, Math.sin(a) * r, z], 1.15, c);
        }
      };
      circle(24, 22, magic, 76, spin);
      circle(19.5, 22, magic, 24, -spin * 2);
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8 + spin * 1;
        const c = [Math.cos(a) * 21.8, Math.sin(a) * 21.8, 22];
        S.ball(c, 2.1, i % 2 ? magicL : magic);
        S.line([Math.cos(a) * 11, Math.sin(a) * 11, 22], [Math.cos(a + 0.35) * 17, Math.sin(a + 0.35) * 17, 22], hx("#7fd8f4"), 1);
      }
      // 中央の砂時計
      S.cyl(0, 0, 3, 5.4, 8, 8, frame);
      S.cyl(0, 0, 5.4, 22, 7, 1.6, glass, (x, y, z) => (z < 11 + Math.sin(u * TAU * 2) ? gold : glass));
      S.cyl(0, 0, 22, 41, 1.6, 7.4, glass, (x, y, z) => (z > 27 && z < 33 + Math.sin(u * TAU * 2) * 1.2 ? gold : glass));
      S.cyl(0, 0, 41, 43.4, 8, 8, frame, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.hypot(x, y) > 5.4 ? gold : frame));
      for (const a of [-0.78, 2.36, 0.78]) S.line([Math.cos(a) * 7.8, Math.sin(a) * 7.8, 5.4], [Math.cos(a) * 7.8, Math.sin(a) * 7.8, 41], hx("#6e3a14"), 2);
      S.line([0, 0, 12], [0, 0, 27], hx("#ffd84a"), 30);
      // 下から上へ昇る砂粒の二重らせん
      for (let i = 0; i < 44; i++) {
        const s = ((i / 44) + u) % 1, a = s * TAU * 1.6 + (i % 2) * Math.PI + i * 0.11;
        const r = 17 - s * 7 + (i % 3) * 1.6, z = s * 50;
        const size = Math.sin(Math.min(1, s * 1.15 + 0.06) * Math.PI);
        const p = [Math.cos(a) * r, Math.sin(a) * r, z];
        if (i % 3 === 0) S.ball(p, 0.9 + size * 1.5, i % 2 ? gold : pale);
        else S.dot(p, hx(i % 2 ? "#ffcf3a" : "#fff0a0"), size > 0.6 ? 2 : 1, hx("#9a611c"));
        if (i % 4 === 0 && s > 0.08) S.line([Math.cos(a - 0.3) * r, Math.sin(a - 0.3) * r, z - 2.4], p, hx("#f7a925"), 0.5);
      }
      for (let k = 0; k < 4; k++) S.tw(t, k * 12 + 2, [[15, -12, 40], [-16, 10, 34], [4, 18, 8], [-8, -14, 48]][k]);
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
return fx_sand_hourglass_burst_iso;
},
function(){
const ui_game_bestiary_book_iso = (() => {
  // 竜の紋章が表紙に輝く魔物図鑑アイコンUI　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の各点から視線(1,1,1)で立体を調べ、面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 43.52, OY = 64.2, K = 0.88;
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
    const leather = ramp("#6a2f9e", 0.55), edge = ramp("#4a1f74", 0.55), gold = ramp("#f2bd36", 0.45), glow = flat("#fff6b0"), paper = ramp("#f4e8c8", 0.3), rib = ramp("#e0444c"), ruby = ramp("#ff5a6a");
    const dragon = [
      "............g............",
      ".........g.ggg.g.........",
      "g........ggggggg........g",
      "gg.......gogggog.......gg",
      "ggg.......ggggg.......ggg",
      "gggg.......ggg.......gggg",
      "ggggg......ggg......ggggg",
      "gggggg....ggggg....gggggg",
      "ggggggg..ggggggg..ggggggg",
      "gggggggggggggggggggggggg.",
      "gg.ggggggggggggggggggg.gg",
      "g...gg.gggggggggg.gg...g.",
      ".....g..ggggggg...g......",
      "........gg.ggg...........",
      ".......ggg..ggg..........",
      "......gg.....ggg.........",
      ".............ggg..g......",
      "............ggg..gg......",
      "..........ggggggggg......",
      "...........ggggg........."
    ];
    const c0 = ramp("#8b86ac", 0.3), c1 = ramp("#c4ab7c");
    return function (t, S) {
      const lift = 2.4 - 2.4 * Math.cos(t / 48 * TAU);
      S.ell(0, 0, 0.4, 19 - lift * 0.7, 9 - lift * 0.3, 0.6, c0);
      S.at([1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0, 0], [0, 0, 4 + lift], () => {
        const sweep = -30 + ((t * 2) % 96);
        const cover = (x, y, z, nx, ny) => {
          if (ny < 0.5) return leather;
          const u = x - 1, w = z - 22;
          const corner = (Math.abs(u) - 8.5) + (Math.abs(w) - 15.5);
          if (Math.abs(u) < 16 && corner > 2.6) return Math.abs(corner - 4) < 0.6 ? edge : gold;
          const col = Math.floor(u + 12.5), row = Math.floor(10.5 - w);
          if (row >= 0 && row < 20 && col >= 0 && col < 25 && dragon[row][col] !== ".") {
            if (dragon[row][col] === "o") return ruby;
            return Math.abs(u + w * 0.7 - sweep) < 2.2 ? glow : gold;
          }
          const rim = Math.max(Math.abs(u) - 13, Math.abs(w) - 19);
          if (Math.abs(rim) < 0.6) return gold;
          return leather;
        };
        S.box(0, 5.4, 22, 17, 1.6, 22, leather, cover);
        S.box(0, -5.4, 22, 17, 1.6, 22, leather);
        S.box(1, 0, 22, 15, 3.8, 20.4, paper, (x, y, z, nx, ny, nz) => ((nx > 0.5 || nz > 0.5) && Math.abs(((y + 40) % 2.2) - 1.1) < 0.35 ? c1 : paper));
        S.box(-16.2, 0, 22, 1.8, 7.2, 22.2, edge, (x, y, z) => (Math.abs(z - 8) < 1.2 || Math.abs(z - 36) < 1.2 ? gold : edge));
        S.box(16.4, 6, 22, 1.6, 1.6, 3.2, gold);
        S.ball([17, 7.8, 22], 1.4, ruby);
        S.box(6, 2, 0.6, 1.8, 0.8, 4, rib);
      });
      for (let i = 0; i < 5; i++) {
        const u = ((t + i * 10) % 48) / 48;
        const p = [-20 + i * 10 + Math.sin(u * TAU + i) * 2, 9, 8 + u * 40];
        if (u > 0.1 && u < 0.85 && (i === 0 || i === 4)) S.dot(p, hx("#ffd95a"), 2, hx("#8a5a9e"));
      }
      S.tw(t, 4, [-11, 8, 46]);
      S.tw(t, 22, [15, 8, 38]);
      S.tw(t, 36, [12, 8, 10]);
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
return ui_game_bestiary_book_iso;
},
function(){
const railway_rotary_snowplow_iso = (() => {
  // 前面の巨大回転羽根で雪を飛ばすラッセル列車　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の各点から視線(1,1,1)で立体を調べ、面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 44.39, OY = 53.17, K = 0.627;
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
    const red = ramp("#d9323a"), deep = ramp("#8f2430"), black = ramp("#3a3650", 0.6), steel = ramp("#a6afc4", 0.5), blade = ramp("#dbe2f0", 0.45), lit = flat("#ffdc70"), snow = ramp("#f2f6ff", 0.22), rail = ramp("#8a92ac", 0.5), tie = ramp("#7a4c34", 0.55), gold = ramp("#f0bd3c");
    return function (t, S) {
      for (let i = 0; i < 9; i++) S.box(0, -28 + i * 7, 0.6, 14, 1.6, 0.6, tie);
      for (const x of [-9, 9]) S.box(x, 0, 1.8, 0.9, 31, 0.7, rail);
      const shake = (t % 4) < 2 ? 0 : 0.5;
      for (const x of [-9.5, 9.5]) for (const y of [-21, -11, 4]) {
        S.rod([x - 1.4, y, 6], [x + 1.4, y, 6], 4.2, 4.2, black);
        S.rod([x - 1.7, y, 6], [x + 1.7, y, 6], 1.6, 1.6, steel);
      }
      S.box(0, -8, 11 + shake, 11.5, 20, 3, black);
      // 運転室と機械室
      S.box(0, -18, 24 + shake, 11, 10, 11, red, (x, y, z, nx) => {
        if (nx > 0.5 && z > 25 + shake && z < 32 + shake && Math.abs(y + 18) < 8 && Math.abs(y + 18) > 0.9) return lit;
        if (Math.abs(z - 17 - shake) < 0.8) return gold;
        return red;
      });
      S.box(0, -18, 36.2 + shake, 12.5, 11.5, 1.4, black);
      S.box(0, -18, 37.8 + shake, 9, 9, 0.6, snow);
      S.box(0, 1, 21 + shake, 10, 9, 8, deep, (x, y, z, nx) => (nx > 0.5 && z < 26 + shake && z > 17 + shake && ((y + 40) % 3) < 1.2 ? black : deep));
      S.rod([0, -4, 29], [0, -4, 37], 2.4, 2.4, black);
      S.cyl(0, -4, 37, 39, 3.6, 3.6, red);
      // 回転羽根の収まる前面
      const cz = 19 + shake;
      S.rod([0, 9, cz], [0, 17, cz], 15.5, 16.5, red);
      S.rod([0, 17, cz], [0, 18.6, cz], 17.2, 17.2, black);
      const spin = t / 48 * (TAU / 8) * 12;
      const p = (r, a, y) => [Math.cos(a) * r, y, cz + Math.sin(a) * r];
      S.grp(() => {
        for (let i = 0; i < 8; i++) {
          const a = spin + i * TAU / 8;
          const q = [p(2.5, a, 0), p(14.6, a - 0.12, 0), p(14.6, a + 0.36, 0)].map(v => [v[0], v[2]]);
          S.prism("y", 18, 20 + (i % 2) * 0.1, q, blade);
        }
      });
      for (let i = 0; i < 8; i++) S.line(p(3, spin + i * TAU / 8, 20.4), p(14, spin + i * TAU / 8 - 0.12, 20.4), hx("#5c6482"), 2);
      S.ell(0, 20.5, cz, 4, 3, 4, gold);
      S.ball(p(2.2, spin * 1, 23), 1.1, black);
      // 上部の噴き出し口と雪煙
      S.rod([0, 13, cz + 14], [-2, 13, cz + 23], 3.6, 3.2, black);
      S.rod([-2, 13, cz + 23], [-9, 14, cz + 26], 3.2, 3.8, black);
      for (let i = 0; i < 22; i++) {
        const u = ((t * 2 + i * 48 / 22) % 48) / 48;
        const q = [-10 - u * 24, 14 + u * 3 + ((i * 7) % 9 - 4) * u, cz + 26 + Math.sin(u * 2.5) * 11 - u * u * 8 + ((i * 5) % 7 - 3) * u];
        S.ball(q, 1.2 + u * 2.6 * (1 - u * 0.55), snow);
      }
      S.ell(-13, 22, 2, 7, 6, 4.5, snow);
      S.ell(13, 24, 1.6, 6, 5, 3.6, snow);
      for (let i = 0; i < 8; i++) {
        const u = ((t + i * 6) % 24) / 24, s = i % 2 ? 1 : -1;
        S.dot([s * (10 + u * 9), 22 + u * 5, 5 + Math.sin(u * Math.PI) * 9 + (i % 3)], hx("#ffffff"), u < 0.6 ? 2 : 1, hx("#7f93c4"));
      }
      S.tw(t, 16, [-9, 20, cz + 10]);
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
return railway_rotary_snowplow_iso;
},
function(){
const victorian_bandstand_pavilion_iso = (() => {
  // 鉄装飾の八角屋根が優美な公園の音楽東屋　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の各点から視線(1,1,1)で立体を調べ、面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 41.98, OY = 56.59, K = 0.79;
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
    const white = ramp("#eef0f6", 0.35), stone = ramp("#c3c4d8", 0.45), copper = ramp("#2f9c86", 0.5), ribc = ramp("#7fd1b4", 0.35), gold = ramp("#f6c23e"), floor = ramp("#c99462"), shade = ramp("#9296b4", 0.45);
    const oct = (r) => Array.from({ length: 8 }, (_, i) => { const a = i * TAU / 8 + TAU / 16; return [Math.cos(a) * r, Math.sin(a) * r]; });
    const c0 = ramp("#a8744a");
    return function (t, S) {
      S.prism("z", 0, 3, oct(27), stone);
      S.prism("z", 3, 8, oct(24), white, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (Math.abs(((x + 60) % 5) - 2.5) < 0.4 ? c0 : floor) : z > 6.6 || z < 4 ? white : ((x - y + 90) % 5) < 1.4 ? shade : white));
      S.box(0, 25.5, 1.6, 8, 3.4, 1.6, stone);
      S.box(0, 23.5, 3.8, 7, 2.6, 1.6, white);
      const posts = oct(21);
      posts.forEach(p => {
        S.rod([p[0], p[1], 8], [p[0], p[1], 30], 1.3, 1.3, white);
        S.cyl(p[0], p[1], 8, 10, 2.1, 2.1, stone);
        S.cyl(p[0], p[1], 28, 30, 1.4, 2.6, white);
      });
      for (let i = 0; i < 8; i++) {
        const a = posts[i], b = posts[(i + 1) % 8];
        const front = Math.abs((a[0] + b[0]) / 2) < 1 && a[1] > 0;
        if (!front) {
          S.rod([a[0], a[1], 15], [b[0], b[1], 15], 0.7, 0.7, white);
          for (let k = 1; k < 4; k++) {
            const x = a[0] + (b[0] - a[0]) * k / 4, y = a[1] + (b[1] - a[1]) * k / 4;
            S.line([x, y, 8.5], [x, y, 15], hx("#f4f5fb"), 1.5);
          }
        }
        const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        S.path([[a[0], a[1], 25], [m[0] * 0.5 + a[0] * 0.5, m[1] * 0.5 + a[1] * 0.5, 28.5], [m[0], m[1], 29], [m[0] * 0.5 + b[0] * 0.5, m[1] * 0.5 + b[1] * 0.5, 28.5], [b[0], b[1], 25]], hx("#d4d8ea"), 2);
      }
      S.prism("z", 30, 33, oct(26), white, (x, y, z) => (z < 31.2 ? gold : white));
      // 八角ドーム屋根
      const planes = [0, 0, -1, -33];
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8, c = Math.cos(a), s = Math.sin(a);
        for (const [tilt, r, z] of [[0.55, 24.6, 33], [0.95, 19, 39], [1.28, 10, 45]]) {
          const ch = Math.cos(tilt), sh = Math.sin(tilt);
          planes.push(c * ch, s * ch, sh, ch * r + sh * z);
        }
      }
      S.poly(planes, [-26, 26, -26, 26, 33, 49], copper, (x, y, z) => {
        const a = ((Math.atan2(y, x) / TAU * 8 + 8.5) % 1);
        return Math.hypot(x, y) > 3 && Math.min(a, 1 - a) * Math.hypot(x, y) < 0.8 ? ribc : copper;
      });
      S.cyl(0, 0, 46, 50, 4.6, 3.6, gold);
      S.ell(0, 0, 52.5, 3, 3, 3, gold);
      S.rod([0, 0, 55], [0, 0, 60], 0.8, 0.3, gold);
      const note = [".nnn", ".n.n", ".n..", "nn..", "nn.."];
      for (let i = 0; i < 3; i++) {
        const u = ((t + i * 16) % 48) / 48;
        const p = [[-24, 14, 22], [14, 25, 18], [24, -10, 24]][i];
        if (u < 0.9) S.stamp([p[0] + Math.sin(u * TAU) * 2.5, p[1], p[2] + u * 14], note, { n: hx(["#ff7ab0", "#ffd23e", "#8f7cf0"][i]) }, hx("#2e1f3a"), 10);
      }
      S.tw(t, 8, [0, 0, 58]);
      S.tw(t, 32, [1, 3, 53]);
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
return victorian_bandstand_pavilion_iso;
},
function(){
const porcelain_bell_staff_iso = (() => {
  // 澄んだ青花模様の白磁鈴が先端に下がる癒やし杖　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の各点から視線(1,1,1)で立体を調べ、面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 33.6, OY = 66.8, K = 0.8;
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
    const wood = ramp("#ecd2a2", 0.45), woodd = ramp("#b08858"), white = ramp("#f4f8fc", 0.28), blue = ramp("#2f64c8", 0.45), red = ramp("#dc3b44"), gold = ramp("#f0bd3c"), stone = ramp("#8d92b0", 0.45);
    const c0 = ramp("#a8242e");
    return function (t, S) {
      const sway = 0.22 * Math.sin(t / 48 * TAU);
      const staff = [[-12, 10, 2], [-13, 11, 20], [-11, 9, 38], [-10, 8, 52], [-7, 5, 61], [-1, -1, 65], [6, -6, 63], [10, -10, 57], [9, -9, 52], [6, -6, 52]];
      S.chain(staff, 2.4, 2, wood, 0.9);
      S.rod([-12, 10, 0], [-12, 10, 5], 3, 2.8, gold);
      for (const z of [26, 29, 32]) S.rod([-12.3, 10.3, z], [-12.2, 10.2, z + 1.8], 3.1, 3.1, z === 29 ? gold : red);
      const hang = [9, -9, 55];
      S.at(Rz(-0.78), hang, null, () => {
        S.at(Ry(sway), hang, null, () => {
          const x = hang[0], y = hang[1];
          S.rod([x, y, 55], [x, y, 43], 1, 1, red);
          S.ball([x, y, 48], 2.3, red);
          S.ball([x, y, 43], 2, gold);
          const pat = (u, v, w) => {
            const a = Math.atan2(v - y, u - x);
            if (Math.abs(w - 38) < 0.8 || Math.abs(w - 27.4) < 1) return blue;
            if (Math.abs(w - 32.6 - Math.sin(a * 6) * 2.6) < 0.9) return blue;
            if (((a * 6 / TAU + 10) % 1) < 0.22 && Math.abs(w - 32.6 + Math.sin(a * 6) * 2.6) < 1.1) return blue;
            return white;
          };
          S.grp(() => {
            S.ell(x, y, 34, 9.2, 9.2, 8.4, white, (u, v, w) => (w < 33 ? null : pat(u, v, w)));
            S.cyl(x, y, 25.6, 33.2, 11.2, 9.2, white, pat);
          });
          S.rod([x, y, 25.6], [x + sway * 10, y, 20], 0.7, 0.7, woodd);
          S.ball([x + sway * 11, y, 19.6], 2, gold);
          S.cyl(x + sway * 13, y, 10, 18, 3, 1, red, (u, v, w) => (w > 16.4 ? gold : ((u + v + 60) % 1.8) < 0.6 ? c0 : red));
          S.dot([x - 3, y + 9, 37], hx("#ffffff"), 2, null, 6);
        });
      });
      for (let k = 0; k < 2; k++) {
        const u = ((t + k * 24) % 48) / 48, r = 14 + u * 9;
        if (u < 0.88) for (let i = 0; i < 40; i++) {
          if (u > 0.5 && i % 2) continue;
          const a = i * TAU / 40;
          S.dot([9 + Math.cos(a) * r, -9 + Math.sin(a) * r, 31], hx(u < 0.45 ? "#46c4ee" : "#9fe2f6"), 1, null, 1);
        }
      }
      S.ell(-12, 10, 0.4, 7, 7, 0.6, stone);
      S.tw(t, 6, [20, -4, 44]);
      S.tw(t, 28, [-2, 10, 24]);
      S.tw(t, 40, [-1, -1, 68]);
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
return porcelain_bell_staff_iso;
},
function(){
const horse_flowing_mane_iso = (() => {
  // 風になびく馬の艶やかなたてがみ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の各点から視線(1,1,1)で立体を調べ、面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 41.44, OY = 66.32, K = 0.957;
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
    const coat = ramp("#b4581f"), coatL = ramp("#cf7430"), dark = ramp("#6e2f16", 0.55), mane = ramp("#7a2e12", 0.55), maneL = ramp("#b0481a", 0.5), maneD = ramp("#4c1c10", 0.6), black = ramp("#2a1a22", 0.5), blaze = ramp("#f6e8d4", 0.3), pink = ramp("#d98a78");
    return function (t, S) {
      const ph = t / 48 * TAU * 2;
      const strand = (root, len, drop, i, side) => {
        const pts = [];
        for (let k = 0; k <= 7; k++) {
          const u = k / 7;
          pts.push([
            root[0] - u * len,
            root[1] + side * (Math.sin(u * 3.1) * 3 + Math.sin(u * 5 - ph + i * 0.5) * 1.4 * u),
            root[2] + Math.sin(u * 3) * 3.4 - u * u * drop + Math.sin(u * 7.5 - ph - i * 0.45) * 2.8 * u
          ]);
        }
        const m = i % 3 === 0 ? maneL : mane;
        S.chain(pts, 3.5, 0.7, m, 1.8);
        for (let k = 1; k < 6; k++) {
          const r = 3.5 - 2.9 * k / 7;
          if (i % 2 === 0) S.line([pts[k][0], pts[k][1] + r * 0.6, pts[k][2] + r * 0.8], [pts[k + 1][0], pts[k + 1][1] + r * 0.5, pts[k + 1][2] + r * 0.7], hx(i % 4 ? "#a5481c" : "#d9772e"), 3);
        }
      };
      const crest = [[-12, 0, 17], [-9.5, 0, 23], [-7, 0, 29], [-4, 0, 35], [-1, 0, 41], [3, 0, 46], [7, 0, 48]];
      S.grp(() => crest.forEach((c, i) => strand([c[0] - 1, -3, c[2] + 1], 19 + (i % 3) * 4, 9, i * 1.3 + 2, -1)));
      S.grp(() => {
        S.rod([-7, 0, 1], [-3, 0, 15], 12.5, 8.6, coat);
        S.chain([[-3, 0, 14], [0, 0, 24], [5, 0, 36], [8, 0, 40]], 8.8, 6.4, coat, 2.8);
        S.ell(10, 0, 40, 9, 7, 8, coat);
        S.chain([[12, 0, 39], [19, 0, 33], [23, 0, 29]], 6.4, 4.2, (u) => (u > 0.82 ? dark : coatL), 2);
        S.ell(24, 0, 28, 4.8, 4.9, 4.4, dark);
      });
      for (const s of [-1, 1]) {
        S.rod([7 + s, s * 4.6, 45], [7 + s, s * 6, 57], 3.1, 0.3, s > 0 ? coatL : coat);
        if (s > 0) S.line([8.6, 7, 48], [8.3, 6.8, 53], hx("#e79a88"), 3);
      }
      S.line([14, 6.4, 45], [23, 4.9, 33], hx("#f6e8d4"), 2.5);
      S.line([14.6, 6.4, 45], [23.4, 4.9, 33.4], hx("#f6e8d4"), 2.5);
      const blink = t > 40 && t < 44;
      S.stamp([13.4, 7.2, 41], blink ? ["....", "kkkk", "...."] : [".kk.", "kwkk", "kkkk", ".kk."], { k: hx("#1f121c"), w: hx("#ffffff") }, hx("#e08a42"), 8);
      S.ell(25.5, 4.4, 28.6, 1.2, 0.9, 1.7, black);
      S.path([[19.5, 4.6, 26], [22, 4.8, 24.6], [25, 3.5, 24.6]], hx("#2f1612"), 3);
      S.grp(() => crest.forEach((c, i) => strand([c[0] + 1, 6.5, c[2] - 1], 13 + (i % 3) * 3, 13 - i, i * 1.3 + 3, 1)));
      strand([9, 4, 49], -8, 9, 4, 1);
      for (let i = 0; i < 3; i++) {
        const u = ((t + i * 16) % 48) / 48, x = -18 - u * 10, z = 14 + i * 16;
        S.path([[x + 8, 4, z], [x + 3, 4, z + 1.2], [x, 4, z]], hx("#7fc4e6"), 30);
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
return horse_flowing_mane_iso;
},
function(){
const medical_crutch_forearm_iso = (() => {
  // 肘当て付きの青い前腕支持クラッチ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の各点から視線(1,1,1)で立体を調べ、面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 35.05, OY = 64.75, K = 0.825;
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
    const alu = ramp("#b9c3d6", 0.5), aluL = ramp("#eef2fa", 0.4), blue = ramp("#2a7be0"), deep = ramp("#1f4fa0"), black = ramp("#34303f", 0.6), mat = ramp("#c9cde0", 0.35);
    return function (t, S) {
      const tilt = 0.09 * Math.sin(t / 48 * TAU);
      S.ell(0, 0, 0.3, 14, 14, 0.5, mat);
      S.at(Rz(-0.5), [0, 0, 0], null, () => {
        S.at(Ry(tilt), [0, 0, 0], null, () => {
          S.cyl(0, 0, 0, 3, 5.6, 5.6, black, (x, y, z) => (z > 1.2 && z < 2 ? alu : black));
          S.cyl(0, 0, 3, 7, 5, 3, black);
          S.cyl(0, 0, 7, 24, 2.2, 2.2, alu);
          S.cyl(0, 0, 23, 26, 3.5, 3.5, black);
          S.cyl(0, 0, 26, 39, 2.9, 2.9, aluL);
          for (let z = 11; z <= 21; z += 3.6) S.ball([0.4, 2.2, z], 0.9, black);
          // 握り手
          S.rod([0, 0, 38], [3, 0, 41], 3.2, 3.2, deep);
          S.rod([1, 0, 41], [17, 0, 41], 3.1, 3.3, blue, (x, y, z) => (z > 4 && z < 14 && (z % 2.6) < 0.8 ? deep : blue));
          S.ball([17.4, 0, 41], 3.5, deep);
          S.rod([0, 0, 40], [-4, 0, 55], 2.6, 2.6, aluL);
          // 前が開いた肘当てカフ
          S.grp(() => {
            for (let i = 0; i < 20; i++) {
              const a0 = 0.75 + i * (TAU - 1.5) / 20, a1 = 0.75 + (i + 1) * (TAU - 1.5) / 20;
              const pt = (r, a) => [1 + Math.cos(a) * r, Math.sin(a) * r];
              S.prism("z", 52, 62, [pt(7.2, a0), pt(10.4, a0), pt(10.4, a1), pt(7.2, a1)], blue,
                (x, y, z) => (z > 60.4 ? aluL : Math.abs(z - 54) < 0.7 ? deep : blue));
            }
          });
          S.ball([-7.6, 0, 56], 2.6, deep);
          S.line([2.2, 3, 27], [2.2, 3, 37], hx("#ffffff"), 4);
        });
      });
      S.tw(t, 8, [-3, 8, 61]);
      S.tw(t, 22, [1, 3, 32]);
      S.tw(t, 36, [14, -6, 44]);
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
return medical_crutch_forearm_iso;
},
function(){
const blue_milk_cap_mushroom_iso = (() => {
  // 傘もひだも鮮やかな藍色に染まるルリハツタケ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の各点から視線(1,1,1)で立体を調べ、面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 56, K = 0.889;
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
    const cap = ramp("#2f55c4", 0.55), ring = ramp("#5c86e8", 0.45), pale = ramp("#8db2f4", 0.35), stem = ramp("#4a7fe0", 0.45), gill = ramp("#3a63cc"), gillL = ramp("#7ea4f0", 0.35), moss = ramp("#5fa23e", 0.55), mossL = ramp("#9ccc4c"), soil = ramp("#6a4636", 0.55), drop = ramp("#4c9cf0", 0.3);
    return function (t, S) {
      const breathe = Math.sin(t / 48 * TAU);
      S.ell(0, 0, 1, 26, 25, 4, soil, (x, y, z) => (z > 1.8 + Math.sin(x * 0.7) * Math.cos(y * 0.6) ? moss : soil));
      for (let i = 0; i < 16; i++) {
        const a = i * TAU / 16 + 0.2, r = 17 + (i % 3) * 3;
        S.rod([Math.cos(a) * r, Math.sin(a) * r, 3], [Math.cos(a) * (r + 1.5), Math.sin(a) * (r + 1.5), 7 + (i % 4)], 1.2, 0.2, i % 2 ? moss : mossL);
      }
      S.cyl(0, 0, 2, 30, 7.4, 5.4, stem, (x, y, z) => {
        const a = Math.atan2(y, x);
        return Math.sin(a * 7 + 1) * Math.sin(z * 0.8 + a * 3) > 0.6 ? pale : stem;
      });
      const k = 1 + breathe * 0.012;
      S.grp(() => {
        S.cyl(0, 0, 25, 30.5, 16, 21.6 * k, gill, (x, y) => (((Math.atan2(y, x) / TAU * 44 + 44) % 2) < 1 ? gillL : gill));
        S.ell(0, 0, 30, 22.4 * k, 22.4 * k, 17, cap, (x, y, z) => {
          if (z < 30) return null;
          const r = Math.hypot(x, y) / k + Math.sin(Math.atan2(y, x) * 5) * 0.7;
          if (z < 31.6) return pale;
          if (Math.hypot(x + 9, y - 3) < 2.6 || Math.hypot(x - 4, y - 14) < 1.7) return pale;
          return Math.abs((r % 5.6) - 2.8) < 1 ? ring : cap;
        });
      });
      S.line([-9, 11, 43], [-4, 13, 44.6], hx("#c8dcff"), 8);
      // 小さな子キノコ
      S.cyl(17, 12, 3, 11, 2.8, 2, stem);
      S.ell(17, 12, 10.5, 7, 7, 6, cap, (x, y, z) => (z < 10.5 ? null : z < 11.8 ? pale : Math.abs(z - 14) < 0.7 ? ring : cap));
      // 縁から落ちる藍の雫
      const u = t / 48, edge = [-6, 21.6 * k, 29];
      if (u < 0.55) {
        const r = 0.8 + u / 0.55 * 1.8;
        S.ball([edge[0], edge[1], edge[2] - r], r, drop);
        S.dot([edge[0] - 0.6, edge[1] + r, edge[2] - r + 0.8], hx("#ffffff"), 1, null, 6);
      } else if (u < 0.82) {
        const v = (u - 0.55) / 0.27;
        S.ell(edge[0], edge[1], edge[2] - 3 - v * v * 21, 2.1, 2.1, 3, drop);
      } else {
        const v = (u - 0.82) / 0.18;
        for (const [dx, dy] of [[-1, 0], [1, 0], [0, 1]]) S.dot([edge[0] + dx * (2 + v * 4), edge[1] + dy * (2 + v * 4), 6 + Math.sin(v * Math.PI) * 4], hx("#6db4f8"), 2, hx("#1f3a78"), 8);
      }
      if (u > 0.3 && u < 0.5) S.spark([edge[0] - 1, edge[1] + 2, edge[2] - 2], u < 0.4 ? 3 : 2, hx("#a8d4ff"));
      S.tw(t, 34, [6, -6, 47]);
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
return blue_milk_cap_mushroom_iso;
},
function(){
const mini_golf_windmill_iso = (() => {
  // 風車の下を球が抜けるパターゴルフ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の各点から視線(1,1,1)で立体を調べ、面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 52, K = 0.727;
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
    const turf = ramp("#55b848", 0.5), turfL = ramp("#72cc54", 0.45), border = ramp("#b57a3c"), red = ramp("#df3d3a"), cream = ramp("#f8ecd0", 0.3), roof = ramp("#2f6cb8"), dark = ramp("#2a1c30", 0.4), wood = ramp("#9a6030"), sail = ramp("#fbf6e6", 0.3), gold = ramp("#f4c02f"), white = ramp("#ffffff", 0.3), flag = ramp("#ffd23e");
    const c0 = ramp("#5a9ae0");
    return function (t, S) {
      S.box(0, 0, 2, 20, 24, 2, border);
      S.box(0, 0, 4.2, 17.5, 21.5, 0.4, turf, (x, y) => (((y + 100) % 8) < 4 ? turfL : turf));
      for (const x of [-18.6, 18.6]) S.box(x, 0, 5.2, 1.6, 24, 1.4, border);
      S.box(0, -22.6, 5.2, 20, 1.6, 1.4, border);
      S.cyl(0, -6, 4.4, 36, 12, 8.4, red, (x, y, z) => {
        if (y > -6 && Math.abs(x) < 6 && z < 10 + Math.sqrt(Math.max(0, 36 - x * x))) return Math.abs(x) < 4.6 && z < 9.4 + Math.sqrt(Math.max(0, 21 - x * x)) ? dark : cream;
        if (z > 33.5 || Math.abs(z - 25) < 0.9) return cream;
        return red;
      });
      S.cyl(0, -6, 36, 48, 11.4, 0.6, roof, (x, y, z) => (z < 37.4 ? cream : ((Math.atan2(y + 6, x) / TAU * 14 + 14) % 2) < 0.3 ? c0 : roof));
      S.ball([0, -6, 49], 1.8, gold);
      // 回る四枚羽根
      const hubz = 34, hy = 8.4, spin = t / 48 * TAU / 4 + 0.35;
      S.rod([0, 2, hubz], [0, hy, hubz], 1.6, 1.6, wood);
      for (let i = 0; i < 4; i++) {
        const a = spin + i * TAU / 4, c = Math.cos(a), s = Math.sin(a);
        const p = (r, w) => [c * r - s * w, hubz + s * r + c * w];
        S.prism("y", hy - 0.4, hy + 0.6, [p(5, 0.4), p(21, 0.4), p(21, 6.6), p(5, 6.6)], sail, (x, y, z) => {
          const r = x * c + (z - hubz) * s;
          return ((r + 20) % 4.6) < 1 ? gold : sail;
        });
        S.rod([0, hy + 0.8, hubz], [c * 22, hy + 0.8, hubz + s * 22], 0.9, 0.9, wood);
      }
      S.ell(0, hy + 1.6, hubz, 2.6, 2, 2.6, gold);
      // 球はアーチをくぐって奥へ抜ける
      const u = t / 40;
      if (t < 40) {
        const y = 21 - u * 39;
        S.ball([0, y, 7.6], 3.2, white);
        if (y > 8) S.line([0, y + 5, 5], [0, y + 9, 5], hx("#d8f4c8"), 0);
      } else {
        const r = [0.8, 1.4, 2, 2.6, 3, 3.6, 3.4, 3.2][t - 40];
        S.ball([0, 21, 4.4 + r], r, white);
      }
      S.rod([12, -16, 4], [12, -16, 26], 0.8, 0.8, sail);
      const w = Math.sin(t / 48 * TAU * 4) * 1.6;
      S.prism("y", -16.6, -15.4, [[12.6, 19], [22, 22 + w], [12.6, 26]], flag);
      S.ell(12, -16, 4.8, 2.6, 2.6, 0.5, dark);
      for (const [x, y] of [[-13, 10], [13, 15], [-13, -17]]) {
        S.ball([x, y, 5.6], 2.2, turf);
        S.dot([x, y, 8.2], hx("#ff8fb0"), 2, null, 3);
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
return mini_golf_windmill_iso;
}
]);
