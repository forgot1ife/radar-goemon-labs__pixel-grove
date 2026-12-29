window.pixelBatch("7621-iso",[
function(){
const gravy_boat_porcelain_iso = (() => {
  // 白磁のソースポット　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)を飛ばし、立体の手前の面を求めて上面・左面・右面の明暗を決める。
  const SIZE = 80, N = 48, LEN = SIZE * SIZE, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  let OX = 40, OY = 48;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  let prims = [], backs = [], marks = [], tops = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + x - y), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  // 頂点群から画面上の描画範囲を出す
  function add(k, o, pts, mat, pat) {
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9, e = -1e9;
    for (const p of pts) {
      const sx = OX + p[0] - p[1], sy = OY + (p[0] + p[1]) * 0.5 - p[2], v = p[0] + p[1] + p[2];
      if (sx < a) a = sx; if (sx > b) b = sx; if (sy < c) c = sy; if (sy > d) d = sy; if (v > e) e = v;
    }
    o.k = k; o.mat = mat; o.pat = pat; o.id = gid || ++nid; o.s = strong; o.far = e + 1;
    o.bx = [Math.max(2, Math.floor(a) - 1), Math.min(SIZE - 3, Math.ceil(b) + 1), Math.max(2, Math.floor(c) - 1), Math.min(SIZE - 3, Math.ceil(d) + 1)];
    prims.push(o);
  }
  function corners(x0, x1, y0, y1, z0, z1) {
    const r = [];
    for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) r.push([x, y, z]);
    return r;
  }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function unit(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }

  const S = {
    // 原点o・面内の軸U,Vに置いた凸多角形を、厚みthだけ押し広げた板（両側に半分ずつ）
    plate(o, U, V, pts, th, mat, pat) {
      const W = unit(cross(U, V)), h = th / 2;
      const P = pts.map(p => [o[0] + U[0] * p[0] + V[0] * p[1], o[1] + U[1] * p[0] + V[1] * p[1], o[2] + U[2] * p[0] + V[2] * p[1]]);
      const mid = [0, 0, 0];
      for (const p of P) for (let i = 0; i < 3; i++) mid[i] += p[i] / P.length;
      const pl = [];
      const push = (n, q) => {
        let d = n[0] * q[0] + n[1] * q[1] + n[2] * q[2];
        if (n[0] * mid[0] + n[1] * mid[1] + n[2] * mid[2] > d) { n = [-n[0], -n[1], -n[2]]; d = -d; }
        pl.push(n[0], n[1], n[2], d);
      };
      for (const s of [-1, 1]) {
        const q = [P[0][0] + W[0] * h * s, P[0][1] + W[1] * h * s, P[0][2] + W[2] * h * s];
        const n = [W[0] * s, W[1] * s, W[2] * s];
        pl.push(n[0], n[1], n[2], n[0] * q[0] + n[1] * q[1] + n[2] * q[2]);
      }
      for (let i = 0; i < P.length; i++) {
        const a = P[i], b = P[(i + 1) % P.length];
        push(unit(cross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], W)), a);
      }
      const all = [];
      for (const p of P) for (const s of [-h, h]) all.push([p[0] + W[0] * s, p[1] + W[1] * s, p[2] + W[2] * s]);
      add(0, { pl }, all, mat, pat);
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0] }, corners(x0, x1, y0, y1, z0, z1), mat, pat);
    },
    zp(z0, z1, pts, mat, pat) { S.plate([0, 0, (z0 + z1) / 2], [1, 0, 0], [0, 1, 0], pts, z1 - z0, mat, pat); },
    yp(y0, y1, pts, mat, pat) { S.plate([0, (y0 + y1) / 2, 0], [1, 0, 0], [0, 0, 1], pts, y1 - y0, mat, pat); },
    xp(x0, x1, pts, mat, pat) { S.plate([(x0 + x1) / 2, 0, 0], [0, 1, 0], [0, 0, 1], pts, x1 - x0, mat, pat); },
    // 縦向きの円すい台
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const r = Math.max(r0, r1);
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], w: 0 }, corners(cx - r, cx + r, cy - r, cy + r, z0, z1), mat, pat);
    },
    // 器：壁の厚みw、中身の高さzf
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      const r = Math.max(r0, r1);
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], w, zf }, corners(cx - r, cx + r, cy - r, cy + r, z0, z1), mat, pat);
    },
    // 楕円体。zc を指定するとその高さで水平に切る
    ell(cx, cy, cz, rx, ry, rz, mat, pat, zc) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], zc }, corners(cx - rx, cx + rx, cy - ry, cy + ry, cz - rz, zc === undefined ? cz + rz : zc), mat, pat);
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 任意の向きの円柱
    rod(p, q, r, mat, pat) {
      const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], L = Math.hypot(d[0], d[1], d[2]);
      const pts = corners(p[0] - r, p[0] + r, p[1] - r, p[1] + r, p[2] - r, p[2] + r).concat(corners(q[0] - r, q[0] + r, q[1] - r, q[1] + r, q[2] - r, q[2] + r));
      add(3, { p, u: unit(d), L, r }, pts, mat, pat);
    },
    // 高さ関数 h(x,y) で盛り上がる円形の地形や粘土
    field(cx, cy, R, z0, z1, h, mat, pat) { add(4, { c: [cx, cy], R, z0, z1, h }, corners(cx - R, cx + R, cy - R, cy + R, z0, z1), mat, pat); },
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.9, Math.min(r0, r1) * 0.8)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    edge(fn) { const s = strong; strong = true; fn(); strong = s; },
    // 背景側の画素（立体が無い所だけ塗る。ガラスの地などに使う）
    under(x, y, c) { backs.push([Math.round(x), Math.round(y), c]); },
    // 奥行き判定つきの線と点
    line(p, q, c, tol) { marks.push([scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    dot(p, c, tol) { S.line(p, p, c, tol); },
    // 小さなドット絵を表面に貼る
    stamp(p, rows, pal, tol) {
      const s = scr(p[0], p[1], p[2]);
      for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
        const ch = rows[j][i];
        if (ch === ".") continue;
        const q = [s[0] + i - (rows[j].length >> 1), s[1] + j - (rows.length >> 1), s[2]];
        marks.push([q, q, pal[ch], tol === undefined ? 4 : tol]);
      }
    },
    // 最前面の画素
    px(x, y, c) { tops.push([Math.round(x), Math.round(y), c]); },
    seg2(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) S.px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
    },
    spark(x, y, r, c) {
      S.px(x, y, WHITE);
      for (let k = 1; k <= r; k++) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) S.px(x + d[0] * k, y + d[1] * k, k === r ? c : WHITE);
    },
    // 時刻 at から8コマだけ光る星
    tw(t, at, p, c) {
      const a = (t - at + N) % N;
      if (a < 8) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], [1, 2, 3, 3, 3, 2, 1, 1][a], c || hx("#ffe66d")); }
    },
    // ゆらゆら昇る湯気
    steam(p, h, t, seed) {
      const s = scr(p[0], p[1], p[2]), pts = [];
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(t / 2) + seed * 5 + 240) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.45 - t * TAU / 24 + seed) * 1.8);
        pts.push([x, s[1] - k]);
        if (k < h - 5) pts.push([x + 1, s[1] - k]);
      }
      const edge = hx("#968db3"), body = hx("#f4f6ff");
      for (const m of pts) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) S.px(m[0] + d[0], m[1] + d[1], edge);
      for (const m of pts) S.px(m[0], m[1], body);
    },
    scr
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hin = false;
  function hit(p, ox, oy) {
    let s;
    hin = false;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2], num = P[i + 3] - (P[i] * ox + P[i + 1] * oy);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo = Math.max(sa, q[2]);
      if (sb >= q[3]) {
        if (q[3] < lo) return false;
        s = q[3]; hnx = 0; hny = 0; hnz = 1;
        if (p.w) {
          const x = ux + s, y = uy + s, ri = q[4] + kk * (q[3] - q[2]) - p.w;
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - p.w, Bi = ux + uy - kk * v0, Ci = ux * ux + uy * uy - v0 * v0, Di = Bi * Bi - A * Ci;
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9;
            if (p.zf >= wall) s = p.zf;
            else { s = wall; const wx = ux + s, wy = uy + s, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.15; }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s, y = uy + s, r = w0 + kk * s, l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = -c[2] / e[2], ex = 1 / e[0], ey = 1 / e[1], ez = 1 / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      if (p.zc !== undefined && s > p.zc) {
        if ((-B - sq) / A > p.zc) return false;
        s = p.zc; hnx = 0; hny = 0; hnz = 1;
      } else {
        const nx = (x + s * ex) * ex, ny = (y + s * ey) * ey, nz = (z + s * ez) * ez, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    } else if (p.k === 3) {
      const o = p.p, u = p.u, wx = ox - o[0], wy = oy - o[1], wz = -o[2];
      const du = u[0] + u[1] + u[2], wu = wx * u[0] + wy * u[1] + wz * u[2];
      const dx = 1 - du * u[0], dy = 1 - du * u[1], dz = 1 - du * u[2];
      const px = wx - wu * u[0], py = wy - wu * u[1], pz = wz - wu * u[2];
      const A = dx * dx + dy * dy + dz * dz, B = px * dx + py * dy + pz * dz, C = px * px + py * py + pz * pz - p.r * p.r;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) { const D = B * B - A * C; if (D < 0) return false; sa = (-B - Math.sqrt(D)) / A; sb = (-B + Math.sqrt(D)) / A; }
      else if (C > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(du) > 1e-9) { za = -wu / du; zb = (p.L - wu) / du; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (wu < 0 || wu > p.L) return false;
      const lo = Math.max(sa, za), hi = Math.min(sb, zb);
      if (hi < lo) return false;
      s = hi;
      if (zb < sb) { const g = du > 0 ? 1 : -1; hnx = u[0] * g; hny = u[1] * g; hnz = u[2] * g; }
      else { hnx = (px + s * dx) / p.r; hny = (py + s * dy) / p.r; hnz = (pz + s * dz) / p.r; }
    } else {
      const cx = p.c[0], cy = p.c[1], RR = p.R * p.R;
      const inside = v => { const x = ox + v - cx, y = oy + v - cy; return x * x + y * y <= RR && v <= p.h(x + cx, y + cy); };
      // 粗く探してから半画素ずつ詰める
      for (s = p.z1; s >= p.z0 && !inside(s); s -= 1.5);
      if (s < p.z0) return false;
      if (inside(s + 1)) s += 1; else if (inside(s + 0.5)) s += 0.5;
      const x = ox + s, y = oy + s, rx = x - cx, ry = y - cy;
      if (s < p.h(x, y) - 0.8) { const l = Math.hypot(rx, ry) || 1; hnx = rx / l; hny = ry / l; hnz = 0; }
      else {
        const gx = (p.h(x + 0.7, y) - p.h(x - 0.7, y)) / 1.4, gy = (p.h(x, y + 0.7) - p.h(x, y - 0.7)) / 1.4, l = Math.hypot(gx, gy, 1);
        hnx = -gx / l; hny = -gy / l; hnz = 1 / l;
      }
    }
    hs = s;
    return true;
  }

  const NEAR = [-1, 1, -SIZE, SIZE];
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }
  const cache = [];
  function render(t) {
    if (cache[t]) { out.set(cache[t]); ctx.putImageData(img, 0, 0); return; }
    prims = []; backs = []; marks = []; tops = []; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const b = p.bx;
      for (let y = b[2]; y <= b[3]; y++) {
        for (let x = b[0]; x <= b[1]; x++) {
          const i = y * SIZE + x;
          if (dep[i] >= p.far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(X0 + hs, Y0 + hs, hs, hnx, hny, hnz, hin); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const b of backs) {
      if (b[0] < 2 || b[1] < 2 || b[0] > SIZE - 3 || b[1] > SIZE - 3) continue;
      const i = b[1] * SIZE + b[0];
      if (!col[i] || oid[i] === -1) { col[i] = b[2]; lin[i] = b[2]; oid[i] = -1; }
    }
    // 立体どうしの境目には濃い線を入れる
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + NEAR[k];
          if (col[j] && oid[j] > 0 && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    // 外周の1px輪郭
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE])) buf[i] = OUT;
      }
    }
    for (const m of marks) {
      const a = m[0], b = m[1], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n), i = y * SIZE + x;
        if (!col[i] || oid[i] === -1 || dep[i] <= a[2] + (b[2] - a[2]) * k / n + m[3]) put(x, y, m[2]);
      }
    }
    for (const q of tops) put(q[0], q[1], q[2]);
    out.set(buf);
    cache[t] = buf.slice();
    ctx.putImageData(img, 0, 0);
  }

  OY = 52; OX = 40;
  const china = ramp("#eef0f6", 0.36), shadec = ramp("#cfd3e4", 0.4), gold = ramp("#e8b53a"), sauce = ramp("#8a4a1c", 0.55), sauceL = ramp("#b86e28", 0.45);
  function oval(rx, ry, n) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([Math.cos(i * TAU / n) * rx, Math.sin(i * TAU / n) * ry]);
    return p;
  }
  function build(t, S) {
    S.zp(0, 1.6, oval(24, 17, 20), shadec);
    S.edge(() => S.zp(1.6, 4, oval(28, 20, 24), china, (x, y, z, nx, ny, nz) => {
      const r = Math.hypot(x / 28, y / 20);
      if (r > 0.89) return gold;
      if (r > 0.62 && r < 0.68) return shadec;
      return china;
    }));
    S.cyl(0, 0, 4, 9, 9, 6, china, (x, y, z) => (z < 5.4 ? gold : china));
    // 後ろの取っ手
    S.edge(() => S.chain([[-16, 0, 23], [-23, 0, 25], [-27, 0, 20], [-24, 0, 13], [-14, 0, 12]], 2.2, 2.2, china));
    S.dot([-27, 2.4, 21], gold[2], 4);
    // 舟形の胴
    S.edge(() => S.grp(() => {
      S.ell(0, 0, 21, 19, 12.5, 14, china, (x, y, z, nx, ny, nz) => {
        if (z > 21.6) {
          const r = Math.hypot(x / 19, y / 12.5);
          if (r > 0.86) return gold;
          const wave = Math.sin(x * 0.5 + y * 0.8 - t * TAU / 24);
          return wave > 0.82 ? sauceL : sauce;
        }
        if (z > 18.6 && z < 20) return gold;
        return china;
      }, 22);
      // 注ぎ口
      S.plate([0, 0, 19], [1, 0, 0], [0, 0, 1], [[12, -5], [27, 7], [26, 8.5], [12, 3]], 6, china, (x, y, z) => (z - 19 > (x - 12) * 0.42 + 1.6 ? gold : china));
    }));
    S.path([[-6, -3, 22.4], [-2, -4, 22.4], [3, -3, 22.4]], sauce[4], 3);
    S.dot([-9, 1, 22.4], WHITE, 3);
    S.dot([-8, 1, 22.4], sauce[4], 3);
    // 胴の花模様
    S.stamp([1, 12.6, 14], [".g.", "gbg", ".g."], { g: gold[2], b: hx("#5a78d0") }, 6);
    S.dot([-6, 12, 14], gold[2], 5);
    S.dot([8, 12, 14], gold[2], 5);
    S.steam([-9, -1, 26], 17, t, 0);
    S.steam([2, 1, 27], 21, t, 1);
    S.steam([11, -2, 25], 15, t, 2);
    S.tw(t, 12, [-12, 16, 4], gold[3]);
    S.tw(t, 34, [27, 0, 27], gold[3]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return gravy_boat_porcelain_iso;
},
function(){
const fx_rainbow_meteor_drop_iso = (() => {
  // 七色の流星撃　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)を飛ばし、立体の手前の面を求めて上面・左面・右面の明暗を決める。
  const SIZE = 80, N = 48, LEN = SIZE * SIZE, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  let OX = 40, OY = 48;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  let prims = [], backs = [], marks = [], tops = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + x - y), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  // 頂点群から画面上の描画範囲を出す
  function add(k, o, pts, mat, pat) {
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9, e = -1e9;
    for (const p of pts) {
      const sx = OX + p[0] - p[1], sy = OY + (p[0] + p[1]) * 0.5 - p[2], v = p[0] + p[1] + p[2];
      if (sx < a) a = sx; if (sx > b) b = sx; if (sy < c) c = sy; if (sy > d) d = sy; if (v > e) e = v;
    }
    o.k = k; o.mat = mat; o.pat = pat; o.id = gid || ++nid; o.s = strong; o.far = e + 1;
    o.bx = [Math.max(2, Math.floor(a) - 1), Math.min(SIZE - 3, Math.ceil(b) + 1), Math.max(2, Math.floor(c) - 1), Math.min(SIZE - 3, Math.ceil(d) + 1)];
    prims.push(o);
  }
  function corners(x0, x1, y0, y1, z0, z1) {
    const r = [];
    for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) r.push([x, y, z]);
    return r;
  }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function unit(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }

  const S = {
    // 原点o・面内の軸U,Vに置いた凸多角形を、厚みthだけ押し広げた板（両側に半分ずつ）
    plate(o, U, V, pts, th, mat, pat) {
      const W = unit(cross(U, V)), h = th / 2;
      const P = pts.map(p => [o[0] + U[0] * p[0] + V[0] * p[1], o[1] + U[1] * p[0] + V[1] * p[1], o[2] + U[2] * p[0] + V[2] * p[1]]);
      const mid = [0, 0, 0];
      for (const p of P) for (let i = 0; i < 3; i++) mid[i] += p[i] / P.length;
      const pl = [];
      const push = (n, q) => {
        let d = n[0] * q[0] + n[1] * q[1] + n[2] * q[2];
        if (n[0] * mid[0] + n[1] * mid[1] + n[2] * mid[2] > d) { n = [-n[0], -n[1], -n[2]]; d = -d; }
        pl.push(n[0], n[1], n[2], d);
      };
      for (const s of [-1, 1]) {
        const q = [P[0][0] + W[0] * h * s, P[0][1] + W[1] * h * s, P[0][2] + W[2] * h * s];
        const n = [W[0] * s, W[1] * s, W[2] * s];
        pl.push(n[0], n[1], n[2], n[0] * q[0] + n[1] * q[1] + n[2] * q[2]);
      }
      for (let i = 0; i < P.length; i++) {
        const a = P[i], b = P[(i + 1) % P.length];
        push(unit(cross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], W)), a);
      }
      const all = [];
      for (const p of P) for (const s of [-h, h]) all.push([p[0] + W[0] * s, p[1] + W[1] * s, p[2] + W[2] * s]);
      add(0, { pl }, all, mat, pat);
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0] }, corners(x0, x1, y0, y1, z0, z1), mat, pat);
    },
    zp(z0, z1, pts, mat, pat) { S.plate([0, 0, (z0 + z1) / 2], [1, 0, 0], [0, 1, 0], pts, z1 - z0, mat, pat); },
    yp(y0, y1, pts, mat, pat) { S.plate([0, (y0 + y1) / 2, 0], [1, 0, 0], [0, 0, 1], pts, y1 - y0, mat, pat); },
    xp(x0, x1, pts, mat, pat) { S.plate([(x0 + x1) / 2, 0, 0], [0, 1, 0], [0, 0, 1], pts, x1 - x0, mat, pat); },
    // 縦向きの円すい台
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const r = Math.max(r0, r1);
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], w: 0 }, corners(cx - r, cx + r, cy - r, cy + r, z0, z1), mat, pat);
    },
    // 器：壁の厚みw、中身の高さzf
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      const r = Math.max(r0, r1);
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], w, zf }, corners(cx - r, cx + r, cy - r, cy + r, z0, z1), mat, pat);
    },
    // 楕円体。zc を指定するとその高さで水平に切る
    ell(cx, cy, cz, rx, ry, rz, mat, pat, zc) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], zc }, corners(cx - rx, cx + rx, cy - ry, cy + ry, cz - rz, zc === undefined ? cz + rz : zc), mat, pat);
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 任意の向きの円柱
    rod(p, q, r, mat, pat) {
      const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], L = Math.hypot(d[0], d[1], d[2]);
      const pts = corners(p[0] - r, p[0] + r, p[1] - r, p[1] + r, p[2] - r, p[2] + r).concat(corners(q[0] - r, q[0] + r, q[1] - r, q[1] + r, q[2] - r, q[2] + r));
      add(3, { p, u: unit(d), L, r }, pts, mat, pat);
    },
    // 高さ関数 h(x,y) で盛り上がる円形の地形や粘土
    field(cx, cy, R, z0, z1, h, mat, pat) { add(4, { c: [cx, cy], R, z0, z1, h }, corners(cx - R, cx + R, cy - R, cy + R, z0, z1), mat, pat); },
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.9, Math.min(r0, r1) * 0.8)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    edge(fn) { const s = strong; strong = true; fn(); strong = s; },
    // 背景側の画素（立体が無い所だけ塗る。ガラスの地などに使う）
    under(x, y, c) { backs.push([Math.round(x), Math.round(y), c]); },
    // 奥行き判定つきの線と点
    line(p, q, c, tol) { marks.push([scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    dot(p, c, tol) { S.line(p, p, c, tol); },
    // 小さなドット絵を表面に貼る
    stamp(p, rows, pal, tol) {
      const s = scr(p[0], p[1], p[2]);
      for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
        const ch = rows[j][i];
        if (ch === ".") continue;
        const q = [s[0] + i - (rows[j].length >> 1), s[1] + j - (rows.length >> 1), s[2]];
        marks.push([q, q, pal[ch], tol === undefined ? 4 : tol]);
      }
    },
    // 最前面の画素
    px(x, y, c) { tops.push([Math.round(x), Math.round(y), c]); },
    seg2(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) S.px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
    },
    spark(x, y, r, c) {
      S.px(x, y, WHITE);
      for (let k = 1; k <= r; k++) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) S.px(x + d[0] * k, y + d[1] * k, k === r ? c : WHITE);
    },
    // 時刻 at から8コマだけ光る星
    tw(t, at, p, c) {
      const a = (t - at + N) % N;
      if (a < 8) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], [1, 2, 3, 3, 3, 2, 1, 1][a], c || hx("#ffe66d")); }
    },
    // ゆらゆら昇る湯気
    steam(p, h, t, seed) {
      const s = scr(p[0], p[1], p[2]), pts = [];
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(t / 2) + seed * 5 + 240) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.45 - t * TAU / 24 + seed) * 1.8);
        pts.push([x, s[1] - k]);
        if (k < h - 5) pts.push([x + 1, s[1] - k]);
      }
      const edge = hx("#968db3"), body = hx("#f4f6ff");
      for (const m of pts) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) S.px(m[0] + d[0], m[1] + d[1], edge);
      for (const m of pts) S.px(m[0], m[1], body);
    },
    scr
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hin = false;
  function hit(p, ox, oy) {
    let s;
    hin = false;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2], num = P[i + 3] - (P[i] * ox + P[i + 1] * oy);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo = Math.max(sa, q[2]);
      if (sb >= q[3]) {
        if (q[3] < lo) return false;
        s = q[3]; hnx = 0; hny = 0; hnz = 1;
        if (p.w) {
          const x = ux + s, y = uy + s, ri = q[4] + kk * (q[3] - q[2]) - p.w;
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - p.w, Bi = ux + uy - kk * v0, Ci = ux * ux + uy * uy - v0 * v0, Di = Bi * Bi - A * Ci;
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9;
            if (p.zf >= wall) s = p.zf;
            else { s = wall; const wx = ux + s, wy = uy + s, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.15; }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s, y = uy + s, r = w0 + kk * s, l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = -c[2] / e[2], ex = 1 / e[0], ey = 1 / e[1], ez = 1 / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      if (p.zc !== undefined && s > p.zc) {
        if ((-B - sq) / A > p.zc) return false;
        s = p.zc; hnx = 0; hny = 0; hnz = 1;
      } else {
        const nx = (x + s * ex) * ex, ny = (y + s * ey) * ey, nz = (z + s * ez) * ez, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    } else if (p.k === 3) {
      const o = p.p, u = p.u, wx = ox - o[0], wy = oy - o[1], wz = -o[2];
      const du = u[0] + u[1] + u[2], wu = wx * u[0] + wy * u[1] + wz * u[2];
      const dx = 1 - du * u[0], dy = 1 - du * u[1], dz = 1 - du * u[2];
      const px = wx - wu * u[0], py = wy - wu * u[1], pz = wz - wu * u[2];
      const A = dx * dx + dy * dy + dz * dz, B = px * dx + py * dy + pz * dz, C = px * px + py * py + pz * pz - p.r * p.r;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) { const D = B * B - A * C; if (D < 0) return false; sa = (-B - Math.sqrt(D)) / A; sb = (-B + Math.sqrt(D)) / A; }
      else if (C > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(du) > 1e-9) { za = -wu / du; zb = (p.L - wu) / du; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (wu < 0 || wu > p.L) return false;
      const lo = Math.max(sa, za), hi = Math.min(sb, zb);
      if (hi < lo) return false;
      s = hi;
      if (zb < sb) { const g = du > 0 ? 1 : -1; hnx = u[0] * g; hny = u[1] * g; hnz = u[2] * g; }
      else { hnx = (px + s * dx) / p.r; hny = (py + s * dy) / p.r; hnz = (pz + s * dz) / p.r; }
    } else {
      const cx = p.c[0], cy = p.c[1], RR = p.R * p.R;
      const inside = v => { const x = ox + v - cx, y = oy + v - cy; return x * x + y * y <= RR && v <= p.h(x + cx, y + cy); };
      // 粗く探してから半画素ずつ詰める
      for (s = p.z1; s >= p.z0 && !inside(s); s -= 1.5);
      if (s < p.z0) return false;
      if (inside(s + 1)) s += 1; else if (inside(s + 0.5)) s += 0.5;
      const x = ox + s, y = oy + s, rx = x - cx, ry = y - cy;
      if (s < p.h(x, y) - 0.8) { const l = Math.hypot(rx, ry) || 1; hnx = rx / l; hny = ry / l; hnz = 0; }
      else {
        const gx = (p.h(x + 0.7, y) - p.h(x - 0.7, y)) / 1.4, gy = (p.h(x, y + 0.7) - p.h(x, y - 0.7)) / 1.4, l = Math.hypot(gx, gy, 1);
        hnx = -gx / l; hny = -gy / l; hnz = 1 / l;
      }
    }
    hs = s;
    return true;
  }

  const NEAR = [-1, 1, -SIZE, SIZE];
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }
  const cache = [];
  function render(t) {
    if (cache[t]) { out.set(cache[t]); ctx.putImageData(img, 0, 0); return; }
    prims = []; backs = []; marks = []; tops = []; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const b = p.bx;
      for (let y = b[2]; y <= b[3]; y++) {
        for (let x = b[0]; x <= b[1]; x++) {
          const i = y * SIZE + x;
          if (dep[i] >= p.far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(X0 + hs, Y0 + hs, hs, hnx, hny, hnz, hin); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const b of backs) {
      if (b[0] < 2 || b[1] < 2 || b[0] > SIZE - 3 || b[1] > SIZE - 3) continue;
      const i = b[1] * SIZE + b[0];
      if (!col[i] || oid[i] === -1) { col[i] = b[2]; lin[i] = b[2]; oid[i] = -1; }
    }
    // 立体どうしの境目には濃い線を入れる
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + NEAR[k];
          if (col[j] && oid[j] > 0 && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    // 外周の1px輪郭
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE])) buf[i] = OUT;
      }
    }
    for (const m of marks) {
      const a = m[0], b = m[1], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n), i = y * SIZE + x;
        if (!col[i] || oid[i] === -1 || dep[i] <= a[2] + (b[2] - a[2]) * k / n + m[3]) put(x, y, m[2]);
      }
    }
    for (const q of tops) put(q[0], q[1], q[2]);
    out.set(buf);
    cache[t] = buf.slice();
    ctx.putImageData(img, 0, 0);
  }

  OY = 56; OX = 40;
  const cols = ["#ee3446", "#ffc928", "#33bd58", "#2f86f0", "#9a52dd"].map(c => ramp(c, 0.45)), ringc = ramp("#5a478f"), ringl = ramp("#a58be0", 0.4), whitec = ramp("#f8faff", 0.18);
  function star(S, p, r, a, c) {
    const pts = (k, n) => [[0, 0], [Math.cos(a + k * TAU / 5) * r, Math.sin(a + k * TAU / 5) * r], [Math.cos(a + (k + 0.5) * TAU / 5) * r * 0.48, Math.sin(a + (k + 0.5) * TAU / 5) * r * 0.48], [Math.cos(a + (k - 0.5) * TAU / 5) * r * 0.48, Math.sin(a + (k - 0.5) * TAU / 5) * r * 0.48]];
    S.edge(() => S.grp(() => {
      for (let k = 0; k < 5; k++) {
        const q = pts(k);
        S.plate(p, [0.707, -0.707, 0], [0, 0, 1], [q[3], q[1], q[2], q[0]], 3, c);
      }
    }));
  }
  function build(t, S) {
    // 地面の着弾陣
    S.zp(0, 2, (() => { const p = []; for (let i = 0; i < 24; i++) p.push([Math.cos(i * TAU / 24) * 21, Math.sin(i * TAU / 24) * 21]); return p; })(), ringc, (x, y) => {
      const r = Math.hypot(x, y), a = Math.atan2(y, x) + t * TAU / 96;
      if (r > 18.5 && r < 20) return ringl;
      if (r > 14 && r < 17 && ((a * 12 / TAU + 24) % 1) < 0.35) return ringl;
      if (r < 12 && r > 10.8) return ringl;
      return ringc;
    });
    // 5本が順番に降り注ぐ
    const from = [[-20, 5, 27], [-15, -4, 40], [-7, -11, 43], [7, -15, 35], [7, -22, 23]];
    let flash = 99;
    for (let i = 0; i < 5; i++) {
      const a = (t + i * 48 / 5) % 48 | 0, k = a / 34, col = cols[i];
      const f = from[i];
      if (a < 34) {
        const at = q => [f[0] * (1 - q), f[1] * (1 - q), f[2] * (1 - q) + 5];
        const q = 0.08 + k * 0.92;
        for (let j = 9; j >= 1; j--) {
          const tq = q - j * 0.056;
          if (tq < 0) continue;
          S.ball(at(tq), 2.8 - j * 0.23, j < 3 ? [col[2], col[3], col[4], col[4], col[4]] : col);
        }
        star(S, at(q), 5.6, a * 0.35 + i, col);
        const p = at(q);
        S.dot([p[0] + 2, p[1] + 2, p[2] + 1], WHITE, 6);
      } else {
        flash = Math.min(flash, a - 34);
        const s = (a - 34) / 14, r = 3 + s * 14;
        for (let j = 0; j < 10; j++) {
          const g = j * TAU / 10 + i, rr = r * (j % 2 ? 0.62 : 1);
          S.ball([Math.cos(g) * rr, Math.sin(g) * rr, 3 + Math.sin(s * Math.PI) * 4], j % 2 ? 1 : 1.7 - s * 0.7, s < 0.5 ? whitec : col);
        }
      }
    }
    // 中央の光の柱と星型
    const pulse = flash < 14 ? 1 - flash / 14 : 0;
    const c = S.scr(0, 0, 6), n = 3 + Math.round(pulse * 6);
    for (let i = -n; i <= n; i++) {
      S.px(c[0] + i, c[1], WHITE);
      if (Math.abs(i) <= (n >> 1) + 1) { S.px(c[0], c[1] + i, WHITE); S.px(c[0] + i, c[1] + i, hx("#ffe9a0")); S.px(c[0] + i, c[1] - i, hx("#ffe9a0")); }
    }
    for (let dy = -2; dy <= 2; dy++) for (let dx = -3; dx <= 3; dx++) if (Math.abs(dx) + Math.abs(dy) * 1.5 <= 3) S.px(c[0] + dx, c[1] + dy, WHITE);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return fx_rainbow_meteor_drop_iso;
},
function(){
const ui_web_focus_blur_lens_iso = (() => {
  // 焦点合わせUI　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)を飛ばし、立体の手前の面を求めて上面・左面・右面の明暗を決める。
  const SIZE = 80, N = 48, LEN = SIZE * SIZE, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  let OX = 40, OY = 48;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  let prims = [], backs = [], marks = [], tops = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + x - y), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  // 頂点群から画面上の描画範囲を出す
  function add(k, o, pts, mat, pat) {
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9, e = -1e9;
    for (const p of pts) {
      const sx = OX + p[0] - p[1], sy = OY + (p[0] + p[1]) * 0.5 - p[2], v = p[0] + p[1] + p[2];
      if (sx < a) a = sx; if (sx > b) b = sx; if (sy < c) c = sy; if (sy > d) d = sy; if (v > e) e = v;
    }
    o.k = k; o.mat = mat; o.pat = pat; o.id = gid || ++nid; o.s = strong; o.far = e + 1;
    o.bx = [Math.max(2, Math.floor(a) - 1), Math.min(SIZE - 3, Math.ceil(b) + 1), Math.max(2, Math.floor(c) - 1), Math.min(SIZE - 3, Math.ceil(d) + 1)];
    prims.push(o);
  }
  function corners(x0, x1, y0, y1, z0, z1) {
    const r = [];
    for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) r.push([x, y, z]);
    return r;
  }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function unit(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }

  const S = {
    // 原点o・面内の軸U,Vに置いた凸多角形を、厚みthだけ押し広げた板（両側に半分ずつ）
    plate(o, U, V, pts, th, mat, pat) {
      const W = unit(cross(U, V)), h = th / 2;
      const P = pts.map(p => [o[0] + U[0] * p[0] + V[0] * p[1], o[1] + U[1] * p[0] + V[1] * p[1], o[2] + U[2] * p[0] + V[2] * p[1]]);
      const mid = [0, 0, 0];
      for (const p of P) for (let i = 0; i < 3; i++) mid[i] += p[i] / P.length;
      const pl = [];
      const push = (n, q) => {
        let d = n[0] * q[0] + n[1] * q[1] + n[2] * q[2];
        if (n[0] * mid[0] + n[1] * mid[1] + n[2] * mid[2] > d) { n = [-n[0], -n[1], -n[2]]; d = -d; }
        pl.push(n[0], n[1], n[2], d);
      };
      for (const s of [-1, 1]) {
        const q = [P[0][0] + W[0] * h * s, P[0][1] + W[1] * h * s, P[0][2] + W[2] * h * s];
        const n = [W[0] * s, W[1] * s, W[2] * s];
        pl.push(n[0], n[1], n[2], n[0] * q[0] + n[1] * q[1] + n[2] * q[2]);
      }
      for (let i = 0; i < P.length; i++) {
        const a = P[i], b = P[(i + 1) % P.length];
        push(unit(cross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], W)), a);
      }
      const all = [];
      for (const p of P) for (const s of [-h, h]) all.push([p[0] + W[0] * s, p[1] + W[1] * s, p[2] + W[2] * s]);
      add(0, { pl }, all, mat, pat);
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0] }, corners(x0, x1, y0, y1, z0, z1), mat, pat);
    },
    zp(z0, z1, pts, mat, pat) { S.plate([0, 0, (z0 + z1) / 2], [1, 0, 0], [0, 1, 0], pts, z1 - z0, mat, pat); },
    yp(y0, y1, pts, mat, pat) { S.plate([0, (y0 + y1) / 2, 0], [1, 0, 0], [0, 0, 1], pts, y1 - y0, mat, pat); },
    xp(x0, x1, pts, mat, pat) { S.plate([(x0 + x1) / 2, 0, 0], [0, 1, 0], [0, 0, 1], pts, x1 - x0, mat, pat); },
    // 縦向きの円すい台
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const r = Math.max(r0, r1);
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], w: 0 }, corners(cx - r, cx + r, cy - r, cy + r, z0, z1), mat, pat);
    },
    // 器：壁の厚みw、中身の高さzf
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      const r = Math.max(r0, r1);
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], w, zf }, corners(cx - r, cx + r, cy - r, cy + r, z0, z1), mat, pat);
    },
    // 楕円体。zc を指定するとその高さで水平に切る
    ell(cx, cy, cz, rx, ry, rz, mat, pat, zc) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], zc }, corners(cx - rx, cx + rx, cy - ry, cy + ry, cz - rz, zc === undefined ? cz + rz : zc), mat, pat);
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 任意の向きの円柱
    rod(p, q, r, mat, pat) {
      const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], L = Math.hypot(d[0], d[1], d[2]);
      const pts = corners(p[0] - r, p[0] + r, p[1] - r, p[1] + r, p[2] - r, p[2] + r).concat(corners(q[0] - r, q[0] + r, q[1] - r, q[1] + r, q[2] - r, q[2] + r));
      add(3, { p, u: unit(d), L, r }, pts, mat, pat);
    },
    // 高さ関数 h(x,y) で盛り上がる円形の地形や粘土
    field(cx, cy, R, z0, z1, h, mat, pat) { add(4, { c: [cx, cy], R, z0, z1, h }, corners(cx - R, cx + R, cy - R, cy + R, z0, z1), mat, pat); },
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.9, Math.min(r0, r1) * 0.8)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    edge(fn) { const s = strong; strong = true; fn(); strong = s; },
    // 背景側の画素（立体が無い所だけ塗る。ガラスの地などに使う）
    under(x, y, c) { backs.push([Math.round(x), Math.round(y), c]); },
    // 奥行き判定つきの線と点
    line(p, q, c, tol) { marks.push([scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    dot(p, c, tol) { S.line(p, p, c, tol); },
    // 小さなドット絵を表面に貼る
    stamp(p, rows, pal, tol) {
      const s = scr(p[0], p[1], p[2]);
      for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
        const ch = rows[j][i];
        if (ch === ".") continue;
        const q = [s[0] + i - (rows[j].length >> 1), s[1] + j - (rows.length >> 1), s[2]];
        marks.push([q, q, pal[ch], tol === undefined ? 4 : tol]);
      }
    },
    // 最前面の画素
    px(x, y, c) { tops.push([Math.round(x), Math.round(y), c]); },
    seg2(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) S.px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
    },
    spark(x, y, r, c) {
      S.px(x, y, WHITE);
      for (let k = 1; k <= r; k++) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) S.px(x + d[0] * k, y + d[1] * k, k === r ? c : WHITE);
    },
    // 時刻 at から8コマだけ光る星
    tw(t, at, p, c) {
      const a = (t - at + N) % N;
      if (a < 8) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], [1, 2, 3, 3, 3, 2, 1, 1][a], c || hx("#ffe66d")); }
    },
    // ゆらゆら昇る湯気
    steam(p, h, t, seed) {
      const s = scr(p[0], p[1], p[2]), pts = [];
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(t / 2) + seed * 5 + 240) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.45 - t * TAU / 24 + seed) * 1.8);
        pts.push([x, s[1] - k]);
        if (k < h - 5) pts.push([x + 1, s[1] - k]);
      }
      const edge = hx("#968db3"), body = hx("#f4f6ff");
      for (const m of pts) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) S.px(m[0] + d[0], m[1] + d[1], edge);
      for (const m of pts) S.px(m[0], m[1], body);
    },
    scr
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hin = false;
  function hit(p, ox, oy) {
    let s;
    hin = false;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2], num = P[i + 3] - (P[i] * ox + P[i + 1] * oy);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo = Math.max(sa, q[2]);
      if (sb >= q[3]) {
        if (q[3] < lo) return false;
        s = q[3]; hnx = 0; hny = 0; hnz = 1;
        if (p.w) {
          const x = ux + s, y = uy + s, ri = q[4] + kk * (q[3] - q[2]) - p.w;
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - p.w, Bi = ux + uy - kk * v0, Ci = ux * ux + uy * uy - v0 * v0, Di = Bi * Bi - A * Ci;
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9;
            if (p.zf >= wall) s = p.zf;
            else { s = wall; const wx = ux + s, wy = uy + s, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.15; }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s, y = uy + s, r = w0 + kk * s, l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = -c[2] / e[2], ex = 1 / e[0], ey = 1 / e[1], ez = 1 / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      if (p.zc !== undefined && s > p.zc) {
        if ((-B - sq) / A > p.zc) return false;
        s = p.zc; hnx = 0; hny = 0; hnz = 1;
      } else {
        const nx = (x + s * ex) * ex, ny = (y + s * ey) * ey, nz = (z + s * ez) * ez, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    } else if (p.k === 3) {
      const o = p.p, u = p.u, wx = ox - o[0], wy = oy - o[1], wz = -o[2];
      const du = u[0] + u[1] + u[2], wu = wx * u[0] + wy * u[1] + wz * u[2];
      const dx = 1 - du * u[0], dy = 1 - du * u[1], dz = 1 - du * u[2];
      const px = wx - wu * u[0], py = wy - wu * u[1], pz = wz - wu * u[2];
      const A = dx * dx + dy * dy + dz * dz, B = px * dx + py * dy + pz * dz, C = px * px + py * py + pz * pz - p.r * p.r;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) { const D = B * B - A * C; if (D < 0) return false; sa = (-B - Math.sqrt(D)) / A; sb = (-B + Math.sqrt(D)) / A; }
      else if (C > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(du) > 1e-9) { za = -wu / du; zb = (p.L - wu) / du; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (wu < 0 || wu > p.L) return false;
      const lo = Math.max(sa, za), hi = Math.min(sb, zb);
      if (hi < lo) return false;
      s = hi;
      if (zb < sb) { const g = du > 0 ? 1 : -1; hnx = u[0] * g; hny = u[1] * g; hnz = u[2] * g; }
      else { hnx = (px + s * dx) / p.r; hny = (py + s * dy) / p.r; hnz = (pz + s * dz) / p.r; }
    } else {
      const cx = p.c[0], cy = p.c[1], RR = p.R * p.R;
      const inside = v => { const x = ox + v - cx, y = oy + v - cy; return x * x + y * y <= RR && v <= p.h(x + cx, y + cy); };
      // 粗く探してから半画素ずつ詰める
      for (s = p.z1; s >= p.z0 && !inside(s); s -= 1.5);
      if (s < p.z0) return false;
      if (inside(s + 1)) s += 1; else if (inside(s + 0.5)) s += 0.5;
      const x = ox + s, y = oy + s, rx = x - cx, ry = y - cy;
      if (s < p.h(x, y) - 0.8) { const l = Math.hypot(rx, ry) || 1; hnx = rx / l; hny = ry / l; hnz = 0; }
      else {
        const gx = (p.h(x + 0.7, y) - p.h(x - 0.7, y)) / 1.4, gy = (p.h(x, y + 0.7) - p.h(x, y - 0.7)) / 1.4, l = Math.hypot(gx, gy, 1);
        hnx = -gx / l; hny = -gy / l; hnz = 1 / l;
      }
    }
    hs = s;
    return true;
  }

  const NEAR = [-1, 1, -SIZE, SIZE];
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }
  const cache = [];
  function render(t) {
    if (cache[t]) { out.set(cache[t]); ctx.putImageData(img, 0, 0); return; }
    prims = []; backs = []; marks = []; tops = []; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const b = p.bx;
      for (let y = b[2]; y <= b[3]; y++) {
        for (let x = b[0]; x <= b[1]; x++) {
          const i = y * SIZE + x;
          if (dep[i] >= p.far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(X0 + hs, Y0 + hs, hs, hnx, hny, hnz, hin); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const b of backs) {
      if (b[0] < 2 || b[1] < 2 || b[0] > SIZE - 3 || b[1] > SIZE - 3) continue;
      const i = b[1] * SIZE + b[0];
      if (!col[i] || oid[i] === -1) { col[i] = b[2]; lin[i] = b[2]; oid[i] = -1; }
    }
    // 立体どうしの境目には濃い線を入れる
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + NEAR[k];
          if (col[j] && oid[j] > 0 && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    // 外周の1px輪郭
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE])) buf[i] = OUT;
      }
    }
    for (const m of marks) {
      const a = m[0], b = m[1], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n), i = y * SIZE + x;
        if (!col[i] || oid[i] === -1 || dep[i] <= a[2] + (b[2] - a[2]) * k / n + m[3]) put(x, y, m[2]);
      }
    }
    for (const q of tops) put(q[0], q[1], q[2]);
    out.set(buf);
    cache[t] = buf.slice();
    ctx.putImageData(img, 0, 0);
  }

  OY = 44; OX = 40;
  const blue = ramp("#2a7cf0"), rim = ramp("#4b4668"), silver = ramp("#c6cbe0"), lens = ramp("#8fd8f8", 0.35), lensD = ramp("#5ab4e8", 0.4), sharp = ramp("#2f9a78"), soft = ramp("#c4d2ee", 0.25), soft2 = ramp("#d8c8ee", 0.25), lit = ramp("#3ee06a", 0.3);
  function build(t, S) {
    // 締まって、止まって、ゆっくり開く
    let k;
    if (t < 10) k = 0; else if (t < 16) k = (t - 10) / 6; else if (t < 34) k = 1; else k = Math.max(0, 1 - (t - 34) / 10);
    const a = 17 - k * 2.5, locked = t >= 16 && t < 34;
    // ぼけた下地の板
    S.box(-11, 11, -11, 11, 0, 1.4, soft, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return soft;
      const c = (Math.floor((x + 11) / 4.4) + Math.floor((y + 11) / 4.4)) & 1;
      return c ? soft2 : soft;
    });
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const x = sx * a, y = sy * a;
      S.edge(() => S.grp(() => {
        S.box(Math.min(x, x - sx * 11), Math.max(x, x - sx * 11), Math.min(y, y - sy * 2.8), Math.max(y, y - sy * 2.8), 2, 5, blue);
        S.box(Math.min(x, x - sx * 2.8), Math.max(x, x - sx * 2.8), Math.min(y, y - sy * 11), Math.max(y, y - sy * 11), 2, 5, blue);
      }));
    }
    // ピント輪
    S.edge(() => S.tube(0, 0, 2, 8, 9, 9, 2.4, 5.5, rim, (x, y, z, nx, ny, nz, i) => {
      const r = Math.hypot(x, y);
      if (i && nz > 0.9) {
        if (r > 5.2) return lensD;
        return ((Math.floor(x / 3) + Math.floor(y / 3)) & 1) ? sharp : lens;
      }
      if (nz > 0.9) return silver;
      const g = (Math.atan2(y, x) + k * 1.6 + 7) * 22 / TAU;
      return z > 3 && z < 7 && (g % 1) < 0.35 ? silver : rim;
    }));
    S.path([[-4.5, 1.5, 5.7], [-4.5, -2, 5.7], [-1.5, -4.5, 5.7]], WHITE, 3);
    const c = S.scr(0, 0, 6), dotc = locked ? lit : silver;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -3; dx <= 3; dx++) if (dx * dx / 10 + dy * dy / 4.6 <= 1) S.px(c[0] + dx, c[1] + dy, dy < 0 || dx < 0 ? dotc[2] : dotc[1]);
    S.px(c[0] - 1, c[1] - 1, WHITE);
    if (t >= 16 && t < 24) S.spark(c[0], c[1], [2, 4, 6, 7, 6, 5, 3, 2][t - 16], lit[3]);
    // 中央へ向かう目印
    if (locked && t % 8 < 5) for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
      const p = S.scr(dx * 15, dy * 15, 4);
      S.seg2(p[0] - 1, p[1], p[0] + 1, p[1], lit[2]);
      S.seg2(p[0], p[1] - 1, p[0], p[1] + 1, lit[2]);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ui_web_focus_blur_lens_iso;
},
function(){
const magnetic_sand_hourglass_toy_iso = (() => {
  // 磁気砂時計　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)を飛ばし、立体の手前の面を求めて上面・左面・右面の明暗を決める。
  const SIZE = 80, N = 48, LEN = SIZE * SIZE, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  let OX = 40, OY = 48;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  let prims = [], backs = [], marks = [], tops = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + x - y), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  // 頂点群から画面上の描画範囲を出す
  function add(k, o, pts, mat, pat) {
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9, e = -1e9;
    for (const p of pts) {
      const sx = OX + p[0] - p[1], sy = OY + (p[0] + p[1]) * 0.5 - p[2], v = p[0] + p[1] + p[2];
      if (sx < a) a = sx; if (sx > b) b = sx; if (sy < c) c = sy; if (sy > d) d = sy; if (v > e) e = v;
    }
    o.k = k; o.mat = mat; o.pat = pat; o.id = gid || ++nid; o.s = strong; o.far = e + 1;
    o.bx = [Math.max(2, Math.floor(a) - 1), Math.min(SIZE - 3, Math.ceil(b) + 1), Math.max(2, Math.floor(c) - 1), Math.min(SIZE - 3, Math.ceil(d) + 1)];
    prims.push(o);
  }
  function corners(x0, x1, y0, y1, z0, z1) {
    const r = [];
    for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) r.push([x, y, z]);
    return r;
  }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function unit(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }

  const S = {
    // 原点o・面内の軸U,Vに置いた凸多角形を、厚みthだけ押し広げた板（両側に半分ずつ）
    plate(o, U, V, pts, th, mat, pat) {
      const W = unit(cross(U, V)), h = th / 2;
      const P = pts.map(p => [o[0] + U[0] * p[0] + V[0] * p[1], o[1] + U[1] * p[0] + V[1] * p[1], o[2] + U[2] * p[0] + V[2] * p[1]]);
      const mid = [0, 0, 0];
      for (const p of P) for (let i = 0; i < 3; i++) mid[i] += p[i] / P.length;
      const pl = [];
      const push = (n, q) => {
        let d = n[0] * q[0] + n[1] * q[1] + n[2] * q[2];
        if (n[0] * mid[0] + n[1] * mid[1] + n[2] * mid[2] > d) { n = [-n[0], -n[1], -n[2]]; d = -d; }
        pl.push(n[0], n[1], n[2], d);
      };
      for (const s of [-1, 1]) {
        const q = [P[0][0] + W[0] * h * s, P[0][1] + W[1] * h * s, P[0][2] + W[2] * h * s];
        const n = [W[0] * s, W[1] * s, W[2] * s];
        pl.push(n[0], n[1], n[2], n[0] * q[0] + n[1] * q[1] + n[2] * q[2]);
      }
      for (let i = 0; i < P.length; i++) {
        const a = P[i], b = P[(i + 1) % P.length];
        push(unit(cross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], W)), a);
      }
      const all = [];
      for (const p of P) for (const s of [-h, h]) all.push([p[0] + W[0] * s, p[1] + W[1] * s, p[2] + W[2] * s]);
      add(0, { pl }, all, mat, pat);
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0] }, corners(x0, x1, y0, y1, z0, z1), mat, pat);
    },
    zp(z0, z1, pts, mat, pat) { S.plate([0, 0, (z0 + z1) / 2], [1, 0, 0], [0, 1, 0], pts, z1 - z0, mat, pat); },
    yp(y0, y1, pts, mat, pat) { S.plate([0, (y0 + y1) / 2, 0], [1, 0, 0], [0, 0, 1], pts, y1 - y0, mat, pat); },
    xp(x0, x1, pts, mat, pat) { S.plate([(x0 + x1) / 2, 0, 0], [0, 1, 0], [0, 0, 1], pts, x1 - x0, mat, pat); },
    // 縦向きの円すい台
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const r = Math.max(r0, r1);
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], w: 0 }, corners(cx - r, cx + r, cy - r, cy + r, z0, z1), mat, pat);
    },
    // 器：壁の厚みw、中身の高さzf
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      const r = Math.max(r0, r1);
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], w, zf }, corners(cx - r, cx + r, cy - r, cy + r, z0, z1), mat, pat);
    },
    // 楕円体。zc を指定するとその高さで水平に切る
    ell(cx, cy, cz, rx, ry, rz, mat, pat, zc) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], zc }, corners(cx - rx, cx + rx, cy - ry, cy + ry, cz - rz, zc === undefined ? cz + rz : zc), mat, pat);
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 任意の向きの円柱
    rod(p, q, r, mat, pat) {
      const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], L = Math.hypot(d[0], d[1], d[2]);
      const pts = corners(p[0] - r, p[0] + r, p[1] - r, p[1] + r, p[2] - r, p[2] + r).concat(corners(q[0] - r, q[0] + r, q[1] - r, q[1] + r, q[2] - r, q[2] + r));
      add(3, { p, u: unit(d), L, r }, pts, mat, pat);
    },
    // 高さ関数 h(x,y) で盛り上がる円形の地形や粘土
    field(cx, cy, R, z0, z1, h, mat, pat) { add(4, { c: [cx, cy], R, z0, z1, h }, corners(cx - R, cx + R, cy - R, cy + R, z0, z1), mat, pat); },
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.9, Math.min(r0, r1) * 0.8)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    edge(fn) { const s = strong; strong = true; fn(); strong = s; },
    // 背景側の画素（立体が無い所だけ塗る。ガラスの地などに使う）
    under(x, y, c) { backs.push([Math.round(x), Math.round(y), c]); },
    // 奥行き判定つきの線と点
    line(p, q, c, tol) { marks.push([scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    dot(p, c, tol) { S.line(p, p, c, tol); },
    // 小さなドット絵を表面に貼る
    stamp(p, rows, pal, tol) {
      const s = scr(p[0], p[1], p[2]);
      for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
        const ch = rows[j][i];
        if (ch === ".") continue;
        const q = [s[0] + i - (rows[j].length >> 1), s[1] + j - (rows.length >> 1), s[2]];
        marks.push([q, q, pal[ch], tol === undefined ? 4 : tol]);
      }
    },
    // 最前面の画素
    px(x, y, c) { tops.push([Math.round(x), Math.round(y), c]); },
    seg2(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) S.px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
    },
    spark(x, y, r, c) {
      S.px(x, y, WHITE);
      for (let k = 1; k <= r; k++) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) S.px(x + d[0] * k, y + d[1] * k, k === r ? c : WHITE);
    },
    // 時刻 at から8コマだけ光る星
    tw(t, at, p, c) {
      const a = (t - at + N) % N;
      if (a < 8) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], [1, 2, 3, 3, 3, 2, 1, 1][a], c || hx("#ffe66d")); }
    },
    // ゆらゆら昇る湯気
    steam(p, h, t, seed) {
      const s = scr(p[0], p[1], p[2]), pts = [];
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(t / 2) + seed * 5 + 240) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.45 - t * TAU / 24 + seed) * 1.8);
        pts.push([x, s[1] - k]);
        if (k < h - 5) pts.push([x + 1, s[1] - k]);
      }
      const edge = hx("#968db3"), body = hx("#f4f6ff");
      for (const m of pts) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) S.px(m[0] + d[0], m[1] + d[1], edge);
      for (const m of pts) S.px(m[0], m[1], body);
    },
    scr
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hin = false;
  function hit(p, ox, oy) {
    let s;
    hin = false;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2], num = P[i + 3] - (P[i] * ox + P[i + 1] * oy);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo = Math.max(sa, q[2]);
      if (sb >= q[3]) {
        if (q[3] < lo) return false;
        s = q[3]; hnx = 0; hny = 0; hnz = 1;
        if (p.w) {
          const x = ux + s, y = uy + s, ri = q[4] + kk * (q[3] - q[2]) - p.w;
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - p.w, Bi = ux + uy - kk * v0, Ci = ux * ux + uy * uy - v0 * v0, Di = Bi * Bi - A * Ci;
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9;
            if (p.zf >= wall) s = p.zf;
            else { s = wall; const wx = ux + s, wy = uy + s, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.15; }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s, y = uy + s, r = w0 + kk * s, l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = -c[2] / e[2], ex = 1 / e[0], ey = 1 / e[1], ez = 1 / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      if (p.zc !== undefined && s > p.zc) {
        if ((-B - sq) / A > p.zc) return false;
        s = p.zc; hnx = 0; hny = 0; hnz = 1;
      } else {
        const nx = (x + s * ex) * ex, ny = (y + s * ey) * ey, nz = (z + s * ez) * ez, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    } else if (p.k === 3) {
      const o = p.p, u = p.u, wx = ox - o[0], wy = oy - o[1], wz = -o[2];
      const du = u[0] + u[1] + u[2], wu = wx * u[0] + wy * u[1] + wz * u[2];
      const dx = 1 - du * u[0], dy = 1 - du * u[1], dz = 1 - du * u[2];
      const px = wx - wu * u[0], py = wy - wu * u[1], pz = wz - wu * u[2];
      const A = dx * dx + dy * dy + dz * dz, B = px * dx + py * dy + pz * dz, C = px * px + py * py + pz * pz - p.r * p.r;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) { const D = B * B - A * C; if (D < 0) return false; sa = (-B - Math.sqrt(D)) / A; sb = (-B + Math.sqrt(D)) / A; }
      else if (C > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(du) > 1e-9) { za = -wu / du; zb = (p.L - wu) / du; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (wu < 0 || wu > p.L) return false;
      const lo = Math.max(sa, za), hi = Math.min(sb, zb);
      if (hi < lo) return false;
      s = hi;
      if (zb < sb) { const g = du > 0 ? 1 : -1; hnx = u[0] * g; hny = u[1] * g; hnz = u[2] * g; }
      else { hnx = (px + s * dx) / p.r; hny = (py + s * dy) / p.r; hnz = (pz + s * dz) / p.r; }
    } else {
      const cx = p.c[0], cy = p.c[1], RR = p.R * p.R;
      const inside = v => { const x = ox + v - cx, y = oy + v - cy; return x * x + y * y <= RR && v <= p.h(x + cx, y + cy); };
      // 粗く探してから半画素ずつ詰める
      for (s = p.z1; s >= p.z0 && !inside(s); s -= 1.5);
      if (s < p.z0) return false;
      if (inside(s + 1)) s += 1; else if (inside(s + 0.5)) s += 0.5;
      const x = ox + s, y = oy + s, rx = x - cx, ry = y - cy;
      if (s < p.h(x, y) - 0.8) { const l = Math.hypot(rx, ry) || 1; hnx = rx / l; hny = ry / l; hnz = 0; }
      else {
        const gx = (p.h(x + 0.7, y) - p.h(x - 0.7, y)) / 1.4, gy = (p.h(x, y + 0.7) - p.h(x, y - 0.7)) / 1.4, l = Math.hypot(gx, gy, 1);
        hnx = -gx / l; hny = -gy / l; hnz = 1 / l;
      }
    }
    hs = s;
    return true;
  }

  const NEAR = [-1, 1, -SIZE, SIZE];
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }
  const cache = [];
  function render(t) {
    if (cache[t]) { out.set(cache[t]); ctx.putImageData(img, 0, 0); return; }
    prims = []; backs = []; marks = []; tops = []; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const b = p.bx;
      for (let y = b[2]; y <= b[3]; y++) {
        for (let x = b[0]; x <= b[1]; x++) {
          const i = y * SIZE + x;
          if (dep[i] >= p.far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(X0 + hs, Y0 + hs, hs, hnx, hny, hnz, hin); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const b of backs) {
      if (b[0] < 2 || b[1] < 2 || b[0] > SIZE - 3 || b[1] > SIZE - 3) continue;
      const i = b[1] * SIZE + b[0];
      if (!col[i] || oid[i] === -1) { col[i] = b[2]; lin[i] = b[2]; oid[i] = -1; }
    }
    // 立体どうしの境目には濃い線を入れる
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + NEAR[k];
          if (col[j] && oid[j] > 0 && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    // 外周の1px輪郭
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE])) buf[i] = OUT;
      }
    }
    for (const m of marks) {
      const a = m[0], b = m[1], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n), i = y * SIZE + x;
        if (!col[i] || oid[i] === -1 || dep[i] <= a[2] + (b[2] - a[2]) * k / n + m[3]) put(x, y, m[2]);
      }
    }
    for (const q of tops) put(q[0], q[1], q[2]);
    out.set(buf);
    cache[t] = buf.slice();
    ctx.putImageData(img, 0, 0);
  }

  OY = 60; OX = 40;
  const wood = ramp("#b4702f"), woodd = ramp("#7a4420"), magnet = ramp("#d63a42"), steel = ramp("#c9cede"), sand = ramp("#2c2a38", 0.5), sandL = ramp("#56536c", 0.45), gl = ramp("#d5eefb", 0.2), glE = ramp("#6e9ec8");
  function disc(S, x, y, rx, ry, c) {
    for (let j = -ry; j <= ry; j++) {
      const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j / (ry + 0.5)) * (j / (ry + 0.5)))));
      for (let i = -w; i <= w; i++) S.under(x + i, y + j, c);
    }
  }
  function build(t, S) {
    const w = t * TAU / 24;
    S.edge(() => S.cyl(0, 0, 0, 6, 17, 17, woodd, (x, y, z) => (z > 2 && z < 4 ? wood : woodd)));
    S.edge(() => S.cyl(0, 0, 6, 9, 14.5, 14.5, wood));
    S.box(9, 14, 9, 14, 1.4, 4.8, steel, x => (x > 11.8 ? magnet : steel));
    // ガラスの胴。くびれを持つ二つのふくらみ
    const c = S.scr(0, 0, 0), x = c[0];
    const prof = z => {
      if (z < 9 || z > 51) return 0;
      if (z < 28) return 4 + 13 * Math.sin((z - 6) / 22 * Math.PI);
      if (z < 34) return 4;
      return 4 + 13 * Math.sin((54 - z) / 22 * Math.PI);
    };
    for (let z = 9; z <= 51; z++) {
      const r = Math.round(prof(z)), y = c[1] - z;
      for (let i = -r; i <= r; i++) S.under(x + i, y, i < -r + 3 ? WHITE : i > r - 4 ? gl[1] : gl[3]);
    }
    // 上の砂
    S.edge(() => S.grp(() => {
      S.cyl(0, 0, 33, 37, 2.5, 8, sand);
      S.cyl(0, 0, 37, 38, 8, 8, sand, (a, b) => {
        const r = Math.hypot(a, b);
        if (r < 1.8 + Math.sin(w) * 0.6) return flat("#14121c");
        return r < 4.5 ? sand : (r < 6.2 ? sandL : sand);
      });
    }));
    // 落ちる砂粒
    for (let z = 17; z < 34; z++) if ((z + t) % 3 !== 0) S.dot([Math.sin(z + t) * 0.5, 0, z], sand[2], 30);
    for (let i = 0; i < 4; i++) {
      const a = (t * 2 + i * 6) % 24;
      S.dot([Math.sin(a + i * 2) * 3, Math.cos(a * 2 + i) * 3, 33 - a * 0.8], sandL[2], 30);
    }
    // 磁石で育つ針山
    S.edge(() => {
      S.ell(0, 0, 9, 10.5, 10.5, 3, sand);
      const spikes = [[0, 0, 15, 0], [-8, 1, 10, 1], [7, -5, 11, 2], [-1, 8, 9, 3], [8, 4, 8, 4], [-5, -6, 11, 5], [4, 11, 5, 6], [12, -2, 5, 7]];
      for (const [sx, sy, h, i] of spikes) {
        const g = 1 + 0.3 * Math.sin(w - i * 1.3), lean = Math.sin(w + i) * 1.1;
        const base = [sx, sy, 10], tip = [sx * 1.12 + lean, sy * 1.12 - lean, 10 + h * g];
        S.edge(() => S.chain([base, tip], 2.1, 0.2, i % 2 ? sand : sandL));
        S.dot(tip, steel[3], 3);
      }
    });
    // ガラスの輪郭と反射
    for (let z = 9; z <= 51; z++) {
      const r = Math.round(prof(z)), n = Math.round(prof(z + 1)) || r, y = c[1] - z;
      for (const s of [-1, 1]) {
        const lo = Math.min(r, n), hi = Math.max(r, n);
        for (let i = lo; i <= hi; i++) S.px(x + s * i, y, glE[s < 0 ? 2 : 1]);
      }
      if ((z > 14 && z < 24) || (z > 39 && z < 46)) S.px(x - r + 3, y, WHITE);
      if (z > 40 && z < 44) S.px(x + r - 3, y, WHITE);
    }
    for (let q = 0; q < TAU / 2; q += 0.08) S.px(x + Math.cos(q) * 4, c[1] - 31 + Math.sin(q) * 2, glE[2]);
    // 上の木蓋
    S.edge(() => S.cyl(0, 0, 49.5, 52, 9, 9, wood, (a, b, z, nx, ny, nz) => (nz > 0.9 ? (Math.abs(Math.hypot(a, b) - 5) < 0.9 ? woodd : wood) : z < 51 ? woodd : wood)));
    S.tw(t, 8, [-8, 5, 46], hx("#bfe6ff"));
    S.tw(t, 30, [9, -6, 24], hx("#bfe6ff"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return magnetic_sand_hourglass_toy_iso;
},
function(){
const snowshoe_racing_pair_iso = (() => {
  // 競技用スノーシュー　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画素ごとに視線(1,1,1)を飛ばし、立体の手前の面を求めて上面・左面・右面の明暗を決める。
  const SIZE = 80, N = 48, LEN = SIZE * SIZE, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  let OX = 40, OY = 48;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  let prims = [], backs = [], marks = [], tops = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + x - y), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  // 頂点群から画面上の描画範囲を出す
  function add(k, o, pts, mat, pat) {
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9, e = -1e9;
    for (const p of pts) {
      const sx = OX + p[0] - p[1], sy = OY + (p[0] + p[1]) * 0.5 - p[2], v = p[0] + p[1] + p[2];
      if (sx < a) a = sx; if (sx > b) b = sx; if (sy < c) c = sy; if (sy > d) d = sy; if (v > e) e = v;
    }
    o.k = k; o.mat = mat; o.pat = pat; o.id = gid || ++nid; o.s = strong; o.far = e + 1;
    o.bx = [Math.max(2, Math.floor(a) - 1), Math.min(SIZE - 3, Math.ceil(b) + 1), Math.max(2, Math.floor(c) - 1), Math.min(SIZE - 3, Math.ceil(d) + 1)];
    prims.push(o);
  }
  function corners(x0, x1, y0, y1, z0, z1) {
    const r = [];
    for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) r.push([x, y, z]);
    return r;
  }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function unit(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }

  const S = {
    // 原点o・面内の軸U,Vに置いた凸多角形を、厚みthだけ押し広げた板（両側に半分ずつ）
    plate(o, U, V, pts, th, mat, pat) {
      const W = unit(cross(U, V)), h = th / 2;
      const P = pts.map(p => [o[0] + U[0] * p[0] + V[0] * p[1], o[1] + U[1] * p[0] + V[1] * p[1], o[2] + U[2] * p[0] + V[2] * p[1]]);
      const mid = [0, 0, 0];
      for (const p of P) for (let i = 0; i < 3; i++) mid[i] += p[i] / P.length;
      const pl = [];
      const push = (n, q) => {
        let d = n[0] * q[0] + n[1] * q[1] + n[2] * q[2];
        if (n[0] * mid[0] + n[1] * mid[1] + n[2] * mid[2] > d) { n = [-n[0], -n[1], -n[2]]; d = -d; }
        pl.push(n[0], n[1], n[2], d);
      };
      for (const s of [-1, 1]) {
        const q = [P[0][0] + W[0] * h * s, P[0][1] + W[1] * h * s, P[0][2] + W[2] * h * s];
        const n = [W[0] * s, W[1] * s, W[2] * s];
        pl.push(n[0], n[1], n[2], n[0] * q[0] + n[1] * q[1] + n[2] * q[2]);
      }
      for (let i = 0; i < P.length; i++) {
        const a = P[i], b = P[(i + 1) % P.length];
        push(unit(cross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], W)), a);
      }
      const all = [];
      for (const p of P) for (const s of [-h, h]) all.push([p[0] + W[0] * s, p[1] + W[1] * s, p[2] + W[2] * s]);
      add(0, { pl }, all, mat, pat);
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      add(0, { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0] }, corners(x0, x1, y0, y1, z0, z1), mat, pat);
    },
    zp(z0, z1, pts, mat, pat) { S.plate([0, 0, (z0 + z1) / 2], [1, 0, 0], [0, 1, 0], pts, z1 - z0, mat, pat); },
    yp(y0, y1, pts, mat, pat) { S.plate([0, (y0 + y1) / 2, 0], [1, 0, 0], [0, 0, 1], pts, y1 - y0, mat, pat); },
    xp(x0, x1, pts, mat, pat) { S.plate([(x0 + x1) / 2, 0, 0], [0, 1, 0], [0, 0, 1], pts, x1 - x0, mat, pat); },
    // 縦向きの円すい台
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const r = Math.max(r0, r1);
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], w: 0 }, corners(cx - r, cx + r, cy - r, cy + r, z0, z1), mat, pat);
    },
    // 器：壁の厚みw、中身の高さzf
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      const r = Math.max(r0, r1);
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], w, zf }, corners(cx - r, cx + r, cy - r, cy + r, z0, z1), mat, pat);
    },
    // 楕円体。zc を指定するとその高さで水平に切る
    ell(cx, cy, cz, rx, ry, rz, mat, pat, zc) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], zc }, corners(cx - rx, cx + rx, cy - ry, cy + ry, cz - rz, zc === undefined ? cz + rz : zc), mat, pat);
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 任意の向きの円柱
    rod(p, q, r, mat, pat) {
      const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], L = Math.hypot(d[0], d[1], d[2]);
      const pts = corners(p[0] - r, p[0] + r, p[1] - r, p[1] + r, p[2] - r, p[2] + r).concat(corners(q[0] - r, q[0] + r, q[1] - r, q[1] + r, q[2] - r, q[2] + r));
      add(3, { p, u: unit(d), L, r }, pts, mat, pat);
    },
    // 高さ関数 h(x,y) で盛り上がる円形の地形や粘土
    field(cx, cy, R, z0, z1, h, mat, pat) { add(4, { c: [cx, cy], R, z0, z1, h }, corners(cx - R, cx + R, cy - R, cy + R, z0, z1), mat, pat); },
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.9, Math.min(r0, r1) * 0.8)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    edge(fn) { const s = strong; strong = true; fn(); strong = s; },
    // 背景側の画素（立体が無い所だけ塗る。ガラスの地などに使う）
    under(x, y, c) { backs.push([Math.round(x), Math.round(y), c]); },
    // 奥行き判定つきの線と点
    line(p, q, c, tol) { marks.push([scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    dot(p, c, tol) { S.line(p, p, c, tol); },
    // 小さなドット絵を表面に貼る
    stamp(p, rows, pal, tol) {
      const s = scr(p[0], p[1], p[2]);
      for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
        const ch = rows[j][i];
        if (ch === ".") continue;
        const q = [s[0] + i - (rows[j].length >> 1), s[1] + j - (rows.length >> 1), s[2]];
        marks.push([q, q, pal[ch], tol === undefined ? 4 : tol]);
      }
    },
    // 最前面の画素
    px(x, y, c) { tops.push([Math.round(x), Math.round(y), c]); },
    seg2(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) S.px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
    },
    spark(x, y, r, c) {
      S.px(x, y, WHITE);
      for (let k = 1; k <= r; k++) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) S.px(x + d[0] * k, y + d[1] * k, k === r ? c : WHITE);
    },
    // 時刻 at から8コマだけ光る星
    tw(t, at, p, c) {
      const a = (t - at + N) % N;
      if (a < 8) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], [1, 2, 3, 3, 3, 2, 1, 1][a], c || hx("#ffe66d")); }
    },
    // ゆらゆら昇る湯気
    steam(p, h, t, seed) {
      const s = scr(p[0], p[1], p[2]), pts = [];
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(t / 2) + seed * 5 + 240) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.45 - t * TAU / 24 + seed) * 1.8);
        pts.push([x, s[1] - k]);
        if (k < h - 5) pts.push([x + 1, s[1] - k]);
      }
      const edge = hx("#968db3"), body = hx("#f4f6ff");
      for (const m of pts) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) S.px(m[0] + d[0], m[1] + d[1], edge);
      for (const m of pts) S.px(m[0], m[1], body);
    },
    scr
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hin = false;
  function hit(p, ox, oy) {
    let s;
    hin = false;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2], num = P[i + 3] - (P[i] * ox + P[i + 1] * oy);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo = Math.max(sa, q[2]);
      if (sb >= q[3]) {
        if (q[3] < lo) return false;
        s = q[3]; hnx = 0; hny = 0; hnz = 1;
        if (p.w) {
          const x = ux + s, y = uy + s, ri = q[4] + kk * (q[3] - q[2]) - p.w;
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - p.w, Bi = ux + uy - kk * v0, Ci = ux * ux + uy * uy - v0 * v0, Di = Bi * Bi - A * Ci;
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9;
            if (p.zf >= wall) s = p.zf;
            else { s = wall; const wx = ux + s, wy = uy + s, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.15; }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s, y = uy + s, r = w0 + kk * s, l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = -c[2] / e[2], ex = 1 / e[0], ey = 1 / e[1], ez = 1 / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      if (p.zc !== undefined && s > p.zc) {
        if ((-B - sq) / A > p.zc) return false;
        s = p.zc; hnx = 0; hny = 0; hnz = 1;
      } else {
        const nx = (x + s * ex) * ex, ny = (y + s * ey) * ey, nz = (z + s * ez) * ez, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    } else if (p.k === 3) {
      const o = p.p, u = p.u, wx = ox - o[0], wy = oy - o[1], wz = -o[2];
      const du = u[0] + u[1] + u[2], wu = wx * u[0] + wy * u[1] + wz * u[2];
      const dx = 1 - du * u[0], dy = 1 - du * u[1], dz = 1 - du * u[2];
      const px = wx - wu * u[0], py = wy - wu * u[1], pz = wz - wu * u[2];
      const A = dx * dx + dy * dy + dz * dz, B = px * dx + py * dy + pz * dz, C = px * px + py * py + pz * pz - p.r * p.r;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) { const D = B * B - A * C; if (D < 0) return false; sa = (-B - Math.sqrt(D)) / A; sb = (-B + Math.sqrt(D)) / A; }
      else if (C > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(du) > 1e-9) { za = -wu / du; zb = (p.L - wu) / du; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (wu < 0 || wu > p.L) return false;
      const lo = Math.max(sa, za), hi = Math.min(sb, zb);
      if (hi < lo) return false;
      s = hi;
      if (zb < sb) { const g = du > 0 ? 1 : -1; hnx = u[0] * g; hny = u[1] * g; hnz = u[2] * g; }
      else { hnx = (px + s * dx) / p.r; hny = (py + s * dy) / p.r; hnz = (pz + s * dz) / p.r; }
    } else {
      const cx = p.c[0], cy = p.c[1], RR = p.R * p.R;
      const inside = v => { const x = ox + v - cx, y = oy + v - cy; return x * x + y * y <= RR && v <= p.h(x + cx, y + cy); };
      // 粗く探してから半画素ずつ詰める
      for (s = p.z1; s >= p.z0 && !inside(s); s -= 1.5);
      if (s < p.z0) return false;
      if (inside(s + 1)) s += 1; else if (inside(s + 0.5)) s += 0.5;
      const x = ox + s, y = oy + s, rx = x - cx, ry = y - cy;
      if (s < p.h(x, y) - 0.8) { const l = Math.hypot(rx, ry) || 1; hnx = rx / l; hny = ry / l; hnz = 0; }
      else {
        const gx = (p.h(x + 0.7, y) - p.h(x - 0.7, y)) / 1.4, gy = (p.h(x, y + 0.7) - p.h(x, y - 0.7)) / 1.4, l = Math.hypot(gx, gy, 1);
        hnx = -gx / l; hny = -gy / l; hnz = 1 / l;
      }
    }
    hs = s;
    return true;
  }

  const NEAR = [-1, 1, -SIZE, SIZE];
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }
  const cache = [];
  function render(t) {
    if (cache[t]) { out.set(cache[t]); ctx.putImageData(img, 0, 0); return; }
    prims = []; backs = []; marks = []; tops = []; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const b = p.bx;
      for (let y = b[2]; y <= b[3]; y++) {
        for (let x = b[0]; x <= b[1]; x++) {
          const i = y * SIZE + x;
          if (dep[i] >= p.far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(X0 + hs, Y0 + hs, hs, hnx, hny, hnz, hin); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const b of backs) {
      if (b[0] < 2 || b[1] < 2 || b[0] > SIZE - 3 || b[1] > SIZE - 3) continue;
      const i = b[1] * SIZE + b[0];
      if (!col[i] || oid[i] === -1) { col[i] = b[2]; lin[i] = b[2]; oid[i] = -1; }
    }
    // 立体どうしの境目には濃い線を入れる
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + NEAR[k];
          if (col[j] && oid[j] > 0 && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    // 外周の1px輪郭
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE])) buf[i] = OUT;
      }
    }
    for (const m of marks) {
      const a = m[0], b = m[1], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n), i = y * SIZE + x;
        if (!col[i] || oid[i] === -1 || dep[i] <= a[2] + (b[2] - a[2]) * k / n + m[3]) put(x, y, m[2]);
      }
    }
    for (const q of tops) put(q[0], q[1], q[2]);
    out.set(buf);
    cache[t] = buf.slice();
    ctx.putImageData(img, 0, 0);
  }

  OY = 40; OX = 40;
  const orange = ramp("#f4791c"), black = ramp("#332f42", 0.5), mesh = ramp("#55506a"), steel = ramp("#cdd3e3"), snow = ramp("#e6f0ff", 0.22), snowd = ramp("#b7cbee", 0.3), strap = ramp("#ffb02e");
  function shoe(S, cx, cy, lift, t) {
    const p = lift * 0.3, V = [0, Math.cos(p), Math.sin(p)], U = [1, 0, 0];
    const o = [cx, cy, 6 + lift * 7];
    const at = (u, v, h) => [o[0] + u, o[1] + v * V[1] - (h || 0) * V[2], o[2] + v * V[2] + (h || 0) * V[1]];
    const outline = [];
    for (let i = 0; i < 20; i++) {
      const a = i * TAU / 20, s = Math.sin(a);
      outline.push([Math.cos(a) * 7.5 * (s < 0 ? 1 + s * 0.42 : 1), s * (s < 0 ? 18.5 : 16)]);
    }
    // 滑り止めの爪
    for (const [u, v] of [[-4.5, 8], [4.5, 8], [-3.5, -6], [3.5, -6], [0, -11]]) S.rod(at(u, v, -0.5), at(u, v + 1.4, -4), 1.1, steel);
    S.edge(() => S.plate(o, U, V, outline, 2.4, black, (x, y, z) => {
      const u = x - o[0], v = (y - o[1]) * V[1] + (z - o[2]) * V[2];
      const e = Math.hypot(u / (v < 0 ? 7.5 * (1 + v / 18.5 * 0.42) : 7.5), v / (v < 0 ? 18.5 : 16));
      if (e > 0.7) return orange;
      if (v > 9 || v < -10) return ((u + v + 60) % 4) < 1.2 ? mesh : black;
      return ((u - v + 60) % 5) < 0.9 ? mesh : black;
    }));
    const loop = outline.concat([outline[0]]).map(q => at(q[0], q[1], 1.4));
    S.edge(() => S.chain(loop, 1.2, 1.2, orange));
    // 足を固定するベルト
    for (const [v, hw] of [[5, 5.4], [-3, 4.8]]) S.edge(() => S.plate(at(0, v, 2.4), U, V, [[-hw, -1.5], [hw, -1.5], [hw, 1.5], [-hw, 1.5]], 2, strap));
    S.edge(() => S.plate(at(0, 1.5, 3), U, V, [[-2.8, -4], [2.8, -4], [2.8, 3.4], [-2.8, 3.4]], 2.4, mesh));
    S.ball(at(0, -9, 2.2), 1.8, steel);
    S.dot(at(-1, -9, 4.2), WHITE, 3);
  }
  function build(t, S) {
    const w = t * TAU / 24;
    const l = Math.max(0, Math.sin(w)), r = Math.max(0, -Math.sin(w));
    // 雪の地面と踏み跡
    S.zp(-3, 0, [[-20, -14], [-10, -21], [9, -20], [20, -11], [20, 13], [10, 21], [-9, 20], [-20, 11]], snow, (a, b, z, nx, ny, nz) => {
      if (nz < 0.5) return snowd;
      for (const [x, y] of [[-10, -1], [10, 1]]) if (((a - x) / 7) ** 2 + ((b - y) / 17) ** 2 < 1) return snowd;
      return ((a * 3 + b * 5 + 300 | 0) % 17) < 1 ? snowd : snow;
    });
    shoe(S, -10, -1, l, t);
    shoe(S, 10, 1, r, t);
    // 踏み込んだ瞬間に舞う雪
    for (const [x, y, start] of [[-10, -1, 12], [10, 1, 0]]) {
      const a = (t - start + 48) % 24;
      if (a < 11) for (let i = 0; i < 10; i++) {
        const g = i * TAU / 10, d = 8 + a * 0.8 + (i % 3);
        const p = [x + Math.cos(g) * d * 0.8, y + Math.sin(g) * d * 1.15, 3 + Math.sin(a / 11 * Math.PI) * (4 + i % 4 * 2)];
        if (i % 2 === 0 && a < 8) S.edge(() => S.ball(p, 1.6, snow));
        else { S.dot(p, WHITE, 20); S.dot([p[0] + 1, p[1], p[2]], snowd[2], 20); }
      }
    }
    S.tw(t, 6, [-15, 13, 6], hx("#9fd0ff"));
    S.tw(t, 30, [14, -13, 14], hx("#9fd0ff"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return snowshoe_racing_pair_iso;
},
function(){
const striped_boatneck_shirt_iso = (() => {
  // 白地に紺縞の爽やかなバスクシャツ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat, v: pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))) });
  }
  function hull(cx, cy, z0, z1, r) { // 円柱を囲む八角柱の頂点
    const v = [];
    for (let i = 0; i < 8; i++) { const a = (i + 0.5) * Math.PI / 4, x = cx + Math.cos(a) * r * 1.09, y = cy + Math.sin(a) * r * 1.09; v.push([x, y, z0], [x, y, z1]); }
    return v;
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
      const v = [];
      for (let i = 0; i < 8; i++) v.push([cx + (i & 1 ? a : -a), cy + (i & 2 ? b : -b), cz + (i & 4 ? c : -c)]);
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat, v });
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
      add(1, { v: hull(cx, cy, z0, z1, Math.max(r0, r1)), c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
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
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2] + b.r) - (a.bc[0] + a.bc[1] + a.bc[2] + a.r));
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      let x0 = bx - rx, x1 = bx + rx, y0 = by - ry, y1 = by + ry;
      if (p.v) {
        x0 = y0 = 1e9; x1 = y1 = -1e9;
        for (const q of p.v) {
          const m = p.M, t = p.t;
          const wx = m ? m[0] * q[0] + m[1] * q[1] + m[2] * q[2] + t[0] : q[0];
          const wy = m ? m[3] * q[0] + m[4] * q[1] + m[5] * q[2] + t[1] : q[1];
          const wz = m ? m[6] * q[0] + m[7] * q[1] + m[8] * q[2] + t[2] : q[2];
          const ux = OX + K * (wx - wy), uy = OY + K * ((wx + wy) * 0.5 - wz);
          if (ux < x0) x0 = ux; if (ux > x1) x1 = ux; if (uy < y0) y0 = uy; if (uy > y1) y1 = uy;
        }
      }
      const xa = Math.max(2, Math.floor(x0)), xb = Math.min(size - 3, Math.ceil(x1));
      const ya = Math.max(2, Math.floor(y0)), yb = Math.min(size - 3, Math.ceil(y1));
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

OX = 41; OY = 54; K = 0.85;
const cloth = ramp("#f3f2ee", 0.34), navy = ramp("#2a4488", 0.5), inner = ramp("#8d93b0", 0.45);
function build(t, S) {
  const w = t * Math.PI / 24, sw = Math.sin(w) * 2.4, lift = Math.cos(w) * 1.6;
  const stripe = base => (x, y, z) => {
    const v = z + Math.sin(x * 0.28 - w * 2) * 0.9 * Math.max(0, 1 - z / 34);
    return (((v + 1) % 7) + 7) % 7 < 2.8 && z < 29 ? navy : base;
  };
  S.rot(Rz(-0.38), [0, 0, 0]);
  // 胴（裾ほど海風で横へ流れる）
  S.grp(() => {
    S.ypr(-3.5, 3.5, [[-11 + sw, 0], [0, -1.5], [0, 16], [-10, 16]], cloth, stripe(cloth));
    S.ypr(-3.5, 3.5, [[0, -1.5], [11 + sw, 0], [10, 16], [0, 16]], cloth, stripe(cloth));
    S.ypr(-3.5, 3.5, [[-10, 16], [10, 16], [10, 30], [7, 33], [-7, 33], [-10, 30]], cloth, stripe(cloth));
  });
  S.line_(() => {
    S.ypr(-2.6, 2.6, [[-22 + sw, 5 + lift], [-9, 20], [-9, 31], [-27 + sw, 10 + lift]], cloth, stripe(cloth));
    S.ypr(-2.6, 2.6, [[20 + sw, 5 - lift], [26 + sw, 10 - lift], [9, 31], [9, 20]], cloth, stripe(cloth));
  });
  // 横に開いた襟ぐりと内側
  S.line_(() => S.ypr(3.5, 4.1, [[-4, 30], [4, 30], [7, 33.2], [-7, 33.2]], inner));
  S.path([[-8, 4.4, 33], [-4.5, 4.4, 29.4], [4.5, 4.4, 29.4], [8, 4.4, 33]], hx("#ffffff"), 6);
  S.path([[-22 + sw, 3, 6 + lift], [-27 + sw, 3, 11 + lift]], hx("#2a4488"), 5);
  S.path([[20 + sw, 3, 6 - lift], [26 + sw, 3, 11 - lift]], hx("#2a4488"), 5);
  S.path([[-1, 4, 25], [-3 + sw * 0.4, 4, 14], [-2 + sw, 4, 5]], hx("#aeb4cc"), 2);
  S.tw(t, 10, [-6, 4, 27]);
  S.tw(t, 34, [22, 3, 14]);
  S.end();
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return striped_boatneck_shirt_iso;
},
function(){
const guarana_berry_soda_iso = (() => {
  // 赤い実の泡が弾ける南米ガラナソーダ杯　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat, v: pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))) });
  }
  function hull(cx, cy, z0, z1, r) { // 円柱を囲む八角柱の頂点
    const v = [];
    for (let i = 0; i < 8; i++) { const a = (i + 0.5) * Math.PI / 4, x = cx + Math.cos(a) * r * 1.09, y = cy + Math.sin(a) * r * 1.09; v.push([x, y, z0], [x, y, z1]); }
    return v;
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
      const v = [];
      for (let i = 0; i < 8; i++) v.push([cx + (i & 1 ? a : -a), cy + (i & 2 ? b : -b), cz + (i & 4 ? c : -c)]);
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat, v });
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
      add(1, { v: hull(cx, cy, z0, z1, Math.max(r0, r1)), c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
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
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2] + b.r) - (a.bc[0] + a.bc[1] + a.bc[2] + a.r));
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      let x0 = bx - rx, x1 = bx + rx, y0 = by - ry, y1 = by + ry;
      if (p.v) {
        x0 = y0 = 1e9; x1 = y1 = -1e9;
        for (const q of p.v) {
          const m = p.M, t = p.t;
          const wx = m ? m[0] * q[0] + m[1] * q[1] + m[2] * q[2] + t[0] : q[0];
          const wy = m ? m[3] * q[0] + m[4] * q[1] + m[5] * q[2] + t[1] : q[1];
          const wz = m ? m[6] * q[0] + m[7] * q[1] + m[8] * q[2] + t[2] : q[2];
          const ux = OX + K * (wx - wy), uy = OY + K * ((wx + wy) * 0.5 - wz);
          if (ux < x0) x0 = ux; if (ux > x1) x1 = ux; if (uy < y0) y0 = uy; if (uy > y1) y1 = uy;
        }
      }
      const xa = Math.max(2, Math.floor(x0)), xb = Math.min(size - 3, Math.ceil(x1));
      const ya = Math.max(2, Math.floor(y0)), yb = Math.min(size - 3, Math.ceil(y1));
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

OX = 41; OY = 58; K = 1.1;
const amber = ramp("#f0a01c", 0.45), amberTop = ramp("#ffc53d", 0.4), glass = ramp("#bfe6ee", 0.3), foam = ramp("#fff1bd", 0.2);
const berry = ramp("#d9302a", 0.5), leaf = ramp("#3f9a4a"), ice = ramp("#ffe7a0", 0.25), seed = ramp("#f7f2e6", 0.2);
function build(t, S) {
  const w = t * Math.PI / 24;
  S.cyl(0, 0, 0, 3, 10, 10.4, glass);
  S.grp(() => S.cyl(0, 0, 3, 29, 10.4, 13, amber, (x, y, z) => {
    const a = Math.atan2(y, x);
    if (a > 1.75 && a < 2.05) return foam;
    if (a > 0.05 && a < 0.2) return ice;
    if (z < 8) return ramp2;
    return amber;
  }));
  S.grp(() => S.tube(0, 0, 29, 36, 13, 13.8, 1.5, 32.5, glass, (x, y, z, i, nz) => {
    if (i && nz > 0.9) return Math.hypot(x, y) > 9.5 ? foam : amberTop;
    const a = Math.atan2(y, x);
    return a > 1.75 && a < 2.05 ? foam : glass;
  }));
  S.box(-3, -2, 33, 3.2, 3.2, 2, ice);
  S.box(5, -4, 32.6, 2.6, 2.6, 1.8, ice);
  // 水面ではじける泡
  [[2, 5], [-6, 3], [6, 2], [-2, 8], [0, -8]].forEach(([x, y], n) => {
    const p = (t + n * 7) % 16;
    if (p < 11) S.ball([x, y, 33 + p * 0.08], 0.7 + p * 0.1, foam);
    else S.spark(...S.scr(x, y, 35).slice(0, 2), p - 10 > 2 ? 2 : p - 10);
  });
  // グラス内を昇る炭酸
  [[11.8, 4, 0], [8, 9.5, 17], [3, 12.2, 31], [12.4, 1, 39], [6, 11, 8]].forEach(([x, y, o]) => {
    const z = 5 + ((t + o) % 48) * 0.52;
    S.glint([x, y, z], hx("#fff6c8"));
    S.glint([x, y, z], hx("#fff6c8"), 1, 0);
  });
  const fruit = (p, r) => S.grp(() => {
    S.ball(p, r, berry);
    S.stamp([p[0] + r * 0.6, p[1] + r * 0.6, p[2] + r * 0.3], [".WWW.", "WKKWW", "WKGWW", ".WWW."], { W: hx("#fbf6ea"), K: hx("#251728"), G: hx("#6b5a70") }, 4);
  }, true);
  S.ypr(9, 10, [[9, 32], [16, 35], [20, 42], [12, 39]], leaf);
  fruit([13.5, 5, 36], 4.6);
  fruit([17, 6, 4.5], 4.6);
  fruit([9, 17, 4], 4.2);
  S.tw(t, 6, [-12, 6, 36]);
  S.tw(t, 28, [-9, 9, 18]);
}
const ramp2 = ramp("#cf7410", 0.45);

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return guarana_berry_soda_iso;
},
function(){
const beaded_curtain_arch_iso = (() => {
  // 虹色の木玉が揺れる入り口のビーズのれん　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat, v: pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))) });
  }
  function hull(cx, cy, z0, z1, r) { // 円柱を囲む八角柱の頂点
    const v = [];
    for (let i = 0; i < 8; i++) { const a = (i + 0.5) * Math.PI / 4, x = cx + Math.cos(a) * r * 1.09, y = cy + Math.sin(a) * r * 1.09; v.push([x, y, z0], [x, y, z1]); }
    return v;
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
      const v = [];
      for (let i = 0; i < 8; i++) v.push([cx + (i & 1 ? a : -a), cy + (i & 2 ? b : -b), cz + (i & 4 ? c : -c)]);
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat, v });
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
      add(1, { v: hull(cx, cy, z0, z1, Math.max(r0, r1)), c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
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
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2] + b.r) - (a.bc[0] + a.bc[1] + a.bc[2] + a.r));
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      let x0 = bx - rx, x1 = bx + rx, y0 = by - ry, y1 = by + ry;
      if (p.v) {
        x0 = y0 = 1e9; x1 = y1 = -1e9;
        for (const q of p.v) {
          const m = p.M, t = p.t;
          const wx = m ? m[0] * q[0] + m[1] * q[1] + m[2] * q[2] + t[0] : q[0];
          const wy = m ? m[3] * q[0] + m[4] * q[1] + m[5] * q[2] + t[1] : q[1];
          const wz = m ? m[6] * q[0] + m[7] * q[1] + m[8] * q[2] + t[2] : q[2];
          const ux = OX + K * (wx - wy), uy = OY + K * ((wx + wy) * 0.5 - wz);
          if (ux < x0) x0 = ux; if (ux > x1) x1 = ux; if (uy < y0) y0 = uy; if (uy > y1) y1 = uy;
        }
      }
      const xa = Math.max(2, Math.floor(x0)), xb = Math.min(size - 3, Math.ceil(x1));
      const ya = Math.max(2, Math.floor(y0)), yb = Math.min(size - 3, Math.ceil(y1));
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

OX = 40; OY = 63; K = 0.97;
const wood = ramp("#b5702f", 0.5), woodD = ramp("#7b4520", 0.5);
const beads = ["#e0393f", "#f58a22", "#f7d02c", "#3fae54", "#2f7fe0"].map(c => ramp(c, 0.5));
function build(t, S) {
  const w = t * Math.PI / 24;
  S.grp(() => S.xpr(-22, 22, [[-2.5, 41], [-1, 39.5], [1, 39.5], [2.5, 41], [2.5, 43], [1, 44.5], [-1, 44.5], [-2.5, 43]], wood, (x, y, z) => (Math.floor(x + 30) % 11 === 0 ? woodD : wood)));
  S.ball([-22.5, 0, 42], 3, woodD);
  S.ball([22.5, 0, 42], 3, woodD);
  const len = [8, 8, 6, 4, 3, 4, 6, 8, 8];
  len.forEach((count, s) => {
    const x = -18 + s * 4.5;
    let last = [x, 0, 40];
    for (let k = 0; k < count; k++) {
      const amp = (k + 1) / 8 * 2.6, ph = w - s * 0.65 - k * 0.18;
      const p = [x + Math.sin(ph) * amp, 1 + Math.cos(ph) * amp * 0.6, 37 - k * 4.5];
      S.line(last, p, hx("#8a6a52"), 0);
      last = p;
      S.grp(() => S.ball(p, 2.05, beads[(k + s) % 5]), true);
      S.glint([p[0], p[1] + 1.4, p[2] + 1.4], hx("#ffffff"));
    }
    S.cyl(last[0], last[1], last[2] - 4, last[2] - 2, 1.6, 0.8, wood);
  });
  S.tw(t, 12, [-18, 3, 26]);
  S.tw(t, 36, [14, 3, 33]);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return beaded_curtain_arch_iso;
},
function(){
const quilt_batting_roll_iso = (() => {
  // ふんわり真っ白な中綿キルト芯のロール　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat, v: pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))) });
  }
  function hull(cx, cy, z0, z1, r) { // 円柱を囲む八角柱の頂点
    const v = [];
    for (let i = 0; i < 8; i++) { const a = (i + 0.5) * Math.PI / 4, x = cx + Math.cos(a) * r * 1.09, y = cy + Math.sin(a) * r * 1.09; v.push([x, y, z0], [x, y, z1]); }
    return v;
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
      const v = [];
      for (let i = 0; i < 8; i++) v.push([cx + (i & 1 ? a : -a), cy + (i & 2 ? b : -b), cz + (i & 4 ? c : -c)]);
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat, v });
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
      add(1, { v: hull(cx, cy, z0, z1, Math.max(r0, r1)), c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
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
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2] + b.r) - (a.bc[0] + a.bc[1] + a.bc[2] + a.r));
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      let x0 = bx - rx, x1 = bx + rx, y0 = by - ry, y1 = by + ry;
      if (p.v) {
        x0 = y0 = 1e9; x1 = y1 = -1e9;
        for (const q of p.v) {
          const m = p.M, t = p.t;
          const wx = m ? m[0] * q[0] + m[1] * q[1] + m[2] * q[2] + t[0] : q[0];
          const wy = m ? m[3] * q[0] + m[4] * q[1] + m[5] * q[2] + t[1] : q[1];
          const wz = m ? m[6] * q[0] + m[7] * q[1] + m[8] * q[2] + t[2] : q[2];
          const ux = OX + K * (wx - wy), uy = OY + K * ((wx + wy) * 0.5 - wz);
          if (ux < x0) x0 = ux; if (ux > x1) x1 = ux; if (uy < y0) y0 = uy; if (uy > y1) y1 = uy;
        }
      }
      const xa = Math.max(2, Math.floor(x0)), xb = Math.min(size - 3, Math.ceil(x1));
      const ya = Math.max(2, Math.floor(y0)), yb = Math.min(size - 3, Math.ceil(y1));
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

OX = 46; OY = 50; K = 1;
const cot = ramp("#f4f1ea", 0.28), cotS = ramp("#d7d3de", 0.3), band = ramp("#2fae9f"), tag = ramp("#fff0c4", 0.25), pin = ramp("#dd3a44");
function build(t, S) {
  const w = t * Math.PI / 24, b = Math.sin(w), R = 12.5 + b * 0.7, cz = R + 1;
  const circ = [];
  for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; circ.push([Math.cos(a) * R, cz + Math.sin(a) * R]); }
  const roll = (x, y, z) => {
    if (x > 14.6) {
      const d = Math.hypot(y, z - cz), a = Math.atan2(z - cz, y) / (Math.PI * 2);
      if (d < 2) return cotS;
      return (((d - (a + 1) * 3.6) % 3.6) + 3.6) % 3.6 < 1.1 ? cotS : cot;
    }
    if (x > -4 && x < 3) return x > -1.5 && x < 0.5 && y > R * 0.75 && Math.abs(z - cz) < 4 ? tag : band;
    return ((Math.floor(x * 1.3) * 7 + Math.floor(z * 1.1) * 13) % 17 + 17) % 17 === 0 ? cotS : cot;
  };
  S.grp(() => S.xpr(-15, 15, circ, cot, roll));
  // 前へ伸びる端と、ふわっとめくれた角
  S.grp(() => {
    S.box(0, 11, 1.8, 15, 10, 1.8, cot, (x, y, z) => ((Math.floor(x + y * 2) % 13 + 13) % 13 === 0 ? cotS : cot));
    for (let x = -13; x <= 13; x += 5.2) S.ell(x, 21, 2, 3.4, 2.6, 2.2 + Math.sin(w + x * 0.3) * 0.5, cot);
    S.chain([[15, 16, 2], [15, 21, 4 + b * 1.4], [13, 22, 7 + b * 2]], 2.6, 1.8, cot);
  }, true);
  S.path([[-14, 8, 4], [-6, 9, 4.4], [2, 8, 4], [10, 9, 4.4]], hx("#c4bfd0"), 2);
  S.line([9, 0, cz + R - 2], [11, -2, cz + R + 5], hx("#8d93a8"), 3);
  S.line_(() => S.ball([11, -2, cz + R + 6], 2.2, pin));
  S.tw(t, 8, [-9, 4, cz + R]);
  S.tw(t, 32, [15, 6, cz + 3]);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return quilt_batting_roll_iso;
},
function(){
const kokyu_bowed_lute_iso = (() => {
  // 弓で弾く日本唯一の擦弦楽器胡弓　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat, v: pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))) });
  }
  function hull(cx, cy, z0, z1, r) { // 円柱を囲む八角柱の頂点
    const v = [];
    for (let i = 0; i < 8; i++) { const a = (i + 0.5) * Math.PI / 4, x = cx + Math.cos(a) * r * 1.09, y = cy + Math.sin(a) * r * 1.09; v.push([x, y, z0], [x, y, z1]); }
    return v;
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
      const v = [];
      for (let i = 0; i < 8; i++) v.push([cx + (i & 1 ? a : -a), cy + (i & 2 ? b : -b), cz + (i & 4 ? c : -c)]);
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat, v });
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
      add(1, { v: hull(cx, cy, z0, z1, Math.max(r0, r1)), c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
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
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2] + b.r) - (a.bc[0] + a.bc[1] + a.bc[2] + a.r));
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      let x0 = bx - rx, x1 = bx + rx, y0 = by - ry, y1 = by + ry;
      if (p.v) {
        x0 = y0 = 1e9; x1 = y1 = -1e9;
        for (const q of p.v) {
          const m = p.M, t = p.t;
          const wx = m ? m[0] * q[0] + m[1] * q[1] + m[2] * q[2] + t[0] : q[0];
          const wy = m ? m[3] * q[0] + m[4] * q[1] + m[5] * q[2] + t[1] : q[1];
          const wz = m ? m[6] * q[0] + m[7] * q[1] + m[8] * q[2] + t[2] : q[2];
          const ux = OX + K * (wx - wy), uy = OY + K * ((wx + wy) * 0.5 - wz);
          if (ux < x0) x0 = ux; if (ux > x1) x1 = ux; if (uy < y0) y0 = uy; if (uy > y1) y1 = uy;
        }
      }
      const xa = Math.max(2, Math.floor(x0)), xb = Math.min(size - 3, Math.ceil(x1));
      const ya = Math.max(2, Math.floor(y0)), yb = Math.min(size - 3, Math.ceil(y1));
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

