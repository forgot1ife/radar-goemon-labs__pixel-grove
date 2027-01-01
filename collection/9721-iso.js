window.pixelBatch("9721-iso",[
function(){
const drink_blue_hawaii_soda_iso = (() => {
  // 青いクリームソーダ　12fps・48コマ（2:1アイソメ立体）
  // sx = OX + (x - y), sy = OY + (x + y) * 0.5 - z。
  // 画面の各点から視線(1,1,1)上の立体を調べ、面の向きで上・左・右の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 40, OY = 68, K = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const area = size * size;
  const col = new Uint32Array(area), rim = new Uint32Array(area), buf = new Uint32Array(area);
  const dep = new Float32Array(area), gap = new Float32Array(area);
  const oid = new Uint16Array(area);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function split(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function hx(h) { const c = split(h); return pack(c[0], c[1], c[2]); }
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, deep = 0.5) {
    const b = split(h);
    const mix = (t, k) => pack(...b.map((v, i) => Math.round(v + (t[i] - v) * k)));
    const D = [54, 20, 70], W = [255, 250, 236];
    return [mix(D, deep), mix(D, deep * 0.5), mix(D, 0), mix(W, 0.3), mix(W, 0.62)];
  }
  const INK = hx("#251728"), WHITE = hx("#ffffff");

  // ---- 座標系（部品ごとの向き） ----
  let F, nid = 0, gid = 0, strong = false, bias = 0, marks = [];
  function frameOf(m, t) {
    const L0 = -0.2, L1 = 0.5, L2 = 0.84;
    return {
      m, t,
      dx: m[0] + m[3] + m[6], dy: m[1] + m[4] + m[7], dz: m[2] + m[5] + m[8],
      ox: -(m[0] * t[0] + m[3] * t[1] + m[6] * t[2]), oy: -(m[1] * t[0] + m[4] * t[1] + m[7] * t[2]), oz: -(m[2] * t[0] + m[5] * t[1] + m[8] * t[2]),
      ax: (m[0] - m[3]) * 0.5, ay: (m[1] - m[4]) * 0.5, az: (m[2] - m[5]) * 0.5,
      bx: m[0] + m[3], by: m[1] + m[4], bz: m[2] + m[5],
      lx: m[0] * L0 + m[3] * L1 + m[6] * L2, ly: m[1] * L0 + m[4] * L1 + m[7] * L2, lz: m[2] * L0 + m[5] * L1 + m[8] * L2
    };
  }
  function world(p) {
    const m = F.m, t = F.t;
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  function screen(p) {
    const w = world(p);
    return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  // p を原点にして [向き, 仰角, ひねり] を与えた座標系で描く
  function at(p, rot, fn) {
    const old = F, a = rot[0] || 0, b = rot[1] || 0, c = rot[2] || 0;
    const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c);
    const R = mul(mul([ca, -sa, 0, sa, ca, 0, 0, 0, 1], [cb, 0, -sb, 0, 1, 0, sb, 0, cb]), [1, 0, 0, 0, cc, -sc, 0, sc, cc]);
    F = frameOf(mul(old.m, R), world(p));
    fn();
    F = old;
  }
  function toward(n) { return [Math.atan2(n[1], n[0]), Math.asin(n[2] / Math.hypot(n[0], n[1], n[2])) - Math.PI / 2]; }
  function group(fn) { const g = gid; if (!g) gid = ++nid; fn(); gid = g; }
  function crisp(fn) { const s = strong; strong = true; fn(); strong = s; }

  // ---- 立体 ----
  function paint(i, dv, x, y, z, nx, ny, nz, mat, pat) {
    const r = (pat && pat(x, y, z, nx, ny, nz)) || mat;
    const v = nx * F.lx + ny * F.ly + nz * F.lz + bias;
    col[i] = r[v > 0.9 ? 4 : v > 0.64 ? 3 : v > 0.14 ? 2 : v > -0.42 ? 1 : 0];
    rim[i] = r[0]; dep[i] = dv; oid[i] = gid || nid; gap[i] = strong ? 0.7 : 6;
  }
  // 楕円体。clip は [a,b,c,d] の配列で a*x+b*y+c*z<=d の側だけ残す
  function ell(c, r, mat, pat, clip) {
    if (!gid) nid++;
    const cx = c[0], cy = c[1], cz = c[2], rx = r[0], ry = r[1], rz = r[2], m = F.m, f = F;
    const s0 = screen(c);
    let hw = 0, hh = 0;
    for (let k = 0; k < 3; k++) {
      const u = (m[k] - m[3 + k]) * r[k], v = ((m[k] + m[3 + k]) * 0.5 - m[6 + k]) * r[k];
      hw += u * u; hh += v * v;
    }
    hw = Math.sqrt(hw) * K + 1; hh = Math.sqrt(hh) * K + 1;
    const ex = f.dx / rx, ey = f.dy / ry, ez = f.dz / rz, A = ex * ex + ey * ey + ez * ez;
    const x0 = Math.max(1, Math.floor(s0[0] - hw)), x1 = Math.min(size - 2, Math.ceil(s0[0] + hw));
    const y0 = Math.max(1, Math.floor(s0[1] - hh)), y1 = Math.min(size - 2, Math.ceil(s0[1] + hh));
    for (let j = y0; j <= y1; j++) {
      const sy = (j + 0.5 - OY) / K;
      for (let i = x0; i <= x1; i++) {
        const sx = (i + 0.5 - OX) / K;
        const ox = f.ox + f.ax * sx + f.bx * sy, oy = f.oy + f.ay * sx + f.by * sy, oz = f.oz + f.az * sx + f.bz * sy;
        const qx = (ox - cx) / rx, qy = (oy - cy) / ry, qz = (oz - cz) / rz;
        const B = qx * ex + qy * ey + qz * ez, D = B * B - A * (qx * qx + qy * qy + qz * qz - 1);
        if (D < 0) continue;
        const sq = Math.sqrt(D);
        let s = (sq - B) / A, face = null;
        if (clip) {
          let lo = (-sq - B) / A;
          for (const p of clip) {
            const den = p[0] * f.dx + p[1] * f.dy + p[2] * f.dz, num = p[3] - p[0] * ox - p[1] * oy - p[2] * oz;
            if (den > 1e-9) { if (num / den < s) { s = num / den; face = p; } }
            else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
            else if (num < 0) lo = 1e9;
          }
          if (s < lo) continue;
        }
        const k = j * size + i, dv = 2 * sy + 3 * s;
        if (col[k] && dv <= dep[k]) continue;
        const x = ox + s * f.dx, y = oy + s * f.dy, z = oz + s * f.dz;
        const nx = face ? face[0] : (x - cx) / (rx * rx), ny = face ? face[1] : (y - cy) / (ry * ry), nz = face ? face[2] : (z - cz) / (rz * rz);
        const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        paint(k, dv, x, y, z, nx / l, ny / l, nz / l, mat, pat);
      }
    }
  }
  function ball(p, r, mat, pat) { ell(p, [r, r, r], mat, pat); }
  function scan(corners, fn) {
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (const q of corners) {
      const s = screen(q);
      a = Math.min(a, s[0]); b = Math.max(b, s[0]); c = Math.min(c, s[1]); d = Math.max(d, s[1]);
    }
    for (let j = Math.max(1, Math.floor(c)); j <= Math.min(size - 2, Math.ceil(d)); j++) {
      const sy = (j + 0.5 - OY) / K;
      for (let i = Math.max(1, Math.floor(a)); i <= Math.min(size - 2, Math.ceil(b)); i++) {
        const sx = (i + 0.5 - OX) / K;
        fn(j * size + i, sy, F.ox + F.ax * sx + F.bx * sy, F.oy + F.ay * sx + F.by * sy, F.oz + F.az * sx + F.bz * sy);
      }
    }
  }
  // 軸がz方向の円すい台（r0は下、r1は上の半径）
  function cone(cx, cy, z0, z1, r0, r1, mat, pat) {
    if (!gid) nid++;
    const kk = (r1 - r0) / (z1 - z0), R = Math.max(r0, r1), q = [];
    for (const u of [-R, R]) for (const v of [-R, R]) q.push([cx + u, cy + v, z0], [cx + u, cy + v, z1]);
    const dx = F.dx, dy = F.dy, dz = F.dz, A = dx * dx + dy * dy - kk * kk * dz * dz;
    if (A < 1e-6) return;
    scan(q, (k, sy, ox, oy, oz) => {
      const ux = ox - cx, uy = oy - cy, w = r0 + kk * (oz - z0);
      const B = ux * dx + uy * dy - kk * dz * w, D = B * B - A * (ux * ux + uy * uy - w * w);
      if (D < 0) return;
      const sq = Math.sqrt(D);
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-6) { za = (z0 - oz) / dz; zb = (z1 - oz) / dz; if (za > zb) { const t = za; za = zb; zb = t; } }
      else if (oz < z0 || oz > z1) return;
      const sb = (sq - B) / A, lo = Math.max((-sq - B) / A, za), s = Math.min(sb, zb);
      if (s < lo) return;
      const dv = 2 * sy + 3 * s;
      if (col[k] && dv <= dep[k]) return;
      const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz;
      if (zb < sb) { paint(k, dv, x, y, z, 0, 0, dz > 0 ? 1 : -1, mat, pat); return; }
      const rr = r0 + kk * (z - z0), nx = x - cx, ny = y - cy, nz = -kk * rr;
      const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      bias = 0.14;
      paint(k, dv, x, y, z, nx / l, ny / l, nz / l, mat, pat);
      bias = 0;
    });
  }
  function convex(planes, corners, mat, pat) {
    if (!gid) nid++;
    scan(corners, (k, sy, ox, oy, oz) => {
      let lo = -1e9, hi = 1e9, face = null;
      for (const p of planes) {
        const den = p[0] * F.dx + p[1] * F.dy + p[2] * F.dz, num = p[3] - p[0] * ox - p[1] * oy - p[2] * oz;
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; face = p; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return;
      }
      if (!face || hi < lo) return;
      const dv = 2 * sy + 3 * hi;
      if (col[k] && dv <= dep[k]) return;
      paint(k, dv, ox + hi * F.dx, oy + hi * F.dy, oz + hi * F.dz, face[0], face[1], face[2], mat, pat);
    });
  }
  function box(c, h, mat, pat) {
    const planes = [], q = [];
    for (let a = 0; a < 3; a++) for (const s of [-1, 1]) {
      const p = [0, 0, 0, s * c[a] + h[a]];
      p[a] = s; planes.push(p);
    }
    for (const u of [-1, 1]) for (const v of [-1, 1]) for (const w of [-1, 1]) q.push([c[0] + u * h[0], c[1] + v * h[1], c[2] + w * h[2]]);
    convex(planes, q, mat, pat);
  }
  // 凸多角形の板。axis は厚み方向（0=x,1=y,2=z）、pts は残り2軸の座標
  function slab(axis, t0, t1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, planes = [], q = [];
    const mu = pts.reduce((s, p) => s + p[0], 0) / pts.length, mv = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    pts.forEach((p, i) => {
      const n = pts[(i + 1) % pts.length];
      let a = n[1] - p[1], b = p[0] - n[0];
      const l = Math.hypot(a, b) || 1;
      a /= l; b /= l;
      if (a * (mu - p[0]) + b * (mv - p[1]) > 0) { a = -a; b = -b; }
      const pl = [0, 0, 0, a * p[0] + b * p[1]];
      pl[u] = a; pl[v] = b; planes.push(pl);
      for (const t of [t0, t1]) { const c = [0, 0, 0]; c[axis] = t; c[u] = p[0]; c[v] = p[1]; q.push(c); }
    });
    const top = [0, 0, 0, t1], bot = [0, 0, 0, -t0];
    top[axis] = 1; bot[axis] = -1;
    planes.push(top, bot);
    convex(planes, q, mat, pat);
  }
  // 点列に沿って球を並べる（手足・しっぽ・ひも）
  function chain(pts, r0, r1, mat, pat) {
    const seg = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); total += l; }
    const n = Math.max(1, Math.ceil(total / Math.max(0.8, Math.min(r0, r1) * 0.7)));
    group(() => {
      for (let j = 0; j <= n; j++) {
        let d = total * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r, mat, pat);
      }
    });
  }
  // 楕円体の表面上の点（目や鼻を置く）
  function surf(c, r, u) {
    const l = Math.hypot(u[0], u[1], u[2]);
    return [c[0] + r[0] * u[0] / l, c[1] + r[1] * u[1] / l, c[2] + r[2] * u[2] / l];
  }

  // ---- 表面の小さなドット絵・線・きらめき ----
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) {
    const s = screen(p);
    marks.push(() => {
      const w = rows[0].length, X = Math.round(s[0] - w / 2) + dx, Y = Math.round(s[1] - rows.length / 2) + dy;
      rows.forEach((row, j) => {
        for (let i = 0; i < w; i++) {
          const k = (Y + j) * size + X + i;
          if (row[i] !== "." && col[k] && dep[k] <= s[2] + tol) put(X + i, Y + j, pal[row[i]]);
        }
      });
    });
  }
  function line(p, q, c, tol = 3) {
    const a = screen(p), b = screen(q);
    marks.push(() => {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) {
        const x = Math.floor(a[0] + (b[0] - a[0]) * i / n), y = Math.floor(a[1] + (b[1] - a[1]) * i / n), k = y * size + x;
        if (!col[k] || dep[k] <= a[2] + (b[2] - a[2]) * i / n + tol) put(x, y, c);
      }
    });
  }
  // 画面座標のきらめき（r=1〜3の十字）
  function spark(x, y, r, c) {
    if (r < 1) return;
    marks.push(() => {
      for (let k = 1; k <= r + 1; k++) for (const d of [[k, 0], [-k, 0], [0, k], [0, -k]]) if (k > r && !buf[(y + d[1]) * size + x + d[0]]) put(x + d[0], y + d[1], INK);
      put(x, y, WHITE);
      for (let k = 1; k <= r; k++) for (const d of [[k, 0], [-k, 0], [0, k], [0, -k]]) put(x + d[0], y + d[1], k === r ? c : WHITE);
    });
  }
  function twinkle(t, start, x, y, c) {
    const u = (t - start + N) % N;
    if (u < 9) spark(x, y, [1, 1, 2, 3, 3, 2, 2, 1, 1][u], c);
  }

  // 青いクリームソーダ：脚付きグラス＋アイス＋さくらんぼ＋ストライプのストロー
  const glass = ramp("#bfe6f6", 0.3), shine = ramp("#f4fdff", 0.08), blueA = ramp("#2fc4f2", 0.42), blueB = ramp("#1595e6", 0.42), blueC = ramp("#1264c4", 0.42);
  const ice = ramp("#8fe4ff", 0.25), cream = ramp("#fff6ea", 0.3), red = ramp("#e8283c", 0.5), sred = ramp("#e8404a"), white = ramp("#fbfbff", 0.3), stem = hx("#3f7a2c"), bub = hx("#d9f8ff");
  const rAt = z => z < 14 ? 4 + (z - 11) * 2 : z < 20 ? 10 + (z - 14) * 0.6 : 13.6 + (z - 20) * 0.1;
  function side(x, y, z, nx, ny) {
    const a = Math.atan2(ny, nx);
    if (a > 1.78 && a < 2.08 && z > 15) return shine;
    if (z > 34) return glass;
    if (z > 32) return ice;
    for (const c of [[0.35, 27, 3.6], [1.45, 23, 3.2], [1.05, 31, 3], [-0.1, 20, 2.6]]) {
      const u = Math.abs(a - c[0]) * 14, v = Math.abs(z - c[1]);
      if (u + v < c[2] + 0.6 && Math.max(u, v) < c[2]) return ice;
    }
    return z > 25 ? blueA : z > 18 ? blueB : blueC;
  }
  function top(x, y, z, nx, ny, nz) {
    if (nz < 0.9) return side(x, y, z, nx, ny);
    const r = Math.hypot(x, y);
    if (r > 13.6) return shine;
    return Math.hypot(x - 3, y - 3) < 13.6 ? blueA : glass;
  }
  function build(t, a) {
    cone(0, 0, 0, 2.5, 10.2, 8.4, glass, (x, y, z, nx, ny, nz) => nz > 0.9 && Math.hypot(x, y) < 7 ? shine : null);
    cone(0, 0, 2.5, 11.5, 2.6, 3.4, glass, (x, y, z, nx, ny) => nx < ny - 0.3 ? shine : null);
    group(() => {
      cone(0, 0, 11, 14, 4, 10, blueC, side);
      cone(0, 0, 14, 20, 10, 13.6, blueB, side);
      cone(0, 0, 20, 36, 13.6, 15.2, blueA, top);
    });
    const bob = Math.sin(a * 2) * 0.7;
    crisp(() => {
      group(() => {
        ell([-1.5, -0.5, 40 + bob], [10.5, 10.5, 9], cream);
        for (let i = 0; i < 9; i++) {
          const q = i * TAU / 9 + 0.3;
          ball([-1.5 + Math.cos(q) * 8.6, -0.5 + Math.sin(q) * 8.6, 35.5 + bob + (i % 2)], 3.2, cream);
        }
      });
      chain([[0, -7, 34], [5, -15, 55]], 2, 2, white, (x, y, z) => ((z + 40) % 6) < 3 ? sred : null);
      ball([3.5, 3.5, 49.5 + bob], 4.6, red);
      chain([[9.5, -2.5, 34.5], [10, -2, 36]], 1.2, 1.2, glass);
    });
    line([3.5, 3.5, 54 + bob], [1.5, 5.5, 58 + bob], stem);
    line([1.5, 5.5, 58 + bob], [-0.5, 6.5, 59 + bob], stem);
    stamp([6.5, 5.5, 51 + bob], ["WW", "W."], { W: WHITE }, 5);
    // 立ち上る炭酸の泡
    for (let i = 0; i < 9; i++) {
      const u = ((t + i * 16) % 48) / 48, z = 13 + u * 18;
      const q = [1.25, 0.15, 0.75, 1.7, -0.25, 0.95, 0.45, 1.5, 0.05][i] + Math.sin(a * 3 + i) * 0.05;
      const r = rAt(z), big = i % 3 === 0 && u > 0.3;
      stamp([r * Math.cos(q), r * Math.sin(q), z], big ? [".W.", "W.W", ".W."] : ["W"], { W: bub }, 2);
    }
    twinkle(t, 4, 17, 30, ice[2]);
    twinkle(t, 28, 62, 52, ice[2]);
  }

  function render(t) {
    col.fill(0); buf.fill(0);
    nid = 0; gid = 0; strong = false; marks = [];
    F = frameOf([1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0, 0]);
    build(t, t / N * TAU);
    // 手前の部品との境目に影線、外周に濃い輪郭
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (!col[j]) continue;
          if (!col[i]) { c = INK; break; }
          if (oid[j] !== oid[i] && dep[j] > dep[i] + gap[j]) { c = rim[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (const m of marks) m();
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return drink_blue_hawaii_soda_iso;
},
function(){
const drink_milk_bottle_white_iso = (() => {
  // 瓶入り牛乳　12fps・48コマ（2:1アイソメ立体）
  // sx = OX + (x - y), sy = OY + (x + y) * 0.5 - z。
  // 画面の各点から視線(1,1,1)上の立体を調べ、面の向きで上・左・右の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 40, OY = 65, K = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const area = size * size;
  const col = new Uint32Array(area), rim = new Uint32Array(area), buf = new Uint32Array(area);
  const dep = new Float32Array(area), gap = new Float32Array(area);
  const oid = new Uint16Array(area);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function split(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function hx(h) { const c = split(h); return pack(c[0], c[1], c[2]); }
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, deep = 0.5) {
    const b = split(h);
    const mix = (t, k) => pack(...b.map((v, i) => Math.round(v + (t[i] - v) * k)));
    const D = [54, 20, 70], W = [255, 250, 236];
    return [mix(D, deep), mix(D, deep * 0.5), mix(D, 0), mix(W, 0.3), mix(W, 0.62)];
  }
  const INK = hx("#251728"), WHITE = hx("#ffffff");

  // ---- 座標系（部品ごとの向き） ----
  let F, nid = 0, gid = 0, strong = false, bias = 0, marks = [];
  function frameOf(m, t) {
    const L0 = -0.2, L1 = 0.5, L2 = 0.84;
    return {
      m, t,
      dx: m[0] + m[3] + m[6], dy: m[1] + m[4] + m[7], dz: m[2] + m[5] + m[8],
      ox: -(m[0] * t[0] + m[3] * t[1] + m[6] * t[2]), oy: -(m[1] * t[0] + m[4] * t[1] + m[7] * t[2]), oz: -(m[2] * t[0] + m[5] * t[1] + m[8] * t[2]),
      ax: (m[0] - m[3]) * 0.5, ay: (m[1] - m[4]) * 0.5, az: (m[2] - m[5]) * 0.5,
      bx: m[0] + m[3], by: m[1] + m[4], bz: m[2] + m[5],
      lx: m[0] * L0 + m[3] * L1 + m[6] * L2, ly: m[1] * L0 + m[4] * L1 + m[7] * L2, lz: m[2] * L0 + m[5] * L1 + m[8] * L2
    };
  }
  function world(p) {
    const m = F.m, t = F.t;
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  function screen(p) {
    const w = world(p);
    return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  // p を原点にして [向き, 仰角, ひねり] を与えた座標系で描く
  function at(p, rot, fn) {
    const old = F, a = rot[0] || 0, b = rot[1] || 0, c = rot[2] || 0;
    const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c);
    const R = mul(mul([ca, -sa, 0, sa, ca, 0, 0, 0, 1], [cb, 0, -sb, 0, 1, 0, sb, 0, cb]), [1, 0, 0, 0, cc, -sc, 0, sc, cc]);
    F = frameOf(mul(old.m, R), world(p));
    fn();
    F = old;
  }
  function toward(n) { return [Math.atan2(n[1], n[0]), Math.asin(n[2] / Math.hypot(n[0], n[1], n[2])) - Math.PI / 2]; }
  function group(fn) { const g = gid; if (!g) gid = ++nid; fn(); gid = g; }
  function crisp(fn) { const s = strong; strong = true; fn(); strong = s; }

  // ---- 立体 ----
  function paint(i, dv, x, y, z, nx, ny, nz, mat, pat) {
    const r = (pat && pat(x, y, z, nx, ny, nz)) || mat;
    const v = nx * F.lx + ny * F.ly + nz * F.lz + bias;
    col[i] = r[v > 0.9 ? 4 : v > 0.64 ? 3 : v > 0.14 ? 2 : v > -0.42 ? 1 : 0];
    rim[i] = r[0]; dep[i] = dv; oid[i] = gid || nid; gap[i] = strong ? 0.7 : 6;
  }
  // 楕円体。clip は [a,b,c,d] の配列で a*x+b*y+c*z<=d の側だけ残す
  function ell(c, r, mat, pat, clip) {
    if (!gid) nid++;
    const cx = c[0], cy = c[1], cz = c[2], rx = r[0], ry = r[1], rz = r[2], m = F.m, f = F;
    const s0 = screen(c);
    let hw = 0, hh = 0;
    for (let k = 0; k < 3; k++) {
      const u = (m[k] - m[3 + k]) * r[k], v = ((m[k] + m[3 + k]) * 0.5 - m[6 + k]) * r[k];
      hw += u * u; hh += v * v;
    }
    hw = Math.sqrt(hw) * K + 1; hh = Math.sqrt(hh) * K + 1;
    const ex = f.dx / rx, ey = f.dy / ry, ez = f.dz / rz, A = ex * ex + ey * ey + ez * ez;
    const x0 = Math.max(1, Math.floor(s0[0] - hw)), x1 = Math.min(size - 2, Math.ceil(s0[0] + hw));
    const y0 = Math.max(1, Math.floor(s0[1] - hh)), y1 = Math.min(size - 2, Math.ceil(s0[1] + hh));
    for (let j = y0; j <= y1; j++) {
      const sy = (j + 0.5 - OY) / K;
      for (let i = x0; i <= x1; i++) {
        const sx = (i + 0.5 - OX) / K;
        const ox = f.ox + f.ax * sx + f.bx * sy, oy = f.oy + f.ay * sx + f.by * sy, oz = f.oz + f.az * sx + f.bz * sy;
        const qx = (ox - cx) / rx, qy = (oy - cy) / ry, qz = (oz - cz) / rz;
        const B = qx * ex + qy * ey + qz * ez, D = B * B - A * (qx * qx + qy * qy + qz * qz - 1);
        if (D < 0) continue;
        const sq = Math.sqrt(D);
        let s = (sq - B) / A, face = null;
        if (clip) {
          let lo = (-sq - B) / A;
          for (const p of clip) {
            const den = p[0] * f.dx + p[1] * f.dy + p[2] * f.dz, num = p[3] - p[0] * ox - p[1] * oy - p[2] * oz;
            if (den > 1e-9) { if (num / den < s) { s = num / den; face = p; } }
            else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
            else if (num < 0) lo = 1e9;
          }
          if (s < lo) continue;
        }
        const k = j * size + i, dv = 2 * sy + 3 * s;
        if (col[k] && dv <= dep[k]) continue;
        const x = ox + s * f.dx, y = oy + s * f.dy, z = oz + s * f.dz;
        const nx = face ? face[0] : (x - cx) / (rx * rx), ny = face ? face[1] : (y - cy) / (ry * ry), nz = face ? face[2] : (z - cz) / (rz * rz);
        const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        paint(k, dv, x, y, z, nx / l, ny / l, nz / l, mat, pat);
      }
    }
  }
  function ball(p, r, mat, pat) { ell(p, [r, r, r], mat, pat); }
  function scan(corners, fn) {
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (const q of corners) {
      const s = screen(q);
      a = Math.min(a, s[0]); b = Math.max(b, s[0]); c = Math.min(c, s[1]); d = Math.max(d, s[1]);
    }
    for (let j = Math.max(1, Math.floor(c)); j <= Math.min(size - 2, Math.ceil(d)); j++) {
      const sy = (j + 0.5 - OY) / K;
      for (let i = Math.max(1, Math.floor(a)); i <= Math.min(size - 2, Math.ceil(b)); i++) {
        const sx = (i + 0.5 - OX) / K;
        fn(j * size + i, sy, F.ox + F.ax * sx + F.bx * sy, F.oy + F.ay * sx + F.by * sy, F.oz + F.az * sx + F.bz * sy);
      }
    }
  }
  // 軸がz方向の円すい台（r0は下、r1は上の半径）
  function cone(cx, cy, z0, z1, r0, r1, mat, pat) {
    if (!gid) nid++;
    const kk = (r1 - r0) / (z1 - z0), R = Math.max(r0, r1), q = [];
    for (const u of [-R, R]) for (const v of [-R, R]) q.push([cx + u, cy + v, z0], [cx + u, cy + v, z1]);
    const dx = F.dx, dy = F.dy, dz = F.dz, A = dx * dx + dy * dy - kk * kk * dz * dz;
    if (A < 1e-6) return;
    scan(q, (k, sy, ox, oy, oz) => {
      const ux = ox - cx, uy = oy - cy, w = r0 + kk * (oz - z0);
      const B = ux * dx + uy * dy - kk * dz * w, D = B * B - A * (ux * ux + uy * uy - w * w);
      if (D < 0) return;
      const sq = Math.sqrt(D);
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-6) { za = (z0 - oz) / dz; zb = (z1 - oz) / dz; if (za > zb) { const t = za; za = zb; zb = t; } }
      else if (oz < z0 || oz > z1) return;
      const sb = (sq - B) / A, lo = Math.max((-sq - B) / A, za), s = Math.min(sb, zb);
      if (s < lo) return;
      const dv = 2 * sy + 3 * s;
      if (col[k] && dv <= dep[k]) return;
      const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz;
      if (zb < sb) { paint(k, dv, x, y, z, 0, 0, dz > 0 ? 1 : -1, mat, pat); return; }
      const rr = r0 + kk * (z - z0), nx = x - cx, ny = y - cy, nz = -kk * rr;
      const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      bias = 0.14;
      paint(k, dv, x, y, z, nx / l, ny / l, nz / l, mat, pat);
      bias = 0;
    });
  }
  function convex(planes, corners, mat, pat) {
    if (!gid) nid++;
    scan(corners, (k, sy, ox, oy, oz) => {
      let lo = -1e9, hi = 1e9, face = null;
      for (const p of planes) {
        const den = p[0] * F.dx + p[1] * F.dy + p[2] * F.dz, num = p[3] - p[0] * ox - p[1] * oy - p[2] * oz;
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; face = p; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return;
      }
      if (!face || hi < lo) return;
      const dv = 2 * sy + 3 * hi;
      if (col[k] && dv <= dep[k]) return;
      paint(k, dv, ox + hi * F.dx, oy + hi * F.dy, oz + hi * F.dz, face[0], face[1], face[2], mat, pat);
    });
  }
  function box(c, h, mat, pat) {
    const planes = [], q = [];
    for (let a = 0; a < 3; a++) for (const s of [-1, 1]) {
      const p = [0, 0, 0, s * c[a] + h[a]];
      p[a] = s; planes.push(p);
    }
    for (const u of [-1, 1]) for (const v of [-1, 1]) for (const w of [-1, 1]) q.push([c[0] + u * h[0], c[1] + v * h[1], c[2] + w * h[2]]);
    convex(planes, q, mat, pat);
  }
  // 凸多角形の板。axis は厚み方向（0=x,1=y,2=z）、pts は残り2軸の座標
  function slab(axis, t0, t1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, planes = [], q = [];
    const mu = pts.reduce((s, p) => s + p[0], 0) / pts.length, mv = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    pts.forEach((p, i) => {
      const n = pts[(i + 1) % pts.length];
      let a = n[1] - p[1], b = p[0] - n[0];
      const l = Math.hypot(a, b) || 1;
      a /= l; b /= l;
      if (a * (mu - p[0]) + b * (mv - p[1]) > 0) { a = -a; b = -b; }
      const pl = [0, 0, 0, a * p[0] + b * p[1]];
      pl[u] = a; pl[v] = b; planes.push(pl);
      for (const t of [t0, t1]) { const c = [0, 0, 0]; c[axis] = t; c[u] = p[0]; c[v] = p[1]; q.push(c); }
    });
    const top = [0, 0, 0, t1], bot = [0, 0, 0, -t0];
    top[axis] = 1; bot[axis] = -1;
    planes.push(top, bot);
    convex(planes, q, mat, pat);
  }
  // 点列に沿って球を並べる（手足・しっぽ・ひも）
  function chain(pts, r0, r1, mat, pat) {
    const seg = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); total += l; }
    const n = Math.max(1, Math.ceil(total / Math.max(0.8, Math.min(r0, r1) * 0.7)));
    group(() => {
      for (let j = 0; j <= n; j++) {
        let d = total * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r, mat, pat);
      }
    });
  }
  // 楕円体の表面上の点（目や鼻を置く）
  function surf(c, r, u) {
    const l = Math.hypot(u[0], u[1], u[2]);
    return [c[0] + r[0] * u[0] / l, c[1] + r[1] * u[1] / l, c[2] + r[2] * u[2] / l];
  }

  // ---- 表面の小さなドット絵・線・きらめき ----
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) {
    const s = screen(p);
    marks.push(() => {
      const w = rows[0].length, X = Math.round(s[0] - w / 2) + dx, Y = Math.round(s[1] - rows.length / 2) + dy;
      rows.forEach((row, j) => {
        for (let i = 0; i < w; i++) {
          const k = (Y + j) * size + X + i;
          if (row[i] !== "." && col[k] && dep[k] <= s[2] + tol) put(X + i, Y + j, pal[row[i]]);
        }
      });
    });
  }
  function line(p, q, c, tol = 3) {
    const a = screen(p), b = screen(q);
    marks.push(() => {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) {
        const x = Math.floor(a[0] + (b[0] - a[0]) * i / n), y = Math.floor(a[1] + (b[1] - a[1]) * i / n), k = y * size + x;
        if (!col[k] || dep[k] <= a[2] + (b[2] - a[2]) * i / n + tol) put(x, y, c);
      }
    });
  }
  // 画面座標のきらめき（r=1〜3の十字）
  function spark(x, y, r, c) {
    if (r < 1) return;
    marks.push(() => {
      for (let k = 1; k <= r + 1; k++) for (const d of [[k, 0], [-k, 0], [0, k], [0, -k]]) if (k > r && !buf[(y + d[1]) * size + x + d[0]]) put(x + d[0], y + d[1], INK);
      put(x, y, WHITE);
      for (let k = 1; k <= r; k++) for (const d of [[k, 0], [-k, 0], [0, k], [0, -k]]) put(x + d[0], y + d[1], k === r ? c : WHITE);
    });
  }
  function twinkle(t, start, x, y, c) {
    const u = (t - start + N) % N;
    if (u < 9) spark(x, y, [1, 1, 2, 3, 3, 2, 2, 1, 1][u], c);
  }

  // 瓶入り牛乳：赤い紙キャップ・青い帯・水滴
  const milk = ramp("#f3f3fb", 0.34), glass = ramp("#cfe6f2", 0.3), shine = ramp("#ffffff", 0), band = ramp("#2f78d8", 0.45), bandL = ramp("#8fc4f5", 0.3);
  const cap = ramp("#e4343c", 0.5), capB = ramp("#c92432", 0.5), drop = hx("#8fbfe0"), dropW = WHITE, dropD = hx("#4f86b8");
  function body(sweep) {
    return (x, y, z, nx, ny, nz) => {
      if (nz > 0.9 && z < 40) return null;
      const a = Math.atan2(ny, nx);
      if (a > 1.82 && a < 2.06 && z > 4 && z < 41) return shine;
      if (Math.abs(a - sweep) < 0.09 && z > 6 && z < 34) return shine;
      if (z > 10 && z < 23) {
        const u = (a - Math.PI / 4) * 13, v = z - 15.6;
        if ((v <= 0 && u * u + v * v < 17) || (v > 0 && v < 6 && Math.abs(u) < 4.1 - v * 0.7)) return shine;
        if (z < 11.3 || z > 21.7) return bandL;
        return band;
      }
      if (z > 36.5) return glass;
      if (z > 35.2) return shine;
      return milk;
    };
  }
  function build(t, a) {
    const sweep = 3 - ((t % 48) / 48) * 6.4;
    const p = body(sweep);
    group(() => {
      cone(0, 0, 0, 2.5, 11.4, 13.2, milk, p);
      cone(0, 0, 2.5, 29, 13.2, 13.2, milk, p);
      cone(0, 0, 29, 37, 13.2, 8.2, milk, p);
      cone(0, 0, 37, 43, 8.2, 8.2, glass, p);
    });
    crisp(() => {
      cone(0, 0, 42.5, 45, 9.4, 9.4, glass, (x, y, z, nx, ny, nz) => nz < 0.9 && z > 43.6 ? shine : null);
      cone(0, 0, 45, 50, 10.4, 9.8, cap, (x, y, z, nx, ny, nz) => {
        if (nz > 0.9) return Math.hypot(x, y) < 6.5 ? capB : null;
        return z < 46.6 && (Math.floor(Math.atan2(y, x) * 5 + 20) % 2) ? capB : null;
      });
    });
    // 水滴（いくつかは伝い落ちる）
    const drops = [[1.5, 30, 1], [0.05, 27, 0], [1.25, 8, 0], [-0.3, 9, 1], [0.35, 33, 0], [1.65, 17, 0]];
    drops.forEach((d, i) => {
      const slide = d[2] ? ((t + i * 11) % 48) / 48 * 9 : 0;
      const z = d[1] - slide, r = 13.3, p3 = [r * Math.cos(d[0]), r * Math.sin(d[0]), z];
      if (d[2]) line([p3[0], p3[1], z + 2], [p3[0], p3[1], z + 2 + Math.min(4, slide)], drop, 2);
      stamp(p3, ["DW.", "DWD", ".DD"], { W: dropW, D: dropD }, 3);
    });
    twinkle(t, 2, 21, 27, hx("#8fd4ff"));
    twinkle(t, 18, 58, 18, hx("#8fd4ff"));
    twinkle(t, 33, 57, 55, hx("#ffe36a"));
  }

  function render(t) {
    col.fill(0); buf.fill(0);
    nid = 0; gid = 0; strong = false; marks = [];
    F = frameOf([1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0, 0]);
    build(t, t / N * TAU);
    // 手前の部品との境目に影線、外周に濃い輪郭
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (!col[j]) continue;
          if (!col[i]) { c = INK; break; }
          if (oid[j] !== oid[i] && dep[j] > dep[i] + gap[j]) { c = rim[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (const m of marks) m();
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return drink_milk_bottle_white_iso;
},
function(){
const drink_coffee_milk_bottle_iso = (() => {
  // 瓶入りコーヒー牛乳　12fps・48コマ（2:1アイソメ立体）
  // sx = OX + (x - y), sy = OY + (x + y) * 0.5 - z。
  // 画面の各点から視線(1,1,1)上の立体を調べ、面の向きで上・左・右の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 40, OY = 64, K = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const area = size * size;
  const col = new Uint32Array(area), rim = new Uint32Array(area), buf = new Uint32Array(area);
  const dep = new Float32Array(area), gap = new Float32Array(area);
  const oid = new Uint16Array(area);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function split(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function hx(h) { const c = split(h); return pack(c[0], c[1], c[2]); }
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, deep = 0.5) {
    const b = split(h);
    const mix = (t, k) => pack(...b.map((v, i) => Math.round(v + (t[i] - v) * k)));
    const D = [54, 20, 70], W = [255, 250, 236];
    return [mix(D, deep), mix(D, deep * 0.5), mix(D, 0), mix(W, 0.3), mix(W, 0.62)];
  }
  const INK = hx("#251728"), WHITE = hx("#ffffff");

  // ---- 座標系（部品ごとの向き） ----
  let F, nid = 0, gid = 0, strong = false, bias = 0, marks = [];
  function frameOf(m, t) {
    const L0 = -0.2, L1 = 0.5, L2 = 0.84;
    return {
      m, t,
      dx: m[0] + m[3] + m[6], dy: m[1] + m[4] + m[7], dz: m[2] + m[5] + m[8],
      ox: -(m[0] * t[0] + m[3] * t[1] + m[6] * t[2]), oy: -(m[1] * t[0] + m[4] * t[1] + m[7] * t[2]), oz: -(m[2] * t[0] + m[5] * t[1] + m[8] * t[2]),
      ax: (m[0] - m[3]) * 0.5, ay: (m[1] - m[4]) * 0.5, az: (m[2] - m[5]) * 0.5,
      bx: m[0] + m[3], by: m[1] + m[4], bz: m[2] + m[5],
      lx: m[0] * L0 + m[3] * L1 + m[6] * L2, ly: m[1] * L0 + m[4] * L1 + m[7] * L2, lz: m[2] * L0 + m[5] * L1 + m[8] * L2
    };
  }
  function world(p) {
    const m = F.m, t = F.t;
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  function screen(p) {
    const w = world(p);
    return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  // p を原点にして [向き, 仰角, ひねり] を与えた座標系で描く
  function at(p, rot, fn) {
    const old = F, a = rot[0] || 0, b = rot[1] || 0, c = rot[2] || 0;
    const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c);
    const R = mul(mul([ca, -sa, 0, sa, ca, 0, 0, 0, 1], [cb, 0, -sb, 0, 1, 0, sb, 0, cb]), [1, 0, 0, 0, cc, -sc, 0, sc, cc]);
    F = frameOf(mul(old.m, R), world(p));
    fn();
    F = old;
  }
  function toward(n) { return [Math.atan2(n[1], n[0]), Math.asin(n[2] / Math.hypot(n[0], n[1], n[2])) - Math.PI / 2]; }
  function group(fn) { const g = gid; if (!g) gid = ++nid; fn(); gid = g; }
  function crisp(fn) { const s = strong; strong = true; fn(); strong = s; }

  // ---- 立体 ----
  function paint(i, dv, x, y, z, nx, ny, nz, mat, pat) {
    const r = (pat && pat(x, y, z, nx, ny, nz)) || mat;
    const v = nx * F.lx + ny * F.ly + nz * F.lz + bias;
    col[i] = r[v > 0.9 ? 4 : v > 0.64 ? 3 : v > 0.14 ? 2 : v > -0.42 ? 1 : 0];
    rim[i] = r[0]; dep[i] = dv; oid[i] = gid || nid; gap[i] = strong ? 0.7 : 6;
  }
  // 楕円体。clip は [a,b,c,d] の配列で a*x+b*y+c*z<=d の側だけ残す
  function ell(c, r, mat, pat, clip) {
    if (!gid) nid++;
    const cx = c[0], cy = c[1], cz = c[2], rx = r[0], ry = r[1], rz = r[2], m = F.m, f = F;
    const s0 = screen(c);
    let hw = 0, hh = 0;
    for (let k = 0; k < 3; k++) {
      const u = (m[k] - m[3 + k]) * r[k], v = ((m[k] + m[3 + k]) * 0.5 - m[6 + k]) * r[k];
      hw += u * u; hh += v * v;
    }
    hw = Math.sqrt(hw) * K + 1; hh = Math.sqrt(hh) * K + 1;
    const ex = f.dx / rx, ey = f.dy / ry, ez = f.dz / rz, A = ex * ex + ey * ey + ez * ez;
    const x0 = Math.max(1, Math.floor(s0[0] - hw)), x1 = Math.min(size - 2, Math.ceil(s0[0] + hw));
    const y0 = Math.max(1, Math.floor(s0[1] - hh)), y1 = Math.min(size - 2, Math.ceil(s0[1] + hh));
    for (let j = y0; j <= y1; j++) {
      const sy = (j + 0.5 - OY) / K;
      for (let i = x0; i <= x1; i++) {
        const sx = (i + 0.5 - OX) / K;
        const ox = f.ox + f.ax * sx + f.bx * sy, oy = f.oy + f.ay * sx + f.by * sy, oz = f.oz + f.az * sx + f.bz * sy;
        const qx = (ox - cx) / rx, qy = (oy - cy) / ry, qz = (oz - cz) / rz;
        const B = qx * ex + qy * ey + qz * ez, D = B * B - A * (qx * qx + qy * qy + qz * qz - 1);
        if (D < 0) continue;
        const sq = Math.sqrt(D);
        let s = (sq - B) / A, face = null;
        if (clip) {
          let lo = (-sq - B) / A;
          for (const p of clip) {
            const den = p[0] * f.dx + p[1] * f.dy + p[2] * f.dz, num = p[3] - p[0] * ox - p[1] * oy - p[2] * oz;
            if (den > 1e-9) { if (num / den < s) { s = num / den; face = p; } }
            else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
            else if (num < 0) lo = 1e9;
          }
          if (s < lo) continue;
        }
        const k = j * size + i, dv = 2 * sy + 3 * s;
        if (col[k] && dv <= dep[k]) continue;
        const x = ox + s * f.dx, y = oy + s * f.dy, z = oz + s * f.dz;
        const nx = face ? face[0] : (x - cx) / (rx * rx), ny = face ? face[1] : (y - cy) / (ry * ry), nz = face ? face[2] : (z - cz) / (rz * rz);
        const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        paint(k, dv, x, y, z, nx / l, ny / l, nz / l, mat, pat);
      }
    }
  }
  function ball(p, r, mat, pat) { ell(p, [r, r, r], mat, pat); }
  function scan(corners, fn) {
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (const q of corners) {
      const s = screen(q);
      a = Math.min(a, s[0]); b = Math.max(b, s[0]); c = Math.min(c, s[1]); d = Math.max(d, s[1]);
    }
    for (let j = Math.max(1, Math.floor(c)); j <= Math.min(size - 2, Math.ceil(d)); j++) {
      const sy = (j + 0.5 - OY) / K;
      for (let i = Math.max(1, Math.floor(a)); i <= Math.min(size - 2, Math.ceil(b)); i++) {
        const sx = (i + 0.5 - OX) / K;
        fn(j * size + i, sy, F.ox + F.ax * sx + F.bx * sy, F.oy + F.ay * sx + F.by * sy, F.oz + F.az * sx + F.bz * sy);
      }
    }
  }
  // 軸がz方向の円すい台（r0は下、r1は上の半径）
  function cone(cx, cy, z0, z1, r0, r1, mat, pat) {
    if (!gid) nid++;
    const kk = (r1 - r0) / (z1 - z0), R = Math.max(r0, r1), q = [];
    for (const u of [-R, R]) for (const v of [-R, R]) q.push([cx + u, cy + v, z0], [cx + u, cy + v, z1]);
    const dx = F.dx, dy = F.dy, dz = F.dz, A = dx * dx + dy * dy - kk * kk * dz * dz;
    if (A < 1e-6) return;
    scan(q, (k, sy, ox, oy, oz) => {
      const ux = ox - cx, uy = oy - cy, w = r0 + kk * (oz - z0);
      const B = ux * dx + uy * dy - kk * dz * w, D = B * B - A * (ux * ux + uy * uy - w * w);
      if (D < 0) return;
      const sq = Math.sqrt(D);
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-6) { za = (z0 - oz) / dz; zb = (z1 - oz) / dz; if (za > zb) { const t = za; za = zb; zb = t; } }
      else if (oz < z0 || oz > z1) return;
      const sb = (sq - B) / A, lo = Math.max((-sq - B) / A, za), s = Math.min(sb, zb);
      if (s < lo) return;
      const dv = 2 * sy + 3 * s;
      if (col[k] && dv <= dep[k]) return;
      const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz;
      if (zb < sb) { paint(k, dv, x, y, z, 0, 0, dz > 0 ? 1 : -1, mat, pat); return; }
      const rr = r0 + kk * (z - z0), nx = x - cx, ny = y - cy, nz = -kk * rr;
      const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      bias = 0.14;
      paint(k, dv, x, y, z, nx / l, ny / l, nz / l, mat, pat);
      bias = 0;
    });
  }
  function convex(planes, corners, mat, pat) {
    if (!gid) nid++;
    scan(corners, (k, sy, ox, oy, oz) => {
      let lo = -1e9, hi = 1e9, face = null;
      for (const p of planes) {
        const den = p[0] * F.dx + p[1] * F.dy + p[2] * F.dz, num = p[3] - p[0] * ox - p[1] * oy - p[2] * oz;
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; face = p; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return;
      }
      if (!face || hi < lo) return;
      const dv = 2 * sy + 3 * hi;
      if (col[k] && dv <= dep[k]) return;
      paint(k, dv, ox + hi * F.dx, oy + hi * F.dy, oz + hi * F.dz, face[0], face[1], face[2], mat, pat);
    });
  }
  function box(c, h, mat, pat) {
    const planes = [], q = [];
    for (let a = 0; a < 3; a++) for (const s of [-1, 1]) {
      const p = [0, 0, 0, s * c[a] + h[a]];
      p[a] = s; planes.push(p);
    }
    for (const u of [-1, 1]) for (const v of [-1, 1]) for (const w of [-1, 1]) q.push([c[0] + u * h[0], c[1] + v * h[1], c[2] + w * h[2]]);
    convex(planes, q, mat, pat);
  }
  // 凸多角形の板。axis は厚み方向（0=x,1=y,2=z）、pts は残り2軸の座標
  function slab(axis, t0, t1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, planes = [], q = [];
    const mu = pts.reduce((s, p) => s + p[0], 0) / pts.length, mv = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    pts.forEach((p, i) => {
      const n = pts[(i + 1) % pts.length];
      let a = n[1] - p[1], b = p[0] - n[0];
      const l = Math.hypot(a, b) || 1;
      a /= l; b /= l;
      if (a * (mu - p[0]) + b * (mv - p[1]) > 0) { a = -a; b = -b; }
      const pl = [0, 0, 0, a * p[0] + b * p[1]];
      pl[u] = a; pl[v] = b; planes.push(pl);
      for (const t of [t0, t1]) { const c = [0, 0, 0]; c[axis] = t; c[u] = p[0]; c[v] = p[1]; q.push(c); }
    });
    const top = [0, 0, 0, t1], bot = [0, 0, 0, -t0];
    top[axis] = 1; bot[axis] = -1;
    planes.push(top, bot);
    convex(planes, q, mat, pat);
  }
  // 点列に沿って球を並べる（手足・しっぽ・ひも）
  function chain(pts, r0, r1, mat, pat) {
    const seg = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); total += l; }
    const n = Math.max(1, Math.ceil(total / Math.max(0.8, Math.min(r0, r1) * 0.7)));
    group(() => {
      for (let j = 0; j <= n; j++) {
        let d = total * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r, mat, pat);
      }
    });
  }
  // 楕円体の表面上の点（目や鼻を置く）
  function surf(c, r, u) {
    const l = Math.hypot(u[0], u[1], u[2]);
    return [c[0] + r[0] * u[0] / l, c[1] + r[1] * u[1] / l, c[2] + r[2] * u[2] / l];
  }

  // ---- 表面の小さなドット絵・線・きらめき ----
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) {
    const s = screen(p);
    marks.push(() => {
      const w = rows[0].length, X = Math.round(s[0] - w / 2) + dx, Y = Math.round(s[1] - rows.length / 2) + dy;
      rows.forEach((row, j) => {
        for (let i = 0; i < w; i++) {
          const k = (Y + j) * size + X + i;
          if (row[i] !== "." && col[k] && dep[k] <= s[2] + tol) put(X + i, Y + j, pal[row[i]]);
        }
      });
    });
  }
  function line(p, q, c, tol = 3) {
    const a = screen(p), b = screen(q);
    marks.push(() => {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) {
        const x = Math.floor(a[0] + (b[0] - a[0]) * i / n), y = Math.floor(a[1] + (b[1] - a[1]) * i / n), k = y * size + x;
        if (!col[k] || dep[k] <= a[2] + (b[2] - a[2]) * i / n + tol) put(x, y, c);
      }
    });
  }
  // 画面座標のきらめき（r=1〜3の十字）
  function spark(x, y, r, c) {
    if (r < 1) return;
    marks.push(() => {
      for (let k = 1; k <= r + 1; k++) for (const d of [[k, 0], [-k, 0], [0, k], [0, -k]]) if (k > r && !buf[(y + d[1]) * size + x + d[0]]) put(x + d[0], y + d[1], INK);
      put(x, y, WHITE);
      for (let k = 1; k <= r; k++) for (const d of [[k, 0], [-k, 0], [0, k], [0, -k]]) put(x + d[0], y + d[1], k === r ? c : WHITE);
    });
  }
  function twinkle(t, start, x, y, c) {
    const u = (t - start + N) % N;
    if (u < 9) spark(x, y, [1, 1, 2, 3, 3, 2, 2, 1, 1][u], c);
  }

  // 瓶入りコーヒー牛乳：丸い肩の瓶・黄色い紙キャップ・豆の丸ラベル
  const coffee = ramp("#c8884e", 0.46), foam = ramp("#e8bd86", 0.3), glass = ramp("#d8e8ee", 0.32), shine = ramp("#fdf6ea", 0.05);
  const label = ramp("#fff0d0", 0.22), ringc = ramp("#8a4a24", 0.4), bean = ramp("#7a3c1e", 0.5), crease = ramp("#e8bd86", 0.2);
  const cap = ramp("#ffc81e", 0.42), capB = ramp("#eea010", 0.45), dropW = WHITE, dropD = hx("#8a5530");
  function build(t, a) {
    const tilt = Math.sin(a * 2);
    const p = (x, y, z, nx, ny, nz) => {
      const q = Math.atan2(ny, nx);
      if (q > 1.8 && q < 2.04 && z > 4 && z < 42) return shine;
      const u = (q - Math.PI / 4) * 14, v = z - 15, d = Math.hypot(u, v);
      if (d < 9.6) {
        if (d > 8) return ringc;
        const bu = u * 0.8 + v * 0.5, bv = -u * 0.5 + v * 0.8;
        if (bu * bu / 14 + bv * bv / 34 < 1) return Math.abs(bu - Math.sin(bv * 0.55) * 1.3) < 0.75 ? crease : bean;
        return label;
      }
      const fill = 36.5 + tilt * (x - y) * 0.16;
      if (z > fill) return glass;
      if (z > fill - 1.8) return foam;
      return coffee;
    };
    at([0, 0, 0], [0, 0, Math.sin(a) * 0.035], () => {
      group(() => {
        cone(0, 0, 0, 2.5, 12.2, 14, coffee, p);
        cone(0, 0, 2.5, 26, 14, 14, coffee, p);
        ell([0, 0, 26], [14, 14, 10.5], coffee, p, [[0, 0, -1, -26]]);
        cone(0, 0, 33, 41, 8.4, 8.4, coffee, p);
      });
      crisp(() => {
        cone(0, 0, 40.5, 43, 9.6, 9.6, glass, (x, y, z, nx, ny, nz) => nz < 0.9 && z > 41.6 ? shine : null);
        cone(0, 0, 43, 48, 10.6, 10, cap, (x, y, z, nx, ny, nz) => {
          if (nz > 0.9) return Math.hypot(x, y) < 6.8 ? capB : null;
          return z < 44.6 && (Math.floor(Math.atan2(y, x) * 5 + 20) % 2) ? capB : null;
        });
      });
      const drops = [[1.55, 27, 1], [0.0, 28, 0], [1.4, 7, 0], [-0.25, 12, 1], [1.95, 18, 0], [0.55, 29, 0]];
      drops.forEach((d, i) => {
        const slide = d[2] ? ((t + i * 13) % 48) / 48 * 8 : 0;
        const z = d[1] - slide, p3 = [14.1 * Math.cos(d[0]), 14.1 * Math.sin(d[0]), z];
        if (d[2]) line([p3[0], p3[1], z + 2], [p3[0], p3[1], z + 2 + Math.min(4, slide)], foam[3], 2);
        stamp(p3, ["DW.", "DWD", ".DD"], { W: dropW, D: dropD }, 3);
      });
    });
    twinkle(t, 6, 20, 24, hx("#ffd45a"));
    twinkle(t, 22, 59, 33, hx("#8fd4ff"));
    twinkle(t, 37, 24, 58, hx("#8fd4ff"));
  }

  function render(t) {
    col.fill(0); buf.fill(0);
    nid = 0; gid = 0; strong = false; marks = [];
    F = frameOf([1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0, 0]);
    build(t, t / N * TAU);
    // 手前の部品との境目に影線、外周に濃い輪郭
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (!col[j]) continue;
          if (!col[i]) { c = INK; break; }
          if (oid[j] !== oid[i] && dep[j] > dep[i] + gap[j]) { c = rim[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (const m of marks) m();
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return drink_coffee_milk_bottle_iso;
},
function(){
const drink_calpis_glass_iso = (() => {
  // 白い乳酸菌ドリンク　12fps・48コマ（2:1アイソメ立体）
  // sx = OX + (x - y), sy = OY + (x + y) * 0.5 - z。
  // 画面の各点から視線(1,1,1)上の立体を調べ、面の向きで上・左・右の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 38, OY = 59, K = 0.97;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const area = size * size;
  const col = new Uint32Array(area), rim = new Uint32Array(area), buf = new Uint32Array(area);
  const dep = new Float32Array(area), gap = new Float32Array(area);
  const oid = new Uint16Array(area);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function split(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function hx(h) { const c = split(h); return pack(c[0], c[1], c[2]); }
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, deep = 0.5) {
    const b = split(h);
    const mix = (t, k) => pack(...b.map((v, i) => Math.round(v + (t[i] - v) * k)));
    const D = [54, 20, 70], W = [255, 250, 236];
    return [mix(D, deep), mix(D, deep * 0.5), mix(D, 0), mix(W, 0.3), mix(W, 0.62)];
  }
  const INK = hx("#251728"), WHITE = hx("#ffffff");

  // ---- 座標系（部品ごとの向き） ----
  let F, nid = 0, gid = 0, strong = false, bias = 0, marks = [];
  function frameOf(m, t) {
    const L0 = -0.2, L1 = 0.5, L2 = 0.84;
    return {
      m, t,
      dx: m[0] + m[3] + m[6], dy: m[1] + m[4] + m[7], dz: m[2] + m[5] + m[8],
      ox: -(m[0] * t[0] + m[3] * t[1] + m[6] * t[2]), oy: -(m[1] * t[0] + m[4] * t[1] + m[7] * t[2]), oz: -(m[2] * t[0] + m[5] * t[1] + m[8] * t[2]),
      ax: (m[0] - m[3]) * 0.5, ay: (m[1] - m[4]) * 0.5, az: (m[2] - m[5]) * 0.5,
      bx: m[0] + m[3], by: m[1] + m[4], bz: m[2] + m[5],
      lx: m[0] * L0 + m[3] * L1 + m[6] * L2, ly: m[1] * L0 + m[4] * L1 + m[7] * L2, lz: m[2] * L0 + m[5] * L1 + m[8] * L2
    };
  }
  function world(p) {
    const m = F.m, t = F.t;
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  function screen(p) {
    const w = world(p);
    return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  // p を原点にして [向き, 仰角, ひねり] を与えた座標系で描く
  function at(p, rot, fn) {
    const old = F, a = rot[0] || 0, b = rot[1] || 0, c = rot[2] || 0;
    const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c);
    const R = mul(mul([ca, -sa, 0, sa, ca, 0, 0, 0, 1], [cb, 0, -sb, 0, 1, 0, sb, 0, cb]), [1, 0, 0, 0, cc, -sc, 0, sc, cc]);
    F = frameOf(mul(old.m, R), world(p));
    fn();
    F = old;
  }
  function toward(n) { return [Math.atan2(n[1], n[0]), Math.asin(n[2] / Math.hypot(n[0], n[1], n[2])) - Math.PI / 2]; }
  function group(fn) { const g = gid; if (!g) gid = ++nid; fn(); gid = g; }
  function crisp(fn) { const s = strong; strong = true; fn(); strong = s; }

  // ---- 立体 ----
  function paint(i, dv, x, y, z, nx, ny, nz, mat, pat) {
    const r = (pat && pat(x, y, z, nx, ny, nz)) || mat;
    const v = nx * F.lx + ny * F.ly + nz * F.lz + bias;
    col[i] = r[v > 0.9 ? 4 : v > 0.64 ? 3 : v > 0.14 ? 2 : v > -0.42 ? 1 : 0];
    rim[i] = r[0]; dep[i] = dv; oid[i] = gid || nid; gap[i] = strong ? 0.7 : 6;
  }
  // 楕円体。clip は [a,b,c,d] の配列で a*x+b*y+c*z<=d の側だけ残す
  function ell(c, r, mat, pat, clip) {
    if (!gid) nid++;
    const cx = c[0], cy = c[1], cz = c[2], rx = r[0], ry = r[1], rz = r[2], m = F.m, f = F;
    const s0 = screen(c);
    let hw = 0, hh = 0;
    for (let k = 0; k < 3; k++) {
      const u = (m[k] - m[3 + k]) * r[k], v = ((m[k] + m[3 + k]) * 0.5 - m[6 + k]) * r[k];
      hw += u * u; hh += v * v;
    }
    hw = Math.sqrt(hw) * K + 1; hh = Math.sqrt(hh) * K + 1;
    const ex = f.dx / rx, ey = f.dy / ry, ez = f.dz / rz, A = ex * ex + ey * ey + ez * ez;
    const x0 = Math.max(1, Math.floor(s0[0] - hw)), x1 = Math.min(size - 2, Math.ceil(s0[0] + hw));
    const y0 = Math.max(1, Math.floor(s0[1] - hh)), y1 = Math.min(size - 2, Math.ceil(s0[1] + hh));
    for (let j = y0; j <= y1; j++) {
      const sy = (j + 0.5 - OY) / K;
      for (let i = x0; i <= x1; i++) {
        const sx = (i + 0.5 - OX) / K;
        const ox = f.ox + f.ax * sx + f.bx * sy, oy = f.oy + f.ay * sx + f.by * sy, oz = f.oz + f.az * sx + f.bz * sy;
        const qx = (ox - cx) / rx, qy = (oy - cy) / ry, qz = (oz - cz) / rz;
        const B = qx * ex + qy * ey + qz * ez, D = B * B - A * (qx * qx + qy * qy + qz * qz - 1);
        if (D < 0) continue;
        const sq = Math.sqrt(D);
        let s = (sq - B) / A, face = null;
        if (clip) {
          let lo = (-sq - B) / A;
          for (const p of clip) {
            const den = p[0] * f.dx + p[1] * f.dy + p[2] * f.dz, num = p[3] - p[0] * ox - p[1] * oy - p[2] * oz;
            if (den > 1e-9) { if (num / den < s) { s = num / den; face = p; } }
            else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
            else if (num < 0) lo = 1e9;
          }
          if (s < lo) continue;
        }
        const k = j * size + i, dv = 2 * sy + 3 * s;
        if (col[k] && dv <= dep[k]) continue;
        const x = ox + s * f.dx, y = oy + s * f.dy, z = oz + s * f.dz;
        const nx = face ? face[0] : (x - cx) / (rx * rx), ny = face ? face[1] : (y - cy) / (ry * ry), nz = face ? face[2] : (z - cz) / (rz * rz);
        const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        paint(k, dv, x, y, z, nx / l, ny / l, nz / l, mat, pat);
      }
    }
  }
  function ball(p, r, mat, pat) { ell(p, [r, r, r], mat, pat); }
  function scan(corners, fn) {
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (const q of corners) {
      const s = screen(q);
      a = Math.min(a, s[0]); b = Math.max(b, s[0]); c = Math.min(c, s[1]); d = Math.max(d, s[1]);
    }
    for (let j = Math.max(1, Math.floor(c)); j <= Math.min(size - 2, Math.ceil(d)); j++) {
      const sy = (j + 0.5 - OY) / K;
      for (let i = Math.max(1, Math.floor(a)); i <= Math.min(size - 2, Math.ceil(b)); i++) {
        const sx = (i + 0.5 - OX) / K;
        fn(j * size + i, sy, F.ox + F.ax * sx + F.bx * sy, F.oy + F.ay * sx + F.by * sy, F.oz + F.az * sx + F.bz * sy);
      }
    }
  }
  // 軸がz方向の円すい台（r0は下、r1は上の半径）
  function cone(cx, cy, z0, z1, r0, r1, mat, pat) {
    if (!gid) nid++;
    const kk = (r1 - r0) / (z1 - z0), R = Math.max(r0, r1), q = [];
    for (const u of [-R, R]) for (const v of [-R, R]) q.push([cx + u, cy + v, z0], [cx + u, cy + v, z1]);
    const dx = F.dx, dy = F.dy, dz = F.dz, A = dx * dx + dy * dy - kk * kk * dz * dz;
    if (A < 1e-6) return;
    scan(q, (k, sy, ox, oy, oz) => {
      const ux = ox - cx, uy = oy - cy, w = r0 + kk * (oz - z0);
      const B = ux * dx + uy * dy - kk * dz * w, D = B * B - A * (ux * ux + uy * uy - w * w);
      if (D < 0) return;
      const sq = Math.sqrt(D);
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-6) { za = (z0 - oz) / dz; zb = (z1 - oz) / dz; if (za > zb) { const t = za; za = zb; zb = t; } }
      else if (oz < z0 || oz > z1) return;
      const sb = (sq - B) / A, lo = Math.max((-sq - B) / A, za), s = Math.min(sb, zb);
      if (s < lo) return;
      const dv = 2 * sy + 3 * s;
      if (col[k] && dv <= dep[k]) return;
      const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz;
      if (zb < sb) { paint(k, dv, x, y, z, 0, 0, dz > 0 ? 1 : -1, mat, pat); return; }
      const rr = r0 + kk * (z - z0), nx = x - cx, ny = y - cy, nz = -kk * rr;
      const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      bias = 0.14;
      paint(k, dv, x, y, z, nx / l, ny / l, nz / l, mat, pat);
      bias = 0;
    });
  }
  function convex(planes, corners, mat, pat) {
    if (!gid) nid++;
    scan(corners, (k, sy, ox, oy, oz) => {
      let lo = -1e9, hi = 1e9, face = null;
      for (const p of planes) {
        const den = p[0] * F.dx + p[1] * F.dy + p[2] * F.dz, num = p[3] - p[0] * ox - p[1] * oy - p[2] * oz;
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; face = p; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return;
      }
      if (!face || hi < lo) return;
      const dv = 2 * sy + 3 * hi;
      if (col[k] && dv <= dep[k]) return;
      paint(k, dv, ox + hi * F.dx, oy + hi * F.dy, oz + hi * F.dz, face[0], face[1], face[2], mat, pat);
    });
  }
  function box(c, h, mat, pat) {
    const planes = [], q = [];
    for (let a = 0; a < 3; a++) for (const s of [-1, 1]) {
      const p = [0, 0, 0, s * c[a] + h[a]];
      p[a] = s; planes.push(p);
    }
    for (const u of [-1, 1]) for (const v of [-1, 1]) for (const w of [-1, 1]) q.push([c[0] + u * h[0], c[1] + v * h[1], c[2] + w * h[2]]);
    convex(planes, q, mat, pat);
  }
  // 凸多角形の板。axis は厚み方向（0=x,1=y,2=z）、pts は残り2軸の座標
  function slab(axis, t0, t1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, planes = [], q = [];
    const mu = pts.reduce((s, p) => s + p[0], 0) / pts.length, mv = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    pts.forEach((p, i) => {
      const n = pts[(i + 1) % pts.length];
      let a = n[1] - p[1], b = p[0] - n[0];
      const l = Math.hypot(a, b) || 1;
      a /= l; b /= l;
      if (a * (mu - p[0]) + b * (mv - p[1]) > 0) { a = -a; b = -b; }
      const pl = [0, 0, 0, a * p[0] + b * p[1]];
      pl[u] = a; pl[v] = b; planes.push(pl);
      for (const t of [t0, t1]) { const c = [0, 0, 0]; c[axis] = t; c[u] = p[0]; c[v] = p[1]; q.push(c); }
    });
    const top = [0, 0, 0, t1], bot = [0, 0, 0, -t0];
    top[axis] = 1; bot[axis] = -1;
    planes.push(top, bot);
    convex(planes, q, mat, pat);
  }
  // 点列に沿って球を並べる（手足・しっぽ・ひも）
  function chain(pts, r0, r1, mat, pat) {
    const seg = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); total += l; }
    const n = Math.max(1, Math.ceil(total / Math.max(0.8, Math.min(r0, r1) * 0.7)));
    group(() => {
      for (let j = 0; j <= n; j++) {
        let d = total * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r, mat, pat);
      }
    });
  }
  // 楕円体の表面上の点（目や鼻を置く）
  function surf(c, r, u) {
    const l = Math.hypot(u[0], u[1], u[2]);
    return [c[0] + r[0] * u[0] / l, c[1] + r[1] * u[1] / l, c[2] + r[2] * u[2] / l];
  }

  // ---- 表面の小さなドット絵・線・きらめき ----
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) {
    const s = screen(p);
    marks.push(() => {
      const w = rows[0].length, X = Math.round(s[0] - w / 2) + dx, Y = Math.round(s[1] - rows.length / 2) + dy;
      rows.forEach((row, j) => {
        for (let i = 0; i < w; i++) {
          const k = (Y + j) * size + X + i;
          if (row[i] !== "." && col[k] && dep[k] <= s[2] + tol) put(X + i, Y + j, pal[row[i]]);
        }
      });
    });
  }
  function line(p, q, c, tol = 3) {
    const a = screen(p), b = screen(q);
    marks.push(() => {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) {
        const x = Math.floor(a[0] + (b[0] - a[0]) * i / n), y = Math.floor(a[1] + (b[1] - a[1]) * i / n), k = y * size + x;
        if (!col[k] || dep[k] <= a[2] + (b[2] - a[2]) * i / n + tol) put(x, y, c);
      }
    });
  }
  // 画面座標のきらめき（r=1〜3の十字）
  function spark(x, y, r, c) {
    if (r < 1) return;
    marks.push(() => {
      for (let k = 1; k <= r + 1; k++) for (const d of [[k, 0], [-k, 0], [0, k], [0, -k]]) if (k > r && !buf[(y + d[1]) * size + x + d[0]]) put(x + d[0], y + d[1], INK);
      put(x, y, WHITE);
      for (let k = 1; k <= r; k++) for (const d of [[k, 0], [-k, 0], [0, k], [0, -k]]) put(x + d[0], y + d[1], k === r ? c : WHITE);
    });
  }
  function twinkle(t, start, x, y, c) {
    const u = (t - start + N) % N;
    if (u < 9) spark(x, y, [1, 1, 2, 3, 3, 2, 2, 1, 1][u], c);
  }

  // 白い乳酸菌ドリンク：青い水玉グラス・氷・ストロー・コルクの敷物（K=0.97）
  const milk = ramp("#f4f4fc", 0.3), glass = ramp("#c4e2f4", 0.3), shine = ramp("#ffffff", 0), dotc = ramp("#3f94e8", 0.42);
  const ice = ramp("#a6dcf6", 0.34), iceHi = ramp("#f4fdff", 0.1), cork = ramp("#b9793f", 0.45), corkD = ramp("#9a5c2c", 0.45), sb = ramp("#2f7fe0"), sw = ramp("#fbfbff", 0.3);
  const rad = z => 12.4 + z * 0.072;
  function side(x, y, z, nx, ny) {
    const q = Math.atan2(ny, nx);
    if (q > 1.82 && q < 2.06 && z > 3) return shine;
    const u = (q + 3) * 14, row = Math.floor((z - 1) / 9), du = ((u + row * 5) % 10) - 5, dv = ((z - 1) % 9) - 4.5;
    if (du * du + dv * dv < 8.4 && z < 37) return dotc;
    if (z > 37.4) return shine;
    if (z > 33.5) return glass;
    if (z < 2.5) return glass;
    return milk;
  }
  function top(x, y, z, nx, ny, nz) {
    if (nz < 0.9) return side(x, y, z, nx, ny);
    if (Math.hypot(x, y) > rad(39) - 1.6) return shine;
    return Math.hypot(x - 4, y - 4) < rad(35) - 1 ? milk : glass;
  }
  function build(t, a) {
    cone(0, 0, -3, 0, 17, 17, cork, (x, y, z, nx, ny, nz) => nz > 0.9 && ((Math.floor(x * 1.7 + 50) * 7 + Math.floor(y * 1.3 + 50) * 13) % 11) === 0 ? corkD : null);
    crisp(() => cone(0, 0, 0, 39, rad(0), rad(39), milk, top));
    const cubes = [[-4.5, 3, 40.5, 0.5, 0.25, 0.15], [5, 4.5, 39.5, -0.35, -0.2, 0.3], [-3, -6, 40, 0.9, 0.1, -0.25]];
    crisp(() => cubes.forEach((c, i) => {
      at([c[0], c[1], c[2] - 2.6 + Math.sin(a * 2 + i * 2.1) * 1.1], [c[3] + Math.sin(a + i) * 0.12, c[4], c[5] + Math.sin(a * 2 + i) * 0.06], () => {
        box([0, 0, 0], [4.2, 4.2, 4], ice, (x, y, z) => {
          const n = (Math.abs(x) > 3.1) + (Math.abs(y) > 3.1) + (Math.abs(z) > 2.9);
          return n >= 2 ? iceHi : null;
        });
      });
    }));
    crisp(() => chain([[1, -5, 34], [4, -12.5, 47]], 1.9, 1.9, sw, (x, y, z) => ((z + 40) % 6) < 3 ? sb : null));
    const drops = [[1.5, 22, 1], [0.15, 31, 0], [1.2, 6, 0], [-0.3, 14, 1], [0.6, 17, 1]];
    drops.forEach((d, i) => {
      const slide = d[2] ? ((t + i * 10) % 48) / 48 * 8 : 0;
      const z = d[1] - slide, r = rad(z) + 0.1;
      stamp([r * Math.cos(d[0]), r * Math.sin(d[0]), z], ["DW.", "DWD", ".DD"], { W: WHITE, D: hx("#6fa8d8") }, 3);
    });
    twinkle(t, 3, 19, 24, hx("#8fd4ff"));
    twinkle(t, 20, 62, 36, hx("#8fd4ff"));
    twinkle(t, 34, 24, 12, hx("#8fd4ff"));
  }

  function render(t) {
    col.fill(0); buf.fill(0);
    nid = 0; gid = 0; strong = false; marks = [];
    F = frameOf([1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0, 0]);
    build(t, t / N * TAU);
    // 手前の部品との境目に影線、外周に濃い輪郭
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (!col[j]) continue;
          if (!col[i]) { c = INK; break; }
          if (oid[j] !== oid[i] && dep[j] > dep[i] + gap[j]) { c = rim[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (const m of marks) m();
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return drink_calpis_glass_iso;
},
function(){
const drink_canned_soda_red_iso = (() => {
  // 赤い炭酸缶　12fps・48コマ（2:1アイソメ立体）
  // sx = OX + (x - y), sy = OY + (x + y) * 0.5 - z。
  // 画面の各点から視線(1,1,1)上の立体を調べ、面の向きで上・左・右の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 38, OY = 63, K = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const area = size * size;
  const col = new Uint32Array(area), rim = new Uint32Array(area), buf = new Uint32Array(area);
  const dep = new Float32Array(area), gap = new Float32Array(area);
  const oid = new Uint16Array(area);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function split(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function hx(h) { const c = split(h); return pack(c[0], c[1], c[2]); }
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, deep = 0.5) {
    const b = split(h);
    const mix = (t, k) => pack(...b.map((v, i) => Math.round(v + (t[i] - v) * k)));
    const D = [54, 20, 70], W = [255, 250, 236];
    return [mix(D, deep), mix(D, deep * 0.5), mix(D, 0), mix(W, 0.3), mix(W, 0.62)];
  }
  const INK = hx("#251728"), WHITE = hx("#ffffff");

  // ---- 座標系（部品ごとの向き） ----
  let F, nid = 0, gid = 0, strong = false, bias = 0, marks = [];
  function frameOf(m, t) {
    const L0 = -0.2, L1 = 0.5, L2 = 0.84;
    return {
      m, t,
      dx: m[0] + m[3] + m[6], dy: m[1] + m[4] + m[7], dz: m[2] + m[5] + m[8],
      ox: -(m[0] * t[0] + m[3] * t[1] + m[6] * t[2]), oy: -(m[1] * t[0] + m[4] * t[1] + m[7] * t[2]), oz: -(m[2] * t[0] + m[5] * t[1] + m[8] * t[2]),
      ax: (m[0] - m[3]) * 0.5, ay: (m[1] - m[4]) * 0.5, az: (m[2] - m[5]) * 0.5,
      bx: m[0] + m[3], by: m[1] + m[4], bz: m[2] + m[5],
      lx: m[0] * L0 + m[3] * L1 + m[6] * L2, ly: m[1] * L0 + m[4] * L1 + m[7] * L2, lz: m[2] * L0 + m[5] * L1 + m[8] * L2
    };
  }
  function world(p) {
    const m = F.m, t = F.t;
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  function screen(p) {
    const w = world(p);
    return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  // p を原点にして [向き, 仰角, ひねり] を与えた座標系で描く
  function at(p, rot, fn) {
    const old = F, a = rot[0] || 0, b = rot[1] || 0, c = rot[2] || 0;
    const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c);
    const R = mul(mul([ca, -sa, 0, sa, ca, 0, 0, 0, 1], [cb, 0, -sb, 0, 1, 0, sb, 0, cb]), [1, 0, 0, 0, cc, -sc, 0, sc, cc]);
    F = frameOf(mul(old.m, R), world(p));
    fn();
    F = old;
  }
  function toward(n) { return [Math.atan2(n[1], n[0]), Math.asin(n[2] / Math.hypot(n[0], n[1], n[2])) - Math.PI / 2]; }
  function group(fn) { const g = gid; if (!g) gid = ++nid; fn(); gid = g; }
  function crisp(fn) { const s = strong; strong = true; fn(); strong = s; }

  // ---- 立体 ----
  function paint(i, dv, x, y, z, nx, ny, nz, mat, pat) {
    const r = (pat && pat(x, y, z, nx, ny, nz)) || mat;
    const v = nx * F.lx + ny * F.ly + nz * F.lz + bias;
    col[i] = r[v > 0.9 ? 4 : v > 0.64 ? 3 : v > 0.14 ? 2 : v > -0.42 ? 1 : 0];
    rim[i] = r[0]; dep[i] = dv; oid[i] = gid || nid; gap[i] = strong ? 0.7 : 6;
  }
  // 楕円体。clip は [a,b,c,d] の配列で a*x+b*y+c*z<=d の側だけ残す
  function ell(c, r, mat, pat, clip) {
    if (!gid) nid++;
    const cx = c[0], cy = c[1], cz = c[2], rx = r[0], ry = r[1], rz = r[2], m = F.m, f = F;
    const s0 = screen(c);
    let hw = 0, hh = 0;
    for (let k = 0; k < 3; k++) {
      const u = (m[k] - m[3 + k]) * r[k], v = ((m[k] + m[3 + k]) * 0.5 - m[6 + k]) * r[k];
      hw += u * u; hh += v * v;
    }
    hw = Math.sqrt(hw) * K + 1; hh = Math.sqrt(hh) * K + 1;
    const ex = f.dx / rx, ey = f.dy / ry, ez = f.dz / rz, A = ex * ex + ey * ey + ez * ez;
    const x0 = Math.max(1, Math.floor(s0[0] - hw)), x1 = Math.min(size - 2, Math.ceil(s0[0] + hw));
    const y0 = Math.max(1, Math.floor(s0[1] - hh)), y1 = Math.min(size - 2, Math.ceil(s0[1] + hh));
    for (let j = y0; j <= y1; j++) {
      const sy = (j + 0.5 - OY) / K;
      for (let i = x0; i <= x1; i++) {
        const sx = (i + 0.5 - OX) / K;
        const ox = f.ox + f.ax * sx + f.bx * sy, oy = f.oy + f.ay * sx + f.by * sy, oz = f.oz + f.az * sx + f.bz * sy;
        const qx = (ox - cx) / rx, qy = (oy - cy) / ry, qz = (oz - cz) / rz;
        const B = qx * ex + qy * ey + qz * ez, D = B * B - A * (qx * qx + qy * qy + qz * qz - 1);
        if (D < 0) continue;
        const sq = Math.sqrt(D);
        let s = (sq - B) / A, face = null;
        if (clip) {
          let lo = (-sq - B) / A;
          for (const p of clip) {
            const den = p[0] * f.dx + p[1] * f.dy + p[2] * f.dz, num = p[3] - p[0] * ox - p[1] * oy - p[2] * oz;
            if (den > 1e-9) { if (num / den < s) { s = num / den; face = p; } }
            else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
            else if (num < 0) lo = 1e9;
          }
          if (s < lo) continue;
        }
        const k = j * size + i, dv = 2 * sy + 3 * s;
        if (col[k] && dv <= dep[k]) continue;
        const x = ox + s * f.dx, y = oy + s * f.dy, z = oz + s * f.dz;
        const nx = face ? face[0] : (x - cx) / (rx * rx), ny = face ? face[1] : (y - cy) / (ry * ry), nz = face ? face[2] : (z - cz) / (rz * rz);
        const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        paint(k, dv, x, y, z, nx / l, ny / l, nz / l, mat, pat);
      }
    }
  }
  function ball(p, r, mat, pat) { ell(p, [r, r, r], mat, pat); }
  function scan(corners, fn) {
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (const q of corners) {
      const s = screen(q);
      a = Math.min(a, s[0]); b = Math.max(b, s[0]); c = Math.min(c, s[1]); d = Math.max(d, s[1]);
    }
    for (let j = Math.max(1, Math.floor(c)); j <= Math.min(size - 2, Math.ceil(d)); j++) {
      const sy = (j + 0.5 - OY) / K;
      for (let i = Math.max(1, Math.floor(a)); i <= Math.min(size - 2, Math.ceil(b)); i++) {
        const sx = (i + 0.5 - OX) / K;
        fn(j * size + i, sy, F.ox + F.ax * sx + F.bx * sy, F.oy + F.ay * sx + F.by * sy, F.oz + F.az * sx + F.bz * sy);
      }
    }
  }
  // 軸がz方向の円すい台（r0は下、r1は上の半径）
  function cone(cx, cy, z0, z1, r0, r1, mat, pat) {
    if (!gid) nid++;
    const kk = (r1 - r0) / (z1 - z0), R = Math.max(r0, r1), q = [];
    for (const u of [-R, R]) for (const v of [-R, R]) q.push([cx + u, cy + v, z0], [cx + u, cy + v, z1]);
    const dx = F.dx, dy = F.dy, dz = F.dz, A = dx * dx + dy * dy - kk * kk * dz * dz;
    if (A < 1e-6) return;
    scan(q, (k, sy, ox, oy, oz) => {
      const ux = ox - cx, uy = oy - cy, w = r0 + kk * (oz - z0);
      const B = ux * dx + uy * dy - kk * dz * w, D = B * B - A * (ux * ux + uy * uy - w * w);
      if (D < 0) return;
      const sq = Math.sqrt(D);
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-6) { za = (z0 - oz) / dz; zb = (z1 - oz) / dz; if (za > zb) { const t = za; za = zb; zb = t; } }
      else if (oz < z0 || oz > z1) return;
      const sb = (sq - B) / A, lo = Math.max((-sq - B) / A, za), s = Math.min(sb, zb);
      if (s < lo) return;
      const dv = 2 * sy + 3 * s;
      if (col[k] && dv <= dep[k]) return;
      const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz;
      if (zb < sb) { paint(k, dv, x, y, z, 0, 0, dz > 0 ? 1 : -1, mat, pat); return; }
      const rr = r0 + kk * (z - z0), nx = x - cx, ny = y - cy, nz = -kk * rr;
      const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      bias = 0.14;
      paint(k, dv, x, y, z, nx / l, ny / l, nz / l, mat, pat);
      bias = 0;
    });
  }
  function convex(planes, corners, mat, pat) {
    if (!gid) nid++;
    scan(corners, (k, sy, ox, oy, oz) => {
      let lo = -1e9, hi = 1e9, face = null;
      for (const p of planes) {
        const den = p[0] * F.dx + p[1] * F.dy + p[2] * F.dz, num = p[3] - p[0] * ox - p[1] * oy - p[2] * oz;
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; face = p; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return;
      }
      if (!face || hi < lo) return;
      const dv = 2 * sy + 3 * hi;
      if (col[k] && dv <= dep[k]) return;
      paint(k, dv, ox + hi * F.dx, oy + hi * F.dy, oz + hi * F.dz, face[0], face[1], face[2], mat, pat);
    });
  }
  function box(c, h, mat, pat) {
    const planes = [], q = [];
    for (let a = 0; a < 3; a++) for (const s of [-1, 1]) {
      const p = [0, 0, 0, s * c[a] + h[a]];
      p[a] = s; planes.push(p);
    }
    for (const u of [-1, 1]) for (const v of [-1, 1]) for (const w of [-1, 1]) q.push([c[0] + u * h[0], c[1] + v * h[1], c[2] + w * h[2]]);
    convex(planes, q, mat, pat);
  }
  // 凸多角形の板。axis は厚み方向（0=x,1=y,2=z）、pts は残り2軸の座標
  function slab(axis, t0, t1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, planes = [], q = [];
    const mu = pts.reduce((s, p) => s + p[0], 0) / pts.length, mv = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    pts.forEach((p, i) => {
      const n = pts[(i + 1) % pts.length];
      let a = n[1] - p[1], b = p[0] - n[0];
      const l = Math.hypot(a, b) || 1;
      a /= l; b /= l;
      if (a * (mu - p[0]) + b * (mv - p[1]) > 0) { a = -a; b = -b; }
      const pl = [0, 0, 0, a * p[0] + b * p[1]];
      pl[u] = a; pl[v] = b; planes.push(pl);
      for (const t of [t0, t1]) { const c = [0, 0, 0]; c[axis] = t; c[u] = p[0]; c[v] = p[1]; q.push(c); }
    });
    const top = [0, 0, 0, t1], bot = [0, 0, 0, -t0];
    top[axis] = 1; bot[axis] = -1;
    planes.push(top, bot);
    convex(planes, q, mat, pat);
  }
  // 点列に沿って球を並べる（手足・しっぽ・ひも）
  function chain(pts, r0, r1, mat, pat) {
    const seg = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); total += l; }
    const n = Math.max(1, Math.ceil(total / Math.max(0.8, Math.min(r0, r1) * 0.7)));
    group(() => {
      for (let j = 0; j <= n; j++) {
        let d = total * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r, mat, pat);
      }
    });
  }
  // 楕円体の表面上の点（目や鼻を置く）
  function surf(c, r, u) {
    const l = Math.hypot(u[0], u[1], u[2]);
    return [c[0] + r[0] * u[0] / l, c[1] + r[1] * u[1] / l, c[2] + r[2] * u[2] / l];
  }

  // ---- 表面の小さなドット絵・線・きらめき ----
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) {
    const s = screen(p);
    marks.push(() => {
      const w = rows[0].length, X = Math.round(s[0] - w / 2) + dx, Y = Math.round(s[1] - rows.length / 2) + dy;
      rows.forEach((row, j) => {
        for (let i = 0; i < w; i++) {
          const k = (Y + j) * size + X + i;
          if (row[i] !== "." && col[k] && dep[k] <= s[2] + tol) put(X + i, Y + j, pal[row[i]]);
        }
      });
    });
  }
  function line(p, q, c, tol = 3) {
    const a = screen(p), b = screen(q);
    marks.push(() => {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) {
        const x = Math.floor(a[0] + (b[0] - a[0]) * i / n), y = Math.floor(a[1] + (b[1] - a[1]) * i / n), k = y * size + x;
        if (!col[k] || dep[k] <= a[2] + (b[2] - a[2]) * i / n + tol) put(x, y, c);
      }
    });
  }
  // 画面座標のきらめき（r=1〜3の十字）
  function spark(x, y, r, c) {
    if (r < 1) return;
    marks.push(() => {
      for (let k = 1; k <= r + 1; k++) for (const d of [[k, 0], [-k, 0], [0, k], [0, -k]]) if (k > r && !buf[(y + d[1]) * size + x + d[0]]) put(x + d[0], y + d[1], INK);
      put(x, y, WHITE);
      for (let k = 1; k <= r; k++) for (const d of [[k, 0], [-k, 0], [0, k], [0, -k]]) put(x + d[0], y + d[1], k === r ? c : WHITE);
    });
  }
  function twinkle(t, start, x, y, c) {
    const u = (t - start + N) % N;
    if (u < 9) spark(x, y, [1, 1, 2, 3, 3, 2, 2, 1, 1][u], c);
  }

  // 赤い炭酸缶：開いたプルタブと弾ける泡
  const red = ramp("#e32532", 0.55), wave = ramp("#fbf6ff", 0.25), gold = ramp("#ffc23c", 0.4), shine = ramp("#ff8a80", 0.1);
  const metal = ramp("#c3c9d8", 0.5), metalD = ramp("#878ea6", 0.5), hole = ramp("#3a2740", 0.3), foam = ramp("#f8fbff", 0.3);
  function body(x, y, z, nx, ny, nz) {
    if (nz > 0.9) return metal;
    const q = Math.atan2(ny, nx), w = 15 + Math.sin(q * 2.1 + 0.6) * 5.5;
    if (Math.abs(z - w) < 2.8) return wave;
    if (z - w > 4.2 && z - w < 5.8) return gold;
    if (w - z > 4.4 && w - z < 5.6) return wave;
    if (q > 1.8 && q < 2.05) return shine;
    return null;
  }
  function build(t, a) {
    group(() => {
      cone(0, 0, 0, 2.5, 11.6, 13.6, metal);
      cone(0, 0, 2.5, 33.5, 13.6, 13.6, red, body);
      cone(0, 0, 33.5, 36, 13.6, 11.8, metal);
    });
    cone(0, 0, 36, 37.5, 11.8, 11.4, metal, (x, y, z, nx, ny, nz) => {
      if (nz < 0.9) return null;
      const r = Math.hypot(x, y);
      if (r > 9.6) return null;
      if (Math.hypot(x - 2.5, y - 2.5) < 4.2) return hole;
      return metalD;
    });
    // 立ち上がったプルタブ（泡の左脇に起こしたリング）
    crisp(() => {
      chain([[-1, -1, 38], [-5.5, 3.5, 39.5], [-7.5, 5.5, 42]], 1.5, 1.4, metalD);
      group(() => {
        for (let i = 0; i < 20; i++) {
          const q = i * TAU / 20, u = Math.cos(q) * 3.5, v = Math.sin(q) * 4.6;
          ball([-9 + u, 7 - u, 46.5 + v], 1.25, metalD);
        }
      });
      ball([-1, -1, 38.2], 1.7, metal);
    });
    // ぷしゅっと噴き出す泡
    const puff = Math.sin(a * 4);
    crisp(() => group(() => {
      [[3.5, 2.5, 39, 3.6], [3, 2, 43.5, 3], [6, 0, 43, 2.8], [4, 0, 47.5, 3.4], [2.5, -0.5, 50.5, 2.2], [6.5, 3.5, 39.5, 2.3], [2, 6, 39, 2]].forEach((b, i) => {
        const s = 1 + Math.sin(a * 4 + i * 1.7) * 0.13;
        ball([b[0] + Math.sin(a * 2 + i) * 0.6, b[1] - Math.sin(a * 2 + i) * 0.6, b[2] + puff * 0.8 * (i > 1)], b[3] * s, foam);
      });
    }));
    for (let i = 0; i < 8; i++) {
      const u = ((t + i * 9) % 24) / 24;
      const dir = [[-1, 1], [1, -1], [-0.6, 0.9], [0.9, -0.5], [-1, 0.6], [1, -0.8], [-0.2, 1], [1, 0.1]][i];
      const d = 4 + u * (8 + (i % 3) * 2);
      const z = 44 + (i % 3) * 2 + u * 16 - u * u * 20;
      crisp(() => ball([2.5 + dir[0] * d, 2.5 + dir[1] * d, z], u < 0.6 ? 1.8 : 1.2, foam));
    }
    twinkle(t, 6, 19, 22, hx("#ffd45a"));
    twinkle(t, 26, 61, 30, hx("#ffd45a"));
  }

  function render(t) {
    col.fill(0); buf.fill(0);
    nid = 0; gid = 0; strong = false; marks = [];
    F = frameOf([1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0, 0]);
    build(t, t / N * TAU);
    // 手前の部品との境目に影線、外周に濃い輪郭
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (!col[j]) continue;
          if (!col[i]) { c = INK; break; }
          if (oid[j] !== oid[i] && dep[j] > dep[i] + gap[j]) { c = rim[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (const m of marks) m();
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return drink_canned_soda_red_iso;
},
function(){
const ani_shiba_puppy_iso = (() => {
  // 豆柴の子犬　12fps・48コマ（2:1アイソメ立体）
  // sx = OX + (x - y), sy = OY + (x + y) * 0.5 - z。
  // 画面の各点から視線(1,1,1)上の立体を調べ、面の向きで上・左・右の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 42, OY = 61, K = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const area = size * size;
  const col = new Uint32Array(area), rim = new Uint32Array(area), buf = new Uint32Array(area);
  const dep = new Float32Array(area), gap = new Float32Array(area);
  const oid = new Uint16Array(area);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function split(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function hx(h) { const c = split(h); return pack(c[0], c[1], c[2]); }
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, deep = 0.5) {
    const b = split(h);
    const mix = (t, k) => pack(...b.map((v, i) => Math.round(v + (t[i] - v) * k)));
    const D = [54, 20, 70], W = [255, 250, 236];
    return [mix(D, deep), mix(D, deep * 0.5), mix(D, 0), mix(W, 0.3), mix(W, 0.62)];
  }
  const INK = hx("#251728"), WHITE = hx("#ffffff");

  // ---- 座標系（部品ごとの向き） ----
  let F, nid = 0, gid = 0, strong = false, bias = 0, marks = [];
  function frameOf(m, t) {
    const L0 = -0.2, L1 = 0.5, L2 = 0.84;
    return {
      m, t,
      dx: m[0] + m[3] + m[6], dy: m[1] + m[4] + m[7], dz: m[2] + m[5] + m[8],
      ox: -(m[0] * t[0] + m[3] * t[1] + m[6] * t[2]), oy: -(m[1] * t[0] + m[4] * t[1] + m[7] * t[2]), oz: -(m[2] * t[0] + m[5] * t[1] + m[8] * t[2]),
      ax: (m[0] - m[3]) * 0.5, ay: (m[1] - m[4]) * 0.5, az: (m[2] - m[5]) * 0.5,
      bx: m[0] + m[3], by: m[1] + m[4], bz: m[2] + m[5],
      lx: m[0] * L0 + m[3] * L1 + m[6] * L2, ly: m[1] * L0 + m[4] * L1 + m[7] * L2, lz: m[2] * L0 + m[5] * L1 + m[8] * L2
    };
  }
  function world(p) {
    const m = F.m, t = F.t;
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  function screen(p) {
    const w = world(p);
    return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  // p を原点にして [向き, 仰角, ひねり] を与えた座標系で描く
  function at(p, rot, fn) {
    const old = F, a = rot[0] || 0, b = rot[1] || 0, c = rot[2] || 0;
    const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c);
    const R = mul(mul([ca, -sa, 0, sa, ca, 0, 0, 0, 1], [cb, 0, -sb, 0, 1, 0, sb, 0, cb]), [1, 0, 0, 0, cc, -sc, 0, sc, cc]);
    F = frameOf(mul(old.m, R), world(p));
    fn();
    F = old;
  }
  function toward(n) { return [Math.atan2(n[1], n[0]), Math.asin(n[2] / Math.hypot(n[0], n[1], n[2])) - Math.PI / 2]; }
  function group(fn) { const g = gid; if (!g) gid = ++nid; fn(); gid = g; }
  function crisp(fn) { const s = strong; strong = true; fn(); strong = s; }

  // ---- 立体 ----
  function paint(i, dv, x, y, z, nx, ny, nz, mat, pat) {
    const r = (pat && pat(x, y, z, nx, ny, nz)) || mat;
    const v = nx * F.lx + ny * F.ly + nz * F.lz + bias;
    col[i] = r[v > 0.9 ? 4 : v > 0.64 ? 3 : v > 0.14 ? 2 : v > -0.42 ? 1 : 0];
    rim[i] = r[0]; dep[i] = dv; oid[i] = gid || nid; gap[i] = strong ? 0.7 : 6;
  }
  // 楕円体。clip は [a,b,c,d] の配列で a*x+b*y+c*z<=d の側だけ残す
  function ell(c, r, mat, pat, clip) {
    if (!gid) nid++;
    const cx = c[0], cy = c[1], cz = c[2], rx = r[0], ry = r[1], rz = r[2], m = F.m, f = F;
    const s0 = screen(c);
    let hw = 0, hh = 0;
    for (let k = 0; k < 3; k++) {
      const u = (m[k] - m[3 + k]) * r[k], v = ((m[k] + m[3 + k]) * 0.5 - m[6 + k]) * r[k];
      hw += u * u; hh += v * v;
    }
    hw = Math.sqrt(hw) * K + 1; hh = Math.sqrt(hh) * K + 1;
    const ex = f.dx / rx, ey = f.dy / ry, ez = f.dz / rz, A = ex * ex + ey * ey + ez * ez;
    const x0 = Math.max(1, Math.floor(s0[0] - hw)), x1 = Math.min(size - 2, Math.ceil(s0[0] + hw));
    const y0 = Math.max(1, Math.floor(s0[1] - hh)), y1 = Math.min(size - 2, Math.ceil(s0[1] + hh));
    for (let j = y0; j <= y1; j++) {
      const sy = (j + 0.5 - OY) / K;
      for (let i = x0; i <= x1; i++) {
        const sx = (i + 0.5 - OX) / K;
        const ox = f.ox + f.ax * sx + f.bx * sy, oy = f.oy + f.ay * sx + f.by * sy, oz = f.oz + f.az * sx + f.bz * sy;
        const qx = (ox - cx) / rx, qy = (oy - cy) / ry, qz = (oz - cz) / rz;
        const B = qx * ex + qy * ey + qz * ez, D = B * B - A * (qx * qx + qy * qy + qz * qz - 1);
        if (D < 0) continue;
        const sq = Math.sqrt(D);
        let s = (sq - B) / A, face = null;
        if (clip) {
          let lo = (-sq - B) / A;
          for (const p of clip) {
            const den = p[0] * f.dx + p[1] * f.dy + p[2] * f.dz, num = p[3] - p[0] * ox - p[1] * oy - p[2] * oz;
            if (den > 1e-9) { if (num / den < s) { s = num / den; face = p; } }
            else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
            else if (num < 0) lo = 1e9;
          }
          if (s < lo) continue;
        }
        const k = j * size + i, dv = 2 * sy + 3 * s;
        if (col[k] && dv <= dep[k]) continue;
        const x = ox + s * f.dx, y = oy + s * f.dy, z = oz + s * f.dz;
        const nx = face ? face[0] : (x - cx) / (rx * rx), ny = face ? face[1] : (y - cy) / (ry * ry), nz = face ? face[2] : (z - cz) / (rz * rz);
        const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        paint(k, dv, x, y, z, nx / l, ny / l, nz / l, mat, pat);
      }
    }
  }
  function ball(p, r, mat, pat) { ell(p, [r, r, r], mat, pat); }
  function scan(corners, fn) {
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (const q of corners) {
      const s = screen(q);
      a = Math.min(a, s[0]); b = Math.max(b, s[0]); c = Math.min(c, s[1]); d = Math.max(d, s[1]);
    }
    for (let j = Math.max(1, Math.floor(c)); j <= Math.min(size - 2, Math.ceil(d)); j++) {
      const sy = (j + 0.5 - OY) / K;
      for (let i = Math.max(1, Math.floor(a)); i <= Math.min(size - 2, Math.ceil(b)); i++) {
        const sx = (i + 0.5 - OX) / K;
        fn(j * size + i, sy, F.ox + F.ax * sx + F.bx * sy, F.oy + F.ay * sx + F.by * sy, F.oz + F.az * sx + F.bz * sy);
      }
    }
  }
  // 軸がz方向の円すい台（r0は下、r1は上の半径）
  function cone(cx, cy, z0, z1, r0, r1, mat, pat) {
    if (!gid) nid++;
    const kk = (r1 - r0) / (z1 - z0), R = Math.max(r0, r1), q = [];
    for (const u of [-R, R]) for (const v of [-R, R]) q.push([cx + u, cy + v, z0], [cx + u, cy + v, z1]);
    const dx = F.dx, dy = F.dy, dz = F.dz, A = dx * dx + dy * dy - kk * kk * dz * dz;
    if (A < 1e-6) return;
    scan(q, (k, sy, ox, oy, oz) => {
      const ux = ox - cx, uy = oy - cy, w = r0 + kk * (oz - z0);
      const B = ux * dx + uy * dy - kk * dz * w, D = B * B - A * (ux * ux + uy * uy - w * w);
      if (D < 0) return;
      const sq = Math.sqrt(D);
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-6) { za = (z0 - oz) / dz; zb = (z1 - oz) / dz; if (za > zb) { const t = za; za = zb; zb = t; } }
      else if (oz < z0 || oz > z1) return;
      const sb = (sq - B) / A, lo = Math.max((-sq - B) / A, za), s = Math.min(sb, zb);
      if (s < lo) return;
      const dv = 2 * sy + 3 * s;
      if (col[k] && dv <= dep[k]) return;
      const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz;
      if (zb < sb) { paint(k, dv, x, y, z, 0, 0, dz > 0 ? 1 : -1, mat, pat); return; }
      const rr = r0 + kk * (z - z0), nx = x - cx, ny = y - cy, nz = -kk * rr;
      const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      bias = 0.14;
      paint(k, dv, x, y, z, nx / l, ny / l, nz / l, mat, pat);
      bias = 0;
    });
  }
  function convex(planes, corners, mat, pat) {
    if (!gid) nid++;
    scan(corners, (k, sy, ox, oy, oz) => {
      let lo = -1e9, hi = 1e9, face = null;
      for (const p of planes) {
        const den = p[0] * F.dx + p[1] * F.dy + p[2] * F.dz, num = p[3] - p[0] * ox - p[1] * oy - p[2] * oz;
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; face = p; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return;
      }
      if (!face || hi < lo) return;
      const dv = 2 * sy + 3 * hi;
      if (col[k] && dv <= dep[k]) return;
      paint(k, dv, ox + hi * F.dx, oy + hi * F.dy, oz + hi * F.dz, face[0], face[1], face[2], mat, pat);
    });
  }
  function box(c, h, mat, pat) {
    const planes = [], q = [];
    for (let a = 0; a < 3; a++) for (const s of [-1, 1]) {
      const p = [0, 0, 0, s * c[a] + h[a]];
      p[a] = s; planes.push(p);
    }
    for (const u of [-1, 1]) for (const v of [-1, 1]) for (const w of [-1, 1]) q.push([c[0] + u * h[0], c[1] + v * h[1], c[2] + w * h[2]]);
    convex(planes, q, mat, pat);
  }
  // 凸多角形の板。axis は厚み方向（0=x,1=y,2=z）、pts は残り2軸の座標
  function slab(axis, t0, t1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, planes = [], q = [];
    const mu = pts.reduce((s, p) => s + p[0], 0) / pts.length, mv = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    pts.forEach((p, i) => {
      const n = pts[(i + 1) % pts.length];
      let a = n[1] - p[1], b = p[0] - n[0];
      const l = Math.hypot(a, b) || 1;
      a /= l; b /= l;
      if (a * (mu - p[0]) + b * (mv - p[1]) > 0) { a = -a; b = -b; }
      const pl = [0, 0, 0, a * p[0] + b * p[1]];
      pl[u] = a; pl[v] = b; planes.push(pl);
      for (const t of [t0, t1]) { const c = [0, 0, 0]; c[axis] = t; c[u] = p[0]; c[v] = p[1]; q.push(c); }
    });
    const top = [0, 0, 0, t1], bot = [0, 0, 0, -t0];
    top[axis] = 1; bot[axis] = -1;
    planes.push(top, bot);
    convex(planes, q, mat, pat);
  }
  // 点列に沿って球を並べる（手足・しっぽ・ひも）
  function chain(pts, r0, r1, mat, pat) {
    const seg = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); total += l; }
    const n = Math.max(1, Math.ceil(total / Math.max(0.8, Math.min(r0, r1) * 0.7)));
    group(() => {
      for (let j = 0; j <= n; j++) {
        let d = total * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r, mat, pat);
      }
    });
  }
  // 楕円体の表面上の点（目や鼻を置く）
  function surf(c, r, u) {
    const l = Math.hypot(u[0], u[1], u[2]);
    return [c[0] + r[0] * u[0] / l, c[1] + r[1] * u[1] / l, c[2] + r[2] * u[2] / l];
  }

  // ---- 表面の小さなドット絵・線・きらめき ----
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) {
    const s = screen(p);
    marks.push(() => {
      const w = rows[0].length, X = Math.round(s[0] - w / 2) + dx, Y = Math.round(s[1] - rows.length / 2) + dy;
      rows.forEach((row, j) => {
        for (let i = 0; i < w; i++) {
          const k = (Y + j) * size + X + i;
          if (row[i] !== "." && col[k] && dep[k] <= s[2] + tol) put(X + i, Y + j, pal[row[i]]);
        }
      });
    });
  }
  function line(p, q, c, tol = 3) {
    const a = screen(p), b = screen(q);
    marks.push(() => {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) {
        const x = Math.floor(a[0] + (b[0] - a[0]) * i / n), y = Math.floor(a[1] + (b[1] - a[1]) * i / n), k = y * size + x;
        if (!col[k] || dep[k] <= a[2] + (b[2] - a[2]) * i / n + tol) put(x, y, c);
      }
    });
  }
  // 画面座標のきらめき（r=1〜3の十字）
  function spark(x, y, r, c) {
    if (r < 1) return;
    marks.push(() => {
      for (let k = 1; k <= r + 1; k++) for (const d of [[k, 0], [-k, 0], [0, k], [0, -k]]) if (k > r && !buf[(y + d[1]) * size + x + d[0]]) put(x + d[0], y + d[1], INK);
      put(x, y, WHITE);
      for (let k = 1; k <= r; k++) for (const d of [[k, 0], [-k, 0], [0, k], [0, -k]]) put(x + d[0], y + d[1], k === r ? c : WHITE);
    });
  }
  function twinkle(t, start, x, y, c) {
    const u = (t - start + N) % N;
    if (u < 9) spark(x, y, [1, 1, 2, 3, 3, 2, 2, 1, 1][u], c);
  }

  // 豆柴の子犬：麻呂眉・三角耳・巻き尾をぶんぶん、足踏み
  const fur = ramp("#ec9138", 0.46), cream = ramp("#fff1da", 0.3), pink = ramp("#f29a98", 0.4), nose = ramp("#3b2431", 0.4), tongue = ramp("#f4627c", 0.4), blush = hx("#f59a86");
  const EYE = [".KK.", "KWWK", "KWKK", "KKKK", ".KK."], PAL = { K: INK, W: WHITE };
  function build(t, a) {
    const step = Math.sin(a * 4), hop = Math.abs(Math.cos(a * 4)) * 1.1;
    at([0, 0, 0], [0.04], () => {
      // 脚（対角線の組で足踏み）
      [[8, 6.5, 1], [8, -6.5, -1], [-11, 7, -1], [-11, -7, 1]].forEach(l => {
        const up = Math.max(0, step * l[2]) * 3;
        chain([[l[0], l[1], 11], [l[0] + 1, l[1] * 1.05, 3.2 + up]], 3.8, 3.5, fur, (x, y, z) => z < 7 + up ? cream : null);
        ell([l[0] + 2.2, l[1] * 1.05, 2.4 + up], [4.2, 3.4, 2.4], cream);
      });
      group(() => {
        ell([-3, 0, 15 + hop], [13.5, 11, 10], fur, (x, y, z) => (x > 4 && z < 19 + hop - Math.abs(y) * 0.4) || z < 9.5 + hop ? cream : null);
        ball([6, 0, 17 + hop], 8, cream);
      });
      // くるんと巻いた尻尾
      at([-13, 3, 23.5 + hop], [Math.sin(a * 6) * 0.55, 0, Math.sin(a * 6) * 0.3], () => crisp(() => {
        const pts = [];
        for (let i = 0; i <= 10; i++) { const q = -0.5 + i * 0.46; pts.push([-3 - Math.sin(q) * 6.4, 0, 6.5 - Math.cos(q) * 7]); }
        chain(pts, 4, 2.8, fur, (x, y, z) => Math.hypot(x + 3, z - 6.5) < 5.8 ? cream : null);
      }));
      crisp(() => at([8, 0, 30 + hop * 1.3], [0.66, 0, Math.sin(a * 2) * 0.09], () => {
        for (const s of [1, -1]) {
          at([-1, s * 8.2, 7], [0, -0.05, -s * (0.34 + (Math.sin(a * 4 + s) > 0.93 ? 0.14 : 0))], () => {
            cone(0, 0, 0, 11.5, 5.8, 0.8, fur, (x, y, z, nx) => nx > 0.45 && z > 1.5 && z < 8 && Math.abs(y) < 3.2 - z * 0.25 ? pink : null);
          });
        }
        group(() => {
          ell([0, 0, 0], [11.5, 13.2, 11], fur, (x, y, z) => {
            if (z < -1.5 && x > 1) return cream;
            if (x > 6 && Math.abs(Math.abs(y) - 5) < 2.2 && Math.abs(z - 6) < 1.5) return cream;
            return null;
          });
          ell([8.4, 0, -4.2], [5.4, 6.6, 4.4], cream);
        });
        const tg = Math.sin(a * 4) > -0.3;
        if (tg) ell([12.2, 0, -8], [2.2, 2.5, 1.9], tongue);
        crisp(() => ell([14, 0, -2.6], [2, 2.5, 1.7], nose));
        const blink = t > 30 && t < 34;
        for (const s of [1, -1]) {
          stamp(surf([0, 0, 0], [11.5, 13.2, 11], [0.86, s * 0.46, 0.14]), blink ? ["....", "....", "KKKK", ".KK.", "...."] : EYE, PAL, 6);
          stamp(surf([0, 0, 0], [11.5, 13.2, 11], [0.7, s * 0.68, -0.2]), ["BBB"], { B: blush }, 4);
        }
        line([14, 0, -4.5], [13.6, 0, -6.2], INK, 3);
        line([13.6, 0, -6.2], [12.8, 2, -6], INK, 3);
        line([13.6, 0, -6.2], [12.8, -2, -6], INK, 3);
      }));
    });
  }

  function render(t) {
    col.fill(0); buf.fill(0);
    nid = 0; gid = 0; strong = false; marks = [];
    F = frameOf([1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0, 0]);
    build(t, t / N * TAU);
    // 手前の部品との境目に影線、外周に濃い輪郭
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (!col[j]) continue;
          if (!col[i]) { c = INK; break; }
          if (oid[j] !== oid[i] && dep[j] > dep[i] + gap[j]) { c = rim[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (const m of marks) m();
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ani_shiba_puppy_iso;
},
function(){
const ani_calico_kitten_iso = (() => {
  // 子三毛猫　12fps・48コマ（2:1アイソメ立体）
  // sx = OX + (x - y), sy = OY + (x + y) * 0.5 - z。
  // 画面の各点から視線(1,1,1)上の立体を調べ、面の向きで上・左・右の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 35, OY = 63, K = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const area = size * size;
  const col = new Uint32Array(area), rim = new Uint32Array(area), buf = new Uint32Array(area);
  const dep = new Float32Array(area), gap = new Float32Array(area);
  const oid = new Uint16Array(area);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function split(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function hx(h) { const c = split(h); return pack(c[0], c[1], c[2]); }
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, deep = 0.5) {
    const b = split(h);
    const mix = (t, k) => pack(...b.map((v, i) => Math.round(v + (t[i] - v) * k)));
    const D = [54, 20, 70], W = [255, 250, 236];
    return [mix(D, deep), mix(D, deep * 0.5), mix(D, 0), mix(W, 0.3), mix(W, 0.62)];
  }
  const INK = hx("#251728"), WHITE = hx("#ffffff");

  // ---- 座標系（部品ごとの向き） ----
  let F, nid = 0, gid = 0, strong = false, bias = 0, marks = [];
  function frameOf(m, t) {
    const L0 = -0.2, L1 = 0.5, L2 = 0.84;
    return {
      m, t,
      dx: m[0] + m[3] + m[6], dy: m[1] + m[4] + m[7], dz: m[2] + m[5] + m[8],
      ox: -(m[0] * t[0] + m[3] * t[1] + m[6] * t[2]), oy: -(m[1] * t[0] + m[4] * t[1] + m[7] * t[2]), oz: -(m[2] * t[0] + m[5] * t[1] + m[8] * t[2]),
      ax: (m[0] - m[3]) * 0.5, ay: (m[1] - m[4]) * 0.5, az: (m[2] - m[5]) * 0.5,
      bx: m[0] + m[3], by: m[1] + m[4], bz: m[2] + m[5],
      lx: m[0] * L0 + m[3] * L1 + m[6] * L2, ly: m[1] * L0 + m[4] * L1 + m[7] * L2, lz: m[2] * L0 + m[5] * L1 + m[8] * L2
    };
  }
  function world(p) {
    const m = F.m, t = F.t;
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  function screen(p) {
    const w = world(p);
    return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  // p を原点にして [向き, 仰角, ひねり] を与えた座標系で描く
  function at(p, rot, fn) {
    const old = F, a = rot[0] || 0, b = rot[1] || 0, c = rot[2] || 0;
    const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c);
    const R = mul(mul([ca, -sa, 0, sa, ca, 0, 0, 0, 1], [cb, 0, -sb, 0, 1, 0, sb, 0, cb]), [1, 0, 0, 0, cc, -sc, 0, sc, cc]);
    F = frameOf(mul(old.m, R), world(p));
    fn();
    F = old;
  }
  function toward(n) { return [Math.atan2(n[1], n[0]), Math.asin(n[2] / Math.hypot(n[0], n[1], n[2])) - Math.PI / 2]; }
  function group(fn) { const g = gid; if (!g) gid = ++nid; fn(); gid = g; }
  function crisp(fn) { const s = strong; strong = true; fn(); strong = s; }

  // ---- 立体 ----
  function paint(i, dv, x, y, z, nx, ny, nz, mat, pat) {
    const r = (pat && pat(x, y, z, nx, ny, nz)) || mat;
    const v = nx * F.lx + ny * F.ly + nz * F.lz + bias;
    col[i] = r[v > 0.9 ? 4 : v > 0.64 ? 3 : v > 0.14 ? 2 : v > -0.42 ? 1 : 0];
    rim[i] = r[0]; dep[i] = dv; oid[i] = gid || nid; gap[i] = strong ? 0.7 : 6;
  }
  // 楕円体。clip は [a,b,c,d] の配列で a*x+b*y+c*z<=d の側だけ残す
  function ell(c, r, mat, pat, clip) {
    if (!gid) nid++;
    const cx = c[0], cy = c[1], cz = c[2], rx = r[0], ry = r[1], rz = r[2], m = F.m, f = F;
    const s0 = screen(c);
    let hw = 0, hh = 0;
    for (let k = 0; k < 3; k++) {
      const u = (m[k] - m[3 + k]) * r[k], v = ((m[k] + m[3 + k]) * 0.5 - m[6 + k]) * r[k];
      hw += u * u; hh += v * v;
    }
    hw = Math.sqrt(hw) * K + 1; hh = Math.sqrt(hh) * K + 1;
    const ex = f.dx / rx, ey = f.dy / ry, ez = f.dz / rz, A = ex * ex + ey * ey + ez * ez;
    const x0 = Math.max(1, Math.floor(s0[0] - hw)), x1 = Math.min(size - 2, Math.ceil(s0[0] + hw));
    const y0 = Math.max(1, Math.floor(s0[1] - hh)), y1 = Math.min(size - 2, Math.ceil(s0[1] + hh));
    for (let j = y0; j <= y1; j++) {
      const sy = (j + 0.5 - OY) / K;
      for (let i = x0; i <= x1; i++) {
        const sx = (i + 0.5 - OX) / K;
        const ox = f.ox + f.ax * sx + f.bx * sy, oy = f.oy + f.ay * sx + f.by * sy, oz = f.oz + f.az * sx + f.bz * sy;
        const qx = (ox - cx) / rx, qy = (oy - cy) / ry, qz = (oz - cz) / rz;
        const B = qx * ex + qy * ey + qz * ez, D = B * B - A * (qx * qx + qy * qy + qz * qz - 1);
        if (D < 0) continue;
        const sq = Math.sqrt(D);
        let s = (sq - B) / A, face = null;
        if (clip) {
          let lo = (-sq - B) / A;
          for (const p of clip) {
            const den = p[0] * f.dx + p[1] * f.dy + p[2] * f.dz, num = p[3] - p[0] * ox - p[1] * oy - p[2] * oz;
            if (den > 1e-9) { if (num / den < s) { s = num / den; face = p; } }
            else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
            else if (num < 0) lo = 1e9;
          }
          if (s < lo) continue;
        }
        const k = j * size + i, dv = 2 * sy + 3 * s;
        if (col[k] && dv <= dep[k]) continue;
        const x = ox + s * f.dx, y = oy + s * f.dy, z = oz + s * f.dz;
        const nx = face ? face[0] : (x - cx) / (rx * rx), ny = face ? face[1] : (y - cy) / (ry * ry), nz = face ? face[2] : (z - cz) / (rz * rz);
        const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        paint(k, dv, x, y, z, nx / l, ny / l, nz / l, mat, pat);
      }
    }
  }
  function ball(p, r, mat, pat) { ell(p, [r, r, r], mat, pat); }
  function scan(corners, fn) {
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (const q of corners) {
      const s = screen(q);
      a = Math.min(a, s[0]); b = Math.max(b, s[0]); c = Math.min(c, s[1]); d = Math.max(d, s[1]);
    }
    for (let j = Math.max(1, Math.floor(c)); j <= Math.min(size - 2, Math.ceil(d)); j++) {
      const sy = (j + 0.5 - OY) / K;
      for (let i = Math.max(1, Math.floor(a)); i <= Math.min(size - 2, Math.ceil(b)); i++) {
        const sx = (i + 0.5 - OX) / K;
        fn(j * size + i, sy, F.ox + F.ax * sx + F.bx * sy, F.oy + F.ay * sx + F.by * sy, F.oz + F.az * sx + F.bz * sy);
      }
    }
  }
  // 軸がz方向の円すい台（r0は下、r1は上の半径）
  function cone(cx, cy, z0, z1, r0, r1, mat, pat) {
    if (!gid) nid++;
    const kk = (r1 - r0) / (z1 - z0), R = Math.max(r0, r1), q = [];
    for (const u of [-R, R]) for (const v of [-R, R]) q.push([cx + u, cy + v, z0], [cx + u, cy + v, z1]);
    const dx = F.dx, dy = F.dy, dz = F.dz, A = dx * dx + dy * dy - kk * kk * dz * dz;
    if (A < 1e-6) return;
    scan(q, (k, sy, ox, oy, oz) => {
      const ux = ox - cx, uy = oy - cy, w = r0 + kk * (oz - z0);
      const B = ux * dx + uy * dy - kk * dz * w, D = B * B - A * (ux * ux + uy * uy - w * w);
      if (D < 0) return;
      const sq = Math.sqrt(D);
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-6) { za = (z0 - oz) / dz; zb = (z1 - oz) / dz; if (za > zb) { const t = za; za = zb; zb = t; } }
      else if (oz < z0 || oz > z1) return;
      const sb = (sq - B) / A, lo = Math.max((-sq - B) / A, za), s = Math.min(sb, zb);
      if (s < lo) return;
      const dv = 2 * sy + 3 * s;
      if (col[k] && dv <= dep[k]) return;
      const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz;
      if (zb < sb) { paint(k, dv, x, y, z, 0, 0, dz > 0 ? 1 : -1, mat, pat); return; }
      const rr = r0 + kk * (z - z0), nx = x - cx, ny = y - cy, nz = -kk * rr;
      const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      bias = 0.14;
      paint(k, dv, x, y, z, nx / l, ny / l, nz / l, mat, pat);
      bias = 0;
    });
  }
  function convex(planes, corners, mat, pat) {
    if (!gid) nid++;
    scan(corners, (k, sy, ox, oy, oz) => {
      let lo = -1e9, hi = 1e9, face = null;
      for (const p of planes) {
        const den = p[0] * F.dx + p[1] * F.dy + p[2] * F.dz, num = p[3] - p[0] * ox - p[1] * oy - p[2] * oz;
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; face = p; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return;
      }
      if (!face || hi < lo) return;
      const dv = 2 * sy + 3 * hi;
      if (col[k] && dv <= dep[k]) return;
      paint(k, dv, ox + hi * F.dx, oy + hi * F.dy, oz + hi * F.dz, face[0], face[1], face[2], mat, pat);
    });
  }
  function box(c, h, mat, pat) {
    const planes = [], q = [];
    for (let a = 0; a < 3; a++) for (const s of [-1, 1]) {
      const p = [0, 0, 0, s * c[a] + h[a]];
      p[a] = s; planes.push(p);
    }
    for (const u of [-1, 1]) for (const v of [-1, 1]) for (const w of [-1, 1]) q.push([c[0] + u * h[0], c[1] + v * h[1], c[2] + w * h[2]]);
    convex(planes, q, mat, pat);
  }
  // 凸多角形の板。axis は厚み方向（0=x,1=y,2=z）、pts は残り2軸の座標
  function slab(axis, t0, t1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, planes = [], q = [];
    const mu = pts.reduce((s, p) => s + p[0], 0) / pts.length, mv = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    pts.forEach((p, i) => {
      const n = pts[(i + 1) % pts.length];
      let a = n[1] - p[1], b = p[0] - n[0];
      const l = Math.hypot(a, b) || 1;
      a /= l; b /= l;
      if (a * (mu - p[0]) + b * (mv - p[1]) > 0) { a = -a; b = -b; }
      const pl = [0, 0, 0, a * p[0] + b * p[1]];
      pl[u] = a; pl[v] = b; planes.push(pl);
      for (const t of [t0, t1]) { const c = [0, 0, 0]; c[axis] = t; c[u] = p[0]; c[v] = p[1]; q.push(c); }
    });
    const top = [0, 0, 0, t1], bot = [0, 0, 0, -t0];
    top[axis] = 1; bot[axis] = -1;
    planes.push(top, bot);
    convex(planes, q, mat, pat);
  }
  // 点列に沿って球を並べる（手足・しっぽ・ひも）
  function chain(pts, r0, r1, mat, pat) {
    const seg = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); total += l; }
    const n = Math.max(1, Math.ceil(total / Math.max(0.8, Math.min(r0, r1) * 0.7)));
    group(() => {
      for (let j = 0; j <= n; j++) {
        let d = total * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r, mat, pat);
      }
    });
  }
  // 楕円体の表面上の点（目や鼻を置く）
  function surf(c, r, u) {
    const l = Math.hypot(u[0], u[1], u[2]);
    return [c[0] + r[0] * u[0] / l, c[1] + r[1] * u[1] / l, c[2] + r[2] * u[2] / l];
  }

  // ---- 表面の小さなドット絵・線・きらめき ----
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) {
    const s = screen(p);
    marks.push(() => {
      const w = rows[0].length, X = Math.round(s[0] - w / 2) + dx, Y = Math.round(s[1] - rows.length / 2) + dy;
      rows.forEach((row, j) => {
        for (let i = 0; i < w; i++) {
          const k = (Y + j) * size + X + i;
          if (row[i] !== "." && col[k] && dep[k] <= s[2] + tol) put(X + i, Y + j, pal[row[i]]);
        }
      });
    });
  }
  function line(p, q, c, tol = 3) {
    const a = screen(p), b = screen(q);
    marks.push(() => {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) {
        const x = Math.floor(a[0] + (b[0] - a[0]) * i / n), y = Math.floor(a[1] + (b[1] - a[1]) * i / n), k = y * size + x;
        if (!col[k] || dep[k] <= a[2] + (b[2] - a[2]) * i / n + tol) put(x, y, c);
      }
    });
  }
  // 画面座標のきらめき（r=1〜3の十字）
  function spark(x, y, r, c) {
    if (r < 1) return;
    marks.push(() => {
      for (let k = 1; k <= r + 1; k++) for (const d of [[k, 0], [-k, 0], [0, k], [0, -k]]) if (k > r && !buf[(y + d[1]) * size + x + d[0]]) put(x + d[0], y + d[1], INK);
      put(x, y, WHITE);
      for (let k = 1; k <= r; k++) for (const d of [[k, 0], [-k, 0], [0, k], [0, -k]]) put(x + d[0], y + d[1], k === r ? c : WHITE);
    });
  }
  function twinkle(t, start, x, y, c) {
    const u = (t - start + N) % N;
    if (u < 9) spark(x, y, [1, 1, 2, 3, 3, 2, 2, 1, 1][u], c);
  }

  // 子三毛猫：ちょこんとお座りして片手を上げ、尻尾をぴょこぴょこ
  const white = ramp("#fdf6f0", 0.32), orange = ramp("#ee9234", 0.46), black = ramp("#4a3746", 0.5), pink = ramp("#f49aa8", 0.35), nose = hx("#e8627a"), blush = hx("#f7a9a4");
  const EYE = [".KKK.", "KWWGK", "KWKKK", "KGKKK", "KGGGK", ".KKK."], PAL = { K: INK, W: WHITE, G: hx("#a8d63c") };
  const spot = (x, y, z, c, r) => (x - c[0]) ** 2 + (y - c[1]) ** 2 + (z - c[2]) ** 2 < r * r;
  function body(x, y, z) {
    if (spot(x, y, z, [-4, 12, 16], 9)) return orange;
    if (spot(x, y, z, [-10, -5, 18], 10) || spot(x, y, z, [-3, -12, 5], 6)) return black;
    if (spot(x, y, z, [-9, 8, 4], 6.5)) return orange;
    return null;
  }
  function build(t, a) {
    at([0, 0, 0], [0.62], () => {
      // 尻尾
      const w = Math.sin(a * 3);
      crisp(() => chain([[-9, -3, 5], [-12, -12, 5], [-10, -19, 11 + w], [-7 + w * 2, -20, 21 + w * 2], [-6 + w * 5, -18, 28 + w * 2]], 3.4, 2.7, orange, (x, y, z) => z > 12 ? black : null));
      group(() => {
        ell([-2.5, 0, 14], [9.5, 10.5, 12.5], white, body);
        for (const s of [1, -1]) ell([-3, s * 8.2, 7.5], [8, 5.5, 7.5], white, body);
      });
      for (const s of [1, -1]) ell([4.5, s * 9.6, 2.2], [5.2, 3.2, 2.4], white);
      // 前足（片方を上げて招く）
      crisp(() => {
        chain([[4.5, -4.4, 16], [7.4, -4.4, 3]], 3.3, 3.1, white);
        ell([8.8, -4.4, 2.5], [4, 3.4, 2.5], white);
        const up = 20 + Math.sin(a * 4) * 2;
        chain([[4.5, 4.6, 15], [10, 9, 15], [11.5, 11, up]], 3.3, 3.2, white);
        ball([12, 11.2, up + 1.5], 4, white);
        stamp([15.4, 11.2, up + 1.6], [".P.P.", "..P..", ".PPP."], { P: hx("#f08ca0") }, 4);
      });
      crisp(() => at([2.5, 0, 33 + Math.sin(a * 2) * 0.7], [0.08, 0, Math.sin(a) * 0.1], () => {
        for (const s of [1, -1]) {
          const flick = s < 0 && t > 14 && t < 18 ? 0.22 : 0;
          at([-1.5, s * 8.6, 6.5], [0, 0, -s * (0.42 + flick)], () => {
            cone(0, 0, 0, 11.5, 6.2, 0.6, s > 0 ? orange : black, (x, y, z, nx) => nx > 0.45 && z > 1.5 && z < 8 && Math.abs(y) < 3.6 - z * 0.3 ? pink : null);
          });
        }
        group(() => {
          ell([0, 0, 0], [11.5, 13.8, 11], white, (x, y, z) => {
            if (z > 1 + Math.abs(y - 8) * 0.25 && y > 3.2) return orange;
            if (z > -1 && y < -4 + (z - 4) * -0.15) return black;
            return null;
          });
          ell([7.6, 0, -4.4], [4.8, 6.4, 4], white);
        });
        const blink = t > 38 && t < 42;
        for (const s of [1, -1]) {
          stamp(surf([0, 0, 0], [11.5, 13.8, 11], [0.87, s * 0.47, -0.02]), blink ? [".....", ".....", ".....", "K...K", ".KKK.", "....."] : EYE, PAL, 6);
          stamp(surf([0, 0, 0], [11.5, 13.8, 11], [0.68, s * 0.66, -0.34]), ["BBB"], { B: blush }, 4);
          line([10.4, s * 8.5, -4.6], [9, s * 15.5, -4], hx("#b7a3b4"), 4);
        }
        stamp([12.6, 0, -3.2], ["NNN", ".N."], { N: nose }, 4);
        line([12.3, 0, -4.8], [12, 1.8, -6], INK, 3);
        line([12.3, 0, -4.8], [12, -1.8, -6], INK, 3);
      }));
    });
  }

  function render(t) {
    col.fill(0); buf.fill(0);
    nid = 0; gid = 0; strong = false; marks = [];
    F = frameOf([1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0, 0]);
    build(t, t / N * TAU);
    // 手前の部品との境目に影線、外周に濃い輪郭
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (!col[j]) continue;
          if (!col[i]) { c = INK; break; }
          if (oid[j] !== oid[i] && dep[j] > dep[i] + gap[j]) { c = rim[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (const m of marks) m();
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ani_calico_kitten_iso;
},
function(){
const ani_persian_cat_iso = (() => {
  // ペルシャ猫　12fps・48コマ（2:1アイソメ立体）
  // sx = OX + (x - y), sy = OY + (x + y) * 0.5 - z。
  // 画面の各点から視線(1,1,1)上の立体を調べ、面の向きで上・左・右の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 32, OY = 60, K = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const area = size * size;
  const col = new Uint32Array(area), rim = new Uint32Array(area), buf = new Uint32Array(area);
  const dep = new Float32Array(area), gap = new Float32Array(area);
  const oid = new Uint16Array(area);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function split(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function hx(h) { const c = split(h); return pack(c[0], c[1], c[2]); }
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, deep = 0.5) {
    const b = split(h);
    const mix = (t, k) => pack(...b.map((v, i) => Math.round(v + (t[i] - v) * k)));
    const D = [54, 20, 70], W = [255, 250, 236];
    return [mix(D, deep), mix(D, deep * 0.5), mix(D, 0), mix(W, 0.3), mix(W, 0.62)];
  }
  const INK = hx("#251728"), WHITE = hx("#ffffff");

  // ---- 座標系（部品ごとの向き） ----
  let F, nid = 0, gid = 0, strong = false, bias = 0, marks = [];
  function frameOf(m, t) {
    const L0 = -0.2, L1 = 0.5, L2 = 0.84;
    return {
      m, t,
      dx: m[0] + m[3] + m[6], dy: m[1] + m[4] + m[7], dz: m[2] + m[5] + m[8],
      ox: -(m[0] * t[0] + m[3] * t[1] + m[6] * t[2]), oy: -(m[1] * t[0] + m[4] * t[1] + m[7] * t[2]), oz: -(m[2] * t[0] + m[5] * t[1] + m[8] * t[2]),
      ax: (m[0] - m[3]) * 0.5, ay: (m[1] - m[4]) * 0.5, az: (m[2] - m[5]) * 0.5,
      bx: m[0] + m[3], by: m[1] + m[4], bz: m[2] + m[5],
      lx: m[0] * L0 + m[3] * L1 + m[6] * L2, ly: m[1] * L0 + m[4] * L1 + m[7] * L2, lz: m[2] * L0 + m[5] * L1 + m[8] * L2
    };
  }
  function world(p) {
    const m = F.m, t = F.t;
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  function screen(p) {
    const w = world(p);
    return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  // p を原点にして [向き, 仰角, ひねり] を与えた座標系で描く
  function at(p, rot, fn) {
    const old = F, a = rot[0] || 0, b = rot[1] || 0, c = rot[2] || 0;
    const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c);
    const R = mul(mul([ca, -sa, 0, sa, ca, 0, 0, 0, 1], [cb, 0, -sb, 0, 1, 0, sb, 0, cb]), [1, 0, 0, 0, cc, -sc, 0, sc, cc]);
    F = frameOf(mul(old.m, R), world(p));
    fn();
    F = old;
  }
  function toward(n) { return [Math.atan2(n[1], n[0]), Math.asin(n[2] / Math.hypot(n[0], n[1], n[2])) - Math.PI / 2]; }
  function group(fn) { const g = gid; if (!g) gid = ++nid; fn(); gid = g; }
  function crisp(fn) { const s = strong; strong = true; fn(); strong = s; }

  // ---- 立体 ----
  function paint(i, dv, x, y, z, nx, ny, nz, mat, pat) {
    const r = (pat && pat(x, y, z, nx, ny, nz)) || mat;
    const v = nx * F.lx + ny * F.ly + nz * F.lz + bias;
    col[i] = r[v > 0.9 ? 4 : v > 0.64 ? 3 : v > 0.14 ? 2 : v > -0.42 ? 1 : 0];
    rim[i] = r[0]; dep[i] = dv; oid[i] = gid || nid; gap[i] = strong ? 0.7 : 6;
  }
  // 楕円体。clip は [a,b,c,d] の配列で a*x+b*y+c*z<=d の側だけ残す
  function ell(c, r, mat, pat, clip) {
    if (!gid) nid++;
    const cx = c[0], cy = c[1], cz = c[2], rx = r[0], ry = r[1], rz = r[2], m = F.m, f = F;
    const s0 = screen(c);
    let hw = 0, hh = 0;
    for (let k = 0; k < 3; k++) {
      const u = (m[k] - m[3 + k]) * r[k], v = ((m[k] + m[3 + k]) * 0.5 - m[6 + k]) * r[k];
      hw += u * u; hh += v * v;
    }
    hw = Math.sqrt(hw) * K + 1; hh = Math.sqrt(hh) * K + 1;
    const ex = f.dx / rx, ey = f.dy / ry, ez = f.dz / rz, A = ex * ex + ey * ey + ez * ez;
    const x0 = Math.max(1, Math.floor(s0[0] - hw)), x1 = Math.min(size - 2, Math.ceil(s0[0] + hw));
    const y0 = Math.max(1, Math.floor(s0[1] - hh)), y1 = Math.min(size - 2, Math.ceil(s0[1] + hh));
    for (let j = y0; j <= y1; j++) {
      const sy = (j + 0.5 - OY) / K;
      for (let i = x0; i <= x1; i++) {
        const sx = (i + 0.5 - OX) / K;
        const ox = f.ox + f.ax * sx + f.bx * sy, oy = f.oy + f.ay * sx + f.by * sy, oz = f.oz + f.az * sx + f.bz * sy;
        const qx = (ox - cx) / rx, qy = (oy - cy) / ry, qz = (oz - cz) / rz;
        const B = qx * ex + qy * ey + qz * ez, D = B * B - A * (qx * qx + qy * qy + qz * qz - 1);
        if (D < 0) continue;
        const sq = Math.sqrt(D);
        let s = (sq - B) / A, face = null;
        if (clip) {
          let lo = (-sq - B) / A;
          for (const p of clip) {
            const den = p[0] * f.dx + p[1] * f.dy + p[2] * f.dz, num = p[3] - p[0] * ox - p[1] * oy - p[2] * oz;
            if (den > 1e-9) { if (num / den < s) { s = num / den; face = p; } }
            else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
            else if (num < 0) lo = 1e9;
          }
          if (s < lo) continue;
        }
        const k = j * size + i, dv = 2 * sy + 3 * s;
        if (col[k] && dv <= dep[k]) continue;
        const x = ox + s * f.dx, y = oy + s * f.dy, z = oz + s * f.dz;
        const nx = face ? face[0] : (x - cx) / (rx * rx), ny = face ? face[1] : (y - cy) / (ry * ry), nz = face ? face[2] : (z - cz) / (rz * rz);
        const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        paint(k, dv, x, y, z, nx / l, ny / l, nz / l, mat, pat);
      }
    }
  }
  function ball(p, r, mat, pat) { ell(p, [r, r, r], mat, pat); }
  function scan(corners, fn) {
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (const q of corners) {
      const s = screen(q);
      a = Math.min(a, s[0]); b = Math.max(b, s[0]); c = Math.min(c, s[1]); d = Math.max(d, s[1]);
    }
    for (let j = Math.max(1, Math.floor(c)); j <= Math.min(size - 2, Math.ceil(d)); j++) {
      const sy = (j + 0.5 - OY) / K;
      for (let i = Math.max(1, Math.floor(a)); i <= Math.min(size - 2, Math.ceil(b)); i++) {
        const sx = (i + 0.5 - OX) / K;
        fn(j * size + i, sy, F.ox + F.ax * sx + F.bx * sy, F.oy + F.ay * sx + F.by * sy, F.oz + F.az * sx + F.bz * sy);
      }
    }
  }
  // 軸がz方向の円すい台（r0は下、r1は上の半径）
  function cone(cx, cy, z0, z1, r0, r1, mat, pat) {
    if (!gid) nid++;
    const kk = (r1 - r0) / (z1 - z0), R = Math.max(r0, r1), q = [];
    for (const u of [-R, R]) for (const v of [-R, R]) q.push([cx + u, cy + v, z0], [cx + u, cy + v, z1]);
    const dx = F.dx, dy = F.dy, dz = F.dz, A = dx * dx + dy * dy - kk * kk * dz * dz;
    if (A < 1e-6) return;
    scan(q, (k, sy, ox, oy, oz) => {
      const ux = ox - cx, uy = oy - cy, w = r0 + kk * (oz - z0);
      const B = ux * dx + uy * dy - kk * dz * w, D = B * B - A * (ux * ux + uy * uy - w * w);
      if (D < 0) return;
      const sq = Math.sqrt(D);
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-6) { za = (z0 - oz) / dz; zb = (z1 - oz) / dz; if (za > zb) { const t = za; za = zb; zb = t; } }
      else if (oz < z0 || oz > z1) return;
      const sb = (sq - B) / A, lo = Math.max((-sq - B) / A, za), s = Math.min(sb, zb);
      if (s < lo) return;
      const dv = 2 * sy + 3 * s;
      if (col[k] && dv <= dep[k]) return;
      const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz;
      if (zb < sb) { paint(k, dv, x, y, z, 0, 0, dz > 0 ? 1 : -1, mat, pat); return; }
      const rr = r0 + kk * (z - z0), nx = x - cx, ny = y - cy, nz = -kk * rr;
      const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      bias = 0.14;
      paint(k, dv, x, y, z, nx / l, ny / l, nz / l, mat, pat);
      bias = 0;
    });
  }
  function convex(planes, corners, mat, pat) {
    if (!gid) nid++;
    scan(corners, (k, sy, ox, oy, oz) => {
      let lo = -1e9, hi = 1e9, face = null;
      for (const p of planes) {
        const den = p[0] * F.dx + p[1] * F.dy + p[2] * F.dz, num = p[3] - p[0] * ox - p[1] * oy - p[2] * oz;
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; face = p; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return;
      }
      if (!face || hi < lo) return;
      const dv = 2 * sy + 3 * hi;
      if (col[k] && dv <= dep[k]) return;
      paint(k, dv, ox + hi * F.dx, oy + hi * F.dy, oz + hi * F.dz, face[0], face[1], face[2], mat, pat);
    });
  }
  function box(c, h, mat, pat) {
    const planes = [], q = [];
    for (let a = 0; a < 3; a++) for (const s of [-1, 1]) {
      const p = [0, 0, 0, s * c[a] + h[a]];
      p[a] = s; planes.push(p);
    }
    for (const u of [-1, 1]) for (const v of [-1, 1]) for (const w of [-1, 1]) q.push([c[0] + u * h[0], c[1] + v * h[1], c[2] + w * h[2]]);
    convex(planes, q, mat, pat);
  }
  // 凸多角形の板。axis は厚み方向（0=x,1=y,2=z）、pts は残り2軸の座標
  function slab(axis, t0, t1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, planes = [], q = [];
    const mu = pts.reduce((s, p) => s + p[0], 0) / pts.length, mv = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    pts.forEach((p, i) => {
      const n = pts[(i + 1) % pts.length];
      let a = n[1] - p[1], b = p[0] - n[0];
      const l = Math.hypot(a, b) || 1;
      a /= l; b /= l;
      if (a * (mu - p[0]) + b * (mv - p[1]) > 0) { a = -a; b = -b; }
      const pl = [0, 0, 0, a * p[0] + b * p[1]];
      pl[u] = a; pl[v] = b; planes.push(pl);
      for (const t of [t0, t1]) { const c = [0, 0, 0]; c[axis] = t; c[u] = p[0]; c[v] = p[1]; q.push(c); }
    });
    const top = [0, 0, 0, t1], bot = [0, 0, 0, -t0];
    top[axis] = 1; bot[axis] = -1;
    planes.push(top, bot);
    convex(planes, q, mat, pat);
  }
  // 点列に沿って球を並べる（手足・しっぽ・ひも）
  function chain(pts, r0, r1, mat, pat) {
    const seg = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); total += l; }
    const n = Math.max(1, Math.ceil(total / Math.max(0.8, Math.min(r0, r1) * 0.7)));
    group(() => {
      for (let j = 0; j <= n; j++) {
        let d = total * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r, mat, pat);
      }
    });
  }
  // 楕円体の表面上の点（目や鼻を置く）
  function surf(c, r, u) {
    const l = Math.hypot(u[0], u[1], u[2]);
    return [c[0] + r[0] * u[0] / l, c[1] + r[1] * u[1] / l, c[2] + r[2] * u[2] / l];
  }

  // ---- 表面の小さなドット絵・線・きらめき ----
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) {
    const s = screen(p);
    marks.push(() => {
      const w = rows[0].length, X = Math.round(s[0] - w / 2) + dx, Y = Math.round(s[1] - rows.length / 2) + dy;
      rows.forEach((row, j) => {
        for (let i = 0; i < w; i++) {
          const k = (Y + j) * size + X + i;
          if (row[i] !== "." && col[k] && dep[k] <= s[2] + tol) put(X + i, Y + j, pal[row[i]]);
        }
      });
    });
  }
  function line(p, q, c, tol = 3) {
    const a = screen(p), b = screen(q);
    marks.push(() => {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) {
        const x = Math.floor(a[0] + (b[0] - a[0]) * i / n), y = Math.floor(a[1] + (b[1] - a[1]) * i / n), k = y * size + x;
        if (!col[k] || dep[k] <= a[2] + (b[2] - a[2]) * i / n + tol) put(x, y, c);
      }
    });
  }
  // 画面座標のきらめき（r=1〜3の十字）
  function spark(x, y, r, c) {
    if (r < 1) return;
    marks.push(() => {
      for (let k = 1; k <= r + 1; k++) for (const d of [[k, 0], [-k, 0], [0, k], [0, -k]]) if (k > r && !buf[(y + d[1]) * size + x + d[0]]) put(x + d[0], y + d[1], INK);
      put(x, y, WHITE);
      for (let k = 1; k <= r; k++) for (const d of [[k, 0], [-k, 0], [0, k], [0, -k]]) put(x + d[0], y + d[1], k === r ? c : WHITE);
    });
  }
  function twinkle(t, start, x, y, c) {
    const u = (t - start + N) % N;
    if (u < 9) spark(x, y, [1, 1, 2, 3, 3, 2, 2, 1, 1][u], c);
  }

  // ペルシャ猫：ふわふわ長毛・青い瞳、ふさふさ尻尾をゆったり
  const white = ramp("#f4f1fb", 0.36), muz = ramp("#fffdfa", 0.18), pink = ramp("#f2a2b6", 0.3), blush = hx("#f5b4bd"), nose = hx("#e56f8e"), whisk = hx("#a99cc0");
  const EYE = [".KKK.", "KBWWK", "KBWKK", "KBKKK", "KBBBK", ".KKK."], PAL = { K: INK, W: WHITE, B: hx("#3fa7f0") };
  // 長毛：楕円体の表面に毛房を並べる
  function fluff(c, r, n, size, minz) {
    ell(c, r, white);
    for (let i = 0; i < n; i++) {
      const z = 1 - (i + 0.5) / n * 2, q = i * 2.39996, rr = Math.sqrt(1 - z * z);
      if (z < minz) continue;
      const u = [rr * Math.cos(q), rr * Math.sin(q), z];
      at([c[0] + u[0] * r[0] * 0.95, c[1] + u[1] * r[1] * 0.95, c[2] + u[2] * r[2] * 0.95], toward([u[0], u[1], u[2] - 0.55]), () => {
        ell([0, 0, 1], [size * 0.62, size * 0.62, size], white);
      });
    }
  }
  function build(t, a) {
    at([0, 0, 0], [0.58], () => {
      const w = Math.sin(a);
      // 大きな尻尾
      crisp(() => group(() => {
        const pts = [[-12, -6, 7], [-15, -14, 11], [-13 + w, -19 - w, 19], [-10 + w * 3, -20 - w * 2, 27], [-8 + w * 5, -17 - w * 3, 32]];
        const rad = [5, 6, 6.2, 5.4, 3.8];
        for (let i = 0; i < pts.length; i++) fluff(pts[i], [rad[i], rad[i], rad[i]], 20, 2.7, -0.9);
      }));
      const br = 1 + Math.sin(a * 2) * 0.02;
      group(() => fluff([-4, 0, 12.5], [13.5, 12.5 * br, 11.5 * br], 70, 3.4, -0.55));
      crisp(() => {
        group(() => fluff([5, 0, 13], [7.5, 9.5, 9], 28, 3.4, -0.7));
        for (const s of [1, -1]) ell([11.5, s * 5, 2.6], [4.6, 3.8, 2.8], muz);
      });
      crisp(() => at([7, 0, 29 + Math.sin(a * 2) * 0.6], [0.14, 0, Math.sin(a) * 0.07], () => {
        for (const s of [1, -1]) {
          at([-1, s * 8.4, 6.8], [0, 0, -s * 0.48], () => {
            cone(0, 0, 0, 9, 5.4, 0.8, white, (x, y, z, nx) => nx > 0.45 && z > 1 && z < 6 && Math.abs(y) < 3 - z * 0.3 ? pink : null);
          });
        }
        group(() => {
          fluff([-1, 0, -0.5], [10, 12.5, 10], 38, 2.9, -0.85);
          ell([1, 0, 0], [10.6, 12.6, 10.4], white);
          for (const s of [1, -1]) {
            at([2, s * 10.5, -4.5], toward([0.1, s, -0.45]), () => ell([0, 0, 1.5], [2.6, 2.6, 4.6], white));
            ell([9.4, s * 3, -4], [3.6, 3.8, 3], muz);
          }
        });
        const c = [1, 0, 0], r = [10.6, 12.6, 10.4];
        const u = (t % 48);
        const lid = u > 26 && u < 36;
        const half = u === 26 || u === 27 || u === 34 || u === 35;
        for (const s of [1, -1]) {
          const rows = half ? [".....", ".....", "KKKKK", "KBKKK", ".KKK.", "....."] : lid ? [".....", ".....", ".....", "K...K", ".KKK.", "....."] : EYE;
          stamp(surf(c, r, [0.88, s * 0.45, 0.06]), rows, PAL, 6);
          stamp(surf(c, r, [0.7, s * 0.66, -0.3]), ["BBB"], { B: blush }, 4);
          line([11, s * 9, -4.4], [9.4, s * 15, -4], whisk, 5);
        }
        stamp([13, 0, -2.2], ["NNN", ".N."], { N: nose }, 4);
        line([12.8, 0, -3.8], [12.4, 1.6, -5], INK, 3);
        line([12.8, 0, -3.8], [12.4, -1.6, -5], INK, 3);
      }));
    });
  }

  function render(t) {
    col.fill(0); buf.fill(0);
    nid = 0; gid = 0; strong = false; marks = [];
    F = frameOf([1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0, 0]);
    build(t, t / N * TAU);
    // 手前の部品との境目に影線、外周に濃い輪郭
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (!col[j]) continue;
          if (!col[i]) { c = INK; break; }
          if (oid[j] !== oid[i] && dep[j] > dep[i] + gap[j]) { c = rim[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (const m of marks) m();
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ani_persian_cat_iso;
},
function(){
const ani_border_collie_iso = (() => {
  // ボーダーコリー　12fps・48コマ（2:1アイソメ立体）
  // sx = OX + (x - y), sy = OY + (x + y) * 0.5 - z。
  // 画面の各点から視線(1,1,1)上の立体を調べ、面の向きで上・左・右の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 43, OY = 66, K = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const area = size * size;
  const col = new Uint32Array(area), rim = new Uint32Array(area), buf = new Uint32Array(area);
  const dep = new Float32Array(area), gap = new Float32Array(area);
  const oid = new Uint16Array(area);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function split(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function hx(h) { const c = split(h); return pack(c[0], c[1], c[2]); }
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, deep = 0.5) {
    const b = split(h);
    const mix = (t, k) => pack(...b.map((v, i) => Math.round(v + (t[i] - v) * k)));
    const D = [54, 20, 70], W = [255, 250, 236];
    return [mix(D, deep), mix(D, deep * 0.5), mix(D, 0), mix(W, 0.3), mix(W, 0.62)];
  }
  const INK = hx("#251728"), WHITE = hx("#ffffff");

  // ---- 座標系（部品ごとの向き） ----
  let F, nid = 0, gid = 0, strong = false, bias = 0, marks = [];
  function frameOf(m, t) {
    const L0 = -0.2, L1 = 0.5, L2 = 0.84;
    return {
      m, t,
      dx: m[0] + m[3] + m[6], dy: m[1] + m[4] + m[7], dz: m[2] + m[5] + m[8],
      ox: -(m[0] * t[0] + m[3] * t[1] + m[6] * t[2]), oy: -(m[1] * t[0] + m[4] * t[1] + m[7] * t[2]), oz: -(m[2] * t[0] + m[5] * t[1] + m[8] * t[2]),
      ax: (m[0] - m[3]) * 0.5, ay: (m[1] - m[4]) * 0.5, az: (m[2] - m[5]) * 0.5,
      bx: m[0] + m[3], by: m[1] + m[4], bz: m[2] + m[5],
      lx: m[0] * L0 + m[3] * L1 + m[6] * L2, ly: m[1] * L0 + m[4] * L1 + m[7] * L2, lz: m[2] * L0 + m[5] * L1 + m[8] * L2
    };
  }
  function world(p) {
    const m = F.m, t = F.t;
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  function screen(p) {
    const w = world(p);
    return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  // p を原点にして [向き, 仰角, ひねり] を与えた座標系で描く
  function at(p, rot, fn) {
    const old = F, a = rot[0] || 0, b = rot[1] || 0, c = rot[2] || 0;
    const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c);
    const R = mul(mul([ca, -sa, 0, sa, ca, 0, 0, 0, 1], [cb, 0, -sb, 0, 1, 0, sb, 0, cb]), [1, 0, 0, 0, cc, -sc, 0, sc, cc]);
    F = frameOf(mul(old.m, R), world(p));
    fn();
    F = old;
  }
  function toward(n) { return [Math.atan2(n[1], n[0]), Math.asin(n[2] / Math.hypot(n[0], n[1], n[2])) - Math.PI / 2]; }
  function group(fn) { const g = gid; if (!g) gid = ++nid; fn(); gid = g; }
  function crisp(fn) { const s = strong; strong = true; fn(); strong = s; }

  // ---- 立体 ----
  function paint(i, dv, x, y, z, nx, ny, nz, mat, pat) {
    const r = (pat && pat(x, y, z, nx, ny, nz)) || mat;
    const v = nx * F.lx + ny * F.ly + nz * F.lz + bias;
    col[i] = r[v > 0.9 ? 4 : v > 0.64 ? 3 : v > 0.14 ? 2 : v > -0.42 ? 1 : 0];
    rim[i] = r[0]; dep[i] = dv; oid[i] = gid || nid; gap[i] = strong ? 0.7 : 6;
  }
  // 楕円体。clip は [a,b,c,d] の配列で a*x+b*y+c*z<=d の側だけ残す
  function ell(c, r, mat, pat, clip) {
    if (!gid) nid++;
    const cx = c[0], cy = c[1], cz = c[2], rx = r[0], ry = r[1], rz = r[2], m = F.m, f = F;
    const s0 = screen(c);
    let hw = 0, hh = 0;
    for (let k = 0; k < 3; k++) {
      const u = (m[k] - m[3 + k]) * r[k], v = ((m[k] + m[3 + k]) * 0.5 - m[6 + k]) * r[k];
      hw += u * u; hh += v * v;
    }
    hw = Math.sqrt(hw) * K + 1; hh = Math.sqrt(hh) * K + 1;
    const ex = f.dx / rx, ey = f.dy / ry, ez = f.dz / rz, A = ex * ex + ey * ey + ez * ez;
    const x0 = Math.max(1, Math.floor(s0[0] - hw)), x1 = Math.min(size - 2, Math.ceil(s0[0] + hw));
    const y0 = Math.max(1, Math.floor(s0[1] - hh)), y1 = Math.min(size - 2, Math.ceil(s0[1] + hh));
    for (let j = y0; j <= y1; j++) {
      const sy = (j + 0.5 - OY) / K;
      for (let i = x0; i <= x1; i++) {
        const sx = (i + 0.5 - OX) / K;
        const ox = f.ox + f.ax * sx + f.bx * sy, oy = f.oy + f.ay * sx + f.by * sy, oz = f.oz + f.az * sx + f.bz * sy;
        const qx = (ox - cx) / rx, qy = (oy - cy) / ry, qz = (oz - cz) / rz;
        const B = qx * ex + qy * ey + qz * ez, D = B * B - A * (qx * qx + qy * qy + qz * qz - 1);
        if (D < 0) continue;
        const sq = Math.sqrt(D);
        let s = (sq - B) / A, face = null;
        if (clip) {
          let lo = (-sq - B) / A;
          for (const p of clip) {
            const den = p[0] * f.dx + p[1] * f.dy + p[2] * f.dz, num = p[3] - p[0] * ox - p[1] * oy - p[2] * oz;
            if (den > 1e-9) { if (num / den < s) { s = num / den; face = p; } }
            else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
            else if (num < 0) lo = 1e9;
          }
          if (s < lo) continue;
        }
        const k = j * size + i, dv = 2 * sy + 3 * s;
        if (col[k] && dv <= dep[k]) continue;
        const x = ox + s * f.dx, y = oy + s * f.dy, z = oz + s * f.dz;
        const nx = face ? face[0] : (x - cx) / (rx * rx), ny = face ? face[1] : (y - cy) / (ry * ry), nz = face ? face[2] : (z - cz) / (rz * rz);
        const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        paint(k, dv, x, y, z, nx / l, ny / l, nz / l, mat, pat);
      }
    }
  }
  function ball(p, r, mat, pat) { ell(p, [r, r, r], mat, pat); }
  function scan(corners, fn) {
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (const q of corners) {
      const s = screen(q);
      a = Math.min(a, s[0]); b = Math.max(b, s[0]); c = Math.min(c, s[1]); d = Math.max(d, s[1]);
    }
    for (let j = Math.max(1, Math.floor(c)); j <= Math.min(size - 2, Math.ceil(d)); j++) {
      const sy = (j + 0.5 - OY) / K;
      for (let i = Math.max(1, Math.floor(a)); i <= Math.min(size - 2, Math.ceil(b)); i++) {
        const sx = (i + 0.5 - OX) / K;
        fn(j * size + i, sy, F.ox + F.ax * sx + F.bx * sy, F.oy + F.ay * sx + F.by * sy, F.oz + F.az * sx + F.bz * sy);
      }
    }
  }
  // 軸がz方向の円すい台（r0は下、r1は上の半径）
  function cone(cx, cy, z0, z1, r0, r1, mat, pat) {
    if (!gid) nid++;
    const kk = (r1 - r0) / (z1 - z0), R = Math.max(r0, r1), q = [];
    for (const u of [-R, R]) for (const v of [-R, R]) q.push([cx + u, cy + v, z0], [cx + u, cy + v, z1]);
    const dx = F.dx, dy = F.dy, dz = F.dz, A = dx * dx + dy * dy - kk * kk * dz * dz;
    if (A < 1e-6) return;
    scan(q, (k, sy, ox, oy, oz) => {
      const ux = ox - cx, uy = oy - cy, w = r0 + kk * (oz - z0);
      const B = ux * dx + uy * dy - kk * dz * w, D = B * B - A * (ux * ux + uy * uy - w * w);
      if (D < 0) return;
      const sq = Math.sqrt(D);
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-6) { za = (z0 - oz) / dz; zb = (z1 - oz) / dz; if (za > zb) { const t = za; za = zb; zb = t; } }
      else if (oz < z0 || oz > z1) return;
      const sb = (sq - B) / A, lo = Math.max((-sq - B) / A, za), s = Math.min(sb, zb);
      if (s < lo) return;
      const dv = 2 * sy + 3 * s;
      if (col[k] && dv <= dep[k]) return;
      const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz;
      if (zb < sb) { paint(k, dv, x, y, z, 0, 0, dz > 0 ? 1 : -1, mat, pat); return; }
      const rr = r0 + kk * (z - z0), nx = x - cx, ny = y - cy, nz = -kk * rr;
      const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      bias = 0.14;
      paint(k, dv, x, y, z, nx / l, ny / l, nz / l, mat, pat);
      bias = 0;
    });
  }
  function convex(planes, corners, mat, pat) {
    if (!gid) nid++;
    scan(corners, (k, sy, ox, oy, oz) => {
      let lo = -1e9, hi = 1e9, face = null;
      for (const p of planes) {
        const den = p[0] * F.dx + p[1] * F.dy + p[2] * F.dz, num = p[3] - p[0] * ox - p[1] * oy - p[2] * oz;
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; face = p; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return;
      }
      if (!face || hi < lo) return;
      const dv = 2 * sy + 3 * hi;
      if (col[k] && dv <= dep[k]) return;
      paint(k, dv, ox + hi * F.dx, oy + hi * F.dy, oz + hi * F.dz, face[0], face[1], face[2], mat, pat);
    });
  }
  function box(c, h, mat, pat) {
    const planes = [], q = [];
    for (let a = 0; a < 3; a++) for (const s of [-1, 1]) {
      const p = [0, 0, 0, s * c[a] + h[a]];
      p[a] = s; planes.push(p);
    }
    for (const u of [-1, 1]) for (const v of [-1, 1]) for (const w of [-1, 1]) q.push([c[0] + u * h[0], c[1] + v * h[1], c[2] + w * h[2]]);
    convex(planes, q, mat, pat);
  }
  // 凸多角形の板。axis は厚み方向（0=x,1=y,2=z）、pts は残り2軸の座標
  function slab(axis, t0, t1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, planes = [], q = [];
    const mu = pts.reduce((s, p) => s + p[0], 0) / pts.length, mv = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    pts.forEach((p, i) => {
      const n = pts[(i + 1) % pts.length];
      let a = n[1] - p[1], b = p[0] - n[0];
      const l = Math.hypot(a, b) || 1;
      a /= l; b /= l;
      if (a * (mu - p[0]) + b * (mv - p[1]) > 0) { a = -a; b = -b; }
      const pl = [0, 0, 0, a * p[0] + b * p[1]];
      pl[u] = a; pl[v] = b; planes.push(pl);
      for (const t of [t0, t1]) { const c = [0, 0, 0]; c[axis] = t; c[u] = p[0]; c[v] = p[1]; q.push(c); }
    });
    const top = [0, 0, 0, t1], bot = [0, 0, 0, -t0];
    top[axis] = 1; bot[axis] = -1;
    planes.push(top, bot);
    convex(planes, q, mat, pat);
  }
  // 点列に沿って球を並べる（手足・しっぽ・ひも）
  function chain(pts, r0, r1, mat, pat) {
    const seg = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); total += l; }
    const n = Math.max(1, Math.ceil(total / Math.max(0.8, Math.min(r0, r1) * 0.7)));
    group(() => {
      for (let j = 0; j <= n; j++) {
        let d = total * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r, mat, pat);
      }
    });
  }
  // 楕円体の表面上の点（目や鼻を置く）
  function surf(c, r, u) {
    const l = Math.hypot(u[0], u[1], u[2]);
    return [c[0] + r[0] * u[0] / l, c[1] + r[1] * u[1] / l, c[2] + r[2] * u[2] / l];
  }

  // ---- 表面の小さなドット絵・線・きらめき ----
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) {
    const s = screen(p);
    marks.push(() => {
      const w = rows[0].length, X = Math.round(s[0] - w / 2) + dx, Y = Math.round(s[1] - rows.length / 2) + dy;
      rows.forEach((row, j) => {
        for (let i = 0; i < w; i++) {
          const k = (Y + j) * size + X + i;
          if (row[i] !== "." && col[k] && dep[k] <= s[2] + tol) put(X + i, Y + j, pal[row[i]]);
        }
      });
    });
  }
  function line(p, q, c, tol = 3) {
    const a = screen(p), b = screen(q);
    marks.push(() => {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) {
        const x = Math.floor(a[0] + (b[0] - a[0]) * i / n), y = Math.floor(a[1] + (b[1] - a[1]) * i / n), k = y * size + x;
        if (!col[k] || dep[k] <= a[2] + (b[2] - a[2]) * i / n + tol) put(x, y, c);
      }
    });
  }
  // 画面座標のきらめき（r=1〜3の十字）
  function spark(x, y, r, c) {
    if (r < 1) return;
    marks.push(() => {
      for (let k = 1; k <= r + 1; k++) for (const d of [[k, 0], [-k, 0], [0, k], [0, -k]]) if (k > r && !buf[(y + d[1]) * size + x + d[0]]) put(x + d[0], y + d[1], INK);
      put(x, y, WHITE);
      for (let k = 1; k <= r; k++) for (const d of [[k, 0], [-k, 0], [0, k], [0, -k]]) put(x + d[0], y + d[1], k === r ? c : WHITE);
    });
  }
  function twinkle(t, start, x, y, c) {
    const u = (t - start + N) % N;
    if (u < 9) spark(x, y, [1, 1, 2, 3, 3, 2, 2, 1, 1][u], c);
  }

  // ボーダーコリー：黒白ツートン、耳をピンと立てて尻尾を振り弾む
  const black = ramp("#4b4056", 0.52), white = ramp("#fbf7f4", 0.32), pink = ramp("#d98a96", 0.4), tongue = ramp("#f4627c", 0.4), nose = ramp("#2e2030", 0.4);
  const EYE = [".KKK.", "KWWAK", "KAKKK", "KAAKK", ".KKK."], PAL = { K: INK, W: WHITE, A: hx("#f0a524") };
  function build(t, a) {
    const hop = Math.abs(Math.sin(a * 3)) * 2;
    at([0, 0, 0], [0.04], () => {
      [[7, 5.6, 1], [7, -5.6, -1], [-12, 6, -1], [-12, -6, 1]].forEach(l => {
        const up = Math.max(0, Math.sin(a * 3) * l[2]) * 2.2, back = l[0] < 0;
        const knee = back ? [l[0] - 2.5, l[1], 9 + up] : [l[0] + 0.3, l[1], 9 + up];
        chain([[l[0], l[1], 18 + hop], knee, [l[0], l[1], 3.2 + up]], back ? 4 : 3.4, 2.7, black, (x, y, z) => z < 8.5 + up ? white : null);
        ell([l[0] + 1.6, l[1], 2.3 + up], [3.9, 3.1, 2.3], white);
      });
      group(() => {
        ell([-4, 0, 20 + hop], [13.5, 9.4, 9.2], black, (x, y, z) => x > 3 + Math.abs(y) * 0.2 || z < 14 + hop ? white : null);
        ell([5, 0, 22 + hop], [7.5, 8.6, 9.5], white, (x, y, z) => x < 4.5 && z > 22 + hop ? black : null);
      });
      // ふさふさの尻尾（先端が白）
      const w = Math.sin(a * 6);
      crisp(() => at([-15, 0, 23 + hop], [w * 0.4, 0, w * 0.32], () => {
        chain([[0, 0, 0], [-7, 0, 3], [-9.5, 0, 10], [-8, 0, 16]], 3.4, 4.4, black, (x, y, z) => z > 11 ? white : null);
      }));
      crisp(() => at([10, 0, 34 + hop * 1.2], [0.7, 0, Math.sin(a * 2) * 0.07], () => {
        for (const s of [1, -1]) {
          at([-2, s * 7, 6], [0, 0.05, -s * 0.38], () => {
            group(() => {
              cone(0, 0, 0, 10, 5.2, 1.6, black, (x, y, z, nx) => nx > 0.45 && z > 1.5 && z < 8 && Math.abs(y) < 3.2 - z * 0.25 ? pink : null);
              const fold = Math.sin(a * 3 - 1) * 0.7;
              chain([[0, 0, 10], [2.6, s * 0.6, 10.6 - fold]], 1.8, 1.2, black);
            });
          });
        }
        group(() => {
          ell([0, 0, 0], [10.2, 10.8, 10], black, (x, y, z) => {
            if (x > 3 && Math.abs(y) < 1.4 + Math.max(0, -z) * 0.55) return white;
            return z < -5 ? white : null;
          });
          ell([8.6, 0, -4], [6.4, 5.4, 4.4], white);
        });
        ell([12.4, 0, -7.8 - Math.abs(Math.sin(a * 6)) * 0.8], [2.4, 2.3, 2.2], tongue);
        crisp(() => ell([15, 0, -2.6], [2, 2.6, 1.8], nose));
        line([15, 0, -4.6], [14.2, 0, -6.2], INK, 3);
        const blink = t > 33 && t < 37;
        for (const s of [1, -1]) {
          stamp(surf([0, 0, 0], [10.2, 10.8, 10], [0.86, s * 0.48, 0.16]), blink ? ["....", "....", "WWWW", "...."] : EYE, PAL, 6);
        }
      }));
    });
  }

  function render(t) {
    col.fill(0); buf.fill(0);
    nid = 0; gid = 0; strong = false; marks = [];
    F = frameOf([1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0, 0]);
    build(t, t / N * TAU);
    // 手前の部品との境目に影線、外周に濃い輪郭
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (!col[j]) continue;
          if (!col[i]) { c = INK; break; }
          if (oid[j] !== oid[i] && dep[j] > dep[i] + gap[j]) { c = rim[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (const m of marks) m();
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ani_border_collie_iso;
},
function(){
const ani_french_poodle_iso = (() => {
  // 白いプードル　12fps・48コマ（2:1アイソメ立体）
  // sx = OX + (x - y), sy = OY + (x + y) * 0.5 - z。
  // 画面の各点から視線(1,1,1)上の立体を調べ、面の向きで上・左・右の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 41, OY = 65, K = 1;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const area = size * size;
  const col = new Uint32Array(area), rim = new Uint32Array(area), buf = new Uint32Array(area);
  const dep = new Float32Array(area), gap = new Float32Array(area);
  const oid = new Uint16Array(area);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function split(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function hx(h) { const c = split(h); return pack(c[0], c[1], c[2]); }
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, deep = 0.5) {
    const b = split(h);
    const mix = (t, k) => pack(...b.map((v, i) => Math.round(v + (t[i] - v) * k)));
    const D = [54, 20, 70], W = [255, 250, 236];
    return [mix(D, deep), mix(D, deep * 0.5), mix(D, 0), mix(W, 0.3), mix(W, 0.62)];
  }
  const INK = hx("#251728"), WHITE = hx("#ffffff");

  // ---- 座標系（部品ごとの向き） ----
  let F, nid = 0, gid = 0, strong = false, bias = 0, marks = [];
  function frameOf(m, t) {
    const L0 = -0.2, L1 = 0.5, L2 = 0.84;
    return {
      m, t,
      dx: m[0] + m[3] + m[6], dy: m[1] + m[4] + m[7], dz: m[2] + m[5] + m[8],
      ox: -(m[0] * t[0] + m[3] * t[1] + m[6] * t[2]), oy: -(m[1] * t[0] + m[4] * t[1] + m[7] * t[2]), oz: -(m[2] * t[0] + m[5] * t[1] + m[8] * t[2]),
      ax: (m[0] - m[3]) * 0.5, ay: (m[1] - m[4]) * 0.5, az: (m[2] - m[5]) * 0.5,
      bx: m[0] + m[3], by: m[1] + m[4], bz: m[2] + m[5],
      lx: m[0] * L0 + m[3] * L1 + m[6] * L2, ly: m[1] * L0 + m[4] * L1 + m[7] * L2, lz: m[2] * L0 + m[5] * L1 + m[8] * L2
    };
  }
  function world(p) {
    const m = F.m, t = F.t;
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  function screen(p) {
    const w = world(p);
    return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  // p を原点にして [向き, 仰角, ひねり] を与えた座標系で描く
  function at(p, rot, fn) {
    const old = F, a = rot[0] || 0, b = rot[1] || 0, c = rot[2] || 0;
    const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c);
    const R = mul(mul([ca, -sa, 0, sa, ca, 0, 0, 0, 1], [cb, 0, -sb, 0, 1, 0, sb, 0, cb]), [1, 0, 0, 0, cc, -sc, 0, sc, cc]);
    F = frameOf(mul(old.m, R), world(p));
    fn();
    F = old;
  }
  function toward(n) { return [Math.atan2(n[1], n[0]), Math.asin(n[2] / Math.hypot(n[0], n[1], n[2])) - Math.PI / 2]; }
  function group(fn) { const g = gid; if (!g) gid = ++nid; fn(); gid = g; }
  function crisp(fn) { const s = strong; strong = true; fn(); strong = s; }

  // ---- 立体 ----
  function paint(i, dv, x, y, z, nx, ny, nz, mat, pat) {
    const r = (pat && pat(x, y, z, nx, ny, nz)) || mat;
    const v = nx * F.lx + ny * F.ly + nz * F.lz + bias;
    col[i] = r[v > 0.9 ? 4 : v > 0.64 ? 3 : v > 0.14 ? 2 : v > -0.42 ? 1 : 0];
    rim[i] = r[0]; dep[i] = dv; oid[i] = gid || nid; gap[i] = strong ? 0.7 : 6;
  }
  // 楕円体。clip は [a,b,c,d] の配列で a*x+b*y+c*z<=d の側だけ残す
  function ell(c, r, mat, pat, clip) {
    if (!gid) nid++;
    const cx = c[0], cy = c[1], cz = c[2], rx = r[0], ry = r[1], rz = r[2], m = F.m, f = F;
    const s0 = screen(c);
    let hw = 0, hh = 0;
    for (let k = 0; k < 3; k++) {
      const u = (m[k] - m[3 + k]) * r[k], v = ((m[k] + m[3 + k]) * 0.5 - m[6 + k]) * r[k];
      hw += u * u; hh += v * v;
    }
    hw = Math.sqrt(hw) * K + 1; hh = Math.sqrt(hh) * K + 1;
    const ex = f.dx / rx, ey = f.dy / ry, ez = f.dz / rz, A = ex * ex + ey * ey + ez * ez;
    const x0 = Math.max(1, Math.floor(s0[0] - hw)), x1 = Math.min(size - 2, Math.ceil(s0[0] + hw));
    const y0 = Math.max(1, Math.floor(s0[1] - hh)), y1 = Math.min(size - 2, Math.ceil(s0[1] + hh));
    for (let j = y0; j <= y1; j++) {
      const sy = (j + 0.5 - OY) / K;
      for (let i = x0; i <= x1; i++) {
        const sx = (i + 0.5 - OX) / K;
        const ox = f.ox + f.ax * sx + f.bx * sy, oy = f.oy + f.ay * sx + f.by * sy, oz = f.oz + f.az * sx + f.bz * sy;
        const qx = (ox - cx) / rx, qy = (oy - cy) / ry, qz = (oz - cz) / rz;
        const B = qx * ex + qy * ey + qz * ez, D = B * B - A * (qx * qx + qy * qy + qz * qz - 1);
        if (D < 0) continue;
        const sq = Math.sqrt(D);
        let s = (sq - B) / A, face = null;
        if (clip) {
          let lo = (-sq - B) / A;
          for (const p of clip) {
            const den = p[0] * f.dx + p[1] * f.dy + p[2] * f.dz, num = p[3] - p[0] * ox - p[1] * oy - p[2] * oz;
            if (den > 1e-9) { if (num / den < s) { s = num / den; face = p; } }
            else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
            else if (num < 0) lo = 1e9;
          }
          if (s < lo) continue;
        }
        const k = j * size + i, dv = 2 * sy + 3 * s;
        if (col[k] && dv <= dep[k]) continue;
        const x = ox + s * f.dx, y = oy + s * f.dy, z = oz + s * f.dz;
        const nx = face ? face[0] : (x - cx) / (rx * rx), ny = face ? face[1] : (y - cy) / (ry * ry), nz = face ? face[2] : (z - cz) / (rz * rz);
        const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        paint(k, dv, x, y, z, nx / l, ny / l, nz / l, mat, pat);
      }
    }
  }
  function ball(p, r, mat, pat) { ell(p, [r, r, r], mat, pat); }
  function scan(corners, fn) {
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (const q of corners) {
      const s = screen(q);
      a = Math.min(a, s[0]); b = Math.max(b, s[0]); c = Math.min(c, s[1]); d = Math.max(d, s[1]);
    }
    for (let j = Math.max(1, Math.floor(c)); j <= Math.min(size - 2, Math.ceil(d)); j++) {
      const sy = (j + 0.5 - OY) / K;
      for (let i = Math.max(1, Math.floor(a)); i <= Math.min(size - 2, Math.ceil(b)); i++) {
        const sx = (i + 0.5 - OX) / K;
        fn(j * size + i, sy, F.ox + F.ax * sx + F.bx * sy, F.oy + F.ay * sx + F.by * sy, F.oz + F.az * sx + F.bz * sy);
      }
    }
  }
  // 軸がz方向の円すい台（r0は下、r1は上の半径）
  function cone(cx, cy, z0, z1, r0, r1, mat, pat) {
    if (!gid) nid++;
    const kk = (r1 - r0) / (z1 - z0), R = Math.max(r0, r1), q = [];
    for (const u of [-R, R]) for (const v of [-R, R]) q.push([cx + u, cy + v, z0], [cx + u, cy + v, z1]);
    const dx = F.dx, dy = F.dy, dz = F.dz, A = dx * dx + dy * dy - kk * kk * dz * dz;
    if (A < 1e-6) return;
    scan(q, (k, sy, ox, oy, oz) => {
      const ux = ox - cx, uy = oy - cy, w = r0 + kk * (oz - z0);
      const B = ux * dx + uy * dy - kk * dz * w, D = B * B - A * (ux * ux + uy * uy - w * w);
      if (D < 0) return;
      const sq = Math.sqrt(D);
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-6) { za = (z0 - oz) / dz; zb = (z1 - oz) / dz; if (za > zb) { const t = za; za = zb; zb = t; } }
      else if (oz < z0 || oz > z1) return;
      const sb = (sq - B) / A, lo = Math.max((-sq - B) / A, za), s = Math.min(sb, zb);
      if (s < lo) return;
      const dv = 2 * sy + 3 * s;
      if (col[k] && dv <= dep[k]) return;
      const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz;
      if (zb < sb) { paint(k, dv, x, y, z, 0, 0, dz > 0 ? 1 : -1, mat, pat); return; }
      const rr = r0 + kk * (z - z0), nx = x - cx, ny = y - cy, nz = -kk * rr;
      const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      bias = 0.14;
      paint(k, dv, x, y, z, nx / l, ny / l, nz / l, mat, pat);
      bias = 0;
    });
  }
  function convex(planes, corners, mat, pat) {
    if (!gid) nid++;
    scan(corners, (k, sy, ox, oy, oz) => {
      let lo = -1e9, hi = 1e9, face = null;
      for (const p of planes) {
        const den = p[0] * F.dx + p[1] * F.dy + p[2] * F.dz, num = p[3] - p[0] * ox - p[1] * oy - p[2] * oz;
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; face = p; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return;
      }
      if (!face || hi < lo) return;
      const dv = 2 * sy + 3 * hi;
      if (col[k] && dv <= dep[k]) return;
      paint(k, dv, ox + hi * F.dx, oy + hi * F.dy, oz + hi * F.dz, face[0], face[1], face[2], mat, pat);
    });
  }
  function box(c, h, mat, pat) {
    const planes = [], q = [];
    for (let a = 0; a < 3; a++) for (const s of [-1, 1]) {
      const p = [0, 0, 0, s * c[a] + h[a]];
      p[a] = s; planes.push(p);
    }
    for (const u of [-1, 1]) for (const v of [-1, 1]) for (const w of [-1, 1]) q.push([c[0] + u * h[0], c[1] + v * h[1], c[2] + w * h[2]]);
    convex(planes, q, mat, pat);
  }
  // 凸多角形の板。axis は厚み方向（0=x,1=y,2=z）、pts は残り2軸の座標
  function slab(axis, t0, t1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, planes = [], q = [];
    const mu = pts.reduce((s, p) => s + p[0], 0) / pts.length, mv = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    pts.forEach((p, i) => {
      const n = pts[(i + 1) % pts.length];
      let a = n[1] - p[1], b = p[0] - n[0];
      const l = Math.hypot(a, b) || 1;
      a /= l; b /= l;
      if (a * (mu - p[0]) + b * (mv - p[1]) > 0) { a = -a; b = -b; }
      const pl = [0, 0, 0, a * p[0] + b * p[1]];
      pl[u] = a; pl[v] = b; planes.push(pl);
      for (const t of [t0, t1]) { const c = [0, 0, 0]; c[axis] = t; c[u] = p[0]; c[v] = p[1]; q.push(c); }
    });
    const top = [0, 0, 0, t1], bot = [0, 0, 0, -t0];
    top[axis] = 1; bot[axis] = -1;
    planes.push(top, bot);
    convex(planes, q, mat, pat);
  }
  // 点列に沿って球を並べる（手足・しっぽ・ひも）
  function chain(pts, r0, r1, mat, pat) {
    const seg = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); seg.push(l); total += l; }
    const n = Math.max(1, Math.ceil(total / Math.max(0.8, Math.min(r0, r1) * 0.7)));
    group(() => {
      for (let j = 0; j <= n; j++) {
        let d = total * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r, mat, pat);
      }
    });
  }
  // 楕円体の表面上の点（目や鼻を置く）
  function surf(c, r, u) {
    const l = Math.hypot(u[0], u[1], u[2]);
    return [c[0] + r[0] * u[0] / l, c[1] + r[1] * u[1] / l, c[2] + r[2] * u[2] / l];
  }

  // ---- 表面の小さなドット絵・線・きらめき ----
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) {
    const s = screen(p);
    marks.push(() => {
      const w = rows[0].length, X = Math.round(s[0] - w / 2) + dx, Y = Math.round(s[1] - rows.length / 2) + dy;
      rows.forEach((row, j) => {
        for (let i = 0; i < w; i++) {
          const k = (Y + j) * size + X + i;
          if (row[i] !== "." && col[k] && dep[k] <= s[2] + tol) put(X + i, Y + j, pal[row[i]]);
        }
      });
    });
  }
  function line(p, q, c, tol = 3) {
    const a = screen(p), b = screen(q);
    marks.push(() => {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) {
        const x = Math.floor(a[0] + (b[0] - a[0]) * i / n), y = Math.floor(a[1] + (b[1] - a[1]) * i / n), k = y * size + x;
        if (!col[k] || dep[k] <= a[2] + (b[2] - a[2]) * i / n + tol) put(x, y, c);
      }
    });
  }
  // 画面座標のきらめき（r=1〜3の十字）
  function spark(x, y, r, c) {
    if (r < 1) return;
    marks.push(() => {
      for (let k = 1; k <= r + 1; k++) for (const d of [[k, 0], [-k, 0], [0, k], [0, -k]]) if (k > r && !buf[(y + d[1]) * size + x + d[0]]) put(x + d[0], y + d[1], INK);
      put(x, y, WHITE);
      for (let k = 1; k <= r; k++) for (const d of [[k, 0], [-k, 0], [0, k], [0, -k]]) put(x + d[0], y + d[1], k === r ? c : WHITE);
    });
  }
  function twinkle(t, start, x, y, c) {
    const u = (t - start + N) % N;
    if (u < 9) spark(x, y, [1, 1, 2, 3, 3, 2, 2, 1, 1][u], c);
  }

  // 白いプードル：もこもこ巻き毛と赤いリボン、ポンポン尻尾をぷりぷり
  const curl = ramp("#f7f2fa", 0.36), skin = ramp("#f8e4e4", 0.3), red = ramp("#e8303e", 0.5), nose = ramp("#33222f", 0.4), collar = ramp("#e8303e", 0.5), gold = ramp("#ffc83c", 0.4), blush = hx("#f5a8b0");
  // 巻き毛のポンポン
  function pom(c, r, n) {
    group(() => {
      ball(c, r * 0.86, curl);
      for (let i = 0; i < n; i++) {
        const z = 1 - (i + 0.5) / n * 2, q = i * 2.39996, rr = Math.sqrt(1 - z * z);
        ball([c[0] + Math.cos(q) * rr * r * 0.74, c[1] + Math.sin(q) * rr * r * 0.74, c[2] + z * r * 0.74], r * 0.36, curl);
      }
    });
  }
  function build(t, a) {
    const hop = Math.abs(Math.sin(a * 3)) * 1.4;
    at([0, 0, 0], [0.22], () => {
      // 軽やかに足踏み
      [[6, 5.5, 1], [6, -5.5, -1], [-11, 5.5, -1], [-11, -5.5, 1]].forEach(l => {
        const up = Math.max(0, Math.sin(a * 3) * l[2]) * 3.2;
        chain([[l[0], l[1], 17 + hop], [l[0], l[1], 4 + up]], 2, 1.7, skin);
        pom([l[0] + 0.5, l[1], 5.4 + up], 3.9, 16);
        ell([l[0] + 2.2, l[1], 1.8 + up], [2.8, 2.2, 1.7], skin);
      });
      ell([-4, 0, 19 + hop], [10, 6, 5.4], skin);
      pom([-11.5, 0, 21 + hop], 8, 40);
      pom([3, 0, 22 + hop], 10.2, 52);
      const w = Math.sin(a * 6);
      crisp(() => at([-16, 0, 25 + hop], [w * 0.5, 0, w * 0.45], () => {
        chain([[0, 0, 0], [-4, 0, 8]], 1.6, 1.4, skin);
        pom([-5.2, 0, 11.5], 5.2, 24);
      }));
      crisp(() => at([9, 0, 36 + hop * 1.3], [0.4, 0, Math.sin(a * 2) * 0.08], () => {
        const swing = Math.sin(a * 3 - 0.8) * 1.2;
        for (const s of [1, -1]) pom([-2.5, s * (9 + swing * 0.3), -3.5 + swing * 0.5 * s], 5.4, 24);
        group(() => {
          ell([0, 0, 0], [8, 8, 8], curl);
          ell([8, 0, -2.6], [5.6, 3.9, 3.4], skin);
        });
        crisp(() => ball([13.6, 0, -1.6], 1.8, nose));
        crisp(() => pom([-1, 0, 9.5], 6.4, 32));
        // 赤いリボン
        crisp(() => {
          for (const s of [1, -1]) at([4.6, 6.6 + s * 3.4, 8.2], [0, 0, s * (0.4 + Math.sin(a * 3) * 0.1)], () => ell([0, 0, 0], [1.8, 3.8, 2.8], red));
          ball([5.8, 6.6, 8], 2, red);
        });
        const blink = t > 20 && t < 24;
        for (const s of [1, -1]) {
          stamp(surf([0, 0, 0], [8, 8, 8], [0.86, s * 0.5, 0.14]), blink ? ["...", "...", "KKK"] : ["KK.", "KWK", "KKK", ".K."], { K: INK, W: WHITE }, 6);
          stamp(surf([0, 0, 0], [8, 8, 8], [0.7, s * 0.7, -0.22]), ["BB"], { B: blush }, 4);
        }
        line([12.6, 0, -3.6], [11.6, 0, -5], INK, 3);
      }));
      crisp(() => group(() => {
        for (let i = 0; i < 18; i++) {
          const q = i * TAU / 18;
          ball([7.6 + Math.cos(q) * 1, Math.cos(q) * 0 + Math.sin(q) * 6.4, 29.4 + hop + Math.cos(q) * 2.4], 1.3, collar);
        }
        ball([11.2, 0, 27 + hop], 1.9, gold);
      }));
    });
  }

  function render(t) {
    col.fill(0); buf.fill(0);
    nid = 0; gid = 0; strong = false; marks = [];
    F = frameOf([1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0, 0]);
    build(t, t / N * TAU);
    // 手前の部品との境目に影線、外周に濃い輪郭
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (!col[j]) continue;
          if (!col[i]) { c = INK; break; }
          if (oid[j] !== oid[i] && dep[j] > dep[i] + gap[j]) { c = rim[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (const m of marks) m();
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ani_french_poodle_iso;
}
]);
