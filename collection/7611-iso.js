window.pixelBatch("7611-iso",[
function(){
const swiss_granary_stilt_barn_iso = (() => {
  // ネズミ返し付き高床穀物倉　12fps・48コマ（アイソメトリック立体）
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

  OY = 58;
  const logw = ramp("#8a4b26"), seam = ramp("#5a2e1c"), endw = ramp("#c48446"), slate = ramp("#a9a7b4"), roof = ramp("#a4492d"), roofd = ramp("#7c3424"), dark = flat("#2a1610"), pot = ramp("#cc6236"), leaf = ramp("#479a45");
  function build(t, S) {
    for (const [x, y] of [[-10, -9], [10, -9], [-10, 9], [10, 9]]) {
      S.cyl(x, y, 0, 8, 3.4, 2.6, logw);
      S.edge(() => S.cyl(x, y, 8, 11, 6, 5.4, slate));
      S.cyl(x, y, 11, 14, 2.6, 2.6, logw);
    }
    S.edge(() => S.box(-14, 14, -13, 13, 14, 17, endw));
    S.box(-12.5, 12.5, -11.5, 11.5, 17, 32, logw, (x, y, z) => ((z - 17) % 4 < 1 ? seam : logw));
    for (const [x, y] of [[12.5, 11.5], [-12.5, 11.5], [12.5, -11.5]]) for (let z = 19; z < 32; z += 4) S.edge(() => S.box(x - 1.6, x + 1.6, y - 1.6, y + 1.6, z - 1.4, z + 1.4, endw));
    S.edge(() => S.yp(11.4, 12.4, [[-5, 17], [5, 17], [5, 29], [-5, 29]], endw, (x, y, z) => ((x + 50) % 3.4 < 0.8 || (z > 20 && z < 21.2) || (z > 25.5 && z < 26.7) ? seam : endw)));
    S.stamp([3, 13, 23], ["kk", "kk"], { k: dark[0] }, 3);
    S.edge(() => S.xp(12.4, 13.2, [[-4, 22], [4, 22], [4, 28], [-4, 28]], dark, (x, y, z) => (Math.abs(y) < 0.7 || Math.abs(z - 25) < 0.6 ? endw : dark)));
    // 妻壁と切妻屋根
    S.xp(-12.5, 12.5, [[-11.5, 32], [11.5, 32], [0, 42]], endw, (x, y, z) => ((y + 40) % 4 < 1 ? logw : endw));
    S.stamp([13, 0, 36], [".kk.", "kkkk", "kkkk", ".kk."], { k: dark[0] }, 5);
    for (const s of [-1, 1]) S.edge(() => S.xp(-16, 16, [[s * 16, 29], [s * 16, 32], [0, 47], [0, 43]], roof,
      (x, y, z) => {
        const row = Math.floor(z / 3.4);
        return z % 3.4 < 1 || ((x + (row & 1) * 3 + 60) % 6) < 0.9 ? roofd : roof;
      }));
    S.edge(() => S.rod([-16.5, 0, 46.5], [16.5, 0, 46.5], 1.6, seam));
    for (const x of [-9, 9]) { S.edge(() => S.ell(x, -2.5, 46, 3.4, 3, 2.2, slate)); }
    // 軒先の花鉢
    for (const [x, y, ph] of [[-12, 15, 0], [12, 15, 2.4]]) {
      const sw = Math.sin(t * TAU / 24 + ph) * 1.6;
      S.line([x, y, 30], [x + sw, y, 23], dark[0], 3);
      S.edge(() => S.cyl(x + sw, y, 17, 22, 2.4, 3.6, pot));
      S.ell(x + sw, y, 23, 3.6, 3.6, 2.4, leaf);
      S.dot([x + sw - 1, y + 2, 25], hx("#ff6f91"), 4);
      S.dot([x + sw + 2, y + 1, 24], hx("#ffe45c"), 4);
      S.dot([x + sw + 1, y + 3, 24], hx("#ff6f91"), 4);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return swiss_granary_stilt_barn_iso;
},
function(){
const nautilus_shell_buckler_iso = (() => {
  // オウムガイの盾　12fps・48コマ（アイソメトリック立体）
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

  OY = 40;
  const ivory = ramp("#f0dfb8", 0.35), brown = ramp("#b4642e"), brass = ramp("#dba93a"), dk = ramp("#6e3b22"), leather = ramp("#7a4630"), pearl = ramp("#fff6e8", 0.2), pearl2 = ramp("#bfe8f0", 0.25);
  function circle(r, n) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([Math.cos(i * TAU / n) * r, Math.sin(i * TAU / n) * r]);
    return p;
  }
  function build(t, S) {
    const flow = t / 48;
    const shell = (x, y, z) => {
      const u = x - 3, v = z + 2, r = Math.hypot(u, v) + 0.001, a = Math.atan2(v, u);
      const turn = Math.log(r) / 0.19 - a * 3 / TAU * 2;
      const band = ((turn % 6) + 6) % 6;
      const g = ((Math.log(r) / 3.3 - flow) % 1 + 1) % 1;
      const whorl = ((Math.log(r / 2) / 1.15 - a / TAU) % 1 + 1) % 1;
      if (whorl < 0.11 && r > 2.5) return dk;
      if (g < 0.07 && r > 3) return band < 3 ? pearl : pearl2;
      if (r < 3.2) return dk;
      const stripe = (((a + Math.log(r) * 0.9) * 11 / TAU) % 1 + 1) % 1;
      return stripe < 0.36 && r > 7 ? brown : ivory;
    };
    // 奥の持ち手
    S.path([[-8, -8, 8], [0, -9, 10], [8, -8, 8]], leather[2], 0);
    S.edge(() => S.yp(-3, 2, circle(27, 22), brass));
    S.edge(() => S.yp(2, 3.4, circle(22.5, 20), ivory, shell));
    S.edge(() => S.ell(1, 3, -1, 18, 6, 18, ivory, shell));
    S.edge(() => S.ell(3, 7, -2, 7.5, 5, 7.5, ivory, shell));
    for (let i = 0; i < 10; i++) {
      const a = i * TAU / 10 + 0.2, x = Math.cos(a) * 24.8, z = Math.sin(a) * 24.8;
      S.stamp([x, 2.6, z], ["ww", "wd"], { w: brass[4], d: brass[0] }, 4);
    }
    S.tw(t, 4, [-14, 3, 20], brass[3]);
    S.tw(t, 28, [14, 8, -12], pearl2[3]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return nautilus_shell_buckler_iso;
},
function(){
const blue_quandong_fruit_iso = (() => {
  // 瑠璃色のクァンドン　12fps・48コマ（アイソメトリック立体）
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

  OY = 43;
  const twig = ramp("#8a5a30"), leafA = ramp("#2a7a3e"), leafB = ramp("#1e5c38"), vein = ramp("#8ecb5a"), blue = ramp("#2257e0", 0.55), blue2 = ramp("#1c46bd", 0.55);
  // 画面に向いた面に細長い葉を置く。ang は画面上の向き
  function leaf(S, o, ang, len, wid, c) {
    const U = [Math.cos(ang) * 0.707, -Math.cos(ang) * 0.707, -Math.sin(ang)];
    const V = [-Math.sin(ang) * 0.707, Math.sin(ang) * 0.707, -Math.cos(ang)];
    S.edge(() => S.plate(o, U, V, [[0, 0], [len * 0.22, -wid * 0.85], [len * 0.5, -wid], [len * 0.78, -wid * 0.65], [len, 0], [len * 0.78, wid * 0.65], [len * 0.5, wid], [len * 0.22, wid * 0.85]], 1.6, c,
      (x, y, z) => {
        const a = (x - o[0]) * U[0] + (y - o[1]) * U[1] + (z - o[2]) * U[2];
        const b = (x - o[0]) * V[0] + (y - o[1]) * V[1] + (z - o[2]) * V[2];
        if (Math.abs(b) < 0.65 && a < len * 0.8) return vein;
        return b < 0 ? c : ramp("#236b3a");
      }));
  }
  // p(画面の横, 高さ, 手前) を立体座標へ
  function P(u, v, f) { const k = 0.84; u *= k; v = v * k + 2; const d = (f || 0) * k; return [u / 2 + d, -u / 2 + d, v + d]; }
  function build(t, S) {
    const w = t * TAU / 48;
    S.chain([P(-30, 24), P(-12, 27), P(6, 23), P(20, 27), P(31, 25)], 2.2, 1.4, twig);
    S.chain([P(-12, 27), P(-17, 32), P(-22, 33)], 1.2, 0.8, twig);
    const f = Math.sin(w * 2) * 0.05;
    leaf(S, P(-16, 26, -4), 2.3 + f, 18, 6, leafB);
    leaf(S, P(-6, 27, -3), -1.9 - f, 15, 5.4, leafA);
    leaf(S, P(8, 24, -4), -0.75 + f, 17, 6, leafA);
    leaf(S, P(22, 26, -3), 0.75 - f, 15, 5.4, leafB);
    leaf(S, P(-2, 25, -5), 1.9 + f, 19, 6, leafA);
    leaf(S, P(14, 25, -2), 1.15 + f, 15, 5, leafB);
    [[-15, 25, -2, 8.2, 0], [15, 25, 0, 7.5, 4.1], [1, 23, 4, 8.6, 2]].forEach(([u, v, d, r, ph], i) => {
      const sw = Math.sin(w + ph) * 2.6;
      const top = P(u, v, d * 0.5), c = P(u + sw, v - (i === 2 ? 27 : 18), d + 3);
      S.chain([top, P(u + sw * 0.5, v - 8, d + 3), [c[0], c[1], c[2] + r - 1]], 1, 1, ramp("#5f8c34"));
      S.edge(() => S.ball(c, r, i === 1 ? blue2 : blue));
      S.cyl(c[0], c[1], c[2] + r - 1.6, c[2] + r + 0.6, 2.4, 1.4, ramp("#6f9c3c"));
      const s = S.scr(c[0], c[1], c[2]);
      // 表面で踊る白い光沢
      const gx = s[0] - Math.round(r * 0.45) + Math.round(Math.sin(w * 2 + ph) * 1.4), gy = s[1] - Math.round(r * 0.45);
      for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, -1], [-1, 1]]) S.px(gx + dx, gy + dy, WHITE);
      S.px(s[0] + Math.round(r * 0.45), s[1] + Math.round(r * 0.5), blue[4]);
      S.px(s[0] + Math.round(r * 0.3), s[1] + Math.round(r * 0.65), blue[3]);
    });
    S.tw(t, 10, P(-19, 13, 12), hx("#9fd0ff"));
    S.tw(t, 34, P(5, 1, 14), hx("#9fd0ff"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return blue_quandong_fruit_iso;
},
function(){
const luthier_peg_shaver_iso = (() => {
  // 糸巻きを削る真鍮のペグ削り　12fps・48コマ（アイソメトリック立体）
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

  OY = 48; OX = 40;
  const ebony = ramp("#43333d", 0.55), brass = ramp("#dfa93c"), steel = ramp("#c2c9da"), maple = ramp("#d9a35e"), curl = ramp("#f1cd8c", 0.4), dark = flat("#1d0f12"), grainc = ramp("#2e222b", 0.5);
  function build(t, S) {
    S.edge(() => S.box(-17, 17, -13, 7, 0, 24, ebony, (x, y, z, nx) => (((z * 1 + Math.sin(x * 0.35 + y * 0.3) * 2 + 40) % 6) < 0.9 ? grainc : ebony)));
    // 真鍮の角金具
    for (const x of [-17, 13]) {
      S.box(x, x + 4.6, -13.4, 7.6, 0, 3.4, brass);
      S.box(x, x + 4.6, -13.4, 7.6, 21, 24.6, brass);
    }
    for (const [x, z] of [[-14.6, 1.8], [15.4, 1.8], [-14.6, 22.6], [15.4, 22.6]]) S.dot([x, 8, z], brass[0], 2);
    // 円錐穴
    S.edge(() => S.rod([-1, 7, 12], [-1, 10, 12], 9.4, brass, (x, y, z, nx, ny) => {
      if (ny < 0.9) return brass;
      const r = Math.hypot(x + 1, z - 12);
      if (r > 7.4) return brass;
      if (r > 6) return flat("#8a5b1e");
      if (r > 3.6) return flat("#4c2c14");
      return dark;
    }));
    // 調整刃
    S.edge(() => S.zp(24, 26, [[-9, -8], [7, -8], [9, 2], [-7, 2]], steel));
    S.line([-7.5, -1, 26.2], [8, -1, 26.2], WHITE, 3);
    for (const x of [-5, 4]) S.edge(() => {
      S.cyl(x, -4.5, 26, 28.4, 2.6, 2.6, brass);
      S.line([x - 1.6, -3, 28.8], [x + 1.6, -6, 28.8], brass[0], 3);
    });
    // 削っている木の糸巻き（手前の台）
    S.edge(() => {
      S.rod([-18, 19, 3.6], [6, 19, 3.6], 3, maple);
      S.rod([6, 19, 3.6], [11, 19, 3.6], 3.8, ebony);
      S.ell(16, 19, 4.4, 5.5, 2.4, 4.6, ebony);
      S.rod([-21, 19, 3.6], [-18, 19, 3.6], 1.8, maple);
    });
    S.line([8, 23, 6], [9, 23, 2], brass[3], 4);
    // 舞い上がる木くずのカール
    const k = t / 48, rise = Math.sin(k * Math.PI / 2), cx = -1 - rise * 12 + Math.sin(k * TAU * 1.5) * 2.5, cy = 13 + rise * 2, cz = 13 + rise * 24;
    const curlAt = (cx, cy, cz, spin, size) => {
      const pts = [];
      for (let i = 0; i <= 18; i++) {
        const a = spin + i * 0.5, r = (1.6 + i * 0.27) * size;
        pts.push([cx + Math.cos(a) * r * 0.707, cy - Math.cos(a) * r * 0.707, cz + Math.sin(a) * r]);
      }
      S.edge(() => S.chain(pts, 1.1, 1.4, curl));
    };
    if (k < 0.92) curlAt(cx, cy, cz, t * TAU / 24, k < 0.12 ? 0.7 : 1);
    curlAt(17, 7, 1.8, 1, 0.55);
    curlAt(-18, 9, 1.6, 3.4, 0.45);
    S.tw(t, 30, [13, 7, 25], brass[3]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return luthier_peg_shaver_iso;
},
function(){
const public_shoe_shine_stand_iso = (() => {
  // 駅前の靴磨き台　12fps・48コマ（アイソメトリック立体）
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
  const wood = ramp("#b4682c"), woodd = ramp("#7c4221"), deck = ramp("#9a8d80"), brass = ramp("#e6b23f"), cush = ramp("#c0283c"), tin = ramp("#444056"), silver = ramp("#cbd0de"), bristle = ramp("#3a2a2a");
  function build(t, S) {
    S.edge(() => S.box(-16, 16, -17, 20, 0, 4, woodd, (x, y, z, nx, ny, nz) => (nz > 0.5 ? ((x + 40) % 7 < 1 ? woodd : wood) : woodd)));
    // 高座椅子
    for (const [x, y] of [[-11, -14], [9, -14], [-11, -3], [9, -3]]) S.box(x, x + 3, y, y + 3, 4, 19, woodd);
    S.box(-9, 9, -13, -12, 9, 11, wood);
    S.box(9.5, 11, -12, -2, 9, 11, wood);
    S.edge(() => S.box(-12, 12, -15, 1, 19, 23, wood));
    S.edge(() => S.box(-9, 9, -12, 0, 23, 25.6, cush));
    S.edge(() => S.yp(-16, -12, [[-11, 23], [11, 23], [11, 41], [7, 45], [-7, 45], [-11, 41]], wood));
    S.edge(() => S.yp(-12, -10.8, [[-7.5, 28], [7.5, 28], [7.5, 39], [-7.5, 39]], cush, (x, y, z) => (((x + z + 80) % 6 < 0.9) && ((x - z + 80) % 6 < 0.9) ? brass : cush)));
    S.edge(() => S.rod([-11, -14, 46], [11, -14, 46], 2, brass));
    for (const x of [-13.5, 10.5]) {
      S.box(x, x + 3, -3, 0, 23, 31, woodd);
      S.edge(() => S.box(x, x + 3, -13, 2, 31, 33.4, wood));
      S.ball([x + 1.5, 2, 32.2], 2, brass);
    }
    // 二つの真鍮の足置き。光が順に走る
    [[-8, 0], [8, 9]].forEach(([x, off]) => {
      S.box(x - 4, x + 4, 6, 14, 4, 6, brass);
      S.cyl(x, 10, 6, 12, 2.2, 1.8, brass);
      const g = ((t - off + 48) % 24) * 1.5 - 6;
      const shine = (a, b, c) => { const d = b - 3 - g - (c - 13) * 0.8; return d > 0 && d < 2.6 ? flat("#fff7c8") : brass; };
      S.edge(() => S.grp(() => {
        S.zp(12, 14.6, [[x - 2.6, 4], [x + 2.6, 4], [x + 3.6, 14], [x + 2, 17], [x - 2, 17], [x - 3.6, 14]], brass, shine);
        S.ell(x, 5.5, 14.2, 3, 2.6, 2.2, brass, shine);
      }));
      S.tw(t, off + 12, [x + 1, 17, 16], brass[3]);
    });
    // 靴墨の缶とブラシ
    S.edge(() => S.cyl(-2, 17, 4, 7, 3.6, 3.6, tin, (a, b, z, nx, ny, nz) => (nz > 0.9 ? (Math.hypot(a + 2, b - 17) < 2 ? cush : silver) : tin)));
    S.edge(() => { S.box(13, 17, -6, 6, 4, 7, bristle); S.box(13, 17, -6, 6, 7, 10, wood); });
    for (let y = -5; y <= 5; y += 2) S.line([17.2, y, 4.5], [17.2, y, 6.5], silver[1], 2);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return public_shoe_shine_stand_iso;
},
function(){
const stalactite_curtain_drape_iso = (() => {
  // カーテン状の鍾乳石　12fps・48コマ（アイソメトリック立体）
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
  const ivory = ramp("#ecd9ad", 0.4), amber = ramp("#d8922f"), amber2 = ramp("#a8632a"), rock = ramp("#6d5750"), rockd = ramp("#4f3f42"), water = ramp("#4fb4e4"), foam = ramp("#cdf2ff", 0.2);
  function build(t, S) {
    S.zp(0, 3, [[-22, -8], [-12, -12], [16, -11], [22, -3], [20, 11], [6, 15], [-16, 12], [-23, 4]], rock);
    S.edge(() => S.cyl(6, 6, 3, 4, 9, 9, water, (x, y, z, nx, ny, nz) => {
      const r = Math.hypot(x - 6, y - 6), a = (t + 14) % 48;
      if (a < 26 && Math.abs(r - 1.5 - a * 0.3) < 0.7) return foam;
      return water;
    }));
    // ひだ状の幕。横方向に波打ち、下端は不ぞろい
    const bottom = x => 17 + 7 * Math.sin(x * 0.23 + 1) + 3.5 * Math.sin(x * 0.71) - (Math.abs(x - 6) < 4 ? 6 - Math.abs(x - 6) * 1.4 : 0);
    S.grp(() => {
      for (let x = -18; x <= 18; x += 1.5) {
        const y = 4.6 * Math.sin(x * 0.46) - 2;
        S.cyl(x, y, bottom(x), 47, 2.1, 2.9, ivory, (a, b, z) => {
          const v = (z + Math.sin(a * 0.4) * 3.4 + a * 0.15 + 60) % 13;
          if (v < 2.6) return amber;
          if (v > 6 && v < 7.4) return amber2;
          if (z < bottom(x) + 2) return ramp("#fff0cc", 0.3);
          return ivory;
        });
      }
    });
    S.edge(() => S.grp(() => {
      for (let x = -18; x <= 18; x += 4.5) S.ell(x, 4.6 * Math.sin(x * 0.46) * 0.4 - 2, 48 + Math.sin(x * 1.7) * 1.2, 4.6, 7, 4.2, x % 9 === 0 ? rockd : rock);
    }));
    for (const [x, y, h] of [[-15, 5, 7], [-11, 9, 4], [17, -5, 6]]) S.edge(() => S.cyl(x, y, 3, 3 + h, 2.6, 0.5, ivory, (a, b, z) => (z % 4 < 1.2 ? amber : ivory)));
    // 一粒のしずく
    const tipz = bottom(6), tipy = 4.6 * Math.sin(6 * 0.46) - 2;
    const drop = [6, tipy + 2.4, tipz];
    if (t < 24) {
      S.ball([drop[0], drop[1], drop[2] - 1], 0.8 + t / 16, water);
    } else if (t < 34) {
      const k = (t - 24) / 10, z = tipz - 2 - (tipz - 6) * k * k, y = drop[1] + (6 - drop[1]) * k;
      S.edge(() => { S.ball([6, y, z], 2, water); S.cyl(6, y, z + 1, z + 4.5, 1.5, 0.2, water); });
      S.dot([6, y + 2, z + 0.5], WHITE, 6);
    } else if (t < 40) {
      const k = (t - 34) / 6;
      for (const [dx, dy] of [[-5, 1], [5, -1], [1, 5]]) S.ball([6 + dx * k, 6 + dy * k, 5 + Math.sin(k * Math.PI) * 4], 1.1, foam);
    }
    S.tw(t, 20, [6, tipy + 3, tipz - 1], hx("#9fe0ff"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return stalactite_curtain_drape_iso;
},
function(){
const bg_wind_turbine_meadow_iso = (() => {
  // 風車の丘　12fps・48コマ（アイソメトリック立体）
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

  OY = 51;
  const soil = ramp("#8a5a34"), soild = ramp("#6a4128"), grass = ramp("#7cc44a", 0.45), grass2 = ramp("#55a53e"), sky = ["#4c97dd", "#63aee8", "#86c6f0", "#b4e0f7"].map(flat), pole = ramp("#e8ecf4", 0.35), blade = ramp("#ffffff", 0.28), cloud = ramp("#f6f8ff", 0.2), sun = ramp("#ffd84a", 0.2);
  const HILLS = [[-7, -8, 10, 10, 8], [8, -3, 8, 8, 7], [-2, 9, 8, 7, 5]];
  function hill(x, y) {
    let h = 4;
    for (const [cx, cy, rx, ry, rz] of HILLS) {
      const d = 1 - (x - cx) * (x - cx) / (rx * rx) - (y - cy) * (y - cy) / (ry * ry);
      if (d > 0) h = Math.max(h, 3 + rz * Math.sqrt(d));
    }
    return h;
  }
  function turbine(S, x, y, h, len, t, ph) {
    const z = hill(x, y);
    S.edge(() => S.cyl(x, y, z - 1, z + h, 1.7, 0.9, pole));
    const c = [x, y + 2.2, z + h];
    S.edge(() => S.rod([x, y - 1, z + h], [x, y + 2.6, z + h], 1.5, pole));
    S.edge(() => S.grp(() => {
      for (let i = 0; i < 3; i++) {
        const a = t * TAU / 48 + i * TAU / 3 + ph;
        S.plate([c[0], c[1] + 1, c[2]], [Math.cos(a), 0, Math.sin(a)], [-Math.sin(a), 0, Math.cos(a)], [[0, -1], [len * 0.3, -1.7], [len, -0.5], [len, 0.5], [0, 1]], 1, blade);
      }
    }));
    S.ball([c[0], c[1] + 2, c[2]], 1.6, ramp("#e05a48"));
  }
  function build(t, S) {
    S.box(-16, 16, -16, 16, -4, 2, soil, (x, y, z) => (z > 1.2 ? grass2 : ((x * 3 + z * 5 + y * 3 + 200 | 0) % 13 < 2 ? soild : soil)));
    // 奥の二面を青空にする
    const air = (x, y, z) => sky[Math.max(0, Math.min(3, 3 - Math.floor((z - 4) / 9)))];
    S.box(-18, -16, -16, 16, -4, 36, sky[1], air);
    S.box(-16, 16, -18, -16, -4, 36, sky[1], air);
    const meadow = (x, y, z) => {
      const sway = Math.round(Math.sin(t * TAU / 16 + x * 0.35) * 2);
      return ((x * 5 + y * 3 + sway + 400 | 0) % 11) < 2 ? grass2 : grass;
    };
    S.box(-16, 16, -16, 16, 2, 4, grass, meadow);
    S.grp(() => { for (const [cx, cy, rx, ry, rz] of HILLS) S.ell(cx, cy, 3, rx, ry, rz, grass, meadow); });
    turbine(S, -9, -9, 19, 12, t, 0.2);
    turbine(S, 8, -5, 15, 11, t, 1.3);
    turbine(S, -3, 8, 13, 10, t, 2.1);
    // 雲と太陽
    const d = Math.sin(t * TAU / 48) * 3;
    S.grp(() => { for (const [a, b, r] of [[0, 0, 3], [3.5, 0.6, 4], [7.5, 0, 2.6]]) S.ell(-15, 9 - a + d, 27 + b, 2, r, r * 0.8, cloud); });
    S.grp(() => { for (const [a, b, r] of [[0, 0, 2.4], [3, 0.8, 3.2], [6, 0, 2.2]]) S.ell(4 + a - d, -15, 29 + b, r, 2, r * 0.8, cloud); });
    S.ell(13, -15.5, 29, 3.6, 1, 3.6, sun);
    for (const [x, y] of [[9, 9], [12, 3], [2, 13], [-12, 4], [13, 12]]) {
      const s = Math.round(Math.sin(t * TAU / 16 + x)) * 0.8;
      S.line([x, y, hill(x, y)], [x + s, y - s, hill(x, y) + 3], grass2[1], 3);
      S.dot([x + s, y - s, hill(x, y) + 3.5], x % 2 ? hx("#ffe45c") : WHITE, 3);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return bg_wind_turbine_meadow_iso;
},
function(){
const mon_stained_glass_fish_iso = (() => {
  // 空を泳ぐステンドグラス魚　12fps・48コマ（アイソメトリック立体）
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

  OY = 56; OX = 41;
  const lead = ramp("#4a4260", 0.4), pewter = ramp("#9a97b0", 0.45), gold = ramp("#e8b84a");
  const glass = ["#e0363f", "#f2bd2a", "#2f78e0", "#35ad5a", "#8a4fd0", "#f0762a"].map(c => ramp(c, 0.4));
  const seeds = [[13, 3], [12, -7], [7, 10], [4, 0], [3, -10], [-3, 8], [-5, -4], [-11, 3], [-12, -7], [-2, 15], [9, -3], [-16, -1]];
  const tone = [1, 0, 2, 3, 1, 0, 2, 3, 5, 4, 5, 4];
  function stained(u, v, t) {
    let a = 1e9, b = 1e9, k = 0;
    for (let i = 0; i < seeds.length; i++) {
      const d = Math.hypot(u - seeds[i][0], v - seeds[i][1]);
      if (d < a) { b = a; a = d; k = i; } else if (d < b) b = d;
    }
    if (b - a < 1.3) return lead;
    const g = glass[tone[k]];
    const sweep = u + v * 0.6 - ((t % 48) * 1.6 - 36);
    return sweep > 0 && sweep < 3 ? [g[2], g[3], g[4], g[4], g[4]] : g;
  }
  function build(t, S) {
    const w = t * TAU / 24, bob = Math.sin(t * TAU / 48) * 2;
    const sw = Math.sin(w) * 0.55;
    const oz = 16 + bob;
    // 尾びれ（付け根で左右に振る）
    const U = [-Math.cos(sw), Math.sin(sw), 0];
    S.edge(() => S.plate([-15, 0, oz], U, [0, 0, 1], [[0, -4], [15, -18], [19, -14], [19, 14], [15, 18], [0, 4]], 2.4, glass[0], (x, y, z, nx, ny) => {
      if (Math.abs(nx * U[1] - ny * U[0]) < 0.9) return pewter;
      const a = (x + 15) * U[0] + y * U[1], b = z - oz;
      if (a > 8 && Math.abs(b) < (a - 8) * 1.1) return null;
      const ang = Math.atan2(b, a + 2);
      if (((ang * 4.2 + 20) % 1) < 0.2 || a < 2 || Math.abs(Math.abs(b) - a * 0.95 - 3) < 1.1) return lead;
      return glass[[4, 2, 3, 1, 0, 5][Math.floor(ang * 4.2 + 20) % 6]];
    }));
    // 背びれと腹びれ
    S.edge(() => S.plate([0, 0, oz + 14], [1, 0, 0], [0, 0, 1], [[10, 0], [-2, 13], [-10, 14], [-11, 0]], 2, glass[5], (x, y, z) => (((x - (z - oz - 14) * 0.5 + 60) % 5) < 1.1 ? lead : (x > -1 ? glass[1] : glass[5]))));
    S.edge(() => S.plate([0, 0, oz - 14], [1, 0, 0], [0, 0, 1], [[7, 0], [-10, 0], [-8, -10], [-1, -8]], 2, glass[4], (x, y, z) => (((x + (z - oz) * 0.5 + 60) % 5) < 1.1 ? lead : glass[4])));
    // 胴体：正面に色ガラス、側面は明るい鉛の枠
    const body = [[21, 0], [17, 8], [8, 14.5], [-4, 14.5], [-13, 8], [-18, 3], [-18, -3], [-13, -8], [-4, -14.5], [8, -14.5], [17, -8]];
    const inner = (u, v) => {
      let m = 99;
      for (let i = 0; i < body.length; i++) {
        const p = body[i], q = body[(i + 1) % body.length], ex = q[0] - p[0], ey = q[1] - p[1];
        m = Math.min(m, (ex * (v - p[1]) - ey * (u - p[0])) / Math.hypot(ex, ey));
      }
      return m;
    };
    S.edge(() => S.plate([0, 0, oz], [1, 0, 0], [0, 0, 1], body, 5, pewter, (x, y, z, nx, ny) => {
      const v = z - oz;
      if (ny < 0.9) return ((x * 0.5 + v + 90) % 7) < 1 ? lead : pewter;
      if (inner(x, v) < 1.3) return pewter;
      const eye = Math.hypot(x - 12, v - 3);
      if (eye < 4.6) return ramp("#f8f4e8", 0.2);
      if (eye < 5.8) return lead;
      if (x > 16 && Math.abs(v + 4) < 0.8) return lead;
      return stained(x, v, t);
    }));
    S.stamp([13, 3, oz + 3], [".kkk.", "kwkkk", "kkkkk", "kkkkk", ".kkk."], { k: hx("#1d1426"), w: WHITE }, 4);
    // 胸びれ
    const f = Math.sin(w * 2) * 0.3;
    S.edge(() => S.plate([3, 4, oz - 3], [-Math.cos(f), Math.sin(f) * 0.6 + 0.3, -0.35], [0.33, 0, -0.94], [[0, -2], [11, -1], [10, 6], [2, 4]], 1.4, gold, (x, y, z) => (((x + z + 80) % 4) < 1 ? lead : glass[1])));
    // 漂う光の粒
    [[12, 14, 0], [66, 22, 16], [18, 62, 32], [64, 58, 8], [42, 8, 24]].forEach(([x, y, at], i) => {
      const a = (t - at + 48) % 48;
      const c = glass[i % 4][3];
      if (a < 12) S.spark(x, y - (a >> 2), [1, 2, 2, 1][a >> 2 > 2 ? 3 : a >> 2], c);
      else S.px(x, y - 2 - ((a - 12) >> 4), c);
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return mon_stained_glass_fish_iso;
},
function(){
const rooster_red_comb_iso = (() => {
  // ぷるんと揺れる鶏冠　12fps・48コマ（アイソメトリック立体）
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

  OY = 54; OX = 39;
  const comb = ramp("#e0252f", 0.55), wattle = ramp("#c81f30"), white = ramp("#f3ede2", 0.36), neck = ramp("#e6dccb", 0.4), beak = ramp("#f2a922"), ring = ramp("#f7b52c"), skin = ramp("#e4444a");
  function build(t, S) {
    const w = t * TAU / 24;
    // 首と胸の羽
    S.ell(-7, 0, 5, 14, 13, 9, neck, (x, y, z) => (((z + Math.abs(((x + y) % 6 + 6) % 6 - 3)) % 4) < 0.9 ? ramp("#d2c4ad", 0.4) : neck));
    S.ell(-3, 0, 14, 11, 10.5, 11, white);
    // 頭
    S.edge(() => S.ell(2, 0, 23, 13, 11.5, 12, white, (x, y, z) => ((x - 11) * (x - 11) + (y - 7) * (y - 7) + (z - 24) * (z - 24) < 67 ? skin : white)));
    // くちばし
    S.edge(() => {
      S.chain([[13, 0, 23], [18, 0, 22], [23, 0, 19]], 4.4, 0.8, beak);
      S.chain([[13, 0, 18], [17, 0, 17], [19.5, 0, 16]], 2.4, 0.7, ramp("#d8861a"));
    });
    // 肉ひげ
    const j = Math.sin(w - 1.2) * 1.5;
    S.edge(() => S.chain([[11, 4, 15], [12 + j * 0.5, 4.5, 10], [12 + j, 4.5, 6]], 2.2, 3.8, wattle));
    // 目
    S.stamp([10, 8.5, 26], [".yyy.", "ykkwy", "ykkky", "ykkky", ".yyy."], { y: ring[2], k: hx("#20141c"), w: WHITE }, 9);
    // 五つの山を持つ鶏冠。根元より先端が大きく揺れる
    S.edge(() => S.grp(() => {
      S.chain([[11, 0, 32], [3, 0, 35], [-6, 0, 32], [-11, 0, 26]], 3.6, 3.6, comb);
      [[11, 33, 14, 42, 3.6], [6, 35, 8, 49, 4.2], [0, 35, 0, 53, 4.5], [-6, 33, -9, 49, 4.2], [-10, 28, -17, 40, 3.8]].forEach(([x0, z0, x1, z1, r], i) => {
        const bend = Math.sin(w * 2 - i * 0.9) * 2.1, lift = Math.cos(w * 2 - i * 0.9) * 0.8;
        S.chain([[x0, 0, z0 - 1], [(x0 + x1) / 2 + bend * 0.4, 0, (z0 + z1) / 2 + 1], [x1 + bend, 0, z1 + lift]], r + 0.6, r - 0.9, comb);
        const s = S.scr(x1 + bend - 1, 2, z1 + lift + 1.4);
        S.dot([x1 + bend - 1, r - 0.6, z1 + lift + 1], comb[4], 5);
        if ((t + i * 5) % 24 < 9) { S.dot([x1 + bend - 2, r - 0.6, z1 + lift], WHITE, 5); S.dot([x1 + bend - 1, r - 0.6, z1 + lift], WHITE, 5); }
      });
    }));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return rooster_red_comb_iso;
},
function(){
const physical_therapy_putty_iso = (() => {
  // リハビリ粘土の缶　12fps・48コマ（アイソメトリック立体）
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

  OY = 49;
  const tin = ramp("#e9ebf2", 0.38), inside = ramp("#c4c8d8", 0.4), band = ramp("#3b8fd9"), putty = ramp("#f8cc1e", 0.4), puttyD = ramp("#e8ad14", 0.45);
  function circle(r, n) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([Math.cos(i * TAU / n) * r, Math.sin(i * TAU / n) * r]);
    return p;
  }
  function build(t, S) {
    // 押されて凹み、ゆっくり弾んで戻る
    let d;
    if (t < 8) d = t / 8;
    else if (t < 14) d = 1;
    else if (t < 36) { const k = (t - 14) / 22; d = Math.pow(1 - k, 2) - Math.sin(k * Math.PI * 3) * 0.22 * (1 - k); }
    else d = 0;
    // 後ろに立てかけた蓋
    S.edge(() => S.plate([-13, -13, 17], [0.707, -0.707, 0], [-0.18, -0.18, 0.967], circle(16.5, 18), 4, tin, (x, y, z, nx, ny) => {
      const r = Math.hypot((x - y) * 0.707, (z - 17) * 1.03);
      if (nx + ny < 1.1) return tin;
      if (r < 6.5) return putty;
      if (r < 8 || (r > 12 && r < 13.6)) return band;
      return tin;
    }));
    S.edge(() => S.tube(1, 1, 0, 12, 20, 20, 2.4, 7, tin, (x, y, z, nx, ny, nz, i) => {
      if (i) return inside;
      return z > 3.5 && z < 7.5 ? band : tin;
    }));
    const h = (x, y) => {
      const r = Math.sqrt((x - 1) * (x - 1) + (y - 1) * (y - 1));
      if (r > 17) return 0;
      const dome = 9 + 8 * Math.sqrt(Math.max(0, 1 - (r / 17.3) * (r / 17.3)));
      return dome - d * 7.5 * Math.exp(-r * r / 42) + d * 1.6 * Math.exp(-(r - 10) * (r - 10) / 10);
    };
    S.edge(() => S.field(1, 1, 17.2, 7, 18.5, h, putty, (x, y, z) => (Math.hypot(x - 1, y - 1) < d * 6 && z < 15 ? puttyD : putty)));
    // 表面の艶
    for (const [x, y] of [[-6, 4], [-5, 3], [-7, 6], [-3, -7], [-2, -8]]) S.dot([x, y, h(x, y) + 0.4], x === -6 ? WHITE : putty[4], 3);
    if (t >= 4 && t < 16) {
      const s = S.scr(1, 1, 24), k = (t - 4) % 6;
      for (const a of [-1, 1]) for (let i = 0; i < 3; i++) S.px(s[0] + a * (8 + i + (k >> 1)), s[1] + i - 1, hx("#e8a018"));
    }
    S.tw(t, 36, [-4, 2, 20]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return physical_therapy_putty_iso;
}
]);