OX = 50; OY = 68; K = 0.92;
const lac = ramp("#2e1d28", 0.5), rose = ramp("#7a3a22", 0.5), skin = ramp("#f8f3e4", 0.22), brass = ramp("#e6b546"), hair = ramp("#f3ead6", 0.3);
function build(t, S) {
  const w = t * Math.PI / 12, m = Math.sin(w) * 6;
  S.cyl(0, 0, 0, 7, 0.9, 1.6, brass);
  S.grp(() => S.box(0, 0, 18, 12, 5, 12, rose, (x, y, z) => {
    if (y > 4.6 && Math.abs(x) < 9.8 && Math.abs(z - 18) < 9.8) return skin;
    return Math.abs(z - 18) > 10.6 || Math.abs(x) > 10.6 ? rose : lac;
  }));
  S.grp(() => S.box(0, 0, 40, 1.5, 1.5, 19, lac), true);
  S.chain([[0, 0, 58], [0, -1, 61], [0, -3, 62], [0, -4, 60]], 2, 1.6, lac);
  for (const [z, s] of [[52, -1], [47, -1]]) {
    S.line_(() => S.xpr(s * 8, -1, [[-1, z - 1], [1, z - 1], [1, z + 1], [-1, z + 1]], rose));
    S.ball([s * 8.5, 0, z], 1.8, brass);
  }
  S.box(0, 5.4, 17, 3, 0.8, 0.8, brass);
  // 震える弦
  for (const [dx, ph] of [[-1.2, 0], [1.2, 2.1]]) {
    const v = Math.sin(t * Math.PI / 2 + ph);
    S.path([[dx * 0.6, 2, 56], [dx + v, 5.8, 34], [dx, 6.4, 17], [0, 5.5, 8]], hx(dx < 0 ? "#fff6cf" : "#c9a86a"), 4);
  }
  // 弓
  S.line_(() => {
    S.chain([[-23 + m, 8.5, 11], [19 + m, 8.5, 15]], 1, 0.9, rose);
    S.chain([[-22 + m, 9, 8], [18 + m, 9, 12]], 0.55, 0.55, hair);
    S.chain([[-23 + m, 8.5, 11], [-22 + m, 9, 8]], 1, 1, lac);
    S.chain([[19 + m, 8.5, 15], [18 + m, 9, 12]], 1, 1, lac);
  });
  const note = ["..KK", "..K.K", "..K..", "KKK..", "KKK.."].map(r => r.padEnd(5, "."));
  for (const [x, y, z, o] of [[13, 0, 34, 0], [-14, 0, 40, 24]]) {
    const p = (t + o) % 48;
    if (p < 36) {
      const s = S.scr(x, y, z + p * 0.4);
      const sx = s[0] + Math.round(Math.sin(p * 0.3) * 2);
      note.forEach((r, j) => { for (let i = 0; i < 5; i++) if (r[i] === "K") { sparks.push([sx + i - 2, s[1] + j - 2, 0, hx("#e8961c"), 1]); } });
    }
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return kokyu_bowed_lute_iso;
}
]);
