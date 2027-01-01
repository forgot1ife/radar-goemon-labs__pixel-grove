window.pixelBatch("9731-iso",[
function(){
const ani_hedgehog_cute_iso = (() => {
  // 丸いハリネズミ　12fps・48コマ（2:1アイソメ立体）
  // sx = OX + (x - y), sy = OY + (x + y) * 0.5 - z。
  // 画面の各点から視線(1,1,1)上の立体を調べ、面の向きで上・左・右の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 41, OY = 55, K = 1;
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

  // 丸いハリネズミ：針毛の背中、鼻先をひくひくさせてトコトコ
  const spine = ramp("#8a5a34", 0.56), tip = ramp("#e9c99a", 0.42), under = ramp("#5e3a28", 0.5), face = ramp("#fbe6c6", 0.32), pink = ramp("#f0a294", 0.38), nose = ramp("#3a2530", 0.4), blush = hx("#f5a292");
  function build(t, a) {
    const bob = Math.abs(Math.sin(a * 4)) * 1.2;
    at([0, 0, 0], [0.1], () => {
      // 小さな足でトコトコ
      [[10, 10, 1], [10, -10, -1], [-10, 11.5, -1], [-10, -11.5, 1]].forEach(l => {
        const s = Math.sin(a * 4) * l[2], up = Math.max(0, s) * 2.4, fw = Math.cos(a * 4) * l[2] * 1.6;
        chain([[l[0], l[1], 7], [l[0] + fw, l[1], 3 + up]], 2.8, 2.5, pink);
        ell([l[0] + 2 + fw, l[1], 2.2 + up], [3.8, 2.8, 2], pink);
      });
      const c = [-3, 0, 15.5 + bob], r = [15, 13.5, 12.5];
      group(() => ell(c, r, spine, (x, y, z) => z < c[2] - 5 ? under : null));
      // 針毛
      const n = 120;
      for (let i = 0; i < n; i++) {
        const uz = 1 - (i + 0.5) / n * 1.45, q = i * 2.39996, rr = Math.sqrt(1 - uz * uz);
        const ux = rr * Math.cos(q), uy = rr * Math.sin(q);
        if (ux > 0.62 && uz < 0.7) continue;
        const d = [ux - 0.55, uy, uz + 0.1], len = 3.6 + (i % 3) * 0.6 + Math.sin(a * 4 + i) * 0.15;
        at([c[0] + ux * r[0] * 0.93, c[1] + uy * r[1] * 0.93, c[2] + uz * r[2] * 0.93], toward(d), () => {
          ell([0, 0, len * 0.5], [1.35, 1.35, len], spine, (x, y, z) => z > len * 0.95 ? tip : null);
        });
      }
      const sn = Math.sin(a * 8) * 0.55;
      crisp(() => at([10.5, 0, 12 + bob], [0.34, 0, 0], () => {
        group(() => {
          ell([0, 0, 0], [8.4, 9.6, 8.6], face);
          at([5.5, 0, -1.6], [0, 0.04, 0], () => {
            ell([2.6, 0, 0], [6.4, 4.4, 3.8], face);
            ell([7.6, 0, 0.4 + sn], [3, 2.4, 2.2], face);
          });
        });
        crisp(() => ball([15.8, 0, -0.6 + sn * 1.4], 2.2, nose));
        for (const s of [1, -1]) {
          crisp(() => at([-1, s * 7.6, 6.4], [0, 0, -s * 0.5], () => ell([0, 0, 0], [2, 3.6, 3.8], face, (x, y, z, nx) => nx > 0.6 && Math.abs(y) < 2.2 && Math.abs(z) < 2.4 ? pink : null)));
          const blink = t > 27 && t < 31;
          stamp(surf([0, 0, 0], [8.4, 9.6, 8.6], [0.84, s * 0.5, 0.22]), blink ? ["...", "...", "KKK", "..."] : [".K.", "KWK", "KKK", ".K."], { K: INK, W: WHITE }, 7);
          stamp(surf([0, 0, 0], [8.4, 9.6, 8.6], [0.72, s * 0.68, -0.14]), ["BBB"], { B: blush }, 4);
        }
        line([13.5, 0, -4.8], [11, 2.4, -5.8], INK, 4);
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
return ani_hedgehog_cute_iso;
},
function(){
const ani_ferret_playful_iso = (() => {
  // 白いフェレット　12fps・48コマ（2:1アイソメ立体）
  // sx = OX + (x - y), sy = OY + (x + y) * 0.5 - z。
  // 画面の各点から視線(1,1,1)上の立体を調べ、面の向きで上・左・右の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 41, OY = 62, K = 1;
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

  // 白いフェレット：しなやかに体をくねらせて、ぴょんと弾む
  const white = ramp("#f8f3f2", 0.36), cream = ramp("#efdfd2", 0.4), pink = ramp("#f29aaa", 0.35), nose = ramp("#ee6f8c", 0.45), blush = hx("#f6b0b8");
  function build(t, a) {
    const h = Math.max(0, Math.sin(a * 2)) * 6, arch = Math.cos(a * 2 + 0.5) * 3;
    at([0, 0, 0], [-0.08], () => {
      const hipZ = 10 + h * 0.6, shZ = 12 + h;
      // 尻尾
      const w = Math.sin(a * 2 - 1.2);
      crisp(() => chain([[-17, 0, hipZ + 1], [-25, -1, hipZ + 3 + w * 2], [-30, -3, hipZ + 12 + w * 3], [-27 + w * 3, -5, hipZ + 21 + w * 2]], 4.4, 2.6, cream));
      // 後ろ足・前足
      for (const s of [1, -1]) {
        chain([[-14, s * 5.4, hipZ], [-10.5, s * 6.4, 6 + h * 0.3], [-13, s * 6.6, 2.6 + h * 0.15]], 4.4, 2.6, white);
        ell([-10.6, s * 6.6, 2.2 + h * 0.15], [4.4, 2.8, 2.1], pink);
        chain([[9, s * 4.8, shZ], [12, s * 5.4, 3 + h * 0.75]], 3.4, 2.5, white);
        ell([13.8, s * 5.4, 2.2 + h * 0.75], [3.8, 2.6, 2.1], pink);
      }
      // くねる胴
      group(() => chain([[-15, 0, hipZ + 2], [-9, 0, hipZ + 5 + arch], [-1, 0, (hipZ + shZ) / 2 + 6 + arch * 1.3], [6, 0, shZ + 4 + arch * 0.4], [10, 0, shZ + 2]], 8, 6.8, white));
      crisp(() => at([16, 0, shZ + 11], [0.66, 0, Math.sin(a * 2 + 1) * 0.14], () => {
        for (const s of [1, -1]) crisp(() => at([-1.5, s * 7, 6.2], [0, 0, -s * 0.4], () => {
          ell([0, 0, 0], [2.2, 4, 4], white, (x, y, z, nx) => nx > 0.55 && y * y + z * z < 6.5 ? pink : null);
        }));
        group(() => {
          ell([0, 0, 0], [9, 9.6, 8.2], white);
          ell([6.8, 0, -2.6], [5.6, 5, 3.8], white);
          chain([[-6, 0, -3], [-2, 0, -1]], 6.6, 7, white);
        });
        crisp(() => ell([12.3, 0, -1.4], [1.8, 2.4, 1.7], nose));
        const blink = t > 36 && t < 40;
        for (const s of [1, -1]) {
          stamp(surf([0, 0, 0], [9, 9.6, 8.2], [0.82, s * 0.52, 0.22]), blink ? ["...", "...", "KKK", "..."] : [".KK", "KWK", "KKK", "KK."], { K: INK, W: WHITE }, 7);
          stamp(surf([0, 0, 0], [9, 9.6, 8.2], [0.66, s * 0.72, -0.2]), ["BBB"], { B: blush }, 4);
        }
        line([12, 0, -3.4], [11.2, 1.8, -5], INK, 4);
        line([12, 0, -3.4], [11.2, -1.8, -5], INK, 4);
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
return ani_ferret_playful_iso;
},
function(){
const ani_guinea_pig_tri_iso = (() => {
  // 三色モルモット　12fps・48コマ（2:1アイソメ立体）
  // sx = OX + (x - y), sy = OY + (x + y) * 0.5 - z。
  // 画面の各点から視線(1,1,1)上の立体を調べ、面の向きで上・左・右の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 40, OY = 51, K = 1;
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

  // 三色モルモット：鼻をひくひくさせて葉っぱをもぐもぐ
  const white = ramp("#fbf4ec", 0.34), brown = ramp("#d27a2e", 0.48), black = ramp("#4d3a42", 0.5), pink = ramp("#f0a09c", 0.38);
  const leaf = ramp("#62b83c", 0.5), vein = hx("#c4ec80"), blush = hx("#f5a6a0"), nose = hx("#e46a80");
  const near = (x, y, z, c, r) => (x - c[0]) ** 2 + (y - c[1]) ** 2 + (z - c[2]) ** 2 < r * r;
  function build(t, a) {
    const chew = Math.sin(a * 8), br = Math.sin(a * 2) * 0.25;
    at([0, 0, 0], [0.06], () => {
      for (const s of [1, -1]) {
        ell([-13, s * 9, 2.4], [5, 3.4, 2.4], pink);
        ell([9, s * 7.4, 2.2], [3.8, 2.8, 2.2], pink);
      }
      group(() => ell([-6, 0, 14], [16.5, 13 + br, 12.5 + br], white, (x, y, z) => {
        if (near(x, y, z, [-21, 2, 18], 12)) return black;
        if (near(x, y, z, [-10, 13, 17], 9.5) || near(x, y, z, [-12, -10, 24], 10)) return brown;
        if (near(x, y, z, [-6, 8, 27], 7)) return black;
        return null;
      }));
      crisp(() => at([9, 0, 17 + chew * 0.4], [0.5, 0, 0], () => {
        group(() => {
          ell([0, 0, 0], [10.5, 11.5, 10.6], white, (x, y, z) => {
            const w = 2.2 + Math.max(0, -z + 1) * 0.6 + Math.max(0, x - 8);
            if (z > -3.5 && y > w) return brown;
            if (z > -2 && y < -w) return black;
            return null;
          });
          ell([7, 0, -3.2], [5.4, 6.4, 4.8], white);
        });
        for (const s of [1, -1]) {
          const flap = s > 0 && t > 10 && t < 16 ? 0.3 : 0;
          crisp(() => at([-2, s * 9.6, 6.4 + flap * 4], [0, 0, -s * (0.95 - flap)], () => {
            ell([0, 0, -0.5], [2.4, 3.6, 5], s > 0 ? brown : black, (x, y, z, nx) => nx > 0.55 && y * y / 5 + z * z / 9 < 1 ? pink : null);
          }));
          const blink = t > 40 && t < 44;
          stamp(surf([0, 0, 0], [10.5, 11.5, 10.6], [0.82, s * 0.52, 0.2]), blink ? ["....", "....", "WKKW", "...."] : [".KK.", "KWWK", "KKKK", ".KK."], { K: INK, W: WHITE }, 7);
          stamp(surf([0, 0, 0], [10.5, 11.5, 10.6], [0.66, s * 0.72, -0.16]), ["BBB"], { B: blush }, 4);
        }
        const tw = Math.sin(a * 6) > 0 ? 0.8 : 0;
        stamp([12.6, 0, -1.4 + tw], ["N.N", ".N."], { N: nose }, 5);
        line([12.3, 0, -2.8 + tw], [12.1, 0, -4.6], INK, 4);
        line([12.1, 0, -4.6 + chew * 0.6], [11.2, 2.2, -5.6], INK, 4);
      }));
      // もぐもぐ食べる葉っぱ
      crisp(() => at([22 + chew * 0.5, 5, 6 + chew * 0.6], [0.75, 0.16 + chew * 0.08, 0.34], () => {
        group(() => {
          ell([0, 0, 0], [5.4, 9, 2], leaf);
          chain([[0, 7, 0], [0, 12, 1.4]], 1.8, 0.8, leaf);
        });
        line([0, -7, 2.2], [0, 9, 2.2], vein, 3);
        for (const s of [1, -1]) for (const y of [-3, 2]) line([0, y, 2.2], [s * 3.4, y - 2.4, 1.8], vein, 3);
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
return ani_guinea_pig_tri_iso;
},
function(){
const ani_parakeet_yellow_iso = (() => {
  // 黄色いインコ　12fps・48コマ（2:1アイソメ立体）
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

  // 黄色いセキセイインコ：首をかしげて小さくぱたぱた
  const yellow = ramp("#ffd92a", 0.44), belly = ramp("#ffe95c", 0.36), wing = ramp("#f5bd14", 0.46), wingT = ramp("#e79c10", 0.48), white = ramp("#fdfbf2", 0.28);
  const beak = ramp("#f7a63c", 0.46), cere = ramp("#5c94e8", 0.4), foot = ramp("#e6989a", 0.42), wood = ramp("#a8703e", 0.5), bark = ramp("#7a4a2c", 0.5), leafc = ramp("#66b840", 0.5);
  function build(t, a) {
    const breathe = Math.sin(a * 2) * 0.4;
    const flapOn = t < 24 ? Math.abs(Math.sin(t / 24 * TAU * 2)) : 0;
    const tiltHead = t >= 24 ? Math.sin((t - 24) / 24 * Math.PI) : 0;
    // 止まり木
    crisp(() => chain([[9, -17, 7], [-2, 0, 7], [-6, 17, 7]], 3, 3, wood, (x, y, z) => ((Math.floor(y * 0.9 + 60) * 7 + Math.floor(z * 1.6)) % 9) === 0 ? bark : null));
    crisp(() => {
      at([10.5, -18, 9.5], [-0.8, 0.5, 0.5], () => ell([0, 0, 0], [5.4, 3, 1.4], leafc));
      at([-7, 18.5, 10], [2.2, 0.6, -0.4], () => ell([0, 0, 0], [4.6, 2.6, 1.3], leafc));
    });
    at([0, 0, 0], [0.34], () => {
      // 尾羽
      crisp(() => at([-4, 4, 18], [-0.95, 0.92 + Math.sin(a * 2) * 0.06, 0], () => {
        group(() => {
          ell([-13, 2.2, 0], [15, 2.8, 2.3], wingT);
          ell([-14, -2.2, 0], [16, 2.8, 2.3], wing);
        });
      }));
      crisp(() => at([0, 0, 23], [0, 0.92, 0], () => ell([0, 0, 0], [13.5, 10.5 + breathe * 0.4, 10.5 + breathe], yellow, (x, y, z) => z < -2 ? belly : null)));
      // 翼（肩を支点にぱたぱた）
      for (const s of [1, -1]) crisp(() => at([3, s * 9, 27.5], [-s * 0.08 * flapOn, 0.85, s * flapOn * 0.75], () => {
        group(() => {
          ell([-7, s * 1.6, 0], [10.5, 3, 6.6], wing, (x, y, z) => {
            const u = x + Math.abs(z) * 0.7;
            return ((Math.floor((u + 40) / 3.2)) % 2 && x < -4) ? wingT : null;
          });
          ell([-15, s * 1.2, -1], [6, 1.8, 2.8], wingT);
        });
      }));
      // 足
      for (const s of [1, -1]) {
        crisp(() => {
          chain([[1.5, s * 4.4, 14], [2.4, s * 4.4, 10.8]], 1.7, 1.6, foot);
          for (const d of [-1, 1]) chain([[2.4, s * 4.4 + d * 1.4, 10.8], [5.4, s * 4.4 + d * 1.8, 8.4]], 1.25, 1.1, foot);
        });
      }
      crisp(() => at([5, 0, 38 + breathe], [0.34, 0, tiltHead * 0.34], () => {
        const hr = [10, 10.4, 10];
        group(() => {
          ell([0, 0, 0], hr, yellow, (x, y, z) => {
            if (x > 3 && z < 0 && Math.abs(y) > 4.2 && z > -7.5) return white;
            return null;
          });
          chain([[-1, 0, 8.5], [1.5, 0, 12.5 + tiltHead]], 2.4, 1, yellow);
          chain([[-2, 1.6, 8.5], [-3, 2.5, 12]], 1.8, 0.8, yellow);
        });
        crisp(() => {
          ell([9.6, 0, 0.6], [2.6, 3.6, 2], cere);
          at([10.4, 0, -2.6], [0, -0.5, 0], () => {
            group(() => {
              ell([0, 0, 0], [2.8, 3.2, 3], beak);
              chain([[0.5, 0, -1.5], [0.2, 0, -4.2]], 2, 0.9, beak);
            });
          });
        });
        const blink = t > 43 && t < 47;
        for (const s of [1, -1]) {
          stamp(surf([0, 0, 0], hr, [0.8, s * 0.56, 0.22]), blink ? ["....", "....", "KKKK", "...."] : [".KK.", "KWKK", "KKKK", ".KK."], { K: INK, W: WHITE }, 7);
          stamp(surf([0, 0, 0], hr, [0.74, s * 0.56, -0.38]), ["VV", ".V"], { V: hx("#6a6ad8") }, 4);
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
return ani_parakeet_yellow_iso;
},
function(){
const ani_java_sparrow_white_iso = (() => {
  // 白文鳥　12fps・48コマ（2:1アイソメ立体）
  // sx = OX + (x - y), sy = OY + (x + y) * 0.5 - z。
  // 画面の各点から視線(1,1,1)上の立体を調べ、面の向きで上・左・右の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 35, OY = 59, K = 1;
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

  // 白文鳥：真っ赤なくちばし、もちもち膨らんで小刻みに揺れる
  const white = ramp("#fcf8fa", 0.34), shade = ramp("#e9e2f0", 0.4), red = ramp("#f0404e", 0.5), redD = ramp("#d42a44", 0.52), foot = ramp("#f79aa4", 0.42), ring = hx("#f0404e"), blush = hx("#f9bcc4");
  function build(t, a) {
    const puff = 0.5 - 0.5 * Math.cos(a * 2);
    const k = 1 + puff * 0.065;
    const sway = Math.sin(a * 6) * 0.055;
    const hop = Math.abs(Math.sin(a * 6)) * 0.6;
    at([0, 0, 0], [1.6], () => {
      for (const s of [1, -1]) {
        chain([[1, s * 6, 10], [2, s * 6.4, 2.6]], 1.6, 1.5, foot);
        for (const d of [-0.75, 0, 0.75]) chain([[2, s * 6.4, 2.2], [2 + Math.cos(d) * 6, s * 6.4 + Math.sin(d) * 6, 1.4]], 1.35, 1.1, foot);
      }
      at([0, 0, 0], [0, 0, sway], () => {
        // 尾羽
        crisp(() => at([-14, 0, 17 + hop], [0, 0.22 + Math.sin(a * 4) * 0.12, 0], () => {
          group(() => {
            ell([-7, 2.2, 0], [10, 2.8, 1.8], shade);
            ell([-7, -2.2, 0], [10, 2.8, 1.8], shade);
          });
        }));
        group(() => {
          ell([-3, 0, 19 + hop], [15 * k, 13.4 * k, 12.6 * k], white);
          ell([6.5, 0, 31.5 + hop * 1.4 + puff], [11 * k, 11.6 * k, 10.8], white);
        });
        // たたんだ翼
        for (const s of [1, -1]) crisp(() => at([-6, s * 12.4 * k, 20 + hop], [-s * 0.06, -0.14, s * 0.16 * Math.max(0, Math.sin(a * 6))], () => {
          group(() => {
            ell([0, 0, 0], [10.5, 2.8, 6.8], white);
            ell([-8, -s * 1.2, -1], [6.5, 1.8, 3], shade);
          });
        }));
        at([6.5, 0, 31.5 + hop * 1.4 + puff], [-0.62], () => {
          const hr = [11 * k, 11.6 * k, 10.8];
          crisp(() => group(() => {
            ell([11.8, 0, -1.6], [4.8, 4.6, 3.6], red);
            chain([[12, 0, -1.2], [18.4, 0, -2.6]], 3.3, 1.1, red);
            chain([[11, 0, -4.2], [15.4, 0, -4.6]], 2.4, 0.9, redD);
          }));
          line([11.5, 3.6, -2.6], [17, 1.2, -3.2], redD[0], 4);
          const blink = t > 17 && t < 21;
          for (const s of [1, -1]) {
            stamp(surf([0, 0, 0], hr, [0.76, s * 0.6, 0.24]), blink ? [".....", ".....", "RRRRR", ".....", "....."] : [".RRR.", "RKKKR", "RKWKR", "RKKKR", ".RRR."], { K: INK, W: WHITE, R: ring }, 7);
            stamp(surf([0, 0, 0], hr, [0.66, s * 0.72, -0.24]), ["BBB"], { B: blush }, 4);
          }
        });
      });
    });
    twinkle(t, 10, 18, 22, hx("#ff9ab0"));
    twinkle(t, 34, 62, 18, hx("#ffd45a"));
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
return ani_java_sparrow_white_iso;
},
function(){
const ani_goldfish_ryukin_iso = (() => {
  // 赤い金魚　12fps・48コマ（2:1アイソメ立体）
  // sx = OX + (x - y), sy = OY + (x + y) * 0.5 - z。
  // 画面の各点から視線(1,1,1)上の立体を調べ、面の向きで上・左・右の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 33, OY = 63, K = 0.81;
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

  // 琉金：こんもり赤い体とひらひらの白い尾びれ、泡と一緒に泳ぐ（K=0.81）
  const red = ramp("#f0432e", 0.52), back = ramp("#dc2a26", 0.54), belly = ramp("#ff8a4c", 0.42), white = ramp("#fff4f2", 0.3), pinkF = ramp("#ffb4ac", 0.34), deepF = ramp("#f8685a", 0.46);
  const bubble = hx("#3f9fe0"), bubbleL = hx("#bfe9ff");
  function ring(x, y, r) {
    marks.push(() => {
      for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
        const d = Math.sqrt(i * i + j * j);
        if (d <= r + (r > 1 ? 0.45 : 0.2) && d > r - 0.55) put(x + i, y + j, bubble);
        else if (d <= r - 0.55) put(x + i, y + j, bubbleL);
      }
      put(x - (r > 1 ? 1 : 0), y - (r > 1 ? 1 : 0), WHITE);
    });
  }
  function build(t, a) {
    const bob = Math.sin(a * 2) * 1.4;
    at([0, 0, 24 + bob], [2.02 + Math.sin(a * 2) * 0.06, 0.04 * Math.cos(a * 2), 0], () => {
      // 尾びれ：上下2枚の扇が波打つ
      crisp(() => group(() => {
        for (const lobe of [1, -1]) {
          for (let i = 0; i <= 8; i++) {
            const k = i / 8, wave = Math.sin(a * 4 - i * 0.65) * k * 6;
            for (let j = 0; j <= 4; j++) {
              const v = j / 4;
              const x = -11 - k * (17 + v * 4), z = 1 + lobe * (k * (3 + v * 17) + v * 1.5) - k * k * 5;
              ell([x, wave + lobe * v * 1.5, z], [3, 1.3, 2.7], white, () => (k < 0.3 ? deepF : k < 0.55 ? pinkF : j === 2 && i % 2 ? pinkF : null));
            }
          }
        }
      }));
      // 体（こぶのある丸い体）
      const scale = (x, y, z) => {
        if (z < -5.5 && x > -6) return belly;
        if (x < 6 && z > -4 && ((Math.floor(x / 3.6 + 20) + Math.floor(z / 3.2 + 20)) % 2) === 0 && ((Math.floor(x * 1.1 + z * 0.9 + 60)) % 4) === 0) return belly;
        return z > 8 ? back : null;
      };
      group(() => {
        ell([-1, 0, 1], [13.5, 10, 13], red, scale);
        ell([-3, 0, 8], [9, 7.5, 9], red, scale);
        ell([8.5, 0, -1], [10, 8.6, 9.2], red, scale);
        chain([[-9, 0, 1], [-15, 0, 0]], 6.4, 3.4, red);
      });
      // 背びれ
      crisp(() => group(() => {
        for (let i = 0; i <= 6; i++) {
          const k = i / 6;
          chain([[4 - i * 2.3, 0, 12 - k * k * 2], [-1 - i * 2.7, Math.sin(a * 4 - i * 0.6) * 1.6, 22 - k * 6]], 1.8, 1.1, deepF, (x, y, z) => z > 18.5 - k * 4 ? pinkF : null);
        }
      }));
      // 胸びれと腹びれ
      const flap = Math.sin(a * 4) * 0.4;
      for (const s of [1, -1]) {
        crisp(() => at([4, s * 8.4, -5], [s * (0.5 + flap), 0.5, s * 0.4], () => ell([-4.5, 0, 0], [6, 1.2, 3.4], pinkF, (x) => x < -6.5 ? white : null)));
        crisp(() => at([-4, s * 5, -10], [s * 0.3, 0.7 + flap * 0.5, s * 0.3], () => ell([-4, 0, 0], [5.4, 1.1, 2.6], pinkF)));
      }
      // 目と口
      for (const s of [1, -1]) {
        const c = surf([8.5, 0, -1], [10, 8.6, 9.2], [0.55, s * 0.8, 0.28]);
        stamp(c, [".WWWW.", "WWKKWW", "WKWKKW", "WKKKKW", "WWKKWW", ".WWWW."], { K: INK, W: WHITE }, 7);
        stamp(surf([8.5, 0, -1], [10, 8.6, 9.2], [0.3, s * 0.9, -0.22]), ["DD.", "..D", "..D"], { D: back[1] }, 4);
      }
      const open = Math.sin(a * 8) > 0;
      crisp(() => ell([18.2, 0, -2.6], [2.2, 3, open ? 2.6 : 1.9], belly));
      stamp([20.6, 0, -2.6], open ? ["MM", "MM"] : ["MM"], { M: back[0] }, 6);
    });
    for (let i = 0; i < 4; i++) {
      const u = ((t + i * 12) % 48) / 48;
      const y = Math.round(OY - 14 - u * 33), x = Math.round(OX + [-20, -24, -18, -22][i] + Math.sin(u * TAU * 2 + i) * 2);
      ring(x, y, u < 0.3 ? 1 : i % 2 ? 2 : 3);
    }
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
return ani_goldfish_ryukin_iso;
},
function(){
const ani_killer_whale_jump_iso = (() => {
  // 跳ねるシャチ　12fps・48コマ（2:1アイソメ立体）
  // sx = OX + (x - y), sy = OY + (x + y) * 0.5 - z。
  // 画面の各点から視線(1,1,1)上の立体を調べ、面の向きで上・左・右の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 40, OY = 58, K = 0.88;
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

  // 跳ねるシャチ：水面から弧を描いて飛び出し、青いしぶきを上げる（K=0.88）
  const black = [hx("#17132c"), hx("#1d1c38"), hx("#282c4e"), hx("#414c7c"), hx("#8592c4")], white = ramp("#f6f8ff", 0.34), grey = ramp("#7c88ac", 0.45), pink = ramp("#e88a9c", 0.4);
  const water = ramp("#2f9ae8", 0.45), deep = ramp("#1c74cc", 0.45), foam = ramp("#e8f8ff", 0.3), crest = ramp("#7fd4ff", 0.3);
  function skin(x, y, z) {
    const spine = -0.006 * x * x;
    const ex = (x - 11) / 5.6, ez = (z - spine - 3.4 - (x - 11) * 0.12) / 2.5;
    if (ex * ex + ez * ez < 1 && Math.abs(y) > 3) return white;
    if (z - spine < -2.6 + Math.sin(x * 0.11 + 0.8) * 1.2 && x > -12) return white;
    if (x > -15 && x < -6 && z - spine < 1.5 - (x + 10) * (x + 10) * 0.16 && z - spine > -4) return white;
    const sx = (x + 9) / 6, sz = (z - spine - 6) / 2.6;
    if (sx * sx + sz * sz < 1) return grey;
    return null;
  }
  function build(t, a) {
    // 水面
    cone(0, 0, -4, 0, 18.5, 18.5, water, (x, y, z, nx, ny, nz) => {
      if (nz < 0.9) return z > -1.2 ? crest : deep;
      const r = Math.hypot(x, y), w = Math.sin(r * 0.62 - a * 4);
      if (r > 16.6) return crest;
      return w > 0.86 ? crest : w < -0.7 ? deep : null;
    });
    const lift = Math.sin(a * 2) * 4, nose = Math.cos(a * 2) * 0.2;
    at([2, -2, 33 + lift], [-0.56, 0.6 + nose, 0], () => {
      // 尾びれ
      const beat = Math.sin(a * 4) * 3;
      crisp(() => group(() => {
        for (const s of [1, -1]) at([-25, 0, -12.4 + beat * 0.5], [s * 0.5, -0.1, 0], () => {
          ell([-2.4, s * 5, 0], [3.6, 6.6, 1.8], black);
          ell([-4.6, s * 9, 0], [2.4, 3.8, 1.4], black);
        });
      }));
      group(() => {
        ell([8, 0, 0], [14, 9.4, 10], black, skin);
        ell([18, 0, -1.6], [8, 6.4, 6], black, skin);
        ell([-2, 0, -0.6], [14, 9, 9.6], black, skin);
        chain([[-9, 0, -1.6], [-18, 0, -5.4], [-24.5, 0, -12 + beat * 0.45]], 7.4, 2.8, black, skin);
      });
      // 背びれ（後ろへ反る）
      crisp(() => group(() => {
        for (let i = 0; i <= 12; i++) {
          const k = i / 12;
          ell([-1 - k * k * 10, 0, 8 + k * 15], [6.2 - k * 4.9, 1.8 - k * 0.6, 2], black);
        }
      }));
      // 胸びれ
      const flap = Math.sin(a * 4 + 1) * 0.14;
      for (const s of [1, -1]) crisp(() => at([7, s * 7.6, -5], [s * 0.55, 0.42, s * (0.75 + flap)], () => {
        ell([-5, s * 2, 0], [8, 4.6, 1.6], black);
      }));
      line([24.5, 0, -2.8], [18, 6, -4.2], black[0], 4);
      line([18, 6, -4.2], [13.5, 8, -3], black[0], 4);
      stamp([15.5, 8.2, -0.4], ["KKK", "KWK", "KKK"], { K: INK, W: WHITE }, 5);
    });
    // 着水点の白波
    crisp(() => group(() => {
      for (let i = 0; i < 9; i++) {
        const q = i * TAU / 9, pulse = Math.sin(a * 4 + i * 1.9);
        ball([-9 + Math.cos(q) * 7, 6 + Math.sin(q) * 7, 0.5 + pulse * 0.7], 2.6 + pulse * 0.7 + (i % 2) * 0.5, foam);
      }
    }));
    // 飛び散るしぶき
    for (let i = 0; i < 10; i++) {
      const u = ((t + i * 5) % 24) / 24, q = i * 2.2 + 0.7;
      const d = 6 + u * (7 + (i % 3) * 3);
      const x = -8 + Math.cos(q) * d, y = 6 + Math.sin(q) * d * 0.8;
      const z = 2 + u * (26 + (i % 4) * 5) - u * u * (26 + (i % 4) * 4);
      crisp(() => ball([x, y, z], u < 0.45 ? 1.8 : u < 0.8 ? 1.3 : 0.9, i % 2 ? crest : foam));
    }
    twinkle(t, 9, 64, 20, hx("#7fd4ff"));
    twinkle(t, 31, 16, 22, hx("#7fd4ff"));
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
return ani_killer_whale_jump_iso;
},
function(){
const ani_emperor_penguin_iso = (() => {
  // 皇帝ペンギン　12fps・48コマ（2:1アイソメ立体）
  // sx = OX + (x - y), sy = OY + (x + y) * 0.5 - z。
  // 画面の各点から視線(1,1,1)上の立体を調べ、面の向きで上・左・右の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 40, OY = 57, K = 0.9;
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

  // 皇帝ペンギン：首元の黄色グラデーション、翼をぱたぱたさせてよちよち（K=0.9）
  const black = ramp("#34395a", 0.58), grey = ramp("#7482aa", 0.48), white = ramp("#fbfaff", 0.32), gold = ramp("#ffc02a", 0.42), orange = ramp("#f8881c", 0.46), lemon = ramp("#ffe888", 0.26);
  const beak = ramp("#3b3048", 0.4), stripe = ramp("#f89050", 0.42), foot = ramp("#6a5a72", 0.5), iceC = ramp("#cfeefc", 0.34), iceS = ramp("#86c8ee", 0.4), crack = ramp("#a4daf4", 0.3);
  function body(x, y, z) {
    const w = z < 18 ? 9 : z < 29 ? 9 - (z - 18) * 0.12 : 7.6 - (z - 29) * 0.28;
    if (x > 2.2 && Math.abs(y) < w + (x - 8) * 0.35) {
      if (z > 34.5) return orange;
      if (z > 31.5) return gold;
      if (z > 27.5) return lemon;
      return white;
    }
    return null;
  }
  function build(t, a) {
    const sway = Math.sin(a * 2), flap = 0.5 - 0.5 * Math.cos(a * 4);
    // 氷の足場
    const hexa = [];
    for (let i = 0; i < 7; i++) { const q = i * TAU / 7 + 0.35, r = i % 2 ? 22 : 19; hexa.push([Math.cos(q) * r, Math.sin(q) * r]); }
    slab(2, -5.5, 0, hexa, iceC, (x, y, z, nx, ny, nz) => {
      if (nz < 0.9) return z > -1.3 ? iceC : iceS;
      if (Math.abs(y - x * 0.4 - 11) < 0.55 && x > -4 && x < 10) return crack;
      return Math.abs(x + y * 0.7 + 14) < 0.55 && y > -6 ? crack : null;
    });
    at([0, 0, 0], [0.62], () => {
      for (const s of [1, -1]) {
        const up = Math.max(0, s * sway) * 2.2;
        crisp(() => group(() => {
          ell([5.5, s * 5.6, 1.8 + up], [5.4, 3.6, 1.9], foot);
          for (const d of [-2.2, 0, 2.2]) ball([10.4, s * 5.6 + d, 1.2 + up], 1.15, foot);
        }));
      }
      at([0, 0, 1], [sway * 0.05, 0, sway * 0.085], () => {
        crisp(() => ell([-9.5, 0, 6], [6, 4.4, 2.4], black));
        group(() => {
          ell([0, 0, 20], [11.5, 13, 18.5], black, body);
          ell([0.6, 0, 33], [8.8, 9.6, 10], black, body);
        });
        ball([0.6, 0, 37], 8.6, black, (x, y, z) => x > 3 && z < 39 ? gold : null);
        // 翼
        for (const s of [1, -1]) crisp(() => at([-0.5, s * 11.6, 29], [0, -0.06, s * (0.16 + flap * 0.5)], () => {
          group(() => {
            ell([0, s * 0.8, -8], [4.8, 2.3, 11], black);
            ell([0.6, s * 0.8, -15.5], [3, 1.8, 5], grey);
          });
        }));
        // 頭とくちばし（少し横を向いて首をかしげる）
        crisp(() => at([1.4, 0, 44], [-0.55 + Math.sin(a) * 0.12, 0, Math.sin(a * 2 + 1) * 0.06], () => {
          const c = [0, 0, 0], r = [9.4, 9.6, 9];
          group(() => ell(c, r, black, (x, y, z) => {
            const u = (x - 0.6) / 4.8, v = (z + 3 + x * 0.3) / 4.6;
            if (Math.abs(y) > 4.4 && u * u + v * v < 1) return z < -4 ? orange : gold;
            return null;
          }));
          crisp(() => group(() => {
            chain([[7.6, 0, 0.4], [14, 0, -0.6], [18.4, 0, -2.8]], 2.9, 0.8, beak, (x, y, z) => z < -0.6 && z > -2.6 && x < 15.5 ? stripe : null);
          }));
          const blink = t > 29 && t < 33;
          for (const s of [1, -1]) {
            stamp(surf(c, r, [0.72, s * 0.64, 0.26]), blink ? ["....", "....", "GGGG", "...."] : [".GG.", "GWKG", "GKKG", ".GG."], { K: INK, W: WHITE, G: grey[3] }, 7);
          }
        }));
      });
    });
    twinkle(t, 7, 17, 57, hx("#8fd4ff"));
    twinkle(t, 30, 63, 54, hx("#8fd4ff"));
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
return ani_emperor_penguin_iso;
},
function(){
const ani_stag_beetle_mini_iso = (() => {
  // コクワガタ　12fps・48コマ（2:1アイソメ立体）
  // sx = OX + (x - y), sy = OY + (x + y) * 0.5 - z。
  // 画面の各点から視線(1,1,1)上の立体を調べ、面の向きで上・左・右の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 39, OY = 47, K = 0.85;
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

  // コクワガタ：小さなアゴをカチカチ、6本脚で元気に歩く（K=0.85）
  const shell = [hx("#1c0d16"), hx("#2c141a"), hx("#43221f"), hx("#5e332a"), hx("#8a5444")], thorax = [hx("#180b14"), hx("#261118"), hx("#391c1e"), hx("#532c28"), hx("#7d4a3e")], headC = thorax, leg = [hx("#1f0f18"), hx("#2c1620"), hx("#3d2026"), hx("#5a3230"), hx("#85584a")], jaw = ramp("#7e3c24", 0.64);
  const gloss = ramp("#b8795a", 0.3), shine = ramp("#eac3a4", 0.15), seam = ramp("#24121a", 0.3), eyeC = ramp("#1f1420", 0.2);
  function build(t, a) {
    const clack = Math.max(0, Math.sin(a * 4)), sway = Math.sin(a * 4) * 0.04;
    at([0, 0, 0], [3.56 + sway, 0.46, 0], () => {
      // 脚：三脚歩行
      for (const s of [1, -1]) {
        [[7, 12, 17, 1], [-1, -1, -2, -1], [-8, -13, -19, 1]].forEach((l, i) => {
          const g = l[3] * s, ph = a * 4 + (g > 0 ? 0 : Math.PI);
          const fw = Math.cos(ph) * 2.6, up = Math.max(0, Math.sin(ph)) * 3;
          const hip = [l[0], s * 7, 7], knee = [l[1] + fw * 0.5, s * 14.6, 9 + up * 0.6], foot = [l[2] + fw, s * 17, 1.6 + up];
          crisp(() => group(() => {
            chain([hip, knee], 2.7, 2.1, leg);
            chain([knee, foot], 1.9, 1.4, leg);
            chain([foot, [foot[0] + (i === 2 ? -3.4 : 3), s * 19.6, foot[2] - 0.6]], 1.1, 0.8, leg);
          }));
        });
      }
      // 胴（上翅）
      crisp(() => ell([-9.5, 0, 9], [15.5, 10.4, 7.4], shell, (x, y, z, nx, ny, nz) => {
        if (Math.abs(y) < 0.7 && x < -0.5) return seam;
        if (nz > 0.6 && y > 3.6 && y < 5.6 && x > -18 && x < -3) return (y < 4.6 && x > -13 && x < -6) ? shine : gloss;
        if (nz > 0.7 && y < -4.4 && y > -5.6 && x > -14 && x < -7) return gloss;
        return null;
      }));
      // 胸
      crisp(() => ell([8, 0, 9.4], [6.6, 9.6, 6.4], thorax, (x, y, z, nx, ny, nz) => {
        if (nz > 0.66 && y > 2.8 && y < 5.6 && x > 5 && x < 10) return gloss;
        return Math.abs(y) < 0.7 && nz > 0.5 ? seam : null;
      }));
      // 頭
      crisp(() => ell([16.4, 0, 8.6], [5.6, 9, 5], headC, (x, y, z, nx, ny, nz) => nz > 0.7 && y > 2 && y < 4.4 ? gloss : null));
      for (const s of [1, -1]) {
        crisp(() => ball([16.4, s * 9, 9.4], 2.2, eyeC));
        stamp([17, s * 9.4, 11.4], ["W"], { W: WHITE }, 5);
        // 大アゴ
        crisp(() => at([20, s * 5, 10.4], [-s * (clack * 0.32 - 0.08), 0.12, 0], () => {
          group(() => {
            chain([[-0.5, 0, 0], [5, s * 4.6, 1.6], [10.6, s * 4.6, 2.6], [14.6, s * 0.2, 2.4]], 2.7, 1.2, jaw);
            chain([[7.6, s * 4.4, 2], [8.4, s * 0.8, 2]], 1.5, 0.8, jaw);
          });
        }));
        // 触角
        const w = Math.sin(a * 6 + s) * 1.6;
        crisp(() => group(() => {
          chain([[19, s * 6.6, 10.4], [21, s * 12.5, 14], [25 + w * 0.4, s * 13.5 + w, 14]], 1, 0.85, leg);
          ball([26 + w * 0.4, s * 13.6 + w, 14], 1.7, jaw);
        }));
      }
    });
    twinkle(t, 12, 63, 22, hx("#ffd45a"));
    twinkle(t, 34, 17, 34, hx("#ffd45a"));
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
return ani_stag_beetle_mini_iso;
},
function(){
const ani_seven_spot_ladybug_iso = (() => {
  // ナナホシテントウ　12fps・48コマ（2:1アイソメ立体）
  // sx = OX + (x - y), sy = OY + (x + y) * 0.5 - z。
  // 画面の各点から視線(1,1,1)上の立体を調べ、面の向きで上・左・右の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, OX = 40, OY = 44, K = 0.95;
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

  // ナナホシテントウ：七つの黒い水玉、赤い羽を少し開きながら歩く（K=0.95）
  const red = ramp("#ee2f28", 0.55), redHi = ramp("#ff6a4e", 0.34), spot = [hx("#160d1a"), hx("#1c1220"), hx("#261a29"), hx("#2f2132"), hx("#4a374c")], black = ramp("#3b2a3c", 0.5), white = ramp("#f8f2ea", 0.3), under = ramp("#241626", 0.35), leg = ramp("#3d2b40", 0.5);
  const R = [17, 16.5, 13.5];
  // 単位球上の位置（前・左右・上）で斑点を置く
  const SPOTS = [[0.5, 0, 0.87, 0.2], [0.34, 0.68, 0.65, 0.24], [-0.25, 0.4, 0.88, 0.22], [-0.52, 0.76, 0.39, 0.23]];
  function build(t, a) {
    const open = Math.pow(Math.max(0, Math.sin(a * 2)), 2), bob = Math.abs(Math.sin(a * 4)) * 0.8;
    at([0, 0, 0], [1.16 + Math.sin(a * 4) * 0.035, -0.42, 0], () => {
      for (const s of [1, -1]) {
        [[7, 12, 16, 1], [-2, -1, -2, -1], [-11, -14, -18, 1]].forEach(l => {
          const g = l[3] * s, ph = a * 4 + (g > 0 ? 0 : Math.PI);
          const fw = Math.cos(ph) * 2.2, up = Math.max(0, Math.sin(ph)) * 2.4;
          const knee = [l[1] + fw * 0.5, s * 16.4, 7 + up * 0.5];
          crisp(() => group(() => {
            chain([[l[0], s * 9, 7], knee], 2.3, 1.8, leg);
            chain([knee, [l[2] + fw, s * 18.4, 1.4 + up]], 1.8, 1.5, leg);
          }));
        });
      }
      // 腹
      ell([-4, 0, 8], [14, 13, 7], under);
      // 上翅（左右に分かれて開く）
      for (const s of [1, -1]) {
        crisp(() => at([9, 0, 18 + bob], [-s * open * 0.3, open * 0.1, s * open * 0.34], () => {
          const c = [-13.5, 0, -9];
          ell(c, R, red, (x, y, z, nx, ny, nz) => {
            if (Math.abs(ny) > 0.99 && Math.abs(y) < 0.05) return under;
            const ux = (x - c[0]) / R[0], uy = Math.abs(y - c[1]) / R[1], uz = (z - c[2]) / R[2];
            for (const p of SPOTS) if ((ux - p[0]) ** 2 + (uy - p[1]) ** 2 + (uz - p[2]) ** 2 < p[3] * p[3]) return spot;
            if (uy < 0.045) return spot;
            const hu = ux - 0.12, hv = uy - 0.3, hw = uz - 0.95;
            return s > 0 && hu * hu * 0.6 + hv * hv * 3 + hw * hw < 0.03 ? redHi : null;
          }, [[0, -s, 0, 0], [0, 0, -1, -(c[2] - 3.5)]]);
        }));
      }
      // 胸と頭
      crisp(() => ell([11.5, 0, 12 + bob], [7.4, 11, 8], black, (x, y, z) => x > 13 && Math.abs(y) > 5 && z > 11 + bob ? white : null));
      crisp(() => ell([18.6, 0, 10 + bob], [5.2, 7, 5.2], black, (x, y, z) => x > 21 && Math.abs(y) > 1.2 && Math.abs(y) < 4.2 && z > 11.5 + bob ? white : null));
      for (const s of [1, -1]) {
        crisp(() => ball([20.6, s * 5.6, 11.6 + bob], 2.1, black));
        stamp([21.6, s * 5.8, 13 + bob], ["W"], { W: WHITE }, 5);
        const w = Math.sin(a * 6 + s * 1.4) * 1.5;
        crisp(() => group(() => {
          chain([[21.5, s * 4, 12.5 + bob], [26.5, s * 9 + w * 0.4, 15 + bob]], 1, 0.9, leg);
          ball([27.2, s * 9.8 + w * 0.5, 15.4 + bob], 2, leg);
        }));
      }
    });
    twinkle(t, 30, 62, 18, hx("#ffd45a"));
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
return ani_seven_spot_ladybug_iso;
}
]);
