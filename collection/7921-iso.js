window.pixelBatch("7921-iso",[
function(){
const mesh_produce_bag_iso = (() => {
  // 果物が透けて見える生成り綿の網目買い物袋　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ投影：sx = OX + (x - y), sy = OY + (x + y) / 2 - z
  // 画面の各点から視線(1,1,1)方向の交点を求め、面の向きで上面・左面・右面の明暗を決める
  const SIZE = 80, LEN = SIZE * SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(SIZE, SIZE);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(LEN), ink = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), ids = new Int16Array(LEN), lined = new Uint8Array(LEN);
  let OX = 40, OY = 50, K = 1; // K：画面への拡大率

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  // 基準色から暗→明の5階調を作る
  function tones(h, k = 0.5) {
    const n = parseInt(h.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255];
    const mix = (t, a) => pack(...c.map((v, i) => Math.round(v + (t[i] - v) * a)));
    const dark = [46, 20, 62], lite = [255, 250, 228];
    return [mix(dark, k), mix(dark, k * 0.5), mix(dark, 0), mix(lite, 0.26), mix(lite, 0.62)];
  }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  let prims = [], wires = [], after = [], pose = null, uid = 0, group = 0, strong = false;
  function axis(x, y, z, a) {
    const l = Math.hypot(x, y, z), u = x / l, v = y / l, w = z / l, c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + u * u * k, u * v * k - w * s, u * w * k + v * s,
      v * u * k + w * s, c + v * v * k, v * w * k - u * s,
      w * u * k - v * s, w * v * k + u * s, c + w * w * k];
  }
  function mul(a, b) { return a.map((_, i) => a[i - i % 3] * b[i % 3] + a[i - i % 3 + 1] * b[i % 3 + 3] + a[i - i % 3 + 2] * b[i % 3 + 6]); }
  // pivotを中心に回してからmoveだけ移動する
  function rot(m, p, v = [0, 0, 0]) {
    pose = { m, t: [0, 1, 2].map(i => p[i] + v[i] - (m[i * 3] * p[0] + m[i * 3 + 1] * p[1] + m[i * 3 + 2] * p[2])) };
  }
  function unrot() { pose = null; }
  function world(p) {
    if (!pose) return p;
    const m = pose.m, t = pose.t;
    return [0, 1, 2].map(i => m[i * 3] * p[0] + m[i * 3 + 1] * p[1] + m[i * 3 + 2] * p[2] + t[i]);
  }
  function project(p) {
    const w = world(p);
    return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function join(fn, line) {
    const g = group, s = strong;
    group = g || ++uid; strong = s || !!line; fn(); group = g; strong = s;
  }
  function front(fn) { const s = strong; strong = true; fn(); strong = s; }
  function add(o, c, r) {
    o.pose = pose; o.w = world(c); o.r = r; o.id = group || ++uid; o.line = strong;
    prims.push(o);
  }
  // 凸立体：a*x + b*y + c*z <= d の面の集まり
  function box(x, y, z, a, b, c, mat, bev = 0) {
    const p = [1, 0, 0, x + a, -1, 0, 0, a - x, 0, 1, 0, y + b, 0, -1, 0, b - y, 0, 0, 1, z + c, 0, 0, -1, c - z];
    if (bev) {
      const k = Math.SQRT1_2;
      for (const s of [-1, 1]) for (const q of [-1, 1]) {
        p.push(s * k, q * k, 0, (s * x + q * y + a + b - bev) * k);
        p.push(s * k, 0, q * k, (s * x + q * z + a + c - bev) * k);
        p.push(0, s * k, q * k, (s * y + q * z + b + c - bev) * k);
      }
    }
    add({ k: 0, p, mat, half: [x, y, z, a, b, c] }, [x, y, z], Math.hypot(a, b, c));
  }
  // 角柱：dirは押し出す軸(0=x,1=y,2=z)、ptsは残り2軸の凸多角形
  function prism(dir, u0, u1, pts, mat) {
    const i = dir === 0 ? 1 : 0, j = dir === 2 ? 1 : 2, p = [];
    let mx = 0, my = 0, r = 0;
    for (const q of pts) { mx += q[0] / pts.length; my += q[1] / pts.length; }
    for (let n = 0; n < pts.length; n++) {
      const a = pts[n], b = pts[(n + 1) % pts.length];
      let nx = b[1] - a[1], ny = a[0] - b[0];
      const l = Math.hypot(nx, ny);
      if (!l) continue;
      nx /= l; ny /= l;
      if (nx * (mx - a[0]) + ny * (my - a[1]) > 0) { nx = -nx; ny = -ny; }
      const f = [0, 0, 0, nx * a[0] + ny * a[1]];
      f[i] = nx; f[j] = ny; p.push(...f);
      r = Math.max(r, Math.hypot(a[0] - mx, a[1] - my));
    }
    const hi = [0, 0, 0, u1], lo = [0, 0, 0, -u0], c = [0, 0, 0];
    hi[dir] = 1; lo[dir] = -1; p.push(...hi, ...lo);
    c[dir] = (u0 + u1) / 2; c[i] = mx; c[j] = my;
    add({ k: 0, p, mat }, c, Math.hypot(r, (u1 - u0) / 2));
  }
  function cyl(x, y, z0, z1, r0, r1, mat) {
    add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat }, [x, y, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2));
  }
  function ell(x, y, z, a, b, c, mat) { add({ k: 2, q: [x, y, z, a, b, c], mat }, [x, y, z], Math.max(a, b, c)); }
  function ball(p, r, mat) { ell(p[0], p[1], p[2], r, r, r, mat); }
  function chain(pts, r0, r1, mat) {
    join(() => {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[i + 1];
        const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / Math.max(0.7, Math.min(r0, r1) * 0.7)));
        for (let s = 0; s <= steps; s++) {
          const u = (i + s / steps) / n, v = s / steps;
          ball([a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v, a[2] + (b[2] - a[2]) * v], r0 + (r1 - r0) * u, mat);
        }
      }
    });
  }
  // 細い線材（陰影つき・奥行き判定あり・輪郭対象）
  function wire(pts, c, wide = 1, dark = OUT) {
    wires.push({ s: pts.map(project), c, wide, dark, id: group || ++uid, line: strong });
  }

  let hs = 0, hx = 0, hy = 0, hz = 0, nx = 0, ny = 0, nz = 0;
  function cast(o, X, Y) {
    let ax = X, ay = Y, az = 0, dx = 1, dy = 1, dz = 1;
    if (o.pose) {
      const m = o.pose.m, t = o.pose.t, ux = X - t[0], uy = Y - t[1], uz = -t[2];
      ax = m[0] * ux + m[3] * uy + m[6] * uz; ay = m[1] * ux + m[4] * uy + m[7] * uz; az = m[2] * ux + m[5] * uy + m[8] * uz;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
    let s;
    if (o.k === 0) {
      const p = o.p;
      let lo = -1e9, hi = 1e9, f = -1;
      for (let i = 0; i < p.length; i += 4) {
        const den = p[i] * dx + p[i + 1] * dy + p[i + 2] * dz, num = p[i + 3] - p[i] * ax - p[i + 1] * ay - p[i + 2] * az;
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; f = i; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (f < 0) return false;
      s = hi; nx = p[f]; ny = p[f + 1]; nz = p[f + 2];
    } else if (o.k === 1) {
      const q = o.q, ux = ax - q[0], uy = ay - q[1], g = q[5], w = q[4] + g * (az - q[2]);
      const A = dx * dx + dy * dy - g * g * dz * dz, B = ux * dx + uy * dy - g * dz * w, D = B * B - A * (ux * ux + uy * uy - w * w);
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const e = Math.sqrt(D) / Math.abs(A), m = -B / A;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - az) / dz; zb = (q[3] - az) / dz; if (za > zb) { const k = za; za = zb; zb = k; } }
      else if (az < q[2] || az > q[3]) return false;
      const lo = Math.max(m - e, za);
      s = Math.min(m + e, zb);
      if (s < lo) return false;
      if (s === zb && zb < m + e) { nx = 0; ny = 0; nz = dz > 0 ? 1 : -1; }
      else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + g * (az + s * dz - q[2]), l = Math.hypot(x, y, g * r) || 1;
        nx = x / l; ny = y / l; nz = -g * r / l;
      }
    } else {
      const q = o.q, x = (ax - q[0]) / q[3], y = (ay - q[1]) / q[4], z = (az - q[2]) / q[5];
      const ex = dx / q[3], ey = dy / q[4], ez = dz / q[5];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const u = (x + s * ex) / q[3], v = (y + s * ey) / q[4], w = (z + s * ez) / q[5], l = Math.hypot(u, v, w) || 1;
      nx = u / l; ny = v / l; nz = w / l;
    }
    hs = s; hx = ax + s * dx; hy = ay + s * dy; hz = az + s * dz;
    return true;
  }

  function solids() {
    for (const o of prims) {
      const bx = OX + K * (o.w[0] - o.w[1]), by = OY + K * ((o.w[0] + o.w[1]) * 0.5 - o.w[2]), rr = o.r * K;
      let x0 = bx - rr * 1.42, x1 = bx + rr * 1.42, y0 = by - rr * 1.23, y1 = by + rr * 1.23, far = o.w[0] + o.w[1] + o.w[2] + o.r * 1.75;
      const m = o.pose && o.pose.m;
      if (o.half) {
        const [cx, cy, cz, a, b, c] = o.half;
        x0 = y0 = 1e9; x1 = y1 = far = -1e9;
        for (let n = 0; n < 8; n++) {
          let q = [cx + (n & 1 ? a : -a), cy + (n & 2 ? b : -b), cz + (n & 4 ? c : -c)];
          if (m) { const t = o.pose.t; q = [0, 1, 2].map(i => m[i * 3] * q[0] + m[i * 3 + 1] * q[1] + m[i * 3 + 2] * q[2] + t[i]); }
          const px = OX + K * (q[0] - q[1]), py = OY + K * ((q[0] + q[1]) * 0.5 - q[2]);
          x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py);
          far = Math.max(far, q[0] + q[1] + q[2]);
        }
      }
      x0 = Math.max(2, Math.floor(x0 - 1)); x1 = Math.min(SIZE - 3, Math.ceil(x1 + 1));
      y0 = Math.max(2, Math.floor(y0 - 1)); y1 = Math.min(SIZE - 3, Math.ceil(y1 + 1));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const i = y * SIZE + x, sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        if (dep[i] >= far) continue;
        const X = sy + sx * 0.5, Y = sy - sx * 0.5;
        if (!cast(o, X, Y)) continue;
        const d = X + Y + 3 * hs;
        if (d <= dep[i]) continue;
        let u = nx, v = ny, w = nz;
        if (m) { u = m[0] * nx + m[1] * ny + m[2] * nz; v = m[3] * nx + m[4] * ny + m[5] * nz; w = m[6] * nx + m[7] * ny + m[8] * nz; }
        const t = typeof o.mat === "function" ? o.mat(hx, hy, hz, nx, ny, nz) : o.mat;
        if (!t) continue;
        const l = -0.22 * u + 0.48 * v + 0.85 * w;
        col[i] = typeof t === "number" ? t : t[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.4 ? 1 : 0];
        ink[i] = typeof t === "number" ? OUT : t[0];
        dep[i] = d; ids[i] = o.id; lined[i] = o.line ? 1 : 0;
      }
    }
  }
  function strands() {
    for (const w of wires) {
      for (let k = 1; k < w.s.length; k++) {
        const a = w.s[k - 1], b = w.s[k], n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1));
        for (let j = 0; j <= n; j++) {
          const u = j / n, x = Math.floor(a[0] + (b[0] - a[0]) * u), y = Math.floor(a[1] + (b[1] - a[1]) * u), d = a[2] + (b[2] - a[2]) * u;
          for (let e = 0; e < w.wide; e++) {
            const px = x + (e === 2 ? 1 : 0), py = y + (e === 1 ? 1 : 0), i = py * SIZE + px;
            if (px < 2 || py < 2 || px > SIZE - 3 || py > SIZE - 3 || d <= dep[i]) continue;
            col[i] = w.c; ink[i] = w.dark; dep[i] = d; ids[i] = w.id; lined[i] = w.line ? 1 : 0;
          }
        }
      }
    }
  }
  function outline() {
    const near = [-1, 1, -SIZE, SIZE];
    for (let y = 1; y < SIZE - 1; y++) for (let x = 1; x < SIZE - 1; x++) {
      const i = y * SIZE + x;
      if (col[i]) {
        let c = col[i];
        for (const n of near) {
          const j = i + n;
          if (col[j] && ids[j] !== ids[i] && dep[j] > dep[i] + (lined[j] ? 0.6 : 7)) { c = ink[j]; break; }
        }
        buf[i] = c;
      } else if (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE]) buf[i] = OUT;
    }
  }

  // ここから下は輪郭を付けた後に重ねる小物
  function pset(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }
  function line(p, q, c, tol = 2) {
    const a = project(p), b = project(q);
    after.push(() => {
      const n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1));
      for (let j = 0; j <= n; j++) {
        const u = j / n, x = Math.floor(a[0] + (b[0] - a[0]) * u), y = Math.floor(a[1] + (b[1] - a[1]) * u), i = y * SIZE + x;
        if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * u + tol) pset(x, y, c);
      }
    });
  }
  function mark(p, rows, pal, tol = 4) {
    const s = project(p);
    after.push(() => {
      const w = rows[0].length, x0 = Math.floor(s[0]) - (w >> 1), y0 = Math.floor(s[1]) - (rows.length >> 1);
      for (let j = 0; j < rows.length; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k], i = (y0 + j) * SIZE + x0 + k;
        if (ch !== "." && (!col[i] || dep[i] <= s[2] + tol)) pset(x0 + k, y0 + j, pal[ch]);
      }
    });
  }
  // 画面座標のきらめき（rは腕の長さ）
  function spark(x, y, r, c) {
    x = Math.round(x); y = Math.round(y);
    after.push(() => {
      if (r < 1) return;
      for (let k = 1; k <= r; k++) {
        const t = k === r ? c : WHITE;
        pset(x - k, y, t); pset(x + k, y, t); pset(x, y - k, t); pset(x, y + k, t);
      }
      pset(x, y, WHITE);
    });
  }
  function twinkle(t, at, x, y, c, period = 48) {
    const k = (t - at + period) % period;
    if (k < 8) spark(x, y, [1, 2, 2, 3, 3, 2, 1, 1][k], c);
  }
  // 画面座標の丸い粒（湯気・しぶき・泡）
  function drop(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y);
    after.push(() => {
      const R = Math.ceil(r) + 1;
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
        const d = Math.hypot(i, j);
        if (d <= r + 0.2) pset(x + i, y + j, c);
        else if (edge && d <= r + 1.2 && x + i > 0 && x + i < SIZE - 1 && y + j > 0 && y + j < SIZE - 1 && !buf[(y + j) * SIZE + x + i]) pset(x + i, y + j, edge);
      }
    });
  }

  function render(t) {
    prims = []; wires = []; after = []; pose = null; uid = 0; group = 0; strong = false;
    scene(t);
    col.fill(0); dep.fill(-1e9); ids.fill(0); lined.fill(0); buf.fill(0);
    solids();
    strands();
    outline();
    for (const f of after) f();
    screen.set(buf);
    ctx.putImageData(image, 0, 0);
  }


  // 生成り綿の網袋。赤りんごと橙のオレンジが透け、持ち手を支点にゆらゆら揺れて網目が伸び縮みする
  const apple = tones("#e2323c"), orange = tones("#ff9a1f", 0.42), leaf = tones("#55b23c"), stem = tones("#7a4a28");
  const cotton = tones("#f1e2bc", 0.42), cord = tones("#e2c98e", 0.45), knot = tones("#c9a86a");
  const netC = hex("#f6dfa8"), netD = hex("#a87c46"), netB = hex("#c39a5e");
  OX = 40; OY = 54; K = 0.95;
  function scene(t) {
    const u = t / 48 * Math.PI * 2;
    const swing = Math.sin(u) * 0.11, st = Math.sin(u * 2);
    rot(axis(1, 1, 0, swing), [0, 0, 51]);
    const R = 19 * (1 - st * 0.035), H = 38 * (1 + st * 0.035), z0 = 38 - H;
    // 果物（底から積む）
    const fruit = (x, y, z, r, c, kind) => {
      front(() => ell(x, y, z, r, r, kind ? r : r * 0.94, c));
      if (kind) {
        for (let k = 0; k < 6; k++) mark([x + r * 0.35 + Math.cos(k * 2.4) * 2.6, y + r * 0.6 + Math.sin(k * 2.4) * 1.6, z + r * 0.45 + Math.sin(k) * 2], ["d"], { d: c[1] }, 6);
        mark([x, y, z + r], ["g.g", ".g."], { g: leaf[1] }, 6);
      } else {
        wire([[x, y, z + r * 0.8], [x + 1, y, z + r + 4]], stem[2], 2, stem[0]);
        ell(x + 3.4, y, z + r + 2.6, 3, 1.6, 1.2, leaf);
      }
      mark([x - r * 0.25, y + r * 0.62, z + r * 0.52], ["ww", "w."], { w: WHITE }, 7);
    };
    fruit(-8, 2, z0 + 9, 9, orange, true);
    fruit(8, -4, z0 + 9.5, 9, orange, true);
    fruit(6, 8, z0 + 10, 9.4, apple, false);
    fruit(-5, -6, z0 + 21, 8.6, apple, false);
    fruit(4, 2, z0 + 23, 8.4, orange, true);
    // 袋の形：高さ比pに対する半径
    const shape = p => R * (p < 0.3 ? 0.62 + Math.sin(p / 0.3 * Math.PI / 2) * 0.4 : 1.02 - Math.pow((p - 0.3) / 0.7, 2) * 0.62);
    const at = (p, a) => [Math.cos(a) * shape(p), Math.sin(a) * shape(p), z0 + p * H];
    // 斜め格子の網（手前側の半分だけ）
    for (const dir of [-1, 1]) for (let n = 0; n < 14; n++) {
      let prev = null;
      for (let i = 0; i <= 14; i++) {
        const p = i / 14 * 0.92, a = n / 14 * Math.PI * 2 + dir * p * 2.3;
        const q = at(p, a), face = Math.cos(a) + Math.sin(a);
        if (prev && face > -0.5) line(prev, q, dir > 0 ? netC : netB, 14);
        prev = q;
      }
    }
    // 底と口の編み縁
    const ring = (p, c, c2) => {
      for (let i = 0; i < 24; i++) {
        const a = -Math.PI / 4 - Math.PI * 0.55 + i / 24 * Math.PI * 1.1, b = a + Math.PI * 1.1 / 24;
        line(at(p, a), at(p, b), c, 14);
        if (c2) { const s = at(p, a), e = at(p, b); line([s[0], s[1], s[2] - 1.2], [e[0], e[1], e[2] - 1.2], c2, 14); }
      }
    };
    ring(0, netD);
    front(() => cyl(0, 0, z0 - 1.5, z0 + 0.5, shape(0) * 0.8, shape(0) * 0.8, cotton));
    for (const side of [Math.PI * 0.75, -Math.PI * 0.25]) front(() => wire(Array.from({ length: 11 }, (_, i) => at(i / 10 * 0.92, side)), cord[2], 1, cord[0]));
    const top = z0 + H * 0.92, tr = shape(0.92);
    front(() => wire(Array.from({ length: 25 }, (_, i) => { const a = i / 24 * Math.PI * 2; return [Math.cos(a) * tr, Math.sin(a) * tr, top + (i % 2) * 1.2]; }), cord[2], 2, cord[0]));
    // 持ち手の輪（二本）
    for (const s of [-1, 1]) {
      const pts = Array.from({ length: 13 }, (_, i) => {
        const g = i / 12 * Math.PI;
        return [Math.cos(g) * tr * 0.9, s * (tr * 0.55 * (1 - Math.sin(g) * 0.75)), top + Math.sin(g) * (51 - top)];
      });
      front(() => wire(pts, cord[s > 0 ? 3 : 1], 2, cord[0]));
    }
    front(() => ell(0, 0, 51, 3.4, 3.4, 2.2, knot));
    unrot();
    twinkle(t, 8, 20, 42, hex("#ffdf6a"));
    twinkle(t, 32, 62, 58, hex("#ffdf6a"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return mesh_produce_bag_iso;
},
function(){
const foot_arch_tendon_iso = (() => {
  // バネのようにしなる足の土踏まず　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ投影：sx = OX + (x - y), sy = OY + (x + y) / 2 - z
  // 画面の各点から視線(1,1,1)方向の交点を求め、面の向きで上面・左面・右面の明暗を決める
  const SIZE = 80, LEN = SIZE * SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(SIZE, SIZE);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(LEN), ink = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), ids = new Int16Array(LEN), lined = new Uint8Array(LEN);
  let OX = 40, OY = 50, K = 1; // K：画面への拡大率

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  // 基準色から暗→明の5階調を作る
  function tones(h, k = 0.5) {
    const n = parseInt(h.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255];
    const mix = (t, a) => pack(...c.map((v, i) => Math.round(v + (t[i] - v) * a)));
    const dark = [46, 20, 62], lite = [255, 250, 228];
    return [mix(dark, k), mix(dark, k * 0.5), mix(dark, 0), mix(lite, 0.26), mix(lite, 0.62)];
  }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  let prims = [], wires = [], after = [], pose = null, uid = 0, group = 0, strong = false;
  function axis(x, y, z, a) {
    const l = Math.hypot(x, y, z), u = x / l, v = y / l, w = z / l, c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + u * u * k, u * v * k - w * s, u * w * k + v * s,
      v * u * k + w * s, c + v * v * k, v * w * k - u * s,
      w * u * k - v * s, w * v * k + u * s, c + w * w * k];
  }
  function mul(a, b) { return a.map((_, i) => a[i - i % 3] * b[i % 3] + a[i - i % 3 + 1] * b[i % 3 + 3] + a[i - i % 3 + 2] * b[i % 3 + 6]); }
  // pivotを中心に回してからmoveだけ移動する
  function rot(m, p, v = [0, 0, 0]) {
    pose = { m, t: [0, 1, 2].map(i => p[i] + v[i] - (m[i * 3] * p[0] + m[i * 3 + 1] * p[1] + m[i * 3 + 2] * p[2])) };
  }
  function unrot() { pose = null; }
  function world(p) {
    if (!pose) return p;
    const m = pose.m, t = pose.t;
    return [0, 1, 2].map(i => m[i * 3] * p[0] + m[i * 3 + 1] * p[1] + m[i * 3 + 2] * p[2] + t[i]);
  }
  function project(p) {
    const w = world(p);
    return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function join(fn, line) {
    const g = group, s = strong;
    group = g || ++uid; strong = s || !!line; fn(); group = g; strong = s;
  }
  function front(fn) { const s = strong; strong = true; fn(); strong = s; }
  function add(o, c, r) {
    o.pose = pose; o.w = world(c); o.r = r; o.id = group || ++uid; o.line = strong;
    prims.push(o);
  }
  // 凸立体：a*x + b*y + c*z <= d の面の集まり
  function box(x, y, z, a, b, c, mat, bev = 0) {
    const p = [1, 0, 0, x + a, -1, 0, 0, a - x, 0, 1, 0, y + b, 0, -1, 0, b - y, 0, 0, 1, z + c, 0, 0, -1, c - z];
    if (bev) {
      const k = Math.SQRT1_2;
      for (const s of [-1, 1]) for (const q of [-1, 1]) {
        p.push(s * k, q * k, 0, (s * x + q * y + a + b - bev) * k);
        p.push(s * k, 0, q * k, (s * x + q * z + a + c - bev) * k);
        p.push(0, s * k, q * k, (s * y + q * z + b + c - bev) * k);
      }
    }
    add({ k: 0, p, mat, half: [x, y, z, a, b, c] }, [x, y, z], Math.hypot(a, b, c));
  }
  // 角柱：dirは押し出す軸(0=x,1=y,2=z)、ptsは残り2軸の凸多角形
  function prism(dir, u0, u1, pts, mat) {
    const i = dir === 0 ? 1 : 0, j = dir === 2 ? 1 : 2, p = [];
    let mx = 0, my = 0, r = 0;
    for (const q of pts) { mx += q[0] / pts.length; my += q[1] / pts.length; }
    for (let n = 0; n < pts.length; n++) {
      const a = pts[n], b = pts[(n + 1) % pts.length];
      let nx = b[1] - a[1], ny = a[0] - b[0];
      const l = Math.hypot(nx, ny);
      if (!l) continue;
      nx /= l; ny /= l;
      if (nx * (mx - a[0]) + ny * (my - a[1]) > 0) { nx = -nx; ny = -ny; }
      const f = [0, 0, 0, nx * a[0] + ny * a[1]];
      f[i] = nx; f[j] = ny; p.push(...f);
      r = Math.max(r, Math.hypot(a[0] - mx, a[1] - my));
    }
    const hi = [0, 0, 0, u1], lo = [0, 0, 0, -u0], c = [0, 0, 0];
    hi[dir] = 1; lo[dir] = -1; p.push(...hi, ...lo);
    c[dir] = (u0 + u1) / 2; c[i] = mx; c[j] = my;
    add({ k: 0, p, mat }, c, Math.hypot(r, (u1 - u0) / 2));
  }
  function cyl(x, y, z0, z1, r0, r1, mat) {
    add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat }, [x, y, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2));
  }
  function ell(x, y, z, a, b, c, mat) { add({ k: 2, q: [x, y, z, a, b, c], mat }, [x, y, z], Math.max(a, b, c)); }
  function ball(p, r, mat) { ell(p[0], p[1], p[2], r, r, r, mat); }
  function chain(pts, r0, r1, mat) {
    join(() => {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[i + 1];
        const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / Math.max(0.7, Math.min(r0, r1) * 0.7)));
        for (let s = 0; s <= steps; s++) {
          const u = (i + s / steps) / n, v = s / steps;
          ball([a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v, a[2] + (b[2] - a[2]) * v], r0 + (r1 - r0) * u, mat);
        }
      }
    });
  }
  // 細い線材（陰影つき・奥行き判定あり・輪郭対象）
  function wire(pts, c, wide = 1, dark = OUT) {
    wires.push({ s: pts.map(project), c, wide, dark, id: group || ++uid, line: strong });
  }

  let hs = 0, hx = 0, hy = 0, hz = 0, nx = 0, ny = 0, nz = 0;
  function cast(o, X, Y) {
    let ax = X, ay = Y, az = 0, dx = 1, dy = 1, dz = 1;
    if (o.pose) {
      const m = o.pose.m, t = o.pose.t, ux = X - t[0], uy = Y - t[1], uz = -t[2];
      ax = m[0] * ux + m[3] * uy + m[6] * uz; ay = m[1] * ux + m[4] * uy + m[7] * uz; az = m[2] * ux + m[5] * uy + m[8] * uz;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
    let s;
    if (o.k === 0) {
      const p = o.p;
      let lo = -1e9, hi = 1e9, f = -1;
      for (let i = 0; i < p.length; i += 4) {
        const den = p[i] * dx + p[i + 1] * dy + p[i + 2] * dz, num = p[i + 3] - p[i] * ax - p[i + 1] * ay - p[i + 2] * az;
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; f = i; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (f < 0) return false;
      s = hi; nx = p[f]; ny = p[f + 1]; nz = p[f + 2];
    } else if (o.k === 1) {
      const q = o.q, ux = ax - q[0], uy = ay - q[1], g = q[5], w = q[4] + g * (az - q[2]);
      const A = dx * dx + dy * dy - g * g * dz * dz, B = ux * dx + uy * dy - g * dz * w, D = B * B - A * (ux * ux + uy * uy - w * w);
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const e = Math.sqrt(D) / Math.abs(A), m = -B / A;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - az) / dz; zb = (q[3] - az) / dz; if (za > zb) { const k = za; za = zb; zb = k; } }
      else if (az < q[2] || az > q[3]) return false;
      const lo = Math.max(m - e, za);
      s = Math.min(m + e, zb);
      if (s < lo) return false;
      if (s === zb && zb < m + e) { nx = 0; ny = 0; nz = dz > 0 ? 1 : -1; }
      else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + g * (az + s * dz - q[2]), l = Math.hypot(x, y, g * r) || 1;
        nx = x / l; ny = y / l; nz = -g * r / l;
      }
    } else {
      const q = o.q, x = (ax - q[0]) / q[3], y = (ay - q[1]) / q[4], z = (az - q[2]) / q[5];
      const ex = dx / q[3], ey = dy / q[4], ez = dz / q[5];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const u = (x + s * ex) / q[3], v = (y + s * ey) / q[4], w = (z + s * ez) / q[5], l = Math.hypot(u, v, w) || 1;
      nx = u / l; ny = v / l; nz = w / l;
    }
    hs = s; hx = ax + s * dx; hy = ay + s * dy; hz = az + s * dz;
    return true;
  }

  function solids() {
    for (const o of prims) {
      const bx = OX + K * (o.w[0] - o.w[1]), by = OY + K * ((o.w[0] + o.w[1]) * 0.5 - o.w[2]), rr = o.r * K;
      let x0 = bx - rr * 1.42, x1 = bx + rr * 1.42, y0 = by - rr * 1.23, y1 = by + rr * 1.23, far = o.w[0] + o.w[1] + o.w[2] + o.r * 1.75;
      const m = o.pose && o.pose.m;
      if (o.half) {
        const [cx, cy, cz, a, b, c] = o.half;
        x0 = y0 = 1e9; x1 = y1 = far = -1e9;
        for (let n = 0; n < 8; n++) {
          let q = [cx + (n & 1 ? a : -a), cy + (n & 2 ? b : -b), cz + (n & 4 ? c : -c)];
          if (m) { const t = o.pose.t; q = [0, 1, 2].map(i => m[i * 3] * q[0] + m[i * 3 + 1] * q[1] + m[i * 3 + 2] * q[2] + t[i]); }
          const px = OX + K * (q[0] - q[1]), py = OY + K * ((q[0] + q[1]) * 0.5 - q[2]);
          x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py);
          far = Math.max(far, q[0] + q[1] + q[2]);
        }
      }
      x0 = Math.max(2, Math.floor(x0 - 1)); x1 = Math.min(SIZE - 3, Math.ceil(x1 + 1));
      y0 = Math.max(2, Math.floor(y0 - 1)); y1 = Math.min(SIZE - 3, Math.ceil(y1 + 1));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const i = y * SIZE + x, sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        if (dep[i] >= far) continue;
        const X = sy + sx * 0.5, Y = sy - sx * 0.5;
        if (!cast(o, X, Y)) continue;
        const d = X + Y + 3 * hs;
        if (d <= dep[i]) continue;
        let u = nx, v = ny, w = nz;
        if (m) { u = m[0] * nx + m[1] * ny + m[2] * nz; v = m[3] * nx + m[4] * ny + m[5] * nz; w = m[6] * nx + m[7] * ny + m[8] * nz; }
        const t = typeof o.mat === "function" ? o.mat(hx, hy, hz, nx, ny, nz) : o.mat;
        if (!t) continue;
        const l = -0.22 * u + 0.48 * v + 0.85 * w;
        col[i] = typeof t === "number" ? t : t[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.4 ? 1 : 0];
        ink[i] = typeof t === "number" ? OUT : t[0];
        dep[i] = d; ids[i] = o.id; lined[i] = o.line ? 1 : 0;
      }
    }
  }
  function strands() {
    for (const w of wires) {
      for (let k = 1; k < w.s.length; k++) {
        const a = w.s[k - 1], b = w.s[k], n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1));
        for (let j = 0; j <= n; j++) {
          const u = j / n, x = Math.floor(a[0] + (b[0] - a[0]) * u), y = Math.floor(a[1] + (b[1] - a[1]) * u), d = a[2] + (b[2] - a[2]) * u;
          for (let e = 0; e < w.wide; e++) {
            const px = x + (e === 2 ? 1 : 0), py = y + (e === 1 ? 1 : 0), i = py * SIZE + px;
            if (px < 2 || py < 2 || px > SIZE - 3 || py > SIZE - 3 || d <= dep[i]) continue;
            col[i] = w.c; ink[i] = w.dark; dep[i] = d; ids[i] = w.id; lined[i] = w.line ? 1 : 0;
          }
        }
      }
    }
  }
  function outline() {
    const near = [-1, 1, -SIZE, SIZE];
    for (let y = 1; y < SIZE - 1; y++) for (let x = 1; x < SIZE - 1; x++) {
      const i = y * SIZE + x;
      if (col[i]) {
        let c = col[i];
        for (const n of near) {
          const j = i + n;
          if (col[j] && ids[j] !== ids[i] && dep[j] > dep[i] + (lined[j] ? 0.6 : 7)) { c = ink[j]; break; }
        }
        buf[i] = c;
      } else if (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE]) buf[i] = OUT;
    }
  }

  // ここから下は輪郭を付けた後に重ねる小物
  function pset(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }
  function line(p, q, c, tol = 2) {
    const a = project(p), b = project(q);
    after.push(() => {
      const n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1));
      for (let j = 0; j <= n; j++) {
        const u = j / n, x = Math.floor(a[0] + (b[0] - a[0]) * u), y = Math.floor(a[1] + (b[1] - a[1]) * u), i = y * SIZE + x;
        if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * u + tol) pset(x, y, c);
      }
    });
  }
  function mark(p, rows, pal, tol = 4) {
    const s = project(p);
    after.push(() => {
      const w = rows[0].length, x0 = Math.floor(s[0]) - (w >> 1), y0 = Math.floor(s[1]) - (rows.length >> 1);
      for (let j = 0; j < rows.length; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k], i = (y0 + j) * SIZE + x0 + k;
        if (ch !== "." && (!col[i] || dep[i] <= s[2] + tol)) pset(x0 + k, y0 + j, pal[ch]);
      }
    });
  }
  // 画面座標のきらめき（rは腕の長さ）
  function spark(x, y, r, c) {
    x = Math.round(x); y = Math.round(y);
    after.push(() => {
      if (r < 1) return;
      for (let k = 1; k <= r; k++) {
        const t = k === r ? c : WHITE;
        pset(x - k, y, t); pset(x + k, y, t); pset(x, y - k, t); pset(x, y + k, t);
      }
      pset(x, y, WHITE);
    });
  }
  function twinkle(t, at, x, y, c, period = 48) {
    const k = (t - at + period) % period;
    if (k < 8) spark(x, y, [1, 2, 2, 3, 3, 2, 1, 1][k], c);
  }
  // 画面座標の丸い粒（湯気・しぶき・泡）
  function drop(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y);
    after.push(() => {
      const R = Math.ceil(r) + 1;
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
        const d = Math.hypot(i, j);
        if (d <= r + 0.2) pset(x + i, y + j, c);
        else if (edge && d <= r + 1.2 && x + i > 0 && x + i < SIZE - 1 && y + j > 0 && y + j < SIZE - 1 && !buf[(y + j) * SIZE + x + i]) pset(x + i, y + j, edge);
      }
    });
  }

  function render(t) {
    prims = []; wires = []; after = []; pose = null; uid = 0; group = 0; strong = false;
    scene(t);
    col.fill(0); dep.fill(-1e9); ids.fill(0); lined.fill(0); buf.fill(0);
    solids();
    strands();
    outline();
    for (const f of after) f();
    screen.set(buf);
    ctx.putImageData(image, 0, 0);
  }


  // 足の内側を見た骨格図。かかと→土踏まずの骨のアーチ→指。下を赤い腱が張り、荷重でたわんで弾む
  const bone = tones("#f4e8c8", 0.4), joint = tones("#e2cfa0", 0.4), tendon = tones("#e8323c", 0.45), pad = tones("#7a86b8", 0.45);
  const skin = tones("#f6bd9a", 0.3), arrowC = tones("#ffb12a", 0.4), gloss = hex("#ff9aa0"), spark1 = hex("#ffd23f"), ghost = hex("#c9789a");
  OX = 40; OY = 52; K = 0.79;
  function scene(t) {
    const u = t / 48 * Math.PI * 2;
    // 0→沈む、その後ばねのように跳ね戻る
    let s = 0;
    if (t >= 6 && t < 18) { const p = (t - 6) / 12; s = p * p * (3 - 2 * p); }
    else if (t >= 18 && t < 24) s = 1;
    else if (t >= 24) s = Math.exp(-(t - 24) / 6) * Math.cos((t - 24) * 0.8) * (t > 42 ? (48 - t) / 6 : 1);
    const d = s * 7;
    rot(axis(0, 0, 1, -0.74), [0, 0, 0]);
    // 床板
    box(0, 0, -3, 31, 11, 2, pad, 1.5);
    // かかと
    front(() => join(() => {
      ell(-21, 0, 8 - d * 0.15, 8.4, 7.4, 7, bone);
      ell(-25, 0, 6, 5, 6, 5, bone);
    }));
    // 足首の骨とすね
    front(() => ell(-12, 0, 18 - d * 0.75, 7.4, 6.4, 5.6, joint));
    front(() => cyl(-13, 0, 22 - d * 0.8, 36 - d * 0.8, 4.2, 5.4, bone));
    // アーチの骨（内側の列を手前に、外側の列を奥に）
    for (const [y, k] of [[-6, 0.6], [0, 0.85], [6, 1]]) {
      const hy = (11 + 8 * k) - d * k;
      front(() => ball([-4, y * 0.8, hy - 2], 4.6, joint));
      front(() => ball([3, y, hy - 4], 3.8, bone));
      front(() => chain([[7, y, hy - 6], [13, y * 1.15, hy - 10.5], [17, y * 1.2, 5]], 2.7, 2.2, bone));
      front(() => ball([18.5, y * 1.25, 3.6], 3.1, joint));
      front(() => chain([[21.5, y * 1.3, 3], [25.5, y * 1.35, 2.2]], 1.9, 1.7, bone));
      front(() => ball([28, y * 1.4, 2], 2, bone));
    }
    // 赤い腱
    const sag = 7 - d * 0.85;
    const curve = (y) => Array.from({ length: 13 }, (_, i) => {
      const p = i / 12;
      return [-23 + p * 42, y, 2 + (1 - p) * 0.6 + Math.sin(p * Math.PI) * sag];
    });
    front(() => {
      wire(curve(8.5), tendon[2], 3, tendon[0]);
      wire(curve(3), tendon[1], 2, tendon[0]);
    });
    const c = curve(9.2);
    for (let i = 2; i < 10; i++) line(c[i], c[i + 1], (i + Math.floor(t / 2)) % 5 === 0 ? WHITE : gloss, 6);
    front(() => { ball([-23, 8.5, 3], 2.6, tendon); ball([19, 8.5, 3], 2.4, tendon); });
    // 元のアーチ位置の点線
    for (let i = 0; i < 16; i += 2) {
      const f = j => [-10 + j * 1.9, 7, 24 - Math.pow((j - 2) / 14, 2) * 19];
      if (s > 0.25) line(f(i), f(i + 1), ghost, 3);
    }
    // 上からの荷重の矢印
    const az = 43 - d * 1.2 - (t < 6 ? Math.sin(t / 6 * Math.PI) * 2 : 0);
    front(() => {
      box(-13, 0, az + 8, 2.2, 2.2, 5, arrowC);
      prism(1, -2.2, 2.2, [[-19, az + 3.4], [-7, az + 3.4], [-13, az - 4]], arrowC);
    });
    const hit = project([-4, 8, 1]);
    unrot();
    if (t >= 24 && t < 31) {
      const r = t - 24;
      spark(hit[0] - 16 - r, hit[1] - 16 - r, 2, spark1);
      spark(hit[0] + 20 + r, hit[1] - 16 - r * 0.5, 2, spark1);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return foot_arch_tendon_iso;
},
function(){
const rehab_pedal_exerciser_iso = (() => {
  // 椅子に座って漕ぐリハビリ用ペダル機　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ投影：sx = OX + (x - y), sy = OY + (x + y) / 2 - z
  // 画面の各点から視線(1,1,1)方向の交点を求め、面の向きで上面・左面・右面の明暗を決める
  const SIZE = 80, LEN = SIZE * SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(SIZE, SIZE);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(LEN), ink = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), ids = new Int16Array(LEN), lined = new Uint8Array(LEN);
  let OX = 40, OY = 50, K = 1; // K：画面への拡大率

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  // 基準色から暗→明の5階調を作る
  function tones(h, k = 0.5) {
    const n = parseInt(h.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255];
    const mix = (t, a) => pack(...c.map((v, i) => Math.round(v + (t[i] - v) * a)));
    const dark = [46, 20, 62], lite = [255, 250, 228];
    return [mix(dark, k), mix(dark, k * 0.5), mix(dark, 0), mix(lite, 0.26), mix(lite, 0.62)];
  }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  let prims = [], wires = [], after = [], pose = null, uid = 0, group = 0, strong = false;
  function axis(x, y, z, a) {
    const l = Math.hypot(x, y, z), u = x / l, v = y / l, w = z / l, c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + u * u * k, u * v * k - w * s, u * w * k + v * s,
      v * u * k + w * s, c + v * v * k, v * w * k - u * s,
      w * u * k - v * s, w * v * k + u * s, c + w * w * k];
  }
  function mul(a, b) { return a.map((_, i) => a[i - i % 3] * b[i % 3] + a[i - i % 3 + 1] * b[i % 3 + 3] + a[i - i % 3 + 2] * b[i % 3 + 6]); }
  // pivotを中心に回してからmoveだけ移動する
  function rot(m, p, v = [0, 0, 0]) {
    pose = { m, t: [0, 1, 2].map(i => p[i] + v[i] - (m[i * 3] * p[0] + m[i * 3 + 1] * p[1] + m[i * 3 + 2] * p[2])) };
  }
  function unrot() { pose = null; }
  function world(p) {
    if (!pose) return p;
    const m = pose.m, t = pose.t;
    return [0, 1, 2].map(i => m[i * 3] * p[0] + m[i * 3 + 1] * p[1] + m[i * 3 + 2] * p[2] + t[i]);
  }
  function project(p) {
    const w = world(p);
    return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function join(fn, line) {
    const g = group, s = strong;
    group = g || ++uid; strong = s || !!line; fn(); group = g; strong = s;
  }
  function front(fn) { const s = strong; strong = true; fn(); strong = s; }
  function add(o, c, r) {
    o.pose = pose; o.w = world(c); o.r = r; o.id = group || ++uid; o.line = strong;
    prims.push(o);
  }
  // 凸立体：a*x + b*y + c*z <= d の面の集まり
  function box(x, y, z, a, b, c, mat, bev = 0) {
    const p = [1, 0, 0, x + a, -1, 0, 0, a - x, 0, 1, 0, y + b, 0, -1, 0, b - y, 0, 0, 1, z + c, 0, 0, -1, c - z];
    if (bev) {
      const k = Math.SQRT1_2;
      for (const s of [-1, 1]) for (const q of [-1, 1]) {
        p.push(s * k, q * k, 0, (s * x + q * y + a + b - bev) * k);
        p.push(s * k, 0, q * k, (s * x + q * z + a + c - bev) * k);
        p.push(0, s * k, q * k, (s * y + q * z + b + c - bev) * k);
      }
    }
    add({ k: 0, p, mat, half: [x, y, z, a, b, c] }, [x, y, z], Math.hypot(a, b, c));
  }
  // 角柱：dirは押し出す軸(0=x,1=y,2=z)、ptsは残り2軸の凸多角形
  function prism(dir, u0, u1, pts, mat) {
    const i = dir === 0 ? 1 : 0, j = dir === 2 ? 1 : 2, p = [];
    let mx = 0, my = 0, r = 0;
    for (const q of pts) { mx += q[0] / pts.length; my += q[1] / pts.length; }
    for (let n = 0; n < pts.length; n++) {
      const a = pts[n], b = pts[(n + 1) % pts.length];
      let nx = b[1] - a[1], ny = a[0] - b[0];
      const l = Math.hypot(nx, ny);
      if (!l) continue;
      nx /= l; ny /= l;
      if (nx * (mx - a[0]) + ny * (my - a[1]) > 0) { nx = -nx; ny = -ny; }
      const f = [0, 0, 0, nx * a[0] + ny * a[1]];
      f[i] = nx; f[j] = ny; p.push(...f);
      r = Math.max(r, Math.hypot(a[0] - mx, a[1] - my));
    }
    const hi = [0, 0, 0, u1], lo = [0, 0, 0, -u0], c = [0, 0, 0];
    hi[dir] = 1; lo[dir] = -1; p.push(...hi, ...lo);
    c[dir] = (u0 + u1) / 2; c[i] = mx; c[j] = my;
    add({ k: 0, p, mat }, c, Math.hypot(r, (u1 - u0) / 2));
  }
  function cyl(x, y, z0, z1, r0, r1, mat) {
    add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat }, [x, y, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2));
  }
  function ell(x, y, z, a, b, c, mat) { add({ k: 2, q: [x, y, z, a, b, c], mat }, [x, y, z], Math.max(a, b, c)); }
  function ball(p, r, mat) { ell(p[0], p[1], p[2], r, r, r, mat); }
  function chain(pts, r0, r1, mat) {
    join(() => {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[i + 1];
        const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / Math.max(0.7, Math.min(r0, r1) * 0.7)));
        for (let s = 0; s <= steps; s++) {
          const u = (i + s / steps) / n, v = s / steps;
          ball([a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v, a[2] + (b[2] - a[2]) * v], r0 + (r1 - r0) * u, mat);
        }
      }
    });
  }
  // 細い線材（陰影つき・奥行き判定あり・輪郭対象）
  function wire(pts, c, wide = 1, dark = OUT) {
    wires.push({ s: pts.map(project), c, wide, dark, id: group || ++uid, line: strong });
  }

  let hs = 0, hx = 0, hy = 0, hz = 0, nx = 0, ny = 0, nz = 0;
  function cast(o, X, Y) {
    let ax = X, ay = Y, az = 0, dx = 1, dy = 1, dz = 1;
    if (o.pose) {
      const m = o.pose.m, t = o.pose.t, ux = X - t[0], uy = Y - t[1], uz = -t[2];
      ax = m[0] * ux + m[3] * uy + m[6] * uz; ay = m[1] * ux + m[4] * uy + m[7] * uz; az = m[2] * ux + m[5] * uy + m[8] * uz;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
    let s;
    if (o.k === 0) {
      const p = o.p;
      let lo = -1e9, hi = 1e9, f = -1;
      for (let i = 0; i < p.length; i += 4) {
        const den = p[i] * dx + p[i + 1] * dy + p[i + 2] * dz, num = p[i + 3] - p[i] * ax - p[i + 1] * ay - p[i + 2] * az;
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; f = i; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (f < 0) return false;
      s = hi; nx = p[f]; ny = p[f + 1]; nz = p[f + 2];
    } else if (o.k === 1) {
      const q = o.q, ux = ax - q[0], uy = ay - q[1], g = q[5], w = q[4] + g * (az - q[2]);
      const A = dx * dx + dy * dy - g * g * dz * dz, B = ux * dx + uy * dy - g * dz * w, D = B * B - A * (ux * ux + uy * uy - w * w);
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const e = Math.sqrt(D) / Math.abs(A), m = -B / A;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - az) / dz; zb = (q[3] - az) / dz; if (za > zb) { const k = za; za = zb; zb = k; } }
      else if (az < q[2] || az > q[3]) return false;
      const lo = Math.max(m - e, za);
      s = Math.min(m + e, zb);
      if (s < lo) return false;
      if (s === zb && zb < m + e) { nx = 0; ny = 0; nz = dz > 0 ? 1 : -1; }
      else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + g * (az + s * dz - q[2]), l = Math.hypot(x, y, g * r) || 1;
        nx = x / l; ny = y / l; nz = -g * r / l;
      }
    } else {
      const q = o.q, x = (ax - q[0]) / q[3], y = (ay - q[1]) / q[4], z = (az - q[2]) / q[5];
      const ex = dx / q[3], ey = dy / q[4], ez = dz / q[5];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const u = (x + s * ex) / q[3], v = (y + s * ey) / q[4], w = (z + s * ez) / q[5], l = Math.hypot(u, v, w) || 1;
      nx = u / l; ny = v / l; nz = w / l;
    }
    hs = s; hx = ax + s * dx; hy = ay + s * dy; hz = az + s * dz;
    return true;
  }

  function solids() {
    for (const o of prims) {
      const bx = OX + K * (o.w[0] - o.w[1]), by = OY + K * ((o.w[0] + o.w[1]) * 0.5 - o.w[2]), rr = o.r * K;
      let x0 = bx - rr * 1.42, x1 = bx + rr * 1.42, y0 = by - rr * 1.23, y1 = by + rr * 1.23, far = o.w[0] + o.w[1] + o.w[2] + o.r * 1.75;
      const m = o.pose && o.pose.m;
      if (o.half) {
        const [cx, cy, cz, a, b, c] = o.half;
        x0 = y0 = 1e9; x1 = y1 = far = -1e9;
        for (let n = 0; n < 8; n++) {
          let q = [cx + (n & 1 ? a : -a), cy + (n & 2 ? b : -b), cz + (n & 4 ? c : -c)];
          if (m) { const t = o.pose.t; q = [0, 1, 2].map(i => m[i * 3] * q[0] + m[i * 3 + 1] * q[1] + m[i * 3 + 2] * q[2] + t[i]); }
          const px = OX + K * (q[0] - q[1]), py = OY + K * ((q[0] + q[1]) * 0.5 - q[2]);
          x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py);
          far = Math.max(far, q[0] + q[1] + q[2]);
        }
      }
      x0 = Math.max(2, Math.floor(x0 - 1)); x1 = Math.min(SIZE - 3, Math.ceil(x1 + 1));
      y0 = Math.max(2, Math.floor(y0 - 1)); y1 = Math.min(SIZE - 3, Math.ceil(y1 + 1));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const i = y * SIZE + x, sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        if (dep[i] >= far) continue;
        const X = sy + sx * 0.5, Y = sy - sx * 0.5;
        if (!cast(o, X, Y)) continue;
        const d = X + Y + 3 * hs;
        if (d <= dep[i]) continue;
        let u = nx, v = ny, w = nz;
        if (m) { u = m[0] * nx + m[1] * ny + m[2] * nz; v = m[3] * nx + m[4] * ny + m[5] * nz; w = m[6] * nx + m[7] * ny + m[8] * nz; }
        const t = typeof o.mat === "function" ? o.mat(hx, hy, hz, nx, ny, nz) : o.mat;
        if (!t) continue;
        const l = -0.22 * u + 0.48 * v + 0.85 * w;
        col[i] = typeof t === "number" ? t : t[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.4 ? 1 : 0];
        ink[i] = typeof t === "number" ? OUT : t[0];
        dep[i] = d; ids[i] = o.id; lined[i] = o.line ? 1 : 0;
      }
    }
  }
  function strands() {
    for (const w of wires) {
      for (let k = 1; k < w.s.length; k++) {
        const a = w.s[k - 1], b = w.s[k], n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1));
        for (let j = 0; j <= n; j++) {
          const u = j / n, x = Math.floor(a[0] + (b[0] - a[0]) * u), y = Math.floor(a[1] + (b[1] - a[1]) * u), d = a[2] + (b[2] - a[2]) * u;
          for (let e = 0; e < w.wide; e++) {
            const px = x + (e === 2 ? 1 : 0), py = y + (e === 1 ? 1 : 0), i = py * SIZE + px;
            if (px < 2 || py < 2 || px > SIZE - 3 || py > SIZE - 3 || d <= dep[i]) continue;
            col[i] = w.c; ink[i] = w.dark; dep[i] = d; ids[i] = w.id; lined[i] = w.line ? 1 : 0;
          }
        }
      }
    }
  }
  function outline() {
    const near = [-1, 1, -SIZE, SIZE];
    for (let y = 1; y < SIZE - 1; y++) for (let x = 1; x < SIZE - 1; x++) {
      const i = y * SIZE + x;
      if (col[i]) {
        let c = col[i];
        for (const n of near) {
          const j = i + n;
          if (col[j] && ids[j] !== ids[i] && dep[j] > dep[i] + (lined[j] ? 0.6 : 7)) { c = ink[j]; break; }
        }
        buf[i] = c;
      } else if (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE]) buf[i] = OUT;
    }
  }

  // ここから下は輪郭を付けた後に重ねる小物
  function pset(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }
  function line(p, q, c, tol = 2) {
    const a = project(p), b = project(q);
    after.push(() => {
      const n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1));
      for (let j = 0; j <= n; j++) {
        const u = j / n, x = Math.floor(a[0] + (b[0] - a[0]) * u), y = Math.floor(a[1] + (b[1] - a[1]) * u), i = y * SIZE + x;
        if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * u + tol) pset(x, y, c);
      }
    });
  }
  function mark(p, rows, pal, tol = 4) {
    const s = project(p);
    after.push(() => {
      const w = rows[0].length, x0 = Math.floor(s[0]) - (w >> 1), y0 = Math.floor(s[1]) - (rows.length >> 1);
      for (let j = 0; j < rows.length; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k], i = (y0 + j) * SIZE + x0 + k;
        if (ch !== "." && (!col[i] || dep[i] <= s[2] + tol)) pset(x0 + k, y0 + j, pal[ch]);
      }
    });
  }
  // 画面座標のきらめき（rは腕の長さ）
  function spark(x, y, r, c) {
    x = Math.round(x); y = Math.round(y);
    after.push(() => {
      if (r < 1) return;
      for (let k = 1; k <= r; k++) {
        const t = k === r ? c : WHITE;
        pset(x - k, y, t); pset(x + k, y, t); pset(x, y - k, t); pset(x, y + k, t);
      }
      pset(x, y, WHITE);
    });
  }
  function twinkle(t, at, x, y, c, period = 48) {
    const k = (t - at + period) % period;
    if (k < 8) spark(x, y, [1, 2, 2, 3, 3, 2, 1, 1][k], c);
  }
  // 画面座標の丸い粒（湯気・しぶき・泡）
  function drop(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y);
    after.push(() => {
      const R = Math.ceil(r) + 1;
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
        const d = Math.hypot(i, j);
        if (d <= r + 0.2) pset(x + i, y + j, c);
        else if (edge && d <= r + 1.2 && x + i > 0 && x + i < SIZE - 1 && y + j > 0 && y + j < SIZE - 1 && !buf[(y + j) * SIZE + x + i]) pset(x + i, y + j, edge);
      }
    });
  }

  function render(t) {
    prims = []; wires = []; after = []; pose = null; uid = 0; group = 0; strong = false;
    scene(t);
    col.fill(0); dep.fill(-1e9); ids.fill(0); lined.fill(0); buf.fill(0);
    solids();
    strands();
    outline();
    for (const f of after) f();
    screen.set(buf);
    ctx.putImageData(image, 0, 0);
  }


  // 青い小型本体と安定脚、左右のクランクが半回転ずれて回り、黒い固定帯つきペダルは水平を保つ
  const blue = tones("#2f7fe0"), navy = tones("#1d4a8a"), steel = tones("#c6ccdc", 0.45), black = tones("#32324a", 0.45), tread = tones("#5d6284", 0.45), grey = tones("#8d94ac", 0.45);
  const white = tones("#eef3ff", 0.3), lime = hex("#7dff9a"), lcd = hex("#14305c"), arrow = hex("#ff9a2a");
  OX = 40; OY = 52; K = 0.84;
  function scene(t) {
    const u = t / 48 * Math.PI * 2 * 2;
    rot(axis(0, 0, 1, -0.3), [0, 0, 0]);
    // 前後の脚
    for (const x of [-17, 17]) {
      front(() => box(x, 0, 1.6, 3.2, 19, 1.8, steel, 1));
      for (const y of [-19, 19]) front(() => box(x, y, 1.6, 4, 3, 2.4, black, 1));
    }
    front(() => wire([[-17, 0, 3], [-8, 0, 9]], grey[2], 3, grey[0]));
    front(() => wire([[17, 0, 3], [8, 0, 9]], grey[2], 3, grey[0]));
    // 本体
    const disc = (r) => Array.from({ length: 16 }, (_, i) => [Math.cos(i * Math.PI / 8) * r, 15 + Math.sin(i * Math.PI / 8) * r]);
    const crank = (side) => {
      const a = u + (side > 0 ? 0 : Math.PI), px = Math.cos(a) * 12.5, pz = 15 + Math.sin(a) * 12.5, y = side * 12.5;
      front(() => {
        wire([[0, y - side * 2, 15], [px, y - side * 2, pz]], steel[side > 0 ? 3 : 1], 3, steel[0]);
        prism(1, Math.min(y - side, y + side * 9), Math.max(y - side, y + side * 9), [[px - 6.4, pz - 1.6], [px + 6.4, pz - 1.6], [px + 6.4, pz + 1], [px - 6.4, pz + 1]], (x, y2, z, i, j, k) => k > 0.9 ? tread : black);
        ball([px, y - side * 1.5, pz], 1.8, steel);
      });
      // 足を固定する帯
      const strap = Array.from({ length: 9 }, (_, i) => { const g = i / 8 * Math.PI; return [px, y + side * 4 - Math.cos(g) * 4.4, pz + 1 + Math.sin(g) * 6.4]; });
      front(() => wire(strap, black[2], 3, black[0]));
      for (let k = -1; k <= 1; k++) mark([px + k * 3.4, y + side * 9.4, pz], ["g"], { g: grey[3] }, 4);
    };
    crank(-1);
    front(() => prism(1, -6, 6, disc(11.5), blue));
    front(() => box(0, 0, 6.5, 9, 5.6, 3.5, navy, 1.5));
    front(() => prism(1, 6, 7, disc(8.4), white));
    front(() => prism(1, 7, 8, disc(3), navy));
    line([-5.5, 7.4, 18.5], [-2, 7.4, 21], blue[3], 5);
    // 上面の表示器
    front(() => box(0, 0, 28, 5.4, 4.4, 2, navy, 1));
    for (let y = -2; y <= 2; y++) line([-3, y, 30.4], [3, y, 30.4], lcd, 3);
    for (let k = 0; k < 3; k++) mark([-2 + k * 2, 0, 30.6], [(Math.floor(t / 4) + k) % 3 ? "g" : "gg"], { g: lime }, 4);
    crank(1);
    unrot();
    // 回転方向の矢印
    const c = project([0, 16, 15]);
    for (let k = 0; k < 2; k++) {
      const a0 = -u + k * Math.PI;
      after.push(() => {
        for (let i = 0; i < 9; i++) {
          const a = a0 + i * 0.1, x = Math.round(c[0] + Math.cos(a) * 19), y = Math.round(c[1] + Math.sin(a) * 19);
          if (!buf[y * SIZE + x]) pset(x, y, arrow);
          if (!buf[y * SIZE + x + 1]) pset(x + 1, y, arrow);
        }
        const x = Math.round(c[0] + Math.cos(a0) * 19), y = Math.round(c[1] + Math.sin(a0) * 19);
        for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) if (x + i > 0 && x + i < 79 && y + j > 0 && y + j < 79 && !buf[(y + j) * SIZE + x + i]) pset(x + i, y + j, arrow);
      });
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return rehab_pedal_exerciser_iso;
},
function(){
const fx_electric_arc_coil_iso = (() => {
  // 二極の間を紫電の弧がばちばち走る放電アーク　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ投影：sx = OX + (x - y), sy = OY + (x + y) / 2 - z
  // 画面の各点から視線(1,1,1)方向の交点を求め、面の向きで上面・左面・右面の明暗を決める
  const SIZE = 80, LEN = SIZE * SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(SIZE, SIZE);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(LEN), ink = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), ids = new Int16Array(LEN), lined = new Uint8Array(LEN);
  let OX = 40, OY = 50, K = 1; // K：画面への拡大率

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  // 基準色から暗→明の5階調を作る
  function tones(h, k = 0.5) {
    const n = parseInt(h.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255];
    const mix = (t, a) => pack(...c.map((v, i) => Math.round(v + (t[i] - v) * a)));
    const dark = [46, 20, 62], lite = [255, 250, 228];
    return [mix(dark, k), mix(dark, k * 0.5), mix(dark, 0), mix(lite, 0.26), mix(lite, 0.62)];
  }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  let prims = [], wires = [], after = [], pose = null, uid = 0, group = 0, strong = false;
  function axis(x, y, z, a) {
    const l = Math.hypot(x, y, z), u = x / l, v = y / l, w = z / l, c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + u * u * k, u * v * k - w * s, u * w * k + v * s,
      v * u * k + w * s, c + v * v * k, v * w * k - u * s,
      w * u * k - v * s, w * v * k + u * s, c + w * w * k];
  }
  function mul(a, b) { return a.map((_, i) => a[i - i % 3] * b[i % 3] + a[i - i % 3 + 1] * b[i % 3 + 3] + a[i - i % 3 + 2] * b[i % 3 + 6]); }
  // pivotを中心に回してからmoveだけ移動する
  function rot(m, p, v = [0, 0, 0]) {
    pose = { m, t: [0, 1, 2].map(i => p[i] + v[i] - (m[i * 3] * p[0] + m[i * 3 + 1] * p[1] + m[i * 3 + 2] * p[2])) };
  }
  function unrot() { pose = null; }
  function world(p) {
    if (!pose) return p;
    const m = pose.m, t = pose.t;
    return [0, 1, 2].map(i => m[i * 3] * p[0] + m[i * 3 + 1] * p[1] + m[i * 3 + 2] * p[2] + t[i]);
  }
  function project(p) {
    const w = world(p);
    return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function join(fn, line) {
    const g = group, s = strong;
    group = g || ++uid; strong = s || !!line; fn(); group = g; strong = s;
  }
  function front(fn) { const s = strong; strong = true; fn(); strong = s; }
  function add(o, c, r) {
    o.pose = pose; o.w = world(c); o.r = r; o.id = group || ++uid; o.line = strong;
    prims.push(o);
  }
  // 凸立体：a*x + b*y + c*z <= d の面の集まり
  function box(x, y, z, a, b, c, mat, bev = 0) {
    const p = [1, 0, 0, x + a, -1, 0, 0, a - x, 0, 1, 0, y + b, 0, -1, 0, b - y, 0, 0, 1, z + c, 0, 0, -1, c - z];
    if (bev) {
      const k = Math.SQRT1_2;
      for (const s of [-1, 1]) for (const q of [-1, 1]) {
        p.push(s * k, q * k, 0, (s * x + q * y + a + b - bev) * k);
        p.push(s * k, 0, q * k, (s * x + q * z + a + c - bev) * k);
        p.push(0, s * k, q * k, (s * y + q * z + b + c - bev) * k);
      }
    }
    add({ k: 0, p, mat, half: [x, y, z, a, b, c] }, [x, y, z], Math.hypot(a, b, c));
  }
  // 角柱：dirは押し出す軸(0=x,1=y,2=z)、ptsは残り2軸の凸多角形
  function prism(dir, u0, u1, pts, mat) {
    const i = dir === 0 ? 1 : 0, j = dir === 2 ? 1 : 2, p = [];
    let mx = 0, my = 0, r = 0;
    for (const q of pts) { mx += q[0] / pts.length; my += q[1] / pts.length; }
    for (let n = 0; n < pts.length; n++) {
      const a = pts[n], b = pts[(n + 1) % pts.length];
      let nx = b[1] - a[1], ny = a[0] - b[0];
      const l = Math.hypot(nx, ny);
      if (!l) continue;
      nx /= l; ny /= l;
      if (nx * (mx - a[0]) + ny * (my - a[1]) > 0) { nx = -nx; ny = -ny; }
      const f = [0, 0, 0, nx * a[0] + ny * a[1]];
      f[i] = nx; f[j] = ny; p.push(...f);
      r = Math.max(r, Math.hypot(a[0] - mx, a[1] - my));
    }
    const hi = [0, 0, 0, u1], lo = [0, 0, 0, -u0], c = [0, 0, 0];
    hi[dir] = 1; lo[dir] = -1; p.push(...hi, ...lo);
    c[dir] = (u0 + u1) / 2; c[i] = mx; c[j] = my;
    add({ k: 0, p, mat }, c, Math.hypot(r, (u1 - u0) / 2));
  }
  function cyl(x, y, z0, z1, r0, r1, mat) {
    add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat }, [x, y, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2));
  }
  function ell(x, y, z, a, b, c, mat) { add({ k: 2, q: [x, y, z, a, b, c], mat }, [x, y, z], Math.max(a, b, c)); }
  function ball(p, r, mat) { ell(p[0], p[1], p[2], r, r, r, mat); }
  function chain(pts, r0, r1, mat) {
    join(() => {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[i + 1];
        const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / Math.max(0.7, Math.min(r0, r1) * 0.7)));
        for (let s = 0; s <= steps; s++) {
          const u = (i + s / steps) / n, v = s / steps;
          ball([a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v, a[2] + (b[2] - a[2]) * v], r0 + (r1 - r0) * u, mat);
        }
      }
    });
  }
  // 細い線材（陰影つき・奥行き判定あり・輪郭対象）
  function wire(pts, c, wide = 1, dark = OUT) {
    wires.push({ s: pts.map(project), c, wide, dark, id: group || ++uid, line: strong });
  }

  let hs = 0, hx = 0, hy = 0, hz = 0, nx = 0, ny = 0, nz = 0;
  function cast(o, X, Y) {
    let ax = X, ay = Y, az = 0, dx = 1, dy = 1, dz = 1;
    if (o.pose) {
      const m = o.pose.m, t = o.pose.t, ux = X - t[0], uy = Y - t[1], uz = -t[2];
      ax = m[0] * ux + m[3] * uy + m[6] * uz; ay = m[1] * ux + m[4] * uy + m[7] * uz; az = m[2] * ux + m[5] * uy + m[8] * uz;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
    let s;
    if (o.k === 0) {
      const p = o.p;
      let lo = -1e9, hi = 1e9, f = -1;
      for (let i = 0; i < p.length; i += 4) {
        const den = p[i] * dx + p[i + 1] * dy + p[i + 2] * dz, num = p[i + 3] - p[i] * ax - p[i + 1] * ay - p[i + 2] * az;
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; f = i; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (f < 0) return false;
      s = hi; nx = p[f]; ny = p[f + 1]; nz = p[f + 2];
    } else if (o.k === 1) {
      const q = o.q, ux = ax - q[0], uy = ay - q[1], g = q[5], w = q[4] + g * (az - q[2]);
      const A = dx * dx + dy * dy - g * g * dz * dz, B = ux * dx + uy * dy - g * dz * w, D = B * B - A * (ux * ux + uy * uy - w * w);
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const e = Math.sqrt(D) / Math.abs(A), m = -B / A;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - az) / dz; zb = (q[3] - az) / dz; if (za > zb) { const k = za; za = zb; zb = k; } }
      else if (az < q[2] || az > q[3]) return false;
      const lo = Math.max(m - e, za);
      s = Math.min(m + e, zb);
      if (s < lo) return false;
      if (s === zb && zb < m + e) { nx = 0; ny = 0; nz = dz > 0 ? 1 : -1; }
      else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + g * (az + s * dz - q[2]), l = Math.hypot(x, y, g * r) || 1;
        nx = x / l; ny = y / l; nz = -g * r / l;
      }
    } else {
      const q = o.q, x = (ax - q[0]) / q[3], y = (ay - q[1]) / q[4], z = (az - q[2]) / q[5];
      const ex = dx / q[3], ey = dy / q[4], ez = dz / q[5];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const u = (x + s * ex) / q[3], v = (y + s * ey) / q[4], w = (z + s * ez) / q[5], l = Math.hypot(u, v, w) || 1;
      nx = u / l; ny = v / l; nz = w / l;
    }
    hs = s; hx = ax + s * dx; hy = ay + s * dy; hz = az + s * dz;
    return true;
  }

  function solids() {
    for (const o of prims) {
      const bx = OX + K * (o.w[0] - o.w[1]), by = OY + K * ((o.w[0] + o.w[1]) * 0.5 - o.w[2]), rr = o.r * K;
      let x0 = bx - rr * 1.42, x1 = bx + rr * 1.42, y0 = by - rr * 1.23, y1 = by + rr * 1.23, far = o.w[0] + o.w[1] + o.w[2] + o.r * 1.75;
      const m = o.pose && o.pose.m;
      if (o.half) {
        const [cx, cy, cz, a, b, c] = o.half;
        x0 = y0 = 1e9; x1 = y1 = far = -1e9;
        for (let n = 0; n < 8; n++) {
          let q = [cx + (n & 1 ? a : -a), cy + (n & 2 ? b : -b), cz + (n & 4 ? c : -c)];
          if (m) { const t = o.pose.t; q = [0, 1, 2].map(i => m[i * 3] * q[0] + m[i * 3 + 1] * q[1] + m[i * 3 + 2] * q[2] + t[i]); }
          const px = OX + K * (q[0] - q[1]), py = OY + K * ((q[0] + q[1]) * 0.5 - q[2]);
          x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py);
          far = Math.max(far, q[0] + q[1] + q[2]);
        }
      }
      x0 = Math.max(2, Math.floor(x0 - 1)); x1 = Math.min(SIZE - 3, Math.ceil(x1 + 1));
      y0 = Math.max(2, Math.floor(y0 - 1)); y1 = Math.min(SIZE - 3, Math.ceil(y1 + 1));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const i = y * SIZE + x, sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        if (dep[i] >= far) continue;
        const X = sy + sx * 0.5, Y = sy - sx * 0.5;
        if (!cast(o, X, Y)) continue;
        const d = X + Y + 3 * hs;
        if (d <= dep[i]) continue;
        let u = nx, v = ny, w = nz;
        if (m) { u = m[0] * nx + m[1] * ny + m[2] * nz; v = m[3] * nx + m[4] * ny + m[5] * nz; w = m[6] * nx + m[7] * ny + m[8] * nz; }
        const t = typeof o.mat === "function" ? o.mat(hx, hy, hz, nx, ny, nz) : o.mat;
        if (!t) continue;
        const l = -0.22 * u + 0.48 * v + 0.85 * w;
        col[i] = typeof t === "number" ? t : t[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.4 ? 1 : 0];
        ink[i] = typeof t === "number" ? OUT : t[0];
        dep[i] = d; ids[i] = o.id; lined[i] = o.line ? 1 : 0;
      }
    }
  }
  function strands() {
    for (const w of wires) {
      for (let k = 1; k < w.s.length; k++) {
        const a = w.s[k - 1], b = w.s[k], n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1));
        for (let j = 0; j <= n; j++) {
          const u = j / n, x = Math.floor(a[0] + (b[0] - a[0]) * u), y = Math.floor(a[1] + (b[1] - a[1]) * u), d = a[2] + (b[2] - a[2]) * u;
          for (let e = 0; e < w.wide; e++) {
            const px = x + (e === 2 ? 1 : 0), py = y + (e === 1 ? 1 : 0), i = py * SIZE + px;
            if (px < 2 || py < 2 || px > SIZE - 3 || py > SIZE - 3 || d <= dep[i]) continue;
            col[i] = w.c; ink[i] = w.dark; dep[i] = d; ids[i] = w.id; lined[i] = w.line ? 1 : 0;
          }
        }
      }
    }
  }
  function outline() {
    const near = [-1, 1, -SIZE, SIZE];
    for (let y = 1; y < SIZE - 1; y++) for (let x = 1; x < SIZE - 1; x++) {
      const i = y * SIZE + x;
      if (col[i]) {
        let c = col[i];
        for (const n of near) {
          const j = i + n;
          if (col[j] && ids[j] !== ids[i] && dep[j] > dep[i] + (lined[j] ? 0.6 : 7)) { c = ink[j]; break; }
        }
        buf[i] = c;
      } else if (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE]) buf[i] = OUT;
    }
  }

  // ここから下は輪郭を付けた後に重ねる小物
  function pset(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }
  function line(p, q, c, tol = 2) {
    const a = project(p), b = project(q);
    after.push(() => {
      const n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1));
      for (let j = 0; j <= n; j++) {
        const u = j / n, x = Math.floor(a[0] + (b[0] - a[0]) * u), y = Math.floor(a[1] + (b[1] - a[1]) * u), i = y * SIZE + x;
        if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * u + tol) pset(x, y, c);
      }
    });
  }
  function mark(p, rows, pal, tol = 4) {
    const s = project(p);
    after.push(() => {
      const w = rows[0].length, x0 = Math.floor(s[0]) - (w >> 1), y0 = Math.floor(s[1]) - (rows.length >> 1);
      for (let j = 0; j < rows.length; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k], i = (y0 + j) * SIZE + x0 + k;
        if (ch !== "." && (!col[i] || dep[i] <= s[2] + tol)) pset(x0 + k, y0 + j, pal[ch]);
      }
    });
  }
  // 画面座標のきらめき（rは腕の長さ）
  function spark(x, y, r, c) {
    x = Math.round(x); y = Math.round(y);
    after.push(() => {
      if (r < 1) return;
      for (let k = 1; k <= r; k++) {
        const t = k === r ? c : WHITE;
        pset(x - k, y, t); pset(x + k, y, t); pset(x, y - k, t); pset(x, y + k, t);
      }
      pset(x, y, WHITE);
    });
  }
  function twinkle(t, at, x, y, c, period = 48) {
    const k = (t - at + period) % period;
    if (k < 8) spark(x, y, [1, 2, 2, 3, 3, 2, 1, 1][k], c);
  }
  // 画面座標の丸い粒（湯気・しぶき・泡）
  function drop(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y);
    after.push(() => {
      const R = Math.ceil(r) + 1;
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
        const d = Math.hypot(i, j);
        if (d <= r + 0.2) pset(x + i, y + j, c);
        else if (edge && d <= r + 1.2 && x + i > 0 && x + i < SIZE - 1 && y + j > 0 && y + j < SIZE - 1 && !buf[(y + j) * SIZE + x + i]) pset(x + i, y + j, edge);
      }
    });
  }

  function render(t) {
    prims = []; wires = []; after = []; pose = null; uid = 0; group = 0; strong = false;
    scene(t);
    col.fill(0); dep.fill(-1e9); ids.fill(0); lined.fill(0); buf.fill(0);
    solids();
    strands();
    outline();
    for (const f of after) f();
    screen.set(buf);
    ctx.putImageData(image, 0, 0);
  }


  // 左右の電極台に蒼白い光核。二極の間の紫電は毎コマ形を組み替えて枝分かれする
  const metal = tones("#8f97b8", 0.5), dark = tones("#3b3a58", 0.45), copper = tones("#d9823c", 0.45), core = tones("#a9e4ff", 0.35), coreB = tones("#d8f6ff", 0.2);
  const violet = hex("#9a3ff0"), violetL = hex("#c98bff"), deep = hex("#4a1a86"), white = hex("#ffffff"), halo = hex("#7fd4ff"), haloD = hex("#3f7fe0");
  OX = 40; OY = 54;
  function seeded(n) { const v = Math.sin(n * 78.233 + 12.9898) * 43758.5453; return v - Math.floor(v); }
  function draw2(pts, c, wide) {
    for (let k = 1; k < pts.length; k++) {
      let [x0, y0] = pts[k - 1];
      const [x1, y1] = pts[k], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
      for (let j = 0; j <= n; j++) {
        const x = Math.round(x0 + (x1 - x0) * j / n), y = Math.round(y0 + (y1 - y0) * j / n);
        pset(x, y, c);
        if (wide > 1) { pset(x, y - 1, c); pset(x, y + 1, c); }
        if (wide > 2) { pset(x - 1, y, c); pset(x + 1, y, c); }
      }
    }
  }
  function scene(t) {
    const u = t / 48 * Math.PI * 2;
    const ends = [];
    for (const s of [-1, 1]) {
      const x = s * 11.5, y = -s * 11.5;
      front(() => cyl(x, y, -10, -5, 8.4, 7.6, dark));
      front(() => cyl(x, y, -5, 5, 4.4, 4.4, (px, py, pz) => ((pz + Math.atan2(py - y, px - x) * 1.3 + 20) % 2.6) < 1.1 ? dark : copper));
      front(() => cyl(x, y, 5, 9, 6.6, 6.6, metal));
      front(() => ell(x, y, 16, 7.4, 7.4, 7.4, (px, py, pz, i, j, k) => -0.22 * i + 0.48 * j + 0.85 * k > 0.62 ? coreB : core));
      mark([x - 1.6, y + 2.6, 20], ["ww", "w."], { w: white }, 9);
      mark([x, y + 6, -7], ["gg"], { g: (t % 12 < 6) === (s > 0) ? halo : haloD }, 8);
      ends.push(project([x, y, 16]));
    }
    // 光核のまわりの輝き
    ends.forEach((p, n) => {
      const r = 10.6 + Math.sin(u * 4 + n * 2) * 0.8;
      for (let i = 0; i < 24; i++) {
        const a = i / 24 * Math.PI * 2 + u * (n ? -1 : 1);
        if (i % 3 === 2) continue;
        const x = Math.round(p[0] + Math.cos(a) * r), y = Math.round(p[1] + Math.sin(a) * r);
        after.push(() => pset(x, y, i % 3 ? haloD : halo));
      }
    });
    // 稲妻
    const a = [Math.round(ends[0][0]) + 6, Math.round(ends[0][1])], b = [Math.round(ends[1][0]) - 6, Math.round(ends[1][1])];
    const seed = t * 17;
    const bolt = (off, amp, lift) => {
      const pts = [a];
      for (let i = 1; i < 8; i++) {
        const p = i / 8, env = Math.sin(p * Math.PI);
        pts.push([Math.round(a[0] + (b[0] - a[0]) * p + (seeded(seed + off + i) - 0.5) * 4), Math.round(a[1] + (b[1] - a[1]) * p + ((i % 2 ? 0.45 : -0.45) + (seeded(seed + off + i + 40) - 0.5) * 1.8) * amp * env - lift * env)]);
      }
      pts.push(b);
      return pts;
    };
    const main = bolt(0, 9, 0), sub = bolt(100, 6, (t % 2 ? 13 : -12));
    const branches = [];
    for (let k = 0; k < 4; k++) {
      const from = main[1 + Math.floor(seeded(seed + 200 + k) * 6)], dir = k % 2 ? 1 : -1;
      const mid = [from[0] + Math.round((seeded(seed + 300 + k) - 0.5) * 12), from[1] + dir * Math.round(5 + seeded(seed + 400 + k) * 5)];
      const tip = [mid[0] + Math.round((seeded(seed + 500 + k) - 0.5) * 12), mid[1] + dir * Math.round(2 + seeded(seed + 600 + k) * 7)];
      branches.push([from, mid, tip]);
    }
    after.push(() => {
      for (const br of branches) draw2(br, deep, 2);
      draw2(sub, deep, 2);
      draw2(main, deep, 3);
      for (const br of branches) draw2(br, violetL, 1);
      draw2(sub, violet, 1);
      draw2(main, violet, 2);
      draw2(main, white, 1);
    });
    for (const [p, n] of [[a, 0], [b, 1]]) spark(p[0], p[1], 2 + (t + n) % 2, violetL);
    for (let k = 0; k < 4; k++) {
      const q = (t + k * 12) % 48;
      if (q < 10) spark(40 + Math.round((k - 1.5) * 9), 56 + Math.round(q * 0.9), q < 5 ? 1 : 0, violetL);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return fx_electric_arc_coil_iso;
},
function(){
const ui_game_auto_sort_bag_iso = (() => {
  // 整理の矢印が巡る持ち物自動整頓ボタンUI　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ投影：sx = OX + (x - y), sy = OY + (x + y) / 2 - z
  // 画面の各点から視線(1,1,1)方向の交点を求め、面の向きで上面・左面・右面の明暗を決める
  const SIZE = 80, LEN = SIZE * SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(SIZE, SIZE);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(LEN), ink = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), ids = new Int16Array(LEN), lined = new Uint8Array(LEN);
  let OX = 40, OY = 50, K = 1; // K：画面への拡大率

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  // 基準色から暗→明の5階調を作る
  function tones(h, k = 0.5) {
    const n = parseInt(h.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255];
    const mix = (t, a) => pack(...c.map((v, i) => Math.round(v + (t[i] - v) * a)));
    const dark = [46, 20, 62], lite = [255, 250, 228];
    return [mix(dark, k), mix(dark, k * 0.5), mix(dark, 0), mix(lite, 0.26), mix(lite, 0.62)];
  }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  let prims = [], wires = [], after = [], pose = null, uid = 0, group = 0, strong = false;
  function axis(x, y, z, a) {
    const l = Math.hypot(x, y, z), u = x / l, v = y / l, w = z / l, c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + u * u * k, u * v * k - w * s, u * w * k + v * s,
      v * u * k + w * s, c + v * v * k, v * w * k - u * s,
      w * u * k - v * s, w * v * k + u * s, c + w * w * k];
  }
  function mul(a, b) { return a.map((_, i) => a[i - i % 3] * b[i % 3] + a[i - i % 3 + 1] * b[i % 3 + 3] + a[i - i % 3 + 2] * b[i % 3 + 6]); }
  // pivotを中心に回してからmoveだけ移動する
  function rot(m, p, v = [0, 0, 0]) {
    pose = { m, t: [0, 1, 2].map(i => p[i] + v[i] - (m[i * 3] * p[0] + m[i * 3 + 1] * p[1] + m[i * 3 + 2] * p[2])) };
  }
  function unrot() { pose = null; }
  function world(p) {
    if (!pose) return p;
    const m = pose.m, t = pose.t;
    return [0, 1, 2].map(i => m[i * 3] * p[0] + m[i * 3 + 1] * p[1] + m[i * 3 + 2] * p[2] + t[i]);
  }
  function project(p) {
    const w = world(p);
    return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function join(fn, line) {
    const g = group, s = strong;
    group = g || ++uid; strong = s || !!line; fn(); group = g; strong = s;
  }
  function front(fn) { const s = strong; strong = true; fn(); strong = s; }
  function add(o, c, r) {
    o.pose = pose; o.w = world(c); o.r = r; o.id = group || ++uid; o.line = strong;
    prims.push(o);
  }
  // 凸立体：a*x + b*y + c*z <= d の面の集まり
  function box(x, y, z, a, b, c, mat, bev = 0) {
    const p = [1, 0, 0, x + a, -1, 0, 0, a - x, 0, 1, 0, y + b, 0, -1, 0, b - y, 0, 0, 1, z + c, 0, 0, -1, c - z];
    if (bev) {
      const k = Math.SQRT1_2;
      for (const s of [-1, 1]) for (const q of [-1, 1]) {
        p.push(s * k, q * k, 0, (s * x + q * y + a + b - bev) * k);
        p.push(s * k, 0, q * k, (s * x + q * z + a + c - bev) * k);
        p.push(0, s * k, q * k, (s * y + q * z + b + c - bev) * k);
      }
    }
    add({ k: 0, p, mat, half: [x, y, z, a, b, c] }, [x, y, z], Math.hypot(a, b, c));
  }
  // 角柱：dirは押し出す軸(0=x,1=y,2=z)、ptsは残り2軸の凸多角形
  function prism(dir, u0, u1, pts, mat) {
    const i = dir === 0 ? 1 : 0, j = dir === 2 ? 1 : 2, p = [];
    let mx = 0, my = 0, r = 0;
    for (const q of pts) { mx += q[0] / pts.length; my += q[1] / pts.length; }
    for (let n = 0; n < pts.length; n++) {
      const a = pts[n], b = pts[(n + 1) % pts.length];
      let nx = b[1] - a[1], ny = a[0] - b[0];
      const l = Math.hypot(nx, ny);
      if (!l) continue;
      nx /= l; ny /= l;
      if (nx * (mx - a[0]) + ny * (my - a[1]) > 0) { nx = -nx; ny = -ny; }
      const f = [0, 0, 0, nx * a[0] + ny * a[1]];
      f[i] = nx; f[j] = ny; p.push(...f);
      r = Math.max(r, Math.hypot(a[0] - mx, a[1] - my));
    }
    const hi = [0, 0, 0, u1], lo = [0, 0, 0, -u0], c = [0, 0, 0];
    hi[dir] = 1; lo[dir] = -1; p.push(...hi, ...lo);
    c[dir] = (u0 + u1) / 2; c[i] = mx; c[j] = my;
    add({ k: 0, p, mat }, c, Math.hypot(r, (u1 - u0) / 2));
  }
  function cyl(x, y, z0, z1, r0, r1, mat) {
    add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat }, [x, y, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2));
  }
  function ell(x, y, z, a, b, c, mat) { add({ k: 2, q: [x, y, z, a, b, c], mat }, [x, y, z], Math.max(a, b, c)); }
  function ball(p, r, mat) { ell(p[0], p[1], p[2], r, r, r, mat); }
  function chain(pts, r0, r1, mat) {
    join(() => {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[i + 1];
        const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / Math.max(0.7, Math.min(r0, r1) * 0.7)));
        for (let s = 0; s <= steps; s++) {
          const u = (i + s / steps) / n, v = s / steps;
          ball([a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v, a[2] + (b[2] - a[2]) * v], r0 + (r1 - r0) * u, mat);
        }
      }
    });
  }
  // 細い線材（陰影つき・奥行き判定あり・輪郭対象）
  function wire(pts, c, wide = 1, dark = OUT) {
    wires.push({ s: pts.map(project), c, wide, dark, id: group || ++uid, line: strong });
  }

  let hs = 0, hx = 0, hy = 0, hz = 0, nx = 0, ny = 0, nz = 0;
  function cast(o, X, Y) {
    let ax = X, ay = Y, az = 0, dx = 1, dy = 1, dz = 1;
    if (o.pose) {
      const m = o.pose.m, t = o.pose.t, ux = X - t[0], uy = Y - t[1], uz = -t[2];
      ax = m[0] * ux + m[3] * uy + m[6] * uz; ay = m[1] * ux + m[4] * uy + m[7] * uz; az = m[2] * ux + m[5] * uy + m[8] * uz;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
    let s;
    if (o.k === 0) {
      const p = o.p;
      let lo = -1e9, hi = 1e9, f = -1;
      for (let i = 0; i < p.length; i += 4) {
        const den = p[i] * dx + p[i + 1] * dy + p[i + 2] * dz, num = p[i + 3] - p[i] * ax - p[i + 1] * ay - p[i + 2] * az;
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; f = i; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (f < 0) return false;
      s = hi; nx = p[f]; ny = p[f + 1]; nz = p[f + 2];
    } else if (o.k === 1) {
      const q = o.q, ux = ax - q[0], uy = ay - q[1], g = q[5], w = q[4] + g * (az - q[2]);
      const A = dx * dx + dy * dy - g * g * dz * dz, B = ux * dx + uy * dy - g * dz * w, D = B * B - A * (ux * ux + uy * uy - w * w);
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const e = Math.sqrt(D) / Math.abs(A), m = -B / A;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - az) / dz; zb = (q[3] - az) / dz; if (za > zb) { const k = za; za = zb; zb = k; } }
      else if (az < q[2] || az > q[3]) return false;
      const lo = Math.max(m - e, za);
      s = Math.min(m + e, zb);
      if (s < lo) return false;
      if (s === zb && zb < m + e) { nx = 0; ny = 0; nz = dz > 0 ? 1 : -1; }
      else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + g * (az + s * dz - q[2]), l = Math.hypot(x, y, g * r) || 1;
        nx = x / l; ny = y / l; nz = -g * r / l;
      }
    } else {
      const q = o.q, x = (ax - q[0]) / q[3], y = (ay - q[1]) / q[4], z = (az - q[2]) / q[5];
      const ex = dx / q[3], ey = dy / q[4], ez = dz / q[5];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const u = (x + s * ex) / q[3], v = (y + s * ey) / q[4], w = (z + s * ez) / q[5], l = Math.hypot(u, v, w) || 1;
      nx = u / l; ny = v / l; nz = w / l;
    }
    hs = s; hx = ax + s * dx; hy = ay + s * dy; hz = az + s * dz;
    return true;
  }

  function solids() {
    for (const o of prims) {
      const bx = OX + K * (o.w[0] - o.w[1]), by = OY + K * ((o.w[0] + o.w[1]) * 0.5 - o.w[2]), rr = o.r * K;
      let x0 = bx - rr * 1.42, x1 = bx + rr * 1.42, y0 = by - rr * 1.23, y1 = by + rr * 1.23, far = o.w[0] + o.w[1] + o.w[2] + o.r * 1.75;
      const m = o.pose && o.pose.m;
      if (o.half) {
        const [cx, cy, cz, a, b, c] = o.half;
        x0 = y0 = 1e9; x1 = y1 = far = -1e9;
        for (let n = 0; n < 8; n++) {
          let q = [cx + (n & 1 ? a : -a), cy + (n & 2 ? b : -b), cz + (n & 4 ? c : -c)];
          if (m) { const t = o.pose.t; q = [0, 1, 2].map(i => m[i * 3] * q[0] + m[i * 3 + 1] * q[1] + m[i * 3 + 2] * q[2] + t[i]); }
          const px = OX + K * (q[0] - q[1]), py = OY + K * ((q[0] + q[1]) * 0.5 - q[2]);
          x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py);
          far = Math.max(far, q[0] + q[1] + q[2]);
        }
      }
      x0 = Math.max(2, Math.floor(x0 - 1)); x1 = Math.min(SIZE - 3, Math.ceil(x1 + 1));
      y0 = Math.max(2, Math.floor(y0 - 1)); y1 = Math.min(SIZE - 3, Math.ceil(y1 + 1));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const i = y * SIZE + x, sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        if (dep[i] >= far) continue;
        const X = sy + sx * 0.5, Y = sy - sx * 0.5;
        if (!cast(o, X, Y)) continue;
        const d = X + Y + 3 * hs;
        if (d <= dep[i]) continue;
        let u = nx, v = ny, w = nz;
        if (m) { u = m[0] * nx + m[1] * ny + m[2] * nz; v = m[3] * nx + m[4] * ny + m[5] * nz; w = m[6] * nx + m[7] * ny + m[8] * nz; }
        const t = typeof o.mat === "function" ? o.mat(hx, hy, hz, nx, ny, nz) : o.mat;
        if (!t) continue;
        const l = -0.22 * u + 0.48 * v + 0.85 * w;
        col[i] = typeof t === "number" ? t : t[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.4 ? 1 : 0];
        ink[i] = typeof t === "number" ? OUT : t[0];
        dep[i] = d; ids[i] = o.id; lined[i] = o.line ? 1 : 0;
      }
    }
  }
  function strands() {
    for (const w of wires) {
      for (let k = 1; k < w.s.length; k++) {
        const a = w.s[k - 1], b = w.s[k], n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1));
        for (let j = 0; j <= n; j++) {
          const u = j / n, x = Math.floor(a[0] + (b[0] - a[0]) * u), y = Math.floor(a[1] + (b[1] - a[1]) * u), d = a[2] + (b[2] - a[2]) * u;
          for (let e = 0; e < w.wide; e++) {
            const px = x + (e === 2 ? 1 : 0), py = y + (e === 1 ? 1 : 0), i = py * SIZE + px;
            if (px < 2 || py < 2 || px > SIZE - 3 || py > SIZE - 3 || d <= dep[i]) continue;
            col[i] = w.c; ink[i] = w.dark; dep[i] = d; ids[i] = w.id; lined[i] = w.line ? 1 : 0;
          }
        }
      }
    }
  }
  function outline() {
    const near = [-1, 1, -SIZE, SIZE];
    for (let y = 1; y < SIZE - 1; y++) for (let x = 1; x < SIZE - 1; x++) {
      const i = y * SIZE + x;
      if (col[i]) {
        let c = col[i];
        for (const n of near) {
          const j = i + n;
          if (col[j] && ids[j] !== ids[i] && dep[j] > dep[i] + (lined[j] ? 0.6 : 7)) { c = ink[j]; break; }
        }
        buf[i] = c;
      } else if (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE]) buf[i] = OUT;
    }
  }

  // ここから下は輪郭を付けた後に重ねる小物
  function pset(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }
  function line(p, q, c, tol = 2) {
    const a = project(p), b = project(q);
    after.push(() => {
      const n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1));
      for (let j = 0; j <= n; j++) {
        const u = j / n, x = Math.floor(a[0] + (b[0] - a[0]) * u), y = Math.floor(a[1] + (b[1] - a[1]) * u), i = y * SIZE + x;
        if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * u + tol) pset(x, y, c);
      }
    });
  }
  function mark(p, rows, pal, tol = 4) {
    const s = project(p);
    after.push(() => {
      const w = rows[0].length, x0 = Math.floor(s[0]) - (w >> 1), y0 = Math.floor(s[1]) - (rows.length >> 1);
      for (let j = 0; j < rows.length; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k], i = (y0 + j) * SIZE + x0 + k;
        if (ch !== "." && (!col[i] || dep[i] <= s[2] + tol)) pset(x0 + k, y0 + j, pal[ch]);
      }
    });
  }
  // 画面座標のきらめき（rは腕の長さ）
  function spark(x, y, r, c) {
    x = Math.round(x); y = Math.round(y);
    after.push(() => {
      if (r < 1) return;
      for (let k = 1; k <= r; k++) {
        const t = k === r ? c : WHITE;
        pset(x - k, y, t); pset(x + k, y, t); pset(x, y - k, t); pset(x, y + k, t);
      }
      pset(x, y, WHITE);
    });
  }
  function twinkle(t, at, x, y, c, period = 48) {
    const k = (t - at + period) % period;
    if (k < 8) spark(x, y, [1, 2, 2, 3, 3, 2, 1, 1][k], c);
  }
  // 画面座標の丸い粒（湯気・しぶき・泡）
  function drop(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y);
    after.push(() => {
      const R = Math.ceil(r) + 1;
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
        const d = Math.hypot(i, j);
        if (d <= r + 0.2) pset(x + i, y + j, c);
        else if (edge && d <= r + 1.2 && x + i > 0 && x + i < SIZE - 1 && y + j > 0 && y + j < SIZE - 1 && !buf[(y + j) * SIZE + x + i]) pset(x + i, y + j, edge);
      }
    });
  }

  function render(t) {
    prims = []; wires = []; after = []; pose = null; uid = 0; group = 0; strong = false;
    scene(t);
    col.fill(0); dep.fill(-1e9); ids.fill(0); lined.fill(0); buf.fill(0);
    solids();
    strands();
    outline();
    for (const f of after) f();
    screen.set(buf);
    ctx.putImageData(image, 0, 0);
  }


  // 角丸のボタン台に茶色の革袋。緑の二本の矢印が周囲を回り、袋がぽんと整って光る
  const plate = tones("#f4e2b4", 0.32), plateRim = tones("#8a5a32", 0.45), leather = tones("#a9642c", 0.48), flap = tones("#c27c3a", 0.45);
  const strap = tones("#6a3820", 0.45), brass = tones("#f2c640", 0.4), green = tones("#35c24a", 0.45);
  const stitch = hex("#f3cd8c"), shine = hex("#fff6d0");
  OX = 40; OY = 53; K = 0.8;
  function scene(t) {
    const u = t / 48 * Math.PI * 2;
    // ぽんと弾む
    let q = 0;
    if (t >= 24 && t < 30) q = -Math.sin((t - 24) / 6 * Math.PI) * 0.09;
    else if (t >= 30 && t < 40) q = Math.sin((t - 30) / 10 * Math.PI) * 0.12;
    const w = 1 - q * 0.7, h = 1 + q;
    // ボタン台
    front(() => box(0, 0, -6, 22, 22, 3, plateRim, 4));
    front(() => box(0, 0, -2.6, 19.5, 19.5, 1.2, plate, 3));
    // 巾着の革袋：下ぶくれの胴、絞った首、ひだのある口
    front(() => ell(0, 0, 9.5 * h, 13.4 * w, 13.4 * w, 11.6 * h, (x, y, z) => z < 0 ? null : leather));
    front(() => cyl(0, 0, 17 * h, 23 * h, 8.4 * w, 4.4 * w, leather));
    front(() => join(() => {
      cyl(0, 0, 23 * h, 27 * h, 4 * w, 6 * w, flap);
      for (let i = 0; i < 7; i++) {
        const a = i / 7 * Math.PI * 2 + 0.3;
        ell(Math.cos(a) * 5.4 * w, Math.sin(a) * 5.4 * w, (28.4 + (i % 2) * 1.2) * h, 2.9, 2.9, 3.2, flap);
      }
    }));
    ell(0, 0, 28 * h, 3.6 * w, 3.6 * w, 1.6, strap);
    front(() => cyl(0, 0, 21.6 * h, 24.2 * h, 5.4 * w, 5.4 * w, brass));
    front(() => {
      chain([[3, 5, 23 * h], [8, 9, 21 * h], [9.6, 10.6, 16 * h]], 1.1, 1.1, brass);
      chain([[4, 4, 23 * h], [11, 7, 22 * h], [13, 8, 18 * h]], 1.1, 1.1, brass);
      ball([9.6, 11, 15 * h], 1.9, brass); ball([13, 8.4, 17 * h], 1.9, brass);
    });
    // 前面の当て革とステッチ
    rot(axis(0, 0, 1, -0.55), [0, 0, 0]);
    front(() => prism(1, 11.6 * w, 13.8 * w, [[-5.4, 13.4 * h], [5.4, 13.4 * h], [5.4, 7 * h], [0, 3.6 * h], [-5.4, 7 * h]], flap));
    for (const [x, z] of [[-4, 12], [-1.4, 12], [1.4, 12], [4, 12], [-4, 9], [4, 9], [-2.2, 6.4], [2.2, 6.4]]) mark([x, 14 * w, z * h], ["s"], { s: stitch }, 4);
    mark([0, 14 * w, 9 * h], [".g.", "ggg", ".g."], { g: brass[3] }, 4);
    unrot();
    // 回転する矢印（半周ぶんの弧が二本）
    const R = 21.5;
    for (let k = 0; k < 2; k++) {
      const a0 = u + k * Math.PI;
      const pt = (a, r, z) => [Math.cos(a) * r, Math.sin(a) * r, z];
      const z = 10 + Math.sin(u * 2) * 1;
      const flat = (p) => p.map(v => [v[0], v[1]]);
      join(() => {
        for (let i = 0; i < 12; i++) {
          const a = a0 + i * 0.165, b = a + 0.19;
          prism(2, z - 1.6, z + 1.6, flat([pt(a, R - 2.4, z), pt(a, R + 2.4, z), pt(b, R + 2.4, z), pt(b, R - 2.4, z)]), green);
        }
        prism(2, z - 1.6, z + 1.6, flat([pt(a0 + 1.96, R - 6, z), pt(a0 + 2.55, R, z), pt(a0 + 1.96, R + 6, z)]), green);
      }, true);
    }
    if (t >= 30 && t < 40) {
      const r = [1, 2, 3, 3, 3, 2, 2, 1, 1, 1][t - 30];
      spark(17, 22, r, hex("#ffd23f"));
      spark(63, 27, Math.max(1, r - 1), hex("#ffd23f"));
      spark(55, 14, Math.max(1, r - 1), hex("#ffd23f"));
    }
    const g = project([-5, 8, 15 * h]);
    spark(g[0], g[1], t >= 32 && t < 38 ? 2 : 1, shine);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return ui_game_auto_sort_bag_iso;
},
function(){
const hydrobike_water_cycle_iso = (() => {
  // 双胴フロートの上でペダルを漕ぐ水上自転車　12fps・48コマ
  // 2:1 アイソメ投影（sx = OX + x - y, sy = OY + (x + y) / 2 - z）。
  // 画素ごとに視線(1,1,1)と立体の交点を求め、面の向きで明暗を決める。
  const SZ = 80, LOOP = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const screen = new Uint32Array(img.data.buffer);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hex(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階を作る（影は紫寄り、光は暖色寄り）
  function ramp(h, dk = 0.5) {
    const b = rgb(h), d = [48, 18, 56], l = [255, 249, 230];
    return [mix(b, d, dk), mix(b, d, dk * 0.48), b, mix(b, l, 0.26), mix(b, l, 0.58)].map(pack);
  }
  const OUT = hex("#251728"), WHITE = hex("#fffef8");

  function layer() {
    const n = SZ * SZ;
    return { c: new Uint32Array(n), ln: new Uint32Array(n), d: new Float32Array(n).fill(-1e9), id: new Int16Array(n), h: new Uint8Array(n) };
  }
  let OX = 40, OY = 50;
  // 画面への収め方：設計座標 (FX, FY) を中央に置き、FZ 倍で描く
  let FZ = 1, FX = 40, FY = 40;
  const mapX = x => (x - FX) * FZ + 40, mapY = y => (y - FY) * FZ + 40;
  let target = null, xf = null, gid = 0, nid = 0, hardLine = 0;

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function rotX(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function rotY(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function rotZ(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function app(m, p) {
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];
  }
  function mul(a, b) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]);
    return o;
  }
  // pivot を中心に M で回し、move だけずらして fn 内の部品を描く
  function turn(M, pivot, fn, move = [0, 0, 0]) {
    const old = xf, mp = app(M, pivot);
    let T = [pivot[0] - mp[0] + move[0], pivot[1] - mp[1] + move[1], pivot[2] - mp[2] + move[2]];
    let R = M;
    if (old) { const t = app(old.M, T); T = [t[0] + old.T[0], t[1] + old.T[1], t[2] + old.T[2]]; R = mul(old.M, M); }
    xf = { M: R, T };
    fn();
    xf = old;
  }
  function world(p) {
    if (!xf) return p;
    const q = app(xf.M, p);
    return [q[0] + xf.T[0], q[1] + xf.T[1], q[2] + xf.T[2]];
  }
  function proj(p) { const w = world(p); return [OX + w[0] - w[1], OY + (w[0] + w[1]) / 2 - w[2], w[0] + w[1] + w[2]]; }
  function grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }
  function edged(fn) { const h = hardLine; hardLine = 1; grp(fn); hardLine = h; }

  // 軸ごとの座標の並べ替え：z軸は(x,y,z)、x軸は(y,z,x)、y軸は(x,z,y)
  const PERM = { z: [0, 1, 2], x: [1, 2, 0], y: [0, 2, 1] };

  function raster(center, radius, hit, mat, pat) {
    const L = target, M = xf ? xf.M : null, T = xf ? xf.T : null;
    const id = gid || ++nid;
    const wc = world(center);
    const bx = mapX(OX + wc[0] - wc[1]), by = mapY(OY + (wc[0] + wc[1]) / 2 - wc[2]);
    radius *= FZ;
    const xa = Math.max(2, Math.floor(bx - radius * 1.415 - 1)), xb = Math.min(SZ - 3, Math.ceil(bx + radius * 1.415 + 1));
    const ya = Math.max(2, Math.floor(by - radius * 1.225 - 1)), yb = Math.min(SZ - 3, Math.ceil(by + radius * 1.225 + 1));
    const d = M ? [M[0] + M[3] + M[6], M[1] + M[4] + M[7], M[2] + M[5] + M[8]] : [1, 1, 1];
    const h = { t: 0, n: [0, 0, 1], inner: false };
    const o = [0, 0, 0];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - 40) / FZ + FX - OX, sy = (y + 0.5 - 40) / FZ + FY - OY;
        const X = sy + sx / 2, Y = sy - sx / 2;
        if (M) {
          const ax = X - T[0], ay = Y - T[1], az = -T[2];
          o[0] = M[0] * ax + M[3] * ay + M[6] * az; o[1] = M[1] * ax + M[4] * ay + M[7] * az; o[2] = M[2] * ax + M[5] * ay + M[8] * az;
        } else { o[0] = X; o[1] = Y; o[2] = 0; }
        h.inner = false;
        if (!hit(o, d, h)) continue;
        const i = y * SZ + x, depth = X + Y + 3 * h.t;
        if (depth <= L.d[i]) continue;
        const n = h.n;
        let r = mat;
        if (pat) {
          r = pat(o[0] + d[0] * h.t, o[1] + d[1] * h.t, o[2] + d[2] * h.t, n, h.inner);
          if (r === null) continue;
        }
        let col, line;
        if (typeof r === "number") { col = r; line = mat[0]; }
        else {
          const wn = M ? app(M, n) : n;
          const l = (-0.25 * wn[0] + 0.5 * wn[1] + 0.84 * wn[2]) / Math.hypot(n[0], n[1], n[2]);
          col = r[l > 0.95 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.34 ? 1 : 0];
          line = r[0];
        }
        L.d[i] = depth; L.c[i] = col; L.ln[i] = line; L.id[i] = id; L.h[i] = hardLine;
      }
    }
  }

  // 凸多面体。planes は [nx, ny, nz, d]（nx*x+ny*y+nz*z <= d が内側）
  function solid(planes, center, radius, mat, pat) {
    raster(center, radius, (o, d, h) => {
      let lo = -1e9, hi = 1e9, best = null;
      for (const p of planes) {
        const den = p[0] * d[0] + p[1] * d[1] + p[2] * d[2];
        const num = p[3] - (p[0] * o[0] + p[1] * o[1] + p[2] * o[2]);
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; best = p; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      h.t = hi; h.n = best;
      return true;
    }, mat, pat);
  }
  function box(x0, y0, z0, x1, y1, z1, mat, pat) {
    solid([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]],
      [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat);
  }
  // 凸多角形の押し出し。pts の座標は PERM の前2軸、w0..w1 は軸方向
  function prism(axis, w0, w1, pts, mat, pat) {
    const P = PERM[axis], planes = [];
    let cu = 0, cv = 0;
    for (const p of pts) { cu += p[0] / pts.length; cv += p[1] / pts.length; }
    let rad = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      rad = Math.max(rad, Math.hypot(a[0] - cu, a[1] - cv));
      let nu = b[1] - a[1], nv = a[0] - b[0];
      const len = Math.hypot(nu, nv);
      if (len < 1e-6) continue;
      nu /= len; nv /= len;
      if (nu * (cu - a[0]) + nv * (cv - a[1]) > 0) { nu = -nu; nv = -nv; }
      const pl = [0, 0, 0, nu * a[0] + nv * a[1]];
      pl[P[0]] = nu; pl[P[1]] = nv;
      planes.push(pl);
    }
    const hi = [0, 0, 0, w1], lo = [0, 0, 0, -w0];
    hi[P[2]] = 1; lo[P[2]] = -1;
    planes.push(hi, lo);
    const c = [0, 0, 0];
    c[P[0]] = cu; c[P[1]] = cv; c[P[2]] = (w0 + w1) / 2;
    solid(planes, c, Math.hypot(rad, (w1 - w0) / 2), mat, pat);
  }
  // 円柱・円すい台。(cu,cv) は軸に垂直な中心、w0→w1 で半径 r0→r1
  function cyl(axis, cu, cv, w0, w1, r0, r1, mat, pat) {
    const P = PERM[axis], k = (r1 - r0) / (w1 - w0), c = [0, 0, 0];
    c[P[0]] = cu; c[P[1]] = cv; c[P[2]] = (w0 + w1) / 2;
    raster(c, Math.hypot(Math.max(r0, r1), (w1 - w0) / 2), (o, d, h) => {
      const u = o[P[0]] - cu, v = o[P[1]] - cv, w = o[P[2]], du = d[P[0]], dv = d[P[1]], dw = d[P[2]];
      const rw = r0 + k * (w - w0);
      const A = du * du + dv * dv - k * k * dw * dw, B = u * du + v * dv - k * dw * rw, C = u * u + v * v - rw * rw;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-7) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const q = Math.sqrt(D);
        sa = (-B - q) / A; sb = (-B + q) / A;
        if (sa > sb) { const s = sa; sa = sb; sb = s; }
      } else if (C > 0) return false;
      let za = -1e9, zb = 1e9, cap = 0;
      if (Math.abs(dw) > 1e-7) {
        za = (w0 - w) / dw; zb = (w1 - w) / dw; cap = dw > 0 ? 1 : -1;
        if (za > zb) { const s = za; za = zb; zb = s; }
      } else if (w < w0 || w > w1) return false;
      const lo = Math.max(sa, za), hi = Math.min(sb, zb);
      if (hi < lo) return false;
      h.t = hi;
      const n = [0, 0, 0];
      if (zb <= sb) n[P[2]] = cap;
      else {
        const pu = u + hi * du, pv = v + hi * dv, r = r0 + k * (w + hi * dw - w0), len = Math.hypot(pu, pv) || 1;
        n[P[0]] = pu / len; n[P[1]] = pv / len; n[P[2]] = -k * r / len;
      }
      h.n = n;
      return true;
    }, mat, pat);
  }
  // 上が開いた器。wall は壁の厚み、floor は中身の上面の高さ（null なら底抜け）
  function cup(cx, cy, z0, z1, r0, r1, wall, floor, mat, pat) {
    const k = (r1 - r0) / (z1 - z0);
    raster([cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), (o, d, h) => {
      const u = o[0] - cx, v = o[1] - cy, w = o[2], du = d[0], dv = d[1], dw = d[2];
      function roots(off) {
        const rw = r0 + k * (w - z0) - off;
        const A = du * du + dv * dv - k * k * dw * dw, B = u * du + v * dv - k * dw * rw, C = u * u + v * v - rw * rw;
        const D = B * B - A * C;
        if (D < 0 || A < 1e-7) return null;
        const q = Math.sqrt(D);
        return [(-B - q) / A, (-B + q) / A];
      }
      const outer = roots(0);
      if (!outer) return false;
      const za = (z0 - w) / dw, zb = (z1 - w) / dw;
      const lo = Math.max(outer[0], za), hi = Math.min(outer[1], zb);
      if (hi < lo) return false;
      if (outer[1] < zb) {
        const pu = u + hi * du, pv = v + hi * dv, len = Math.hypot(pu, pv) || 1;
        h.t = hi; h.n = [pu / len, pv / len, -k];
        return true;
      }
      const pu = u + zb * du, pv = v + zb * dv, ri = r1 - wall;
      if (pu * pu + pv * pv >= ri * ri) { h.t = zb; h.n = [0, 0, 1]; return true; }
      const inner = roots(wall);
      if (!inner) return false;
      h.inner = true;
      const sw = inner[0];
      if (floor !== null) {
        const sf = (floor - w) / dw;
        if (sf >= sw) { h.t = sf; h.n = [0, 0, 1]; return true; }
      } else if (w + sw * dw < z0) return false;
      const qu = u + sw * du, qv = v + sw * dv, len = Math.hypot(qu, qv) || 1;
      h.t = sw; h.n = [-qu / len, -qv / len, 0.2];
      return true;
    }, mat, pat);
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    raster([cx, cy, cz], Math.max(rx, ry, rz), (o, d, h) => {
      const x = (o[0] - cx) / rx, y = (o[1] - cy) / ry, z = (o[2] - cz) / rz, a = d[0] / rx, b = d[1] / ry, c = d[2] / rz;
      const A = a * a + b * b + c * c, B = x * a + y * b + z * c, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      h.t = (-B + Math.sqrt(D)) / A;
      const n = [(x + h.t * a) / rx, (y + h.t * b) / ry, (z + h.t * c) / rz], len = Math.hypot(n[0], n[1], n[2]) || 1;
      h.n = [n[0] / len, n[1] / len, n[2] / len];
      return true;
    }, mat, pat);
  }
  function ball(p, r, mat, pat) { ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  // 点列に沿って球を並べた管（ひも・手すり・脚）
  function tube(pts, r0, r1, mat, pat) {
    const seg = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
      seg.push(l); total += l;
    }
    const n = Math.max(1, Math.ceil(total / Math.max(0.8, Math.min(r0, r1) * 0.65)));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        let s = total * j / n, i = 0;
        while (i < seg.length - 1 && s > seg[i]) { s -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, s / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    });
  }

  // ---- 仕上げ後に重ねる画面上の描き込み ----
  let over = null;
  function plot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < SZ - 2 && y < SZ - 2) screen[y * SZ + x] = c;
  }
  function put(x, y, c) { plot(mapX(x), mapY(y), c); }
  function putZ(x, y, z, c) {
    x = Math.round(mapX(x)); y = Math.round(mapY(y));
    if (x < 2 || y < 2 || x >= SZ - 2 || y >= SZ - 2) return;
    if (over.c[y * SZ + x] && over.d[y * SZ + x] > z) return;
    screen[y * SZ + x] = c;
  }
  // 3D の細い線（手前の立体には隠れる）
  function wire(p, q, c, lift = 2) {
    const a = proj(p), b = proj(q), n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      putZ(a[0] + (b[0] - a[0]) * k - 0.5, a[1] + (b[1] - a[1]) * k - 0.5, a[2] + (b[2] - a[2]) * k + lift, c);
    }
  }
  function mark(p, c, lift = 3) { const a = proj(p); putZ(a[0] - 0.5, a[1] - 0.5, a[2] + lift, c); }
  // 丸い粒（泡・湯気・しずく）。縁取り付き
  function puff(x, y, r, fill = WHITE, edge = OUT) {
    x = Math.round(mapX(x)); y = Math.round(mapY(y));
    const R = Math.ceil(r) + 1;
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
      const q = Math.hypot(i, j);
      if (q <= r) plot(x + i, y + j, fill);
      else if (q <= r + 0.95 && edge) {
        const k = (y + j) * SZ + x + i;
        if (!screen[k]) plot(x + i, y + j, edge);
      }
    }
  }
  function twinkle(x, y, r, c = WHITE) {
    x = Math.round(mapX(x)); y = Math.round(mapY(y));
    if (r < 0) return;
    plot(x, y, WHITE);
    for (let k = 1; k <= r; k++) { plot(x - k, y, c); plot(x + k, y, c); plot(x, y - k, c); plot(x, y + k, c); }
  }
  // at コマ目に8コマだけ光る
  function flash(t, at, x, y, c) {
    const k = (t - at + LOOP) % LOOP;
    if (k < 8) twinkle(x, y, [0, 1, 2, 3, 3, 2, 1, 0][k], c);
  }

  function compose(L) {
    const near = [-1, 1, -SZ, SZ];
    screen.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      for (let x = 1; x < SZ - 1; x++) {
        const i = y * SZ + x;
        if (L.c[i]) {
          let c = L.c[i];
          for (const s of near) {
            const j = i + s;
            if (L.c[j] && L.id[j] !== L.id[i] && L.d[j] > L.d[i] + (L.h[j] ? 0.7 : 6)) { c = L.ln[j]; break; }
          }
          screen[i] = c;
        } else if (L.c[i - 1] || L.c[i + 1] || L.c[i - SZ] || L.c[i + SZ]) screen[i] = OUT;
      }
    }
  }

  let base = null, work = null;
  const cache = [];
  function renderFrame(t) {
    if (!base) {
      base = layer(); work = layer();
      target = base; xf = null; gid = 0; nid = 0; hardLine = 0;
      still();
    }
    for (const k in base) work[k].set(base[k]);
    target = work; xf = null; gid = 0; nid = 1000; hardLine = 0;
    moving(t);
    compose(work);
    over = work; xf = null;
    effects(t);
    return screen.slice();
  }

  OX = 41; OY = 52;
  const cyan = ramp("#29c3e6"), red = ramp("#e23838"), metal = ramp("#c3cbe0"), dark = ramp("#4a3f5c"),
    gold = ramp("#f2b632"), water = ramp("#5aa8e8", 0.35), deck = ramp("#f4f1e8", 0.3);
  function float(y) {
    grp(() => {
      cyl("x", y, 4, -18, 15, 5, 5, cyan, (x, yy, z) => (z > 4.6 && z < 6.4) ? deck : cyan);
      ell(15, y, 4, 8, 5, 5, cyan, (x, yy, z) => (z > 4.6 && z < 6.4) ? deck : cyan);
      ell(-18, y, 4, 3, 5, 5, red);
    });
  }
  function still() {
    float(-10);
    edged(() => { box(-11, -10, 8, -8, 10, 10, metal); box(9, -10, 8, 12, 10, 10, metal); });
    float(10);
    edged(() => {
      tube([[0, 0, 14], [-10, 0, 9]], 1.7, 1.7, red);
      tube([[0, 0, 14], [-8, 0, 32]], 1.7, 1.7, red);
      tube([[-7, 0, 29], [12, 0, 31]], 1.7, 1.7, red);
      tube([[0, 0, 14], [12, 0, 31]], 1.7, 1.7, red);
      tube([[-10, 0, 9], [-7, 0, 29]], 1.3, 1.3, red);
      tube([[11, 0, 9], [12, 0, 34], [10, 0, 38]], 1.7, 1.7, red);
    });
    edged(() => { ell(-9, 0, 35, 6, 3.2, 2, dark); });
    edged(() => {
      tube([[10, -7, 38], [10, 7, 38]], 1.3, 1.3, metal);
      ball([10, -8, 38], 2.1, dark); ball([10, 8, 38], 2.1, dark);
    });
  }
  function moving(t) {
    const a = t / 24 * TAU;
    const P = s => [Math.cos(a) * 7 * s, s * 6, 14 + Math.sin(a) * 7 * s];
    edged(() => { tube([[0, -2, 14], [P(-1)[0], -4, P(-1)[2]]], 1, 1, metal); });
    edged(() => { box(P(-1)[0] - 3, -8, P(-1)[2] - 1, P(-1)[0] + 3, -4, P(-1)[2] + 1, dark); });
    edged(() => {
      cyl("y", 0, 14, -1.5, 2.5, 4.6, 4.6, gold, (x, y, z) => {
        const r = Math.hypot(x, z - 14), g = Math.atan2(z - 14, x) - a;
        return r > 2 && r < 4 && Math.cos(g * 4) > 0.45 ? dark : gold;
      });
    });
    edged(() => { tube([[0, 3, 14], [P(1)[0], 5, P(1)[2]]], 1.1, 1.1, metal); });
    edged(() => { box(P(1)[0] - 3, 5, P(1)[2] - 1, P(1)[0] + 3, 9, P(1)[2] + 1, dark); });
    edged(() => {
      tube([[-12, 0, 9], [-23, 0, 6]], 1, 1, metal);
      for (let k = 0; k < 3; k++) {
        const g = t / 12 * TAU + k * TAU / 3;
        ell(-24, Math.cos(g) * 3.4, 6 + Math.sin(g) * 3.4, 1.2, 2.4, 2.4, gold);
      }
      ball([-23, 0, 6], 1.8, dark);
    });
  }
  function effects(t) {
    for (let k = 0; k < 9; k++) {
      const u = ((t + k * 16 / 3) % 16) / 16;
      const p = proj([-23 - u * 8, ((k % 3) - 1) * 10, 1 + Math.sin(u * Math.PI) * 5]);
      puff(p[0], p[1], 2.4 * (1 - u) + 0.4, k % 2 ? WHITE : water[4], water[1]);
    }
    for (let k = 0; k < 5; k++) {
      const x = 18 - k * 9 - ((t % 12) * 0.75), p = proj([x, 18, 0]);
      for (let i = 0; i < 5; i++) { put(p[0] + i, p[1] + (i >> 1), water[2]); put(p[0] + i, p[1] + (i >> 1) + 1, water[1]); }
    }
    flash(t, 6, proj([9, 10, 9])[0], proj([9, 10, 9])[1]);
    flash(t, 30, proj([10, 0, 39])[0], proj([10, 0, 39])[1]);
  }
  FZ = 0.85; FX = 37; FY = 41;

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    if (!cache[t]) cache[t] = renderFrame(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hydrobike_water_cycle_iso;
},
function(){
const mountain_funicular_shed_iso = (() => {
  // 滑車輪が回る急坂山頂のケーブル巻き上げ舎　12fps・48コマ
  // 2:1 アイソメ投影（sx = OX + x - y, sy = OY + (x + y) / 2 - z）。
  // 画素ごとに視線(1,1,1)と立体の交点を求め、面の向きで明暗を決める。
  const SZ = 80, LOOP = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const screen = new Uint32Array(img.data.buffer);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hex(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階を作る（影は紫寄り、光は暖色寄り）
  function ramp(h, dk = 0.5) {
    const b = rgb(h), d = [48, 18, 56], l = [255, 249, 230];
    return [mix(b, d, dk), mix(b, d, dk * 0.48), b, mix(b, l, 0.26), mix(b, l, 0.58)].map(pack);
  }
  const OUT = hex("#251728"), WHITE = hex("#fffef8");

  function layer() {
    const n = SZ * SZ;
    return { c: new Uint32Array(n), ln: new Uint32Array(n), d: new Float32Array(n).fill(-1e9), id: new Int16Array(n), h: new Uint8Array(n) };
  }
  let OX = 40, OY = 50;
  // 画面への収め方：設計座標 (FX, FY) を中央に置き、FZ 倍で描く
  let FZ = 1, FX = 40, FY = 40;
  const mapX = x => (x - FX) * FZ + 40, mapY = y => (y - FY) * FZ + 40;
  let target = null, xf = null, gid = 0, nid = 0, hardLine = 0;

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function rotX(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function rotY(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function rotZ(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function app(m, p) {
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];
  }
  function mul(a, b) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]);
    return o;
  }
  // pivot を中心に M で回し、move だけずらして fn 内の部品を描く
  function turn(M, pivot, fn, move = [0, 0, 0]) {
    const old = xf, mp = app(M, pivot);
    let T = [pivot[0] - mp[0] + move[0], pivot[1] - mp[1] + move[1], pivot[2] - mp[2] + move[2]];
    let R = M;
    if (old) { const t = app(old.M, T); T = [t[0] + old.T[0], t[1] + old.T[1], t[2] + old.T[2]]; R = mul(old.M, M); }
    xf = { M: R, T };
    fn();
    xf = old;
  }
  function world(p) {
    if (!xf) return p;
    const q = app(xf.M, p);
    return [q[0] + xf.T[0], q[1] + xf.T[1], q[2] + xf.T[2]];
  }
  function proj(p) { const w = world(p); return [OX + w[0] - w[1], OY + (w[0] + w[1]) / 2 - w[2], w[0] + w[1] + w[2]]; }
  function grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }
  function edged(fn) { const h = hardLine; hardLine = 1; grp(fn); hardLine = h; }

  // 軸ごとの座標の並べ替え：z軸は(x,y,z)、x軸は(y,z,x)、y軸は(x,z,y)
  const PERM = { z: [0, 1, 2], x: [1, 2, 0], y: [0, 2, 1] };

  function raster(center, radius, hit, mat, pat) {
    const L = target, M = xf ? xf.M : null, T = xf ? xf.T : null;
    const id = gid || ++nid;
    const wc = world(center);
    const bx = mapX(OX + wc[0] - wc[1]), by = mapY(OY + (wc[0] + wc[1]) / 2 - wc[2]);
    radius *= FZ;
    const xa = Math.max(2, Math.floor(bx - radius * 1.415 - 1)), xb = Math.min(SZ - 3, Math.ceil(bx + radius * 1.415 + 1));
    const ya = Math.max(2, Math.floor(by - radius * 1.225 - 1)), yb = Math.min(SZ - 3, Math.ceil(by + radius * 1.225 + 1));
    const d = M ? [M[0] + M[3] + M[6], M[1] + M[4] + M[7], M[2] + M[5] + M[8]] : [1, 1, 1];
    const h = { t: 0, n: [0, 0, 1], inner: false };
    const o = [0, 0, 0];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - 40) / FZ + FX - OX, sy = (y + 0.5 - 40) / FZ + FY - OY;
        const X = sy + sx / 2, Y = sy - sx / 2;
        if (M) {
          const ax = X - T[0], ay = Y - T[1], az = -T[2];
          o[0] = M[0] * ax + M[3] * ay + M[6] * az; o[1] = M[1] * ax + M[4] * ay + M[7] * az; o[2] = M[2] * ax + M[5] * ay + M[8] * az;
        } else { o[0] = X; o[1] = Y; o[2] = 0; }
        h.inner = false;
        if (!hit(o, d, h)) continue;
        const i = y * SZ + x, depth = X + Y + 3 * h.t;
        if (depth <= L.d[i]) continue;
        const n = h.n;
        let r = mat;
        if (pat) {
          r = pat(o[0] + d[0] * h.t, o[1] + d[1] * h.t, o[2] + d[2] * h.t, n, h.inner);
          if (r === null) continue;
        }
        let col, line;
        if (typeof r === "number") { col = r; line = mat[0]; }
        else {
          const wn = M ? app(M, n) : n;
          const l = (-0.25 * wn[0] + 0.5 * wn[1] + 0.84 * wn[2]) / Math.hypot(n[0], n[1], n[2]);
          col = r[l > 0.95 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.34 ? 1 : 0];
          line = r[0];
        }
        L.d[i] = depth; L.c[i] = col; L.ln[i] = line; L.id[i] = id; L.h[i] = hardLine;
      }
    }
  }

  // 凸多面体。planes は [nx, ny, nz, d]（nx*x+ny*y+nz*z <= d が内側）
  function solid(planes, center, radius, mat, pat) {
    raster(center, radius, (o, d, h) => {
      let lo = -1e9, hi = 1e9, best = null;
      for (const p of planes) {
        const den = p[0] * d[0] + p[1] * d[1] + p[2] * d[2];
        const num = p[3] - (p[0] * o[0] + p[1] * o[1] + p[2] * o[2]);
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; best = p; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      h.t = hi; h.n = best;
      return true;
    }, mat, pat);
  }
  function box(x0, y0, z0, x1, y1, z1, mat, pat) {
    solid([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]],
      [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat);
  }
  // 凸多角形の押し出し。pts の座標は PERM の前2軸、w0..w1 は軸方向
  function prism(axis, w0, w1, pts, mat, pat) {
    const P = PERM[axis], planes = [];
    let cu = 0, cv = 0;
    for (const p of pts) { cu += p[0] / pts.length; cv += p[1] / pts.length; }
    let rad = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      rad = Math.max(rad, Math.hypot(a[0] - cu, a[1] - cv));
      let nu = b[1] - a[1], nv = a[0] - b[0];
      const len = Math.hypot(nu, nv);
      if (len < 1e-6) continue;
      nu /= len; nv /= len;
      if (nu * (cu - a[0]) + nv * (cv - a[1]) > 0) { nu = -nu; nv = -nv; }
      const pl = [0, 0, 0, nu * a[0] + nv * a[1]];
      pl[P[0]] = nu; pl[P[1]] = nv;
      planes.push(pl);
    }
    const hi = [0, 0, 0, w1], lo = [0, 0, 0, -w0];
    hi[P[2]] = 1; lo[P[2]] = -1;
    planes.push(hi, lo);
    const c = [0, 0, 0];
    c[P[0]] = cu; c[P[1]] = cv; c[P[2]] = (w0 + w1) / 2;
    solid(planes, c, Math.hypot(rad, (w1 - w0) / 2), mat, pat);
  }
  // 円柱・円すい台。(cu,cv) は軸に垂直な中心、w0→w1 で半径 r0→r1
  function cyl(axis, cu, cv, w0, w1, r0, r1, mat, pat) {
    const P = PERM[axis], k = (r1 - r0) / (w1 - w0), c = [0, 0, 0];
    c[P[0]] = cu; c[P[1]] = cv; c[P[2]] = (w0 + w1) / 2;
    raster(c, Math.hypot(Math.max(r0, r1), (w1 - w0) / 2), (o, d, h) => {
      const u = o[P[0]] - cu, v = o[P[1]] - cv, w = o[P[2]], du = d[P[0]], dv = d[P[1]], dw = d[P[2]];
      const rw = r0 + k * (w - w0);
      const A = du * du + dv * dv - k * k * dw * dw, B = u * du + v * dv - k * dw * rw, C = u * u + v * v - rw * rw;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-7) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const q = Math.sqrt(D);
        sa = (-B - q) / A; sb = (-B + q) / A;
        if (sa > sb) { const s = sa; sa = sb; sb = s; }
      } else if (C > 0) return false;
      let za = -1e9, zb = 1e9, cap = 0;
      if (Math.abs(dw) > 1e-7) {
        za = (w0 - w) / dw; zb = (w1 - w) / dw; cap = dw > 0 ? 1 : -1;
        if (za > zb) { const s = za; za = zb; zb = s; }
      } else if (w < w0 || w > w1) return false;
      const lo = Math.max(sa, za), hi = Math.min(sb, zb);
      if (hi < lo) return false;
      h.t = hi;
      const n = [0, 0, 0];
      if (zb <= sb) n[P[2]] = cap;
      else {
        const pu = u + hi * du, pv = v + hi * dv, r = r0 + k * (w + hi * dw - w0), len = Math.hypot(pu, pv) || 1;
        n[P[0]] = pu / len; n[P[1]] = pv / len; n[P[2]] = -k * r / len;
      }
      h.n = n;
      return true;
    }, mat, pat);
  }
  // 上が開いた器。wall は壁の厚み、floor は中身の上面の高さ（null なら底抜け）
  function cup(cx, cy, z0, z1, r0, r1, wall, floor, mat, pat) {
    const k = (r1 - r0) / (z1 - z0);
    raster([cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), (o, d, h) => {
      const u = o[0] - cx, v = o[1] - cy, w = o[2], du = d[0], dv = d[1], dw = d[2];
      function roots(off) {
        const rw = r0 + k * (w - z0) - off;
        const A = du * du + dv * dv - k * k * dw * dw, B = u * du + v * dv - k * dw * rw, C = u * u + v * v - rw * rw;
        const D = B * B - A * C;
        if (D < 0 || A < 1e-7) return null;
        const q = Math.sqrt(D);
        return [(-B - q) / A, (-B + q) / A];
      }
      const outer = roots(0);
      if (!outer) return false;
      const za = (z0 - w) / dw, zb = (z1 - w) / dw;
      const lo = Math.max(outer[0], za), hi = Math.min(outer[1], zb);
      if (hi < lo) return false;
      if (outer[1] < zb) {
        const pu = u + hi * du, pv = v + hi * dv, len = Math.hypot(pu, pv) || 1;
        h.t = hi; h.n = [pu / len, pv / len, -k];
        return true;
      }
      const pu = u + zb * du, pv = v + zb * dv, ri = r1 - wall;
      if (pu * pu + pv * pv >= ri * ri) { h.t = zb; h.n = [0, 0, 1]; return true; }
      const inner = roots(wall);
      if (!inner) return false;
      h.inner = true;
      const sw = inner[0];
      if (floor !== null) {
        const sf = (floor - w) / dw;
        if (sf >= sw) { h.t = sf; h.n = [0, 0, 1]; return true; }
      } else if (w + sw * dw < z0) return false;
      const qu = u + sw * du, qv = v + sw * dv, len = Math.hypot(qu, qv) || 1;
      h.t = sw; h.n = [-qu / len, -qv / len, 0.2];
      return true;
    }, mat, pat);
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    raster([cx, cy, cz], Math.max(rx, ry, rz), (o, d, h) => {
      const x = (o[0] - cx) / rx, y = (o[1] - cy) / ry, z = (o[2] - cz) / rz, a = d[0] / rx, b = d[1] / ry, c = d[2] / rz;
      const A = a * a + b * b + c * c, B = x * a + y * b + z * c, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      h.t = (-B + Math.sqrt(D)) / A;
      const n = [(x + h.t * a) / rx, (y + h.t * b) / ry, (z + h.t * c) / rz], len = Math.hypot(n[0], n[1], n[2]) || 1;
      h.n = [n[0] / len, n[1] / len, n[2] / len];
      return true;
    }, mat, pat);
  }
  function ball(p, r, mat, pat) { ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  // 点列に沿って球を並べた管（ひも・手すり・脚）
  function tube(pts, r0, r1, mat, pat) {
    const seg = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
      seg.push(l); total += l;
    }
    const n = Math.max(1, Math.ceil(total / Math.max(0.8, Math.min(r0, r1) * 0.65)));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        let s = total * j / n, i = 0;
        while (i < seg.length - 1 && s > seg[i]) { s -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, s / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    });
  }

  // ---- 仕上げ後に重ねる画面上の描き込み ----
  let over = null;
  function plot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < SZ - 2 && y < SZ - 2) screen[y * SZ + x] = c;
  }
  function put(x, y, c) { plot(mapX(x), mapY(y), c); }
  function putZ(x, y, z, c) {
    x = Math.round(mapX(x)); y = Math.round(mapY(y));
    if (x < 2 || y < 2 || x >= SZ - 2 || y >= SZ - 2) return;
    if (over.c[y * SZ + x] && over.d[y * SZ + x] > z) return;
    screen[y * SZ + x] = c;
  }
  // 3D の細い線（手前の立体には隠れる）
  function wire(p, q, c, lift = 2) {
    const a = proj(p), b = proj(q), n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      putZ(a[0] + (b[0] - a[0]) * k - 0.5, a[1] + (b[1] - a[1]) * k - 0.5, a[2] + (b[2] - a[2]) * k + lift, c);
    }
  }
  function mark(p, c, lift = 3) { const a = proj(p); putZ(a[0] - 0.5, a[1] - 0.5, a[2] + lift, c); }
  // 丸い粒（泡・湯気・しずく）。縁取り付き
  function puff(x, y, r, fill = WHITE, edge = OUT) {
    x = Math.round(mapX(x)); y = Math.round(mapY(y));
    const R = Math.ceil(r) + 1;
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
      const q = Math.hypot(i, j);
      if (q <= r) plot(x + i, y + j, fill);
      else if (q <= r + 0.95 && edge) {
        const k = (y + j) * SZ + x + i;
        if (!screen[k]) plot(x + i, y + j, edge);
      }
    }
  }
  function twinkle(x, y, r, c = WHITE) {
    x = Math.round(mapX(x)); y = Math.round(mapY(y));
    if (r < 0) return;
    plot(x, y, WHITE);
    for (let k = 1; k <= r; k++) { plot(x - k, y, c); plot(x + k, y, c); plot(x, y - k, c); plot(x, y + k, c); }
  }
  // at コマ目に8コマだけ光る
  function flash(t, at, x, y, c) {
    const k = (t - at + LOOP) % LOOP;
    if (k < 8) twinkle(x, y, [0, 1, 2, 3, 3, 2, 1, 0][k], c);
  }

  function compose(L) {
    const near = [-1, 1, -SZ, SZ];
    screen.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      for (let x = 1; x < SZ - 1; x++) {
        const i = y * SZ + x;
        if (L.c[i]) {
          let c = L.c[i];
          for (const s of near) {
            const j = i + s;
            if (L.c[j] && L.id[j] !== L.id[i] && L.d[j] > L.d[i] + (L.h[j] ? 0.7 : 6)) { c = L.ln[j]; break; }
          }
          screen[i] = c;
        } else if (L.c[i - 1] || L.c[i + 1] || L.c[i - SZ] || L.c[i + SZ]) screen[i] = OUT;
      }
    }
  }

  let base = null, work = null;
  const cache = [];
  function renderFrame(t) {
    if (!base) {
      base = layer(); work = layer();
      target = base; xf = null; gid = 0; nid = 0; hardLine = 0;
      still();
    }
    for (const k in base) work[k].set(base[k]);
    target = work; xf = null; gid = 0; nid = 1000; hardLine = 0;
    moving(t);
    compose(work);
    over = work; xf = null;
    effects(t);
    return screen.slice();
  }

  OX = 39; OY = 60;
  const rock = ramp("#8d8296", 0.45), grass = ramp("#5fa548"), stone = ramp("#b6aea6"), wood = ramp("#a8632e"),
    beam = ramp("#5c3424"), roof = ramp("#7a4a8c"), red = ramp("#e03434"), rail = ramp("#cfd4e6"), glass = hex("#2a2b52"), lit = hex("#ffd566");
  function zs(x) { return x < -2 ? 15 : 15 - (x + 2) * 0.62; }
  function still() {
    const turf = (x, y, z, n) => n[2] > 0.4 ? (((x * 7 + y * 13 | 0) % 9 === 0) ? grass[4] : grass) :
      (z > zs(x) - 2.2 ? grass : ((Math.floor(z / 4) + Math.floor((x + y) / 5)) % 3 === 0 ? stone : rock));
    grp(() => {
      box(-21, -13, 0, -2, 13, 15, rock, turf);
      prism("y", -13, 13, [[-2, 0], [21, 0], [21, 0.8], [-2, 15]], rock, turf);
    });
    edged(() => {
      for (let x = 1; x < 20; x += 3.6) tube([[x, -4, zs(x) + 0.8], [x, 8, zs(x) + 0.8]], 0.9, 0.9, beam);
    });
    edged(() => {
      tube([[-2, -2, zs(-2) + 2], [20, -2, zs(20) + 2]], 0.8, 0.8, rail);
      tube([[-2, 6, zs(-2) + 2], [20, 6, zs(20) + 2]], 0.8, 0.8, rail);
    });
    edged(() => {
      box(-20, -11, 15, -1, 9, 21, stone, (x, y, z, n) =>
        (n[2] < 0.5 && ((Math.floor(z / 3) % 2 === 0 && Math.floor((x + y + Math.floor(z / 3) * 2) / 1) % 6 === 0) || Math.floor(z) % 3 === 0)) ? stone[1] : stone);
    });
    edged(() => {
      box(-20, -11, 21, -1, 9, 42, wood, (x, y, z, n) => {
        if (n[0] > 0.5) {
          if (y < -9 || y > 7 || Math.abs(y + 1) < 1 || z > 40) return beam;
          if (y > -7.5 && y < -3 && z > 26 && z < 34) return Math.abs(y + 5.2) < 0.7 || Math.abs(z - 30) < 0.7 ? beam : lit;
          if (y > 1 && y < 5.5 && z < 33) return beam;
          return wood;
        }
        if (x < -18 || x > -3 || z > 40) return beam;
        return Math.floor(x + 40) % 4 === 0 ? wood[1] : wood;
      });
    });
    edged(() => {
      prism("x", -23, 2, [[-14, 42], [12, 42], [-1, 53]], roof, (x, y, z, n) => {
        if (n[0] > 0.5) return z < 44 || Math.abs(y + 1) > (52 - z) * 0.92 ? beam : Math.abs(y + 1) < 1 ? beam : wood;
        return Math.floor(z) % 3 === 0 ? roof[0] : (Math.floor(x + Math.floor(z / 3) * 2 + 60) % 5 === 0 ? roof[1] : roof);
      });
    });
    edged(() => { tube([[-23, -1, 53], [2, -1, 53]], 1.4, 1.4, beam); });
    ell(16, 10, zs(16) + 1.5, 3, 3, 2.4, rock);
    ell(9, -10, zs(9) + 2, 2.6, 2.6, 3, grass);
  }
  function moving(t) {
    const a = t / 24 * TAU;
    edged(() => {
      box(-19, 8, 21, -2, 10, 39, beam, (x, y, z, n) => {
        const dx = x + 10.5, dz = z - 30, r = Math.hypot(dx, dz);
        if (n[1] < 0.5) return beam;
        if (r < 1.6) return lit;
        if (r < 2.8) return red[1];
        if (r > 4.8 && r < 6.8) return dz - dx > 3 ? red[3] : red[2];
        if (r >= 6.8 && r < 7.6) return red[0];
        if (r <= 4.8) {
          let g = (Math.atan2(dz, dx) - a) % (TAU / 5);
          if (g < 0) g += TAU / 5;
          if (Math.min(g, TAU / 5 - g) * r < 0.85) return red[2];
        }
        return Math.abs(dx) > 6.6 || Math.abs(dz) > 7 ? wood : glass;
      });
    });
  }
  function effects(t) {
    wire([-3, 10, 23], [20, 2, zs(20) + 3], OUT, 4);
    for (let k = 0; k < 4; k++) {
      const u = ((t + k * 12) % 48) / 48;
      mark([-3 + u * 23, 10 - u * 8, 23 + (zs(20) - 20) * u], lit, 6);
    }
    flash(t, 4, proj([-6, 10, 34])[0], proj([-6, 10, 34])[1]);
  }
  FZ = 0.791; FX = 38; FY = 36;

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    if (!cache[t]) cache[t] = renderFrame(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mountain_funicular_shed_iso;
},
function(){
const frost_crystal_rapier_iso = (() => {
  // 氷柱のように透き通る細身の雪結晶レイピア　12fps・48コマ
  // 2:1 アイソメ投影（sx = OX + x - y, sy = OY + (x + y) / 2 - z）。
  // 画素ごとに視線(1,1,1)と立体の交点を求め、面の向きで明暗を決める。
  const SZ = 80, LOOP = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const screen = new Uint32Array(img.data.buffer);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hex(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階を作る（影は紫寄り、光は暖色寄り）
  function ramp(h, dk = 0.5) {
    const b = rgb(h), d = [48, 18, 56], l = [255, 249, 230];
    return [mix(b, d, dk), mix(b, d, dk * 0.48), b, mix(b, l, 0.26), mix(b, l, 0.58)].map(pack);
  }
  const OUT = hex("#251728"), WHITE = hex("#fffef8");

  function layer() {
    const n = SZ * SZ;
    return { c: new Uint32Array(n), ln: new Uint32Array(n), d: new Float32Array(n).fill(-1e9), id: new Int16Array(n), h: new Uint8Array(n) };
  }
  let OX = 40, OY = 50;
  // 画面への収め方：設計座標 (FX, FY) を中央に置き、FZ 倍で描く
  let FZ = 1, FX = 40, FY = 40;
  const mapX = x => (x - FX) * FZ + 40, mapY = y => (y - FY) * FZ + 40;
  let target = null, xf = null, gid = 0, nid = 0, hardLine = 0;

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function rotX(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function rotY(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function rotZ(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function app(m, p) {
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];
  }
  function mul(a, b) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]);
    return o;
  }
  // pivot を中心に M で回し、move だけずらして fn 内の部品を描く
  function turn(M, pivot, fn, move = [0, 0, 0]) {
    const old = xf, mp = app(M, pivot);
    let T = [pivot[0] - mp[0] + move[0], pivot[1] - mp[1] + move[1], pivot[2] - mp[2] + move[2]];
    let R = M;
    if (old) { const t = app(old.M, T); T = [t[0] + old.T[0], t[1] + old.T[1], t[2] + old.T[2]]; R = mul(old.M, M); }
    xf = { M: R, T };
    fn();
    xf = old;
  }
  function world(p) {
    if (!xf) return p;
    const q = app(xf.M, p);
    return [q[0] + xf.T[0], q[1] + xf.T[1], q[2] + xf.T[2]];
  }
  function proj(p) { const w = world(p); return [OX + w[0] - w[1], OY + (w[0] + w[1]) / 2 - w[2], w[0] + w[1] + w[2]]; }
  function grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }
  function edged(fn) { const h = hardLine; hardLine = 1; grp(fn); hardLine = h; }

  // 軸ごとの座標の並べ替え：z軸は(x,y,z)、x軸は(y,z,x)、y軸は(x,z,y)
  const PERM = { z: [0, 1, 2], x: [1, 2, 0], y: [0, 2, 1] };

  function raster(center, radius, hit, mat, pat) {
    const L = target, M = xf ? xf.M : null, T = xf ? xf.T : null;
    const id = gid || ++nid;
    const wc = world(center);
    const bx = mapX(OX + wc[0] - wc[1]), by = mapY(OY + (wc[0] + wc[1]) / 2 - wc[2]);
    radius *= FZ;
    const xa = Math.max(2, Math.floor(bx - radius * 1.415 - 1)), xb = Math.min(SZ - 3, Math.ceil(bx + radius * 1.415 + 1));
    const ya = Math.max(2, Math.floor(by - radius * 1.225 - 1)), yb = Math.min(SZ - 3, Math.ceil(by + radius * 1.225 + 1));
    const d = M ? [M[0] + M[3] + M[6], M[1] + M[4] + M[7], M[2] + M[5] + M[8]] : [1, 1, 1];
    const h = { t: 0, n: [0, 0, 1], inner: false };
    const o = [0, 0, 0];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - 40) / FZ + FX - OX, sy = (y + 0.5 - 40) / FZ + FY - OY;
        const X = sy + sx / 2, Y = sy - sx / 2;
        if (M) {
          const ax = X - T[0], ay = Y - T[1], az = -T[2];
          o[0] = M[0] * ax + M[3] * ay + M[6] * az; o[1] = M[1] * ax + M[4] * ay + M[7] * az; o[2] = M[2] * ax + M[5] * ay + M[8] * az;
        } else { o[0] = X; o[1] = Y; o[2] = 0; }
        h.inner = false;
        if (!hit(o, d, h)) continue;
        const i = y * SZ + x, depth = X + Y + 3 * h.t;
        if (depth <= L.d[i]) continue;
        const n = h.n;
        let r = mat;
        if (pat) {
          r = pat(o[0] + d[0] * h.t, o[1] + d[1] * h.t, o[2] + d[2] * h.t, n, h.inner);
          if (r === null) continue;
        }
        let col, line;
        if (typeof r === "number") { col = r; line = mat[0]; }
        else {
          const wn = M ? app(M, n) : n;
          const l = (-0.25 * wn[0] + 0.5 * wn[1] + 0.84 * wn[2]) / Math.hypot(n[0], n[1], n[2]);
          col = r[l > 0.95 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.34 ? 1 : 0];
          line = r[0];
        }
        L.d[i] = depth; L.c[i] = col; L.ln[i] = line; L.id[i] = id; L.h[i] = hardLine;
      }
    }
  }

  // 凸多面体。planes は [nx, ny, nz, d]（nx*x+ny*y+nz*z <= d が内側）
  function solid(planes, center, radius, mat, pat) {
    raster(center, radius, (o, d, h) => {
      let lo = -1e9, hi = 1e9, best = null;
      for (const p of planes) {
        const den = p[0] * d[0] + p[1] * d[1] + p[2] * d[2];
        const num = p[3] - (p[0] * o[0] + p[1] * o[1] + p[2] * o[2]);
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; best = p; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      h.t = hi; h.n = best;
      return true;
    }, mat, pat);
  }
  function box(x0, y0, z0, x1, y1, z1, mat, pat) {
    solid([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]],
      [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat);
  }
  // 凸多角形の押し出し。pts の座標は PERM の前2軸、w0..w1 は軸方向
  function prism(axis, w0, w1, pts, mat, pat) {
    const P = PERM[axis], planes = [];
    let cu = 0, cv = 0;
    for (const p of pts) { cu += p[0] / pts.length; cv += p[1] / pts.length; }
    let rad = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      rad = Math.max(rad, Math.hypot(a[0] - cu, a[1] - cv));
      let nu = b[1] - a[1], nv = a[0] - b[0];
      const len = Math.hypot(nu, nv);
      if (len < 1e-6) continue;
      nu /= len; nv /= len;
      if (nu * (cu - a[0]) + nv * (cv - a[1]) > 0) { nu = -nu; nv = -nv; }
      const pl = [0, 0, 0, nu * a[0] + nv * a[1]];
      pl[P[0]] = nu; pl[P[1]] = nv;
      planes.push(pl);
    }
    const hi = [0, 0, 0, w1], lo = [0, 0, 0, -w0];
    hi[P[2]] = 1; lo[P[2]] = -1;
    planes.push(hi, lo);
    const c = [0, 0, 0];
    c[P[0]] = cu; c[P[1]] = cv; c[P[2]] = (w0 + w1) / 2;
    solid(planes, c, Math.hypot(rad, (w1 - w0) / 2), mat, pat);
  }
  // 円柱・円すい台。(cu,cv) は軸に垂直な中心、w0→w1 で半径 r0→r1
  function cyl(axis, cu, cv, w0, w1, r0, r1, mat, pat) {
    const P = PERM[axis], k = (r1 - r0) / (w1 - w0), c = [0, 0, 0];
    c[P[0]] = cu; c[P[1]] = cv; c[P[2]] = (w0 + w1) / 2;
    raster(c, Math.hypot(Math.max(r0, r1), (w1 - w0) / 2), (o, d, h) => {
      const u = o[P[0]] - cu, v = o[P[1]] - cv, w = o[P[2]], du = d[P[0]], dv = d[P[1]], dw = d[P[2]];
      const rw = r0 + k * (w - w0);
      const A = du * du + dv * dv - k * k * dw * dw, B = u * du + v * dv - k * dw * rw, C = u * u + v * v - rw * rw;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-7) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const q = Math.sqrt(D);
        sa = (-B - q) / A; sb = (-B + q) / A;
        if (sa > sb) { const s = sa; sa = sb; sb = s; }
      } else if (C > 0) return false;
      let za = -1e9, zb = 1e9, cap = 0;
      if (Math.abs(dw) > 1e-7) {
        za = (w0 - w) / dw; zb = (w1 - w) / dw; cap = dw > 0 ? 1 : -1;
        if (za > zb) { const s = za; za = zb; zb = s; }
      } else if (w < w0 || w > w1) return false;
      const lo = Math.max(sa, za), hi = Math.min(sb, zb);
      if (hi < lo) return false;
      h.t = hi;
      const n = [0, 0, 0];
      if (zb <= sb) n[P[2]] = cap;
      else {
        const pu = u + hi * du, pv = v + hi * dv, r = r0 + k * (w + hi * dw - w0), len = Math.hypot(pu, pv) || 1;
        n[P[0]] = pu / len; n[P[1]] = pv / len; n[P[2]] = -k * r / len;
      }
      h.n = n;
      return true;
    }, mat, pat);
  }
  // 上が開いた器。wall は壁の厚み、floor は中身の上面の高さ（null なら底抜け）
  function cup(cx, cy, z0, z1, r0, r1, wall, floor, mat, pat) {
    const k = (r1 - r0) / (z1 - z0);
    raster([cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), (o, d, h) => {
      const u = o[0] - cx, v = o[1] - cy, w = o[2], du = d[0], dv = d[1], dw = d[2];
      function roots(off) {
        const rw = r0 + k * (w - z0) - off;
        const A = du * du + dv * dv - k * k * dw * dw, B = u * du + v * dv - k * dw * rw, C = u * u + v * v - rw * rw;
        const D = B * B - A * C;
        if (D < 0 || A < 1e-7) return null;
        const q = Math.sqrt(D);
        return [(-B - q) / A, (-B + q) / A];
      }
      const outer = roots(0);
      if (!outer) return false;
      const za = (z0 - w) / dw, zb = (z1 - w) / dw;
      const lo = Math.max(outer[0], za), hi = Math.min(outer[1], zb);
      if (hi < lo) return false;
      if (outer[1] < zb) {
        const pu = u + hi * du, pv = v + hi * dv, len = Math.hypot(pu, pv) || 1;
        h.t = hi; h.n = [pu / len, pv / len, -k];
        return true;
      }
      const pu = u + zb * du, pv = v + zb * dv, ri = r1 - wall;
      if (pu * pu + pv * pv >= ri * ri) { h.t = zb; h.n = [0, 0, 1]; return true; }
      const inner = roots(wall);
      if (!inner) return false;
      h.inner = true;
      const sw = inner[0];
      if (floor !== null) {
        const sf = (floor - w) / dw;
        if (sf >= sw) { h.t = sf; h.n = [0, 0, 1]; return true; }
      } else if (w + sw * dw < z0) return false;
      const qu = u + sw * du, qv = v + sw * dv, len = Math.hypot(qu, qv) || 1;
      h.t = sw; h.n = [-qu / len, -qv / len, 0.2];
      return true;
    }, mat, pat);
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    raster([cx, cy, cz], Math.max(rx, ry, rz), (o, d, h) => {
      const x = (o[0] - cx) / rx, y = (o[1] - cy) / ry, z = (o[2] - cz) / rz, a = d[0] / rx, b = d[1] / ry, c = d[2] / rz;
      const A = a * a + b * b + c * c, B = x * a + y * b + z * c, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      h.t = (-B + Math.sqrt(D)) / A;
      const n = [(x + h.t * a) / rx, (y + h.t * b) / ry, (z + h.t * c) / rz], len = Math.hypot(n[0], n[1], n[2]) || 1;
      h.n = [n[0] / len, n[1] / len, n[2] / len];
      return true;
    }, mat, pat);
  }
  function ball(p, r, mat, pat) { ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  // 点列に沿って球を並べた管（ひも・手すり・脚）
  function tube(pts, r0, r1, mat, pat) {
    const seg = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
      seg.push(l); total += l;
    }
    const n = Math.max(1, Math.ceil(total / Math.max(0.8, Math.min(r0, r1) * 0.65)));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        let s = total * j / n, i = 0;
        while (i < seg.length - 1 && s > seg[i]) { s -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, s / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    });
  }

  // ---- 仕上げ後に重ねる画面上の描き込み ----
  let over = null;
  function plot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < SZ - 2 && y < SZ - 2) screen[y * SZ + x] = c;
  }
  function put(x, y, c) { plot(mapX(x), mapY(y), c); }
  function putZ(x, y, z, c) {
    x = Math.round(mapX(x)); y = Math.round(mapY(y));
    if (x < 2 || y < 2 || x >= SZ - 2 || y >= SZ - 2) return;
    if (over.c[y * SZ + x] && over.d[y * SZ + x] > z) return;
    screen[y * SZ + x] = c;
  }
  // 3D の細い線（手前の立体には隠れる）
  function wire(p, q, c, lift = 2) {
    const a = proj(p), b = proj(q), n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      putZ(a[0] + (b[0] - a[0]) * k - 0.5, a[1] + (b[1] - a[1]) * k - 0.5, a[2] + (b[2] - a[2]) * k + lift, c);
    }
  }
  function mark(p, c, lift = 3) { const a = proj(p); putZ(a[0] - 0.5, a[1] - 0.5, a[2] + lift, c); }
  // 丸い粒（泡・湯気・しずく）。縁取り付き
  function puff(x, y, r, fill = WHITE, edge = OUT) {
    x = Math.round(mapX(x)); y = Math.round(mapY(y));
    const R = Math.ceil(r) + 1;
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
      const q = Math.hypot(i, j);
      if (q <= r) plot(x + i, y + j, fill);
      else if (q <= r + 0.95 && edge) {
        const k = (y + j) * SZ + x + i;
        if (!screen[k]) plot(x + i, y + j, edge);
      }
    }
  }
  function twinkle(x, y, r, c = WHITE) {
    x = Math.round(mapX(x)); y = Math.round(mapY(y));
    if (r < 0) return;
    plot(x, y, WHITE);
    for (let k = 1; k <= r; k++) { plot(x - k, y, c); plot(x + k, y, c); plot(x, y - k, c); plot(x, y + k, c); }
  }
  // at コマ目に8コマだけ光る
  function flash(t, at, x, y, c) {
    const k = (t - at + LOOP) % LOOP;
    if (k < 8) twinkle(x, y, [0, 1, 2, 3, 3, 2, 1, 0][k], c);
  }

  function compose(L) {
    const near = [-1, 1, -SZ, SZ];
    screen.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      for (let x = 1; x < SZ - 1; x++) {
        const i = y * SZ + x;
        if (L.c[i]) {
          let c = L.c[i];
          for (const s of near) {
            const j = i + s;
            if (L.c[j] && L.id[j] !== L.id[i] && L.d[j] > L.d[i] + (L.h[j] ? 0.7 : 6)) { c = L.ln[j]; break; }
          }
          screen[i] = c;
        } else if (L.c[i - 1] || L.c[i + 1] || L.c[i - SZ] || L.c[i + SZ]) screen[i] = OUT;
      }
    }
  }

  let base = null, work = null;
  const cache = [];
  function renderFrame(t) {
    if (!base) {
      base = layer(); work = layer();
      target = base; xf = null; gid = 0; nid = 0; hardLine = 0;
      still();
    }
    for (const k in base) work[k].set(base[k]);
    target = work; xf = null; gid = 0; nid = 1000; hardLine = 0;
    moving(t);
    compose(work);
    over = work; xf = null;
    effects(t);
    return screen.slice();
  }

  OX = 40; OY = 46;
  const ice = ramp("#66cdf2", 0.45), silver = ramp("#d5def2", 0.45), wrap = ramp("#3d5fb0"), gem = ramp("#38a8ff");
  const G = [-6, 15, 6], D = [0.0, -0.86, 0.5], U = [-0.4, 0.46, 0.79];
  function at(s, a = 0, b = 0) {
    return [G[0] + D[0] * s + U[0] * a + 0.92 * b, G[1] + D[1] * s + U[1] * a + 0.2 * b, G[2] + D[2] * s + U[2] * a + 0.34 * b];
  }
  function face(u, v) { const g = at(0); return [g[0] + 0.707 * u - 0.408 * v + 2, g[1] - 0.707 * u - 0.408 * v + 2, g[2] + 0.816 * v + 2]; }
  function still() {
    edged(() => {
      tube([at(2), at(24)], 2.7, 2.1, ice);
      tube([at(24), at(40)], 2.1, 1.3, ice);
      tube([at(40), at(48)], 1.3, 0.5, ice);
    });
    edged(() => { tube([at(-1), at(-14)], 2.2, 2.2, wrap, (x, y, z) => (Math.floor((y - z) * 0.55 + 60) % 2 ? wrap : silver)); });
    edged(() => { ball(at(-17), 3.6, silver); });
    ball(at(-17, 0, 2.6), 1.6, gem);
    edged(() => {
      for (let k = 0; k < 6; k++) {
        const g = k * TAU / 6 + 0.25, c = Math.cos(g), s = Math.sin(g);
        const P = (r, w = 0) => face(c * r - s * w, s * r + c * w);
        tube([face(0, 0), P(13)], 1.3, 0.9, silver);
        tube([P(8, 0), P(11, 3.6)], 0.9, 0.8, silver);
        tube([P(8, 0), P(11, -3.6)], 0.9, 0.8, silver);
        ball(P(13.5), 1.4, ice);
      }
    });
    edged(() => {
      const ring = [];
      for (let k = 0; k <= 16; k++) { const g = k / 16 * TAU; ring.push(face(Math.cos(g) * 7, Math.sin(g) * 7)); }
      tube(ring, 0.9, 0.9, silver);
    });
    edged(() => { tube([at(0, 8, 2), at(-7, 11, 3), at(-13, 7, 2), at(-16, 2, 0)], 1.1, 1, silver); });
    edged(() => { ball(face(0, 0), 3.4, gem); });
  }
  function moving(t) {}
  function effects(t) {
    for (let s = 4; s < 46; s += 1) {
      const p = proj(at(s));
      const k = (s - t * 2 + 96) % 48;
      putZ(p[0] - 1, p[1] - 1, p[2] + 5, k < 5 ? WHITE : ice[3]);
      if (k < 3) putZ(p[0], p[1], p[2] + 5, WHITE);
    }
    const tip = proj(at(48));
    for (let k = 0; k < 8; k++) {
      const u = ((t + k * 6) % 48) / 48;
      const x = tip[0] - 3 - u * (4 + (k * 7) % 19) + Math.sin(u * TAU + k) * 2, y = tip[1] + u * (22 + (k * 5) % 13);
      if (k % 3 === 0) twinkle(x, y, u < 0.7 ? 2 : 1, ice[3]);
      else { put(x, y, WHITE); put(x + 1, y, ice[2]); put(x, y + 1, ice[1]); }
    }
    flash(t, 2, tip[0] - 1, tip[1] + 1, ice[3]);
    flash(t, 26, proj(face(0, 13))[0], proj(face(0, 13))[1], ice[3]);
  }
  FZ = 0.971; FX = 32; FY = 30;

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    if (!cache[t]) cache[t] = renderFrame(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return frost_crystal_rapier_iso;
},
function(){
const fire_rainbow_horizon_arc_iso = (() => {
  // 雲の下に炎のような七色帯が燃える環水平アーク　12fps・48コマ
  // 2:1 アイソメ投影（sx = OX + x - y, sy = OY + (x + y) / 2 - z）。
  // 画素ごとに視線(1,1,1)と立体の交点を求め、面の向きで明暗を決める。
  const SZ = 80, LOOP = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const screen = new Uint32Array(img.data.buffer);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hex(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階を作る（影は紫寄り、光は暖色寄り）
  function ramp(h, dk = 0.5) {
    const b = rgb(h), d = [48, 18, 56], l = [255, 249, 230];
    return [mix(b, d, dk), mix(b, d, dk * 0.48), b, mix(b, l, 0.26), mix(b, l, 0.58)].map(pack);
  }
  const OUT = hex("#251728"), WHITE = hex("#fffef8");

  function layer() {
    const n = SZ * SZ;
    return { c: new Uint32Array(n), ln: new Uint32Array(n), d: new Float32Array(n).fill(-1e9), id: new Int16Array(n), h: new Uint8Array(n) };
  }
  let OX = 40, OY = 50;
  // 画面への収め方：設計座標 (FX, FY) を中央に置き、FZ 倍で描く
  let FZ = 1, FX = 40, FY = 40;
  const mapX = x => (x - FX) * FZ + 40, mapY = y => (y - FY) * FZ + 40;
  let target = null, xf = null, gid = 0, nid = 0, hardLine = 0;

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function rotX(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function rotY(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function rotZ(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function app(m, p) {
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];
  }
  function mul(a, b) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]);
    return o;
  }
  // pivot を中心に M で回し、move だけずらして fn 内の部品を描く
  function turn(M, pivot, fn, move = [0, 0, 0]) {
    const old = xf, mp = app(M, pivot);
    let T = [pivot[0] - mp[0] + move[0], pivot[1] - mp[1] + move[1], pivot[2] - mp[2] + move[2]];
    let R = M;
    if (old) { const t = app(old.M, T); T = [t[0] + old.T[0], t[1] + old.T[1], t[2] + old.T[2]]; R = mul(old.M, M); }
    xf = { M: R, T };
    fn();
    xf = old;
  }
  function world(p) {
    if (!xf) return p;
    const q = app(xf.M, p);
    return [q[0] + xf.T[0], q[1] + xf.T[1], q[2] + xf.T[2]];
  }
  function proj(p) { const w = world(p); return [OX + w[0] - w[1], OY + (w[0] + w[1]) / 2 - w[2], w[0] + w[1] + w[2]]; }
  function grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }
  function edged(fn) { const h = hardLine; hardLine = 1; grp(fn); hardLine = h; }

  // 軸ごとの座標の並べ替え：z軸は(x,y,z)、x軸は(y,z,x)、y軸は(x,z,y)
  const PERM = { z: [0, 1, 2], x: [1, 2, 0], y: [0, 2, 1] };

  function raster(center, radius, hit, mat, pat) {
    const L = target, M = xf ? xf.M : null, T = xf ? xf.T : null;
    const id = gid || ++nid;
    const wc = world(center);
    const bx = mapX(OX + wc[0] - wc[1]), by = mapY(OY + (wc[0] + wc[1]) / 2 - wc[2]);
    radius *= FZ;
    const xa = Math.max(2, Math.floor(bx - radius * 1.415 - 1)), xb = Math.min(SZ - 3, Math.ceil(bx + radius * 1.415 + 1));
    const ya = Math.max(2, Math.floor(by - radius * 1.225 - 1)), yb = Math.min(SZ - 3, Math.ceil(by + radius * 1.225 + 1));
    const d = M ? [M[0] + M[3] + M[6], M[1] + M[4] + M[7], M[2] + M[5] + M[8]] : [1, 1, 1];
    const h = { t: 0, n: [0, 0, 1], inner: false };
    const o = [0, 0, 0];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - 40) / FZ + FX - OX, sy = (y + 0.5 - 40) / FZ + FY - OY;
        const X = sy + sx / 2, Y = sy - sx / 2;
        if (M) {
          const ax = X - T[0], ay = Y - T[1], az = -T[2];
          o[0] = M[0] * ax + M[3] * ay + M[6] * az; o[1] = M[1] * ax + M[4] * ay + M[7] * az; o[2] = M[2] * ax + M[5] * ay + M[8] * az;
        } else { o[0] = X; o[1] = Y; o[2] = 0; }
        h.inner = false;
        if (!hit(o, d, h)) continue;
        const i = y * SZ + x, depth = X + Y + 3 * h.t;
        if (depth <= L.d[i]) continue;
        const n = h.n;
        let r = mat;
        if (pat) {
          r = pat(o[0] + d[0] * h.t, o[1] + d[1] * h.t, o[2] + d[2] * h.t, n, h.inner);
          if (r === null) continue;
        }
        let col, line;
        if (typeof r === "number") { col = r; line = mat[0]; }
        else {
          const wn = M ? app(M, n) : n;
          const l = (-0.25 * wn[0] + 0.5 * wn[1] + 0.84 * wn[2]) / Math.hypot(n[0], n[1], n[2]);
          col = r[l > 0.95 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.34 ? 1 : 0];
          line = r[0];
        }
        L.d[i] = depth; L.c[i] = col; L.ln[i] = line; L.id[i] = id; L.h[i] = hardLine;
      }
    }
  }

  // 凸多面体。planes は [nx, ny, nz, d]（nx*x+ny*y+nz*z <= d が内側）
  function solid(planes, center, radius, mat, pat) {
    raster(center, radius, (o, d, h) => {
      let lo = -1e9, hi = 1e9, best = null;
      for (const p of planes) {
        const den = p[0] * d[0] + p[1] * d[1] + p[2] * d[2];
        const num = p[3] - (p[0] * o[0] + p[1] * o[1] + p[2] * o[2]);
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; best = p; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      h.t = hi; h.n = best;
      return true;
    }, mat, pat);
  }
  function box(x0, y0, z0, x1, y1, z1, mat, pat) {
    solid([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]],
      [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat);
  }
  // 凸多角形の押し出し。pts の座標は PERM の前2軸、w0..w1 は軸方向
  function prism(axis, w0, w1, pts, mat, pat) {
    const P = PERM[axis], planes = [];
    let cu = 0, cv = 0;
    for (const p of pts) { cu += p[0] / pts.length; cv += p[1] / pts.length; }
    let rad = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      rad = Math.max(rad, Math.hypot(a[0] - cu, a[1] - cv));
      let nu = b[1] - a[1], nv = a[0] - b[0];
      const len = Math.hypot(nu, nv);
      if (len < 1e-6) continue;
      nu /= len; nv /= len;
      if (nu * (cu - a[0]) + nv * (cv - a[1]) > 0) { nu = -nu; nv = -nv; }
      const pl = [0, 0, 0, nu * a[0] + nv * a[1]];
      pl[P[0]] = nu; pl[P[1]] = nv;
      planes.push(pl);
    }
    const hi = [0, 0, 0, w1], lo = [0, 0, 0, -w0];
    hi[P[2]] = 1; lo[P[2]] = -1;
    planes.push(hi, lo);
    const c = [0, 0, 0];
    c[P[0]] = cu; c[P[1]] = cv; c[P[2]] = (w0 + w1) / 2;
    solid(planes, c, Math.hypot(rad, (w1 - w0) / 2), mat, pat);
  }
  // 円柱・円すい台。(cu,cv) は軸に垂直な中心、w0→w1 で半径 r0→r1
  function cyl(axis, cu, cv, w0, w1, r0, r1, mat, pat) {
    const P = PERM[axis], k = (r1 - r0) / (w1 - w0), c = [0, 0, 0];
    c[P[0]] = cu; c[P[1]] = cv; c[P[2]] = (w0 + w1) / 2;
    raster(c, Math.hypot(Math.max(r0, r1), (w1 - w0) / 2), (o, d, h) => {
      const u = o[P[0]] - cu, v = o[P[1]] - cv, w = o[P[2]], du = d[P[0]], dv = d[P[1]], dw = d[P[2]];
      const rw = r0 + k * (w - w0);
      const A = du * du + dv * dv - k * k * dw * dw, B = u * du + v * dv - k * dw * rw, C = u * u + v * v - rw * rw;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-7) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const q = Math.sqrt(D);
        sa = (-B - q) / A; sb = (-B + q) / A;
        if (sa > sb) { const s = sa; sa = sb; sb = s; }
      } else if (C > 0) return false;
      let za = -1e9, zb = 1e9, cap = 0;
      if (Math.abs(dw) > 1e-7) {
        za = (w0 - w) / dw; zb = (w1 - w) / dw; cap = dw > 0 ? 1 : -1;
        if (za > zb) { const s = za; za = zb; zb = s; }
      } else if (w < w0 || w > w1) return false;
      const lo = Math.max(sa, za), hi = Math.min(sb, zb);
      if (hi < lo) return false;
      h.t = hi;
      const n = [0, 0, 0];
      if (zb <= sb) n[P[2]] = cap;
      else {
        const pu = u + hi * du, pv = v + hi * dv, r = r0 + k * (w + hi * dw - w0), len = Math.hypot(pu, pv) || 1;
        n[P[0]] = pu / len; n[P[1]] = pv / len; n[P[2]] = -k * r / len;
      }
      h.n = n;
      return true;
    }, mat, pat);
  }
  // 上が開いた器。wall は壁の厚み、floor は中身の上面の高さ（null なら底抜け）
  function cup(cx, cy, z0, z1, r0, r1, wall, floor, mat, pat) {
    const k = (r1 - r0) / (z1 - z0);
    raster([cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), (o, d, h) => {
      const u = o[0] - cx, v = o[1] - cy, w = o[2], du = d[0], dv = d[1], dw = d[2];
      function roots(off) {
        const rw = r0 + k * (w - z0) - off;
        const A = du * du + dv * dv - k * k * dw * dw, B = u * du + v * dv - k * dw * rw, C = u * u + v * v - rw * rw;
        const D = B * B - A * C;
        if (D < 0 || A < 1e-7) return null;
        const q = Math.sqrt(D);
        return [(-B - q) / A, (-B + q) / A];
      }
      const outer = roots(0);
      if (!outer) return false;
      const za = (z0 - w) / dw, zb = (z1 - w) / dw;
      const lo = Math.max(outer[0], za), hi = Math.min(outer[1], zb);
      if (hi < lo) return false;
      if (outer[1] < zb) {
        const pu = u + hi * du, pv = v + hi * dv, len = Math.hypot(pu, pv) || 1;
        h.t = hi; h.n = [pu / len, pv / len, -k];
        return true;
      }
      const pu = u + zb * du, pv = v + zb * dv, ri = r1 - wall;
      if (pu * pu + pv * pv >= ri * ri) { h.t = zb; h.n = [0, 0, 1]; return true; }
      const inner = roots(wall);
      if (!inner) return false;
      h.inner = true;
      const sw = inner[0];
      if (floor !== null) {
        const sf = (floor - w) / dw;
        if (sf >= sw) { h.t = sf; h.n = [0, 0, 1]; return true; }
      } else if (w + sw * dw < z0) return false;
      const qu = u + sw * du, qv = v + sw * dv, len = Math.hypot(qu, qv) || 1;
      h.t = sw; h.n = [-qu / len, -qv / len, 0.2];
      return true;
    }, mat, pat);
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    raster([cx, cy, cz], Math.max(rx, ry, rz), (o, d, h) => {
      const x = (o[0] - cx) / rx, y = (o[1] - cy) / ry, z = (o[2] - cz) / rz, a = d[0] / rx, b = d[1] / ry, c = d[2] / rz;
      const A = a * a + b * b + c * c, B = x * a + y * b + z * c, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      h.t = (-B + Math.sqrt(D)) / A;
      const n = [(x + h.t * a) / rx, (y + h.t * b) / ry, (z + h.t * c) / rz], len = Math.hypot(n[0], n[1], n[2]) || 1;
      h.n = [n[0] / len, n[1] / len, n[2] / len];
      return true;
    }, mat, pat);
  }
  function ball(p, r, mat, pat) { ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  // 点列に沿って球を並べた管（ひも・手すり・脚）
  function tube(pts, r0, r1, mat, pat) {
    const seg = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
      seg.push(l); total += l;
    }
    const n = Math.max(1, Math.ceil(total / Math.max(0.8, Math.min(r0, r1) * 0.65)));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        let s = total * j / n, i = 0;
        while (i < seg.length - 1 && s > seg[i]) { s -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, s / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    });
  }

  // ---- 仕上げ後に重ねる画面上の描き込み ----
  let over = null;
  function plot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < SZ - 2 && y < SZ - 2) screen[y * SZ + x] = c;
  }
  function put(x, y, c) { plot(mapX(x), mapY(y), c); }
  function putZ(x, y, z, c) {
    x = Math.round(mapX(x)); y = Math.round(mapY(y));
    if (x < 2 || y < 2 || x >= SZ - 2 || y >= SZ - 2) return;
    if (over.c[y * SZ + x] && over.d[y * SZ + x] > z) return;
    screen[y * SZ + x] = c;
  }
  // 3D の細い線（手前の立体には隠れる）
  function wire(p, q, c, lift = 2) {
    const a = proj(p), b = proj(q), n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      putZ(a[0] + (b[0] - a[0]) * k - 0.5, a[1] + (b[1] - a[1]) * k - 0.5, a[2] + (b[2] - a[2]) * k + lift, c);
    }
  }
  function mark(p, c, lift = 3) { const a = proj(p); putZ(a[0] - 0.5, a[1] - 0.5, a[2] + lift, c); }
  // 丸い粒（泡・湯気・しずく）。縁取り付き
  function puff(x, y, r, fill = WHITE, edge = OUT) {
    x = Math.round(mapX(x)); y = Math.round(mapY(y));
    const R = Math.ceil(r) + 1;
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
      const q = Math.hypot(i, j);
      if (q <= r) plot(x + i, y + j, fill);
      else if (q <= r + 0.95 && edge) {
        const k = (y + j) * SZ + x + i;
        if (!screen[k]) plot(x + i, y + j, edge);
      }
    }
  }
  function twinkle(x, y, r, c = WHITE) {
    x = Math.round(mapX(x)); y = Math.round(mapY(y));
    if (r < 0) return;
    plot(x, y, WHITE);
    for (let k = 1; k <= r; k++) { plot(x - k, y, c); plot(x + k, y, c); plot(x, y - k, c); plot(x, y + k, c); }
  }
  // at コマ目に8コマだけ光る
  function flash(t, at, x, y, c) {
    const k = (t - at + LOOP) % LOOP;
    if (k < 8) twinkle(x, y, [0, 1, 2, 3, 3, 2, 1, 0][k], c);
  }

  function compose(L) {
    const near = [-1, 1, -SZ, SZ];
    screen.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      for (let x = 1; x < SZ - 1; x++) {
        const i = y * SZ + x;
        if (L.c[i]) {
          let c = L.c[i];
          for (const s of near) {
            const j = i + s;
            if (L.c[j] && L.id[j] !== L.id[i] && L.d[j] > L.d[i] + (L.h[j] ? 0.7 : 6)) { c = L.ln[j]; break; }
          }
          screen[i] = c;
        } else if (L.c[i - 1] || L.c[i + 1] || L.c[i - SZ] || L.c[i + SZ]) screen[i] = OUT;
      }
    }
  }

  let base = null, work = null;
  const cache = [];
  function renderFrame(t) {
    if (!base) {
      base = layer(); work = layer();
      target = base; xf = null; gid = 0; nid = 0; hardLine = 0;
      still();
    }
    for (const k in base) work[k].set(base[k]);
    target = work; xf = null; gid = 0; nid = 1000; hardLine = 0;
    moving(t);
    compose(work);
    over = work; xf = null;
    effects(t);
    return screen.slice();
  }

  OX = 40; OY = 52;
  const cloud = ramp("#eef2ff", 0.3), shade = ramp("#c9d2f2", 0.35);
  const bands = ["#f0303c", "#ff8a1f", "#ffd92e", "#43cf5a", "#2f9df0", "#6a55d8"].map(h => ramp(h, 0.35));
  function still() {}
  function moving(t) {
    const a = t / 48 * TAU;
    grp(() => {
      for (let i = -15; i <= 15; i += 1) {
        const x = i * 1.55, y = -x * 0.999;
        const arch = 27 - (i * i) * 0.028;
        const jag = Math.sin(i * 1.7 + a * 3) * 2.4 + Math.sin(i * 0.83 - a * 2) * 2.2 + ((i * 5 % 7 + 7) % 7) * 0.6;
        const lo = arch - 20 - jag + Math.abs(i) * 0.16;
        box(x - 1.3, y - 1.3, lo, x + 1.3, y + 1.3, arch + 3, bands[0], (px, py, z, n) => {
          const q = (arch - z) / (arch - lo) + Math.sin(i * 0.7 + z * 0.35 - a * 4) * 0.055;
          const k = Math.max(0, Math.min(5, Math.floor(q * 6)));
          const glow = Math.sin(i * 0.9 + z * 0.55 + a * 6);
          return glow > 0.88 ? bands[k][4] : glow > 0.3 ? bands[k][3] : glow < -0.75 ? bands[k][1] : bands[k][2];
        });
      }
    });
    const dr = Math.sin(a) * 1.2;
    grp(() => {
      const puffs = [[-22, 30, 8, 6], [-15, 33, 10, 8], [-5, 37, 12, 11], [6, 36, 11, 10], [15, 32, 10, 8], [23, 30, 7, 5], [0, 31, 13, 7]];
      for (let k = 0; k < puffs.length; k++) {
        const [sx, z, r, rz] = puffs[k], x = (sx + dr * (k % 2 ? 1 : -1)) / 2 + 2;
        ell(x, -x + 4, z + Math.sin(a + k) * 0.6, r * 0.8, r * 0.8, rz * 0.82, k > 4 ? shade : cloud);
      }
    });
  }
  function effects(t) {
    for (let k = 0; k < 3; k++) {
      const x = 14 + k * 18 + Math.sin(t / 48 * TAU + k) * 3;
      for (let i = 0; i < 9; i++) put(x + i, 8 + k * 2 - (i > 5 ? 1 : 0), i < 3 ? shade[3] : cloud[3]);
    }
    for (let k = 0; k < 6; k++) flash(t, k * 8, 12 + (k * 23) % 56, 34 + (k * 11) % 24);
  }
  FZ = 0.667; FX = 40; FY = 34;

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    if (!cache[t]) cache[t] = renderFrame(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fire_rainbow_horizon_arc_iso;
},
function(){
const sailmaker_palm_thimble_iso = (() => {
  // 手のひらに巻いて厚帆を縫う革の帆縫い当て　12fps・48コマ
  // 2:1 アイソメ投影（sx = OX + x - y, sy = OY + (x + y) / 2 - z）。
  // 画素ごとに視線(1,1,1)と立体の交点を求め、面の向きで明暗を決める。
  const SZ = 80, LOOP = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const screen = new Uint32Array(img.data.buffer);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hex(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階を作る（影は紫寄り、光は暖色寄り）
  function ramp(h, dk = 0.5) {
    const b = rgb(h), d = [48, 18, 56], l = [255, 249, 230];
    return [mix(b, d, dk), mix(b, d, dk * 0.48), b, mix(b, l, 0.26), mix(b, l, 0.58)].map(pack);
  }
  const OUT = hex("#251728"), WHITE = hex("#fffef8");

  function layer() {
    const n = SZ * SZ;
    return { c: new Uint32Array(n), ln: new Uint32Array(n), d: new Float32Array(n).fill(-1e9), id: new Int16Array(n), h: new Uint8Array(n) };
  }
  let OX = 40, OY = 50;
  // 画面への収め方：設計座標 (FX, FY) を中央に置き、FZ 倍で描く
  let FZ = 1, FX = 40, FY = 40;
  const mapX = x => (x - FX) * FZ + 40, mapY = y => (y - FY) * FZ + 40;
  let target = null, xf = null, gid = 0, nid = 0, hardLine = 0;

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function rotX(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function rotY(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function rotZ(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function app(m, p) {
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];
  }
  function mul(a, b) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]);
    return o;
  }
  // pivot を中心に M で回し、move だけずらして fn 内の部品を描く
  function turn(M, pivot, fn, move = [0, 0, 0]) {
    const old = xf, mp = app(M, pivot);
    let T = [pivot[0] - mp[0] + move[0], pivot[1] - mp[1] + move[1], pivot[2] - mp[2] + move[2]];
    let R = M;
    if (old) { const t = app(old.M, T); T = [t[0] + old.T[0], t[1] + old.T[1], t[2] + old.T[2]]; R = mul(old.M, M); }
    xf = { M: R, T };
    fn();
    xf = old;
  }
  function world(p) {
    if (!xf) return p;
    const q = app(xf.M, p);
    return [q[0] + xf.T[0], q[1] + xf.T[1], q[2] + xf.T[2]];
  }
  function proj(p) { const w = world(p); return [OX + w[0] - w[1], OY + (w[0] + w[1]) / 2 - w[2], w[0] + w[1] + w[2]]; }
  function grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }
  function edged(fn) { const h = hardLine; hardLine = 1; grp(fn); hardLine = h; }

  // 軸ごとの座標の並べ替え：z軸は(x,y,z)、x軸は(y,z,x)、y軸は(x,z,y)
  const PERM = { z: [0, 1, 2], x: [1, 2, 0], y: [0, 2, 1] };

  function raster(center, radius, hit, mat, pat) {
    const L = target, M = xf ? xf.M : null, T = xf ? xf.T : null;
    const id = gid || ++nid;
    const wc = world(center);
    const bx = mapX(OX + wc[0] - wc[1]), by = mapY(OY + (wc[0] + wc[1]) / 2 - wc[2]);
    radius *= FZ;
    const xa = Math.max(2, Math.floor(bx - radius * 1.415 - 1)), xb = Math.min(SZ - 3, Math.ceil(bx + radius * 1.415 + 1));
    const ya = Math.max(2, Math.floor(by - radius * 1.225 - 1)), yb = Math.min(SZ - 3, Math.ceil(by + radius * 1.225 + 1));
    const d = M ? [M[0] + M[3] + M[6], M[1] + M[4] + M[7], M[2] + M[5] + M[8]] : [1, 1, 1];
    const h = { t: 0, n: [0, 0, 1], inner: false };
    const o = [0, 0, 0];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - 40) / FZ + FX - OX, sy = (y + 0.5 - 40) / FZ + FY - OY;
        const X = sy + sx / 2, Y = sy - sx / 2;
        if (M) {
          const ax = X - T[0], ay = Y - T[1], az = -T[2];
          o[0] = M[0] * ax + M[3] * ay + M[6] * az; o[1] = M[1] * ax + M[4] * ay + M[7] * az; o[2] = M[2] * ax + M[5] * ay + M[8] * az;
        } else { o[0] = X; o[1] = Y; o[2] = 0; }
        h.inner = false;
        if (!hit(o, d, h)) continue;
        const i = y * SZ + x, depth = X + Y + 3 * h.t;
        if (depth <= L.d[i]) continue;
        const n = h.n;
        let r = mat;
        if (pat) {
          r = pat(o[0] + d[0] * h.t, o[1] + d[1] * h.t, o[2] + d[2] * h.t, n, h.inner);
          if (r === null) continue;
        }
        let col, line;
        if (typeof r === "number") { col = r; line = mat[0]; }
        else {
          const wn = M ? app(M, n) : n;
          const l = (-0.25 * wn[0] + 0.5 * wn[1] + 0.84 * wn[2]) / Math.hypot(n[0], n[1], n[2]);
          col = r[l > 0.95 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.34 ? 1 : 0];
          line = r[0];
        }
        L.d[i] = depth; L.c[i] = col; L.ln[i] = line; L.id[i] = id; L.h[i] = hardLine;
      }
    }
  }

  // 凸多面体。planes は [nx, ny, nz, d]（nx*x+ny*y+nz*z <= d が内側）
  function solid(planes, center, radius, mat, pat) {
    raster(center, radius, (o, d, h) => {
      let lo = -1e9, hi = 1e9, best = null;
      for (const p of planes) {
        const den = p[0] * d[0] + p[1] * d[1] + p[2] * d[2];
        const num = p[3] - (p[0] * o[0] + p[1] * o[1] + p[2] * o[2]);
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; best = p; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      h.t = hi; h.n = best;
      return true;
    }, mat, pat);
  }
  function box(x0, y0, z0, x1, y1, z1, mat, pat) {
    solid([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]],
      [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat);
  }
  // 凸多角形の押し出し。pts の座標は PERM の前2軸、w0..w1 は軸方向
  function prism(axis, w0, w1, pts, mat, pat) {
    const P = PERM[axis], planes = [];
    let cu = 0, cv = 0;
    for (const p of pts) { cu += p[0] / pts.length; cv += p[1] / pts.length; }
    let rad = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      rad = Math.max(rad, Math.hypot(a[0] - cu, a[1] - cv));
      let nu = b[1] - a[1], nv = a[0] - b[0];
      const len = Math.hypot(nu, nv);
      if (len < 1e-6) continue;
      nu /= len; nv /= len;
      if (nu * (cu - a[0]) + nv * (cv - a[1]) > 0) { nu = -nu; nv = -nv; }
      const pl = [0, 0, 0, nu * a[0] + nv * a[1]];
      pl[P[0]] = nu; pl[P[1]] = nv;
      planes.push(pl);
    }
    const hi = [0, 0, 0, w1], lo = [0, 0, 0, -w0];
    hi[P[2]] = 1; lo[P[2]] = -1;
    planes.push(hi, lo);
    const c = [0, 0, 0];
    c[P[0]] = cu; c[P[1]] = cv; c[P[2]] = (w0 + w1) / 2;
    solid(planes, c, Math.hypot(rad, (w1 - w0) / 2), mat, pat);
  }
  // 円柱・円すい台。(cu,cv) は軸に垂直な中心、w0→w1 で半径 r0→r1
  function cyl(axis, cu, cv, w0, w1, r0, r1, mat, pat) {
    const P = PERM[axis], k = (r1 - r0) / (w1 - w0), c = [0, 0, 0];
    c[P[0]] = cu; c[P[1]] = cv; c[P[2]] = (w0 + w1) / 2;
    raster(c, Math.hypot(Math.max(r0, r1), (w1 - w0) / 2), (o, d, h) => {
      const u = o[P[0]] - cu, v = o[P[1]] - cv, w = o[P[2]], du = d[P[0]], dv = d[P[1]], dw = d[P[2]];
      const rw = r0 + k * (w - w0);
      const A = du * du + dv * dv - k * k * dw * dw, B = u * du + v * dv - k * dw * rw, C = u * u + v * v - rw * rw;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-7) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const q = Math.sqrt(D);
        sa = (-B - q) / A; sb = (-B + q) / A;
        if (sa > sb) { const s = sa; sa = sb; sb = s; }
      } else if (C > 0) return false;
      let za = -1e9, zb = 1e9, cap = 0;
      if (Math.abs(dw) > 1e-7) {
        za = (w0 - w) / dw; zb = (w1 - w) / dw; cap = dw > 0 ? 1 : -1;
        if (za > zb) { const s = za; za = zb; zb = s; }
      } else if (w < w0 || w > w1) return false;
      const lo = Math.max(sa, za), hi = Math.min(sb, zb);
      if (hi < lo) return false;
      h.t = hi;
      const n = [0, 0, 0];
      if (zb <= sb) n[P[2]] = cap;
      else {
        const pu = u + hi * du, pv = v + hi * dv, r = r0 + k * (w + hi * dw - w0), len = Math.hypot(pu, pv) || 1;
        n[P[0]] = pu / len; n[P[1]] = pv / len; n[P[2]] = -k * r / len;
      }
      h.n = n;
      return true;
    }, mat, pat);
  }
  // 上が開いた器。wall は壁の厚み、floor は中身の上面の高さ（null なら底抜け）
  function cup(cx, cy, z0, z1, r0, r1, wall, floor, mat, pat) {
    const k = (r1 - r0) / (z1 - z0);
    raster([cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), (o, d, h) => {
      const u = o[0] - cx, v = o[1] - cy, w = o[2], du = d[0], dv = d[1], dw = d[2];
      function roots(off) {
        const rw = r0 + k * (w - z0) - off;
        const A = du * du + dv * dv - k * k * dw * dw, B = u * du + v * dv - k * dw * rw, C = u * u + v * v - rw * rw;
        const D = B * B - A * C;
        if (D < 0 || A < 1e-7) return null;
        const q = Math.sqrt(D);
        return [(-B - q) / A, (-B + q) / A];
      }
      const outer = roots(0);
      if (!outer) return false;
      const za = (z0 - w) / dw, zb = (z1 - w) / dw;
      const lo = Math.max(outer[0], za), hi = Math.min(outer[1], zb);
      if (hi < lo) return false;
      if (outer[1] < zb) {
        const pu = u + hi * du, pv = v + hi * dv, len = Math.hypot(pu, pv) || 1;
        h.t = hi; h.n = [pu / len, pv / len, -k];
        return true;
      }
      const pu = u + zb * du, pv = v + zb * dv, ri = r1 - wall;
      if (pu * pu + pv * pv >= ri * ri) { h.t = zb; h.n = [0, 0, 1]; return true; }
      const inner = roots(wall);
      if (!inner) return false;
      h.inner = true;
      const sw = inner[0];
      if (floor !== null) {
        const sf = (floor - w) / dw;
        if (sf >= sw) { h.t = sf; h.n = [0, 0, 1]; return true; }
      } else if (w + sw * dw < z0) return false;
      const qu = u + sw * du, qv = v + sw * dv, len = Math.hypot(qu, qv) || 1;
      h.t = sw; h.n = [-qu / len, -qv / len, 0.2];
      return true;
    }, mat, pat);
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    raster([cx, cy, cz], Math.max(rx, ry, rz), (o, d, h) => {
      const x = (o[0] - cx) / rx, y = (o[1] - cy) / ry, z = (o[2] - cz) / rz, a = d[0] / rx, b = d[1] / ry, c = d[2] / rz;
      const A = a * a + b * b + c * c, B = x * a + y * b + z * c, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      h.t = (-B + Math.sqrt(D)) / A;
      const n = [(x + h.t * a) / rx, (y + h.t * b) / ry, (z + h.t * c) / rz], len = Math.hypot(n[0], n[1], n[2]) || 1;
      h.n = [n[0] / len, n[1] / len, n[2] / len];
      return true;
    }, mat, pat);
  }
  function ball(p, r, mat, pat) { ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  // 点列に沿って球を並べた管（ひも・手すり・脚）
  function tube(pts, r0, r1, mat, pat) {
    const seg = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
      seg.push(l); total += l;
    }
    const n = Math.max(1, Math.ceil(total / Math.max(0.8, Math.min(r0, r1) * 0.65)));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        let s = total * j / n, i = 0;
        while (i < seg.length - 1 && s > seg[i]) { s -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, s / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    });
  }

  // ---- 仕上げ後に重ねる画面上の描き込み ----
  let over = null;
  function plot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < SZ - 2 && y < SZ - 2) screen[y * SZ + x] = c;
  }
  function put(x, y, c) { plot(mapX(x), mapY(y), c); }
  function putZ(x, y, z, c) {
    x = Math.round(mapX(x)); y = Math.round(mapY(y));
    if (x < 2 || y < 2 || x >= SZ - 2 || y >= SZ - 2) return;
    if (over.c[y * SZ + x] && over.d[y * SZ + x] > z) return;
    screen[y * SZ + x] = c;
  }
  // 3D の細い線（手前の立体には隠れる）
  function wire(p, q, c, lift = 2) {
    const a = proj(p), b = proj(q), n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      putZ(a[0] + (b[0] - a[0]) * k - 0.5, a[1] + (b[1] - a[1]) * k - 0.5, a[2] + (b[2] - a[2]) * k + lift, c);
    }
  }
  function mark(p, c, lift = 3) { const a = proj(p); putZ(a[0] - 0.5, a[1] - 0.5, a[2] + lift, c); }
  // 丸い粒（泡・湯気・しずく）。縁取り付き
  function puff(x, y, r, fill = WHITE, edge = OUT) {
    x = Math.round(mapX(x)); y = Math.round(mapY(y));
    const R = Math.ceil(r) + 1;
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
      const q = Math.hypot(i, j);
      if (q <= r) plot(x + i, y + j, fill);
      else if (q <= r + 0.95 && edge) {
        const k = (y + j) * SZ + x + i;
        if (!screen[k]) plot(x + i, y + j, edge);
      }
    }
  }
  function twinkle(x, y, r, c = WHITE) {
    x = Math.round(mapX(x)); y = Math.round(mapY(y));
    if (r < 0) return;
    plot(x, y, WHITE);
    for (let k = 1; k <= r; k++) { plot(x - k, y, c); plot(x + k, y, c); plot(x, y - k, c); plot(x, y + k, c); }
  }
  // at コマ目に8コマだけ光る
  function flash(t, at, x, y, c) {
    const k = (t - at + LOOP) % LOOP;
    if (k < 8) twinkle(x, y, [0, 1, 2, 3, 3, 2, 1, 0][k], c);
  }

  function compose(L) {
    const near = [-1, 1, -SZ, SZ];
    screen.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      for (let x = 1; x < SZ - 1; x++) {
        const i = y * SZ + x;
        if (L.c[i]) {
          let c = L.c[i];
          for (const s of near) {
            const j = i + s;
            if (L.c[j] && L.id[j] !== L.id[i] && L.d[j] > L.d[i] + (L.h[j] ? 0.7 : 6)) { c = L.ln[j]; break; }
          }
          screen[i] = c;
        } else if (L.c[i - 1] || L.c[i + 1] || L.c[i - SZ] || L.c[i + SZ]) screen[i] = OUT;
      }
    }
  }

  let base = null, work = null;
  const cache = [];
  function renderFrame(t) {
    if (!base) {
      base = layer(); work = layer();
      target = base; xf = null; gid = 0; nid = 0; hardLine = 0;
      still();
    }
    for (const k in base) work[k].set(base[k]);
    target = work; xf = null; gid = 0; nid = 1000; hardLine = 0;
    moving(t);
    compose(work);
    over = work; xf = null;
    effects(t);
    return screen.slice();
  }

  OX = 40; OY = 48;
  const leather = ramp("#b8692c", 0.55), inner = ramp("#8a4a22", 0.55), brass = ramp("#e8b83e"), thread = hex("#ffe3a8");
  function ringPt(g, rx, rz, f) { return [Math.cos(g) * rx, 27 + Math.sin(g) * rz * f]; }
  function still() {}
  function moving(t) {
    const flex = 1 + Math.sin(t / 48 * TAU * 2) * 0.035;
    grp(() => {
      for (let k = 0; k < 26; k++) {
        const g0 = k / 26 * TAU, g1 = (k + 1.04) / 26 * TAU;
        const low = Math.sin((g0 + g1) / 2) < -0.25;
        const rx = low ? 13 : 19, rz = low ? 9 : 17;
        const quad = [ringPt(g0, 27, 24, flex), ringPt(g1, 27, 24, flex), ringPt(g1, rx, rz, flex), ringPt(g0, rx, rz, flex)];
        prism("y", -8, 8, quad, leather, (x, y, z, n) => {
          const r = Math.hypot(x / 27, (z - 27) / (24 * flex));
          if (n[1] > 0.5 || Math.abs(n[1]) > 0.9) {
            if (r > 0.9 && r < 0.95 && Math.floor(Math.atan2(z - 27, x) * 11 + 60) % 2) return thread;
            return (x * 3 + z * 7 | 0) % 17 === 0 ? leather[1] : leather;
          }
          if (r < 0.9) return inner;
          if (Math.abs(Math.abs(y) - 5.5) < 0.6 && Math.floor(Math.atan2(z - 27, x) * 11 + 60) % 2) return thread;
          return leather;
        });
      }
    });
    edged(() => { cyl("y", 2, 16, 7, 11, 13.5, 13.5, leather, (x, y, z) => (Math.hypot(x - 2, z - 16) > 11.5 && Math.floor(Math.atan2(z - 16, x - 2) * 9 + 40) % 2) ? thread : leather); });
    edged(() => {
      cyl("y", 2, 16, 11, 14, 10, 9.2, brass, (x, y, z, n) => {
        if (n[1] < 0.5) return brass;
        const dx = x - 2, dz = z - 16, r = Math.hypot(dx, dz);
        const band = (dx - dz + 40 - t + 48) % 48;
        if (r > 7.6) return band < 5 ? brass[4] : brass[3];
        if (r > 6.6) return brass[0];
        const row = Math.floor((dz + 20) / 3), hx = ((dx + 20 + (row % 2) * 1.6) % 3.2 + 3.2) % 3.2, hz = (dz + 20) % 3;
        if (hx < 1.5 && hz < 1.5) return brass[0];
        return band < 5 ? brass[4] : brass[2];
      });
    });
    edged(() => { cyl("y", -19, 27, 8, 10, 3.4, 3.4, brass); });
  }
  function effects(t) {
    const p = proj([-2, 15, 22]), q = proj([8, 15, 10]);
    flash(t, 8, p[0], p[1], brass[3]);
    flash(t, 32, q[0], q[1], brass[3]);
  }
  FZ = 0.971; FX = 40; FY = 22;

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    if (!cache[t]) cache[t] = renderFrame(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sailmaker_palm_thimble_iso;
}
]);
