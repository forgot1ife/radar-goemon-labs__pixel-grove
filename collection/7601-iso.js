window.pixelBatch("7601-iso",[
function(){
const tartan_wool_bolt_iso = (() => {
  // タータンウールの反物　12fps・48コマ（アイソメトリック立体）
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

  OY = 44;
  const red = ramp("#c92f36"), green = ramp("#1f6a45"), mixc = ramp("#6e3a2c"), gold = ramp("#f0c23c", 0.4), core = ramp("#c99a5b");
  function tartan(u, v) {
    const a = ((u % 12) + 12) % 12, b = ((v % 12) + 12) % 12;
    if (a >= 9 && a < 10.2 || b >= 9 && b < 10.2) return gold;
    const ga = a < 4, gb = b < 4;
    return ga && gb ? green : ga || gb ? mixc : red;
  }
  function build(t, S) {
    const w = t * TAU / 24;
    S.edge(() => S.rod([-14, -6, 11], [14, -6, 11], 11, red, (x, y, z, nx) => {
      if (nx > 0.9) {
        const r = Math.hypot(y + 6, z - 11), a = Math.atan2(z - 11, y + 6);
        if (r < 2.6) return flat("#4a2a22");
        if (r < 4.6) return core;
        return ((r + a * 0.6) % 2.6) < 0.9 ? mixc : ((r | 0) % 3 === 0 ? green : red);
      }
      return tartan(x + 2, Math.atan2(z - 11, y + 6) * 11);
    }));
    // 巻きほどいた布。先へ行くほど大きく波打つ
    S.grp(() => {
      for (let y = -5; y <= 16; y += 1) {
        const k = Math.max(0, (y - 1) / 15);
        const z = 1.6 + k * 3.2 * (0.5 + 0.5 * Math.sin(y * 0.42 - w));
        S.box(-13, 13, y - 0.2, y + 1.1, z - 1.6, z, red, (x, yy) => tartan(x + 2, yy + 2));
      }
    });
    // 端のフリンジ
    for (let i = 0; i < 9; i++) {
      const x = -12 + i * 3;
      const z = 1.6 + 3.2 * (0.5 + 0.5 * Math.sin(16 * 0.42 - w));
      const sway = Math.round(Math.sin(w + i * 0.8));
      const c = i % 3 === 0 ? green : i % 3 === 1 ? red : gold;
      S.rod([x, 16.5, z - 0.6], [x + sway, 21, Math.max(0.6, z - 4)], 0.9, c);
    }
    S.tw(t, 6, [8, -6, 22], gold[3]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return tartan_wool_bolt_iso;
},
function(){
const daegeum_bamboo_flute_iso = (() => {
  // 韓国の竹横笛テグム　12fps・48コマ（アイソメトリック立体）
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

  OY = 56;
  const bam = ramp("#d99a2b"), node = ramp("#7a4a1c"), hole = flat("#3a2016"), memb = ramp("#f4f2ea", 0.3), silk = ramp("#d63a3a"), jade = ramp("#3fae8a");
  const A = [-14, 14, 3], B = [14, -14, 36];
  const at = k => [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k];
  function along(x, y, z) {
    const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
    return ((x - A[0]) * d[0] + (y - A[1]) * d[1] + (z - A[2]) * d[2]) / (d[0] * d[0] + d[1] * d[1] + d[2] * d[2]);
  }
  function build(t, S) {
    const w = t * TAU / 24;
    S.rod(A, B, 4.6, bam, (x, y, z) => {
      const k = along(x, y, z);
      for (const c of [0.035, 0.21, 0.53, 0.965]) if (Math.abs(k - c) < 0.018) return node;
      if (k > 0.62 && k < 0.69) return ramp("#b9781f");
      return bam;
    });
    for (const k of [0.035, 0.21, 0.53, 0.965]) S.rod(at(k - 0.012), at(k + 0.012), 5.4, node);
    // 指孔
    for (const k of [0.27, 0.34, 0.41, 0.48]) {
      const p = at(k);
      S.stamp([p[0] + 2, p[1] + 2, p[2] + 3], ["kk.", "kkh"], { k: hole[0], h: bam[4] }, 6);
    }
    // 響孔の白い振動膜と吹き口
    const m = at(0.655), mo = at(0.82);
    const buzz = t % 4 < 2 ? 0 : 1;
    S.stamp([m[0] + 3, m[1] + 3, m[2] + 3], [".nnnn.", "nwwwsn", "nwwssn", ".nnnn."], { n: node[1], w: memb[4], s: memb[1 + buzz] }, 7);
    S.stamp([mo[0] + 3, mo[1] + 3, mo[2] + 3], [".kk.", "kkkk", ".hh."], { k: hole[0], h: bam[4] }, 7);
    // 赤い飾り房
    const sw = Math.sin(w) * 2.2;
    const e = at(0.06);
    S.chain([[e[0], e[1], e[2] - 3], [e[0] + 4 + sw * 0.4, e[1] + 1, e[2] - 6], [e[0] + 8 + sw, e[1] + 1, e[2] - 7]], 0.9, 0.9, silk);
    S.ball([e[0] + 8 + sw, e[1] + 1, e[2] - 7.5], 2.4, jade);
    S.cyl(e[0] + 8 + sw, e[1] + 1, e[2] - 16, e[2] - 9, 3, 1.2, silk, (x, y) => ((x * 2 | 0) % 2 ? silk : ramp("#a8252f")));
    // 澄んだ音の輪
    for (const [k, off] of [[0.655, 0], [0.82, 12]]) {
      const s = S.scr(...at(k));
      for (let j = 0; j < 2; j++) {
        const a = (t + off + j * 12) % 24, r = 6 + a * 0.55;
        for (let q = -2.55; q <= -0.6; q += 0.07) {
          if (a > 16 && (q * 10 | 0) % 2 === 0) continue;
          const x = s[0] + Math.cos(q) * r - 2, y = s[1] + Math.sin(q) * r - 1;
          S.px(x, y, hx(a < 12 ? "#3d8fe0" : "#8fc4f2"));
          if (a < 12) S.px(x, y - 1, hx("#c9ecff"));
        }
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return daegeum_bamboo_flute_iso;
},
function(){
const dice_tower_castle_iso = (() => {
  // 石城のダイスタワー　12fps・48コマ（アイソメトリック立体）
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

  OY = 56; OX = 46;
  const stone = ramp("#c9a36a"), mortar = ramp("#96744a"), wood = ramp("#a5622e"), felt = ramp("#27784a"), flagc = ramp("#d6323a"), die = ramp("#e23b3b"), dark = flat("#2c1712");
  const brick = (x, y, z) => {
    const row = Math.floor(z / 5), u = x + y + (row & 1) * 4;
    return (z % 5 < 1) || (((u % 8) + 8) % 8 < 1) ? mortar : stone;
  };
  function cube(S, c, r, turn) {
    S.edge(() => S.box(c[0] - r, c[0] + r, c[1] - r, c[1] + r, c[2] - r, c[2] + r, die));
    const w = WHITE, pips = turn % 2;
    S.dot([c[0], c[1], c[2] + r], w, 2);
    if (pips) { S.dot([c[0] - 2, c[1] + r, c[2] + 2], w, 2); S.dot([c[0] + 2, c[1] + r, c[2] - 2], w, 2); S.dot([c[0] + r, c[1], c[2]], w, 2); }
    else { S.dot([c[0], c[1] + r, c[2]], w, 2); S.dot([c[0] + r, c[1] + 2, c[2] + 2], w, 2); S.dot([c[0] + r, c[1] - 2, c[2] - 2], w, 2); }
  }
  function build(t, S) {
    S.box(-17, 5, -19, 3, 0, 29, stone, (x, y, z, nx, ny, nz) => nz > 0.5 ? (x > -13 && x < 1 && y > -15 && y < -1 ? dark : stone) : brick(x, y, z));
    S.box(-18, 6, -20, 4, 26, 28.5, wood);
    // 胸壁
    for (const [x, y] of [[-15, -17], [-6, -17], [3, -17], [-15, -8], [-15, 1], [-6, 1], [3, 1], [3, -8]])
      S.box(x - 2.6, x + 2.6, y - 2.6, y + 2.6, 29, 33.5, stone, (a, b, z) => (z < 30 ? mortar : stone));
    // 出口のアーチ
    S.edge(() => S.yp(2.5, 3.6, [[-13, 0], [-1, 0], [-1, 10], [-3, 13], [-7, 15], [-11, 13], [-13, 10]], dark));
    S.stamp([1, 3.8, 21], ["kk", "kk", "kk", "kk"], { k: dark[0] }, 3);
    S.stamp([5.2, -8, 18], ["kk", "kk", "kk", "kk"], { k: dark[0] }, 3);
    // 受け皿
    S.box(-17, 5, 3, 22, 0, 2, felt);
    S.box(-18.5, -16.5, 3, 23, 0, 5, wood);
    S.box(4.5, 6.5, 3, 23, 0, 5, wood);
    S.box(-18.5, 6.5, 21.5, 23.5, 0, 5, wood);
    // 旗
    S.rod([3, -17, 32], [3, -17, 45], 0.8, mortar);
    S.grp(() => {
      for (let i = 0; i < 6; i++) {
        const dy = Math.sin(t * TAU / 16 - i * 0.9) * 1.3 * (i / 5);
        S.box(3 + i, 4.2 + i, -17.8 + dy, -16.4 + dy, 37 + dy * 0.3, 44 - i * 0.25, flagc);
      }
    });
    S.ball([3, -17, 46], 1.4, ramp("#f0c23c"));
    // サイコロ：上から入り、門から飛び出して跳ねる
    if (t < 12) {
      const k = t / 11;
      cube(S, [-6, -8, 41 - k * k * 13], 3.6, t >> 2);
    } else if (t >= 15) {
      const a = t - 15;
      let y, z;
      if (a < 9) { y = 0 + a * 1.2; z = 6 + Math.sin(a / 9 * Math.PI) * 6 - a * 0.22; }
      else if (a < 17) { y = 10.8 + (a - 9) * 0.7; z = 5.6 + Math.sin((a - 9) / 8 * Math.PI) * 6; }
      else if (a < 23) { y = 16.4 + (a - 17) * 0.35; z = 5.6 + Math.sin((a - 17) / 6 * Math.PI) * 2.5; }
      else { y = 18; z = 5.6; }
      cube(S, [-6, y, z], 3.6, a < 23 ? a >> 2 : 1);
      S.tw(t, 40, [-4, y, z + 6], hx("#ffe66d"));
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return dice_tower_castle_iso;
},
function(){
const electric_sake_warmer_iso = (() => {
  // 卓上電気酒燗器　12fps・48コマ（アイソメトリック立体）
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
  const black = ramp("#3d3a4e"), steel = ramp("#b8bccb"), water = ramp("#5fb6dc", 0.4), china = ramp("#ece8dc", 0.32), indigo = ramp("#3b5fae"), lamp = ramp("#ff5a3c");
  function build(t, S) {
    S.cyl(0, 0, 0, 3, 19, 21, steel);
    S.edge(() => S.cyl(0, 0, 3, 14, 21, 21, black));
    S.tube(0, 0, 14, 18, 22, 22, 3.4, 15.5, steel, (x, y, z, nx, ny, nz, inside) => {
      if (inside && nz > 0.9) {
        const r = Math.hypot(x, y), a = (r - t * 0.5 + 48) % 6;
        return a < 1 && r > 11 ? ramp("#b8e8f6", 0.3) : water;
      }
      return steel;
    });
    // 徳利
    S.edge(() => {
      S.grp(() => {
        S.ell(0, 0, 23, 10.5, 10.5, 11, china, (x, y, z) => (z > 22 && z < 24.5) || (z > 26 && z < 27) ? indigo : china);
        S.cyl(0, 0, 30, 34, 6, 3.6, china);
        S.cyl(0, 0, 34, 39, 3.6, 3.6, china);
        S.tube(0, 0, 39, 42, 3.8, 5.2, 1.4, 39, china, (x, y, z, nx, ny, nz, i) => (i ? indigo : china));
      });
    });
    // 前面のつまみとランプ
    S.rod([15, 15, 8], [18.5, 18.5, 8], 3.8, steel);
    const a = Math.sin(t * TAU / 48) * 0.7;
    S.line([19, 19, 8], [19 + Math.sin(a) * 2, 19 - Math.sin(a) * 2, 8 + Math.cos(a) * 3], black[0], 2);
    S.ball([20.4, 6.5, 8], 2, t % 16 < 10 ? lamp : ramp("#7a2a2a"));
    S.path([[5, 21, 11], [-2, 21.2, 11]], steel[3], 2);
    S.steam([-15, 6, 21], 16, t, 0);
    S.steam([9, -13, 21], 18, t, 1);
    S.steam([0, 0, 45], 11, t, 2);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return electric_sake_warmer_iso;
},
function(){
const paint_tube_wringer_iso = (() => {
  // 金属チューブ絞り器　12fps・48コマ（アイソメトリック立体）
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

  OY = 55; OX = 36;
  const metal = ramp("#aab1c4"), gear = ramp("#7d849c"), tube = ramp("#eceff4", 0.3), paint = ramp("#d8333c"), brass = ramp("#e8b23e"), capc = ramp("#c42b36");
  function gearShape(S, x0, x1, y, z, r, a, mat) {
    S.grp(() => {
      S.rod([x0, y, z], [x1, y, z], r - 1.6, mat);
      for (let i = 0; i < 8; i++) {
        const q = a + i * TAU / 8;
        S.rod([x0 + 0.4, y + Math.cos(q) * (r - 0.6), z + Math.sin(q) * (r - 0.6)], [x1 - 0.4, y + Math.cos(q) * (r - 0.6), z + Math.sin(q) * (r - 0.6)], 1.3, mat);
      }
    });
  }
  function build(t, S) {
    const a = t * TAU / 48;
    // 下：まだ中身のあるチューブ
    S.cyl(0, 0, 0, 6, 6, 6, tube, (x, y) => ((Math.atan2(y, x) * 9 + 90) | 0) % 2 ? tube : metal);
    S.cyl(0, 0, 6, 9, 4, 6, metal);
    S.grp(() => {
      for (let z = 9; z < 22; z++) {
        const k = (z - 9) / 13;
        S.box(-7 - k * 3.5, 7 + k * 3.5, -5 + k * 3.8, 5 - k * 3.8, z, z + 1.3, tube, (x, y, zz) => (zz > 11 && zz < 18 ? paint : tube));
      }
    });
    // 上：絞られて波形になった部分
    S.edge(() => S.grp(() => {
      for (let z = 31; z < 48; z++) {
        const y = Math.sin((z - 31) * 0.8 - a * 4) * 2.8;
        S.box(-11, 11, y - 1.2, y + 1.2, z, z + 1.3, paint, (x, yy, zz) => (zz > 45 ? metal : zz % 6 < 1.4 ? tube : paint));
      }
    }));
    // 枠と二本の歯車ローラー
    S.box(-15, -12, -9, 9, 14, 37, metal);
    S.box(12, 15, -9, 9, 14, 23, metal);
    S.box(12, 15, -9, 9, 34, 37, metal);
    S.box(12, 15, -9, -6, 23, 34, metal);
    for (const s of [-1, 1]) {
      S.edge(() => S.rod([-12, s * 5.2, 27], [15, s * 5.2, 27], 4.4, metal, (x, y, z) => {
        const q = Math.atan2(z - 27, y - s * 5.2) - s * a * 3;
        return ((q * 8 / TAU + 16) % 1) < 0.35 ? gear : metal;
      }));
      gearShape(S, 15, 19, s * 5.4, 27, 6.6, s * a * 3 + (s > 0 ? 0.4 : 0), gear);
    }
    // 蝶形の回しハンドル
    const h = a * 2, cy = 5.4, cz = 27;
    S.rod([19, cy, cz], [23, cy, cz], 2, brass);
    S.edge(() => {
      for (const s of [-1, 1]) {
        const dy = Math.cos(h) * s, dz = Math.sin(h) * s;
        S.plate([23.5, cy, cz], [0, dy, dz], [0, -dz, dy], [[1, -1.2], [5, -4.2], [9, -3.6], [10, 0], [9, 3.6], [5, 4.2], [1, 1.2]], 2.6, brass);
      }
      S.ball([24.5, cy, cz], 2.4, brass);
    });
    S.tw(t, 20, [-4, 0, 48]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return paint_tube_wringer_iso;
},
function(){
const sewing_cabinet_foldout_iso = (() => {
  // 階段状に開く裁縫箱　12fps・48コマ（アイソメトリック立体）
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

  OY = 55;
  const wood = ramp("#b8722f"), lidw = ramp("#d99a48"), inner = ramp("#7a3f22"), brass = ramp("#e8b84a"), pin = ramp("#dd4357"), white = ramp("#f4efe4", 0.25);
  const threads = ["#d8394a", "#3b73d1", "#3fae62", "#f0b429", "#9b55c9", "#ee7fae"].map(c => ramp(c));
  function tray(S, x0, x1, z) {
    S.edge(() => S.grp(() => {
      S.box(x0, x1, -8, 8, z, z + 2, wood);
      S.box(x0, x0 + 1.5, -8, 8, z, z + 6, lidw);
      S.box(x1 - 1.5, x1, -8, 8, z, z + 6, lidw);
      S.box(x0, x1, -8, -6.5, z, z + 6, lidw);
      S.box(x0, x1, 6.5, 8, z, z + 6, lidw);
    }));
    S.dot([(x0 + x1) / 2, 8.2, z + 3], brass[4], 2);
    S.dot([(x0 + x1) / 2 + 1, 8.2, z + 3], brass[2], 2);
  }
  function spool(S, x, y, z, c) {
    S.edge(() => {
      S.cyl(x, y, z, z + 1.5, 3, 3, white);
      S.cyl(x, y, z + 1.5, z + 7, 2.4, 2.4, c, (a, b, h) => ((h * 1.1 | 0) % 2 ? c : ramp("#ffe9d0", 0.45)));
      S.cyl(x, y, z + 7, z + 8.5, 3, 3, white);
    });
  }
  function build(t, S) {
    const e = 2.2 - 2.2 * Math.cos(t * TAU / 48);
    for (const [x, y] of [[-7, -7], [7, -7], [-7, 7], [7, 7]]) S.rod([x * 1.5, y * 1.35, 0], [x, y, 10], 1.6, inner);
    S.box(-9, 9, -8, 8, 8, 17, wood);
    S.edge(() => S.yp(7.8, 8.8, [[-6, 10], [6, 10], [6, 15], [-6, 15]], lidw));
    S.stamp([0, 9, 12.5], ["yyy", ".y."], { y: brass[4] }, 3);
    // 腕金
    for (const s of [-1, 1]) {
      S.rod([s * 6, 8.6, 15], [s * (11 + e * 0.6), 8.6, 22], 0.8, brass);
      S.rod([s * (13 + e * 0.6), 8.6, 22], [s * (18 + e), 8.6, 31], 0.8, brass);
    }
    // 中央の針山と持ち手
    S.ell(0, 0, 17, 6, 6, 5, pin, (x, y) => (Math.abs(x) < 0.7 || Math.abs(y) < 0.7 ? ramp("#a82c46") : pin));
    S.rod([1, 1, 21], [3, 2, 27], 0.6, white);
    S.ball([3, 2, 27.5], 1.4, threads[3]);
    S.rod([0, -7, 16], [0, -7, 35], 1.3, inner);
    S.ball([0, -7, 37], 2.8, lidw);
    for (const s of [-1, 1]) {
      const m = s * (12.5 + e * 0.6), h = s * (18 + e);
      tray(S, m - 4.5, m + 4.5, 19);
      tray(S, h - 4.5, h + 4.5, 29);
    }
    [[-1, -3, 0], [-1, 4, 1], [1, -4, 2], [1, 3, 3]].forEach(([s, y, i]) => spool(S, s * (18 + e), y, 31, threads[i]));
    spool(S, -(12 + e * 0.6), 5, 21, threads[4]);
    spool(S, 12 + e * 0.6, 4, 21, threads[5]);
    // 房飾り
    for (const s of [-1, 1]) {
      const x = s * (13 + e * 0.6), sw = Math.sin(t * TAU / 24 + s) * 1.2;
      S.line([x, 8, 19], [x + sw, 8, 9], threads[s > 0 ? 1 : 0][2], 8);
      S.ball([x + sw, 8, 8], 1.8, threads[s > 0 ? 1 : 0]);
    }
    S.tw(t, 22, [-18 - e, 3, 40]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return sewing_cabinet_foldout_iso;
},
function(){
const digital_multimeter_yellow_iso = (() => {
  // 黄色いデジタルテスター　12fps・48コマ（アイソメトリック立体）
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

  OY = 54;
  const yel = ramp("#f5c21b", 0.45), body = ramp("#565d74"), lcd = ramp("#a9d6a0", 0.3), ink = flat("#1f4a34"), knob = ramp("#2f2c40"), red = ramp("#dc3540"), blk = ramp("#35323f"), tip = ramp("#c9cfdd");
  function build(t, S) {
    S.edge(() => S.yp(-7, 5, [[-15, 3], [-12, 0], [12, 0], [15, 3], [15, 43], [12, 46], [-12, 46], [-15, 43]], yel));
    S.edge(() => S.yp(5, 6.4, [[-12, 3], [12, 3], [12, 43], [-12, 43]], body));
    // 液晶と数値バー
    S.edge(() => S.yp(6.4, 7.2, [[-9.5, 29], [9.5, 29], [9.5, 40], [-9.5, 40]], lcd, (x, y, z) => {
      const i = Math.floor((x + 8) / 3);
      if (i >= 0 && i < 6 && ((x + 8) % 3) < 2 && z > 30.5) {
        const h = 3 + 2.6 * Math.sin(t * TAU / 16 + i * 1.7) + (i % 3);
        if (z < 30.5 + Math.max(1.5, h)) return ink;
      }
      if (z > 38 && x < 0 && ((x + 40) % 4) < 2) return ink;
      return lcd;
    }));
    // 切替ダイヤル
    S.edge(() => S.rod([0, 6, 18], [0, 9.5, 18], 7.4, knob));
    const a = [-0.9, -0.3, 0.3, 0.9][Math.floor(t / 12)];
    S.line([0, 10, 18], [Math.sin(a) * 6.5, 10, 18 + Math.cos(a) * 6.5], WHITE, 3);
    S.line([1, 10, 18], [1 + Math.sin(a) * 6.5, 10, 18 + Math.cos(a) * 6.5], yel[3], 3);
    for (let i = -3; i <= 3; i++) S.dot([Math.sin(i * 0.55) * 9.5, 7.5, 18 + Math.cos(i * 0.55) * 9.5], WHITE, 2);
    for (const [x, c] of [[-7, blk], [0, red], [7, red]]) {
      S.rod([x, 6, 6], [x, 8, 6], 2.2, c);
      S.dot([x, 8.4, 6], c[4], 2);
    }
    // 赤黒の測定棒と導線
    S.chain([[-7, 8, 6], [-11, 14, 1], [-17, 15, 1], [-20, 10, 1]], 0.9, 0.9, blk);
    S.chain([[7, 8, 6], [10, 14, 1], [17, 13, 1], [20, 6, 1]], 0.9, 0.9, red);
    S.edge(() => {
      S.rod([-20, 10, 2], [-19, -1, 6], 2.3, blk);
      S.rod([-19, -1, 6], [-18.6, -6, 8], 0.8, tip);
      S.rod([20, 6, 2], [18, -4, 8], 2.3, red);
      S.rod([18, -4, 8], [17.2, -8, 10.5], 0.8, tip);
    });
    S.tw(t, 4, [4, 10, 24], yel[3]);
    S.tw(t, 28, [-18.6, -6, 9]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return digital_multimeter_yellow_iso;
},
function(){
const pascal_hydraulic_press_iso = (() => {
  // パスカルの水圧器　12fps・48コマ（アイソメトリック立体）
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
  const base = ramp("#c4843c"), pipe = ramp("#7fb8e0", 0.45), liq = ramp("#2f9de0"), glass = ramp("#cdeefc", 0.25), steel = ramp("#b4bacb"), iron = ramp("#5d5a74"), handle = ramp("#e0505a");
  function glassTube(S, x, y, r, top) {
    const s = S.scr(x, y, 4), e = S.scr(x, y, top), w = Math.round(r * 1.414), h = Math.round(r * 0.707);
    for (const k of [-w, w]) S.seg2(s[0] + k, s[1], e[0] + k, e[1], glass[1]);
    S.seg2(s[0] - w + 2, s[1] + 2, e[0] - w + 2, e[1] + 2, WHITE);
    for (let a = 0; a < TAU; a += 0.06) S.px(e[0] + Math.cos(a) * w, e[1] + Math.sin(a) * h, Math.sin(a) > 0 ? glass[3] : glass[1]);
  }
  function build(t, S) {
    const p = 0.5 - 0.5 * Math.cos(t * TAU / 48);
    const zl = 25 - p * 12, zr = 15 + p * 5;
    const L = [-10, 10], R = [7, -7];
    S.box(-18, 15, -15, 18, -4, 0, base);
    S.edge(() => S.rod([L[0], L[1], 3], [R[0], R[1], 3], 3.6, pipe, x => ((x + t * 0.5 + 100) % 7 < 1.6 ? liq : pipe)));
    // 細い筒
    S.edge(() => S.cyl(L[0], L[1], 0, zl, 4.6, 4.6, liq, (x, y, z) => (z < 3 ? steel : z > zl - 0.2 ? steel : liq)));
    S.edge(() => S.cyl(L[0], L[1], zl, zl + 3, 5, 5, steel));
    S.rod([L[0], L[1], zl + 3], [L[0], L[1], zl + 15], 1.5, steel);
    S.edge(() => S.cyl(L[0], L[1], zl + 15, zl + 18, 6, 6, handle));
    // 太い筒と鉄塊
    S.edge(() => S.cyl(R[0], R[1], 0, zr, 10.5, 10.5, liq, (x, y, z) => (z < 3 ? steel : liq)));
    S.edge(() => S.cyl(R[0], R[1], zr, zr + 4, 11, 11, steel));
    S.edge(() => {
      S.box(R[0] - 7, R[0] + 7, R[1] - 7, R[1] + 7, zr + 4, zr + 15, iron);
      S.box(R[0] - 3, R[0] + 3, R[1] - 3, R[1] + 3, zr + 15, zr + 17, iron);
    });
    S.path([[R[0] - 4, R[1] + 4, zr + 17], [R[0] - 3, R[1] + 3, zr + 21], [R[0] + 3, R[1] - 3, zr + 21], [R[0] + 4, R[1] - 4, zr + 17]], iron[3], 4);
    S.stamp([R[0], R[1] + 7.5, zr + 9], [".w.", "w.w", ".w."], { w: iron[4] }, 4);
    glassTube(S, L[0], L[1], 5, 30);
    glassTube(S, R[0], R[1], 11, 23);
    // 力の矢印
    const down = Math.sin(t * TAU / 48) > 0;
    const a = S.scr(L[0], L[1], zl + 26), bob = (t >> 2) % 2;
    if (down) for (let i = 0; i < 4; i++) { S.seg2(a[0] - 3 + i, a[1] + bob + i, a[0] + 3 - i, a[1] + bob + i, handle[2]); }
    S.tw(t, 22, [R[0] + 6, R[1] + 6, zr + 18]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return pascal_hydraulic_press_iso;
},
function(){
const ui_game_stealth_bush_iso = (() => {
  // 草むら隠れアイコン　12fps・48コマ（アイソメトリック立体）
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

  OY = 52;
  const plate = ramp("#2f5d66"), rim = ramp("#8fd6b0", 0.45), leafD = ramp("#1f5a3a"), leafM = ramp("#2f8548"), leafL = ramp("#62b650"), hole = ramp("#17222b", 0.3);
  function leaf(S, o, ang, len, wid, c) {
    const U = [Math.sin(ang) * 0.707, -Math.sin(ang) * 0.707, Math.cos(ang)];
    const V = [Math.cos(ang) * 0.707, -Math.cos(ang) * 0.707, -Math.sin(ang)];
    S.edge(() => S.plate(o, U, V, [[0, 0], [len * 0.25, -wid * 0.8], [len * 0.55, -wid], [len * 0.82, -wid * 0.6], [len, 0], [len * 0.82, wid * 0.6], [len * 0.55, wid], [len * 0.25, wid * 0.8]], 2, c,
      (x, y, z) => {
        const a = (x - o[0]) * U[0] + (y - o[1]) * U[1] + (z - o[2]) * U[2];
        const b = (x - o[0]) * V[0] + (y - o[1]) * V[1] + (z - o[2]) * V[2];
        if (Math.abs(b) < 0.7 && a < len * 0.85) return leafL;
        return b > 0 ? c : (c === leafL ? leafM : leafD);
      }));
  }
  function build(t, S) {
    const w = t * TAU / 24;
    const octa = r => [[r, r * 0.45], [r * 0.45, r], [-r * 0.45, r], [-r, r * 0.45], [-r, -r * 0.45], [-r * 0.45, -r], [r * 0.45, -r], [r, -r * 0.45]];
    S.zp(0, 4, octa(19.5), plate);
    S.zp(4, 5.5, octa(16.5), rim, (x, y) => (Math.max(Math.abs(x), Math.abs(y), (Math.abs(x) + Math.abs(y)) * 0.69) > 14.5 ? rim : ramp("#24464f")));
    leaf(S, [-8, -4, 13], -0.82 + Math.sin(w) * 0.07, 25, 7.5, leafM);
    leaf(S, [-3, -9, 16], Math.sin(w + 2) * 0.06, 27, 8.5, leafL);
    leaf(S, [4, -10, 13], 0.82 + Math.sin(w + 4) * 0.07, 25, 7.5, leafM);
    [[-9, 6, 11, 7], [6, -9, 11, 7], [-6, -6, 16, 9], [10, -1, 9, 6], [-1, 10, 9, 6], [-12, -2, 9, 6]].forEach(([x, y, z, r], i) => {
      const d = Math.sin(w + i * 1.3) * 0.7;
      S.edge(() => S.ell(x + d, y - d, z, r, r, r * 0.85, i % 2 ? leafM : leafD));
    });
    // 奥の暗がりと瞳
    S.edge(() => S.ell(4, 4, 14, 9.5, 9.5, 8, hole));
    for (const [x, y, z] of [[13, 1, 8], [1, 13, 8], [11, 11, 7]]) S.edge(() => S.ell(x, y, z, 4.4, 4.4, 3.4, leafM));
    const s = S.scr(9.5, 9.5, 17);
    const blink = t >= 30 && t < 34;
    for (const k of [-4, 4]) {
      const rows = blink ? ["wwwww"] : [".www.", "wwwww", "wwkkw", "wwkkw", ".www."];
      rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== ".") S.px(s[0] + k + i - 2, s[1] + j - (blink ? 0 : 2), r[i] === "w" ? WHITE : hole[0]); });
    }
    // 舞う葉
    for (let i = 0; i < 2; i++) {
      const a = (t + i * 24) % 48, x = (i ? 58 : 18) + Math.round(Math.sin(a * 0.3) * 3), y = 16 + Math.round(a * 0.5);
      if (a < 36) { S.px(x, y, leafL[3]); S.px(x + 1, y, leafL[2]); S.px(x + 1, y - 1, leafL[3]); S.px(x + 2, y - 1, leafL[1]); }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ui_game_stealth_bush_iso;
},
function(){
const timber_log_truck_iso = (() => {
  // 丸太運搬トラック　12fps・48コマ（アイソメトリック立体）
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

  OY = 49; OX = 39;
  const grn = ramp("#38a842"), dgrn = ramp("#23703a"), iron = ramp("#656a80"), tyre = ramp("#34303f"), hub = ramp("#c3c8d8"), bark = ramp("#8a5228"), cut = ramp("#e5b06a", 0.4), glass = ramp("#8fd3f0", 0.4), lamp = ramp("#ffd45a"), ring = ramp("#b97c40"), groove = ramp("#63391f"), shine = ramp("#d8f4ff", 0.3);
  function wheel(S, x, y, t) {
    S.edge(() => S.rod([x - 2.5, y, 5.5], [x + 2.5, y, 5.5], 5.5, tyre));
    S.edge(() => S.rod([x + 2.5, y, 5.5], [x + 3.3, y, 5.5], 2.8, hub));
    const a = -t * TAU / 12;
    S.dot([x + 3.6, y + Math.cos(a) * 1.8, 5.5 + Math.sin(a) * 1.8], tyre[0], 2);
    S.dot([x + 3.6, y - Math.cos(a) * 1.8, 5.5 - Math.sin(a) * 1.8], tyre[0], 2);
  }
  function log(S, x, z, y0, y1) {
    S.edge(() => S.rod([x, y0, z], [x, y1, z], 3.9, bark, (a, b, c, nx, ny) => {
      if (ny > 0.9) {
        const r = Math.hypot(a - x, c - z);
        return r > 3 ? bark : r % 1.7 < 0.6 ? ring : cut;
      }
      return ((b + Math.atan2(c - z, a - x) * 9 + 100) % 7) < 1.2 ? groove : bark;
    }));
  }
  function build(t, S) {
    const b = t % 8 < 4 ? 0 : 1;
    for (const y of [-15, -6, 12]) wheel(S, -10, y, t);
    S.box(-7, 7, -21, 18, 7 + b, 10 + b, iron);
    S.box(-11, 11, -20, 5, 10 + b, 12 + b, iron);
    for (const y of [-18, -8, 1]) for (const x of [-11, 10]) S.edge(() => S.box(x, x + 1.6, y, y + 1.6, 12 + b, 29 + b, iron));
    log(S, -6, 16 + b, -20, 3); log(S, 1.5, 16 + b, -19, 4); log(S, 7, 16 + b, -20, 3);
    log(S, -2.5, 22.5 + b, -19, 3); log(S, 4.5, 22.5 + b, -20, 4);
    log(S, 1, 29 + b, -19, 3);
    for (const y of [-18, -8, 1]) S.line([-10, y, 29 + b], [11, y, 29 + b], hub[2], 3);
    // 運転台
    S.edge(() => S.xp(-10, 10, [[7, 9 + b], [21, 9 + b], [21, 18 + b], [18, 28 + b], [7, 28 + b]], grn));
    S.edge(() => S.box(9.6, 10.8, 9, 17, 18 + b, 26 + b, glass, (x, y, z) => ((y + z) % 9 < 1.6 ? shine : glass)));
    S.edge(() => S.plate([0, 20, 23 + b], [1, 0, 0], [0, -0.287, 0.958], [[-8, -4], [8, -4], [8, 3.6], [-8, 3.6]], 1.6, glass, (x, y, z) => ((x - z + 80) % 11 < 2 ? shine : glass)));
    S.box(-7, 7, 21, 22, 11 + b, 16 + b, hub, (x, y, z) => ((z | 0) % 2 ? iron : hub));
    for (const x of [-9, 8]) S.stamp([x + 0.5, 22, 14 + b], ["yy", "yy"], { y: lamp[3] }, 4);
    S.box(-11, 11, 20, 23, 6 + b, 9 + b, dgrn);
    S.stamp([10.8, 9, 16 + b], ["yy"], { y: lamp[2] }, 3);
    S.cyl(-4, 10, 28 + b, 30 + b, 2.4, 2.4, lamp);
    for (const y of [-15, -5, 14]) wheel(S, 11, y, t);
    // 排気の煙
    S.rod([-9, 5, 26 + b], [-9, 5, 36 + b], 1.6, hub);
    for (let i = 0; i < 2; i++) {
      const a = (t + i * 12) % 24, s = S.scr(-9, 5, 38 + a * 0.4), r = 1 + (a >> 3);
      if (a < 21) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (dx * dx + dy * dy <= r * r) S.px(s[0] + dx - (a >> 2), s[1] + dy, dx + dy < 0 ? WHITE : hub[2]);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return timber_log_truck_iso;
}
]);
