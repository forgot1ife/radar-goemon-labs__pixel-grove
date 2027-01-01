window.pixelBatch("9701-iso",[
function(){
const food_hamburg_plate_iso = (() => {
  // デミグラスハンバーグ　12fps・48コマ（2:1アイソメ立体）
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

  OX = 40; OY = 48;
  const WOOD = mat("#3c1c14 #643019 #8e4c24 #ae6a32 #d0924c");
  const GRAIN = mat("#351810 #552814 #76401e #94562a #b4763c");
  const IRON = mat("#130d19 #221a2a #352c42 #4b4159 #6e6482", "#b9b0cc", 0.985);
  const RIM = mat("#1c1524 #33293f #51465f #74698a #a49ab8");
  const MEAT = mat("#2c0e0a #4c1a0e #762f15 #9a4a1f #bd6c30");
  const CRUMB = mat("#22080a #3c130b #5a220f #7a3617 #9c5224");
  const SAUCE = mat("#2a060c #4c0d10 #741a12 #9c2f19 #c25228", "#ffb478", 0.955);
  const EGGW = mat("#9a90ba #cdc6e0 #eceaf6 #fdfcff #ffffff");
  const YOLK = mat("#a84a00 #dc7400 #fba008 #ffc62a #ffe566", "#fffbe0", 0.95);
  const FLORET = mat("#0c2c16 #165020 #25782b #45a636 #7cca48");
  const BUD = mat("#1c5422 #2e8030 #4cac3a #7ed24a #b2ec6c");
  const STALK = mat("#3c641c #5c8c28 #86b83c #aed45a #d2ec84");
  const CARROT = mat("#7c2004 #b23c08 #e66210 #ff8c24 #ffbc54", "#ffe6b0", 0.96);

  function floret(x, y, z, r) {
    ball(x, y, z, r, FLORET, (a, b, c) => hash(Math.floor(a * 0.9), Math.floor(b * 0.9), Math.floor(c * 0.9)) > 0.64 ? BUD : null);
  }
  function still() {
    prism(rrect(0, 0, 18.5, 16, 4), 0, 3, WOOD, (x, y, z, i, a, b, c) =>
      ((c > 0.5 ? y + Math.sin(x * 0.22) * 1.6 + 40 : z * 3 + Math.sin((x - y) * 0.3) + 40) % 5.5) < 0.8 ? GRAIN : null);
    edge(() => ell(0, 0, 4, 17, 14.5, 60, IRON, (x, y, z, i, a, b, c) => {
      if (c < 0.5) return null;
      const r = x * x / 289 + y * y / 210;
      if (r > 0.8) return RIM;
      const s = (x + 2) * (x + 2) / 150 + (y - 3) * (y - 3) / 100;
      return s < 1.05 + 0.16 * Math.sin(x * 0.8) * Math.cos(y * 0.9) ? SAUCE : null;
    }, 3, 6.2));
    // ブロッコリー
    edge(() => group(() => cyl(3, -9, 6, 11, 2.2, 2.6, STALK)));
    edge(() => group(() => {
      floret(3, -9.5, 13, 4.2); floret(6.4, -8, 11.4, 3.2); floret(1, -12, 11.6, 3.2);
      floret(0, -8, 11, 2.8); floret(6, -11.5, 11, 2.8);
    }));
    // にんじんのグラッセ
    for (const [x, y] of [[10.5, -2.5], [10.5, 5]]) {
      edge(() => cyl(x, y, 6, 9.8, 3.5, 3.1, CARROT, (a, b, c, i, p, q, n) => {
        const d = Math.hypot(a - x, b - y);
        return n > 0.5 && d > 1.3 && d < 2 ? mat("#8a2a04 #a83c06 #c85208 #e06c14 #f48c2c") : null;
      }));
    }
    // ハンバーグ
    edge(() => ell(-3, 2, 8.5, 11, 10, 6.8, MEAT, (x, y, z) => {
      const th = Math.atan2(y - 2, x + 3);
      const lip = 11.2 + Math.sin(th * 5 + 1) * 1.1 - Math.pow(Math.max(0, Math.sin(th * 4 - 0.4)), 6) * 3.4;
      if (z > lip) return SAUCE;
      return hash(Math.floor(x * 0.75), Math.floor(y * 0.75), Math.floor(z * 0.75)) > 0.78 ? CRUMB : null;
    }, 6.2));
  }
  function move(t) {
    const j = t % 24 < 4 ? [0, 0.8, 1, 0.5][t % 24] : 0;
    edge(() => group(() => {
      ell(-4, 1, 15, 7.4, 6.4, 1.8, EGGW);
      ell(0, 4.5, 14.4, 3.6, 3.2, 1.4, EGGW);
      ell(-8.5, -1, 14.6, 3.4, 3, 1.3, EGGW);
      ell(-2, -3, 14.8, 3.2, 3, 1.3, EGGW);
    }));
    edge(() => ell(-3.5, 1.5, 16.4 + j * 0.6, 3.8, 3.8, 3 + j * 0.5, YOLK));
    shine(SAUCE, t, 3);
    // 鉄板のはねる油
    [[13, 9, 0], [-14, 8, 5], [15, -7, 9], [2, 13, 13]].forEach(([x, y, o]) => {
      const k = (t + o) % 16;
      if (k >= 5) return;
      const [a, b] = scr(x, y, 8);
      over.push(() => { pix(a, b - k, hex("#ffe66d")); pix(a - 1 - (k >> 1), b - k + 1, hex("#ff9a2c")); pix(a + 1 + (k >> 1), b - k + 1, hex("#ff9a2c")); });
    });
    steam(24, 29, 17, t, 0);
    steam(37, 22, 17, t, 1);
    steam(52, 25, 14, t, 2);
    twinkle(t, 12, 29, 34);
    twinkle(t, 34, 37, 42);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return canvas;
  };
})();
return food_hamburg_plate_iso;
},
function(){
const food_yakitori_set_iso = (() => {
  // たれ焼き鳥三本　12fps・48コマ（2:1アイソメ立体）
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

  OX = 40; OY = 46;
  const DISH = mat("#7d749e #aca5c6 #d6d3e6 #efeef7 #ffffff");
  const WELL = mat("#746a94 #a199bc #c8c4db #e2e0ee #f4f3fa");
  const AI = mat("#1c2560 #2c3c8c #4258b4 #6a82d4 #9cb0ee");
  const BAMBOO = mat("#6e4614 #a07424 #c89c40 #e4c062 #f8e494");
  const GLAZE = mat("#3e0e06 #6c2006 #9e3c08 #cc6410 #ee9428", "#ffe29a", 0.95);
  const CHAR = mat("#22080a #3a100a #5a1c08 #7a2c08 #9c4410");
  const TSUKUNE = mat("#340a08 #5e180a #8c2e0c #b44c12 #da7422", "#ffd890", 0.95);
  const NEGI = mat("#54703c #86a456 #bcd882 #e2f0b4 #fbffe2");
  const NEGIG = mat("#1e4c1c #2e6e26 #4c9634 #76bc48 #aede6a");
  const TARE = mat("#3a0c08 #561408 #7e260a #a03c0e #c0601c", "#ffb058", 0.96);

  function still() {
    prism(rrect(0, 0, 19, 16, 3), 0, 3.5, DISH, (x, y, z, i, a, b, c) => {
      if (c < 0.5) return z > 0.8 && z < 2 ? AI : null;
      const u = Math.max(Math.abs(x) / 19, Math.abs(y) / 16);
      if (u > 0.9) return null;
      if (u > 0.82) return AI;
      // 垂れたタレ
      if ((x + 6) * (x + 6) / 6 + (y - 12) * (y - 12) / 3 < 1.2 || (x - 6) * (x - 6) / 4 + (y - 8) * (y - 8) / 8 < 1) return TARE;
      return WELL;
    });
    for (const x of [-13, 0, 13]) {
      edge(() => chain([[x, -15.5, 7], [x, 20, 7]], 0.95, 0.95, BAMBOO, null, 0.6));
    }
    const grill = (x, y, z) => (((y * 1.25 + x * 0.7 + 100) % 6.2) < 1.3 && z > 6.5 ? CHAR : null);
    const meat = (x, y, rx, ry, rz) => edge(() => ell(x, y, 7.4, rx, ry, rz, GLAZE, grill, 3.6));
    // ねぎ：軸に直角な断面をもつ筒
    const leek = (x, y) => edge(() => turn(0, Math.PI / 2, x, y, 7.6, () => cyl(x, y, 5.5, 9.7, 4.2, 4.2, NEGI, (a, b, c, i, p, q, r) => {
      const d = Math.hypot(a - x, b - y);
      if (d < 4.05) return d > 3 || (d > 1.2 && d < 2.1) ? NEGIG : null;
      return c > 7.6 && ((Math.atan2(b - y, a - x) * 3 + 20) % 2.4) < 0.7 ? NEGIG : null;
    })));
    // ねぎま（左）
    meat(-13, -10.6, 3.6, 2.8, 3.4);
    leek(-13, -5.4);
    meat(-13, -0.2, 3.6, 2.8, 3.4);
    leek(-13, 5.2);
    meat(-13, 10.4, 3.6, 2.8, 3.4);
    // つくね（中）
    for (const y of [-8.6, 0.2, 9]) {
      edge(() => ell(0, y, 7.6, 4.1, 4.1, 3.9, TSUKUNE, (a, b, c) => (hash(Math.floor(a * 0.8), Math.floor(b * 0.8), Math.floor(c * 0.8)) > 0.84 ? CHAR : null)));
    }
    // もも（右）
    meat(13, -9.6, 3.8, 3.2, 3.6);
    meat(13.4, -3.4, 3.6, 3, 3.2);
    meat(12.7, 2.8, 3.8, 3.2, 3.6);
    meat(13.1, 9.2, 3.6, 3, 3.3);
  }
  function move(t) {
    shine(GLAZE, t, 3);
    shine(TSUKUNE, t, 3);
    // ごま
    for (const [x, y, z] of [[-14, -11, 10.6], [-11.6, 0, 10.8], [-14, 11, 10.6], [-1, -9, 11.6], [1.4, 0, 11.7], [-1, 9, 11.6], [12, -10, 10.8], [13, 3, 10.8], [14, 9, 10.4]]) {
      dot(x, y, z, hex("#fff2c8"), 4);
    }
    steam(24, 26, 16, t, 0);
    steam(39, 19, 17, t, 1);
    steam(54, 25, 15, t, 2);
    twinkle(t, 6, 29, 37);
    twinkle(t, 22, 45, 33);
    twinkle(t, 37, 55, 43);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return canvas;
  };
})();
return food_yakitori_set_iso;
},
function(){
const food_fried_shrimp_plate_iso = (() => {
  // エビフライ三本　12fps・48コマ（2:1アイソメ立体）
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

  OX = 40; OY = 48;
  const PLATE = mat("#7d749e #aca5c6 #d6d3e6 #efeef7 #ffffff");
  const WELL = mat("#736991 #a098ba #cbc7de #e4e2ef #f5f4fb");
  const AI = mat("#1c2e68 #2c4896 #4468bc #6c92da #a0c0f0");
  const BREAD = mat("#6a2a06 #9c480a #cc7214 #eb9e28 #ffc650", "#ffeaa0", 0.965);
  const CRUMBL = mat("#8a4408 #bc6a10 #e29422 #fbbc40 #ffe072");
  const CRUMBD = mat("#4e1c04 #742e06 #9e4a0a #c46a14 #e08c24");
  const TAIL = mat("#560614 #8a0e18 #c01e1c #ea4228 #ff7c48", "#ffd2b0", 0.95);
  const LEAF = mat("#14461c #227026 #3c9c32 #6cc444 #aee466");
  const CAB = mat("#54803c #84ac58 #b4d47c #d8eca4 #f4fccc");
  const PEEL = mat("#a86c00 #d49c00 #f4c808 #ffe03a #fff282");
  const PULP = mat("#c89410 #e8bc20 #fcdc40 #ffee7c #fff9b8", "#ffffff", 0.975);
  const TARTAR = mat("#a88c58 #d2bc84 #f2e4b0 #fdf5d2 #ffffee");
  const PICKLE = mat("#38561c #547c28 #7ca83a #a0c854 #c8e47c");

  function crumb(x, y, z) {
    const h = hash(Math.floor(x * 0.85), Math.floor(y * 0.85), Math.floor(z * 0.85));
    return h > 0.74 ? CRUMBL : h < 0.2 ? CRUMBD : null;
  }
  function shrimp(x, lean, lift) {
    const path = [[x + lean, 12.5, 6], [x + lean * 0.4, 5, 7.2], [x, -3, 8], [x - 0.6, -8.5, 10 + lift]];
    edge(() => group(() => {
      chain(path, 3.7, 3.1, BREAD, crumb, 1.3);
      // ころもの毛羽立ち
      for (let k = 0; k < 16; k++) {
        const q = k / 16 * 2.9, i = Math.floor(q), f = q - i, a = path[i], b = path[i + 1];
        const side = k % 2 ? 1 : -1;
        ball(a[0] + (b[0] - a[0]) * f + side * 2.8, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f + (k % 3 ? 1.4 : -0.4), 1.2, BREAD, crumb);
      }
    }));
    const e = path[3];
    const root = [e[0], e[1] - 1.8, e[2] + 1.2];
    edge(() => group(() => {
      chain([root, [e[0] - 3.4, e[1] - 4, e[2] + 7]], 1.8, 0.6, TAIL, null, 0.5);
      chain([root, [e[0] + 3.6, e[1] - 5.2, e[2] + 4.6]], 1.8, 0.6, TAIL, null, 0.5);
      ball(e[0], e[1] - 2.8, e[2] + 2.2, 1.7, TAIL);
    }));
  }
  function still() {
    cyl(0, 0, 0, 3, 21, 24, PLATE, (x, y, z, i, a, b, c) => {
      const r = Math.hypot(x, y);
      if (c < 0.5) return null;
      if (r > 22.4) return null;
      if (r > 20.8) return AI;
      return r < 18.5 ? WELL : null;
    });
    // 千切りキャベツと葉
    edge(() => group(() => {
      ell(-8, -9, 4, 7.5, 7, 4.5, CAB, (x, y, z) => ((x * 1.4 + Math.sin(y * 0.8) * 2 + 60) % 3.2) < 1 ? LEAF : null, 3);
      ell(-1, -13, 4, 6, 5, 3.6, CAB, (x, y, z) => ((y * 1.6 + x + 60) % 3.4) < 1 ? LEAF : null, 3);
      ball(-13, -2, 4.6, 3.4, LEAF);
    }));
    shrimp(-10.5, -0.8, 1);
    shrimp(-2.2, 0.2, 2.5);
    shrimp(6.2, 1.2, 1);
    // レモン
    edge(() => ell(16, 8.5, 3, 5.6, 5, 6, PEEL, (x, y, z, i, a, b, c) => {
      if (c < 0.9) return null;
      const u = (x - 16) / 5.6, v = (y - 8.5) / 5, r = Math.hypot(u, v);
      if (r > 0.72) return r > 0.86 ? PEEL : TARTAR;
      const th = Math.atan2(v, u);
      return r < 0.16 || Math.abs(((th + 7) % 1.047) - 0.52) < 0.12 ? TARTAR : PULP;
    }, 3, 6.8));
    // タルタルソース
    const chunk = (x, y, z) => {
      const h = hash(Math.floor(x), Math.floor(y), Math.floor(z));
      return h > 0.86 ? PICKLE : h < 0.09 ? PEEL : null;
    };
    edge(() => group(() => {
      ell(14.5, -8, 3, 5.6, 5.6, 4.6, TARTAR, chunk, 3);
      ell(14, -8.4, 6.5, 3.2, 3.2, 2.6, TARTAR, chunk);
      ball(13.6, -8.8, 9, 1.3, TARTAR);
    }));
  }
  function move(t) {
    shine(TAIL, t, 3);
    shine(PULP, t, 2);
    steam(19, 27, 16, t, 0);
    steam(34, 21, 17, t, 1);
    steam(47, 16, 13, t, 2);
    twinkle(t, 3, 27, 40);
    twinkle(t, 17, 38, 36);
    twinkle(t, 31, 48, 42);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return canvas;
  };
})();
return food_fried_shrimp_plate_iso;
},
function(){
const food_chilled_soba_iso = (() => {
  // 冷たいおろしそば　12fps・48コマ（2:1アイソメ立体）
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

  OX = 40; OY = 46;
  const BLACK = mat("#100a16 #1e1628 #302640 #473a5c #6a5c84", "#c8bce0", 0.975);
  const LIP = mat("#2a2038 #463a5a #665880 #8a7ca6 #b8aed0");
  const GOLD = mat("#6a4408 #9a6c10 #c89a24 #ecc44c #ffe890");
  const TSUYU = mat("#1c0806 #321006 #501e08 #763410 #a4581c", "#ffd89a", 0.985);
  const SOBA = mat("#5a4234 #7e6450 #a68c6c #cab28c #e8d4ae", null, 1, 0.08);
  const SOBA2 = mat("#6e5646 #96795e #c2a884 #e2cca4 #f8e8c4", null, 1, 0.08);
  const DARK = mat("#2a1a16 #3c2a20 #543c2e #6c503e #866850", null, 1, 0.08);
  const DAIKON = mat("#9a92b4 #c2bcd6 #e6e3ef #fbfaff #ffffff");
  const PULPW = mat("#8c86ac #b0aaca #d4d0e4 #ecebf6 #ffffff");
  const KATSUO = mat("#5c2214 #8e3c24 #c0643c #e08e60 #f8bc90");
  const KATSUO2 = mat("#7a3420 #ae5838 #da8458 #f4ae82 #ffd4b0");
  const NEGI = mat("#104a18 #1c7022 #36a030 #6acc44 #b2ee78");
  const NEGIW = mat("#5c7c40 #90b058 #c2dc86 #e4f2b8 #fafee4");

  function still() {
    cyl(0, 0, 0, 2.5, 12, 13, BLACK);
    edge(() => cyl(0, 0, 2.5, 12, 17.5, 24, BLACK, (x, y, z, inside, a, b, c) => {
      if (inside === 2) return TSUYU;
      if (inside === 1) return null;
      const r = Math.hypot(x, y);
      if (c > 0.5) return r > 22.6 ? GOLD : LIP;
      const th = Math.atan2(y, x);
      // 金のひとはけ
      return Math.abs(z - 7.2 - Math.sin(th * 3) * 1.6) < 0.8 && hash(Math.floor(th * 14), Math.floor(z)) > 0.4 ? GOLD : null;
    }, 2, 6.5));
    // そば：渦巻きの束を面に刻み、ほつれた麺を外へ
    const coils = [[9, -5], [-10, 4], [3, 10], [-4, -10], [11, 7], [-10, -7], [0, 0]];
    const strands = (x, y) => {
      let best = 1e9, k = 0;
      coils.forEach((c, i) => {
        const d = Math.hypot(x - c[0], y - c[1]);
        if (d < best) { best = d; k = i; }
      });
      const v = (best + Math.sin(Math.atan2(y - coils[k][1], x - coils[k][0]) * 3) * 0.5 + 30) % 2.7;
      return v < 0.95 ? DARK : v < 1.9 || k % 2 ? SOBA : SOBA2;
    };
    edge(() => group(() => {
      ell(-0.5, -0.5, 5, 15.6, 15.6, 7.6, SOBA, strands, 6);
      ell(-6, 5, 7, 7.5, 7.5, 6, SOBA, strands, 6);
      ell(7, -4, 7, 7, 7, 6, SOBA, strands, 6);
    }));
    [[[-16, -2, 7], [-13, 6, 8], [-6, 13, 8], [3, 15, 7]], [[14, 5, 7.5], [10, 12, 8], [2, 13.5, 9], [-4, 11, 10]], [[-13, -8, 7.5], [-14, -1, 9], [-10, 6, 10], [-4, 8, 11]]].forEach((p, i) => {
      edge(() => chain(p, 0.9, 0.9, i % 2 ? SOBA : SOBA2, null, 0.6));
    });
    // 大根おろし
    const fluff = (x, y, z) => hash(Math.floor(x * 0.9), Math.floor(y * 0.9), Math.floor(z * 0.9)) > 0.72 ? PULPW : null;
    edge(() => group(() => {
      ell(0, 0, 12.5, 7.6, 7.6, 5.2, DAIKON, fluff, 11);
      ell(-0.5, -0.5, 16.2, 4.6, 4.6, 3.4, DAIKON, fluff);
      ell(3.6, 2.6, 13.4, 3.6, 3.6, 3, DAIKON, fluff);
      ell(-3.8, 2.4, 13, 3.4, 3.4, 2.8, DAIKON, fluff);
    }));
    // 刻みねぎ
    for (const [x, y, z] of [[9, -4, 12.8], [11.4, -0.5, 12.2], [8.4, 1.8, 13], [10, 5, 11.6], [-8, 7, 12], [-4.5, 9.5, 11.8], [-10, 3, 11.4], [5.5, -8, 12.4]]) {
      edge(() => cyl(x, y, z - 0.6, z + 0.9, 1.5, 1.5, NEGI, (a, b, c, i, p, q, s) => s > 0.5 && Math.hypot(a - x, b - y) < 0.75 ? NEGIW : null));
    }
  }
  function move(t) {
    // 削り節はゆっくり反り返る
    [[-2.5, -2, 19.6, 0.3, 0], [2, -1.2, 19.8, 1.9, 12], [-0.5, 2.4, 18.8, -0.9, 24], [-4.5, 1.4, 17.6, 2.6, 36], [3.4, -3.6, 18.4, -0.3, 6], [1.4, 3.6, 17.2, 0.9, 30], [-0.5, -0.5, 21, 1.2, 18]].forEach(([x, y, z, a, o], i) => {
      const w = Math.sin((t + o) * Math.PI / 24);
      turn(2, a, x, y, z, () => turn(1, 0.3 * w + 0.22, x, y, z, () => {
        edge(() => group(() => {
          ell(x, y, z + w * 0.7, 3.6, 2.6, 0.65, i % 2 ? KATSUO2 : KATSUO);
          ell(x + 2.6, y + 0.6, z + w * 1.1 + 1, 1.8, 1.5, 0.6, KATSUO2);
        }));
      }));
    });
    shine(TSUYU, t, 4);
    twinkle(t, 2, 19, 45);
    twinkle(t, 19, 61, 43);
    twinkle(t, 34, 35, 55);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return canvas;
  };
})();
return food_chilled_soba_iso;
},
function(){
const food_katsudon_bowl_iso = (() => {
  // 熱々カツ丼　12fps・48コマ（2:1アイソメ立体）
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
  const LAC = mat("#2a0612 #500c18 #7e141c #ac2424 #d84830", "#ffb49a", 0.965);
  const INDIGO = mat("#101440 #1c2468 #2c3a94 #4656bc #7884de", "#c0ccff", 0.97);
  const CREAM = mat("#8e7c90 #bcaaa8 #e4d6c4 #f6ecd8 #fffaea", "#ffffff", 0.975);
  const INSIDE = mat("#380810 #601018 #8c1c1e #b83426 #dc5c38");
  const RICE = mat("#a298b4 #ccc4d6 #eae6ee #fbf9f5 #ffffff");
  const RICES = mat("#948aa8 #bab2ca #dad5e4 #eeebf2 #ffffff");
  const FRY = mat("#641e04 #943806 #c4600c #e8901c #ffbc40", "#ffe490", 0.965);
  const FRYL = mat("#7c3406 #b05a0c #da8a1a #f8b432 #ffd864");
  const FRYD = mat("#4a1204 #6c2204 #943a08 #b85c10 #d8801e");
  const PORK = mat("#a05c60 #cc8884 #eeb4a6 #fcd8c8 #fff2e8");
  const EGG = mat("#b06a00 #da9404 #f8bc14 #ffd83c #ffee7c", "#fffbe2", 0.95);
  const WHITEY = mat("#b8987c #dcc298 #f4e2b4 #fff2d0 #fffdf0", "#ffffff", 0.965);
  const LEAF = mat("#0e3c14 #18601c #2c8c28 #56ba38 #94e054");

  function eggPat(x, y, z) {
    const v = Math.sin(x * 0.5 + 1) * Math.cos(y * 0.46) + Math.sin((x + y) * 0.33) * 0.5;
    return v > 0.42 ? WHITEY : null;
  }
  function still() {
    cyl(0, 0, 0, 3.5, 11, 11.5, CREAM);
    edge(() => cyl(0, 0, 3.5, 22, 13.5, 22.5, LAC, (x, y, z, inside, a, b, c) => {
      if (inside === 2) return hash(Math.floor(x * 0.8), Math.floor(y * 0.8)) > 0.66 ? RICES : RICE;
      if (inside === 1) return INSIDE;
      if (c > 0.5) return CREAM;
      if (z > 19.6) return INDIGO;
      if (z > 18.4) return CREAM;
      if (z > 10 && z < 17) {
        // 市松と波の帯
        const th = Math.atan2(y, x), u = th * 19, w = z - 13.5;
        const wave = Math.abs(w - Math.abs(((u % 7) + 7) % 7 - 3.5) * 0.9 + 1.5);
        return wave < 0.8 ? CREAM : INDIGO;
      }
      if (z > 8.6 && z < 10) return CREAM;
      return null;
    }, 2.2, 18));
    // 卵とじの土台
    ell(0, 1, 17.5, 15.5, 15, 3.6, EGG, eggPat, 17.5);
    // 切り分けたとんかつ
    const slab = (x, lift, y0, y1) => turn(2, -0.14, 0, 0, 0, () => edge(() => {
      const z0 = 20 + lift, z1 = z0 + 5.8;
      solid([1, 0, 0, x + 2.3, -1, 0, 0, -(x - 2.3), 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0, 0, 0.7, 1, z1 + 0.7 * y1 - 1.6, 0, -0.7, 1, z1 - 0.7 * y0 - 1.6, 0.8, 0, 1, z1 + 0.8 * x + 0.8, -0.8, 0, 1, z1 - 0.8 * x + 0.8], [x - 2.3, y0, z0, x + 2.3, y1, z1], FRY, (a, b, c, i, p, q) => {
        // 右と手前の断面は豚肉、まわりがころも
        if ((q > 0.8 && Math.abs(a - x) < 1.4 || p > 0.8 && b > y0 + 1.4 && b < y1 - 1.4) && c < z1 - 1.5 && c > z0 + 0.9) return PORK;
        const h = hash(Math.floor(a), Math.floor(b), Math.floor(c));
        return h > 0.78 ? FRYL : h < 0.18 ? FRYD : null;
      });
    }));
    slab(-9.6, 0, -8.5, 7.5);
    slab(-3.2, 1.2, -11, 9.5);
    slab(3.2, 1.2, -10.5, 10);
    slab(9.6, 0, -8, 8);
    // かかった半熟卵
    edge(() => group(() => {
      ell(-7.5, 9, 22.6, 4.6, 4, 1.8, EGG, eggPat);
      ell(-10, 6.5, 21.6, 3, 3, 1.6, WHITEY);
    }));
    edge(() => group(() => {
      ell(1.5, 6.5, 26.4, 2.4, 6.5, 1.3, EGG, eggPat);
      ell(0, 2, 27, 3.6, 2.8, 1.4, EGG, eggPat);
      ell(1.8, 11, 24.4, 2, 2.4, 1.8, WHITEY);
    }));
    edge(() => group(() => {
      ell(7, -6, 25.6, 3.4, 3.4, 1.4, WHITEY);
      ell(8.6, -3.6, 25, 2.4, 3.2, 1.6, EGG, eggPat);
    }));
    edge(() => ell(10.5, 9, 20.4, 4.6, 3.6, 2.4, EGG, eggPat));
  }
  function move(t) {
    // 三つ葉
    const sw = Math.sin(t * Math.PI / 24) * 0.5;
    edge(() => chain([[-1, -2, 28], [-4, -3.5, 31 + sw * 0.4]], 0.6, 0.6, LEAF));
    [[-0.5, -5.2, 29.4, -0.7], [2.8, -1.8, 29.6, 0.5], [-2.2, 0.2, 29.8, 1.9]].forEach(([x, y, z, a], k) => {
      turn(2, a, x, y, z, () => edge(() => ell(x + sw * (k - 1) * 0.4, y, z, 3, 1.5, 0.9, LEAF)));
    });
    shine(EGG, t, 3);
    steam(22, 26, 18, t, 0);
    steam(40, 17, 14, t, 1);
    steam(58, 25, 17, t, 2);
    twinkle(t, 9, 36, 39);
    twinkle(t, 28, 52, 38);
    twinkle(t, 40, 27, 34);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return canvas;
  };
})();
return food_katsudon_bowl_iso;
},
function(){
const food_gyoza_plate_iso = (() => {
  // こんがり焼き餃子　12fps・48コマ（2:1アイソメ立体）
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

  OX = 38; OY = 43;
  const PLATE = mat("#7d749e #aca5c6 #d6d3e6 #efeef7 #ffffff");
  const WELL = mat("#70668e #9a92b6 #c2bed6 #dedcec #f2f1fa");
  const RED = mat("#560c18 #8a161c #b82a22 #dc4c30 #f48458");
  const DOUGH = mat("#9c6e58 #c89c72 #ecca98 #fbe4b6 #fff6da", "#ffffff", 0.975);
  const PLEAT = mat("#6c3c30 #925c40 #b8845a #d0a474 #e8c494");
  const FOLD = mat("#86543e #a8765a #cc9e74 #e2bc90 #f4d8b0");
  const SEAR = mat("#6a2804 #9a460a #c87012 #eb9c24 #ffc850", "#fff0ac", 0.955);
  const SEARD = mat("#4c1604 #72280a #9e440c #c26814 #e08e24");
  const WING = mat("#8a4a08 #b87010 #e09c22 #f8c244 #ffe280");
  const WINGD = mat("#6e3006 #9a4c0a #c47414 #dc9824 #f0bc40");
  const DISH = mat("#14183c #222a5e #354288 #5260b0 #8490d4", "#d4dcff", 0.975);
  const SOY = mat("#180604 #2a0a04 #441406 #66240a #8e4014", "#ffca8a", 0.98);
  const RAYU = mat("#6a0c04 #9c1a04 #d0360a #f05e14 #ff9440");

  function still() {
    prism(rrect(0, -2, 21, 11.5, 3), 0, 3, PLATE, (x, y, z, i, a, b, c) => {
      if (c < 0.5) return z > 0.7 && z < 1.9 ? RED : null;
      const u = Math.max(Math.abs(x) / 21, Math.abs(y + 2) / 11.5);
      return u > 0.91 ? null : u > 0.82 ? RED : WELL;
    });
    // 羽根
    prism([[-19, -9], [-13, -11.6], [-4, -10.4], [6, -12], [18, -9], [20, 0], [18.5, 8], [8, 9.3], [-2, 8.4], [-12, 9.3], [-19, 7], [-20, -2]], 3, 4.2, WING, (x, y) => {
      const h = hash(Math.floor(x * 0.7), Math.floor(y * 0.7));
      const rim = Math.abs(x) > 17 || y > 7 || y < -9;
      if (rim && h > 0.7) return false;
      return h < 0.24 ? WINGD : null;
    });
    // 餃子5個：三日月の胴に、波打つ折り目
    for (let k = -2; k <= 2; k++) {
      const x = k * 8;
      const shape = q => {
        const w = Math.sin(Math.PI * (0.05 + 0.9 * q));
        return [x + Math.sin(Math.PI * q) * 1.8 - 1, -9 + q * 15.5, 3.3 * w + 0.35];
      };
      const skin = (a, b, c) => {
        const s = shape(Math.max(0, Math.min(1, (b + 9) / 15.5)));
        if (c < 4 + s[2] * 0.82 + Math.sin(b * 1.3 + k) * 0.45) return c < 5 && ((b + a + 40) % 4) < 1.2 ? SEARD : SEAR;
        if (c > 4 + s[2] * 1.05 && ((b - (a - s[0]) * 0.9 + 40) % 3.1) < 0.95) return FOLD;
        return null;
      };
      edge(() => group(() => {
        for (let i = 0; i <= 16; i++) {
          const [a0, y, r] = shape(i / 16);
          ell(a0, y, 4, r, 1.8, r * 1.42, DOUGH, skin, 4);
        }
        for (let i = 0; i < 5; i++) {
          const [a0, y, r] = shape(0.18 + i * 0.16);
          ell(a0 - 0.5, y, 4 + r * 1.4, 0.85, 1.25, 1.35, DOUGH, skin);
        }
      }));
    }
    // 醤油だれの小皿
    cyl(4, 18, 0, 1.2, 4.5, 5, DISH);
    edge(() => cyl(4, 18, 1.2, 5.6, 5.6, 7.4, DISH, (x, y, z, inside, a, b, c) => {
      if (inside === 2) return (x - 6) * (x - 6) + (y - 17) * (y - 17) < 3.4 || (x - 2) * (x - 2) + (y - 20) * (y - 20) < 1.2 ? RAYU : SOY;
      if (inside === 1) return null;
      return c > 0.5 ? PLATE : null;
    }, 1.3, 3.6));
  }
  function move(t) {
    shine(SEAR, t, 3);
    shine(SOY, t, 2);
    steam(23, 27, 16, t, 0);
    steam(39, 24, 18, t, 1);
    steam(55, 29, 15, t, 2);
    twinkle(t, 4, 23, 45);
    twinkle(t, 18, 40, 49);
    twinkle(t, 32, 56, 52);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return canvas;
  };
})();
return food_gyoza_plate_iso;
},
function(){
const food_fried_rice_bowl_iso = (() => {
  // 黄金パラパラ炒飯　12fps・48コマ（2:1アイソメ立体）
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

  OX = 40; OY = 46;
  const RED = mat("#48040e #780a12 #ac161a #d83026 #f4603c", "#ffc0a0", 0.975);
  const REDIN = mat("#5c0812 #8c1016 #bc2020 #e0402e #f87050");
  const GOLD = mat("#7c4c04 #b07c0c #dca820 #fcd040 #fff088");
  const RICE = mat("#9c5804 #c88808 #eeb41c #ffd648 #ffee8c", "#fffbe0", 0.985);
  const RICEL = mat("#c48a10 #e8b424 #ffd852 #ffec90 #fff9cc");
  const RICED = mat("#7a3e04 #a86408 #d09010 #eeb428 #fcd858");
  const PORK = mat("#3c100a #662012 #90341c #b85030 #da7848", "#ffc89c", 0.965);
  const FAT = mat("#a0705c #cc9c80 #ecc4a4 #fce0c4 #fff2e0");
  const NEGI = mat("#0e4616 #186c20 #2e9c2e #5cc43c #a4ea64");
  const BENI = mat("#68041c #a00824 #d81834 #fc4450 #ff8c84", "#ffd8d0", 0.96);
  const EGGW = mat("#c8b890 #e4d8b0 #fbf2d0 #fffbe8 #ffffff");

  function grain(x, y, z) {
    const h = hash(Math.floor(x * 0.9 + z * 0.3), Math.floor(y * 0.9 - z * 0.3), Math.floor(z * 0.8));
    return h > 0.95 ? EGGW : h > 0.72 ? RICEL : h < 0.2 ? RICED : null;
  }
  const height = (x, y) => 3 + 16.5 * Math.sqrt(Math.max(0, 1 - (x * x + y * y) / 272));
  function still() {
    edge(() => cyl(0, 0, 0, 4, 19.2, 24, RED, (x, y, z, i, a, b, c) => {
      if (c < 0.5) return null;
      const r = Math.hypot(x, y), th = Math.atan2(y, x);
      if (r > 22.8) return GOLD;
      if (r > 18.6 && r < 21.6) {
        // 回紋
        const u = ((th * 34 / 2.3) % 4 + 4) % 4, v = r - 18.6;
        return (v < 0.9 && u < 3) || (v > 2.1 && u > 1) || (u < 1 && v < 2.1) ? GOLD : REDIN;
      }
      return r > 16 ? RED : REDIN;
    }));
    edge(() => group(() => {
      ell(0, 0, 3, 16.5, 16.5, 16.5, RICE, grain, 4);
      // 表面のつぶつぶ
      for (let k = 0; k < 90; k++) {
        const a = k * 2.399, r = Math.sqrt((k + 0.5) / 90) * 15.6, x = Math.cos(a) * r, y = Math.sin(a) * r;
        ball(x, y, Math.max(4.6, height(x, y) - 0.5), 1.05, k % 5 === 0 ? RICEL : k % 7 === 0 ? RICED : RICE);
      }
    }));
    // 焼豚
    for (const [x, y, s, a] of [[-6, 6, 2.3, 0.5], [6, 8, 2.1, -0.3], [8, -3, 2.3, 0.9], [-9, -4, 2, 0.2], [0, -8, 2.1, -0.6], [1, 2, 2.2, 0.35], [12, 5, 1.8, 0.7]]) {
      const z = height(x, y) + 0.4;
      edge(() => turn(2, a, x, y, z, () => box(x - s, y - s, z - 1.8, x + s, y + s, z + 1.6, PORK, (p, q, r) => ((p - x + r * 0.4 + 20) % 3.2) < 0.8 && r > z - 0.4 ? FAT : null)));
    }
    // 青ねぎ
    for (const [x, y] of [[-3, 9], [3.5, 11], [-11, 2], [-2, -2], [5, -7], [4.5, 4], [10, 1], [-7, -9], [-4, 3], [2, -12], [-12, 7], [12, -6], [8, 11]]) {
      const z = height(x, y) + 0.9;
      edge(() => box(x - 1, y - 1, z - 1, x + 1, y + 1, z + 0.8, NEGI));
    }
    // 紅しょうが
    [[[13, 9, 5.5], [17, 7, 6.6], [19, 3, 5.2]], [[11, 11, 5.2], [15, 11, 7], [18, 9, 5.4]], [[13, 7, 6], [13.5, 12, 8], [16, 14, 5.2]], [[15, 5, 7], [18.5, 8, 7.6], [17, 12, 5.6]]].forEach(p => {
      edge(() => chain(p, 0.9, 0.8, BENI, null, 0.5));
    });
  }
  function move(t) {
    shine(PORK, t, 3);
    shine(BENI, t, 2);
    steam(23, 25, 18, t, 0);
    steam(40, 16, 14, t, 1);
    steam(57, 25, 17, t, 2);
    twinkle(t, 2, 28, 38);
    twinkle(t, 14, 47, 32);
    twinkle(t, 26, 36, 50);
    twinkle(t, 38, 53, 41);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return canvas;
  };
})();
return food_fried_rice_bowl_iso;
},
function(){
const food_mapo_bowl_iso = (() => {
  // 石鍋の麻婆豆腐　12fps・48コマ（2:1アイソメ立体）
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
  const WOOD = mat("#3c1c14 #643019 #8e4c24 #ae6a32 #d0924c");
  const GRAIN = mat("#351810 #552814 #76401e #94562a #b4763c");
  const STONE = mat("#100c16 #1e1a28 #322d3f #494359 #6e6884", "#bcb6d4", 0.975);
  const STONEL = mat("#201a2a #362f44 #524a64 #726a86 #9a92ac");
  const SAUCE = mat("#500408 #82080a #b4160c #dc3410 #f86420", "#ffc890", 0.985);
  const OIL = mat("#8c1c04 #c03a04 #ea640a #ff9418 #ffc238");
  const SAUCED = mat("#3c0206 #5c0408 #880a0a #a81a0c #c83410");
  const TOFU = mat("#ac8c8c #d4bcae #f4e6d2 #fff8ea #ffffff", "#ffffff", 0.97);
  const TOFUR = mat("#8c200c #b83a14 #de5c22 #f48a44 #ffb878");
  const NEGI = mat("#0e4616 #186c20 #2e9c2e #60c83c #aaee66");
  const MINCE = mat("#340c06 #541408 #7a220a #9e3810 #c05a1c");

  function still() {
    prism(rrect(0, 0, 17, 17, 3.5), 0, 3.2, WOOD, (x, y, z, i, a, b, c) =>
      ((c > 0.5 ? y + Math.sin(x * 0.2) * 1.7 + 40 : z * 3 + (x - y) * 0.1 + 40) % 5.6) < 0.8 ? GRAIN : null);
    edge(() => group(() => {
      cyl(0, 0, 3.2, 19, 17.4, 20.2, STONE, (x, y, z, inside, a, b, c) => {
        if (inside === 2) {
          const v = Math.sin(x * 0.62 + Math.sin(y * 0.4) * 2) + Math.cos(y * 0.7 - x * 0.2);
          return v > 1.15 ? OIL : v < -1.15 ? SAUCED : SAUCE;
        }
        if (inside === 1) return z < 17.4 ? SAUCED : STONEL;
        if (c > 0.5) return STONEL;
        if (z > 15.6 && z < 17) return STONEL;
        return hash(Math.floor(x * 0.7), Math.floor(y * 0.7), Math.floor(z * 0.7)) > 0.86 ? STONEL : null;
      }, 2.7, 16);
      // 取っ手
      for (const s of [-1, 1]) chain([[s * 15.2 - 2.4, -s * 15.2 - 2.4, 16], [s * 15.6, -s * 15.6, 16.4], [s * 15.2 + 2.4, -s * 15.2 + 2.4, 16]], 2.1, 2.1, STONE, null, 1);
    }));
  }
  const TOFUS = [[-8, -2.5, 3, 0.4, 0], [-1, -9.5, 2.8, -0.3, 9], [7.5, -4, 3, 0.7, 18], [-4.5, 7.5, 3.1, -0.5, 27], [6.5, 6.5, 3.1, 0.2, 36], [0.5, -0.5, 3.3, 0.55, 14]];
  function move(t) {
    // 絹豆腐は煮汁の中でかすかに揺れる
    for (const [x, y, s, a, o] of TOFUS) {
      const dz = Math.sin((t + o) * Math.PI / 12) * 0.6;
      edge(() => turn(2, a, x, y, 17, () => box(x - s, y - s, 14 + dz, x + s, y + s, 19 + dz, TOFU, (p, q, r) => {
        if (r < 17 + dz + Math.sin(p * 1.4 + q) * 0.5) return TOFUR;
        return hash(Math.floor(p * 0.9), Math.floor(q * 0.9), o) > 0.93 ? TOFUR : null;
      })));
    }
    // ひき肉と青ねぎ
    for (const [x, y] of [[-11, 4], [-6, -9], [3, -13], [12, 1], [2, 12], [-10, 9], [11, -8], [1, 6]]) edge(() => ball(x, y, 16, 1.5, MINCE));
    [[-12, 0], [-4, -5], [4, -6], [11, 5], [-1, 4.5], [8, 1], [-8, 4], [3, 11.5], [2, -2], [-1, -10]].forEach(([x, y], i) => {
      const z = i > 7 ? 20.2 : i > 3 && i < 6 ? 17.4 : 16.6;
      edge(() => cyl(x, y, z - 0.5, z + 0.8, 1.5, 1.5, NEGI, (a, b, c, k, p, q, r) => (r > 0.5 && Math.hypot(a - x, b - y) < 0.7 ? SAUCE : null)));
    });
    // ぐつぐつ泡
    [[-12.5, -4, 0], [-9, 11, 12], [2.5, 14, 6], [12, 7, 24], [13.5, -3, 36], [-2, 9, 30], [7, -11, 18], [-10, -9, 42]].forEach(([x, y, o], i) => {
      const age = (t + o * 2 + i) % 24;
      if (age < 14) {
        const r = 0.8 + age * 0.17;
        edge(() => ell(x, y, 16, r, r, r * 0.95, age > 9 ? OIL : SAUCE, null, 16));
        if (age > 6) dot(x - r * 0.3, y + r * 0.1, 16 + r, hex("#ffdcb0"), 5);
      } else if (age < 18) {
        const d = 2.4 + (age - 14) * 0.6;
        dot(x - d, y + d, 17.5, hex("#ffb060"), 6);
        dot(x + d, y - d, 17.5, hex("#ffb060"), 6);
        dot(x, y, 18 + age - 14, hex("#ffd498"), 6);
      }
    });
    shine(SAUCE, t, 3);
    steam(22, 27, 17, t, 0);
    steam(38, 21, 19, t, 1);
    steam(55, 27, 18, t, 2);
    twinkle(t, 8, 31, 40);
    twinkle(t, 32, 50, 37);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return canvas;
  };
})();
return food_mapo_bowl_iso;
},
function(){
const food_egg_sandwich_iso = (() => {
  // ふわふわ卵サンド　12fps・48コマ（2:1アイソメ立体）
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
  const WOOD = mat("#4a2618 #74401f #a0622c #c2843e #e0a85c");
  const GRAIN = mat("#42200f #683618 #8c5024 #aa6e32 #c89048");
  const BREAD = mat("#b08c80 #dcc4a8 #f8ead0 #fff8e8 #ffffff", null, 1, 0.1);
  const PORE = mat("#a47c70 #ccae94 #ead6b8 #f6e6cc #fffaf0");
  const CUT = mat("#c0a090 #e2ccb0 #f6e6ca #fffaec #ffffff", null, 1, 0.1);
  const EGG = mat("#b06c00 #dc9a00 #fcc410 #ffde38 #fff07c", "#fffbe0", 0.975);
  const YOLK = mat("#a85000 #d47400 #f49c00 #ffb618 #ffd650");
  const WHITEY = mat("#bca070 #e0ca90 #fbeeb8 #fff8d8 #ffffff");
  const PARS = mat("#1c5418 #2c7c22 #48a830 #7cd044 #b8f070");

  function still() {
    prism(rrect(0, 0, 18, 17, 4), 0, 3, WOOD, (x, y, z, i, a, b, c) =>
      ((c > 0.5 ? y + Math.sin(x * 0.19) * 1.8 + 40 : z * 3 + (x - y) * 0.1 + 40) % 5.4) < 0.8 ? GRAIN : null);
    edge(() => ball(13, 10, 4.6, 2.1, PARS));
    edge(() => ball(10.5, 12.5, 4.2, 1.7, PARS));
  }
  function filling(x, y, z) {
    const h = hash(Math.floor(x * 0.75), Math.floor(y * 0.75), Math.floor(z * 0.75));
    return h > 0.82 ? WHITEY : h < 0.17 ? YOLK : EGG;
  }
  // 三角に切った一切れ。y 方向に パン・たまご・パン と重なる
  function sando(x0, y0, lift, puff) {
    const L = 21, H = 22, T = 12.5, z0 = 3 + lift;
    edge(() => group(() => {
      solid([-1, 0, 0, -x0, 0, 0, -1, -z0, H, 0, L, H * x0 + L * z0 + L * H - 26, 0, 0, 1, z0 + H - 1.4, 1, 0, 0, x0 + L - 1.2, 0, 1, 0, y0 + T, 0, -1, 0, -y0],
        [x0, y0, z0, x0 + L, y0 + T, z0 + H], BREAD, (x, y, z, i, a, b, c) => {
          const v = y - y0;
          if (a > 0.3 && c > 0.3) return v < 3.1 || v > T - 3.1 ? CUT : filling(x, y, z);
          if (b > 0.7 && (z < z0 + 1.3 || x < x0 + 1.2)) return PORE;
          return hash(Math.floor(x * 0.8), Math.floor(z * 0.8), Math.floor(y * 0.5)) > 0.87 ? PORE : null;
        });
    }));
    // はみ出すたまごのふくらみ
    edge(() => group(() => {
      for (let k = 1; k <= 6; k++) {
        const q = k / 7.3, x = x0 + L * q + 0.2, z = z0 + H * (1 - q) - 1;
        const r = 1.9 + Math.sin(Math.PI * q) * 0.7 + puff * Math.sin(Math.PI * q);
        ell(x - 0.3, y0 + T / 2 + Math.sin(k * 2.3) * 0.5, z, r, 2.7 + puff * 0.3, r, EGG, filling);
      }
    }));
  }
  function move(t) {
    const a = Math.sin(t * Math.PI / 12), b = Math.sin((t + 12) * Math.PI / 12);
    sando(-2.5, -15, Math.max(0, b) * 1.8, Math.max(0, -b) * 0.7);
    sando(-17.5, 1.5, Math.max(0, a) * 1.8, Math.max(0, -a) * 0.7);
    shine(EGG, t, 3);
    twinkle(t, 3, 27, 38);
    twinkle(t, 15, 57, 27);
    twinkle(t, 27, 36, 52);
    twinkle(t, 39, 52, 39);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return canvas;
  };
})();
return food_egg_sandwich_iso;
},
function(){
const food_club_sandwich_iso = (() => {
  // クラブハウスサンド　12fps・48コマ（2:1アイソメ立体）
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

  OX = 40; OY = 55;
  const PLATE = mat("#7d749e #aca5c6 #d6d3e6 #efeef7 #ffffff");
  const WELL = mat("#736991 #a098ba #cbc7de #e4e2ef #f5f4fb");
  const AI = mat("#1c4054 #2c6478 #448c9c #6cb4bc #a4dcdc");
  const CRUST = mat("#5c2406 #883c0a #b45e14 #d88424 #f2ac44");
  const CRUMB = mat("#b08460 #d8b888 #f4ddb0 #fdeecb #fff9e4");
  const TOAST = mat("#7a3606 #a85410 #d0781a #eb9e30 #fcc456");
  const TOASTD = mat("#5c2404 #823a08 #a85a0e #c4761c #dc9836");
  const LETTUCE = mat("#14501a #267c22 #46ac2e #7ed440 #c0f268");
  const TOMATO = mat("#70040c #a80c10 #dc2014 #fc4a28 #ff8c5c", "#ffd4c0", 0.955);
  const TOMATOIN = mat("#a81c10 #d83c20 #f86838 #ff9c68 #ffc8a0");
  const CHEESE = mat("#b06800 #de9400 #fcbc08 #ffd834 #fff080", "#fffbe0", 0.975);
  const BACON = mat("#400808 #6a100c #962014 #bc3820 #de603c", "#ffb89c", 0.97);
  const BACONF = mat("#a06050 #c88a72 #eab49a #fcd4bc #ffeada");
  const STICK = mat("#6e4614 #a07424 #c89c40 #e4c062 #f8e494");

  const H = 13.5;
  const bread = (z0, z1, top) => edge(() => box(-H, -H, z0, H, H, z1, CRUMB, (x, y, z, i, a, b, c) => {
    if (c > 0.5) {
      if (!top) return TOAST;
      if (Math.max(Math.abs(x), Math.abs(y)) > H - 1.6) return CRUST;
      if (((x - y + 60) % 6.5) < 1.2) return TOASTD;
      return hash(Math.floor(x * 0.7), Math.floor(y * 0.7)) > 0.84 ? TOASTD : TOAST;
    }
    if (z > z1 - 0.9 || z < z0 + 0.9) return TOAST;
    const edgeness = Math.abs(a) > Math.abs(b) ? Math.abs(y) : Math.abs(x);
    return edgeness > H - 1.3 ? CRUST : null;
  }));
  function frill(z, out, phase, size) {
    edge(() => group(() => {
      box(-H + 0.5, -H + 0.5, z - 0.8, H - 0.5, H - 0.5, z + 0.8, LETTUCE);
      for (let k = 0; k <= 15; k++) {
        const u = -H + k * H * 2 / 15, w = Math.sin(k * 1.9 + phase);
        ball(u, H + out + w * 0.8, z + w * 0.9, size || 1.6, LETTUCE);
        ball(H + out + w * 0.8, u, z + Math.cos(k * 2.1 + phase) * 0.9, size || 1.6, LETTUCE);
      }
    }));
  }
  function still() {
    cyl(0, 0, 0, 3, 20.5, 23.8, PLATE, (x, y, z, i, a, b, c) => {
      const r = Math.hypot(x, y);
      if (c < 0.5 || r > 22.4) return null;
      return r > 20.4 ? AI : r < 18 ? WELL : null;
    });
    bread(3, 6.6);
    frill(7.4, 0.6, 0);
    // トマト
    edge(() => box(-H + 1, -H + 1, 8, H - 1, H - 1, 10.6, TOMATOIN));
    for (const [x, y] of [[-8, H - 3], [2.5, H - 2.6], [H - 2.6, 6], [H - 2.8, -5], [11, 11]]) {
      edge(() => cyl(x, y, 8, 10.8, 4.6, 4.6, TOMATO, (a, b, c) => (((a + b) * 0.9 + 60) % 3.6) < 0.8 && c < 10.2 && c > 8.6 ? TOMATOIN : null));
    }
    bread(10.8, 13.8);
    // チーズ
    edge(() => group(() => {
      box(-H - 0.3, -H - 0.3, 13.8, H + 0.3, H + 0.3, 15.6, CHEESE);
      for (const [u, d] of [[-6, 4.6], [7.5, 3.4]]) chain([[u, H + 0.4, 14.4], [u + 0.6, H + 1, 14.4 - d]], 2.1, 0.8, CHEESE, null, 0.5);
      chain([[H + 0.4, -2, 14.4], [H + 1, -2.6, 10.6]], 2.1, 0.8, CHEESE, null, 0.5);
    }));
    // ベーコン
    edge(() => group(() => {
      for (let k = 0; k < 14; k++) {
        const u = -H - 0.4 + k * (H * 2 + 0.8) / 14, v = u + (H * 2 + 0.8) / 14, w = Math.sin(k * 1.35) * 0.8;
        box(u, -H + 0.5, 15.4 + w, v + 0.2 + (k === 13 ? 0.9 : 0), H + 1.4, 18 + w, BACON, (x, y, z) => (z > 16.3 + w && z < 17.2 + w ? BACONF : null));
      }
    }));
    frill(19, 0.2, 2, 1.15);
    bread(19.6, 24, true);
    edge(() => chain([[0, 0, 23], [0, 0, 39]], 0.85, 0.85, STICK, null, 0.6));
  }
  function move(t) {
    // 旗ピックがはためく
    const [px0, py0] = scr(0, 0, 39);
    const RD = hex("#e82c2c"), RL = hex("#ff6c54"), RS = hex("#a81024");
    over.push(() => {
      const cells = [];
      for (let k = 0; k < 14; k++) {
        const wave = Math.round(Math.sin(k * 0.55 - t * Math.PI / 8) * (k / 13) * 1.8);
        const h = Math.round(9 * (1 - k / 17));
        for (let j = 0; j < h; j++) {
          const s = Math.sin(k * 0.55 - t * Math.PI / 8 + 1.2);
          cells.push([px0 + 1 + k, py0 - 1 + wave + j + Math.floor(k / 5), j === 0 || s > 0.55 ? RL : s < -0.55 || j === h - 1 ? RS : RD]);
        }
      }
      for (const [a, b] of cells) {
        for (const [c, d] of [[a - 1, b], [a + 1, b], [a, b - 1], [a, b + 1]]) if (!out[d * D + c]) pix(c, d, OUT);
      }
      for (const [a, b, c] of cells) pix(a, b, c);
      pix(px0, py0 - 2, hex("#ffe070")); pix(px0, py0 - 1, hex("#ffffff"));
    });
    shine(TOMATO, t, 3);
    shine(CHEESE, t, 2);
    twinkle(t, 5, 21, 42);
    twinkle(t, 20, 60, 35);
    twinkle(t, 34, 39, 56);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return canvas;
  };
})();
return food_club_sandwich_iso;
}
]);
