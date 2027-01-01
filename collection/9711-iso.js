window.pixelBatch("9711-iso",[
function(){
const food_melonpan_crispy_iso = (() => {
  // クッキーメロンパン　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ投影：画面x = OX + x - y、画面y = OY + (x + y) / 2 - z
  // 1ドットごとに視線 (1,1,1) を立体へ当て、面の向きで5段階の明暗を決める
  const D = 80, N = D * D, LOOP = 48;
  let OX = 40, OY = 50;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >>> 16) >>> 0;
  }
  // 暗→明の5色。sp は照りの色、st は照りの出る鋭さ、dz は境目の網点の強さ
  function mat(list, sp, st, dz) {
    return { c: list.split(" ").map(hex), sp: sp ? hex(sp) : 0, st: st || 0.97, dz: dz === undefined ? 0.14 : dz };
  }
  function hash(a, b, c) {
    const n = Math.sin(a * 127.1 + b * 311.7 + (c || 0) * 74.7) * 43758.5453;
    return n - Math.floor(n);
  }

  const OUT = hex("#251728"), WHITE = hex("#ffffff"), VAPOR = hex("#a59ec4"), GLOW = hex("#c07c18");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const NEAR = [-1, 1, -D, D];
  function layer() {
    return { c: new Uint32Array(N), l: new Uint32Array(N), z: new Float32Array(N), id: new Int16Array(N), th: new Float32Array(N) };
  }
  const base = layer(), cur = layer();
  let list = [], over = [], uid = 0, baseUid = 0, gid = 0, hard = 0, xf = null, ready = false;

  // 立体を登録。b はその座標系での外接直方体
  function add(p, b) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < 8; i++) {
      let x = b[i & 1 ? 3 : 0], y = b[i & 2 ? 4 : 1], z = b[i & 4 ? 5 : 2];
      if (xf) {
        const m = xf.m, t = xf.t, a = x, c = y, e = z;
        x = m[0] * a + m[1] * c + m[2] * e + t[0];
        y = m[3] * a + m[4] * c + m[5] * e + t[1];
        z = m[6] * a + m[7] * c + m[8] * e + t[2];
      }
      const sx = OX + x - y, sy = OY + (x + y) / 2 - z;
      x0 = Math.min(x0, sx); x1 = Math.max(x1, sx);
      y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
    }
    p.x0 = Math.max(2, Math.floor(x0)); p.x1 = Math.min(D - 3, Math.ceil(x1));
    p.y0 = Math.max(2, Math.floor(y0)); p.y1 = Math.min(D - 3, Math.ceil(y1));
    p.xf = xf; p.id = gid || ++uid; p.th = hard ? 0.6 : 7;
    list.push(p);
  }
  // ひとまとまりの部品（内側に線を引かない）。line が真なら手前の輪郭をはっきり出す
  function group(fn, line) {
    const g = gid, h = hard;
    gid = g || ++uid; hard = line ? 1 : h;
    fn();
    gid = g; hard = h;
  }
  function edge(fn) {
    const h = hard;
    hard = 1; fn(); hard = h;
  }
  // 軸 ax（0=x 1=y 2=z）まわりに a だけ回した座標系で作る
  function turn(ax, a, px, py, pz, fn) {
    const c = Math.cos(a), s = Math.sin(a), old = xf;
    let m = ax === 2 ? [c, -s, 0, s, c, 0, 0, 0, 1] : ax === 1 ? [c, 0, s, 0, 1, 0, -s, 0, c] : [1, 0, 0, 0, c, -s, 0, s, c];
    let t = [px - m[0] * px - m[1] * py - m[2] * pz, py - m[3] * px - m[4] * py - m[5] * pz, pz - m[6] * px - m[7] * py - m[8] * pz];
    if (old) {
      const A = old.m, B = m, u = t;
      m = [];
      for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) m.push(A[r * 3] * B[k] + A[r * 3 + 1] * B[3 + k] + A[r * 3 + 2] * B[6 + k]);
      t = [0, 1, 2].map(r => A[r * 3] * u[0] + A[r * 3 + 1] * u[1] + A[r * 3 + 2] * u[2] + old.t[r]);
    }
    xf = { m, t }; fn(); xf = old;
  }

  function solid(pl, b, m, f) { add({ pl, m, f }, b); }
  function box(x0, y0, z0, x1, y1, z1, m, f) {
    solid([1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], [x0, y0, z0, x1, y1, z1], m, f);
  }
  // 上から見た凸多角形（反時計回り）の柱
  function prism(pts, z0, z1, m, f) {
    const pl = [0, 0, 1, z1, 0, 0, -1, -z0];
    let ax = 1e9, ay = 1e9, bx = -1e9, by = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      pl.push(ey / l, -ex / l, 0, (ey * p[0] - ex * p[1]) / l);
      ax = Math.min(ax, p[0]); bx = Math.max(bx, p[0]); ay = Math.min(ay, p[1]); by = Math.max(by, p[1]);
    }
    solid(pl, [ax, ay, z0, bx, by, z1], m, f);
  }
  // 角を落とした長方形
  function rrect(cx, cy, a, b, k) {
    return [[a, k - b], [a, b - k], [a - k, b], [k - a, b], [-a, b - k], [-a, k - b], [k - a, -b], [a - k, -b]].map(p => [p[0] + cx, p[1] + cy]);
  }
  // 楕円体。lo / hi で上下を平らに切る
  function ell(cx, cy, cz, rx, ry, rz, m, f, lo, hi) {
    const pl = [];
    if (lo !== undefined) pl.push(0, 0, -1, -lo);
    if (hi !== undefined) pl.push(0, 0, 1, hi);
    const zl = lo === undefined ? cz - rz : Math.max(lo, cz - rz), zh = hi === undefined ? cz + rz : Math.min(hi, cz + rz);
    add({ e: [cx, cy, cz, rx, ry, rz], pl, m, f }, [cx - rx, cy - ry, zl, cx + rx, cy + ry, zh]);
  }
  function ball(x, y, z, r, m, f) { ell(x, y, z, r, r, r, m, f); }
  // 円柱・円すい台。wall を指定すると器になり、zf が内側の底（水面）
  function cyl(cx, cy, z0, z1, r0, r1, m, f, wall, zf) {
    const r = Math.max(r0, r1);
    add({ q: [cx, cy, z0, r0, (r1 - r0) / (z1 - z0), wall || 0, zf || 0, z1], pl: [0, 0, 1, z1, 0, 0, -1, -z0], m, f }, [cx - r, cy - r, z0, cx + r, cy + r, z1]);
  }
  // 点列に沿って球を並べる
  function chain(pts, r0, r1, m, f, step) {
    const len = [];
    let all = 0;
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
      len.push(l); all += l;
    }
    const n = Math.max(1, Math.ceil(all / (step || Math.max(0.7, Math.min(r0, r1) * 0.6))));
    group(() => {
      for (let j = 0; j <= n; j++) {
        let d = all * j / n, i = 0;
        while (i < len.length - 1 && d > len[i]) d -= len[i++];
        const k = len[i] ? Math.min(1, d / len[i]) : 0, a = pts[i], b = pts[i + 1];
        ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r0 + (r1 - r0) * j / n, m, f);
      }
    });
  }

  let hs = 0, hx = 0, hy = 0, hz = 0, nx = 0, ny = 0, nz = 0, hin = 0;
  function hit(p, X, Y) {
    let ox = X, oy = Y, oz = 0, dx = 1, dy = 1, dz = 1;
    if (p.xf) {
      const m = p.xf.m, t = p.xf.t, a = X - t[0], b = Y - t[1], c = -t[2];
      ox = m[0] * a + m[3] * b + m[6] * c; oy = m[1] * a + m[4] * b + m[7] * c; oz = m[2] * a + m[5] * b + m[8] * c;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
    let lo = -1e9, hi = 1e9, by = 0, pi = 0, ux = 0, uy = 0, w0 = 0, A = 0;
    const e = p.e, q = p.q, P = p.pl;
    if (e) {
      const x = (ox - e[0]) / e[3], y = (oy - e[1]) / e[4], z = (oz - e[2]) / e[5], u = dx / e[3], v = dy / e[4], w = dz / e[5];
      const a = u * u + v * v + w * w, b = x * u + y * v + z * w, E = b * b - a * (x * x + y * y + z * z - 1);
      if (E < 0) return false;
      const r = Math.sqrt(E);
      lo = (-b - r) / a; hi = (-b + r) / a; by = 1;
    }
    if (q) {
      const k = q[4];
      ux = ox - q[0]; uy = oy - q[1]; w0 = q[3] + k * (oz - q[2]);
      A = dx * dx + dy * dy - k * k * dz * dz;
      const B = ux * dx + uy * dy - k * dz * w0, E = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (E < 0 || A < 1e-6) return false;
      const r = Math.sqrt(E);
      lo = (-B - r) / A; hi = (-B + r) / A; by = 2;
    }
    for (let i = 0; i < P.length; i += 4) {
      const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - P[i] * ox - P[i + 1] * oy - P[i + 2] * oz;
      if (den > 1e-9) { const s = num / den; if (s < hi) { hi = s; by = 3; pi = i; } }
      else if (den < -1e-9) { const s = num / den; if (s > lo) lo = s; }
      else if (num < 0) return false;
    }
    if (hi < lo || !by) return false;
    let s = hi;
    hin = 0;
    if (by === 1) {
      nx = (ox + s * dx - e[0]) / (e[3] * e[3]); ny = (oy + s * dy - e[1]) / (e[4] * e[4]); nz = (oz + s * dz - e[2]) / (e[5] * e[5]);
    } else if (by === 2) {
      nx = ux + s * dx; ny = uy + s * dy; nz = -q[4] * (q[3] + q[4] * (oz + s * dz - q[2]));
    } else {
      nx = P[pi]; ny = P[pi + 1]; nz = P[pi + 2];
    }
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    if (q && q[5] && by === 3 && nz > 0.5) {
      const x = ux + s * dx, y = uy + s * dy, ri = q[3] + q[4] * (q[7] - q[2]) - q[5];
      if (x * x + y * y < ri * ri) {
        const k = q[4], v = w0 - q[5], B = ux * dx + uy * dy - k * dz * v, E = B * B - A * (ux * ux + uy * uy - v * v);
        const wall = E > 0 ? (-B - Math.sqrt(E)) / A : -1e9, floor = (q[6] - oz) / dz;
        if (floor >= wall) { s = floor; nx = 0; ny = 0; nz = 1; hin = 2; }
        else {
          s = wall;
          const a = ux + s * dx, b = uy + s * dy, l = Math.hypot(a, b) || 1;
          nx = -a / l; ny = -b / l; nz = 0.25; hin = 1;
        }
      }
    }
    hs = s; hx = ox + s * dx; hy = oy + s * dy; hz = oz + s * dz;
    return true;
  }

  // 光は左上手前から。上面＞左面＞右面
  function raster(g) {
    for (const p of list) {
      for (let y = p.y0; y <= p.y1; y++) {
        for (let x = p.x0; x <= p.x1; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X = sy + sx / 2, Y = sy - sx / 2;
          if (!hit(p, X, Y)) continue;
          const i = y * D + x, depth = X + Y + 3 * hs;
          if (depth <= g.z[i]) continue;
          let a = nx, b = ny, c = nz;
          if (p.xf) {
            const m = p.xf.m;
            a = m[0] * nx + m[1] * ny + m[2] * nz; b = m[3] * nx + m[4] * ny + m[5] * nz; c = m[6] * nx + m[7] * ny + m[8] * nz;
          }
          let M = p.m;
          if (p.f) {
            const r = p.f(hx, hy, hz, hin, a, b, c);
            if (r === false) continue;
            if (r) M = r;
          }
          const v = -0.279 * a + 0.519 * b + 0.808 * c + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * M.dz;
          let color = M.c[v > 0.93 ? 4 : v > 0.66 ? 3 : v > 0.22 ? 2 : v > -0.38 ? 1 : 0];
          if (M.sp && 0.166 * a + 0.612 * b + 0.773 * c > M.st) color = M.sp;
          g.z[i] = depth; g.c[i] = color; g.l[i] = M.c[0]; g.id[i] = p.id; g.th[i] = p.th;
        }
      }
    }
  }

  function pix(x, y, c) {
    if (x >= 1 && y >= 1 && x <= D - 2 && y <= D - 2) out[y * D + x] = c;
  }
  function scr(x, y, z) { return [Math.floor(OX + x - y), Math.floor(OY + (x + y) / 2 - z)]; }
  // 立体の表面に置く1ドット。手前に物があれば隠れる
  function dot(x, y, z, c, tol) {
    over.push(() => {
      const [a, b] = scr(x, y, z), i = b * D + a;
      if (!cur.c[i] || cur.z[i] <= x + y + z + (tol || 3)) pix(a, b, c);
    });
  }
  // 指定した質感の上を斜めの照りが横切る
  function shine(M, t, w) {
    over.push(() => {
      const pos = t * 4 - 40;
      for (let y = 1; y < D - 1; y++) {
        for (let x = 1; x < D - 1; x++) {
          const d = x + y * 0.5 - pos;
          if (d < 0 || d >= (w || 3)) continue;
          const k = M.c.indexOf(out[y * D + x]);
          if (k > 0) out[y * D + x] = k >= 3 ? (M.sp || M.c[4]) : M.c[k + 1];
        }
      }
    });
  }
  // 画面座標 (x, y) から立ちのぼる湯気
  function steam(x, y, h, t, seed) {
    over.push(() => {
      const pts = [];
      for (let k = 0; k < h; k++) {
        const q = (((k - t / 2 + seed * 5) % 12) + 12) % 12;
        if (q >= 8) continue;
        const a = Math.round(x + Math.sin(k * 0.42 - t * Math.PI / 12 + seed * 2) * (1 + k / h * 1.4)), b = y - k;
        pts.push([a, b]);
        if (q >= 2 && q < 6 && k < h - 3) pts.push([a + 1, b]);
      }
      for (const [a, b] of pts) for (const n of NEAR) if (!out[b * D + a + n]) pix(a + (n === 1 || n === -1 ? n : 0), b + (n === D ? 1 : n === -D ? -1 : 0), VAPOR);
      for (const [a, b] of pts) pix(a, b, WHITE);
    });
  }
  // 画面座標のきらめき（at コマから10コマ）
  function twinkle(t, at, x, y, tip) {
    const age = (t - at + LOOP) % LOOP;
    if (age >= 10) return;
    const r = [0, 1, 2, 2, 3, 3, 2, 2, 1, 0][age];
    over.push(() => {
      const pts = [[x, y, WHITE]];
      for (let n = 1; n <= r; n++) {
        const c = n === r && r > 1 ? hex(tip || "#ffd43c") : WHITE;
        pts.push([x - n, y, c], [x + n, y, c], [x, y - n, c], [x, y + n, c]);
      }
      for (const [a, b] of pts) {
        if (!out[b * D + a - 1]) pix(a - 1, b, GLOW);
        if (!out[b * D + a + 1]) pix(a + 1, b, GLOW);
        if (!out[b * D + a - D]) pix(a, b - 1, GLOW);
        if (!out[b * D + a + D]) pix(a, b + 1, GLOW);
      }
      for (const [a, b, c] of pts) pix(a, b, c);
    });
  }

  function render(t) {
    if (!ready) {
      list = []; uid = 0; gid = 0; hard = 0; xf = null;
      base.c.fill(0); base.z.fill(-1e9);
      still();
      raster(base);
      baseUid = uid; ready = true;
    }
    cur.c.set(base.c); cur.l.set(base.l); cur.z.set(base.z); cur.id.set(base.id); cur.th.set(base.th);
    list = []; over = []; uid = baseUid; gid = 0; hard = 0; xf = null;
    move(t);
    raster(cur);
    out.fill(0);
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1; x < D - 1; x++) {
        const i = y * D + x;
        let c = cur.c[i];
        if (c) {
          for (let k = 0; k < 4; k++) {
            const j = i + NEAR[k];
            if (cur.c[j] && cur.id[j] !== cur.id[i] && cur.z[j] - cur.z[i] > cur.th[j]) { c = cur.l[j]; break; }
          }
          out[i] = c;
        } else if (cur.c[i - 1] || cur.c[i + 1] || cur.c[i - D] || cur.c[i + D]) out[i] = OUT;
      }
    }
    for (const o of over) o();
    ctx.putImageData(img, 0, 0);
  }

  OX = 40; OY = 50;
  const PAPER = mat("#8a7494 #b8a0aa #e2ccbc #f4e4cc #fff6e4", null, 1, 0.08);
  const STRIPE = mat("#8c3c4c #ac5460 #d07c7c #e89c94 #f8c4b4");
  const CRUST = mat("#8c4a08 #bc7410 #e8a824 #ffcc44 #ffe680", "#fff6c0", 0.993, 0.2);
  const GROOVE = mat("#5c2804 #844008 #b06410 #d0861c #e8a830", null, 1, 0.2);
  const RIDGE = mat("#a86410 #d49420 #fcc840 #ffe264 #fff29c", "#fffbe0", 0.99, 0.2);
  const BUN = mat("#9c5a1c #c4843a #e8b264 #f8d28c #ffeab4", null, 1, 0.16);

  function still() {
    prism(rrect(0, 0, 17.5, 17.5, 1), 0, 1.4, PAPER, (x, y, z, i, a, b, c) => (c > 0.5 && ((x + y + 60) % 7) < 1.2 && Math.max(Math.abs(x), Math.abs(y)) > 11 ? STRIPE : null));
  }
  function move(t) {
    // ふっくら弾む
    const k = Math.sin(t * Math.PI / 12);
    const r = 19 - k * 0.7, rz = 16.4 + k * 1.5, cz = 4.6;
    edge(() => ell(0, 0, cz, r, r, rz, CRUST, (x, y, z) => {
      if (z < 5.4 + Math.sin(Math.atan2(y, x) * 9) * 0.5) return z < 4.6 ? BUN : GROOVE;
      // 球面に沿った格子（中心ほど広く見える）
      const h = Math.max(0.2, (z - cz) / rz);
      const u = Math.asin(Math.max(-1, Math.min(1, x / r))) * r, v = Math.asin(Math.max(-1, Math.min(1, y / r))) * r;
      const gx = (u + 4 + 80) % 8.4, gy = (v + 4 + 80) % 8.4, w = 0.9 + h * 0.35;
      if (gx < w || gy < w) return GROOVE;
      if (gx < w + 1.3 || gy < w + 1.3) return RIDGE;
      return null;
    }, 1.4));
    // 砂糖粒
    const top = (x, y) => cz + rz * Math.sqrt(Math.max(0, 1 - (x * x + y * y) / (r * r)));
    [[-12, -3], [-7, 9], [-3, -11], [2, 3], [7, -5], [10, 8], [-1, 13], [13, -1], [4, -13], [-10, -10], [1, -3], [9, 1], [-8, 1], [5, 10], [14, 6], [-4, 5]].forEach(([x, y], i) => {
      const z = top(x, y);
      dot(x, y, z, hex(i % 3 ? "#fffdf0" : "#fff2a8"), 3);
      if ((t + i * 7) % 24 < 5) { dot(x + 0.9, y - 0.9, z, WHITE, 4); dot(x - 0.9, y + 0.9, z, hex("#fffbd0"), 4); }
    });
    twinkle(t, 2, 27, 35);
    twinkle(t, 14, 54, 29);
    twinkle(t, 26, 40, 22);
    twinkle(t, 37, 63, 46);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return canvas;
  };
})();
return food_melonpan_crispy_iso;
},
function(){
const food_cream_puff_big_iso = (() => {
  // カスタードシュー　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ投影：画面x = OX + x - y、画面y = OY + (x + y) / 2 - z
  // 1ドットごとに視線 (1,1,1) を立体へ当て、面の向きで5段階の明暗を決める
  const D = 80, N = D * D, LOOP = 48;
  let OX = 40, OY = 50;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >>> 16) >>> 0;
  }
  // 暗→明の5色。sp は照りの色、st は照りの出る鋭さ、dz は境目の網点の強さ
  function mat(list, sp, st, dz) {
    return { c: list.split(" ").map(hex), sp: sp ? hex(sp) : 0, st: st || 0.97, dz: dz === undefined ? 0.14 : dz };
  }
  function hash(a, b, c) {
    const n = Math.sin(a * 127.1 + b * 311.7 + (c || 0) * 74.7) * 43758.5453;
    return n - Math.floor(n);
  }

  const OUT = hex("#251728"), WHITE = hex("#ffffff"), VAPOR = hex("#a59ec4"), GLOW = hex("#c07c18");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const NEAR = [-1, 1, -D, D];
  function layer() {
    return { c: new Uint32Array(N), l: new Uint32Array(N), z: new Float32Array(N), id: new Int16Array(N), th: new Float32Array(N) };
  }
  const base = layer(), cur = layer();
  let list = [], over = [], uid = 0, baseUid = 0, gid = 0, hard = 0, xf = null, ready = false;

  // 立体を登録。b はその座標系での外接直方体
  function add(p, b) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < 8; i++) {
      let x = b[i & 1 ? 3 : 0], y = b[i & 2 ? 4 : 1], z = b[i & 4 ? 5 : 2];
      if (xf) {
        const m = xf.m, t = xf.t, a = x, c = y, e = z;
        x = m[0] * a + m[1] * c + m[2] * e + t[0];
        y = m[3] * a + m[4] * c + m[5] * e + t[1];
        z = m[6] * a + m[7] * c + m[8] * e + t[2];
      }
      const sx = OX + x - y, sy = OY + (x + y) / 2 - z;
      x0 = Math.min(x0, sx); x1 = Math.max(x1, sx);
      y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
    }
    p.x0 = Math.max(2, Math.floor(x0)); p.x1 = Math.min(D - 3, Math.ceil(x1));
    p.y0 = Math.max(2, Math.floor(y0)); p.y1 = Math.min(D - 3, Math.ceil(y1));
    p.xf = xf; p.id = gid || ++uid; p.th = hard ? 0.6 : 7;
    list.push(p);
  }
  // ひとまとまりの部品（内側に線を引かない）。line が真なら手前の輪郭をはっきり出す
  function group(fn, line) {
    const g = gid, h = hard;
    gid = g || ++uid; hard = line ? 1 : h;
    fn();
    gid = g; hard = h;
  }
  function edge(fn) {
    const h = hard;
    hard = 1; fn(); hard = h;
  }
  // 軸 ax（0=x 1=y 2=z）まわりに a だけ回した座標系で作る
  function turn(ax, a, px, py, pz, fn) {
    const c = Math.cos(a), s = Math.sin(a), old = xf;
    let m = ax === 2 ? [c, -s, 0, s, c, 0, 0, 0, 1] : ax === 1 ? [c, 0, s, 0, 1, 0, -s, 0, c] : [1, 0, 0, 0, c, -s, 0, s, c];
    let t = [px - m[0] * px - m[1] * py - m[2] * pz, py - m[3] * px - m[4] * py - m[5] * pz, pz - m[6] * px - m[7] * py - m[8] * pz];
    if (old) {
      const A = old.m, B = m, u = t;
      m = [];
      for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) m.push(A[r * 3] * B[k] + A[r * 3 + 1] * B[3 + k] + A[r * 3 + 2] * B[6 + k]);
      t = [0, 1, 2].map(r => A[r * 3] * u[0] + A[r * 3 + 1] * u[1] + A[r * 3 + 2] * u[2] + old.t[r]);
    }
    xf = { m, t }; fn(); xf = old;
  }

  function solid(pl, b, m, f) { add({ pl, m, f }, b); }
  function box(x0, y0, z0, x1, y1, z1, m, f) {
    solid([1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], [x0, y0, z0, x1, y1, z1], m, f);
  }
  // 上から見た凸多角形（反時計回り）の柱
  function prism(pts, z0, z1, m, f) {
    const pl = [0, 0, 1, z1, 0, 0, -1, -z0];
    let ax = 1e9, ay = 1e9, bx = -1e9, by = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      pl.push(ey / l, -ex / l, 0, (ey * p[0] - ex * p[1]) / l);
      ax = Math.min(ax, p[0]); bx = Math.max(bx, p[0]); ay = Math.min(ay, p[1]); by = Math.max(by, p[1]);
    }
    solid(pl, [ax, ay, z0, bx, by, z1], m, f);
  }
  // 角を落とした長方形
  function rrect(cx, cy, a, b, k) {
    return [[a, k - b], [a, b - k], [a - k, b], [k - a, b], [-a, b - k], [-a, k - b], [k - a, -b], [a - k, -b]].map(p => [p[0] + cx, p[1] + cy]);
  }
  // 楕円体。lo / hi で上下を平らに切る
  function ell(cx, cy, cz, rx, ry, rz, m, f, lo, hi) {
    const pl = [];
    if (lo !== undefined) pl.push(0, 0, -1, -lo);
    if (hi !== undefined) pl.push(0, 0, 1, hi);
    const zl = lo === undefined ? cz - rz : Math.max(lo, cz - rz), zh = hi === undefined ? cz + rz : Math.min(hi, cz + rz);
    add({ e: [cx, cy, cz, rx, ry, rz], pl, m, f }, [cx - rx, cy - ry, zl, cx + rx, cy + ry, zh]);
  }
  function ball(x, y, z, r, m, f) { ell(x, y, z, r, r, r, m, f); }
  // 円柱・円すい台。wall を指定すると器になり、zf が内側の底（水面）
  function cyl(cx, cy, z0, z1, r0, r1, m, f, wall, zf) {
    const r = Math.max(r0, r1);
    add({ q: [cx, cy, z0, r0, (r1 - r0) / (z1 - z0), wall || 0, zf || 0, z1], pl: [0, 0, 1, z1, 0, 0, -1, -z0], m, f }, [cx - r, cy - r, z0, cx + r, cy + r, z1]);
  }
  // 点列に沿って球を並べる
  function chain(pts, r0, r1, m, f, step) {
    const len = [];
    let all = 0;
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
      len.push(l); all += l;
    }
    const n = Math.max(1, Math.ceil(all / (step || Math.max(0.7, Math.min(r0, r1) * 0.6))));
    group(() => {
      for (let j = 0; j <= n; j++) {
        let d = all * j / n, i = 0;
        while (i < len.length - 1 && d > len[i]) d -= len[i++];
        const k = len[i] ? Math.min(1, d / len[i]) : 0, a = pts[i], b = pts[i + 1];
        ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r0 + (r1 - r0) * j / n, m, f);
      }
    });
  }

  let hs = 0, hx = 0, hy = 0, hz = 0, nx = 0, ny = 0, nz = 0, hin = 0;
  function hit(p, X, Y) {
    let ox = X, oy = Y, oz = 0, dx = 1, dy = 1, dz = 1;
    if (p.xf) {
      const m = p.xf.m, t = p.xf.t, a = X - t[0], b = Y - t[1], c = -t[2];
      ox = m[0] * a + m[3] * b + m[6] * c; oy = m[1] * a + m[4] * b + m[7] * c; oz = m[2] * a + m[5] * b + m[8] * c;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
    let lo = -1e9, hi = 1e9, by = 0, pi = 0, ux = 0, uy = 0, w0 = 0, A = 0;
    const e = p.e, q = p.q, P = p.pl;
    if (e) {
      const x = (ox - e[0]) / e[3], y = (oy - e[1]) / e[4], z = (oz - e[2]) / e[5], u = dx / e[3], v = dy / e[4], w = dz / e[5];
      const a = u * u + v * v + w * w, b = x * u + y * v + z * w, E = b * b - a * (x * x + y * y + z * z - 1);
      if (E < 0) return false;
      const r = Math.sqrt(E);
      lo = (-b - r) / a; hi = (-b + r) / a; by = 1;
    }
    if (q) {
      const k = q[4];
      ux = ox - q[0]; uy = oy - q[1]; w0 = q[3] + k * (oz - q[2]);
      A = dx * dx + dy * dy - k * k * dz * dz;
      const B = ux * dx + uy * dy - k * dz * w0, E = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (E < 0 || A < 1e-6) return false;
      const r = Math.sqrt(E);
      lo = (-B - r) / A; hi = (-B + r) / A; by = 2;
    }
    for (let i = 0; i < P.length; i += 4) {
      const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - P[i] * ox - P[i + 1] * oy - P[i + 2] * oz;
      if (den > 1e-9) { const s = num / den; if (s < hi) { hi = s; by = 3; pi = i; } }
      else if (den < -1e-9) { const s = num / den; if (s > lo) lo = s; }
      else if (num < 0) return false;
    }
    if (hi < lo || !by) return false;
    let s = hi;
    hin = 0;
    if (by === 1) {
      nx = (ox + s * dx - e[0]) / (e[3] * e[3]); ny = (oy + s * dy - e[1]) / (e[4] * e[4]); nz = (oz + s * dz - e[2]) / (e[5] * e[5]);
    } else if (by === 2) {
      nx = ux + s * dx; ny = uy + s * dy; nz = -q[4] * (q[3] + q[4] * (oz + s * dz - q[2]));
    } else {
      nx = P[pi]; ny = P[pi + 1]; nz = P[pi + 2];
    }
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    if (q && q[5] && by === 3 && nz > 0.5) {
      const x = ux + s * dx, y = uy + s * dy, ri = q[3] + q[4] * (q[7] - q[2]) - q[5];
      if (x * x + y * y < ri * ri) {
        const k = q[4], v = w0 - q[5], B = ux * dx + uy * dy - k * dz * v, E = B * B - A * (ux * ux + uy * uy - v * v);
        const wall = E > 0 ? (-B - Math.sqrt(E)) / A : -1e9, floor = (q[6] - oz) / dz;
        if (floor >= wall) { s = floor; nx = 0; ny = 0; nz = 1; hin = 2; }
        else {
          s = wall;
          const a = ux + s * dx, b = uy + s * dy, l = Math.hypot(a, b) || 1;
          nx = -a / l; ny = -b / l; nz = 0.25; hin = 1;
        }
      }
    }
    hs = s; hx = ox + s * dx; hy = oy + s * dy; hz = oz + s * dz;
    return true;
  }

  // 光は左上手前から。上面＞左面＞右面
  function raster(g) {
    for (const p of list) {
      for (let y = p.y0; y <= p.y1; y++) {
        for (let x = p.x0; x <= p.x1; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X = sy + sx / 2, Y = sy - sx / 2;
          if (!hit(p, X, Y)) continue;
          const i = y * D + x, depth = X + Y + 3 * hs;
          if (depth <= g.z[i]) continue;
          let a = nx, b = ny, c = nz;
          if (p.xf) {
            const m = p.xf.m;
            a = m[0] * nx + m[1] * ny + m[2] * nz; b = m[3] * nx + m[4] * ny + m[5] * nz; c = m[6] * nx + m[7] * ny + m[8] * nz;
          }
          let M = p.m;
          if (p.f) {
            const r = p.f(hx, hy, hz, hin, a, b, c);
            if (r === false) continue;
            if (r) M = r;
          }
          const v = -0.279 * a + 0.519 * b + 0.808 * c + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * M.dz;
          let color = M.c[v > 0.93 ? 4 : v > 0.66 ? 3 : v > 0.22 ? 2 : v > -0.38 ? 1 : 0];
          if (M.sp && 0.166 * a + 0.612 * b + 0.773 * c > M.st) color = M.sp;
          g.z[i] = depth; g.c[i] = color; g.l[i] = M.c[0]; g.id[i] = p.id; g.th[i] = p.th;
        }
      }
    }
  }

  function pix(x, y, c) {
    if (x >= 1 && y >= 1 && x <= D - 2 && y <= D - 2) out[y * D + x] = c;
  }
  function scr(x, y, z) { return [Math.floor(OX + x - y), Math.floor(OY + (x + y) / 2 - z)]; }
  // 立体の表面に置く1ドット。手前に物があれば隠れる
  function dot(x, y, z, c, tol) {
    over.push(() => {
      const [a, b] = scr(x, y, z), i = b * D + a;
      if (!cur.c[i] || cur.z[i] <= x + y + z + (tol || 3)) pix(a, b, c);
    });
  }
  // 指定した質感の上を斜めの照りが横切る
  function shine(M, t, w) {
    over.push(() => {
      const pos = t * 4 - 40;
      for (let y = 1; y < D - 1; y++) {
        for (let x = 1; x < D - 1; x++) {
          const d = x + y * 0.5 - pos;
          if (d < 0 || d >= (w || 3)) continue;
          const k = M.c.indexOf(out[y * D + x]);
          if (k > 0) out[y * D + x] = k >= 3 ? (M.sp || M.c[4]) : M.c[k + 1];
        }
      }
    });
  }
  // 画面座標 (x, y) から立ちのぼる湯気
  function steam(x, y, h, t, seed) {
    over.push(() => {
      const pts = [];
      for (let k = 0; k < h; k++) {
        const q = (((k - t / 2 + seed * 5) % 12) + 12) % 12;
        if (q >= 8) continue;
        const a = Math.round(x + Math.sin(k * 0.42 - t * Math.PI / 12 + seed * 2) * (1 + k / h * 1.4)), b = y - k;
        pts.push([a, b]);
        if (q >= 2 && q < 6 && k < h - 3) pts.push([a + 1, b]);
      }
      for (const [a, b] of pts) for (const n of NEAR) if (!out[b * D + a + n]) pix(a + (n === 1 || n === -1 ? n : 0), b + (n === D ? 1 : n === -D ? -1 : 0), VAPOR);
      for (const [a, b] of pts) pix(a, b, WHITE);
    });
  }
  // 画面座標のきらめき（at コマから10コマ）
  function twinkle(t, at, x, y, tip) {
    const age = (t - at + LOOP) % LOOP;
    if (age >= 10) return;
    const r = [0, 1, 2, 2, 3, 3, 2, 2, 1, 0][age];
    over.push(() => {
      const pts = [[x, y, WHITE]];
      for (let n = 1; n <= r; n++) {
        const c = n === r && r > 1 ? hex(tip || "#ffd43c") : WHITE;
        pts.push([x - n, y, c], [x + n, y, c], [x, y - n, c], [x, y + n, c]);
      }
      for (const [a, b] of pts) {
        if (!out[b * D + a - 1]) pix(a - 1, b, GLOW);
        if (!out[b * D + a + 1]) pix(a + 1, b, GLOW);
        if (!out[b * D + a - D]) pix(a, b - 1, GLOW);
        if (!out[b * D + a + D]) pix(a, b + 1, GLOW);
      }
      for (const [a, b, c] of pts) pix(a, b, c);
    });
  }

  function render(t) {
    if (!ready) {
      list = []; uid = 0; gid = 0; hard = 0; xf = null;
      base.c.fill(0); base.z.fill(-1e9);
      still();
      raster(base);
      baseUid = uid; ready = true;
    }
    cur.c.set(base.c); cur.l.set(base.l); cur.z.set(base.z); cur.id.set(base.id); cur.th.set(base.th);
    list = []; over = []; uid = baseUid; gid = 0; hard = 0; xf = null;
    move(t);
    raster(cur);
    out.fill(0);
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1; x < D - 1; x++) {
        const i = y * D + x;
        let c = cur.c[i];
        if (c) {
          for (let k = 0; k < 4; k++) {
            const j = i + NEAR[k];
            if (cur.c[j] && cur.id[j] !== cur.id[i] && cur.z[j] - cur.z[i] > cur.th[j]) { c = cur.l[j]; break; }
          }
          out[i] = c;
        } else if (cur.c[i - 1] || cur.c[i + 1] || cur.c[i - D] || cur.c[i + D]) out[i] = OUT;
      }
    }
    for (const o of over) o();
    ctx.putImageData(img, 0, 0);
  }

  OX = 40; OY = 52;
  const DOILY = mat("#7c72a0 #aaa2c4 #d6d2e8 #f2f0fa #ffffff");
  const LACE = mat("#686090 #8c84ac #b4aecc #d0cce2 #e8e6f4");
  const CHOUX = mat("#74340a #a25810 #d0861e #eeac38 #ffd064", "#ffeab0", 0.975, 0.22);
  const CRACK = mat("#5a2404 #7e3a08 #a65c10 #c67c1c #e09c30", null, 1, 0.22);
  const PALE = mat("#a8661c #d09434 #f2c058 #ffda7c #ffeea8", null, 1, 0.22);
  const CUSTARD = mat("#bc7c04 #e0a410 #ffca26 #ffe254 #fff296", "#fffdf0", 0.95);
  const VANILLA = mat("#3c1c08 #54300c #744810 #946018 #b47c24");
  const SUGAR = mat("#b8acc8 #dcd4e4 #f8f4f8 #ffffff #ffffff");

  // こぶのある焼き肌
  function skin(x, y, z) {
    const v = Math.sin(x * 0.52 + Math.sin(y * 0.4) * 2) * Math.cos(y * 0.47 - z * 0.3);
    if (Math.abs(v) < 0.09) return CRACK;
    return v > 0.62 ? PALE : null;
  }
  function still() {
    cyl(0, 0, 0, 1.6, 22.8, 23.2, DOILY, (x, y, z, i, a, b, c) => {
      const r = Math.hypot(x, y), th = Math.atan2(y, x);
      if (r > 21 && Math.sin(th * 20) < -0.25) return false;
      if (c > 0.5 && r > 18.6 && r < 20.4 && Math.sin(th * 40) > 0.3) return LACE;
      return null;
    });
    // 下のシュー皮
    edge(() => group(() => {
      ell(0, 0, 8.6, 17.4, 17.4, 9, CHOUX, skin, 1.6, 11);
      for (let k = 0; k < 9; k++) {
        const a = k * 0.698 + 0.2;
        ball(Math.cos(a) * 13.6, Math.sin(a) * 13.6, 6.2, 4.4, CHOUX, skin);
      }
    }));
  }
  function move(t) {
    const k = Math.sin(t * Math.PI / 12), lift = Math.max(0, k) * 1.4, wob = Math.sin(t * Math.PI / 6) * 0.35;
    // カスタードがぷるんと揺れる
    const bean = (x, y, z) => (hash(Math.floor(x * 0.9), Math.floor(y * 0.9), Math.floor(z * 0.9)) > 0.91 ? VANILLA : null);
    edge(() => group(() => {
      ell(0, 0, 13, 16.2 + wob, 16.2 + wob, 4.8, CUSTARD, bean);
      for (let i = 0; i < 11; i++) {
        const a = i * 0.571 + 0.1, rr = 14.2 + wob + (i % 3) * 0.4;
        ball(Math.cos(a) * rr, Math.sin(a) * rr, 13 + Math.sin(i * 2.6 + t * Math.PI / 12) * 0.5, 3.4, CUSTARD, bean);
      }
      chain([[14.6, 8.6, 12], [15.6, 9.2, 8.2 - wob * 2]], 2.2, 1.9, CUSTARD, bean, 0.6);
      chain([[5.5, 15.6, 12], [5.8, 16.6, 9.8 + wob * 2]], 2.1, 1.5, CUSTARD, bean, 0.6);
    }));
    // ふた
    const zc = 18.4 + lift;
    const sugar = (x, y, z) => (z > zc + 5.5 && hash(Math.floor(x * 0.95), Math.floor(y * 0.95)) > 0.62 - (z - zc - 5.5) * 0.04 ? SUGAR : skin(x, y, z));
    edge(() => group(() => {
      ell(0, 0, zc, 15.6, 15.6, 9.8, CHOUX, sugar, zc - 1.2);
      [[-6, -5, 6, 5], [5, -7, 5.4, 4.8], [7, 4, 5.4, 5], [-7, 5, 5.2, 4.8], [0, 0, 9, 5], [1, 9, 3.6, 4.4], [10, -2, 2.8, 4.2]].forEach(([x, y, z, r]) => ball(x, y, zc + z - 1.4, r, CHOUX, sugar));
    }));
    shine(CUSTARD, t, 3);
    twinkle(t, 4, 25, 20);
    twinkle(t, 16, 60, 34);
    twinkle(t, 29, 20, 52);
    twinkle(t, 40, 47, 17);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return canvas;
  };
})();
return food_cream_puff_big_iso;
},
function(){
const food_strawberry_short_iso = (() => {
  // 苺のホールケーキ　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ投影：画面x = OX + x - y、画面y = OY + (x + y) / 2 - z
  // 1ドットごとに視線 (1,1,1) を立体へ当て、面の向きで5段階の明暗を決める
  const D = 80, N = D * D, LOOP = 48;
  let OX = 40, OY = 50;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >>> 16) >>> 0;
  }
  // 暗→明の5色。sp は照りの色、st は照りの出る鋭さ、dz は境目の網点の強さ
  function mat(list, sp, st, dz) {
    return { c: list.split(" ").map(hex), sp: sp ? hex(sp) : 0, st: st || 0.97, dz: dz === undefined ? 0.14 : dz };
  }
  function hash(a, b, c) {
    const n = Math.sin(a * 127.1 + b * 311.7 + (c || 0) * 74.7) * 43758.5453;
    return n - Math.floor(n);
  }

  const OUT = hex("#251728"), WHITE = hex("#ffffff"), VAPOR = hex("#a59ec4"), GLOW = hex("#c07c18");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const NEAR = [-1, 1, -D, D];
  function layer() {
    return { c: new Uint32Array(N), l: new Uint32Array(N), z: new Float32Array(N), id: new Int16Array(N), th: new Float32Array(N) };
  }
  const base = layer(), cur = layer();
  let list = [], over = [], uid = 0, baseUid = 0, gid = 0, hard = 0, xf = null, ready = false;

  // 立体を登録。b はその座標系での外接直方体
  function add(p, b) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < 8; i++) {
      let x = b[i & 1 ? 3 : 0], y = b[i & 2 ? 4 : 1], z = b[i & 4 ? 5 : 2];
      if (xf) {
        const m = xf.m, t = xf.t, a = x, c = y, e = z;
        x = m[0] * a + m[1] * c + m[2] * e + t[0];
        y = m[3] * a + m[4] * c + m[5] * e + t[1];
        z = m[6] * a + m[7] * c + m[8] * e + t[2];
      }
      const sx = OX + x - y, sy = OY + (x + y) / 2 - z;
      x0 = Math.min(x0, sx); x1 = Math.max(x1, sx);
      y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
    }
    p.x0 = Math.max(2, Math.floor(x0)); p.x1 = Math.min(D - 3, Math.ceil(x1));
    p.y0 = Math.max(2, Math.floor(y0)); p.y1 = Math.min(D - 3, Math.ceil(y1));
    p.xf = xf; p.id = gid || ++uid; p.th = hard ? 0.6 : 7;
    list.push(p);
  }
  // ひとまとまりの部品（内側に線を引かない）。line が真なら手前の輪郭をはっきり出す
  function group(fn, line) {
    const g = gid, h = hard;
    gid = g || ++uid; hard = line ? 1 : h;
    fn();
    gid = g; hard = h;
  }
  function edge(fn) {
    const h = hard;
    hard = 1; fn(); hard = h;
  }
  // 軸 ax（0=x 1=y 2=z）まわりに a だけ回した座標系で作る
  function turn(ax, a, px, py, pz, fn) {
    const c = Math.cos(a), s = Math.sin(a), old = xf;
    let m = ax === 2 ? [c, -s, 0, s, c, 0, 0, 0, 1] : ax === 1 ? [c, 0, s, 0, 1, 0, -s, 0, c] : [1, 0, 0, 0, c, -s, 0, s, c];
    let t = [px - m[0] * px - m[1] * py - m[2] * pz, py - m[3] * px - m[4] * py - m[5] * pz, pz - m[6] * px - m[7] * py - m[8] * pz];
    if (old) {
      const A = old.m, B = m, u = t;
      m = [];
      for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) m.push(A[r * 3] * B[k] + A[r * 3 + 1] * B[3 + k] + A[r * 3 + 2] * B[6 + k]);
      t = [0, 1, 2].map(r => A[r * 3] * u[0] + A[r * 3 + 1] * u[1] + A[r * 3 + 2] * u[2] + old.t[r]);
    }
    xf = { m, t }; fn(); xf = old;
  }

  function solid(pl, b, m, f) { add({ pl, m, f }, b); }
  function box(x0, y0, z0, x1, y1, z1, m, f) {
    solid([1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], [x0, y0, z0, x1, y1, z1], m, f);
  }
  // 上から見た凸多角形（反時計回り）の柱
  function prism(pts, z0, z1, m, f) {
    const pl = [0, 0, 1, z1, 0, 0, -1, -z0];
    let ax = 1e9, ay = 1e9, bx = -1e9, by = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      pl.push(ey / l, -ex / l, 0, (ey * p[0] - ex * p[1]) / l);
      ax = Math.min(ax, p[0]); bx = Math.max(bx, p[0]); ay = Math.min(ay, p[1]); by = Math.max(by, p[1]);
    }
    solid(pl, [ax, ay, z0, bx, by, z1], m, f);
  }
  // 角を落とした長方形
  function rrect(cx, cy, a, b, k) {
    return [[a, k - b], [a, b - k], [a - k, b], [k - a, b], [-a, b - k], [-a, k - b], [k - a, -b], [a - k, -b]].map(p => [p[0] + cx, p[1] + cy]);
  }
  // 楕円体。lo / hi で上下を平らに切る
  function ell(cx, cy, cz, rx, ry, rz, m, f, lo, hi) {
    const pl = [];
    if (lo !== undefined) pl.push(0, 0, -1, -lo);
    if (hi !== undefined) pl.push(0, 0, 1, hi);
    const zl = lo === undefined ? cz - rz : Math.max(lo, cz - rz), zh = hi === undefined ? cz + rz : Math.min(hi, cz + rz);
    add({ e: [cx, cy, cz, rx, ry, rz], pl, m, f }, [cx - rx, cy - ry, zl, cx + rx, cy + ry, zh]);
  }
  function ball(x, y, z, r, m, f) { ell(x, y, z, r, r, r, m, f); }
  // 円柱・円すい台。wall を指定すると器になり、zf が内側の底（水面）
  function cyl(cx, cy, z0, z1, r0, r1, m, f, wall, zf) {
    const r = Math.max(r0, r1);
    add({ q: [cx, cy, z0, r0, (r1 - r0) / (z1 - z0), wall || 0, zf || 0, z1], pl: [0, 0, 1, z1, 0, 0, -1, -z0], m, f }, [cx - r, cy - r, z0, cx + r, cy + r, z1]);
  }
  // 点列に沿って球を並べる
  function chain(pts, r0, r1, m, f, step) {
    const len = [];
    let all = 0;
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
      len.push(l); all += l;
    }
    const n = Math.max(1, Math.ceil(all / (step || Math.max(0.7, Math.min(r0, r1) * 0.6))));
    group(() => {
      for (let j = 0; j <= n; j++) {
        let d = all * j / n, i = 0;
        while (i < len.length - 1 && d > len[i]) d -= len[i++];
        const k = len[i] ? Math.min(1, d / len[i]) : 0, a = pts[i], b = pts[i + 1];
        ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r0 + (r1 - r0) * j / n, m, f);
      }
    });
  }

  let hs = 0, hx = 0, hy = 0, hz = 0, nx = 0, ny = 0, nz = 0, hin = 0;
  function hit(p, X, Y) {
    let ox = X, oy = Y, oz = 0, dx = 1, dy = 1, dz = 1;
    if (p.xf) {
      const m = p.xf.m, t = p.xf.t, a = X - t[0], b = Y - t[1], c = -t[2];
      ox = m[0] * a + m[3] * b + m[6] * c; oy = m[1] * a + m[4] * b + m[7] * c; oz = m[2] * a + m[5] * b + m[8] * c;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
    let lo = -1e9, hi = 1e9, by = 0, pi = 0, ux = 0, uy = 0, w0 = 0, A = 0;
    const e = p.e, q = p.q, P = p.pl;
    if (e) {
      const x = (ox - e[0]) / e[3], y = (oy - e[1]) / e[4], z = (oz - e[2]) / e[5], u = dx / e[3], v = dy / e[4], w = dz / e[5];
      const a = u * u + v * v + w * w, b = x * u + y * v + z * w, E = b * b - a * (x * x + y * y + z * z - 1);
      if (E < 0) return false;
      const r = Math.sqrt(E);
      lo = (-b - r) / a; hi = (-b + r) / a; by = 1;
    }
    if (q) {
      const k = q[4];
      ux = ox - q[0]; uy = oy - q[1]; w0 = q[3] + k * (oz - q[2]);
      A = dx * dx + dy * dy - k * k * dz * dz;
      const B = ux * dx + uy * dy - k * dz * w0, E = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (E < 0 || A < 1e-6) return false;
      const r = Math.sqrt(E);
      lo = (-B - r) / A; hi = (-B + r) / A; by = 2;
    }
    for (let i = 0; i < P.length; i += 4) {
      const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - P[i] * ox - P[i + 1] * oy - P[i + 2] * oz;
      if (den > 1e-9) { const s = num / den; if (s < hi) { hi = s; by = 3; pi = i; } }
      else if (den < -1e-9) { const s = num / den; if (s > lo) lo = s; }
      else if (num < 0) return false;
    }
    if (hi < lo || !by) return false;
    let s = hi;
    hin = 0;
    if (by === 1) {
      nx = (ox + s * dx - e[0]) / (e[3] * e[3]); ny = (oy + s * dy - e[1]) / (e[4] * e[4]); nz = (oz + s * dz - e[2]) / (e[5] * e[5]);
    } else if (by === 2) {
      nx = ux + s * dx; ny = uy + s * dy; nz = -q[4] * (q[3] + q[4] * (oz + s * dz - q[2]));
    } else {
      nx = P[pi]; ny = P[pi + 1]; nz = P[pi + 2];
    }
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    if (q && q[5] && by === 3 && nz > 0.5) {
      const x = ux + s * dx, y = uy + s * dy, ri = q[3] + q[4] * (q[7] - q[2]) - q[5];
      if (x * x + y * y < ri * ri) {
        const k = q[4], v = w0 - q[5], B = ux * dx + uy * dy - k * dz * v, E = B * B - A * (ux * ux + uy * uy - v * v);
        const wall = E > 0 ? (-B - Math.sqrt(E)) / A : -1e9, floor = (q[6] - oz) / dz;
        if (floor >= wall) { s = floor; nx = 0; ny = 0; nz = 1; hin = 2; }
        else {
          s = wall;
          const a = ux + s * dx, b = uy + s * dy, l = Math.hypot(a, b) || 1;
          nx = -a / l; ny = -b / l; nz = 0.25; hin = 1;
        }
      }
    }
    hs = s; hx = ox + s * dx; hy = oy + s * dy; hz = oz + s * dz;
    return true;
  }

  // 光は左上手前から。上面＞左面＞右面
  function raster(g) {
    for (const p of list) {
      for (let y = p.y0; y <= p.y1; y++) {
        for (let x = p.x0; x <= p.x1; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X = sy + sx / 2, Y = sy - sx / 2;
          if (!hit(p, X, Y)) continue;
          const i = y * D + x, depth = X + Y + 3 * hs;
          if (depth <= g.z[i]) continue;
          let a = nx, b = ny, c = nz;
          if (p.xf) {
            const m = p.xf.m;
            a = m[0] * nx + m[1] * ny + m[2] * nz; b = m[3] * nx + m[4] * ny + m[5] * nz; c = m[6] * nx + m[7] * ny + m[8] * nz;
          }
          let M = p.m;
          if (p.f) {
            const r = p.f(hx, hy, hz, hin, a, b, c);
            if (r === false) continue;
            if (r) M = r;
          }
          const v = -0.279 * a + 0.519 * b + 0.808 * c + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * M.dz;
          let color = M.c[v > 0.93 ? 4 : v > 0.66 ? 3 : v > 0.22 ? 2 : v > -0.38 ? 1 : 0];
          if (M.sp && 0.166 * a + 0.612 * b + 0.773 * c > M.st) color = M.sp;
          g.z[i] = depth; g.c[i] = color; g.l[i] = M.c[0]; g.id[i] = p.id; g.th[i] = p.th;
        }
      }
    }
  }

  function pix(x, y, c) {
    if (x >= 1 && y >= 1 && x <= D - 2 && y <= D - 2) out[y * D + x] = c;
  }
  function scr(x, y, z) { return [Math.floor(OX + x - y), Math.floor(OY + (x + y) / 2 - z)]; }
  // 立体の表面に置く1ドット。手前に物があれば隠れる
  function dot(x, y, z, c, tol) {
    over.push(() => {
      const [a, b] = scr(x, y, z), i = b * D + a;
      if (!cur.c[i] || cur.z[i] <= x + y + z + (tol || 3)) pix(a, b, c);
    });
  }
  // 指定した質感の上を斜めの照りが横切る
  function shine(M, t, w) {
    over.push(() => {
      const pos = t * 4 - 40;
      for (let y = 1; y < D - 1; y++) {
        for (let x = 1; x < D - 1; x++) {
          const d = x + y * 0.5 - pos;
          if (d < 0 || d >= (w || 3)) continue;
          const k = M.c.indexOf(out[y * D + x]);
          if (k > 0) out[y * D + x] = k >= 3 ? (M.sp || M.c[4]) : M.c[k + 1];
        }
      }
    });
  }
  // 画面座標 (x, y) から立ちのぼる湯気
  function steam(x, y, h, t, seed) {
    over.push(() => {
      const pts = [];
      for (let k = 0; k < h; k++) {
        const q = (((k - t / 2 + seed * 5) % 12) + 12) % 12;
        if (q >= 8) continue;
        const a = Math.round(x + Math.sin(k * 0.42 - t * Math.PI / 12 + seed * 2) * (1 + k / h * 1.4)), b = y - k;
        pts.push([a, b]);
        if (q >= 2 && q < 6 && k < h - 3) pts.push([a + 1, b]);
      }
      for (const [a, b] of pts) for (const n of NEAR) if (!out[b * D + a + n]) pix(a + (n === 1 || n === -1 ? n : 0), b + (n === D ? 1 : n === -D ? -1 : 0), VAPOR);
      for (const [a, b] of pts) pix(a, b, WHITE);
    });
  }
  // 画面座標のきらめき（at コマから10コマ）
  function twinkle(t, at, x, y, tip) {
    const age = (t - at + LOOP) % LOOP;
    if (age >= 10) return;
    const r = [0, 1, 2, 2, 3, 3, 2, 2, 1, 0][age];
    over.push(() => {
      const pts = [[x, y, WHITE]];
      for (let n = 1; n <= r; n++) {
        const c = n === r && r > 1 ? hex(tip || "#ffd43c") : WHITE;
        pts.push([x - n, y, c], [x + n, y, c], [x, y - n, c], [x, y + n, c]);
      }
      for (const [a, b] of pts) {
        if (!out[b * D + a - 1]) pix(a - 1, b, GLOW);
        if (!out[b * D + a + 1]) pix(a + 1, b, GLOW);
        if (!out[b * D + a - D]) pix(a, b - 1, GLOW);
        if (!out[b * D + a + D]) pix(a, b + 1, GLOW);
      }
      for (const [a, b, c] of pts) pix(a, b, c);
    });
  }

  function render(t) {
    if (!ready) {
      list = []; uid = 0; gid = 0; hard = 0; xf = null;
      base.c.fill(0); base.z.fill(-1e9);
      still();
      raster(base);
      baseUid = uid; ready = true;
    }
    cur.c.set(base.c); cur.l.set(base.l); cur.z.set(base.z); cur.id.set(base.id); cur.th.set(base.th);
    list = []; over = []; uid = baseUid; gid = 0; hard = 0; xf = null;
    move(t);
    raster(cur);
    out.fill(0);
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1; x < D - 1; x++) {
        const i = y * D + x;
        let c = cur.c[i];
        if (c) {
          for (let k = 0; k < 4; k++) {
            const j = i + NEAR[k];
            if (cur.c[j] && cur.id[j] !== cur.id[i] && cur.z[j] - cur.z[i] > cur.th[j]) { c = cur.l[j]; break; }
          }
          out[i] = c;
        } else if (cur.c[i - 1] || cur.c[i + 1] || cur.c[i - D] || cur.c[i + D]) out[i] = OUT;
      }
    }
    for (const o of over) o();
    ctx.putImageData(img, 0, 0);
  }

  OX = 40; OY = 51;
  const STAND = mat("#54609c #7c8cc4 #aabce6 #d0e0fa #f4faff", "#ffffff", 0.97);
  const GOLD = mat("#7c4c04 #b07c0c #dca820 #fcd040 #fff088");
  const CREAM = mat("#a890b4 #d2bccc #f6e8ea #fff8f6 #ffffff", null, 1, 0.12);
  const CREAMS = mat("#9880ac #bea8c4 #dccbda #eee0e8 #faf2f6");
  const BERRY = mat("#56041c #8c0822 #c81028 #ee2c34 #ff6854", "#ffdcd4", 0.94);
  const JAM = mat("#8c1434 #b8244a #e04c68 #f47c90 #ffacb8");
  const SEED = mat("#b88410 #e0ac20 #ffd440 #ffe880 #fff8c0");
  const LEAF = mat("#0e4018 #1c6420 #32902a #58bc38 #98e458");
  const CHOCO = mat("#200a08 #3a140c #582414 #7a3a20 #9c5630", "#e0a878", 0.975);
  const PINK = mat("#b04878 #d870a0 #fc9cc4 #ffc0da #ffe4f0");

  function still() {
    cyl(0, 0, 0, 1.4, 9.6, 9, GOLD);
    cyl(0, 0, 1.4, 2.6, 6.5, 6.5, STAND);
    edge(() => cyl(0, 0, 2.6, 4.6, 22.4, 23.8, STAND, (x, y, z, i, a, b, c) => (c > 0.5 && Math.hypot(x, y) > 22 ? GOLD : null)));
    edge(() => cyl(0, 0, 4.6, 19.5, 18, 18, CREAM, (x, y, z, i, a, b, c) => {
      const th = Math.atan2(y, x);
      if (c > 0.5) {
        const r = Math.hypot(x, y);
        return r > 7.4 && r < 8.6 ? CREAMS : null;
      }
      // 中ほどの苺ジャムの層と、上から垂れるクリームの飾り
      if (z > 10.4 && z < 11.8) return JAM;
      const scallop = 17.2 - Math.abs(Math.sin(th * 9)) * 2.6;
      return z < scallop && z > scallop - 1 ? CREAMS : null;
    }));
    // すそ周りのしぼり
    for (let k = 0; k < 22; k++) {
      const a = k * Math.PI / 11;
      edge(() => ell(Math.cos(a) * 18.3, Math.sin(a) * 18.3, 5.8, 2.6, 2.6, 2.3, CREAM));
    }
    // 冠のように並ぶ苺
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4 + 0.39, x = Math.cos(a) * 12.8, y = Math.sin(a) * 12.8;
      edge(() => group(() => {
        ell(x, y, 20.4, 3.7, 3.7, 2.2, CREAM, (p, q, r) => (((Math.atan2(q - y, p - x) * 5 + r * 1.7 + 40) % 3) < 1 ? CREAMS : null));
      }));
      edge(() => group(() => {
        chain([[x, y, 23.4], [x, y, 28]], 3.3, 0.9, BERRY, (p, q, r) => (((Math.floor(p * 1.1) + Math.floor(q * 1.1) * 2 + Math.floor(r * 1.1) * 3) % 7 + 7) % 7 === 0 ? SEED : null), 0.5);
      }));
    }
    // 誕生日のチョコプレート
    edge(() => turn(2, -Math.PI / 4, 0, 0, 24, () => box(-7, -0.9, 19.5, 7, 0.9, 26.6, CHOCO, (x, y, z, i, a, b) => {
      if (b < 0.3 && a < 0.3) return null;
      if (x > 6.1 || x < -6.1 || z > 25.8 || z < 20.3) return null;
      const w = 23 + Math.sin(x * 1.5) * 1.3;
      return Math.abs(z - w) < 0.7 ? CREAM : (z < 21.6 && ((x + 20) % 3) < 1 ? PINK : null);
    })));
    for (const [x, y] of [[3, 7], [7, 3], [-7, -2], [-2, -7]]) edge(() => ball(x, y, 20.2, 1.5, PINK));
  }
  function move(t) {
    shine(BERRY, t, 3);
    // 幸せの光の粒
    [[11, 26, 0, "#ffd43c"], [68, 30, 8, "#ff8cc0"], [18, 14, 16, "#ff8cc0"], [62, 13, 24, "#ffd43c"], [40, 9, 32, "#7cd4ff"], [69, 55, 40, "#ffd43c"], [11, 52, 28, "#7cd4ff"]].forEach(([x, y, at, c]) => twinkle(t, at, x, y, c));
    [[21, 22, 0, "#ff8cc0"], [56, 16, 13, "#7cd4ff"], [68, 22, 29, "#ffd43c"], [12, 37, 37, "#ffd43c"]].forEach(([x, y, o, c]) => {
      const q = (t + o) % 48;
      over.push(() => {
        const yy = y - Math.floor(q / 8);
        if (q < 36 && !out[yy * D + x]) { pix(x, yy, hex(c)); pix(x + 1, yy, hex(c)); pix(x, yy + 1, OUT); }
      });
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return canvas;
  };
})();
return food_strawberry_short_iso;
},
function(){
const food_pancake_butter_iso = (() => {
  // 二段バターパンケーキ　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ投影：画面x = OX + x - y、画面y = OY + (x + y) / 2 - z
  // 1ドットごとに視線 (1,1,1) を立体へ当て、面の向きで5段階の明暗を決める
  const D = 80, N = D * D, LOOP = 48;
  let OX = 40, OY = 50;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >>> 16) >>> 0;
  }
  // 暗→明の5色。sp は照りの色、st は照りの出る鋭さ、dz は境目の網点の強さ
  function mat(list, sp, st, dz) {
    return { c: list.split(" ").map(hex), sp: sp ? hex(sp) : 0, st: st || 0.97, dz: dz === undefined ? 0.14 : dz };
  }
  function hash(a, b, c) {
    const n = Math.sin(a * 127.1 + b * 311.7 + (c || 0) * 74.7) * 43758.5453;
    return n - Math.floor(n);
  }

  const OUT = hex("#251728"), WHITE = hex("#ffffff"), VAPOR = hex("#a59ec4"), GLOW = hex("#c07c18");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const NEAR = [-1, 1, -D, D];
  function layer() {
    return { c: new Uint32Array(N), l: new Uint32Array(N), z: new Float32Array(N), id: new Int16Array(N), th: new Float32Array(N) };
  }
  const base = layer(), cur = layer();
  let list = [], over = [], uid = 0, baseUid = 0, gid = 0, hard = 0, xf = null, ready = false;

  // 立体を登録。b はその座標系での外接直方体
  function add(p, b) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < 8; i++) {
      let x = b[i & 1 ? 3 : 0], y = b[i & 2 ? 4 : 1], z = b[i & 4 ? 5 : 2];
      if (xf) {
        const m = xf.m, t = xf.t, a = x, c = y, e = z;
        x = m[0] * a + m[1] * c + m[2] * e + t[0];
        y = m[3] * a + m[4] * c + m[5] * e + t[1];
        z = m[6] * a + m[7] * c + m[8] * e + t[2];
      }
      const sx = OX + x - y, sy = OY + (x + y) / 2 - z;
      x0 = Math.min(x0, sx); x1 = Math.max(x1, sx);
      y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
    }
    p.x0 = Math.max(2, Math.floor(x0)); p.x1 = Math.min(D - 3, Math.ceil(x1));
    p.y0 = Math.max(2, Math.floor(y0)); p.y1 = Math.min(D - 3, Math.ceil(y1));
    p.xf = xf; p.id = gid || ++uid; p.th = hard ? 0.6 : 7;
    list.push(p);
  }
  // ひとまとまりの部品（内側に線を引かない）。line が真なら手前の輪郭をはっきり出す
  function group(fn, line) {
    const g = gid, h = hard;
    gid = g || ++uid; hard = line ? 1 : h;
    fn();
    gid = g; hard = h;
  }
  function edge(fn) {
    const h = hard;
    hard = 1; fn(); hard = h;
  }
  // 軸 ax（0=x 1=y 2=z）まわりに a だけ回した座標系で作る
  function turn(ax, a, px, py, pz, fn) {
    const c = Math.cos(a), s = Math.sin(a), old = xf;
    let m = ax === 2 ? [c, -s, 0, s, c, 0, 0, 0, 1] : ax === 1 ? [c, 0, s, 0, 1, 0, -s, 0, c] : [1, 0, 0, 0, c, -s, 0, s, c];
    let t = [px - m[0] * px - m[1] * py - m[2] * pz, py - m[3] * px - m[4] * py - m[5] * pz, pz - m[6] * px - m[7] * py - m[8] * pz];
    if (old) {
      const A = old.m, B = m, u = t;
      m = [];
      for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) m.push(A[r * 3] * B[k] + A[r * 3 + 1] * B[3 + k] + A[r * 3 + 2] * B[6 + k]);
      t = [0, 1, 2].map(r => A[r * 3] * u[0] + A[r * 3 + 1] * u[1] + A[r * 3 + 2] * u[2] + old.t[r]);
    }
    xf = { m, t }; fn(); xf = old;
  }

  function solid(pl, b, m, f) { add({ pl, m, f }, b); }
  function box(x0, y0, z0, x1, y1, z1, m, f) {
    solid([1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], [x0, y0, z0, x1, y1, z1], m, f);
  }
  // 上から見た凸多角形（反時計回り）の柱
  function prism(pts, z0, z1, m, f) {
    const pl = [0, 0, 1, z1, 0, 0, -1, -z0];
    let ax = 1e9, ay = 1e9, bx = -1e9, by = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      pl.push(ey / l, -ex / l, 0, (ey * p[0] - ex * p[1]) / l);
      ax = Math.min(ax, p[0]); bx = Math.max(bx, p[0]); ay = Math.min(ay, p[1]); by = Math.max(by, p[1]);
    }
    solid(pl, [ax, ay, z0, bx, by, z1], m, f);
  }
  // 角を落とした長方形
  function rrect(cx, cy, a, b, k) {
    return [[a, k - b], [a, b - k], [a - k, b], [k - a, b], [-a, b - k], [-a, k - b], [k - a, -b], [a - k, -b]].map(p => [p[0] + cx, p[1] + cy]);
  }
  // 楕円体。lo / hi で上下を平らに切る
  function ell(cx, cy, cz, rx, ry, rz, m, f, lo, hi) {
    const pl = [];
    if (lo !== undefined) pl.push(0, 0, -1, -lo);
    if (hi !== undefined) pl.push(0, 0, 1, hi);
    const zl = lo === undefined ? cz - rz : Math.max(lo, cz - rz), zh = hi === undefined ? cz + rz : Math.min(hi, cz + rz);
    add({ e: [cx, cy, cz, rx, ry, rz], pl, m, f }, [cx - rx, cy - ry, zl, cx + rx, cy + ry, zh]);
  }
  function ball(x, y, z, r, m, f) { ell(x, y, z, r, r, r, m, f); }
  // 円柱・円すい台。wall を指定すると器になり、zf が内側の底（水面）
  function cyl(cx, cy, z0, z1, r0, r1, m, f, wall, zf) {
    const r = Math.max(r0, r1);
    add({ q: [cx, cy, z0, r0, (r1 - r0) / (z1 - z0), wall || 0, zf || 0, z1], pl: [0, 0, 1, z1, 0, 0, -1, -z0], m, f }, [cx - r, cy - r, z0, cx + r, cy + r, z1]);
  }
  // 点列に沿って球を並べる
  function chain(pts, r0, r1, m, f, step) {
    const len = [];
    let all = 0;
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
      len.push(l); all += l;
    }
    const n = Math.max(1, Math.ceil(all / (step || Math.max(0.7, Math.min(r0, r1) * 0.6))));
    group(() => {
      for (let j = 0; j <= n; j++) {
        let d = all * j / n, i = 0;
        while (i < len.length - 1 && d > len[i]) d -= len[i++];
        const k = len[i] ? Math.min(1, d / len[i]) : 0, a = pts[i], b = pts[i + 1];
        ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r0 + (r1 - r0) * j / n, m, f);
      }
    });
  }

  let hs = 0, hx = 0, hy = 0, hz = 0, nx = 0, ny = 0, nz = 0, hin = 0;
  function hit(p, X, Y) {
    let ox = X, oy = Y, oz = 0, dx = 1, dy = 1, dz = 1;
    if (p.xf) {
      const m = p.xf.m, t = p.xf.t, a = X - t[0], b = Y - t[1], c = -t[2];
      ox = m[0] * a + m[3] * b + m[6] * c; oy = m[1] * a + m[4] * b + m[7] * c; oz = m[2] * a + m[5] * b + m[8] * c;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
    let lo = -1e9, hi = 1e9, by = 0, pi = 0, ux = 0, uy = 0, w0 = 0, A = 0;
    const e = p.e, q = p.q, P = p.pl;
    if (e) {
      const x = (ox - e[0]) / e[3], y = (oy - e[1]) / e[4], z = (oz - e[2]) / e[5], u = dx / e[3], v = dy / e[4], w = dz / e[5];
      const a = u * u + v * v + w * w, b = x * u + y * v + z * w, E = b * b - a * (x * x + y * y + z * z - 1);
      if (E < 0) return false;
      const r = Math.sqrt(E);
      lo = (-b - r) / a; hi = (-b + r) / a; by = 1;
    }
    if (q) {
      const k = q[4];
      ux = ox - q[0]; uy = oy - q[1]; w0 = q[3] + k * (oz - q[2]);
      A = dx * dx + dy * dy - k * k * dz * dz;
      const B = ux * dx + uy * dy - k * dz * w0, E = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (E < 0 || A < 1e-6) return false;
      const r = Math.sqrt(E);
      lo = (-B - r) / A; hi = (-B + r) / A; by = 2;
    }
    for (let i = 0; i < P.length; i += 4) {
      const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - P[i] * ox - P[i + 1] * oy - P[i + 2] * oz;
      if (den > 1e-9) { const s = num / den; if (s < hi) { hi = s; by = 3; pi = i; } }
      else if (den < -1e-9) { const s = num / den; if (s > lo) lo = s; }
      else if (num < 0) return false;
    }
    if (hi < lo || !by) return false;
    let s = hi;
    hin = 0;
    if (by === 1) {
      nx = (ox + s * dx - e[0]) / (e[3] * e[3]); ny = (oy + s * dy - e[1]) / (e[4] * e[4]); nz = (oz + s * dz - e[2]) / (e[5] * e[5]);
    } else if (by === 2) {
      nx = ux + s * dx; ny = uy + s * dy; nz = -q[4] * (q[3] + q[4] * (oz + s * dz - q[2]));
    } else {
      nx = P[pi]; ny = P[pi + 1]; nz = P[pi + 2];
    }
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    if (q && q[5] && by === 3 && nz > 0.5) {
      const x = ux + s * dx, y = uy + s * dy, ri = q[3] + q[4] * (q[7] - q[2]) - q[5];
      if (x * x + y * y < ri * ri) {
        const k = q[4], v = w0 - q[5], B = ux * dx + uy * dy - k * dz * v, E = B * B - A * (ux * ux + uy * uy - v * v);
        const wall = E > 0 ? (-B - Math.sqrt(E)) / A : -1e9, floor = (q[6] - oz) / dz;
        if (floor >= wall) { s = floor; nx = 0; ny = 0; nz = 1; hin = 2; }
        else {
          s = wall;
          const a = ux + s * dx, b = uy + s * dy, l = Math.hypot(a, b) || 1;
          nx = -a / l; ny = -b / l; nz = 0.25; hin = 1;
        }
      }
    }
    hs = s; hx = ox + s * dx; hy = oy + s * dy; hz = oz + s * dz;
    return true;
  }

  // 光は左上手前から。上面＞左面＞右面
  function raster(g) {
    for (const p of list) {
      for (let y = p.y0; y <= p.y1; y++) {
        for (let x = p.x0; x <= p.x1; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X = sy + sx / 2, Y = sy - sx / 2;
          if (!hit(p, X, Y)) continue;
          const i = y * D + x, depth = X + Y + 3 * hs;
          if (depth <= g.z[i]) continue;
          let a = nx, b = ny, c = nz;
          if (p.xf) {
            const m = p.xf.m;
            a = m[0] * nx + m[1] * ny + m[2] * nz; b = m[3] * nx + m[4] * ny + m[5] * nz; c = m[6] * nx + m[7] * ny + m[8] * nz;
          }
          let M = p.m;
          if (p.f) {
            const r = p.f(hx, hy, hz, hin, a, b, c);
            if (r === false) continue;
            if (r) M = r;
          }
          const v = -0.279 * a + 0.519 * b + 0.808 * c + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * M.dz;
          let color = M.c[v > 0.93 ? 4 : v > 0.66 ? 3 : v > 0.22 ? 2 : v > -0.38 ? 1 : 0];
          if (M.sp && 0.166 * a + 0.612 * b + 0.773 * c > M.st) color = M.sp;
          g.z[i] = depth; g.c[i] = color; g.l[i] = M.c[0]; g.id[i] = p.id; g.th[i] = p.th;
        }
      }
    }
  }

  function pix(x, y, c) {
    if (x >= 1 && y >= 1 && x <= D - 2 && y <= D - 2) out[y * D + x] = c;
  }
  function scr(x, y, z) { return [Math.floor(OX + x - y), Math.floor(OY + (x + y) / 2 - z)]; }
  // 立体の表面に置く1ドット。手前に物があれば隠れる
  function dot(x, y, z, c, tol) {
    over.push(() => {
      const [a, b] = scr(x, y, z), i = b * D + a;
      if (!cur.c[i] || cur.z[i] <= x + y + z + (tol || 3)) pix(a, b, c);
    });
  }
  // 指定した質感の上を斜めの照りが横切る
  function shine(M, t, w) {
    over.push(() => {
      const pos = t * 4 - 40;
      for (let y = 1; y < D - 1; y++) {
        for (let x = 1; x < D - 1; x++) {
          const d = x + y * 0.5 - pos;
          if (d < 0 || d >= (w || 3)) continue;
          const k = M.c.indexOf(out[y * D + x]);
          if (k > 0) out[y * D + x] = k >= 3 ? (M.sp || M.c[4]) : M.c[k + 1];
        }
      }
    });
  }
  // 画面座標 (x, y) から立ちのぼる湯気
  function steam(x, y, h, t, seed) {
    over.push(() => {
      const pts = [];
      for (let k = 0; k < h; k++) {
        const q = (((k - t / 2 + seed * 5) % 12) + 12) % 12;
        if (q >= 8) continue;
        const a = Math.round(x + Math.sin(k * 0.42 - t * Math.PI / 12 + seed * 2) * (1 + k / h * 1.4)), b = y - k;
        pts.push([a, b]);
        if (q >= 2 && q < 6 && k < h - 3) pts.push([a + 1, b]);
      }
      for (const [a, b] of pts) for (const n of NEAR) if (!out[b * D + a + n]) pix(a + (n === 1 || n === -1 ? n : 0), b + (n === D ? 1 : n === -D ? -1 : 0), VAPOR);
      for (const [a, b] of pts) pix(a, b, WHITE);
    });
  }
  // 画面座標のきらめき（at コマから10コマ）
  function twinkle(t, at, x, y, tip) {
    const age = (t - at + LOOP) % LOOP;
    if (age >= 10) return;
    const r = [0, 1, 2, 2, 3, 3, 2, 2, 1, 0][age];
    over.push(() => {
      const pts = [[x, y, WHITE]];
      for (let n = 1; n <= r; n++) {
        const c = n === r && r > 1 ? hex(tip || "#ffd43c") : WHITE;
        pts.push([x - n, y, c], [x + n, y, c], [x, y - n, c], [x, y + n, c]);
      }
      for (const [a, b] of pts) {
        if (!out[b * D + a - 1]) pix(a - 1, b, GLOW);
        if (!out[b * D + a + 1]) pix(a + 1, b, GLOW);
        if (!out[b * D + a - D]) pix(a, b - 1, GLOW);
        if (!out[b * D + a + D]) pix(a, b + 1, GLOW);
      }
      for (const [a, b, c] of pts) pix(a, b, c);
    });
  }

  function render(t) {
    if (!ready) {
      list = []; uid = 0; gid = 0; hard = 0; xf = null;
      base.c.fill(0); base.z.fill(-1e9);
      still();
      raster(base);
      baseUid = uid; ready = true;
    }
    cur.c.set(base.c); cur.l.set(base.l); cur.z.set(base.z); cur.id.set(base.id); cur.th.set(base.th);
    list = []; over = []; uid = baseUid; gid = 0; hard = 0; xf = null;
    move(t);
    raster(cur);
    out.fill(0);
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1; x < D - 1; x++) {
        const i = y * D + x;
        let c = cur.c[i];
        if (c) {
          for (let k = 0; k < 4; k++) {
            const j = i + NEAR[k];
            if (cur.c[j] && cur.id[j] !== cur.id[i] && cur.z[j] - cur.z[i] > cur.th[j]) { c = cur.l[j]; break; }
          }
          out[i] = c;
        } else if (cur.c[i - 1] || cur.c[i + 1] || cur.c[i - D] || cur.c[i + D]) out[i] = OUT;
      }
    }
    for (const o of over) o();
    ctx.putImageData(img, 0, 0);
  }

  OX = 40; OY = 49;
  const PLATE = mat("#7d749e #aca5c6 #d6d3e6 #efeef7 #ffffff");
  const WELL = mat("#736991 #a098ba #cbc7de #e4e2ef #f5f4fb");
  const AI = mat("#1c2e68 #2c4896 #4468bc #6c92da #a0c0f0");
  const BROWN = mat("#6c2a04 #944408 #be660e #de8c1e #f4b23c", "#ffe0a0", 0.99);
  const DEEP = mat("#54200a #723406 #9a4e0a #bc6c12 #dc9028");
  const SIDE = mat("#b47424 #d89c3c #f6c862 #ffe08a #fff0b4", null, 1, 0.12);
  const SYRUP = mat("#4c1402 #7a2602 #ac4202 #d46404 #f8920c", "#ffe8a0", 0.94);
  const BUTTER = mat("#bc8408 #e4ae1c #ffda44 #ffee84 #fffbc4", "#ffffff", 0.96);

  const lip = (th, base) => base - Math.pow(Math.max(0, Math.sin(th * 5 + 0.6)), 3) * 4.6 - Math.sin(th * 2) * 0.8;
  function cake(cx, cy, z0, R, syrup) {
    const h = 6.6;
    const pat = (x, y, z) => {
      const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy), th = Math.atan2(dy, dx);
      if (syrup) {
        if (z > z0 + h - 0.8) {
          const edgeR = 11.6 + Math.sin(th * 5 + 0.6) * 2.4 + Math.sin(th * 3) * 1.2;
          if (r < edgeR) return SYRUP;
        }
        // ふちから垂れる蜜
        if (Math.sin(th * 5 + 0.6) > 0.55 && z > lip(th, z0 + h - 0.6) && r > 9) return SYRUP;
      }
      if (z > z0 + h - 1.5) return r > R - 2 ? null : hash(Math.floor(x * 0.7), Math.floor(y * 0.7)) > 0.82 ? DEEP : BROWN;
      if (z < z0 + 1.5) return BROWN;
      return SIDE;
    };
    edge(() => group(() => {
      cyl(cx, cy, z0, z0 + h, R - 2, R - 2, SIDE, pat);
      for (let k = 0; k < 40; k++) {
        const a = k * Math.PI / 20;
        ell(cx + Math.cos(a) * (R - 3), cy + Math.sin(a) * (R - 3), z0 + h / 2, 3.1, 3.1, h / 2, SIDE, pat);
      }
    }));
  }
  function still() {
    edge(() => cyl(0, 0, 0, 3, 21, 24, PLATE, (x, y, z, i, a, b, c) => {
      const r = Math.hypot(x, y);
      if (c < 0.5 || r > 22.4) return null;
      if (r > 20.8) return AI;
      // 皿にたまった蜜
      if ((x - 15) * (x - 15) / 26 + (y - 10) * (y - 10) / 12 < 1.1) return SYRUP;
      return r < 18.5 ? WELL : null;
    }));
    cake(0, 0, 3, 17.2, true);
    cake(-0.6, -0.6, 9.6, 16.4, true);
  }
  function move(t) {
    // 四角いバターがとろける
    const m = (Math.sin(t * Math.PI / 24) + 1) / 2;
    edge(() => ell(-0.5, 0, 16.2, 6.8 + m, 6.2 + m, 0.9, BUTTER, null, 16.2));
    edge(() => turn(2, 0.4, -1, -1, 18, () => box(-5.2, -5.2, 16.4, 3.4, 3.4, 20.6 - m * 0.5, BUTTER)));
    // 蜜のしずくがふくらんで落ちる
    const q = t % 24, th = 0.82, x = -0.6 + Math.cos(th) * 16.6, y = -0.6 + Math.sin(th) * 16.6;
    const z = q < 14 ? 11.6 - q * 0.12 : 9.9 - (q - 14) * (q - 14) * 0.09;
    if (z > 3.8) edge(() => ball(x, y, z, q < 14 ? 0.9 + q * 0.07 : 1.7, SYRUP));
    shine(SYRUP, t, 3);
    shine(BUTTER, t, 2);
    steam(24, 22, 15, t, 0);
    steam(41, 14, 12, t, 1);
    steam(57, 23, 15, t, 2);
    twinkle(t, 6, 32, 30);
    twinkle(t, 21, 53, 33);
    twinkle(t, 36, 56, 55);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return canvas;
  };
})();
return food_pancake_butter_iso;
},
function(){
const food_dango_sanshoku_iso = (() => {
  // 三色花見だんご　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ投影：画面x = OX + x - y、画面y = OY + (x + y) / 2 - z
  // 1ドットごとに視線 (1,1,1) を立体へ当て、面の向きで5段階の明暗を決める
  const D = 80, N = D * D, LOOP = 48;
  let OX = 40, OY = 50;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >>> 16) >>> 0;
  }
  // 暗→明の5色。sp は照りの色、st は照りの出る鋭さ、dz は境目の網点の強さ
  function mat(list, sp, st, dz) {
    return { c: list.split(" ").map(hex), sp: sp ? hex(sp) : 0, st: st || 0.97, dz: dz === undefined ? 0.14 : dz };
  }
  function hash(a, b, c) {
    const n = Math.sin(a * 127.1 + b * 311.7 + (c || 0) * 74.7) * 43758.5453;
    return n - Math.floor(n);
  }

  const OUT = hex("#251728"), WHITE = hex("#ffffff"), VAPOR = hex("#a59ec4"), GLOW = hex("#c07c18");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const NEAR = [-1, 1, -D, D];
  function layer() {
    return { c: new Uint32Array(N), l: new Uint32Array(N), z: new Float32Array(N), id: new Int16Array(N), th: new Float32Array(N) };
  }
  const base = layer(), cur = layer();
  let list = [], over = [], uid = 0, baseUid = 0, gid = 0, hard = 0, xf = null, ready = false;

  // 立体を登録。b はその座標系での外接直方体
  function add(p, b) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < 8; i++) {
      let x = b[i & 1 ? 3 : 0], y = b[i & 2 ? 4 : 1], z = b[i & 4 ? 5 : 2];
      if (xf) {
        const m = xf.m, t = xf.t, a = x, c = y, e = z;
        x = m[0] * a + m[1] * c + m[2] * e + t[0];
        y = m[3] * a + m[4] * c + m[5] * e + t[1];
        z = m[6] * a + m[7] * c + m[8] * e + t[2];
      }
      const sx = OX + x - y, sy = OY + (x + y) / 2 - z;
      x0 = Math.min(x0, sx); x1 = Math.max(x1, sx);
      y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
    }
    p.x0 = Math.max(2, Math.floor(x0)); p.x1 = Math.min(D - 3, Math.ceil(x1));
    p.y0 = Math.max(2, Math.floor(y0)); p.y1 = Math.min(D - 3, Math.ceil(y1));
    p.xf = xf; p.id = gid || ++uid; p.th = hard ? 0.6 : 7;
    list.push(p);
  }
  // ひとまとまりの部品（内側に線を引かない）。line が真なら手前の輪郭をはっきり出す
  function group(fn, line) {
    const g = gid, h = hard;
    gid = g || ++uid; hard = line ? 1 : h;
    fn();
    gid = g; hard = h;
  }
  function edge(fn) {
    const h = hard;
    hard = 1; fn(); hard = h;
  }
  // 軸 ax（0=x 1=y 2=z）まわりに a だけ回した座標系で作る
  function turn(ax, a, px, py, pz, fn) {
    const c = Math.cos(a), s = Math.sin(a), old = xf;
    let m = ax === 2 ? [c, -s, 0, s, c, 0, 0, 0, 1] : ax === 1 ? [c, 0, s, 0, 1, 0, -s, 0, c] : [1, 0, 0, 0, c, -s, 0, s, c];
    let t = [px - m[0] * px - m[1] * py - m[2] * pz, py - m[3] * px - m[4] * py - m[5] * pz, pz - m[6] * px - m[7] * py - m[8] * pz];
    if (old) {
      const A = old.m, B = m, u = t;
      m = [];
      for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) m.push(A[r * 3] * B[k] + A[r * 3 + 1] * B[3 + k] + A[r * 3 + 2] * B[6 + k]);
      t = [0, 1, 2].map(r => A[r * 3] * u[0] + A[r * 3 + 1] * u[1] + A[r * 3 + 2] * u[2] + old.t[r]);
    }
    xf = { m, t }; fn(); xf = old;
  }

  function solid(pl, b, m, f) { add({ pl, m, f }, b); }
  function box(x0, y0, z0, x1, y1, z1, m, f) {
    solid([1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], [x0, y0, z0, x1, y1, z1], m, f);
  }
  // 上から見た凸多角形（反時計回り）の柱
  function prism(pts, z0, z1, m, f) {
    const pl = [0, 0, 1, z1, 0, 0, -1, -z0];
    let ax = 1e9, ay = 1e9, bx = -1e9, by = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      pl.push(ey / l, -ex / l, 0, (ey * p[0] - ex * p[1]) / l);
      ax = Math.min(ax, p[0]); bx = Math.max(bx, p[0]); ay = Math.min(ay, p[1]); by = Math.max(by, p[1]);
    }
    solid(pl, [ax, ay, z0, bx, by, z1], m, f);
  }
  // 角を落とした長方形
  function rrect(cx, cy, a, b, k) {
    return [[a, k - b], [a, b - k], [a - k, b], [k - a, b], [-a, b - k], [-a, k - b], [k - a, -b], [a - k, -b]].map(p => [p[0] + cx, p[1] + cy]);
  }
  // 楕円体。lo / hi で上下を平らに切る
  function ell(cx, cy, cz, rx, ry, rz, m, f, lo, hi) {
    const pl = [];
    if (lo !== undefined) pl.push(0, 0, -1, -lo);
    if (hi !== undefined) pl.push(0, 0, 1, hi);
    const zl = lo === undefined ? cz - rz : Math.max(lo, cz - rz), zh = hi === undefined ? cz + rz : Math.min(hi, cz + rz);
    add({ e: [cx, cy, cz, rx, ry, rz], pl, m, f }, [cx - rx, cy - ry, zl, cx + rx, cy + ry, zh]);
  }
  function ball(x, y, z, r, m, f) { ell(x, y, z, r, r, r, m, f); }
  // 円柱・円すい台。wall を指定すると器になり、zf が内側の底（水面）
  function cyl(cx, cy, z0, z1, r0, r1, m, f, wall, zf) {
    const r = Math.max(r0, r1);
    add({ q: [cx, cy, z0, r0, (r1 - r0) / (z1 - z0), wall || 0, zf || 0, z1], pl: [0, 0, 1, z1, 0, 0, -1, -z0], m, f }, [cx - r, cy - r, z0, cx + r, cy + r, z1]);
  }
  // 点列に沿って球を並べる
  function chain(pts, r0, r1, m, f, step) {
    const len = [];
    let all = 0;
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
      len.push(l); all += l;
    }
    const n = Math.max(1, Math.ceil(all / (step || Math.max(0.7, Math.min(r0, r1) * 0.6))));
    group(() => {
      for (let j = 0; j <= n; j++) {
        let d = all * j / n, i = 0;
        while (i < len.length - 1 && d > len[i]) d -= len[i++];
        const k = len[i] ? Math.min(1, d / len[i]) : 0, a = pts[i], b = pts[i + 1];
        ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r0 + (r1 - r0) * j / n, m, f);
      }
    });
  }

  let hs = 0, hx = 0, hy = 0, hz = 0, nx = 0, ny = 0, nz = 0, hin = 0;
  function hit(p, X, Y) {
    let ox = X, oy = Y, oz = 0, dx = 1, dy = 1, dz = 1;
    if (p.xf) {
      const m = p.xf.m, t = p.xf.t, a = X - t[0], b = Y - t[1], c = -t[2];
      ox = m[0] * a + m[3] * b + m[6] * c; oy = m[1] * a + m[4] * b + m[7] * c; oz = m[2] * a + m[5] * b + m[8] * c;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
    let lo = -1e9, hi = 1e9, by = 0, pi = 0, ux = 0, uy = 0, w0 = 0, A = 0;
    const e = p.e, q = p.q, P = p.pl;
    if (e) {
      const x = (ox - e[0]) / e[3], y = (oy - e[1]) / e[4], z = (oz - e[2]) / e[5], u = dx / e[3], v = dy / e[4], w = dz / e[5];
      const a = u * u + v * v + w * w, b = x * u + y * v + z * w, E = b * b - a * (x * x + y * y + z * z - 1);
      if (E < 0) return false;
      const r = Math.sqrt(E);
      lo = (-b - r) / a; hi = (-b + r) / a; by = 1;
    }
    if (q) {
      const k = q[4];
      ux = ox - q[0]; uy = oy - q[1]; w0 = q[3] + k * (oz - q[2]);
      A = dx * dx + dy * dy - k * k * dz * dz;
      const B = ux * dx + uy * dy - k * dz * w0, E = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (E < 0 || A < 1e-6) return false;
      const r = Math.sqrt(E);
      lo = (-B - r) / A; hi = (-B + r) / A; by = 2;
    }
    for (let i = 0; i < P.length; i += 4) {
      const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - P[i] * ox - P[i + 1] * oy - P[i + 2] * oz;
      if (den > 1e-9) { const s = num / den; if (s < hi) { hi = s; by = 3; pi = i; } }
      else if (den < -1e-9) { const s = num / den; if (s > lo) lo = s; }
      else if (num < 0) return false;
    }
    if (hi < lo || !by) return false;
    let s = hi;
    hin = 0;
    if (by === 1) {
      nx = (ox + s * dx - e[0]) / (e[3] * e[3]); ny = (oy + s * dy - e[1]) / (e[4] * e[4]); nz = (oz + s * dz - e[2]) / (e[5] * e[5]);
    } else if (by === 2) {
      nx = ux + s * dx; ny = uy + s * dy; nz = -q[4] * (q[3] + q[4] * (oz + s * dz - q[2]));
    } else {
      nx = P[pi]; ny = P[pi + 1]; nz = P[pi + 2];
    }
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    if (q && q[5] && by === 3 && nz > 0.5) {
      const x = ux + s * dx, y = uy + s * dy, ri = q[3] + q[4] * (q[7] - q[2]) - q[5];
      if (x * x + y * y < ri * ri) {
        const k = q[4], v = w0 - q[5], B = ux * dx + uy * dy - k * dz * v, E = B * B - A * (ux * ux + uy * uy - v * v);
        const wall = E > 0 ? (-B - Math.sqrt(E)) / A : -1e9, floor = (q[6] - oz) / dz;
        if (floor >= wall) { s = floor; nx = 0; ny = 0; nz = 1; hin = 2; }
        else {
          s = wall;
          const a = ux + s * dx, b = uy + s * dy, l = Math.hypot(a, b) || 1;
          nx = -a / l; ny = -b / l; nz = 0.25; hin = 1;
        }
      }
    }
    hs = s; hx = ox + s * dx; hy = oy + s * dy; hz = oz + s * dz;
    return true;
  }

  // 光は左上手前から。上面＞左面＞右面
  function raster(g) {
    for (const p of list) {
      for (let y = p.y0; y <= p.y1; y++) {
        for (let x = p.x0; x <= p.x1; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X = sy + sx / 2, Y = sy - sx / 2;
          if (!hit(p, X, Y)) continue;
          const i = y * D + x, depth = X + Y + 3 * hs;
          if (depth <= g.z[i]) continue;
          let a = nx, b = ny, c = nz;
          if (p.xf) {
            const m = p.xf.m;
            a = m[0] * nx + m[1] * ny + m[2] * nz; b = m[3] * nx + m[4] * ny + m[5] * nz; c = m[6] * nx + m[7] * ny + m[8] * nz;
          }
          let M = p.m;
          if (p.f) {
            const r = p.f(hx, hy, hz, hin, a, b, c);
            if (r === false) continue;
            if (r) M = r;
          }
          const v = -0.279 * a + 0.519 * b + 0.808 * c + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * M.dz;
          let color = M.c[v > 0.93 ? 4 : v > 0.66 ? 3 : v > 0.22 ? 2 : v > -0.38 ? 1 : 0];
          if (M.sp && 0.166 * a + 0.612 * b + 0.773 * c > M.st) color = M.sp;
          g.z[i] = depth; g.c[i] = color; g.l[i] = M.c[0]; g.id[i] = p.id; g.th[i] = p.th;
        }
      }
    }
  }

  function pix(x, y, c) {
    if (x >= 1 && y >= 1 && x <= D - 2 && y <= D - 2) out[y * D + x] = c;
  }
  function scr(x, y, z) { return [Math.floor(OX + x - y), Math.floor(OY + (x + y) / 2 - z)]; }
  // 立体の表面に置く1ドット。手前に物があれば隠れる
  function dot(x, y, z, c, tol) {
    over.push(() => {
      const [a, b] = scr(x, y, z), i = b * D + a;
      if (!cur.c[i] || cur.z[i] <= x + y + z + (tol || 3)) pix(a, b, c);
    });
  }
  // 指定した質感の上を斜めの照りが横切る
  function shine(M, t, w) {
    over.push(() => {
      const pos = t * 4 - 40;
      for (let y = 1; y < D - 1; y++) {
        for (let x = 1; x < D - 1; x++) {
          const d = x + y * 0.5 - pos;
          if (d < 0 || d >= (w || 3)) continue;
          const k = M.c.indexOf(out[y * D + x]);
          if (k > 0) out[y * D + x] = k >= 3 ? (M.sp || M.c[4]) : M.c[k + 1];
        }
      }
    });
  }
  // 画面座標 (x, y) から立ちのぼる湯気
  function steam(x, y, h, t, seed) {
    over.push(() => {
      const pts = [];
      for (let k = 0; k < h; k++) {
        const q = (((k - t / 2 + seed * 5) % 12) + 12) % 12;
        if (q >= 8) continue;
        const a = Math.round(x + Math.sin(k * 0.42 - t * Math.PI / 12 + seed * 2) * (1 + k / h * 1.4)), b = y - k;
        pts.push([a, b]);
        if (q >= 2 && q < 6 && k < h - 3) pts.push([a + 1, b]);
      }
      for (const [a, b] of pts) for (const n of NEAR) if (!out[b * D + a + n]) pix(a + (n === 1 || n === -1 ? n : 0), b + (n === D ? 1 : n === -D ? -1 : 0), VAPOR);
      for (const [a, b] of pts) pix(a, b, WHITE);
    });
  }
  // 画面座標のきらめき（at コマから10コマ）
  function twinkle(t, at, x, y, tip) {
    const age = (t - at + LOOP) % LOOP;
    if (age >= 10) return;
    const r = [0, 1, 2, 2, 3, 3, 2, 2, 1, 0][age];
    over.push(() => {
      const pts = [[x, y, WHITE]];
      for (let n = 1; n <= r; n++) {
        const c = n === r && r > 1 ? hex(tip || "#ffd43c") : WHITE;
        pts.push([x - n, y, c], [x + n, y, c], [x, y - n, c], [x, y + n, c]);
      }
      for (const [a, b] of pts) {
        if (!out[b * D + a - 1]) pix(a - 1, b, GLOW);
        if (!out[b * D + a + 1]) pix(a + 1, b, GLOW);
        if (!out[b * D + a - D]) pix(a, b - 1, GLOW);
        if (!out[b * D + a + D]) pix(a, b + 1, GLOW);
      }
      for (const [a, b, c] of pts) pix(a, b, c);
    });
  }

  function render(t) {
    if (!ready) {
      list = []; uid = 0; gid = 0; hard = 0; xf = null;
      base.c.fill(0); base.z.fill(-1e9);
      still();
      raster(base);
      baseUid = uid; ready = true;
    }
    cur.c.set(base.c); cur.l.set(base.l); cur.z.set(base.z); cur.id.set(base.id); cur.th.set(base.th);
    list = []; over = []; uid = baseUid; gid = 0; hard = 0; xf = null;
    move(t);
    raster(cur);
    out.fill(0);
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1; x < D - 1; x++) {
        const i = y * D + x;
        let c = cur.c[i];
        if (c) {
          for (let k = 0; k < 4; k++) {
            const j = i + NEAR[k];
            if (cur.c[j] && cur.id[j] !== cur.id[i] && cur.z[j] - cur.z[i] > cur.th[j]) { c = cur.l[j]; break; }
          }
          out[i] = c;
        } else if (cur.c[i - 1] || cur.c[i + 1] || cur.c[i - D] || cur.c[i + D]) out[i] = OUT;
      }
    }
    for (const o of over) o();
    ctx.putImageData(img, 0, 0);
  }

  OX = 40; OY = 49;
  const LACQ = mat("#120a14 #221424 #382238 #523654 #7a587c", "#cbb4d0", 0.975);
  const SHU = mat("#4c060c #780c12 #a81a18 #d03424 #ee6440", "#ffc4a8", 0.975);
  const GOLD = mat("#7c4c04 #b07c0c #dca820 #fcd040 #fff088");
  const BAMBOO = mat("#6e4614 #a07424 #c89c40 #e4c062 #f8e494");
  const PINK = mat("#a43c6c #d45c8c #f88cae #ffb4cc #ffdae6", "#ffffff", 0.945);
  const SNOW = mat("#a096bc #c8c0da #ece8f2 #fcfaf8 #ffffff", "#ffffff", 0.96);
  const YOMOGI = mat("#284c1c #467428 #6c9e38 #96c454 #c4e686", "#f0ffc8", 0.955);
  const FLECK = mat("#1c3814 #32581c #4c7c28 #6ca038 #94c454");

  function still() {
    prism(rrect(0, 0, 17.5, 17.5, 3), 0, 3.6, LACQ, (x, y, z, i, a, b, c) => {
      if (c < 0.5) return z > 1.4 && z < 2.4 ? GOLD : null;
      const u = Math.max(Math.abs(x), Math.abs(y));
      return u > 15.2 ? null : u > 14 ? GOLD : SHU;
    });
  }
  // 串の奥から、桜色・白・よもぎ
  function skewer(x, t, delay) {
    edge(() => chain([[x, -19.5, 10], [x, 23.5, 10]], 1.15, 1.15, BAMBOO, null, 0.6));
    [[-11, PINK, null], [0, SNOW, null], [11, YOMOGI, FLECK]].forEach(([y, m, f], i) => {
      const s = Math.sin((t - i * 4 - delay) * Math.PI / 12), up = Math.max(0, s) * 2, sq = Math.max(0, -s) * 0.5;
      edge(() => ell(x, y, 10.2 + up - sq, 5.7 + sq * 0.6, 5.7 + sq * 0.6, 5.8 - sq, m,
        f ? (a, b, c) => (hash(Math.floor(a * 0.9), Math.floor(b * 0.9), Math.floor((c - up) * 0.9)) > 0.86 ? f : null) : null));
      dot(x - 2, y + 1, 15.2 + up - sq, WHITE, 4);
    });
  }
  function move(t) {
    skewer(-7.6, t, 0);
    skewer(7.6, t, 8);
    // 舞う桜の花びら
    [[12, 4, 0, 30], [62, 2, 17, 34], [30, 0, 33, 18], [70, 26, 41, 30]].forEach(([x, y, o, h], i) => {
      const q = (t + o) % 48;
      if (q >= 40) return;
      const a = x + Math.round(Math.sin(q * Math.PI / 10 + i) * 3), b = y + 3 + Math.floor(q * h / 40);
      const flip = Math.floor(q / 4) % 2;
      over.push(() => {
        const cells = flip ? [[0, 0, "#ffd4e2"], [1, 0, "#ff9cbc"], [1, 1, "#ff9cbc"], [2, 1, "#e0648c"]] : [[0, 1, "#ff9cbc"], [1, 0, "#ffd4e2"], [1, 1, "#ff9cbc"], [2, 0, "#e0648c"]];
        if (cells.some(([c, d]) => cur.c[(b + d) * D + a + c])) return;
        for (const [c, d] of cells) for (const [e, f] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!out[(b + d + f) * D + a + c + e]) pix(a + c + e, b + d + f, hex("#a8406c"));
        for (const [c, d, col] of cells) pix(a + c, b + d, hex(col));
      });
    });
    twinkle(t, 10, 33, 20);
    twinkle(t, 34, 64, 48);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return canvas;
  };
})();
return food_dango_sanshoku_iso;
},
function(){
const drink_hot_coffee_cup_iso = (() => {
  // ホットコーヒー　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ投影：画面x = OX + x - y、画面y = OY + (x + y) / 2 - z
  // 1ドットごとに視線 (1,1,1) を立体へ当て、面の向きで5段階の明暗を決める
  const D = 80, N = D * D, LOOP = 48;
  let OX = 40, OY = 50;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >>> 16) >>> 0;
  }
  // 暗→明の5色。sp は照りの色、st は照りの出る鋭さ、dz は境目の網点の強さ
  function mat(list, sp, st, dz) {
    return { c: list.split(" ").map(hex), sp: sp ? hex(sp) : 0, st: st || 0.97, dz: dz === undefined ? 0.14 : dz };
  }
  function hash(a, b, c) {
    const n = Math.sin(a * 127.1 + b * 311.7 + (c || 0) * 74.7) * 43758.5453;
    return n - Math.floor(n);
  }

  const OUT = hex("#251728"), WHITE = hex("#ffffff"), VAPOR = hex("#a59ec4"), GLOW = hex("#c07c18");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const NEAR = [-1, 1, -D, D];
  function layer() {
    return { c: new Uint32Array(N), l: new Uint32Array(N), z: new Float32Array(N), id: new Int16Array(N), th: new Float32Array(N) };
  }
  const base = layer(), cur = layer();
  let list = [], over = [], uid = 0, baseUid = 0, gid = 0, hard = 0, xf = null, ready = false;

  // 立体を登録。b はその座標系での外接直方体
  function add(p, b) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < 8; i++) {
      let x = b[i & 1 ? 3 : 0], y = b[i & 2 ? 4 : 1], z = b[i & 4 ? 5 : 2];
      if (xf) {
        const m = xf.m, t = xf.t, a = x, c = y, e = z;
        x = m[0] * a + m[1] * c + m[2] * e + t[0];
        y = m[3] * a + m[4] * c + m[5] * e + t[1];
        z = m[6] * a + m[7] * c + m[8] * e + t[2];
      }
      const sx = OX + x - y, sy = OY + (x + y) / 2 - z;
      x0 = Math.min(x0, sx); x1 = Math.max(x1, sx);
      y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
    }
    p.x0 = Math.max(2, Math.floor(x0)); p.x1 = Math.min(D - 3, Math.ceil(x1));
    p.y0 = Math.max(2, Math.floor(y0)); p.y1 = Math.min(D - 3, Math.ceil(y1));
    p.xf = xf; p.id = gid || ++uid; p.th = hard ? 0.6 : 7;
    list.push(p);
  }
  // ひとまとまりの部品（内側に線を引かない）。line が真なら手前の輪郭をはっきり出す
  function group(fn, line) {
    const g = gid, h = hard;
    gid = g || ++uid; hard = line ? 1 : h;
    fn();
    gid = g; hard = h;
  }
  function edge(fn) {
    const h = hard;
    hard = 1; fn(); hard = h;
  }
  // 軸 ax（0=x 1=y 2=z）まわりに a だけ回した座標系で作る
  function turn(ax, a, px, py, pz, fn) {
    const c = Math.cos(a), s = Math.sin(a), old = xf;
    let m = ax === 2 ? [c, -s, 0, s, c, 0, 0, 0, 1] : ax === 1 ? [c, 0, s, 0, 1, 0, -s, 0, c] : [1, 0, 0, 0, c, -s, 0, s, c];
    let t = [px - m[0] * px - m[1] * py - m[2] * pz, py - m[3] * px - m[4] * py - m[5] * pz, pz - m[6] * px - m[7] * py - m[8] * pz];
    if (old) {
      const A = old.m, B = m, u = t;
      m = [];
      for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) m.push(A[r * 3] * B[k] + A[r * 3 + 1] * B[3 + k] + A[r * 3 + 2] * B[6 + k]);
      t = [0, 1, 2].map(r => A[r * 3] * u[0] + A[r * 3 + 1] * u[1] + A[r * 3 + 2] * u[2] + old.t[r]);
    }
    xf = { m, t }; fn(); xf = old;
  }

  function solid(pl, b, m, f) { add({ pl, m, f }, b); }
  function box(x0, y0, z0, x1, y1, z1, m, f) {
    solid([1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], [x0, y0, z0, x1, y1, z1], m, f);
  }
  // 上から見た凸多角形（反時計回り）の柱
  function prism(pts, z0, z1, m, f) {
    const pl = [0, 0, 1, z1, 0, 0, -1, -z0];
    let ax = 1e9, ay = 1e9, bx = -1e9, by = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      pl.push(ey / l, -ex / l, 0, (ey * p[0] - ex * p[1]) / l);
      ax = Math.min(ax, p[0]); bx = Math.max(bx, p[0]); ay = Math.min(ay, p[1]); by = Math.max(by, p[1]);
    }
    solid(pl, [ax, ay, z0, bx, by, z1], m, f);
  }
  // 角を落とした長方形
  function rrect(cx, cy, a, b, k) {
    return [[a, k - b], [a, b - k], [a - k, b], [k - a, b], [-a, b - k], [-a, k - b], [k - a, -b], [a - k, -b]].map(p => [p[0] + cx, p[1] + cy]);
  }
  // 楕円体。lo / hi で上下を平らに切る
  function ell(cx, cy, cz, rx, ry, rz, m, f, lo, hi) {
    const pl = [];
    if (lo !== undefined) pl.push(0, 0, -1, -lo);
    if (hi !== undefined) pl.push(0, 0, 1, hi);
    const zl = lo === undefined ? cz - rz : Math.max(lo, cz - rz), zh = hi === undefined ? cz + rz : Math.min(hi, cz + rz);
    add({ e: [cx, cy, cz, rx, ry, rz], pl, m, f }, [cx - rx, cy - ry, zl, cx + rx, cy + ry, zh]);
  }
  function ball(x, y, z, r, m, f) { ell(x, y, z, r, r, r, m, f); }
  // 円柱・円すい台。wall を指定すると器になり、zf が内側の底（水面）
  function cyl(cx, cy, z0, z1, r0, r1, m, f, wall, zf) {
    const r = Math.max(r0, r1);
    add({ q: [cx, cy, z0, r0, (r1 - r0) / (z1 - z0), wall || 0, zf || 0, z1], pl: [0, 0, 1, z1, 0, 0, -1, -z0], m, f }, [cx - r, cy - r, z0, cx + r, cy + r, z1]);
  }
  // 点列に沿って球を並べる
  function chain(pts, r0, r1, m, f, step) {
    const len = [];
    let all = 0;
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
      len.push(l); all += l;
    }
    const n = Math.max(1, Math.ceil(all / (step || Math.max(0.7, Math.min(r0, r1) * 0.6))));
    group(() => {
      for (let j = 0; j <= n; j++) {
        let d = all * j / n, i = 0;
        while (i < len.length - 1 && d > len[i]) d -= len[i++];
        const k = len[i] ? Math.min(1, d / len[i]) : 0, a = pts[i], b = pts[i + 1];
        ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r0 + (r1 - r0) * j / n, m, f);
      }
    });
  }

  let hs = 0, hx = 0, hy = 0, hz = 0, nx = 0, ny = 0, nz = 0, hin = 0;
  function hit(p, X, Y) {
    let ox = X, oy = Y, oz = 0, dx = 1, dy = 1, dz = 1;
    if (p.xf) {
      const m = p.xf.m, t = p.xf.t, a = X - t[0], b = Y - t[1], c = -t[2];
      ox = m[0] * a + m[3] * b + m[6] * c; oy = m[1] * a + m[4] * b + m[7] * c; oz = m[2] * a + m[5] * b + m[8] * c;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
    let lo = -1e9, hi = 1e9, by = 0, pi = 0, ux = 0, uy = 0, w0 = 0, A = 0;
    const e = p.e, q = p.q, P = p.pl;
    if (e) {
      const x = (ox - e[0]) / e[3], y = (oy - e[1]) / e[4], z = (oz - e[2]) / e[5], u = dx / e[3], v = dy / e[4], w = dz / e[5];
      const a = u * u + v * v + w * w, b = x * u + y * v + z * w, E = b * b - a * (x * x + y * y + z * z - 1);
      if (E < 0) return false;
      const r = Math.sqrt(E);
      lo = (-b - r) / a; hi = (-b + r) / a; by = 1;
    }
    if (q) {
      const k = q[4];
      ux = ox - q[0]; uy = oy - q[1]; w0 = q[3] + k * (oz - q[2]);
      A = dx * dx + dy * dy - k * k * dz * dz;
      const B = ux * dx + uy * dy - k * dz * w0, E = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (E < 0 || A < 1e-6) return false;
      const r = Math.sqrt(E);
      lo = (-B - r) / A; hi = (-B + r) / A; by = 2;
    }
    for (let i = 0; i < P.length; i += 4) {
      const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - P[i] * ox - P[i + 1] * oy - P[i + 2] * oz;
      if (den > 1e-9) { const s = num / den; if (s < hi) { hi = s; by = 3; pi = i; } }
      else if (den < -1e-9) { const s = num / den; if (s > lo) lo = s; }
      else if (num < 0) return false;
    }
    if (hi < lo || !by) return false;
    let s = hi;
    hin = 0;
    if (by === 1) {
      nx = (ox + s * dx - e[0]) / (e[3] * e[3]); ny = (oy + s * dy - e[1]) / (e[4] * e[4]); nz = (oz + s * dz - e[2]) / (e[5] * e[5]);
    } else if (by === 2) {
      nx = ux + s * dx; ny = uy + s * dy; nz = -q[4] * (q[3] + q[4] * (oz + s * dz - q[2]));
    } else {
      nx = P[pi]; ny = P[pi + 1]; nz = P[pi + 2];
    }
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    if (q && q[5] && by === 3 && nz > 0.5) {
      const x = ux + s * dx, y = uy + s * dy, ri = q[3] + q[4] * (q[7] - q[2]) - q[5];
      if (x * x + y * y < ri * ri) {
        const k = q[4], v = w0 - q[5], B = ux * dx + uy * dy - k * dz * v, E = B * B - A * (ux * ux + uy * uy - v * v);
        const wall = E > 0 ? (-B - Math.sqrt(E)) / A : -1e9, floor = (q[6] - oz) / dz;
        if (floor >= wall) { s = floor; nx = 0; ny = 0; nz = 1; hin = 2; }
        else {
          s = wall;
          const a = ux + s * dx, b = uy + s * dy, l = Math.hypot(a, b) || 1;
          nx = -a / l; ny = -b / l; nz = 0.25; hin = 1;
        }
      }
    }
    hs = s; hx = ox + s * dx; hy = oy + s * dy; hz = oz + s * dz;
    return true;
  }

  // 光は左上手前から。上面＞左面＞右面
  function raster(g) {
    for (const p of list) {
      for (let y = p.y0; y <= p.y1; y++) {
        for (let x = p.x0; x <= p.x1; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X = sy + sx / 2, Y = sy - sx / 2;
          if (!hit(p, X, Y)) continue;
          const i = y * D + x, depth = X + Y + 3 * hs;
          if (depth <= g.z[i]) continue;
          let a = nx, b = ny, c = nz;
          if (p.xf) {
            const m = p.xf.m;
            a = m[0] * nx + m[1] * ny + m[2] * nz; b = m[3] * nx + m[4] * ny + m[5] * nz; c = m[6] * nx + m[7] * ny + m[8] * nz;
          }
          let M = p.m;
          if (p.f) {
            const r = p.f(hx, hy, hz, hin, a, b, c);
            if (r === false) continue;
            if (r) M = r;
          }
          const v = -0.279 * a + 0.519 * b + 0.808 * c + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * M.dz;
          let color = M.c[v > 0.93 ? 4 : v > 0.66 ? 3 : v > 0.22 ? 2 : v > -0.38 ? 1 : 0];
          if (M.sp && 0.166 * a + 0.612 * b + 0.773 * c > M.st) color = M.sp;
          g.z[i] = depth; g.c[i] = color; g.l[i] = M.c[0]; g.id[i] = p.id; g.th[i] = p.th;
        }
      }
    }
  }

  function pix(x, y, c) {
    if (x >= 1 && y >= 1 && x <= D - 2 && y <= D - 2) out[y * D + x] = c;
  }
  function scr(x, y, z) { return [Math.floor(OX + x - y), Math.floor(OY + (x + y) / 2 - z)]; }
  // 立体の表面に置く1ドット。手前に物があれば隠れる
  function dot(x, y, z, c, tol) {
    over.push(() => {
      const [a, b] = scr(x, y, z), i = b * D + a;
      if (!cur.c[i] || cur.z[i] <= x + y + z + (tol || 3)) pix(a, b, c);
    });
  }
  // 指定した質感の上を斜めの照りが横切る
  function shine(M, t, w) {
    over.push(() => {
      const pos = t * 4 - 40;
      for (let y = 1; y < D - 1; y++) {
        for (let x = 1; x < D - 1; x++) {
          const d = x + y * 0.5 - pos;
          if (d < 0 || d >= (w || 3)) continue;
          const k = M.c.indexOf(out[y * D + x]);
          if (k > 0) out[y * D + x] = k >= 3 ? (M.sp || M.c[4]) : M.c[k + 1];
        }
      }
    });
  }
  // 画面座標 (x, y) から立ちのぼる湯気
  function steam(x, y, h, t, seed) {
    over.push(() => {
      const pts = [];
      for (let k = 0; k < h; k++) {
        const q = (((k - t / 2 + seed * 5) % 12) + 12) % 12;
        if (q >= 8) continue;
        const a = Math.round(x + Math.sin(k * 0.42 - t * Math.PI / 12 + seed * 2) * (1 + k / h * 1.4)), b = y - k;
        pts.push([a, b]);
        if (q >= 2 && q < 6 && k < h - 3) pts.push([a + 1, b]);
      }
      for (const [a, b] of pts) for (const n of NEAR) if (!out[b * D + a + n]) pix(a + (n === 1 || n === -1 ? n : 0), b + (n === D ? 1 : n === -D ? -1 : 0), VAPOR);
      for (const [a, b] of pts) pix(a, b, WHITE);
    });
  }
  // 画面座標のきらめき（at コマから10コマ）
  function twinkle(t, at, x, y, tip) {
    const age = (t - at + LOOP) % LOOP;
    if (age >= 10) return;
    const r = [0, 1, 2, 2, 3, 3, 2, 2, 1, 0][age];
    over.push(() => {
      const pts = [[x, y, WHITE]];
      for (let n = 1; n <= r; n++) {
        const c = n === r && r > 1 ? hex(tip || "#ffd43c") : WHITE;
        pts.push([x - n, y, c], [x + n, y, c], [x, y - n, c], [x, y + n, c]);
      }
      for (const [a, b] of pts) {
        if (!out[b * D + a - 1]) pix(a - 1, b, GLOW);
        if (!out[b * D + a + 1]) pix(a + 1, b, GLOW);
        if (!out[b * D + a - D]) pix(a, b - 1, GLOW);
        if (!out[b * D + a + D]) pix(a, b + 1, GLOW);
      }
      for (const [a, b, c] of pts) pix(a, b, c);
    });
  }

  function render(t) {
    if (!ready) {
      list = []; uid = 0; gid = 0; hard = 0; xf = null;
      base.c.fill(0); base.z.fill(-1e9);
      still();
      raster(base);
      baseUid = uid; ready = true;
    }
    cur.c.set(base.c); cur.l.set(base.l); cur.z.set(base.z); cur.id.set(base.id); cur.th.set(base.th);
    list = []; over = []; uid = baseUid; gid = 0; hard = 0; xf = null;
    move(t);
    raster(cur);
    out.fill(0);
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1; x < D - 1; x++) {
        const i = y * D + x;
        let c = cur.c[i];
        if (c) {
          for (let k = 0; k < 4; k++) {
            const j = i + NEAR[k];
            if (cur.c[j] && cur.id[j] !== cur.id[i] && cur.z[j] - cur.z[i] > cur.th[j]) { c = cur.l[j]; break; }
          }
          out[i] = c;
        } else if (cur.c[i - 1] || cur.c[i + 1] || cur.c[i - D] || cur.c[i + D]) out[i] = OUT;
      }
    }
    for (const o of over) o();
    ctx.putImageData(img, 0, 0);
  }

  OX = 39; OY = 57;
  const CUP = mat("#8880a8 #b4aecb #dcd9ea #f5f4fb #ffffff", "#ffffff", 0.975);
  const SHADE = mat("#7a719c #9c94ba #c4bfd8 #e2dfee #f6f5fc");
  const BAND = mat("#64181c #902c20 #bc4a26 #dc7034 #f4a056", "#ffd0a0", 0.97);
  const GOLD = mat("#8c5a08 #c08c14 #eab82c #ffdc54 #fff29c");
  const COFFEE = mat("#0e040a #1c0a0c #2e1408 #4a240c #6c3a14", "#a8703c", 0.985, 0.08);
  const CREMA = mat("#5a2a08 #7e4210 #a8621c #cc8630 #e8ac54");
  const BEAN = mat("#2a0c04 #441808 #66280c #8c4014 #b46424", "#e8ac70", 0.965);

  function still() {
    cyl(0, 0, 0, 1.5, 15, 16, CUP);
    edge(() => cyl(0, 0, 1.5, 4.4, 19, 22, CUP, (x, y, z, inside, a, b, c) => {
      if (inside === 2) return Math.hypot(x, y) < 15.5 ? SHADE : null;
      const r = Math.hypot(x, y);
      return c > 0.5 && r > 20.6 ? BAND : null;
    }, 2, 3.2));
    edge(() => group(() => {
      cyl(0, 0, 3.2, 29, 12.6, 14.6, CUP, (x, y, z, inside) => {
        if (inside === 2) {
          const r = Math.hypot(x, y);
          if (r > 10.6) return CREMA;
          return r > 9.4 && hash(Math.floor(x), Math.floor(y)) > 0.45 ? CREMA : COFFEE;
        }
        if (inside === 1) return SHADE;
        if (z > 9 && z < 15) return z > 10 && z < 14 ? BAND : GOLD;
        return null;
      }, 2.1, 25.4);
    }));
    // 持ち手
    edge(() => chain([[9, -9, 24.5], [13.4, -13.4, 24.5], [15.2, -15.2, 19], [13.6, -13.6, 12.5], [9, -9, 10]], 2.3, 2.3, CUP, null, 0.8));
    // ソーサーの豆
    for (const [x, y, a] of [[9, 16, 0.4], [14.5, 11.5, 2]]) {
      edge(() => turn(2, a, x, y, 5, () => ell(x, y, 4.8, 3, 2.1, 1.9, BEAN, (p, q, r) => (Math.abs(q - y - Math.sin((p - x) * 1.3) * 0.5) < 0.45 && r > 5 ? COFFEE : null))));
    }
  }
  function move(t) {
    // 珈琲の面をすべる照り
    const a = t * Math.PI / 24;
    for (let k = 0; k < 7; k++) {
      const th = a + k * 0.14, r = 6.6;
      dot(Math.cos(th) * r, Math.sin(th) * r, 25.4, hex(k > 1 && k < 5 ? "#e4b47c" : "#8c5428"), 3);
    }
    for (let k = 0; k < 3; k++) {
      const th = a + Math.PI + k * 0.2;
      dot(Math.cos(th) * 4, Math.sin(th) * 4, 25.4, hex("#8c5428"), 3);
    }
    shine(BAND, t, 3);
    steam(30, 27, 19, t, 0);
    steam(39, 25, 23, t, 1);
    steam(48, 28, 18, t, 2);
    twinkle(t, 10, 29, 47);
    twinkle(t, 34, 59, 68);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return canvas;
  };
})();
return drink_hot_coffee_cup_iso;
},
function(){
const drink_cafe_au_lait_iso = (() => {
  // カフェオレボウル　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ投影：画面x = OX + x - y、画面y = OY + (x + y) / 2 - z
  // 1ドットごとに視線 (1,1,1) を立体へ当て、面の向きで5段階の明暗を決める
  const D = 80, N = D * D, LOOP = 48;
  let OX = 40, OY = 50;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >>> 16) >>> 0;
  }
  // 暗→明の5色。sp は照りの色、st は照りの出る鋭さ、dz は境目の網点の強さ
  function mat(list, sp, st, dz) {
    return { c: list.split(" ").map(hex), sp: sp ? hex(sp) : 0, st: st || 0.97, dz: dz === undefined ? 0.14 : dz };
  }
  function hash(a, b, c) {
    const n = Math.sin(a * 127.1 + b * 311.7 + (c || 0) * 74.7) * 43758.5453;
    return n - Math.floor(n);
  }

  const OUT = hex("#251728"), WHITE = hex("#ffffff"), VAPOR = hex("#a59ec4"), GLOW = hex("#c07c18");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const NEAR = [-1, 1, -D, D];
  function layer() {
    return { c: new Uint32Array(N), l: new Uint32Array(N), z: new Float32Array(N), id: new Int16Array(N), th: new Float32Array(N) };
  }
  const base = layer(), cur = layer();
  let list = [], over = [], uid = 0, baseUid = 0, gid = 0, hard = 0, xf = null, ready = false;

  // 立体を登録。b はその座標系での外接直方体
  function add(p, b) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < 8; i++) {
      let x = b[i & 1 ? 3 : 0], y = b[i & 2 ? 4 : 1], z = b[i & 4 ? 5 : 2];
      if (xf) {
        const m = xf.m, t = xf.t, a = x, c = y, e = z;
        x = m[0] * a + m[1] * c + m[2] * e + t[0];
        y = m[3] * a + m[4] * c + m[5] * e + t[1];
        z = m[6] * a + m[7] * c + m[8] * e + t[2];
      }
      const sx = OX + x - y, sy = OY + (x + y) / 2 - z;
      x0 = Math.min(x0, sx); x1 = Math.max(x1, sx);
      y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
    }
    p.x0 = Math.max(2, Math.floor(x0)); p.x1 = Math.min(D - 3, Math.ceil(x1));
    p.y0 = Math.max(2, Math.floor(y0)); p.y1 = Math.min(D - 3, Math.ceil(y1));
    p.xf = xf; p.id = gid || ++uid; p.th = hard ? 0.6 : 7;
    list.push(p);
  }
  // ひとまとまりの部品（内側に線を引かない）。line が真なら手前の輪郭をはっきり出す
  function group(fn, line) {
    const g = gid, h = hard;
    gid = g || ++uid; hard = line ? 1 : h;
    fn();
    gid = g; hard = h;
  }
  function edge(fn) {
    const h = hard;
    hard = 1; fn(); hard = h;
  }
  // 軸 ax（0=x 1=y 2=z）まわりに a だけ回した座標系で作る
  function turn(ax, a, px, py, pz, fn) {
    const c = Math.cos(a), s = Math.sin(a), old = xf;
    let m = ax === 2 ? [c, -s, 0, s, c, 0, 0, 0, 1] : ax === 1 ? [c, 0, s, 0, 1, 0, -s, 0, c] : [1, 0, 0, 0, c, -s, 0, s, c];
    let t = [px - m[0] * px - m[1] * py - m[2] * pz, py - m[3] * px - m[4] * py - m[5] * pz, pz - m[6] * px - m[7] * py - m[8] * pz];
    if (old) {
      const A = old.m, B = m, u = t;
      m = [];
      for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) m.push(A[r * 3] * B[k] + A[r * 3 + 1] * B[3 + k] + A[r * 3 + 2] * B[6 + k]);
      t = [0, 1, 2].map(r => A[r * 3] * u[0] + A[r * 3 + 1] * u[1] + A[r * 3 + 2] * u[2] + old.t[r]);
    }
    xf = { m, t }; fn(); xf = old;
  }

  function solid(pl, b, m, f) { add({ pl, m, f }, b); }
  function box(x0, y0, z0, x1, y1, z1, m, f) {
    solid([1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], [x0, y0, z0, x1, y1, z1], m, f);
  }
  // 上から見た凸多角形（反時計回り）の柱
  function prism(pts, z0, z1, m, f) {
    const pl = [0, 0, 1, z1, 0, 0, -1, -z0];
    let ax = 1e9, ay = 1e9, bx = -1e9, by = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      pl.push(ey / l, -ex / l, 0, (ey * p[0] - ex * p[1]) / l);
      ax = Math.min(ax, p[0]); bx = Math.max(bx, p[0]); ay = Math.min(ay, p[1]); by = Math.max(by, p[1]);
    }
    solid(pl, [ax, ay, z0, bx, by, z1], m, f);
  }
  // 角を落とした長方形
  function rrect(cx, cy, a, b, k) {
    return [[a, k - b], [a, b - k], [a - k, b], [k - a, b], [-a, b - k], [-a, k - b], [k - a, -b], [a - k, -b]].map(p => [p[0] + cx, p[1] + cy]);
  }
  // 楕円体。lo / hi で上下を平らに切る
  function ell(cx, cy, cz, rx, ry, rz, m, f, lo, hi) {
    const pl = [];
    if (lo !== undefined) pl.push(0, 0, -1, -lo);
    if (hi !== undefined) pl.push(0, 0, 1, hi);
    const zl = lo === undefined ? cz - rz : Math.max(lo, cz - rz), zh = hi === undefined ? cz + rz : Math.min(hi, cz + rz);
    add({ e: [cx, cy, cz, rx, ry, rz], pl, m, f }, [cx - rx, cy - ry, zl, cx + rx, cy + ry, zh]);
  }
  function ball(x, y, z, r, m, f) { ell(x, y, z, r, r, r, m, f); }
  // 円柱・円すい台。wall を指定すると器になり、zf が内側の底（水面）
  function cyl(cx, cy, z0, z1, r0, r1, m, f, wall, zf) {
    const r = Math.max(r0, r1);
    add({ q: [cx, cy, z0, r0, (r1 - r0) / (z1 - z0), wall || 0, zf || 0, z1], pl: [0, 0, 1, z1, 0, 0, -1, -z0], m, f }, [cx - r, cy - r, z0, cx + r, cy + r, z1]);
  }
  // 点列に沿って球を並べる
  function chain(pts, r0, r1, m, f, step) {
    const len = [];
    let all = 0;
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
      len.push(l); all += l;
    }
    const n = Math.max(1, Math.ceil(all / (step || Math.max(0.7, Math.min(r0, r1) * 0.6))));
    group(() => {
      for (let j = 0; j <= n; j++) {
        let d = all * j / n, i = 0;
        while (i < len.length - 1 && d > len[i]) d -= len[i++];
        const k = len[i] ? Math.min(1, d / len[i]) : 0, a = pts[i], b = pts[i + 1];
        ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r0 + (r1 - r0) * j / n, m, f);
      }
    });
  }

  let hs = 0, hx = 0, hy = 0, hz = 0, nx = 0, ny = 0, nz = 0, hin = 0;
  function hit(p, X, Y) {
    let ox = X, oy = Y, oz = 0, dx = 1, dy = 1, dz = 1;
    if (p.xf) {
      const m = p.xf.m, t = p.xf.t, a = X - t[0], b = Y - t[1], c = -t[2];
      ox = m[0] * a + m[3] * b + m[6] * c; oy = m[1] * a + m[4] * b + m[7] * c; oz = m[2] * a + m[5] * b + m[8] * c;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
    let lo = -1e9, hi = 1e9, by = 0, pi = 0, ux = 0, uy = 0, w0 = 0, A = 0;
    const e = p.e, q = p.q, P = p.pl;
    if (e) {
      const x = (ox - e[0]) / e[3], y = (oy - e[1]) / e[4], z = (oz - e[2]) / e[5], u = dx / e[3], v = dy / e[4], w = dz / e[5];
      const a = u * u + v * v + w * w, b = x * u + y * v + z * w, E = b * b - a * (x * x + y * y + z * z - 1);
      if (E < 0) return false;
      const r = Math.sqrt(E);
      lo = (-b - r) / a; hi = (-b + r) / a; by = 1;
    }
    if (q) {
      const k = q[4];
      ux = ox - q[0]; uy = oy - q[1]; w0 = q[3] + k * (oz - q[2]);
      A = dx * dx + dy * dy - k * k * dz * dz;
      const B = ux * dx + uy * dy - k * dz * w0, E = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (E < 0 || A < 1e-6) return false;
      const r = Math.sqrt(E);
      lo = (-B - r) / A; hi = (-B + r) / A; by = 2;
    }
    for (let i = 0; i < P.length; i += 4) {
      const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - P[i] * ox - P[i + 1] * oy - P[i + 2] * oz;
      if (den > 1e-9) { const s = num / den; if (s < hi) { hi = s; by = 3; pi = i; } }
      else if (den < -1e-9) { const s = num / den; if (s > lo) lo = s; }
      else if (num < 0) return false;
    }
    if (hi < lo || !by) return false;
    let s = hi;
    hin = 0;
    if (by === 1) {
      nx = (ox + s * dx - e[0]) / (e[3] * e[3]); ny = (oy + s * dy - e[1]) / (e[4] * e[4]); nz = (oz + s * dz - e[2]) / (e[5] * e[5]);
    } else if (by === 2) {
      nx = ux + s * dx; ny = uy + s * dy; nz = -q[4] * (q[3] + q[4] * (oz + s * dz - q[2]));
    } else {
      nx = P[pi]; ny = P[pi + 1]; nz = P[pi + 2];
    }
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    if (q && q[5] && by === 3 && nz > 0.5) {
      const x = ux + s * dx, y = uy + s * dy, ri = q[3] + q[4] * (q[7] - q[2]) - q[5];
      if (x * x + y * y < ri * ri) {
        const k = q[4], v = w0 - q[5], B = ux * dx + uy * dy - k * dz * v, E = B * B - A * (ux * ux + uy * uy - v * v);
        const wall = E > 0 ? (-B - Math.sqrt(E)) / A : -1e9, floor = (q[6] - oz) / dz;
        if (floor >= wall) { s = floor; nx = 0; ny = 0; nz = 1; hin = 2; }
        else {
          s = wall;
          const a = ux + s * dx, b = uy + s * dy, l = Math.hypot(a, b) || 1;
          nx = -a / l; ny = -b / l; nz = 0.25; hin = 1;
        }
      }
    }
    hs = s; hx = ox + s * dx; hy = oy + s * dy; hz = oz + s * dz;
    return true;
  }

  // 光は左上手前から。上面＞左面＞右面
  function raster(g) {
    for (const p of list) {
      for (let y = p.y0; y <= p.y1; y++) {
        for (let x = p.x0; x <= p.x1; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X = sy + sx / 2, Y = sy - sx / 2;
          if (!hit(p, X, Y)) continue;
          const i = y * D + x, depth = X + Y + 3 * hs;
          if (depth <= g.z[i]) continue;
          let a = nx, b = ny, c = nz;
          if (p.xf) {
            const m = p.xf.m;
            a = m[0] * nx + m[1] * ny + m[2] * nz; b = m[3] * nx + m[4] * ny + m[5] * nz; c = m[6] * nx + m[7] * ny + m[8] * nz;
          }
          let M = p.m;
          if (p.f) {
            const r = p.f(hx, hy, hz, hin, a, b, c);
            if (r === false) continue;
            if (r) M = r;
          }
          const v = -0.279 * a + 0.519 * b + 0.808 * c + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * M.dz;
          let color = M.c[v > 0.93 ? 4 : v > 0.66 ? 3 : v > 0.22 ? 2 : v > -0.38 ? 1 : 0];
          if (M.sp && 0.166 * a + 0.612 * b + 0.773 * c > M.st) color = M.sp;
          g.z[i] = depth; g.c[i] = color; g.l[i] = M.c[0]; g.id[i] = p.id; g.th[i] = p.th;
        }
      }
    }
  }

  function pix(x, y, c) {
    if (x >= 1 && y >= 1 && x <= D - 2 && y <= D - 2) out[y * D + x] = c;
  }
  function scr(x, y, z) { return [Math.floor(OX + x - y), Math.floor(OY + (x + y) / 2 - z)]; }
  // 立体の表面に置く1ドット。手前に物があれば隠れる
  function dot(x, y, z, c, tol) {
    over.push(() => {
      const [a, b] = scr(x, y, z), i = b * D + a;
      if (!cur.c[i] || cur.z[i] <= x + y + z + (tol || 3)) pix(a, b, c);
    });
  }
  // 指定した質感の上を斜めの照りが横切る
  function shine(M, t, w) {
    over.push(() => {
      const pos = t * 4 - 40;
      for (let y = 1; y < D - 1; y++) {
        for (let x = 1; x < D - 1; x++) {
          const d = x + y * 0.5 - pos;
          if (d < 0 || d >= (w || 3)) continue;
          const k = M.c.indexOf(out[y * D + x]);
          if (k > 0) out[y * D + x] = k >= 3 ? (M.sp || M.c[4]) : M.c[k + 1];
        }
      }
    });
  }
  // 画面座標 (x, y) から立ちのぼる湯気
  function steam(x, y, h, t, seed) {
    over.push(() => {
      const pts = [];
      for (let k = 0; k < h; k++) {
        const q = (((k - t / 2 + seed * 5) % 12) + 12) % 12;
        if (q >= 8) continue;
        const a = Math.round(x + Math.sin(k * 0.42 - t * Math.PI / 12 + seed * 2) * (1 + k / h * 1.4)), b = y - k;
        pts.push([a, b]);
        if (q >= 2 && q < 6 && k < h - 3) pts.push([a + 1, b]);
      }
      for (const [a, b] of pts) for (const n of NEAR) if (!out[b * D + a + n]) pix(a + (n === 1 || n === -1 ? n : 0), b + (n === D ? 1 : n === -D ? -1 : 0), VAPOR);
      for (const [a, b] of pts) pix(a, b, WHITE);
    });
  }
  // 画面座標のきらめき（at コマから10コマ）
  function twinkle(t, at, x, y, tip) {
    const age = (t - at + LOOP) % LOOP;
    if (age >= 10) return;
    const r = [0, 1, 2, 2, 3, 3, 2, 2, 1, 0][age];
    over.push(() => {
      const pts = [[x, y, WHITE]];
      for (let n = 1; n <= r; n++) {
        const c = n === r && r > 1 ? hex(tip || "#ffd43c") : WHITE;
        pts.push([x - n, y, c], [x + n, y, c], [x, y - n, c], [x, y + n, c]);
      }
      for (const [a, b] of pts) {
        if (!out[b * D + a - 1]) pix(a - 1, b, GLOW);
        if (!out[b * D + a + 1]) pix(a + 1, b, GLOW);
        if (!out[b * D + a - D]) pix(a, b - 1, GLOW);
        if (!out[b * D + a + D]) pix(a, b + 1, GLOW);
      }
      for (const [a, b, c] of pts) pix(a, b, c);
    });
  }

  function render(t) {
    if (!ready) {
      list = []; uid = 0; gid = 0; hard = 0; xf = null;
      base.c.fill(0); base.z.fill(-1e9);
      still();
      raster(base);
      baseUid = uid; ready = true;
    }
    cur.c.set(base.c); cur.l.set(base.l); cur.z.set(base.z); cur.id.set(base.id); cur.th.set(base.th);
    list = []; over = []; uid = baseUid; gid = 0; hard = 0; xf = null;
    move(t);
    raster(cur);
    out.fill(0);
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1; x < D - 1; x++) {
        const i = y * D + x;
        let c = cur.c[i];
        if (c) {
          for (let k = 0; k < 4; k++) {
            const j = i + NEAR[k];
            if (cur.c[j] && cur.id[j] !== cur.id[i] && cur.z[j] - cur.z[i] > cur.th[j]) { c = cur.l[j]; break; }
          }
          out[i] = c;
        } else if (cur.c[i - 1] || cur.c[i + 1] || cur.c[i - D] || cur.c[i + D]) out[i] = OUT;
      }
    }
    for (const o of over) o();
    ctx.putImageData(img, 0, 0);
  }

  OX = 40; OY = 57;
  const CLAY = mat("#94644c #c0906c #e8c498 #fae0b8 #fff2da", "#ffffff", 0.97);
  const INNER = mat("#8c6450 #b48c70 #dcbc9a #f2dcbc #fff0da");
  const BLUE = mat("#182460 #24388c #3854b4 #5c7cd4 #8cacf0", "#d0e0ff", 0.975);
  const FOOT = mat("#5c2c14 #843e18 #ac5a24 #cc7c3c #e8a460");
  const AULAIT = mat("#6c361a #945428 #bc7a3c #d89c5a #f0c084", "#ffe0b0", 0.99, 0.1);
  const SWIRL = mat("#a8744c #c89464 #e4b886 #f4d4a8 #fceacc", null, 1, 0.1);
  const FOAM = mat("#b08868 #d4b08c #f0d8b4 #fcecd2 #fffaee", "#ffffff", 0.97);
  const PUFF = mat("#c0a080 #e0c8a4 #f8e8c8 #fff6e2 #ffffff", "#ffffff", 0.95);

  function still() {
    cyl(0, 0, 0, 3.6, 10.2, 11, FOOT);
    edge(() => cyl(0, 0, 3.6, 24, 13.6, 23.2, CLAY, (x, y, z, inside, a, b, c) => {
      if (inside === 2) {
        const r = Math.hypot(x, y), th = Math.atan2(y, x);
        // ミルクの渦
        const s = (r - th * 1.6 + 40) % 6.6;
        if (r > 18.6) return FOAM;
        return s < 1.5 && r > 5 ? SWIRL : AULAIT;
      }
      if (inside === 1) return z > 22.4 ? CLAY : INNER;
      if (c > 0.5) return null;
      if ((z > 17.6 && z < 19.6) || (z > 9 && z < 10.2)) return BLUE;
      if (z > 12 && z < 16) {
        const u = Math.atan2(y, x) * 20;
        const d = Math.hypot(((u % 7) + 7) % 7 - 3.5, z - 14);
        return d < 1.7 ? BLUE : null;
      }
      return null;
    }, 2.5, 20.6));
  }
  function move(t) {
    // ふわふわの泡
    [[-7, -3, 5.6, 0], [-9.5, 3.5, 4.4, 7], [-3, 4, 4.6, 14], [-1.5, -7.5, 4, 21], [-5.5, 8.5, 3, 28], [2.5, -1, 3.4, 35], [-11.5, -2.5, 3, 42]].forEach(([x, y, r, o], i) => {
      const s = Math.sin((t + o) * Math.PI / 12) * 0.35;
      edge(() => ell(x, y, 20.8, r + s, r + s, r * 0.62 + s, i % 3 === 0 ? PUFF : FOAM, (a, b, c) => (hash(Math.floor(a * 1.1), Math.floor(b * 1.1), i) > 0.9 ? SWIRL : null), 20.6));
    });
    [[7, 6, 1.5, 0], [10, 1, 1.1, 12], [4, 10.5, 1.2, 24], [11, -6, 1, 36]].forEach(([x, y, r, o]) => {
      const age = (t + o) % 48;
      if (age < 36) edge(() => ell(x, y, 20.6, r, r, r * 0.8, FOAM, null, 20.6));
    });
    shine(BLUE, t, 3);
    steam(28, 24, 17, t, 0);
    steam(41, 19, 17, t, 1);
    steam(54, 25, 17, t, 2);
    twinkle(t, 7, 24, 47);
    twinkle(t, 30, 55, 57);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return canvas;
  };
})();
return drink_cafe_au_lait_iso;
},
function(){
const drink_green_tea_hot_iso = (() => {
  // 熱い緑茶の湯呑み　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ投影：画面x = OX + x - y、画面y = OY + (x + y) / 2 - z
  // 1ドットごとに視線 (1,1,1) を立体へ当て、面の向きで5段階の明暗を決める
  const D = 80, N = D * D, LOOP = 48;
  let OX = 40, OY = 50;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >>> 16) >>> 0;
  }
  // 暗→明の5色。sp は照りの色、st は照りの出る鋭さ、dz は境目の網点の強さ
  function mat(list, sp, st, dz) {
    return { c: list.split(" ").map(hex), sp: sp ? hex(sp) : 0, st: st || 0.97, dz: dz === undefined ? 0.14 : dz };
  }
  function hash(a, b, c) {
    const n = Math.sin(a * 127.1 + b * 311.7 + (c || 0) * 74.7) * 43758.5453;
    return n - Math.floor(n);
  }

  const OUT = hex("#251728"), WHITE = hex("#ffffff"), VAPOR = hex("#a59ec4"), GLOW = hex("#c07c18");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const NEAR = [-1, 1, -D, D];
  function layer() {
    return { c: new Uint32Array(N), l: new Uint32Array(N), z: new Float32Array(N), id: new Int16Array(N), th: new Float32Array(N) };
  }
  const base = layer(), cur = layer();
  let list = [], over = [], uid = 0, baseUid = 0, gid = 0, hard = 0, xf = null, ready = false;

  // 立体を登録。b はその座標系での外接直方体
  function add(p, b) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < 8; i++) {
      let x = b[i & 1 ? 3 : 0], y = b[i & 2 ? 4 : 1], z = b[i & 4 ? 5 : 2];
      if (xf) {
        const m = xf.m, t = xf.t, a = x, c = y, e = z;
        x = m[0] * a + m[1] * c + m[2] * e + t[0];
        y = m[3] * a + m[4] * c + m[5] * e + t[1];
        z = m[6] * a + m[7] * c + m[8] * e + t[2];
      }
      const sx = OX + x - y, sy = OY + (x + y) / 2 - z;
      x0 = Math.min(x0, sx); x1 = Math.max(x1, sx);
      y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
    }
    p.x0 = Math.max(2, Math.floor(x0)); p.x1 = Math.min(D - 3, Math.ceil(x1));
    p.y0 = Math.max(2, Math.floor(y0)); p.y1 = Math.min(D - 3, Math.ceil(y1));
    p.xf = xf; p.id = gid || ++uid; p.th = hard ? 0.6 : 7;
    list.push(p);
  }
  // ひとまとまりの部品（内側に線を引かない）。line が真なら手前の輪郭をはっきり出す
  function group(fn, line) {
    const g = gid, h = hard;
    gid = g || ++uid; hard = line ? 1 : h;
    fn();
    gid = g; hard = h;
  }
  function edge(fn) {
    const h = hard;
    hard = 1; fn(); hard = h;
  }
  // 軸 ax（0=x 1=y 2=z）まわりに a だけ回した座標系で作る
  function turn(ax, a, px, py, pz, fn) {
    const c = Math.cos(a), s = Math.sin(a), old = xf;
    let m = ax === 2 ? [c, -s, 0, s, c, 0, 0, 0, 1] : ax === 1 ? [c, 0, s, 0, 1, 0, -s, 0, c] : [1, 0, 0, 0, c, -s, 0, s, c];
    let t = [px - m[0] * px - m[1] * py - m[2] * pz, py - m[3] * px - m[4] * py - m[5] * pz, pz - m[6] * px - m[7] * py - m[8] * pz];
    if (old) {
      const A = old.m, B = m, u = t;
      m = [];
      for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) m.push(A[r * 3] * B[k] + A[r * 3 + 1] * B[3 + k] + A[r * 3 + 2] * B[6 + k]);
      t = [0, 1, 2].map(r => A[r * 3] * u[0] + A[r * 3 + 1] * u[1] + A[r * 3 + 2] * u[2] + old.t[r]);
    }
    xf = { m, t }; fn(); xf = old;
  }

  function solid(pl, b, m, f) { add({ pl, m, f }, b); }
  function box(x0, y0, z0, x1, y1, z1, m, f) {
    solid([1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], [x0, y0, z0, x1, y1, z1], m, f);
  }
  // 上から見た凸多角形（反時計回り）の柱
  function prism(pts, z0, z1, m, f) {
    const pl = [0, 0, 1, z1, 0, 0, -1, -z0];
    let ax = 1e9, ay = 1e9, bx = -1e9, by = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      pl.push(ey / l, -ex / l, 0, (ey * p[0] - ex * p[1]) / l);
      ax = Math.min(ax, p[0]); bx = Math.max(bx, p[0]); ay = Math.min(ay, p[1]); by = Math.max(by, p[1]);
    }
    solid(pl, [ax, ay, z0, bx, by, z1], m, f);
  }
  // 角を落とした長方形
  function rrect(cx, cy, a, b, k) {
    return [[a, k - b], [a, b - k], [a - k, b], [k - a, b], [-a, b - k], [-a, k - b], [k - a, -b], [a - k, -b]].map(p => [p[0] + cx, p[1] + cy]);
  }
  // 楕円体。lo / hi で上下を平らに切る
  function ell(cx, cy, cz, rx, ry, rz, m, f, lo, hi) {
    const pl = [];
    if (lo !== undefined) pl.push(0, 0, -1, -lo);
    if (hi !== undefined) pl.push(0, 0, 1, hi);
    const zl = lo === undefined ? cz - rz : Math.max(lo, cz - rz), zh = hi === undefined ? cz + rz : Math.min(hi, cz + rz);
    add({ e: [cx, cy, cz, rx, ry, rz], pl, m, f }, [cx - rx, cy - ry, zl, cx + rx, cy + ry, zh]);
  }
  function ball(x, y, z, r, m, f) { ell(x, y, z, r, r, r, m, f); }
  // 円柱・円すい台。wall を指定すると器になり、zf が内側の底（水面）
  function cyl(cx, cy, z0, z1, r0, r1, m, f, wall, zf) {
    const r = Math.max(r0, r1);
    add({ q: [cx, cy, z0, r0, (r1 - r0) / (z1 - z0), wall || 0, zf || 0, z1], pl: [0, 0, 1, z1, 0, 0, -1, -z0], m, f }, [cx - r, cy - r, z0, cx + r, cy + r, z1]);
  }
  // 点列に沿って球を並べる
  function chain(pts, r0, r1, m, f, step) {
    const len = [];
    let all = 0;
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
      len.push(l); all += l;
    }
    const n = Math.max(1, Math.ceil(all / (step || Math.max(0.7, Math.min(r0, r1) * 0.6))));
    group(() => {
      for (let j = 0; j <= n; j++) {
        let d = all * j / n, i = 0;
        while (i < len.length - 1 && d > len[i]) d -= len[i++];
        const k = len[i] ? Math.min(1, d / len[i]) : 0, a = pts[i], b = pts[i + 1];
        ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r0 + (r1 - r0) * j / n, m, f);
      }
    });
  }

  let hs = 0, hx = 0, hy = 0, hz = 0, nx = 0, ny = 0, nz = 0, hin = 0;
  function hit(p, X, Y) {
    let ox = X, oy = Y, oz = 0, dx = 1, dy = 1, dz = 1;
    if (p.xf) {
      const m = p.xf.m, t = p.xf.t, a = X - t[0], b = Y - t[1], c = -t[2];
      ox = m[0] * a + m[3] * b + m[6] * c; oy = m[1] * a + m[4] * b + m[7] * c; oz = m[2] * a + m[5] * b + m[8] * c;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
    let lo = -1e9, hi = 1e9, by = 0, pi = 0, ux = 0, uy = 0, w0 = 0, A = 0;
    const e = p.e, q = p.q, P = p.pl;
    if (e) {
      const x = (ox - e[0]) / e[3], y = (oy - e[1]) / e[4], z = (oz - e[2]) / e[5], u = dx / e[3], v = dy / e[4], w = dz / e[5];
      const a = u * u + v * v + w * w, b = x * u + y * v + z * w, E = b * b - a * (x * x + y * y + z * z - 1);
      if (E < 0) return false;
      const r = Math.sqrt(E);
      lo = (-b - r) / a; hi = (-b + r) / a; by = 1;
    }
    if (q) {
      const k = q[4];
      ux = ox - q[0]; uy = oy - q[1]; w0 = q[3] + k * (oz - q[2]);
      A = dx * dx + dy * dy - k * k * dz * dz;
      const B = ux * dx + uy * dy - k * dz * w0, E = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (E < 0 || A < 1e-6) return false;
      const r = Math.sqrt(E);
      lo = (-B - r) / A; hi = (-B + r) / A; by = 2;
    }
    for (let i = 0; i < P.length; i += 4) {
      const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - P[i] * ox - P[i + 1] * oy - P[i + 2] * oz;
      if (den > 1e-9) { const s = num / den; if (s < hi) { hi = s; by = 3; pi = i; } }
      else if (den < -1e-9) { const s = num / den; if (s > lo) lo = s; }
      else if (num < 0) return false;
    }
    if (hi < lo || !by) return false;
    let s = hi;
    hin = 0;
    if (by === 1) {
      nx = (ox + s * dx - e[0]) / (e[3] * e[3]); ny = (oy + s * dy - e[1]) / (e[4] * e[4]); nz = (oz + s * dz - e[2]) / (e[5] * e[5]);
    } else if (by === 2) {
      nx = ux + s * dx; ny = uy + s * dy; nz = -q[4] * (q[3] + q[4] * (oz + s * dz - q[2]));
    } else {
      nx = P[pi]; ny = P[pi + 1]; nz = P[pi + 2];
    }
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    if (q && q[5] && by === 3 && nz > 0.5) {
      const x = ux + s * dx, y = uy + s * dy, ri = q[3] + q[4] * (q[7] - q[2]) - q[5];
      if (x * x + y * y < ri * ri) {
        const k = q[4], v = w0 - q[5], B = ux * dx + uy * dy - k * dz * v, E = B * B - A * (ux * ux + uy * uy - v * v);
        const wall = E > 0 ? (-B - Math.sqrt(E)) / A : -1e9, floor = (q[6] - oz) / dz;
        if (floor >= wall) { s = floor; nx = 0; ny = 0; nz = 1; hin = 2; }
        else {
          s = wall;
          const a = ux + s * dx, b = uy + s * dy, l = Math.hypot(a, b) || 1;
          nx = -a / l; ny = -b / l; nz = 0.25; hin = 1;
        }
      }
    }
    hs = s; hx = ox + s * dx; hy = oy + s * dy; hz = oz + s * dz;
    return true;
  }

  // 光は左上手前から。上面＞左面＞右面
  function raster(g) {
    for (const p of list) {
      for (let y = p.y0; y <= p.y1; y++) {
        for (let x = p.x0; x <= p.x1; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X = sy + sx / 2, Y = sy - sx / 2;
          if (!hit(p, X, Y)) continue;
          const i = y * D + x, depth = X + Y + 3 * hs;
          if (depth <= g.z[i]) continue;
          let a = nx, b = ny, c = nz;
          if (p.xf) {
            const m = p.xf.m;
            a = m[0] * nx + m[1] * ny + m[2] * nz; b = m[3] * nx + m[4] * ny + m[5] * nz; c = m[6] * nx + m[7] * ny + m[8] * nz;
          }
          let M = p.m;
          if (p.f) {
            const r = p.f(hx, hy, hz, hin, a, b, c);
            if (r === false) continue;
            if (r) M = r;
          }
          const v = -0.279 * a + 0.519 * b + 0.808 * c + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * M.dz;
          let color = M.c[v > 0.93 ? 4 : v > 0.66 ? 3 : v > 0.22 ? 2 : v > -0.38 ? 1 : 0];
          if (M.sp && 0.166 * a + 0.612 * b + 0.773 * c > M.st) color = M.sp;
          g.z[i] = depth; g.c[i] = color; g.l[i] = M.c[0]; g.id[i] = p.id; g.th[i] = p.th;
        }
      }
    }
  }

  function pix(x, y, c) {
    if (x >= 1 && y >= 1 && x <= D - 2 && y <= D - 2) out[y * D + x] = c;
  }
  function scr(x, y, z) { return [Math.floor(OX + x - y), Math.floor(OY + (x + y) / 2 - z)]; }
  // 立体の表面に置く1ドット。手前に物があれば隠れる
  function dot(x, y, z, c, tol) {
    over.push(() => {
      const [a, b] = scr(x, y, z), i = b * D + a;
      if (!cur.c[i] || cur.z[i] <= x + y + z + (tol || 3)) pix(a, b, c);
    });
  }
  // 指定した質感の上を斜めの照りが横切る
  function shine(M, t, w) {
    over.push(() => {
      const pos = t * 4 - 40;
      for (let y = 1; y < D - 1; y++) {
        for (let x = 1; x < D - 1; x++) {
          const d = x + y * 0.5 - pos;
          if (d < 0 || d >= (w || 3)) continue;
          const k = M.c.indexOf(out[y * D + x]);
          if (k > 0) out[y * D + x] = k >= 3 ? (M.sp || M.c[4]) : M.c[k + 1];
        }
      }
    });
  }
  // 画面座標 (x, y) から立ちのぼる湯気
  function steam(x, y, h, t, seed) {
    over.push(() => {
      const pts = [];
      for (let k = 0; k < h; k++) {
        const q = (((k - t / 2 + seed * 5) % 12) + 12) % 12;
        if (q >= 8) continue;
        const a = Math.round(x + Math.sin(k * 0.42 - t * Math.PI / 12 + seed * 2) * (1 + k / h * 1.4)), b = y - k;
        pts.push([a, b]);
        if (q >= 2 && q < 6 && k < h - 3) pts.push([a + 1, b]);
      }
      for (const [a, b] of pts) for (const n of NEAR) if (!out[b * D + a + n]) pix(a + (n === 1 || n === -1 ? n : 0), b + (n === D ? 1 : n === -D ? -1 : 0), VAPOR);
      for (const [a, b] of pts) pix(a, b, WHITE);
    });
  }
  // 画面座標のきらめき（at コマから10コマ）
  function twinkle(t, at, x, y, tip) {
    const age = (t - at + LOOP) % LOOP;
    if (age >= 10) return;
    const r = [0, 1, 2, 2, 3, 3, 2, 2, 1, 0][age];
    over.push(() => {
      const pts = [[x, y, WHITE]];
      for (let n = 1; n <= r; n++) {
        const c = n === r && r > 1 ? hex(tip || "#ffd43c") : WHITE;
        pts.push([x - n, y, c], [x + n, y, c], [x, y - n, c], [x, y + n, c]);
      }
      for (const [a, b] of pts) {
        if (!out[b * D + a - 1]) pix(a - 1, b, GLOW);
        if (!out[b * D + a + 1]) pix(a + 1, b, GLOW);
        if (!out[b * D + a - D]) pix(a, b - 1, GLOW);
        if (!out[b * D + a + D]) pix(a, b + 1, GLOW);
      }
      for (const [a, b, c] of pts) pix(a, b, c);
    });
  }

  function render(t) {
    if (!ready) {
      list = []; uid = 0; gid = 0; hard = 0; xf = null;
      base.c.fill(0); base.z.fill(-1e9);
      still();
      raster(base);
      baseUid = uid; ready = true;
    }
    cur.c.set(base.c); cur.l.set(base.l); cur.z.set(base.z); cur.id.set(base.id); cur.th.set(base.th);
    list = []; over = []; uid = baseUid; gid = 0; hard = 0; xf = null;
    move(t);
    raster(cur);
    out.fill(0);
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1; x < D - 1; x++) {
        const i = y * D + x;
        let c = cur.c[i];
        if (c) {
          for (let k = 0; k < 4; k++) {
            const j = i + NEAR[k];
            if (cur.c[j] && cur.id[j] !== cur.id[i] && cur.z[j] - cur.z[i] > cur.th[j]) { c = cur.l[j]; break; }
          }
          out[i] = c;
        } else if (cur.c[i - 1] || cur.c[i + 1] || cur.c[i - D] || cur.c[i + D]) out[i] = OUT;
      }
    }
    for (const o of over) o();
    ctx.putImageData(img, 0, 0);
  }

  OX = 40; OY = 60;
  const CUP = mat("#8884ac #b2b0ce #dcdcec #f4f5fb #ffffff", "#ffffff", 0.975);
  const INNER = mat("#807ca4 #a4a2c2 #c8c8dc #e4e4f0 #f8f9fd");
  const AI = mat("#101c54 #1a2c7c #2a46a8 #4a6ccc #7c9cea", "#c8dcff", 0.975);
  const AIL = mat("#3c5c9c #5880bc #7ca4d8 #a4c4ec #d0e4fc");
  const WOOD = mat("#32120c #541e12 #7a3018 #a04822 #c46c34", "#f0b070", 0.975);
  const RING = mat("#24100a #3e160e #5c2414 #7c361a #a05028");
  const TEA = mat("#3c5404 #5e7a06 #8aa40e #b6c426 #dce45a", "#fbffc0", 0.99, 0.08);
  const TEAL = mat("#6e8c08 #96b014 #bed02c #dce454 #f4f890", null, 1, 0.08);
  const STALK = mat("#1c3c04 #2c5408 #48740e #6e9a1c #9cc438");

  function still() {
    // 木の茶托
    cyl(0, 0, 0, 1.6, 17, 18, WOOD);
    edge(() => cyl(0, 0, 1.6, 5, 20.2, 23, WOOD, (x, y, z, inside, a, b, c) => {
      const r = Math.hypot(x, y);
      if (inside === 2 || c > 0.5) return ((r + Math.sin(Math.atan2(y, x) * 3) * 0.8) % 4.6) < 0.9 ? RING : null;
      return null;
    }, 2.2, 3.4));
    cyl(0, 0, 3.4, 6, 9.8, 10, CUP);
    edge(() => cyl(0, 0, 6, 34, 13.2, 15.4, CUP, (x, y, z, inside, a, b, c) => {
      if (inside === 2) {
        const r = Math.hypot(x, y);
        return r < 8 && ((r + 1) % 4) < 1 ? TEAL : r > 11.4 ? TEAL : TEA;
      }
      if (inside === 1) return z > 32.4 ? CUP : INNER;
      if (c > 0.5) return AI;
      if (z > 30.4 && z < 31.8) return AI;
      if ((z > 9 && z < 11) || (z > 12.2 && z < 13.2)) return AI;
      // 染付の山と波
      const u = Math.atan2(y, x) * 15;
      const m = 23 - Math.abs(((u - 3) % 15 + 15) % 15 - 7.5) * 1.05;
      if (z < m && z > 14.6) return z > m - 1.6 ? AI : z < 17.6 && ((u + z * 2 + 60) % 4) < 1.6 ? AI : AIL;
      return null;
    }, 1.8, 30.4));
  }
  function move(t) {
    // 茶柱がぷかぷか
    const bob = Math.sin(t * Math.PI / 12) * 0.7, tilt = Math.sin(t * Math.PI / 24) * 0.8;
    edge(() => chain([[2.5, 2.5, 30], [2.5 + tilt, 2.5 - tilt, 35 + bob]], 1.15, 0.95, STALK, null, 0.5));
    const q = t % 24;
    if (q < 14) {
      const r = 2.6 + q * 0.42;
      for (let k = 0; k < 18; k++) {
        const a = k * Math.PI / 9;
        if (q > 8 && k % 2) continue;
        dot(2.5 + Math.cos(a) * r, 2.5 + Math.sin(a) * r, 30.4, hex("#eaf284"), 2);
      }
    }
    steam(31, 30, 21, t, 0);
    steam(40, 27, 25, t, 1);
    steam(49, 31, 20, t, 2);
    twinkle(t, 5, 33, 33);
    twinkle(t, 23, 50, 31);
    twinkle(t, 37, 28, 46);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return canvas;
  };
})();
return drink_green_tea_hot_iso;
},
function(){
const drink_black_tea_lemon_iso = (() => {
  // ホットレモンティー　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ投影：画面x = OX + x - y、画面y = OY + (x + y) / 2 - z
  // 1ドットごとに視線 (1,1,1) を立体へ当て、面の向きで5段階の明暗を決める
  const D = 80, N = D * D, LOOP = 48;
  let OX = 40, OY = 50;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >>> 16) >>> 0;
  }
  // 暗→明の5色。sp は照りの色、st は照りの出る鋭さ、dz は境目の網点の強さ
  function mat(list, sp, st, dz) {
    return { c: list.split(" ").map(hex), sp: sp ? hex(sp) : 0, st: st || 0.97, dz: dz === undefined ? 0.14 : dz };
  }
  function hash(a, b, c) {
    const n = Math.sin(a * 127.1 + b * 311.7 + (c || 0) * 74.7) * 43758.5453;
    return n - Math.floor(n);
  }

  const OUT = hex("#251728"), WHITE = hex("#ffffff"), VAPOR = hex("#a59ec4"), GLOW = hex("#c07c18");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const NEAR = [-1, 1, -D, D];
  function layer() {
    return { c: new Uint32Array(N), l: new Uint32Array(N), z: new Float32Array(N), id: new Int16Array(N), th: new Float32Array(N) };
  }
  const base = layer(), cur = layer();
  let list = [], over = [], uid = 0, baseUid = 0, gid = 0, hard = 0, xf = null, ready = false;

  // 立体を登録。b はその座標系での外接直方体
  function add(p, b) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < 8; i++) {
      let x = b[i & 1 ? 3 : 0], y = b[i & 2 ? 4 : 1], z = b[i & 4 ? 5 : 2];
      if (xf) {
        const m = xf.m, t = xf.t, a = x, c = y, e = z;
        x = m[0] * a + m[1] * c + m[2] * e + t[0];
        y = m[3] * a + m[4] * c + m[5] * e + t[1];
        z = m[6] * a + m[7] * c + m[8] * e + t[2];
      }
      const sx = OX + x - y, sy = OY + (x + y) / 2 - z;
      x0 = Math.min(x0, sx); x1 = Math.max(x1, sx);
      y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
    }
    p.x0 = Math.max(2, Math.floor(x0)); p.x1 = Math.min(D - 3, Math.ceil(x1));
    p.y0 = Math.max(2, Math.floor(y0)); p.y1 = Math.min(D - 3, Math.ceil(y1));
    p.xf = xf; p.id = gid || ++uid; p.th = hard ? 0.6 : 7;
    list.push(p);
  }
  // ひとまとまりの部品（内側に線を引かない）。line が真なら手前の輪郭をはっきり出す
  function group(fn, line) {
    const g = gid, h = hard;
    gid = g || ++uid; hard = line ? 1 : h;
    fn();
    gid = g; hard = h;
  }
  function edge(fn) {
    const h = hard;
    hard = 1; fn(); hard = h;
  }
  // 軸 ax（0=x 1=y 2=z）まわりに a だけ回した座標系で作る
  function turn(ax, a, px, py, pz, fn) {
    const c = Math.cos(a), s = Math.sin(a), old = xf;
    let m = ax === 2 ? [c, -s, 0, s, c, 0, 0, 0, 1] : ax === 1 ? [c, 0, s, 0, 1, 0, -s, 0, c] : [1, 0, 0, 0, c, -s, 0, s, c];
    let t = [px - m[0] * px - m[1] * py - m[2] * pz, py - m[3] * px - m[4] * py - m[5] * pz, pz - m[6] * px - m[7] * py - m[8] * pz];
    if (old) {
      const A = old.m, B = m, u = t;
      m = [];
      for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) m.push(A[r * 3] * B[k] + A[r * 3 + 1] * B[3 + k] + A[r * 3 + 2] * B[6 + k]);
      t = [0, 1, 2].map(r => A[r * 3] * u[0] + A[r * 3 + 1] * u[1] + A[r * 3 + 2] * u[2] + old.t[r]);
    }
    xf = { m, t }; fn(); xf = old;
  }

  function solid(pl, b, m, f) { add({ pl, m, f }, b); }
  function box(x0, y0, z0, x1, y1, z1, m, f) {
    solid([1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], [x0, y0, z0, x1, y1, z1], m, f);
  }
  // 上から見た凸多角形（反時計回り）の柱
  function prism(pts, z0, z1, m, f) {
    const pl = [0, 0, 1, z1, 0, 0, -1, -z0];
    let ax = 1e9, ay = 1e9, bx = -1e9, by = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      pl.push(ey / l, -ex / l, 0, (ey * p[0] - ex * p[1]) / l);
      ax = Math.min(ax, p[0]); bx = Math.max(bx, p[0]); ay = Math.min(ay, p[1]); by = Math.max(by, p[1]);
    }
    solid(pl, [ax, ay, z0, bx, by, z1], m, f);
  }
  // 角を落とした長方形
  function rrect(cx, cy, a, b, k) {
    return [[a, k - b], [a, b - k], [a - k, b], [k - a, b], [-a, b - k], [-a, k - b], [k - a, -b], [a - k, -b]].map(p => [p[0] + cx, p[1] + cy]);
  }
  // 楕円体。lo / hi で上下を平らに切る
  function ell(cx, cy, cz, rx, ry, rz, m, f, lo, hi) {
    const pl = [];
    if (lo !== undefined) pl.push(0, 0, -1, -lo);
    if (hi !== undefined) pl.push(0, 0, 1, hi);
    const zl = lo === undefined ? cz - rz : Math.max(lo, cz - rz), zh = hi === undefined ? cz + rz : Math.min(hi, cz + rz);
    add({ e: [cx, cy, cz, rx, ry, rz], pl, m, f }, [cx - rx, cy - ry, zl, cx + rx, cy + ry, zh]);
  }
  function ball(x, y, z, r, m, f) { ell(x, y, z, r, r, r, m, f); }
  // 円柱・円すい台。wall を指定すると器になり、zf が内側の底（水面）
  function cyl(cx, cy, z0, z1, r0, r1, m, f, wall, zf) {
    const r = Math.max(r0, r1);
    add({ q: [cx, cy, z0, r0, (r1 - r0) / (z1 - z0), wall || 0, zf || 0, z1], pl: [0, 0, 1, z1, 0, 0, -1, -z0], m, f }, [cx - r, cy - r, z0, cx + r, cy + r, z1]);
  }
  // 点列に沿って球を並べる
  function chain(pts, r0, r1, m, f, step) {
    const len = [];
    let all = 0;
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
      len.push(l); all += l;
    }
    const n = Math.max(1, Math.ceil(all / (step || Math.max(0.7, Math.min(r0, r1) * 0.6))));
    group(() => {
      for (let j = 0; j <= n; j++) {
        let d = all * j / n, i = 0;
        while (i < len.length - 1 && d > len[i]) d -= len[i++];
        const k = len[i] ? Math.min(1, d / len[i]) : 0, a = pts[i], b = pts[i + 1];
        ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r0 + (r1 - r0) * j / n, m, f);
      }
    });
  }

  let hs = 0, hx = 0, hy = 0, hz = 0, nx = 0, ny = 0, nz = 0, hin = 0;
  function hit(p, X, Y) {
    let ox = X, oy = Y, oz = 0, dx = 1, dy = 1, dz = 1;
    if (p.xf) {
      const m = p.xf.m, t = p.xf.t, a = X - t[0], b = Y - t[1], c = -t[2];
      ox = m[0] * a + m[3] * b + m[6] * c; oy = m[1] * a + m[4] * b + m[7] * c; oz = m[2] * a + m[5] * b + m[8] * c;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
    let lo = -1e9, hi = 1e9, by = 0, pi = 0, ux = 0, uy = 0, w0 = 0, A = 0;
    const e = p.e, q = p.q, P = p.pl;
    if (e) {
      const x = (ox - e[0]) / e[3], y = (oy - e[1]) / e[4], z = (oz - e[2]) / e[5], u = dx / e[3], v = dy / e[4], w = dz / e[5];
      const a = u * u + v * v + w * w, b = x * u + y * v + z * w, E = b * b - a * (x * x + y * y + z * z - 1);
      if (E < 0) return false;
      const r = Math.sqrt(E);
      lo = (-b - r) / a; hi = (-b + r) / a; by = 1;
    }
    if (q) {
      const k = q[4];
      ux = ox - q[0]; uy = oy - q[1]; w0 = q[3] + k * (oz - q[2]);
      A = dx * dx + dy * dy - k * k * dz * dz;
      const B = ux * dx + uy * dy - k * dz * w0, E = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (E < 0 || A < 1e-6) return false;
      const r = Math.sqrt(E);
      lo = (-B - r) / A; hi = (-B + r) / A; by = 2;
    }
    for (let i = 0; i < P.length; i += 4) {
      const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - P[i] * ox - P[i + 1] * oy - P[i + 2] * oz;
      if (den > 1e-9) { const s = num / den; if (s < hi) { hi = s; by = 3; pi = i; } }
      else if (den < -1e-9) { const s = num / den; if (s > lo) lo = s; }
      else if (num < 0) return false;
    }
    if (hi < lo || !by) return false;
    let s = hi;
    hin = 0;
    if (by === 1) {
      nx = (ox + s * dx - e[0]) / (e[3] * e[3]); ny = (oy + s * dy - e[1]) / (e[4] * e[4]); nz = (oz + s * dz - e[2]) / (e[5] * e[5]);
    } else if (by === 2) {
      nx = ux + s * dx; ny = uy + s * dy; nz = -q[4] * (q[3] + q[4] * (oz + s * dz - q[2]));
    } else {
      nx = P[pi]; ny = P[pi + 1]; nz = P[pi + 2];
    }
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    if (q && q[5] && by === 3 && nz > 0.5) {
      const x = ux + s * dx, y = uy + s * dy, ri = q[3] + q[4] * (q[7] - q[2]) - q[5];
      if (x * x + y * y < ri * ri) {
        const k = q[4], v = w0 - q[5], B = ux * dx + uy * dy - k * dz * v, E = B * B - A * (ux * ux + uy * uy - v * v);
        const wall = E > 0 ? (-B - Math.sqrt(E)) / A : -1e9, floor = (q[6] - oz) / dz;
        if (floor >= wall) { s = floor; nx = 0; ny = 0; nz = 1; hin = 2; }
        else {
          s = wall;
          const a = ux + s * dx, b = uy + s * dy, l = Math.hypot(a, b) || 1;
          nx = -a / l; ny = -b / l; nz = 0.25; hin = 1;
        }
      }
    }
    hs = s; hx = ox + s * dx; hy = oy + s * dy; hz = oz + s * dz;
    return true;
  }

  // 光は左上手前から。上面＞左面＞右面
  function raster(g) {
    for (const p of list) {
      for (let y = p.y0; y <= p.y1; y++) {
        for (let x = p.x0; x <= p.x1; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X = sy + sx / 2, Y = sy - sx / 2;
          if (!hit(p, X, Y)) continue;
          const i = y * D + x, depth = X + Y + 3 * hs;
          if (depth <= g.z[i]) continue;
          let a = nx, b = ny, c = nz;
          if (p.xf) {
            const m = p.xf.m;
            a = m[0] * nx + m[1] * ny + m[2] * nz; b = m[3] * nx + m[4] * ny + m[5] * nz; c = m[6] * nx + m[7] * ny + m[8] * nz;
          }
          let M = p.m;
          if (p.f) {
            const r = p.f(hx, hy, hz, hin, a, b, c);
            if (r === false) continue;
            if (r) M = r;
          }
          const v = -0.279 * a + 0.519 * b + 0.808 * c + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * M.dz;
          let color = M.c[v > 0.93 ? 4 : v > 0.66 ? 3 : v > 0.22 ? 2 : v > -0.38 ? 1 : 0];
          if (M.sp && 0.166 * a + 0.612 * b + 0.773 * c > M.st) color = M.sp;
          g.z[i] = depth; g.c[i] = color; g.l[i] = M.c[0]; g.id[i] = p.id; g.th[i] = p.th;
        }
      }
    }
  }

  function pix(x, y, c) {
    if (x >= 1 && y >= 1 && x <= D - 2 && y <= D - 2) out[y * D + x] = c;
  }
  function scr(x, y, z) { return [Math.floor(OX + x - y), Math.floor(OY + (x + y) / 2 - z)]; }
  // 立体の表面に置く1ドット。手前に物があれば隠れる
  function dot(x, y, z, c, tol) {
    over.push(() => {
      const [a, b] = scr(x, y, z), i = b * D + a;
      if (!cur.c[i] || cur.z[i] <= x + y + z + (tol || 3)) pix(a, b, c);
    });
  }
  // 指定した質感の上を斜めの照りが横切る
  function shine(M, t, w) {
    over.push(() => {
      const pos = t * 4 - 40;
      for (let y = 1; y < D - 1; y++) {
        for (let x = 1; x < D - 1; x++) {
          const d = x + y * 0.5 - pos;
          if (d < 0 || d >= (w || 3)) continue;
          const k = M.c.indexOf(out[y * D + x]);
          if (k > 0) out[y * D + x] = k >= 3 ? (M.sp || M.c[4]) : M.c[k + 1];
        }
      }
    });
  }
  // 画面座標 (x, y) から立ちのぼる湯気
  function steam(x, y, h, t, seed) {
    over.push(() => {
      const pts = [];
      for (let k = 0; k < h; k++) {
        const q = (((k - t / 2 + seed * 5) % 12) + 12) % 12;
        if (q >= 8) continue;
        const a = Math.round(x + Math.sin(k * 0.42 - t * Math.PI / 12 + seed * 2) * (1 + k / h * 1.4)), b = y - k;
        pts.push([a, b]);
        if (q >= 2 && q < 6 && k < h - 3) pts.push([a + 1, b]);
      }
      for (const [a, b] of pts) for (const n of NEAR) if (!out[b * D + a + n]) pix(a + (n === 1 || n === -1 ? n : 0), b + (n === D ? 1 : n === -D ? -1 : 0), VAPOR);
      for (const [a, b] of pts) pix(a, b, WHITE);
    });
  }
  // 画面座標のきらめき（at コマから10コマ）
  function twinkle(t, at, x, y, tip) {
    const age = (t - at + LOOP) % LOOP;
    if (age >= 10) return;
    const r = [0, 1, 2, 2, 3, 3, 2, 2, 1, 0][age];
    over.push(() => {
      const pts = [[x, y, WHITE]];
      for (let n = 1; n <= r; n++) {
        const c = n === r && r > 1 ? hex(tip || "#ffd43c") : WHITE;
        pts.push([x - n, y, c], [x + n, y, c], [x, y - n, c], [x, y + n, c]);
      }
      for (const [a, b] of pts) {
        if (!out[b * D + a - 1]) pix(a - 1, b, GLOW);
        if (!out[b * D + a + 1]) pix(a + 1, b, GLOW);
        if (!out[b * D + a - D]) pix(a, b - 1, GLOW);
        if (!out[b * D + a + D]) pix(a, b + 1, GLOW);
      }
      for (const [a, b, c] of pts) pix(a, b, c);
    });
  }

  function render(t) {
    if (!ready) {
      list = []; uid = 0; gid = 0; hard = 0; xf = null;
      base.c.fill(0); base.z.fill(-1e9);
      still();
      raster(base);
      baseUid = uid; ready = true;
    }
    cur.c.set(base.c); cur.l.set(base.l); cur.z.set(base.z); cur.id.set(base.id); cur.th.set(base.th);
    list = []; over = []; uid = baseUid; gid = 0; hard = 0; xf = null;
    move(t);
    raster(cur);
    out.fill(0);
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1; x < D - 1; x++) {
        const i = y * D + x;
        let c = cur.c[i];
        if (c) {
          for (let k = 0; k < 4; k++) {
            const j = i + NEAR[k];
            if (cur.c[j] && cur.id[j] !== cur.id[i] && cur.z[j] - cur.z[i] > cur.th[j]) { c = cur.l[j]; break; }
          }
          out[i] = c;
        } else if (cur.c[i - 1] || cur.c[i + 1] || cur.c[i - D] || cur.c[i + D]) out[i] = OUT;
      }
    }
    for (const o of over) o();
    ctx.putImageData(img, 0, 0);
  }

  OX = 39; OY = 57;
  const CUP = mat("#8c84ac #b8b2ce #e0dded #f7f6fc #ffffff", "#ffffff", 0.97);
  const INNER = mat("#827aa4 #a8a2c4 #cecae0 #ebe9f4 #fbfaff");
  const GOLD = mat("#8a5604 #c08a0c #ecb820 #ffdc48 #fff49c", "#ffffff", 0.96);
  const ROSE = mat("#7c1840 #ac2c5c #d8507c #f4829c #ffb8c4");
  const LEAF = mat("#1c5030 #2c7444 #46985c #70bc7c #a8dca4");
  const TEA = mat("#5c1002 #8a2602 #b84404 #de6c0a #f89c24", "#ffe0a0", 0.99, 0.1);
  const TEAL = mat("#a83c04 #d26008 #f08a14 #ffb034 #ffd46c", null, 1, 0.1);
  const RIND = mat("#b07c00 #dca600 #fcd008 #ffe640 #fff590", "#fffbe0", 0.97);
  const PITH = mat("#c8b060 #ecdc94 #fff6c4 #fffce4 #ffffff");
  const PULP = mat("#c89808 #eac220 #ffe048 #fff07c #fffab4");
  const SILVER = mat("#4c4870 #76729c #a8a6c8 #d4d4ea #f8f9ff", "#ffffff", 0.94);

  function still() {
    cyl(0, 0, 0, 1.4, 16.5, 17.5, CUP);
    edge(() => cyl(0, 0, 1.4, 4.2, 20.6, 23.4, CUP, (x, y, z, inside, a, b, c) => {
      const r = Math.hypot(x, y);
      if (inside === 2) return r > 17.6 && r < 18.8 ? GOLD : r < 11 ? INNER : null;
      if (c > 0.5) return r > 22 ? GOLD : null;
      return null;
    }, 2.1, 3));
    cyl(0, 0, 3, 5.8, 9, 8, GOLD);
    edge(() => cyl(0, 0, 5.8, 23.5, 10.4, 18.2, CUP, (x, y, z, inside, a, b, c) => {
      if (inside === 2) {
        const r = Math.hypot(x, y);
        return r > 14 ? TEAL : TEA;
      }
      if (inside === 1) return z > 22 ? CUP : INNER;
      if (c > 0.5 || z > 22.2) return GOLD;
      if (z < 7.2) return GOLD;
      // 小花もよう
      const th = Math.atan2(y, x), u = ((th * 16 + 3) % 12 + 12) % 12 - 6, v = z - 14.5;
      const d = Math.hypot(u, v);
      if (d < 1) return GOLD;
      if (d < 2.6) return ROSE;
      if (Math.hypot(Math.abs(u) - 3.8, v + 1.6) < 1.4) return LEAF;
      return null;
    }, 1.7, 20.4));
    // 持ち手
    edge(() => chain([[11.4, -11.4, 20.5], [15, -15, 21], [16, -16, 16.5], [13.6, -13.6, 12], [9, -9, 10]], 1.5, 1.5, CUP, null, 0.6));
    edge(() => ball(14.8, -14.8, 21.8, 1.1, GOLD));
    // ティースプーン
    edge(() => group(() => {
      chain([[18.5, 4, 4.6], [13, 14.5, 4.8]], 0.9, 1, SILVER, null, 0.5);
      ell(10.6, 17.6, 4.6, 3, 3.2, 1.2, SILVER);
      ball(19, 3.2, 4.8, 1.4, SILVER);
    }));
  }
  function move(t) {
    // 輪切りレモンがゆらり
    const bob = Math.sin(t * Math.PI / 12) * 0.7, spin = Math.sin(t * Math.PI / 24) * 0.45;
    const lx = -2.5, ly = 1.5;
    edge(() => turn(1, 0.09 * Math.cos(t * Math.PI / 12), lx, ly, 21, () => cyl(lx, ly, 19, 22 + bob * 0.6, 8.8, 8.8, RIND, (x, y, z, i, a, b, c) => {
      if (c < 0.6) return null;
      const r = Math.hypot(x - lx, y - ly), th = Math.atan2(y - ly, x - lx) + spin;
      if (r > 7.5) return RIND;
      if (r > 6.3 || r < 1.2) return PITH;
      return Math.abs(((th + 10) % 0.898) - 0.45) < 0.45 / Math.max(2.4, r) ? PITH : PULP;
    })));
    shine(TEA, t, 3);
    shine(GOLD, t, 2);
    steam(28, 27, 18, t, 0);
    steam(39, 22, 20, t, 1);
    steam(50, 27, 17, t, 2);
    twinkle(t, 9, 22, 41);
    twinkle(t, 27, 31, 68);
    twinkle(t, 40, 57, 39);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return canvas;
  };
})();
return drink_black_tea_lemon_iso;
},
function(){
const drink_strawberry_smoothie_iso = (() => {
  // いちごスムージー　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ投影：画面x = OX + x - y、画面y = OY + (x + y) / 2 - z
  // 1ドットごとに視線 (1,1,1) を立体へ当て、面の向きで5段階の明暗を決める
  const D = 80, N = D * D, LOOP = 48;
  let OX = 40, OY = 50;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >>> 16) >>> 0;
  }
  // 暗→明の5色。sp は照りの色、st は照りの出る鋭さ、dz は境目の網点の強さ
  function mat(list, sp, st, dz) {
    return { c: list.split(" ").map(hex), sp: sp ? hex(sp) : 0, st: st || 0.97, dz: dz === undefined ? 0.14 : dz };
  }
  function hash(a, b, c) {
    const n = Math.sin(a * 127.1 + b * 311.7 + (c || 0) * 74.7) * 43758.5453;
    return n - Math.floor(n);
  }

  const OUT = hex("#251728"), WHITE = hex("#ffffff"), VAPOR = hex("#a59ec4"), GLOW = hex("#c07c18");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const NEAR = [-1, 1, -D, D];
  function layer() {
    return { c: new Uint32Array(N), l: new Uint32Array(N), z: new Float32Array(N), id: new Int16Array(N), th: new Float32Array(N) };
  }
  const base = layer(), cur = layer();
  let list = [], over = [], uid = 0, baseUid = 0, gid = 0, hard = 0, xf = null, ready = false;

  // 立体を登録。b はその座標系での外接直方体
  function add(p, b) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < 8; i++) {
      let x = b[i & 1 ? 3 : 0], y = b[i & 2 ? 4 : 1], z = b[i & 4 ? 5 : 2];
      if (xf) {
        const m = xf.m, t = xf.t, a = x, c = y, e = z;
        x = m[0] * a + m[1] * c + m[2] * e + t[0];
        y = m[3] * a + m[4] * c + m[5] * e + t[1];
        z = m[6] * a + m[7] * c + m[8] * e + t[2];
      }
      const sx = OX + x - y, sy = OY + (x + y) / 2 - z;
      x0 = Math.min(x0, sx); x1 = Math.max(x1, sx);
      y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
    }
    p.x0 = Math.max(2, Math.floor(x0)); p.x1 = Math.min(D - 3, Math.ceil(x1));
    p.y0 = Math.max(2, Math.floor(y0)); p.y1 = Math.min(D - 3, Math.ceil(y1));
    p.xf = xf; p.id = gid || ++uid; p.th = hard ? 0.6 : 7;
    list.push(p);
  }
  // ひとまとまりの部品（内側に線を引かない）。line が真なら手前の輪郭をはっきり出す
  function group(fn, line) {
    const g = gid, h = hard;
    gid = g || ++uid; hard = line ? 1 : h;
    fn();
    gid = g; hard = h;
  }
  function edge(fn) {
    const h = hard;
    hard = 1; fn(); hard = h;
  }
  // 軸 ax（0=x 1=y 2=z）まわりに a だけ回した座標系で作る
  function turn(ax, a, px, py, pz, fn) {
    const c = Math.cos(a), s = Math.sin(a), old = xf;
    let m = ax === 2 ? [c, -s, 0, s, c, 0, 0, 0, 1] : ax === 1 ? [c, 0, s, 0, 1, 0, -s, 0, c] : [1, 0, 0, 0, c, -s, 0, s, c];
    let t = [px - m[0] * px - m[1] * py - m[2] * pz, py - m[3] * px - m[4] * py - m[5] * pz, pz - m[6] * px - m[7] * py - m[8] * pz];
    if (old) {
      const A = old.m, B = m, u = t;
      m = [];
      for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) m.push(A[r * 3] * B[k] + A[r * 3 + 1] * B[3 + k] + A[r * 3 + 2] * B[6 + k]);
      t = [0, 1, 2].map(r => A[r * 3] * u[0] + A[r * 3 + 1] * u[1] + A[r * 3 + 2] * u[2] + old.t[r]);
    }
    xf = { m, t }; fn(); xf = old;
  }

  function solid(pl, b, m, f) { add({ pl, m, f }, b); }
  function box(x0, y0, z0, x1, y1, z1, m, f) {
    solid([1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], [x0, y0, z0, x1, y1, z1], m, f);
  }
  // 上から見た凸多角形（反時計回り）の柱
  function prism(pts, z0, z1, m, f) {
    const pl = [0, 0, 1, z1, 0, 0, -1, -z0];
    let ax = 1e9, ay = 1e9, bx = -1e9, by = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      pl.push(ey / l, -ex / l, 0, (ey * p[0] - ex * p[1]) / l);
      ax = Math.min(ax, p[0]); bx = Math.max(bx, p[0]); ay = Math.min(ay, p[1]); by = Math.max(by, p[1]);
    }
    solid(pl, [ax, ay, z0, bx, by, z1], m, f);
  }
  // 角を落とした長方形
  function rrect(cx, cy, a, b, k) {
    return [[a, k - b], [a, b - k], [a - k, b], [k - a, b], [-a, b - k], [-a, k - b], [k - a, -b], [a - k, -b]].map(p => [p[0] + cx, p[1] + cy]);
  }
  // 楕円体。lo / hi で上下を平らに切る
  function ell(cx, cy, cz, rx, ry, rz, m, f, lo, hi) {
    const pl = [];
    if (lo !== undefined) pl.push(0, 0, -1, -lo);
    if (hi !== undefined) pl.push(0, 0, 1, hi);
    const zl = lo === undefined ? cz - rz : Math.max(lo, cz - rz), zh = hi === undefined ? cz + rz : Math.min(hi, cz + rz);
    add({ e: [cx, cy, cz, rx, ry, rz], pl, m, f }, [cx - rx, cy - ry, zl, cx + rx, cy + ry, zh]);
  }
  function ball(x, y, z, r, m, f) { ell(x, y, z, r, r, r, m, f); }
  // 円柱・円すい台。wall を指定すると器になり、zf が内側の底（水面）
  function cyl(cx, cy, z0, z1, r0, r1, m, f, wall, zf) {
    const r = Math.max(r0, r1);
    add({ q: [cx, cy, z0, r0, (r1 - r0) / (z1 - z0), wall || 0, zf || 0, z1], pl: [0, 0, 1, z1, 0, 0, -1, -z0], m, f }, [cx - r, cy - r, z0, cx + r, cy + r, z1]);
  }
  // 点列に沿って球を並べる
  function chain(pts, r0, r1, m, f, step) {
    const len = [];
    let all = 0;
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
      len.push(l); all += l;
    }
    const n = Math.max(1, Math.ceil(all / (step || Math.max(0.7, Math.min(r0, r1) * 0.6))));
    group(() => {
      for (let j = 0; j <= n; j++) {
        let d = all * j / n, i = 0;
        while (i < len.length - 1 && d > len[i]) d -= len[i++];
        const k = len[i] ? Math.min(1, d / len[i]) : 0, a = pts[i], b = pts[i + 1];
        ball(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r0 + (r1 - r0) * j / n, m, f);
      }
    });
  }

  let hs = 0, hx = 0, hy = 0, hz = 0, nx = 0, ny = 0, nz = 0, hin = 0;
  function hit(p, X, Y) {
    let ox = X, oy = Y, oz = 0, dx = 1, dy = 1, dz = 1;
    if (p.xf) {
      const m = p.xf.m, t = p.xf.t, a = X - t[0], b = Y - t[1], c = -t[2];
      ox = m[0] * a + m[3] * b + m[6] * c; oy = m[1] * a + m[4] * b + m[7] * c; oz = m[2] * a + m[5] * b + m[8] * c;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
    let lo = -1e9, hi = 1e9, by = 0, pi = 0, ux = 0, uy = 0, w0 = 0, A = 0;
    const e = p.e, q = p.q, P = p.pl;
    if (e) {
      const x = (ox - e[0]) / e[3], y = (oy - e[1]) / e[4], z = (oz - e[2]) / e[5], u = dx / e[3], v = dy / e[4], w = dz / e[5];
      const a = u * u + v * v + w * w, b = x * u + y * v + z * w, E = b * b - a * (x * x + y * y + z * z - 1);
      if (E < 0) return false;
      const r = Math.sqrt(E);
      lo = (-b - r) / a; hi = (-b + r) / a; by = 1;
    }
    if (q) {
      const k = q[4];
      ux = ox - q[0]; uy = oy - q[1]; w0 = q[3] + k * (oz - q[2]);
      A = dx * dx + dy * dy - k * k * dz * dz;
      const B = ux * dx + uy * dy - k * dz * w0, E = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (E < 0 || A < 1e-6) return false;
      const r = Math.sqrt(E);
      lo = (-B - r) / A; hi = (-B + r) / A; by = 2;
    }
    for (let i = 0; i < P.length; i += 4) {
      const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - P[i] * ox - P[i + 1] * oy - P[i + 2] * oz;
      if (den > 1e-9) { const s = num / den; if (s < hi) { hi = s; by = 3; pi = i; } }
      else if (den < -1e-9) { const s = num / den; if (s > lo) lo = s; }
      else if (num < 0) return false;
    }
    if (hi < lo || !by) return false;
    let s = hi;
    hin = 0;
    if (by === 1) {
      nx = (ox + s * dx - e[0]) / (e[3] * e[3]); ny = (oy + s * dy - e[1]) / (e[4] * e[4]); nz = (oz + s * dz - e[2]) / (e[5] * e[5]);
    } else if (by === 2) {
      nx = ux + s * dx; ny = uy + s * dy; nz = -q[4] * (q[3] + q[4] * (oz + s * dz - q[2]));
    } else {
      nx = P[pi]; ny = P[pi + 1]; nz = P[pi + 2];
    }
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    if (q && q[5] && by === 3 && nz > 0.5) {
      const x = ux + s * dx, y = uy + s * dy, ri = q[3] + q[4] * (q[7] - q[2]) - q[5];
      if (x * x + y * y < ri * ri) {
        const k = q[4], v = w0 - q[5], B = ux * dx + uy * dy - k * dz * v, E = B * B - A * (ux * ux + uy * uy - v * v);
        const wall = E > 0 ? (-B - Math.sqrt(E)) / A : -1e9, floor = (q[6] - oz) / dz;
        if (floor >= wall) { s = floor; nx = 0; ny = 0; nz = 1; hin = 2; }
        else {
          s = wall;
          const a = ux + s * dx, b = uy + s * dy, l = Math.hypot(a, b) || 1;
          nx = -a / l; ny = -b / l; nz = 0.25; hin = 1;
        }
      }
    }
    hs = s; hx = ox + s * dx; hy = oy + s * dy; hz = oz + s * dz;
    return true;
  }

  // 光は左上手前から。上面＞左面＞右面
  function raster(g) {
    for (const p of list) {
      for (let y = p.y0; y <= p.y1; y++) {
        for (let x = p.x0; x <= p.x1; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X = sy + sx / 2, Y = sy - sx / 2;
          if (!hit(p, X, Y)) continue;
          const i = y * D + x, depth = X + Y + 3 * hs;
          if (depth <= g.z[i]) continue;
          let a = nx, b = ny, c = nz;
          if (p.xf) {
            const m = p.xf.m;
            a = m[0] * nx + m[1] * ny + m[2] * nz; b = m[3] * nx + m[4] * ny + m[5] * nz; c = m[6] * nx + m[7] * ny + m[8] * nz;
          }
          let M = p.m;
          if (p.f) {
            const r = p.f(hx, hy, hz, hin, a, b, c);
            if (r === false) continue;
            if (r) M = r;
          }
          const v = -0.279 * a + 0.519 * b + 0.808 * c + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * M.dz;
          let color = M.c[v > 0.93 ? 4 : v > 0.66 ? 3 : v > 0.22 ? 2 : v > -0.38 ? 1 : 0];
          if (M.sp && 0.166 * a + 0.612 * b + 0.773 * c > M.st) color = M.sp;
          g.z[i] = depth; g.c[i] = color; g.l[i] = M.c[0]; g.id[i] = p.id; g.th[i] = p.th;
        }
      }
    }
  }

  function pix(x, y, c) {
    if (x >= 1 && y >= 1 && x <= D - 2 && y <= D - 2) out[y * D + x] = c;
  }
  function scr(x, y, z) { return [Math.floor(OX + x - y), Math.floor(OY + (x + y) / 2 - z)]; }
  // 立体の表面に置く1ドット。手前に物があれば隠れる
  function dot(x, y, z, c, tol) {
    over.push(() => {
      const [a, b] = scr(x, y, z), i = b * D + a;
      if (!cur.c[i] || cur.z[i] <= x + y + z + (tol || 3)) pix(a, b, c);
    });
  }
  // 指定した質感の上を斜めの照りが横切る
  function shine(M, t, w) {
    over.push(() => {
      const pos = t * 4 - 40;
      for (let y = 1; y < D - 1; y++) {
        for (let x = 1; x < D - 1; x++) {
          const d = x + y * 0.5 - pos;
          if (d < 0 || d >= (w || 3)) continue;
          const k = M.c.indexOf(out[y * D + x]);
          if (k > 0) out[y * D + x] = k >= 3 ? (M.sp || M.c[4]) : M.c[k + 1];
        }
      }
    });
  }
  // 画面座標 (x, y) から立ちのぼる湯気
  function steam(x, y, h, t, seed) {
    over.push(() => {
      const pts = [];
      for (let k = 0; k < h; k++) {
        const q = (((k - t / 2 + seed * 5) % 12) + 12) % 12;
        if (q >= 8) continue;
        const a = Math.round(x + Math.sin(k * 0.42 - t * Math.PI / 12 + seed * 2) * (1 + k / h * 1.4)), b = y - k;
        pts.push([a, b]);
        if (q >= 2 && q < 6 && k < h - 3) pts.push([a + 1, b]);
      }
      for (const [a, b] of pts) for (const n of NEAR) if (!out[b * D + a + n]) pix(a + (n === 1 || n === -1 ? n : 0), b + (n === D ? 1 : n === -D ? -1 : 0), VAPOR);
      for (const [a, b] of pts) pix(a, b, WHITE);
    });
  }
  // 画面座標のきらめき（at コマから10コマ）
  function twinkle(t, at, x, y, tip) {
    const age = (t - at + LOOP) % LOOP;
    if (age >= 10) return;
    const r = [0, 1, 2, 2, 3, 3, 2, 2, 1, 0][age];
    over.push(() => {
      const pts = [[x, y, WHITE]];
      for (let n = 1; n <= r; n++) {
        const c = n === r && r > 1 ? hex(tip || "#ffd43c") : WHITE;
        pts.push([x - n, y, c], [x + n, y, c], [x, y - n, c], [x, y + n, c]);
      }
      for (const [a, b] of pts) {
        if (!out[b * D + a - 1]) pix(a - 1, b, GLOW);
        if (!out[b * D + a + 1]) pix(a + 1, b, GLOW);
        if (!out[b * D + a - D]) pix(a, b - 1, GLOW);
        if (!out[b * D + a + D]) pix(a, b + 1, GLOW);
      }
      for (const [a, b, c] of pts) pix(a, b, c);
    });
  }

  function render(t) {
    if (!ready) {
      list = []; uid = 0; gid = 0; hard = 0; xf = null;
      base.c.fill(0); base.z.fill(-1e9);
      still();
      raster(base);
      baseUid = uid; ready = true;
    }
    cur.c.set(base.c); cur.l.set(base.l); cur.z.set(base.z); cur.id.set(base.id); cur.th.set(base.th);
    list = []; over = []; uid = baseUid; gid = 0; hard = 0; xf = null;
    move(t);
    raster(cur);
    out.fill(0);
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1; x < D - 1; x++) {
        const i = y * D + x;
        let c = cur.c[i];
        if (c) {
          for (let k = 0; k < 4; k++) {
            const j = i + NEAR[k];
            if (cur.c[j] && cur.id[j] !== cur.id[i] && cur.z[j] - cur.z[i] > cur.th[j]) { c = cur.l[j]; break; }
          }
          out[i] = c;
        } else if (cur.c[i - 1] || cur.c[i + 1] || cur.c[i - D] || cur.c[i + D]) out[i] = OUT;
      }
    }
    for (const o of over) o();
    ctx.putImageData(img, 0, 0);
  }

  OX = 39; OY = 63;
  const COAST = mat("#4c2a18 #74421f #a0642e #c48a46 #e4b470");
  const CORK = mat("#3e2010 #5e3418 #845022 #a46e34 #c8965a");
  const GLASS = mat("#54789c #7ca4c4 #aaccE4 #d4ecf8 #ffffff", "#ffffff", 0.94);
  const SMOOTH = mat("#8c1c4c #bc3464 #e45884 #fa80a4 #ffb0c8", "#ffe4ee", 0.975);
  const SMOOTHL = mat("#ac3c6c #d85c88 #f884a8 #ffaac4 #ffd2e0", null, 1);
  const PUREE = mat("#68061c #980c2c #c81c3c #e83c50 #fc7478");
  const SEEDS = mat("#c87890 #e89cb0 #ffc4d0 #ffe0e6 #ffffff");
  const CREAM = mat("#a890b4 #d4bed0 #f8ecee #fffaf6 #ffffff", null, 1, 0.12);
  const CREAMS = mat("#94789c #bca4bc #e0cede #f4e8f0 #fcf8fa");
  const BERRY = mat("#56041c #8c0822 #c81028 #ee2c34 #ff6854", "#ffdcd4", 0.93);
  const SEED = mat("#b88410 #e0ac20 #ffd440 #ffe880 #fff8c0");
  const LEAF = mat("#0e4018 #1c6420 #32902a #58bc38 #98e458");
  const STRAW = mat("#5a0418 #8c081e #c41028 #e63040 #ff7068", "#ffc8c8", 0.95);
  const STRIPE = mat("#a09cbc #c8c4dc #eceaf6 #fdfcff #ffffff");

  function still() {
    edge(() => cyl(0, 0, 0, 3, 17, 18, COAST, (x, y, z, i, a, b, c) => {
      if (c < 0.5) return null;
      const r = Math.hypot(x, y);
      return (r > 14 && r < 15.2) || hash(Math.floor(x * 0.8), Math.floor(y * 0.8)) > 0.88 ? CORK : null;
    }));
    // 脚つきのグラス
    edge(() => cyl(0, 0, 3, 4.6, 9.4, 9, GLASS));
    cyl(0, 0, 4.6, 8.4, 3.2, 3.2, GLASS);
    edge(() => cyl(0, 0, 8.4, 36, 9.6, 15, SMOOTH, (x, y, z) => {
      const th = Math.atan2(y, x), d = Math.atan2(Math.sin(th - Math.PI * 0.75), Math.cos(th - Math.PI * 0.75));
      if (z < 10.4) return GLASS;
      if (z > 34.4) return GLASS;
      // ガラスの縦の映り込み
      if (Math.abs(d + 0.22) < 0.1 && z > 14 && z < 32) return GLASS;
      if (Math.abs(d + 0.02) < 0.05 && z > 26 && z < 31) return GLASS;
      const wave = 17 + Math.sin(th * 3) * 2.4 + Math.sin(th * 7) * 1.2;
      if (z < wave) return PUREE;
      const h = hash(Math.floor(th * 12), Math.floor(z * 0.9));
      if (h > 0.93) return SEEDS;
      return ((z + th * 4 + 60) % 11) < 2.4 ? SMOOTHL : null;
    }));
  }
  const swirl = (cz, turns) => (x, y, z) => (((Math.atan2(y, x) * turns / 6.2832 + (z - cz) * 0.34 + 20) % 1) < 0.24 ? CREAMS : null);
  function move(t) {
    const k = Math.sin(t * Math.PI / 12), b = k * 0.4;
    // ストロー
    edge(() => chain([[1, -3, 36], [8.2, -10.2, 54]], 1.85, 1.85, STRAW, (x, y, z) => (((z + x * 0.4 + 60) % 5) < 1.7 ? STRIPE : null), 0.6));
    // ホイップ
    edge(() => ell(0, 0, 36, 13.8 + b, 13.8 + b, 4.6, CREAM, swirl(36, 8), 35.6));
    edge(() => ell(-0.4, 0, 39.4 + b * 0.5, 10.6, 10.6, 4, CREAM, swirl(39, 7)));
    edge(() => ell(-0.8, 0, 42.8 + b * 0.8, 7, 7, 3.6, CREAM, swirl(43, 6)));
    edge(() => chain([[-1, -0.4, 45 + b], [-2.6, -1, 49.4 + b]], 2.8, 0.7, CREAM, null, 0.5));
    // いちご
    const bz = 44 + b;
    edge(() => chain([[6.5, 6.5, bz], [5.4, 5.4, bz + 4.6]], 2.2, 4.1, BERRY, (x, y, z) => (((Math.floor(x * 1.1) + Math.floor(y * 1.1) * 2 + Math.floor(z * 1.1) * 3) % 7 + 7) % 7 === 0 ? SEED : null), 0.5));
    for (let i = 0; i < 5; i++) {
      const a = i * 1.2566 + 0.3;
      edge(() => chain([[5.3, 5.3, bz + 8.2], [5.3 + Math.cos(a) * 3.8, 5.3 + Math.sin(a) * 3.8, bz + 7.6]], 1.2, 0.8, LEAF, null, 0.5));
    }
    // グラスをつたう水滴
    [[0.35, 0, 30], [1.15, 17, 28], [1.55, 33, 33], [0.75, 8, 22], [1.95, 25, 26]].forEach(([th, o, top], i) => {
      const q = (t + o) % 48;
      const z = q < 26 ? top : Math.max(11, top - (q - 26) * (q - 26) * 0.07);
      const r = 9.6 + (z - 8.4) * 5.4 / 27.6, x = Math.cos(th) * r, y = Math.sin(th) * r;
      if (q < 44) {
        dot(x, y, z, WHITE, 3);
        dot(x, y, z - 1.2, hex("#ffd0e0"), 3);
        if (q > 6) dot(x, y, z - 2.3, hex("#b02c60"), 3);
      }
    });
    twinkle(t, 4, 22, 25);
    twinkle(t, 18, 62, 38);
    twinkle(t, 31, 28, 53);
    twinkle(t, 41, 58, 17);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return canvas;
  };
})();
return drink_strawberry_smoothie_iso;
}
]);
