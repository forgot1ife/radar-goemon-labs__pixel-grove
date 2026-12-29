window.pixelBatch("7911-iso",[
function(){
const marina_power_pedestal_iso = (() => {
  // 船へ電気と水を繋ぐ港の青いマリーナ給電柱　12fps・48コマ（2:1アイソメ立体）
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


  // 桟橋の板の上の白と紺の角柱。上に青い丸灯、右面に巻いた黄色いケーブル、左面にコンセントと蛇口
  const shell = tones("#eef1f8", 0.34), navy = tones("#22508c"), lampOn = tones("#8fe4ff", 0.2), lampMid = tones("#4fb4f0", 0.3), lampOff = tones("#2f7fc8", 0.4);
  const yellow = tones("#ffc51e", 0.4), steel = tones("#b9c0d4"), wood = tones("#b9854f"), black = tones("#33324a", 0.35), red = tones("#e8484f");
  const gap = hex("#6c4630"), water = tones("#3f9fc4", 0.35), foam = hex("#d8f6ff"), ray = hex("#ffe27a"), dim = hex("#14294f");
  OX = 40; OY = 54; K = 0.78;
  function scene(t) {
    const u = t / 48 * Math.PI * 2, glow = (Math.sin(u) + 1) / 2;
    // 水面と桟橋
    box(0, 0, -7, 22, 22, 2, water);
    front(() => box(0, 0, -3, 19, 19, 2, (x, y, z, i, j, k) => k > 0.9 && ((y + 38) % 7.6) < 1 ? gap : wood));
    for (const [x, y] of [[-15, -15], [-15, 14], [14, -15], [14, 14]]) mark([x, y, -0.8], ["gg"], { g: gap }, 3);
    for (const [x, y, ph] of [[-4, 21, 0], [12, 21, 2], [21, -4, 4], [21, 12, 1]]) {
      const w = Math.sin(u * 2 + ph) * 2;
      line([x - 3 + w, y, -4.9], [x + 3 + w, y, -4.9], foam, 4);
    }
    // 台座と柱
    front(() => box(0, 0, 1, 10, 10, 2, steel, 1));
    front(() => box(0, 0, 17, 8, 8, 14, (x, y, z) => z < 8 ? navy : z > 26 ? navy : z > 23.5 && z < 24.8 ? navy : shell, 2));
    front(() => box(0, 0, 32.5, 9.6, 9.6, 1.6, navy, 1.2));
    // 丸いランプ
    const lamp = glow > 0.66 ? lampOn : glow > 0.33 ? lampMid : lampOff;
    front(() => cyl(0, 0, 34, 37, 6.4, 6.4, steel));
    front(() => ell(0, 0, 37, 6, 6, 7.2, (x, y, z) => z < 36.8 ? null : lamp));
    front(() => cyl(0, 0, 43, 45, 2.6, 1.4, navy));
    mark([1, 5, 41], ["ww", "w."], { w: WHITE }, 5);
    // 左面：ふた付きコンセントと蛇口
    front(() => box(-1.5, 8.2, 19, 3.4, 0.8, 3.6, black, 1));
    mark([-1.5, 9.2, 19], ["o.o", "...", ".o."], { o: steel[3] }, 4);
    mark([-4, 9, 25.6], ["g"], { g: hex("#4fe08a") }, 4);
    front(() => { chain([[2, 8, 11.5], [2, 11.5, 11.5], [2, 11.5, 9]], 1.3, 1.3, steel); box(2, 11.5, 13.2, 2.2, 0.8, 0.8, red); });
    // 右面：掛けた黄色いケーブル
    front(() => box(8.8, 0, 22, 1.2, 1.6, 1.2, black));
    for (const [dx, r] of [[9.4, 6.6], [10.4, 5.4], [11.4, 6.2]]) {
      front(() => wire(Array.from({ length: 21 }, (_, i) => { const a = i / 20 * Math.PI * 2; return [dx, Math.cos(a) * r, 16 + Math.sin(a) * r]; }), yellow[dx > 11 ? 3 : 2], 2, yellow[0]));
    }
    front(() => wire([[11, 5, 13], [12, 8, 5], [12, 10, 0.5], [6, 15, -0.2], [-4, 14, -0.2]], yellow[2], 2, yellow[0]));
    front(() => box(-6, 14, 0.3, 2.6, 1.6, 1.4, black, 0.6));
    // 明滅の光条
    const c = project([0, 0, 40]);
    if (glow > 0.45) {
      const len = Math.round((glow - 0.45) * 9);
      for (const [dx, dy] of [[-1, 0], [1, 0], [-1, -1], [1, -1], [0, -1]]) {
        after.push(() => { for (let i = 0; i < len; i++) pset(Math.round(c[0] + dx * (10 + i)), Math.round(c[1] + dy * ((dx ? 8 : 10) + i) - 1), ray); });
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return marina_power_pedestal_iso;
},
function(){
const submerged_ruin_steps_iso = (() => {
  // 澄んだ水底へ沈みゆく苔むした古代石段　12fps・48コマ（2:1アイソメ立体）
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


  // 角形の水域ジオラマ。奥から手前へ下る石段、水面より下は青緑に沈み網目の光が走る
  const dry = tones("#b9b29a", 0.4), wet = tones("#3f9a98", 0.45), deep = tones("#27737f", 0.45), abyss = tones("#1b4f66", 0.45);
  const moss = tones("#63a83c"), mossW = tones("#3f9a70", 0.4), bed = tones("#1d4a5e", 0.4), rock = tones("#857c78");
  const caustic = hex("#c6fff0"), causticD = hex("#7fe4d4"), surf = hex("#e6ffff"), surfD = hex("#69c8d8"), carve = hex("#6d6660"), carveW = hex("#1d5b68");
  OX = 40; OY = 44; K = 0.82;
  const LEVEL = 9;
  function hash(a, b) { const v = Math.sin(a * 12.9 + b * 78.2) * 43758.5; return v - Math.floor(v); }
  function scene(t) {
    const u = t / 48 * Math.PI * 2;
    box(0, 0, -12, 21, 21, 3, bed);
    const stone = (x, y, z, i, j, k) => {
      const joint = k > 0.9 ? Math.abs((x + 21 + Math.floor((y + 21) / 8.4) * 5) % 13) < 0.9 : (Math.abs((x + y + 60 + Math.floor((z + 9) / 5) * 4) % 11) < 0.9);
      const green = hash(Math.floor(x / 3.2), Math.floor((y + z) / 2.6)) > (k > 0.9 ? 0.74 : 0.86);
      if (z <= LEVEL) {
        const water = z > 3 ? wet : z > -3 ? deep : abyss;
        if (k > 0.9) {
          const c = Math.sin(x * 0.55 + Math.sin(y * 0.42 + u) * 2.2 + u) + Math.sin(y * 0.6 + Math.sin(x * 0.38 - u) * 2.2 - u);
          if (Math.abs(c) < 0.24) return z > 1 ? caustic : causticD;
        }
        return joint ? water[1] : green ? mossW : water;
      }
      return joint ? dry[1] : green ? moss : dry;
    };
    // 石段（奥が高い）
    const heights = [19, 14, 9, 4, -1];
    heights.forEach((h, n) => front(() => box(2, -16.8 + n * 8.4, (h - 9) / 2, 17, 4.2, (h + 9) / 2, stone)));
    // 左の石垣と柱
    front(() => box(-18.2, 0, -0.5, 2.8, 21, 8.5, stone));
    front(() => box(-17.5, -17.5, 16, 3.6, 3.6, 9, stone, 0.8));
    front(() => box(-17.5, -17.5, 26, 4.6, 4.6, 1.6, dry, 0.8));
    ell(-17.5, -17.5, 27.5, 4, 4, 1.8, moss);
    front(() => cyl(-18, 4, 8, 15, 3, 2.6, stone));
    ell(-18, 4, 15.2, 2.8, 2.8, 1.2, moss);
    // 段に彫られた渦
    for (const [x, y, z] of [[-6, -12.6, 16.5], [8, -12.6, 16.5]]) mark([x, y, z], [".ccc.", "c...c", "c.c.c", "c.cc.", ".c..."], { c: carve }, 5);
    for (const [x, y, z] of [[1, 4.2, 1]]) mark([x, y, z], [".ccc.", "c...c", "c.c.c", "c.cc.", ".c..."], { c: carveW }, 5);
    // 垂れる草
    for (const [x, y, z, ph] of [[-12, -12.6, 19, 0], [13, -4.2, 14, 2], [-15, 8, 8, 4]]) {
      for (let i = 0; i < 3; i++) wire([[x + i * 1.6, y + 0.4, z], [x + i * 2 + Math.sin(u + ph + i) * 1.2, y + 1.4, z - 4 - i % 2 * 2]], moss[i % 2 ? 3 : 2], 1, moss[0]);
    }
    // 水面の縁
    const ring = [[-15.4, -8.4], [19.5, -8.4], [19.5, 20.5], [-15.4, 20.5]];
    for (let e = 0; e < 4; e++) {
      const a = ring[e], b = ring[(e + 1) % 4];
      for (let i = 0; i < 10; i++) {
        const p = (i + (t % 24) / 24) / 10, q = Math.min(1, p + 0.065);
        line([a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p, LEVEL], [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q, LEVEL], e === 0 ? surf : surfD, 2);
      }
    }
    // さざ波
    for (const [x, y, ph] of [[-8, 4, 0], [9, 13, 1.6], [12, 0, 3.1], [-3, 17, 4.6]]) {
      const w = 2.5 + Math.sin(u + ph) * 1.5, d = Math.sin(u + ph) * 2;
      line([x - w + d, y + w - d, LEVEL], [x + w + d, y - w - d, LEVEL], surf, 40);
    }
    twinkle(t, 3, 27, 49, surfD);
    twinkle(t, 19, 52, 55, surfD);
    twinkle(t, 33, 62, 44, surfD);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return submerged_ruin_steps_iso;
},
function(){
const bg_alpine_meadow_haystacks_iso = (() => {
  // 干し草の円錐塚が点在する夏のアルプス丘　12fps・48コマ（2:1アイソメ立体）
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


  // 草原の土台。奥の角に雪峰、斜面に円錐の干し草塚、流れる雲と波打つ草穂
  const grass = tones("#63b53c", 0.45), grassL = tones("#8fd04a", 0.35), soil = tones("#9a6a3c"), stone = tones("#8a8494");
  const rock = tones("#6c7fa8", 0.4), snow = tones("#f2f7ff", 0.3), hay = tones("#f0bd3c", 0.45), hayD = tones("#cf8f28"), pole = tones("#7a4c28");
  const cloudC = tones("#fbfcff", 0.18), pine = tones("#2f7f54"), flower = hex("#fff6f0"), flower2 = hex("#ff8fb4"), flower3 = hex("#ffe34a");
  OX = 40; OY = 50; K = 0.81;
  function hash(a, b) { const v = Math.sin(a * 41.3 + b * 289.1) * 43758.5; return v - Math.floor(v); }
  function peak(x, y, r, h) {
    front(() => cyl(x, y, 0, h, r, 0.4, (px, py, pz) => pz > h * 0.56 + Math.sin((px - py) * 0.9) * 1.8 ? snow : rock));
  }
  function haystack(x, y, s, sway) {
    const straw = (px, py, pz) => ((Math.atan2(py - y, px - x) * 7 + pz * 0.25 + 40) % 2) < 0.55 || (pz > 1.6 * s && pz < 2.8 * s) ? hayD : hay;
    front(() => join(() => {
      cyl(x, y, 0, 5 * s, 5.4 * s, 6.4 * s, straw);
      cyl(x, y, 5 * s, 13 * s, 6.4 * s, 1.2 * s, straw);
    }));
    front(() => wire([[x, y, 12 * s], [x + sway, y - sway, 17 * s]], pole[2], 2, pole[0]));
  }
  function scene(t) {
    const u = t / 48 * Math.PI * 2;
    // 土台
    box(0, 0, -6, 21, 21, 3.4, (x, y, z) => hash(Math.floor((x + y) / 3), Math.floor(z / 2)) > 0.82 ? stone : soil);
    front(() => box(0, 0, -1.2, 21.4, 21.4, 1.6, (x, y, z, i, j, k) => {
      if (k < 0.9) return grass;
      const wave = Math.sin((x + y) * 0.32 - u * 2 + Math.sin(x * 0.2) * 2);
      if (wave > 0.72) return grassL;
      return hash(Math.floor(x / 2), Math.floor(y / 2)) > 0.88 ? grass[1] : grass;
    }));
    // 雪峰
    peak(-14, -13, 9, 27);
    peak(-2, -16, 7, 19);
    peak(-17, 1, 6, 15);
    // 丘と木立
    ell(-4, -5, -2, 15, 13, 6, (x, y, z) => z < -0.5 ? null : grassL);
    for (const [x, y, s] of [[7, -16, 1], [13, -15, 0.8], [-17, 12, 0.9]]) front(() => { cyl(x, y, 1, 7 * s + 1, 3.4 * s, 0.4, pine); cyl(x, y, 4 * s, 11 * s + 1, 2.6 * s, 0.3, pine); });
    haystack(-2, -3, 1, Math.sin(u) * 0.3);
    haystack(12, 2, 0.82, Math.sin(u + 1) * 0.3);
    haystack(-2, 13, 0.7, Math.sin(u + 2) * 0.3);
    // 草穂と花
    for (let n = 0; n < 30; n++) {
      const x = hash(n, 1) * 38 - 19, y = hash(n, 2) * 38 - 19;
      if (x + y < -8) continue;
      const bend = Math.sin(u * 2 - (x + y) * 0.22) * 1.6;
      if (n % 3 === 0) {
        wire([[x, y, 0], [x + bend * 0.5, y - bend * 0.5, 2.6]], grass[1], 1, grass[0]);
        mark([x + bend * 0.5, y - bend * 0.5, 3], ["f"], { f: [flower, flower2, flower3][n % 9 / 3] }, 5);
      } else {
        line([x, y, 0.5], [x + bend, y - bend, 4], grassL[3], 3);
        line([x + 1, y - 1, 0.5], [x + 1, y - 1, 2.5], grass[1], 3);
      }
    }
    // 流れる夏雲
    for (const [bx, z, s, off] of [[16, 36, 1, 0], [40, 31, 0.75, 24]]) {
      const k = (t + off) % 48;
      const h = -23 + k * 46 / 48, grow = Math.min(1, k / 7, (47 - k) / 7);
      if (grow <= 0.15) continue;
      const q = s * grow, X = -9 + h * 0.5, Y = -9 - h * 0.5;
      join(() => {
        ell(X, Y, z, 4.4 * q, 4.4 * q, 3.4 * q, cloudC);
        ell(X - 3.4 * q, Y + 3.4 * q, z - 1, 3 * q, 3 * q, 2.4 * q, cloudC);
        ell(X + 3.6 * q, Y - 3.6 * q, z - 1.2, 2.8 * q, 2.8 * q, 2.2 * q, cloudC);
      });
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return bg_alpine_meadow_haystacks_iso;
},
function(){
const person_bird_bander_ranger_iso = (() => {
  // 双眼鏡と手帳で野鳥を記録する森の観察員　12fps・48コマ（2:1アイソメ立体）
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


  // つば広帽とカーキのベストの観察員。双眼鏡を構え直し、肩の双葉と小鳥が揺れる
  const skin = tones("#f6c49a", 0.32), hair = tones("#6a3f2a"), hat = tones("#b89c5c"), band = tones("#6b7a3a"), vest = tones("#8a8a46");
  const shirt = tones("#efe6cc", 0.3), pants = tones("#6d5a40"), boot = tones("#5a3424"), black = tones("#34344a", 0.4), lens = tones("#5fc8f0", 0.3);
  const leaf = tones("#62c043"), bird = tones("#3f8fd8"), belly = tones("#ffd9a0", 0.3), beak = tones("#ffb02a"), book = tones("#c8503c");
  const grass = tones("#74b848"), note = hex("#3b2d66");
  OX = 39; OY = 62; K = 0.96;
  function scene(t) {
    const u = t / 48 * Math.PI * 2, breath = Math.sin(u * 2) * 0.4;
    // 顔を上げて双眼鏡を構え直す
    const k = t >= 16 && t < 34 ? Math.sin((t - 16) / 18 * Math.PI) : 0;
    const bz = 37 + k * 2.4;
    cyl(0, 0, -3, -0.5, 15, 14, grass);
    for (const [x, y] of [[-10, 6], [9, 8], [11, -6], [-4, 12]]) for (let i = -1; i <= 1; i++) wire([[x, y, -0.5], [x + i * 1.5, y - i * 1.5, 3 - Math.abs(i)]], grass[3], 1, grass[0]);
    rot(axis(0, 0, 1, -0.22), [0, 0, 0]);
    // 脚と靴
    for (const s of [-1, 1]) {
      front(() => box(s * 4.6, 1.5, 1.6, 3.4, 5, 2.2, boot, 1.4));
      front(() => cyl(s * 4.4, 0, 3, 16, 2.9, 3.5, pants));
    }
    // 胴体：シャツとベスト
    front(() => cyl(0, 0, 14, 30 + breath, 8.4, 7.4, (x, y, z) => {
      if (z < 16.6) return black;
      if (y > 0 && Math.abs(x) < 2.2 + (z - 16) * 0.12) return shirt;
      if (z > 18.5 && z < 22.5 && Math.abs(x) > 3.4 && Math.abs(x) < 7 && y > 0) return z > 21.4 ? band : hat;
      return vest;
    }));
    front(() => box(8.6, -1, 17, 1.4, 3.6, 4.4, (x, y, z, i) => z > 20.4 || y > 1.5 ? shirt : book));
    // 首から下げた紐
    front(() => wire([[-3.4, 7.6, 30], [0, 9, 24], [3.4, 7.6, 30]], black[2], 1, black[0]));
    // 頭
    const hz = 39 + breath + k * 0.6;
    front(() => ell(0, 0, hz, 8.6, 8.2, 8.4, (x, y, z) => y < 1.5 && z > hz - 4.5 ? hair : (z > hz + 4.5 ? hair : skin)));
    mark([0, 7.6, hz - 5.2], ["mmm"], { m: hex("#b5544a") }, 6);
    for (const s of [-1, 1]) mark([s * 5.6, 6.6, hz - 3.2], ["cc"], { c: hex("#f59482") }, 6);
    // 帽子
    front(() => cyl(0, -0.6, hz + 4, hz + 5.8, 13.4, 13, hat));
    front(() => cyl(0, -0.8, hz + 5.8, hz + 8.4, 8, 7.6, band));
    front(() => ell(0, -0.8, hz + 8.4, 7.6, 7.6, 4.6, (x, y, z) => z < hz + 8.4 ? null : hat));
    // 双眼鏡と両腕
    front(() => {
      for (const s of [-1, 1]) {
        prism(1, 7.5, 14.5, Array.from({ length: 10 }, (_, i) => [s * 3.4 + Math.cos(i * Math.PI / 5) * 2.9, bz + Math.sin(i * Math.PI / 5) * 2.9]), (x, y, z) => y > 13.6 ? (Math.hypot(x - s * 3.4, z - bz) < 1.9 ? lens : black) : y > 11.5 ? black[3] : black);
      }
      box(0, 9.6, bz, 1.6, 1.4, 1.2, black);
    });
    for (const s of [-1, 1]) {
      mark([s * 3.4 - 0.8, 14.8, bz + 1], ["w"], { w: WHITE }, 4);
      front(() => chain([[s * 8, 0, 28], [s * 11, 5, 25 + k], [s * 6, 10, bz - 3]], 2.7, 2.1, shirt));
      front(() => ball([s * 5.6, 10.6, bz - 2], 2.4, skin));
    }
    // 肩の双葉飾り
    const sway = Math.sin(u * 2) * 1.6 + k * Math.sin(t * 1.1) * 1.4;
    front(() => {
      wire([[-9, 1, 29], [-10 + sway * 0.4, 1, 33]], leaf[1], 1, leaf[0]);
      ell(-12 + sway, 1, 34.4, 2.8, 1.6, 1.6, leaf);
      ell(-8.4 + sway, 0, 35.4, 1.6, 2.4, 1.6, leaf);
    });
    unrot();
    // 羽ばたく小鳥
    const bx = 16 + Math.sin(u) * 1.6, by = -12, z = 31 + Math.sin(u * 2) * 2.4, flap = Math.sin(t * Math.PI / 3) * 3.6;
    front(() => {
      join(() => { ell(bx, by, z, 3.6, 3, 3, (x, y, zz) => zz < z - 0.6 ? belly : bird); ball([bx - 2.4, by + 1.6, z + 2.2], 2.3, bird); });
      chain([[bx + 2, by - 1, z], [bx + 6, by - 3, z + 1]], 1.6, 0.7, bird);
      prism(2, z + 0.4, z + 1.6, [[bx - 1, by], [bx + 2.6, by], [bx + 1, by + 6]], bird[1]);
      wire([[bx, by + 1, z + 1], [bx + 1, by + 5, z + 1 + flap]], bird[3], 2, bird[0]);
      wire([[bx - 4.4, by + 2.4, z + 2], [bx - 6.6, by + 3.6, z + 1.6]], beak[2], 1, beak[0]);
    });
    mark([bx - 2.6, by + 3.6, z + 3], ["k"], { k: OUT }, 6);
    for (const [at, x, y] of [[6, 66, 40], [30, 60, 46]]) {
      const n = (t - at + 48) % 48;
      if (n < 12) after.push(() => { for (const [i, j] of [[0, 3], [1, 3], [1, 2], [1, 1], [1, 0], [2, 0], [3, 1]]) pset(x + i, y + j - (n >> 2), note); });
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return person_bird_bander_ranger_iso;
},
function(){
const pachisi_cross_cloth_iso = (() => {
  // 十字布と子安貝の古代パチーシ盤　12fps・48コマ（2:1アイソメ立体）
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


  // 赤い十字布（金刺繍のます目）に四色の円錐駒と子安貝。貝が弾み赤駒が一歩進む
  const red = tones("#c4283c", 0.45), gold = tones("#f0c04a", 0.35), dark = tones("#7a1830", 0.4), cream = tones("#f8efdc", 0.3);
  const pawns = [tones("#e8323c"), tones("#2faa58"), tones("#f6c51e", 0.4), tones("#2f74d8")];
  const shell = tones("#f7f1e6", 0.34), tan = tones("#d9bf94"), thread = hex("#f6d77a"), slit = hex("#6a4a34");
  OX = 40; OY = 41; K = 0.95;
  const L = 27, W = 7.4;
  function weave(x, y, z, i, j, k) {
    if (k < 0.9) return gold;
    const ax = Math.abs(x), ay = Math.abs(y);
    if (ax < W && ay < W) { // 中央
      const d = ax + ay;
      if (Math.max(ax, ay) > W - 1.2 || (d > 4.4 && d < 6)) return gold;
      return d < 2.6 ? cream : dark;
    }
    const along = Math.max(ax, ay), across = Math.min(ax, ay);
    if (across > W - 1.3 || along > L - 1.4) return gold;
    if (Math.abs(across - W / 3) < 0.55 || ((along - W) % 5.5) < 1) return thread;
    const cell = Math.floor((along - W) / 5.5);
    if (cell === 1 && across < W / 3) return dark;
    return red;
  }
  function pawn(x, y, z, c) {
    front(() => join(() => {
      cyl(x, y, z, z + 1.8, 3.1, 2.9, c);
      cyl(x, y, z + 1.8, z + 7.6, 2.6, 0.9, c);
      ball([x, y, z + 8.4], 1.9, c);
    }, true));
    mark([x, y + 1.4, z + 9], ["w"], { w: WHITE }, 5);
  }
  function scene(t) {
    const u = t / 48 * Math.PI * 2;
    join(() => {
      box(0, 0, 0, L, W, 1.2, weave);
      box(0, 0, 0, W, L, 1.2, weave);
    });
    // 布の端の房
    for (const s of [-1, 1]) for (let k = -6; k <= 6; k += 3) {
      const sw = Math.sin(u * 2 + k) * 0.5;
      wire([[s * L, k, 0], [s * (L + 3), k + sw, -1]], gold[2], 1, gold[0]);
      wire([[k, s * L, 0], [k + sw, s * (L + 3), -1]], gold[2], 1, gold[0]);
    }
    // 赤駒は手前の腕を一歩進み、盤の端で静かに戻る
    let p = 0, hop = 0;
    if (t >= 8 && t < 18) { p = (t - 8) / 10; hop = Math.sin(p * Math.PI) * 5; }
    else if (t >= 18 && t < 36) p = 1;
    else if (t >= 36 && t < 46) { p = 1 - (t - 36) / 10; hop = Math.sin(p * Math.PI) * 5; }
    pawn(0, 19 - p * 7, 1.2 + hop, pawns[0]);
    pawn(-20, 0, 1.2, pawns[1]);
    pawn(0, -20, 1.2, pawns[2]);
    pawn(20, 0, 1.2, pawns[3]);
    // 子安貝
    const bounce = k => { const q = (t - k + 48) % 48; return q < 14 ? Math.abs(Math.sin(q / 14 * Math.PI * 2)) * (q < 7 ? 9 : 3) : 0; };
    [[13, 13, 2], [19, 11, 20], [11, 19, 34], [-13, 14, 44]].forEach(([x, y, at], n) => {
      const h = n === 3 ? 0 : bounce(at), tilt = h ? (t - at) * 0.45 : 0;
      rot(axis(1, -1, 0, tilt), [x, y, 3 + h]);
      front(() => ell(x, y, 2.6 + h, 3.3, 2.5, 2, (px, py, pz) => pz < 2 + h ? tan : shell));
      for (let i = -2; i <= 2; i++) mark([x + i * 1.2, y, 5 + h], [i % 2 ? "s" : "s", i % 2 ? "s" : "."], { s: slit }, 5);
      unrot();
    });
    twinkle(t, 4, 40, 33, gold[3]);
    twinkle(t, 26, 57, 49, gold[3]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return pachisi_cross_cloth_iso;
},
function(){
const electric_multi_cooker_iso = (() => {
  // 蒸気弁から湯気が立つ電気マルチ調理鍋　12fps・48コマ（2:1アイソメ立体）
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


  // 銀色の丸胴に黒い底輪と蓋。正面の操作部に青い丸ボタン、蓋の上の赤い蒸気弁から湯気
  const silver = tones("#c3c9da", 0.45), bright = tones("#e2e7f2", 0.35), black = tones("#35354c", 0.4), blue = tones("#2f8cf0"), red = tones("#e8353f");
  const steel = tones("#9aa2ba"), shine = hex("#ffffff"), led = hex("#7dffb0"), mist = hex("#ffffff"), mistE = hex("#929bc4"), lcd = hex("#8fe8ff");
  OX = 40; OY = 59; K = 0.82;
  function arc(R, z, c, from, to, tol) {
    for (let a = from; a < to - 0.01; a += 0.2) line([Math.cos(a) * R, Math.sin(a) * R, z], [Math.cos(a + 0.2) * R, Math.sin(a + 0.2) * R, z], c, tol);
  }
  function scene(t) {
    const u = t / 48 * Math.PI * 2;
    // 脚と底
    for (const [x, y] of [[-13, 9], [9, -13], [13, 13]]) box(x, y, -1, 3, 3, 2, black, 1);
    cyl(0, 0, 0, 5, 20, 21, black);
    // 胴
    front(() => cyl(0, 0, 5, 26, 21, 21, (x, y, z, i, j, k) => {
      const g = Math.atan2(y, x);
      if (Math.abs(g - 1.95) < 0.14 || (z > 23.6 && z < 24.8)) return bright;
      return silver;
    }));
    // 取っ手
    for (const s of [-1, 1]) front(() => box(s * 15.6, -s * 15.6, 23, 3.4, 3.4, 2.2, black, 1.4));
    // 蓋
    front(() => cyl(0, 0, 26, 29, 22, 22, black));
    front(() => ell(0, 0, 29, 20, 20, 9, (x, y, z) => z < 29 ? null : Math.abs(Math.hypot(x, y) - 14.5) < 0.9 ? steel : silver));
    front(() => box(0, 0, 39, 8, 3, 1.6, black, 1));
    for (const s of [-1, 1]) front(() => cyl(s * 5, 0, 36, 38, 1.8, 1.8, black));
    // 蒸気弁（小刻みに揺れる）
    const rattle = (t % 24 < 14) ? Math.round(Math.sin(t * Math.PI / 2)) * 0.7 : 0;
    front(() => {
      cyl(-10, -5, 34, 38, 2.6, 2.4, black);
      cyl(-10 + rattle, -5, 38, 42, 3.6, 3, red);
      ell(-10 + rattle, -5, 42, 3, 3, 1.4, red);
    });
    mark([-10 + rattle, -3, 43], ["w"], { w: shine }, 5);
    // 正面の操作パネル
    rot(axis(0, 0, 1, -0.5), [0, 0, 0]);
    front(() => box(0, 20.4, 14, 9.6, 1.6, 8.4, black, 1.4));
    line([-5, 22.2, 19], [5, 22.2, 19], hex("#1b3150"), 4);
    line([-5, 22.2, 18], [5, 22.2, 18], lcd, 4);
    const press = t >= 8 && t < 12;
    front(() => prism(1, 21.6, press ? 22.6 : 23.6, Array.from({ length: 14 }, (_, i) => [Math.cos(i * Math.PI / 7) * 4, 12 + Math.sin(i * Math.PI / 7) * 4]), blue));
    mark([-1.4, 24, 13.4], ["ww", "w."], { w: hex("#c8ecff") }, 5);
    for (let k = 0; k < 3; k++) mark([-7 + k * 2.2, 22.4, 7.6], ["g"], { g: (Math.floor(t / 8) % 3) >= k ? led : hex("#3d6b58") }, 4);
    mark([6.6, 22.4, 12], ["o", ".", "o"], { o: hex("#ffc35a") }, 4);
    unrot();
    arc(21.2, 8, steel[1], -0.6, 2.2, 1.5);
    // 立ちのぼる蒸気
    const p = project([-10, -5, 45]);
    for (let n = 0; n < 4; n++) {
      const k = (t + n * 12) % 48, h = k * 0.24;
      if (k > 40) continue;
      drop(p[0] + Math.sin(k * 0.22 + n * 2) * 3 - k * 0.08, p[1] - h, k < 8 ? 1.2 : k < 20 ? 2.6 : k < 32 ? 2 : 1, mist, mistE);
    }
    twinkle(t, 20, 24, 40, hex("#bfe8ff"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return electric_multi_cooker_iso;
},
function(){
const alphabet_letter_stamps_iso = (() => {
  // 持ち手付きの木製文字はんこ収納箱　12fps・48コマ（2:1アイソメ立体）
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


  // 浅い仕切り木箱に赤いゴム面の木製はんこが整列。中央の一本が浮いてぽんと戻る
  const wood = tones("#b9783c", 0.45), woodL = tones("#dda866", 0.35), inner = tones("#8a5530", 0.45), handle = tones("#efc581", 0.35), knob = tones("#d8924a", 0.45);
  const rubber = tones("#e23a44"), mark2 = tones("#a82438"), brass = tones("#e6c25a");
  const shine = hex("#fff6d8"), pad = hex("#7a2434");
  OX = 40; OY = 46; K = 0.85;
  function stamp(x, y, z, face) {
    front(() => box(x, y, z + 1.6, 4, 4, 1.6, rubber));
    front(() => box(x, y, z + 5.6, 4.2, 4.2, 2.4, handle, 1));
    front(() => join(() => {
      cyl(x, y, z + 8, z + 11.6, 2, 1.6, knob);
      ell(x, y, z + 13, 3.1, 3.1, 2.4, knob);
    }, true));
    mark([x - 0.4, y + 1.4, z + 14], ["w"], { w: shine }, 5);
    // 文字のかわりの小さな図柄
    mark([x, y, z + 8.2], face, { p: pad }, 3);
  }
  function scene(t) {
    const u = t / 48 * Math.PI * 2;
    let h = 0;
    if (t >= 6 && t < 30) { const p = (t - 6) / 24; h = Math.sin(p * Math.PI) * 15; }
    else if (t >= 30 && t < 40) h = Math.abs(Math.sin((t - 30) / 10 * Math.PI * 2)) * 2.6 * (1 - (t - 30) / 10);
    // 箱の底と縁
    box(0, 0, -1, 21, 16, 2, inner);
    front(() => {
      box(0, -16.8, 2, 23, 1.4, 5, (x, y, z, i, j, k) => k > 0.9 ? woodL : wood);
      box(-21.6, 0, 2, 1.4, 16, 5, (x, y, z, i, j, k) => k > 0.9 ? woodL : wood);
      box(21.6, 0, 2, 1.4, 16, 5, (x, y, z, i, j, k) => k > 0.9 ? woodL : wood);
      box(0, 16.8, 0.4, 23, 1.4, 3.4, (x, y, z, i, j, k) => k > 0.9 ? woodL : wood);
    });
    front(() => box(0, 18.4, 0, 6, 0.5, 1.8, brass));
    for (const x of [-7, 7]) line([x, -15, 1.2], [x, 15, 1.2], woodL[2], 2);
    line([-20, 0, 1.2], [20, 0, 1.2], woodL[2], 2);
    const faces = [["p.p", ".p.", "p.p"], [".p.", "ppp", ".p."], ["ppp", "p.p", "ppp"], ["pp.", ".p.", ".pp"], [".p.", "p.p", "ppp"], ["ppp", ".p.", ".p."]];
    let n = 0;
    for (const y of [-7.6, 7.6]) for (const x of [-14, 0, 14]) {
      if (x === 0 && y > 0) stamp(x, y, 1 + h, faces[n]); else stamp(x, y, 1, faces[n]);
      n++;
    }
    // 浮いた位置の目印
    if (h > 4) {
      const p = project([0, 7.6, 1 + h]);
      for (const s of [-1, 1]) after.push(() => { for (let i = 0; i < 4; i++) pset(Math.round(p[0]) + s * 10, Math.round(p[1]) - 4 + i, mark2[3]); });
      twinkle(t, 14, p[0] + 9, p[1] - 17, hex("#ffd23f"));
    }
    if (t >= 30 && t < 34) {
      const p = project([0, 7.6, 2]), d = t - 30;
      for (const s of [-1, 1]) spark(p[0] + s * (9 + d), p[1] + 2 - d, 1, hex("#ffd23f"));
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return alphabet_letter_stamps_iso;
},
function(){
const apothecary_scale_counter_iso = (() => {
  // ガラス扉に薬瓶が並ぶ古風な調剤棚　12fps・48コマ（2:1アイソメ立体）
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


  // 暗い木の調剤棚。二枚のガラス扉の奥に琥珀色と青色の薬瓶、下段に引き出し。光沢が横切る
  const wood = tones("#6e3f28", 0.5), woodL = tones("#93592f", 0.45), back = tones("#41283a", 0.35), brass = tones("#e2b84c", 0.4);
  const amber = tones("#d9801e", 0.45), blue = tones("#2b78d4", 0.45), cork = tones("#d7ab72"), label = tones("#f6eeda", 0.25), marble = tones("#e6e2ea", 0.3);
  const glint = hex("#e9fbff"), glint2 = hex("#9fd4ea");
  OX = 40; OY = 58;
  function bottle(x, y, z, r, h, c) {
    cyl(x, y, z, z + h, r, r, (px, py, pz) => pz > z + h * 0.26 && pz < z + h * 0.5 && Math.abs(px - x) < r * 0.5 ? label : c);
    ell(x, y, z + h, r, r, r * 0.6, c);
    cyl(x, y, z + h, z + h + 2.6, r * 0.45, r * 0.45, c);
    ball([x, y, z + h + 3.2], r * 0.55, cork);
    line([x - r * 0.3, y + r + 0.2, z + 1.5], [x - r * 0.3, y + r + 0.2, z + h - 1], c[4], 2);
  }
  function scene(t) {
    const u = t / 48 * Math.PI * 2;
    rot(axis(0, 0, 1, -0.4), [0, 0, 0]);
    // 背板と側板
    box(0, -6.6, 27, 20, 1, 27, back);
    front(() => {
      box(-20.4, 0, 27, 1.8, 7.6, 27, wood);
      box(20.4, 0, 27, 1.8, 7.6, 27, wood);
      box(0, 0, 55.2, 23.4, 9, 1.8, woodL);
      box(0, 0, 52.4, 22.2, 8, 1.2, wood);
    });
    // 引き出し段
    front(() => box(0, 0, 6.5, 22.2, 7.8, 7, wood));
    front(() => box(0, 0, 14.8, 23.2, 8.8, 1.4, marble));
    for (const x of [-10.6, 10.6]) {
      front(() => box(x, 8, 6.6, 9.4, 0.6, 4.6, woodL));
      front(() => ball([x, 9.4, 7], 1.5, brass));
    }
    for (const x of [-20, 20]) front(() => box(x, 5, -1.4, 2.4, 3, 1.4, wood, 0.8));
    // 棚板と薬瓶
    front(() => box(0, -0.6, 34, 19, 6, 0.9, woodL));
    const sets = [[17, [[-13.6, 2.9, 9, amber], [-6, 2.5, 11, blue], [5.6, 2.9, 8, blue], [13.4, 2.6, 10, amber]]],
      [35, [[-13.8, 2.5, 8, blue], [-6.4, 2.9, 9, amber], [5.8, 2.5, 11, amber], [13.6, 2.8, 8.4, blue]]]];
    for (const [z, list] of sets) for (const [x, r, h, c] of list) front(() => bottle(x, -1, z, r, h, c));
    // 扉の枠
    front(() => {
      for (const x of [-18, -0.9, 0.9, 18]) box(x, 7, 33.4, 0.8, 0.7, 17.6, woodL);
      for (const z of [16.8, 50.2]) box(0, 7, z, 18.6, 0.7, 1, woodL);
    });
    for (const x of [-2.8, 2.8]) front(() => ball([x, 8.6, 31], 1.3, brass));
    for (const x of [-20.4, 20.4]) mark([x, 7.8, 50], ["gg", "gg"], { g: brass[3] }, 3);
    // ガラスの固定反射と流れる光沢
    for (const x of [-15, 3]) {
      line([x, 7.4, 43], [x + 5, 7.4, 49], glint2, 30);
      line([x, 7.4, 39], [x + 2, 7.4, 41.4], glint2, 30);
    }
    const sx = -34 + (t % 48) * 1.7;
    for (let z = 18; z <= 49; z++) {
      const x = sx + (z - 18) * 0.55;
      for (const [off, c] of [[0, glint], [3.6, glint2]]) {
        const p = x + off;
        if (p > -16.8 && p < 17 && Math.abs(p) > 2.2) mark([p, 7.6, z], ["g"], { g: c }, 30);
      }
    }
    unrot();
    twinkle(t, 34, 57, 26, hex("#ffe9a0"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return apothecary_scale_counter_iso;
},
function(){
const usb_midi_breath_pipe_iso = (() => {
  // 息を吹いて音を操る電子ウインド演奏機　12fps・48コマ（2:1アイソメ立体）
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


  // 斜めに立てた銀と黒の電子管楽器。金属キー、先端の吹き口、下から上へ波打つ青い光、USB端子
  const silver = tones("#c9cfe0", 0.45), black = tones("#32324a", 0.45), key = tones("#eef2fc", 0.35), ring = tones("#8e97b4", 0.45), mouth = tones("#4a4a66", 0.4);
  const cable = tones("#3a5f9a"), usb = tones("#d5dae8", 0.4), air = hex("#d8f4ff"), airE = hex("#5f9fd0"), dim = hex("#1d4c88"), mid = hex("#2f9cff"), hot = hex("#c4f6ff");
  OX = 22; OY = 60; K = 0.92;
  function scene(t) {
    const u = t / 48 * Math.PI * 2, bob = Math.sin(u) * 1;
    // 管は画面の右上へ傾ける
    const tilt = axis(1, 1, 0, 0.5 + Math.sin(u) * 0.025);
    rot(tilt, [0, 0, 0], [0, 0, bob]);
    front(() => cyl(0, 0, 0, 6, 4.2, 6, ring));
    front(() => cyl(0, 0, 6, 46, 6.4, 6.4, (x, y, z) => {
      const g = Math.atan2(y, x);
      if (z < 8.4 || z > 43.6) return ring;
      return g > 0.15 && g < 1.75 ? black : silver;
    }));
    front(() => cyl(0, 0, 46, 50, 7, 7, ring));
    front(() => cyl(0, 0, 50, 58, 6, 3, black));
    front(() => cyl(0, 0, 58, 65, 2.8, 1.7, mouth));
    front(() => ell(0, 0, 65, 2, 2, 1.4, silver));
    // タッチキー
    for (let k = 0; k < 6; k++) {
      const z = 14 + k * 5.4, on = Math.floor(t / 8) === k || (t >= 40 && k === 5 - Math.floor((t - 40) / 4));
      front(() => ball([Math.cos(1.62) * 6.6, Math.sin(1.62) * 6.6, z], 2, on ? tones("#8fe4ff", 0.3) : key));
      mark([Math.cos(1.6) * 7.4, Math.sin(1.6) * 9, z + 1], ["w"], { w: WHITE }, 6);
    }
    // 側面の小キー
    for (const z of [19, 30]) front(() => ball([Math.cos(0.05) * 6.6, Math.sin(0.05) * 6.6, z], 1.6, key));
    // 青い光の帯（息に合わせて下から上へ）
    const g = 0.82;
    for (let z = 9; z <= 43; z++) {
      const w = Math.sin(z * 0.34 - u * 4);
      const c = w > 0.6 ? hot : w > -0.2 ? mid : dim, a = g + Math.sin(z * 0.34 - u * 4 - 1) * 0.06;
      line([Math.cos(a) * 6.6, Math.sin(a) * 6.6, z], [Math.cos(a) * 6.6, Math.sin(a) * 6.6, z + 1], c, 5);
      for (const d of [0.14, -0.14]) line([Math.cos(a + d) * 6.6, Math.sin(a + d) * 6.6, z], [Math.cos(a + d) * 6.6, Math.sin(a + d) * 6.6, z + 1], w > 0.6 ? mid : c, 5);
    }
    const tip = project([0, 0, 68]), end = project([0, 0, 0]);
    unrot();
    // USBケーブル
    const e = [(end[0] - OX) / 2, -(end[0] - OX) / 2, OY - end[1]];
    front(() => wire([[e[0], e[1], e[2]], [e[0] + 3, e[1] + 5, -6], [e[0] + 11, e[1] + 2, -6], [e[0] + 15, e[1] - 5, -6], [e[0] + 17, e[1] - 10, -6]], cable[2], 2, cable[0]));
    front(() => box(e[0] + 18.6, e[1] - 12, -5.6, 2.4, 3.4, 1.8, usb, 0.6));
    mark([e[0] + 20, e[1] - 14, -3.6], ["k.k"], { k: black[0] }, 6);
    // 吹き込む息
    for (let n = 0; n < 3; n++) {
      const k = (t + n * 16) % 48;
      if (k >= 18) continue;
      drop(tip[0] - 13 + k * 0.55 - n, tip[1] + 1 + Math.sin(k * 0.5 + n) * 2, 1.8 - k * 0.07, air, airE);
    }
    twinkle(t, 6, 18, 27, mid);
    twinkle(t, 30, 58, 50, mid);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return usb_midi_breath_pipe_iso;
},
function(){
const seismic_shake_table_iso = (() => {
  // 建物の揺れを比べる理科の耐震実験台　12fps・48コマ（2:1アイソメ立体）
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


  // 灰色の固定台の上でばね支持の振動板が左右に揺れ、背高と背低の白い模型ビルが違う周期でしなる
  const base = tones("#6a7088", 0.45), plate = tones("#a8aec2", 0.4), white = tones("#f4f6fc", 0.3), floorC = tones("#c9cfe4", 0.35);
  const win = tones("#4f8fd8"), roofR = tones("#e8525a"), roofB = tones("#3f86e0"), coil = tones("#e0e6f4"), yellow = tones("#ffc933", 0.35), black = tones("#35354c");
  const arrow = hex("#ff9a2a");
  OX = 40; OY = 50; K = 0.79;
  function tower(x, y, n, half, step, amp, phase, roof) {
    for (let f = 0; f < n; f++) {
      const bend = amp * Math.pow((f + 1) / n, 1.4) * Math.sin(phase);
      const bx = x + bend, z = 6 + f * step;
      front(() => box(bx, y, z + step / 2 - 0.6, half, half, step / 2 - 0.6, (px, py, pz, i, j, k) => {
        if (k > 0.9) return white;
        const s = j > 0.9 ? px - bx : py - y, dz = pz - (z + step / 2 - 0.6);
        if (Math.abs(dz) < 1.7 && Math.abs(Math.abs(s) - half * 0.45) < 1.5) return win;
        return white;
      }));
      front(() => box(bx, y, z + step - 0.6, half + 1, half + 1, 0.7, floorC));
    }
    const top = x + amp * Math.sin(phase);
    front(() => box(top, y, 6 + n * step + 1.4, half - 0.6, half - 0.6, 1.4, roof, 0.8));
    return [top, y, 6 + n * step + 3];
  }
  function scene(t) {
    const u = t / 48 * Math.PI * 2;
    const shake = Math.sin(u * 4) * 2.4;
    // 固定台
    front(() => box(0, 0, -7, 25, 15, 3, (x, y, z, i, j, k) => j > 0.9 && z > -8.4 && z < -5.8 && x > -22 && x < 22 && ((x + z + 60) % 7) < 3.5 ? yellow : base, 1.5));
    for (const x of [-18, 18]) mark([x, 15.4, -5], ["rr", "rr"], { r: x < 0 ? hex("#5cf08a") : hex("#ff5f66") }, 4);
    // ばね
    for (const [x, y] of [[-19, -10], [19, -10], [-19, 11], [0, 11], [19, 11]]) {
      const pts = Array.from({ length: 15 }, (_, i) => {
        const p = i / 14, a = i * Math.PI / 2;
        return [x + shake * p + Math.cos(a) * 2.2, y + Math.sin(a) * 2.2, -4 + p * 7];
      });
      front(() => wire(pts, coil[2], 1, coil[0]));
    }
    // 振動板
    front(() => box(shake, 0, 4.4, 23, 13.6, 1.6, plate, 1));
    for (const [x, y] of [[-20, -11], [20, -11], [-20, 11], [20, 11], [0, 11]]) mark([x + shake, y, 6.2], ["kk"], { k: base[0] }, 3);
    const a = tower(-9 + shake, -2, 5, 5.8, 7.4, 4.2, u * 3 - 1.3, roofR);
    const b = tower(11 + shake, 1, 2, 6.4, 7.4, 1.8, u * 6 - 0.6, roofB);
    front(() => wire([a, [a[0], a[1], a[2] + 4]], black[2], 1, black[0]));
    mark([a[0], a[1], a[2] + 5], ["r"], { r: roofR[3] }, 5);
    // 揺れの向きを示す矢印
    const s = Math.round(shake);
    for (const side of [-1, 1]) {
      const p = project([side * 30, 0, -4]);
      after.push(() => {
        const x = Math.round(p[0]) - side * 4 + s, y = Math.round(p[1]) + (side < 0 ? 8 : -8);
        if (Math.abs(shake) > 0.8 && Math.sign(shake) === side) for (let i = 0; i < 4; i++) for (let j = -i; j <= i; j++) pset(x - side * i, y + j, arrow);
      });
    }
    mark([b[0], b[1], b[2] + 1], ["w"], { w: WHITE }, 4);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return seismic_shake_table_iso;
}
]);
