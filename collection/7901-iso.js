window.pixelBatch("7901-iso",[
function(){
const peak_flow_meter_iso = (() => {
  // 息の強さを測る喘息用ピークフロー計　12fps・48コマ（2:1アイソメ立体）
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


  // 横置きの円筒本体＋左に青い吹き口。赤い指標ピンが呼気で右へ跳ねて戻る
  const shell = tones("#e6e9f2", 0.42), blue = tones("#3f8fd0"), navy = tones("#2d4f7c");
  const zoneR = tones("#e84b52", 0.4), zoneY = tones("#ffcc33", 0.35), zoneG = tones("#3fbd68", 0.4);
  const red = tones("#e8283f", 0.45), tick = hex("#4a466a"), air = hex("#d8f4ff"), airEdge = hex("#5f9fd0");
  OX = 41; OY = 50;
  function circle(cy, cz, r) {
    return Array.from({ length: 16 }, (_, i) => [cy + Math.cos(i * Math.PI / 8) * r, cz + Math.sin(i * Math.PI / 8) * r]);
  }
  function scene(t) {
    let p = 0;
    if (t >= 6 && t < 12) p = 1 - Math.pow(1 - (t - 6) / 6, 3);
    else if (t >= 12 && t < 28) p = 1 + 0.07 * Math.exp(-(t - 12) / 3) * Math.sin((t - 12) * 1.5);
    else if (t >= 28 && t < 44) { const u = (t - 28) / 16; p = 1 - u * u * (3 - 2 * u); }
    const lift = t >= 6 && t < 10 ? 1 : 0, z = 14 + lift;
    // 握り手
    front(() => box(-6, 0, z - 14, 5, 6, 6, blue, 2));
    for (const h of [-16, -13]) line([-9.5, 6.2, z + h], [-2.5, 6.2, z + h], navy[1], 3);
    // 本体の筒と両端の輪
    front(() => prism(0, -17, 19, circle(0, z, 10), (x, y, zz, u, v, w) => {
      if (w > 0.3 || v > 0.5) {
        const h = zz - z;
        if (h > 1 && h < 8.2 && x > -13 && x < 16) return x < -3.5 ? zoneR : x < 6 ? zoneY : zoneG;
      }
      return shell;
    }));
    front(() => prism(0, 19, 22, circle(0, z, 10.6), blue));
    front(() => prism(0, -20, -17, circle(0, z, 10.6), blue));
    front(() => prism(0, -26, -20, circle(0, z, 6), shell));
    front(() => prism(0, -30, -26, circle(0, z, 7), (x) => x < -28.6 ? navy : blue));
    // 目盛り
    for (let k = 0; k <= 14; k++) {
      const x = -13 + k * 2.07, big = k % 3 === 0;
      line([x, 9.4, z + 4], [x, 9.4, z + (big ? 7 : 5.6)], tick, 3);
    }
    // 指標ピン
    const px = -12 + 26 * p;
    join(() => {
      box(px, 4, z + 11.6, 1, 1, 3, red);
      prism(1, 2.5, 5.5, [[px - 3.5, z + 18], [px + 3.5, z + 18], [px, z + 13]], red);
    }, true);
    wire([[px, 9.8, z + 1], [px, 9.8, z + 8], [px, 7, z + 11]], red[2], 2, red[0]);
    // 吹き込む息と勢い線
    if (t >= 2 && t < 18) {
      const q = (t - 2) / 16, m = project([-31, 0, z]);
      drop(m[0] - 2 - q * 2, m[1] - 3 - q * 11, 2.4 - q * 1.8, air, airEdge);
      drop(m[0] + 3 + q * 4, m[1] - 7 - q * 9, 1.8 - q * 1.4, air, airEdge);
    }
    const s = project([px, 4, z + 18]);
    if (t >= 9 && t < 17) for (let k = 0; k < 3; k++) after.push(() => { for (let i = 0; i < 4 - k; i++) pset(Math.round(s[0]) - 6 - i, Math.round(s[1]) - 2 + k * 3 - i, airEdge); });
    twinkle(t, 12, s[0] + 7, s[1] - 2, hex("#ffd83d"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return peak_flow_meter_iso;
},
function(){
const toy_cloth_activity_cube_iso = (() => {
  // 鏡や紐が付いた柔らかい布製の知育キューブ　12fps・48コマ（2:1アイソメ立体）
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


  // 上面＝赤、左面＝青（丸い安全鏡）、右面＝黄（花のアップリケ）の布キューブと布タグ
  const red = tones("#e8404a"), blue = tones("#2f7fe0"), yellow = tones("#ffc928", 0.4);
  const frame = tones("#fff3dc", 0.3), mirror = tones("#aac6e6", 0.35), green = tones("#3fc06a"), pink = tones("#ff74b0"), violet = tones("#9a62e0");
  const stitch = hex("#fff4d8"), shine = hex("#ffffff");
  OX = 40; OY = 52;
  function scene(t) {
    const u = t / 24 * Math.PI * 2;
    const q = Math.sin(u), sq = 1 + 0.09 * q, w = 1 - 0.05 * q;
    const a = 13.4 * w, c = 12.6 * sq, cz = c - 2;
    const cloth = (x, y, z, i, j, k) => {
      const lx = x / a, ly = y / a, lz = (z - cz) / c;
      if (k > 0.9) { // 上面：星形の当て布
        const r = Math.hypot(x, y), g = Math.atan2(y, x);
        if (r < 5.4 + 2.2 * Math.cos(g * 5)) return r < 2.4 ? yellow : frame;
        if (Math.max(Math.abs(lx), Math.abs(ly)) > 0.7 && Math.max(Math.abs(lx), Math.abs(ly)) < 0.8 && ((Math.floor((x + y) / 2.4)) & 1)) return stitch;
        return red;
      }
      if (j > 0.9) { // 左面：丸い鏡
        const d = Math.hypot(x, z - cz);
        if (d < 6.6) { const s = x - (z - cz) * 0.8 + 7 - ((t % 24) - 6) * 1.1; return Math.abs(s) < 1.3 ? shine : mirror; }
        if (d < 8.8) return frame;
        if (Math.max(Math.abs(lx), Math.abs(lz)) > 0.72 && Math.max(Math.abs(lx), Math.abs(lz)) < 0.82 && ((Math.floor((x + z) / 2.4)) & 1)) return stitch;
        return blue;
      }
      if (i > 0.9) { // 右面：花のアップリケ
        const dz = z - cz, r = Math.hypot(y, dz), g = Math.atan2(dz, y);
        if (r < 2.6) return red;
        if (r < 5.8 + 2 * Math.cos(g * 6)) return green;
        if (Math.max(Math.abs(ly), Math.abs(lz)) > 0.72 && Math.max(Math.abs(ly), Math.abs(lz)) < 0.82 && ((Math.floor((y + z) / 2.4)) & 1)) return stitch;
        return yellow;
      }
      return lz > 0.6 ? red : ly > 0.6 ? blue : yellow;
    };
    front(() => box(0, 0, cz, a, a, c, cloth, 3.6));
    // ひらひら揺れるリボンタグ
    const f = k => Math.sin(t / 12 * Math.PI * 2 + k * 1.7) * 2.2;
    const tag = (p, q2, m) => front(() => wire([p, [(p[0] + q2[0]) / 2, (p[1] + q2[1]) / 2, (p[2] + q2[2]) / 2 + 1.5], q2], m[2], 3, m[0]));
    tag([-a + 1, 5, cz + c - 1], [-a - 4.5, 5, cz + c + 2 + f(0)], green);
    tag([a - 1, -6, cz + c - 1], [a + 4, -6, cz + c + 1 + f(1)], pink);
    tag([-6, -a + 1, cz + c - 1], [-6, -a - 5, cz + c + 2 + f(2)], violet);
    tag([-a + 1, a - 1, cz + 3], [-a - 2.5, a + 2, cz + 1 + f(3)], yellow);
    tag([a - 1, a - 1, cz - 5], [a + 4, a + 4, cz - 7 + f(4)], red);
    tag([a - 1, -a + 1, cz - 2], [a + 3, -a - 2, cz - 3 + f(5)], blue);
    // 頂点の持ち手ループ
    const top = cz + c;
    front(() => wire([[-9, -7, top - 0.5], [-9, -7, top + 6 + q], [-4, -10, top + 6 + q], [-4, -10, top - 0.5]], violet[2], 2, violet[0]));
    if (q > 0.6) { spark(13, 22, 2, yellow[3]); spark(67, 25, 2, pink[3]); }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return toy_cloth_activity_cube_iso;
},
function(){
const canoe_polo_helmet_iso = (() => {
  // 顔面ガードが付いた青いカヌーポロ兜　12fps・48コマ（2:1アイソメ立体）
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


  // 青い丸帽体＋耳当て＋前面(+y側)の白いワイヤーフェイスガード。揺れて水しぶきが弾ける
  const blue = tones("#1f6fe0"), deep = tones("#173f8c"), wireC = tones("#f4f6ff", 0.25), strap = tones("#2b2b3e", 0.4);
  const water = hex("#c4f0ff"), waterEdge = hex("#3f8fd8"), hole = hex("#0f2658"), stripe = tones("#f2f5ff", 0.3);
  OX = 39; OY = 52;
  function scene(t) {
    const u = t / 48 * Math.PI * 2;
    const m = axis(1, -1, 0, Math.sin(u * 2) * 0.07);
    rot(m, [0, 0, 0], [0, 0, 1 + Math.sin(u * 2)]);
    // 内側の暗い影（顔の空間）
    ell(0, 2, 8, 14, 15, 12, (x, y, z) => z < 14 && y > 3 ? strap : null);
    // 帽体
    front(() => ell(0, -2, 15, 19, 19, 17, (x, y, z) => {
      if (z < 13 - Math.max(0, -y) * 0.6) return null;
      if (y > 8 && z < 19) return null;
      if (z < 15.6 - Math.max(0, -y) * 0.6) return deep;
      if (y > 8 && z < 21.5) return deep;
      if (Math.abs(x) < 2.4) return stripe;
      return blue;
    }));
    // 通気穴
    for (const [x, y, z] of [[-8, 2, 29.6], [8, 2, 29.6], [-9, -9, 28], [9, -9, 28], [-15, 4, 23], [15, 4, 23]]) {
      line([x - 1.5, y, z + 0.6], [x + 1.5, y, z + 0.6], hole, 5);
      line([x - 1, y + 0.8, z + 0.2], [x + 2, y + 0.8, z + 0.2], hole, 5);
    }
    // 耳当て
    for (const s of [-1, 1]) front(() => ell(s * 17.5, -3, 8, 4, 8, 9, (x, y, z) => Math.hypot(y + 3, z - 8) < 3.2 ? deep : blue));
    // ワイヤー：横の弧3本と縦の5本
    const arc = (z, rx, ry) => Array.from({ length: 13 }, (_, i) => {
      const g = i / 12 * Math.PI;
      return [Math.cos(g) * rx, Math.sin(g) * ry - 1, z];
    });
    front(() => {
      wire(arc(15, 18.5, 21), wireC[2], 2, strap[0]);
      wire(arc(8, 18, 22), wireC[3], 2, strap[0]);
      wire(arc(1, 15, 20), wireC[2], 2, strap[0]);
      for (const g of [0.2, 0.36, 0.5, 0.64, 0.8]) {
        const x = Math.cos(g * Math.PI), y = Math.sin(g * Math.PI);
        wire([[x * 18.5, y * 21 - 1, 15], [x * 18.6, y * 22.6 - 1, 8], [x * 15, y * 20 - 1, 1]], wireC[2], 1, strap[0]);
      }
    });
    // あご紐
    front(() => wire([[16, -1, 3], [12, 7, -4], [3, 12, -7], [-9, 9, -3], [-16, -1, 3]], strap[2], 2));
    unrot();
    // 水しぶき
    for (const [at, x, y, dx, dy] of [[0, 24, 26, -1, -1], [8, 56, 20, 1, -1], [16, 63, 40, 1, 0], [24, 18, 44, -1, 0], [32, 44, 17, 0, -1], [40, 62, 55, 1, 0]]) {
      const k = (t - at + 48) % 48;
      if (k >= 14) continue;
      for (const [ex, ey, r] of [[dx, dy, 1.6], [dx * 0.4 + dy * 0.6, dy * 0.4 - dx * 0.6, 0.8], [dx * 0.7 - dy * 0.5, dy * 0.7 + dx * 0.5, 0.5]])
        drop(x + ex * k * 0.7, y + ey * k * 0.7 + k * k * 0.03, r * (1 - k / 18), water, waterEdge);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return canoe_polo_helmet_iso;
},
function(){
const ski_bib_salopette_iso = (() => {
  // 肩紐と撥水生地の鮮やかな防寒スキー服　12fps・48コマ（2:1アイソメ立体）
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


  // 正面(+y)向きの胸当て付きスキーパンツ。白い切り替えと黒いサスペンダー、舞い落ちる雪結晶
  const teal = tones("#12b5cc"), deep = tones("#1668b8"), white = tones("#eef6ff", 0.35), black = tones("#2c2c42", 0.4), steel = tones("#c8ccdc");
  const snow = hex("#ffffff"), snowEdge = hex("#6b9fd8"), seam = hex("#0d5f88");
  OX = 40; OY = 60;
  function scene(t) {
    const u = t / 48 * Math.PI * 2, sway = Math.sin(u) * 0.05, lift = Math.round(Math.sin(u * 2));
    rot(mul(axis(0, 0, 1, -0.5), axis(0, 1, 0, sway)), [0, 0, 0], [0, 0, lift * 0.5]);
    // 脚
    for (const s of [-1, 1]) {
      front(() => cyl(s * 7.8, 0, 0, 22, 5.2, 6.6, (x, y, z) => z < 2.6 ? black : z < 6 ? white : z < 8 ? deep : teal));
      line([s * 7.8 + 1, 6, 7], [s * 7.6 + 1, 6.7, 19], seam, 3);
    }
    // 腰と胸当て
    front(() => box(0, 0, 25, 13.4, 7, 6, (x, y, z) => z > 28.6 ? black : z < 22 ? teal : x > 4 || x < -4 ? teal : deep, 3));
    front(() => prism(1, 3, 7.4, [[-11.5, 30], [11.5, 30], [9, 45], [-9, 45]], (x, y, z) => {
      if (z > 43) return white;
      if (z > 34 && z < 40 && Math.abs(x) < 5) return z > 38.8 ? black : deep;
      return Math.abs(x) > 8.6 - (z - 30) * 0.16 ? white : teal;
    }));
    line([0, 7.6, 30], [0, 7.6, 34], seam, 3);
    line([0, 7.2, 20], [0, 7.2, 27], seam, 3);
    // ベルトのバックル
    front(() => box(0, 7, 28.8, 2.4, 0.8, 1.6, steel));
    // サスペンダー（胸当ての金具→肩→背中で交差）
    for (const s of [-1, 1]) {
      front(() => wire([[s * 7.5, 7.6, 44], [s * 10, 4, 50], [s * 9.5, -2, 50], [s * 6, -6, 44], [s * 1, -6.5, 31]], black[2], 2, black[0]));
      front(() => box(s * 7.2, 7.8, 42.5, 1.8, 0.8, 1.8, steel));
    }
    unrot();
    // 雪結晶
    for (const [at, x, y, dx] of [[0, 27, 30, -1], [12, 55, 34, 1], [20, 22, 50, -1], [30, 58, 52, 1], [39, 58, 17, 1], [6, 22, 14, -1]]) {
      const k = (t - at + 48) % 48;
      if (k >= 22) continue;
      const cx = Math.round(x + dx * k * 0.4), cy = Math.round(y + k * 0.6), r = k < 3 || k > 18 ? 1 : 2;
      after.push(() => {
        const dots = [[0, 0]];
        for (let n = 1; n <= r; n++) dots.push([n, 0], [-n, 0], [0, n], [0, -n]);
        if (r > 1) dots.push([1, 1], [-1, -1], [1, -1], [-1, 1]);
        for (const [i, j] of dots) for (const [p, q] of [[1, 0], [-1, 0], [0, 1], [0, -1]])
          if (!buf[(cy + j + q) * SIZE + cx + i + p]) pset(cx + i + p, cy + j + q, snowEdge);
        for (const [i, j] of dots) pset(cx + i, cy + j, snow);
      });
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return ski_bib_salopette_iso;
},
function(){
const cucumber_lime_tonic_iso = (() => {
  // 薄切りきゅうりとライムの涼風トニック　12fps・48コマ（2:1アイソメ立体）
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


  // 背高グラス：炭酸の液柱にきゅうりの長いリボンが巻き、上に氷とライム輪切り
  const tonic = tones("#b6ecdc", 0.28), surf = tones("#dcfaee", 0.15), peel = tones("#2f8f45"), flesh = tones("#c4e87a", 0.3);
  const ice = tones("#d8f2ff", 0.3), lime = tones("#6cc43a"), pulp = tones("#d9f06a", 0.25), straw = tones("#ff6f7d", 0.4), base = tones("#a9d8e8", 0.3);
  const rim = hex("#f4ffff"), rimD = hex("#6fa8c4"), bubble = hex("#ffffff");
  OX = 40; OY = 62;
  function ellipse(z, r, c, from = 0, to = 24) {
    for (let i = from; i < to; i++) {
      const a = i / 24 * Math.PI * 2, b = (i + 1) / 24 * Math.PI * 2;
      line([Math.cos(a) * r, Math.sin(a) * r, z], [Math.cos(b) * r, Math.sin(b) * r, z], c, 3);
    }
  }
  function scene(t) {
    const u = t / 48 * Math.PI * 2;
    cyl(0, 0, 0, 4, 12.6, 13, base);
    front(() => cyl(0, 0, 4, 42, 13, 14.5, (x, y, z, i, j, k) => {
      const g = Math.atan2(y, x);
      if (k > 0.9) return surf;
      // きゅうりリボン2本（らせん）
      for (const off of [0, 3.6]) {
        const c = 21 + off * 2 + Math.sin(g * 1.7 + off + u) * 11 - off * 2.6, d = z - c;
        if (Math.abs(d) < 3.6) return Math.abs(d) > 2.2 ? peel : (Math.abs(d) < 0.7 && Math.sin(g * 11) > 0.3 ? peel : flesh);
      }
      // 液の中の小さなライム
      const lx = (g - 1.25) * 14, lz = z - 11 - Math.sin(u) * 1.2, r = Math.hypot(lx, lz);
      if (r < 6) return r > 4.6 ? lime : (Math.abs(Math.sin(Math.atan2(lz, lx) * 3)) < 0.22 || r < 1 ? surf : pulp);
      return tonic;
    }));
    // 浮かぶ氷
    for (const [x, y, ph, s] of [[-6, -2, 0, 0.3], [4, 6, 2.2, 0.9]]) {
      rot(axis(1, 1, 0.4, s * 0.5 + Math.sin(u + ph) * 0.15), [x, y, 43], [0, 0, Math.sin(u * 2 + ph)]);
      front(() => box(x, y, 43.5, 4.2, 4.2, 4.2, ice, 1.4));
      line([x - 3, y + 4.4, 46], [x + 2, y + 4.4, 46], bubble, 3);
      unrot();
    }
    // ストロー
    front(() => wire([[2, -5, 40], [9, -12, 60]], straw[2], 3, straw[0]));
    // 縁に刺したライム輪切り
    rot(axis(0, 0, 1, -0.55), [11, 0, 44]);
    front(() => prism(1, -1.4, 1.4, Array.from({ length: 18 }, (_, i) => [13 + Math.cos(i * Math.PI / 9) * 9, 45 + Math.sin(i * Math.PI / 9) * 9]), (x, y, z) => {
      const dx = x - 13, dz = z - 45, r = Math.hypot(dx, dz);
      if (r > 7.4) return lime;
      if (r > 6.2 || r < 1.4) return surf;
      return Math.abs(Math.sin(Math.atan2(dz, dx) * 4)) < 0.24 ? surf : pulp;
    }));
    unrot();
    // ガラスの縁と反射
    ellipse(46, 14.8, rim);
    ellipse(45, 14.8, rimD, -2, 10);
    for (const s of [-1, 1]) line([s * 10.4, -s * 10.4, 42], [s * 10.4, -s * 10.4, 46], rimD, 4);
    ellipse(4, 13.2, rimD, -2, 10);
    line([-3.2, 13.8, 8], [-3.6, 14.4, 37], bubble, 3);
    line([-1.8, 14, 30], [-1.8, 14.1, 36], bubble, 3);
    line([13.9, -2, 9], [14.4, -2, 22], rim, 3);
    // 立ちのぼる炭酸
    for (let k = 0; k < 11; k++) {
      const h = (t * (k % 3 === 0 ? 2 : 1) * 36 / 48 + k * 13) % 36, g = -0.3 + (k * 0.77) % 2.2;
      const p = project([Math.cos(g) * 14.6, Math.sin(g) * 14.6, 6 + h]);
      after.push(() => {
        const x = Math.floor(p[0] + Math.sin(h * 0.5 + k) * 0.8), y = Math.floor(p[1]);
        pset(x, y, bubble);
        if (k % 3 === 0) { pset(x + 1, y, rim); pset(x, y - 1, rim); }
      });
    }
    twinkle(t, 6, 24, 22, hex("#8fe8ff"));
    twinkle(t, 30, 60, 46, hex("#d8ff6a"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return cucumber_lime_tonic_iso;
},
function(){
const tin_shadow_box_moon_iso = (() => {
  // 三日月と星を奥行きよく重ねた切り絵灯箱　12fps・48コマ（2:1アイソメ立体）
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


  // 前面が開いた紺の木箱。奥の光板→奥雲→三日月と星→手前雲の順に奥行きをつけて重ねる
  const navy = tones("#26396e"), gold = tones("#ffc83a", 0.35), brass = tones("#d8a44a");
  const paperB = tones("#8c9cd8", 0.3), paperM = tones("#c6d0f4", 0.25), paperF = tones("#fbfdff", 0.22);
  const glow = [hex("#f7b062"), hex("#dc8766"), hex("#a86478"), hex("#714f7c"), hex("#453c72")];
  const backCloud = [[-15, 10, 7], [-7, 5, 8], [4, 8, 6], [13, 11, 8], [19, 5, 7]];
  const frontCloud = [[-17, 4, 6], [-9, 1, 6], [-1, -1, 6], [8, 1, 6], [16, 4, 6]];
  OX = 40; OY = 56;
  function cloud(x, z, list) {
    for (const c of list) { const a = x - c[0], b = (z - c[1]) * 1.15; if (a * a + b * b < c[2] * c[2]) return true; }
    return false;
  }
  function scene(t) {
    const u = t / 48 * Math.PI * 2, breath = (Math.sin(u) + 1) / 2, drift = Math.sin(u) * 1.4;
    rot(axis(0, 0, 1, -0.56), [0, 0, 0]);
    const W = 19.6, H = 39;
    box(0, -6.5, H / 2, W, 0.6, H / 2, (x, y, z) => {
      const d = Math.hypot(x + 3, z - 20) / (1 + breath * 0.32);
      return glow[d < 8 ? 0 : d < 12.5 ? 1 : d < 16.5 ? 2 : d < 21 ? 3 : 4];
    });
    box(0, -4.5, 10, W, 0.4, 11, (x, y, z) => cloud(x - drift, z, backCloud) || z < 3 ? paperB : null);
    // 三日月
    front(() => box(-4, -2, 21, 11, 0.7, 11, (x, y, z) => Math.hypot(x + 4, z - 21) < 10.4 && Math.hypot(x - 1.4, z - 24) > 8.8 ? gold : null));
    // 星（糸でつる）
    for (const [x, z, s, ph] of [[11, 24, 4.4, 0], [-15, 27, 3, 2], [6, 15, 2.8, 4]]) {
      const sx = x + Math.sin(u + ph) * 0.8;
      line([x, 0, H - 2], [sx, 0, z + s], brass[2], 1);
      front(() => box(sx, 0, z, s, 0.6, s, (px, py, pz) => {
        const a = Math.abs(px - sx), b = Math.abs(pz - z);
        return a * (b + 1.1) < s * 0.95 || b * (a + 1.1) < s * 0.95 ? gold : null;
      }));
    }
    front(() => box(0, 3, 5, W, 0.6, 7, (x, y, z) => cloud(x + drift, z, frontCloud) || z < 0.5 ? paperF : cloud(x + drift, z - 1.6, frontCloud) ? paperM : null));
    // 木枠
    front(() => {
      box(-W - 1.5, 0, H / 2, 2, 7, H / 2 + 2, navy);
      box(W + 1.5, 0, H / 2, 2, 7, H / 2 + 2, navy);
      box(0, 0, -1, W + 1, 7, 2, navy);
      box(0, 0, H + 0.5, W + 1, 7, 1.6, navy);
    });
    for (const x of [-W - 1.5, W + 1.5]) for (const z of [0, H]) mark([x, 7.2, z], ["gg", "gg"], { g: brass[3] }, 3);
    line([-W, 7.2, -1.4], [W, 7.2, -1.4], brass[2], 3);
    line([-W, 7.2, H + 1], [W, 7.2, H + 1], brass[2], 3);
    unrot();
    twinkle(t, 4, 31, 26, hex("#ffd45a"));
    twinkle(t, 22, 52, 34, hex("#ffd45a"));
    twinkle(t, 36, 27, 40, hex("#ffe9a0"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return tin_shadow_box_moon_iso;
},
function(){
const coconut_coir_fiber_iso = (() => {
  // 椰子の実から採れた茶色の繊維コイヤー束　12fps・48コマ（2:1アイソメ立体）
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


  // 画面の左右へ扇状に広がる赤褐色の繊維束（局所x=束の向き）。中央を麻紐で巻いて結ぶ
  const coir = [tones("#7a3f1f", 0.5), tones("#a45a2a"), tones("#c47838"), tones("#93492a"), tones("#dc9e58")];
  const core = tones("#74391d", 0.5), twine = tones("#ecd9a4", 0.4), husk = tones("#6d4a2a");
  OX = 40; OY = 45; K = 0.83;
  function rnd(n) { const v = Math.sin(n * 127.1 + 31.7) * 43758.5453; return v - Math.floor(v); }
  function ring(x, r) { return Array.from({ length: 17 }, (_, i) => { const a = i / 16 * Math.PI * 2; return [x, Math.cos(a) * r, 9 + Math.sin(a) * r]; }); }
  function scene(t) {
    const u = t / 48 * Math.PI * 2;
    rot(axis(0, 0, 1, -Math.PI / 4), [0, 0, 0]);
    front(() => chain([[-13, 0, 9], [-6, 0, 9], [0, 0, 9], [6, 0, 9], [13, 0, 9]], 4.6, 4.6, core));
    for (let n = 0; n < 62; n++) {
      const side = n & 1 ? 1 : -1, g = (n >> 1) * 2.39996 + (side > 0 ? 0.7 : 0), spread = Math.sqrt(rnd(n + 200));
      const len = 20 + rnd(n + 400) * 9, bend = (rnd(n + 600) - 0.5) * 7;
      const wave = Math.sin(u * 2 + side * 1.3 + rnd(n + 800) * 1.2) * 1.7;
      const cf = Math.cos(g) * spread, cz = Math.sin(g) * spread;
      const pts = [[side, cf * 3, 9 + cz * 3], [side * len * 0.4, cf * 5, 9 + cz * 6.5 + wave * 0.2],
        [side * len * 0.72, cf * 9, 9 + cz * 11 + bend * 0.4 + wave * 0.6],
        [side * len, cf * 14, 9 + cz * 18 + bend + wave * 1.4]];
      const c = coir[n % 5];
      wire(pts, c[cz > 0.45 ? 3 : cz > -0.2 ? 2 : 1], n % 4 === 0 ? 2 : 1, c[0]);
    }
    // 麻紐の巻き帯と蝶結び
    front(() => prism(0, -4, 4, ring(0, 7.6).slice(1).map(p => [p[1], p[2]]), (x, y, z) => ((x + 9 + (z - 9) * 0.25) % 2.8) < 0.8 ? husk : twine));
    front(() => {
      const s = Math.sin(u * 2);
      chain([[0, 8, 13], [-6, 9, 19 + s], [-9, 9, 14 + s], [-2, 9, 13]], 1.2, 1.2, twine);
      chain([[0, 8, 13], [6, 9, 19 - s], [9, 9, 14 - s], [2, 9, 13]], 1.2, 1.2, twine);
      chain([[-1, 9, 12], [-3, 11, 6], [-5 + s, 11, -1]], 1.2, 0.9, twine);
      chain([[1, 9, 12], [4, 11, 7], [4 + s, 12, 1]], 1.2, 0.9, twine);
      ball([0, 9, 13], 2.5, twine);
    });
    // こぼれ落ちた短い繊維
    for (const [x, y, dx, dy] of [[-17, 9, 6, 2], [9, 14, 5, -3], [18, 5, 4, 3]]) wire([[x, y, -9], [x + dx, y + dy, -9]], coir[2][2], 1, coir[0][0]);
    ell(-7, 15, -8, 2.4, 2, 1.5, husk);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return coconut_coir_fiber_iso;
},
function(){
const rebec_medieval_fiddle_iso = (() => {
  // 細長い洋梨型の胴を持つ中世の弓楽器レベック　12fps・48コマ（2:1アイソメ立体）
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


  // 涙型の木胴(+x側が胴)、指板と糸巻き、三本弦、往復する弓
  const wood = tones("#b5652a", 0.55), belly = tones("#d9964a", 0.4), ebony = tones("#3b2a38", 0.4), bone = tones("#f2e3c0", 0.35);
  const hair = hex("#fdf6e0"), stick = tones("#8c3b2a"), string = hex("#f6f1dc"), hole = hex("#3a1c1c"), note = hex("#3b2d66");
  OX = 40; OY = 47;
  function pear(k) {
    const half = [[-7, 3.4], [-3, 4.6], [1, 6.8], [6, 9.6], [12, 11.2], [18, 11], [23, 9], [26, 5.6], [27.5, 2]];
    return half.map(([x, y]) => [x, y * k]).concat(half.slice().reverse().map(([x, y]) => [x, -y * k]));
  }
  function scene(t) {
    const u = t / 48 * Math.PI * 2;
    rot(mul(axis(0, 0, 1, 0.34), axis(0, 1, 0, -0.16)), [0, 0, 0], [0, 0, Math.sin(u) * 0.8]);
    // 胴（下ほどすぼまる三段）と表板
    prism(2, -1, 2, pear(0.62), wood);
    prism(2, 2, 5, pear(0.88), wood);
    front(() => prism(2, 5, 7, pear(1), (x, y, z, i, j, k) => {
      if (k < 0.9) return wood;
      const e = Math.abs(y) > 8.4 - Math.max(0, x - 18) * 0.7 || x > 25;
      return e && x > 2 ? wood : belly;
    }));
    // 響孔
    for (const s of [-1, 1]) {
      line([9, s * 6.4, 7.3], [13, s * 5.6, 7.3], hole, 4);
      line([13, s * 5.6, 7.3], [15.5, s * 6.6, 7.3], hole, 4);
      mark([8, s * 6.4, 7.3], ["h"], { h: hole }, 4);
    }
    // 棹・指板・糸蔵
    front(() => box(-16, 0, 4.5, 10, 3.2, 2.5, wood, 1));
    front(() => box(-9, 0, 7.6, 13, 2.8, 0.7, ebony));
    front(() => prism(2, 2, 7, [[-25, 3], [-31, 5], [-33, 2], [-33, -2], [-31, -5], [-25, -3]], wood));
    for (const [x, s] of [[-27, 1], [-30.5, -1], [-30.5, 1]]) front(() => { chain([[x, s * 3, 5], [x, s * 8, 6.5]], 0.9, 0.9, ebony); ball([x, s * 8.6, 6.8], 1.9, bone); });
    front(() => box(14, 0, 8.6, 1, 4.6, 1.8, bone));
    front(() => prism(2, 6.6, 8.4, [[21, 2], [27, 3.6], [27, -3.6], [21, -2]], ebony));
    for (const y of [-2, 0, 2]) line([-26, y * 0.8, 9], [14, y * 1.6, 10.8], string, 3);
    for (const y of [-2, 0, 2]) line([14, y * 1.6, 10.8], [22, y, 9], string, 3);
    // 弓（y方向に往復）
    const b = Math.sin(u * 2) * 8;
    front(() => wire([[7, -17 + b, 13], [5, -13 + b, 17], [4, -2 + b, 18.5], [5, 9 + b, 17], [7, 17 + b, 13]], stick[2], 2, stick[0]));
    front(() => box(7, -16 + b, 13, 1.2, 2, 1.4, ebony));
    wire([[7.6, -16 + b, 12.4], [7.6, 17 + b, 12.4]], hair, 1, ebony[0]);
    unrot();
    // 音符
    for (const [at, x, y] of [[0, 50, 25], [16, 63, 34], [32, 40, 19]]) {
      const k = (t - at + 48) % 48;
      if (k >= 24) continue;
      const nx0 = Math.round(x + Math.sin(k * 0.4) * 2 + k * 0.15), ny0 = Math.round(y - k * 0.5);
      after.push(() => {
        const dots = [[0, 4], [1, 4], [0, 5], [1, 5], [-1, 5], [-1, 4], [2, 3], [2, 2], [2, 1], [2, 0], [2, -1], [3, 0], [4, 1]];
        for (const [i, j] of dots) for (const [p, q] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!buf[(ny0 + j + q) * SIZE + nx0 + i + p]) pset(nx0 + i + p, ny0 + j + q, hex("#fff4c0"));
        for (const [i, j] of dots) pset(nx0 + i, ny0 + j, note);
      });
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return rebec_medieval_fiddle_iso;
},
function(){
const animal_sea_bunny_slug_iso = (() => {
  // 白いもふもふと黒耳がウサギそっくりのゴマフビロード　12fps・48コマ（2:1アイソメ立体）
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


  // 白いふわふわの楕円体。黒い小点・二本の耳状触角・後ろの羽状えら。ゆっくり伸び縮みして進む
  const fur = tones("#f2f0f6", 0.3), dark = tones("#35283c", 0.4), dot = tones("#4b3a50", 0.4), foot = tones("#f3dccb", 0.3);
  const gill = tones("#e6dcea", 0.3), sand = tones("#c79c6c", 0.4), cheek = hex("#ffb0b8"), bubble = hex("#dff6ff"), bubbleE = hex("#5f9fd0");
  OX = 40; OY = 54;
  function rnd(n) { const v = Math.sin(n * 91.3 + 7.7) * 43758.5453; return v - Math.floor(v); }
  function scene(t) {
    const u = t / 48 * Math.PI * 2, st = Math.sin(u * 2), bob = Math.round(st * 0.8);
    // 足元の砂
    prism(2, -5, -3, Array.from({ length: 16 }, (_, i) => [Math.cos(i * Math.PI / 8) * 23, Math.sin(i * Math.PI / 8) * 23]), sand);
    for (let k = 0; k < 18; k++) {
      const x = ((rnd(k) * 34 - 17 - t * 6 / 48 * (k % 2 + 1) + 34 * 3 + 17) % 34) - 17, y = rnd(k + 50) * 30 - 15;
      line([x, y, -2.8], [x + 1, y, -2.8], sand[k % 3 ? 1 : 4], 2);
    }
    // 体の向きは手前左(+y)
    rot(axis(0, 0, 1, -0.35), [0, 0, 0], [0, st * 0.8, 0]);
    const a = 12.5 - st * 0.5, b = 17 + st * 1.1, c = 11 - st * 0.4;
    ell(0, 0, -1, a + 1, b + 1.5, 3, foot);
    const spot = (x, y, z) => fur;
    join(() => {
      ell(0, -1, 6, a, b, c, spot);
      // ふわふわ突起
      for (let n = 0; n < 62; n++) {
        const g = n * 2.39996, h = 0.95 - (n / 62) * 1.05, r = Math.sqrt(Math.max(0, 1 - h * h));
        const x = Math.cos(g) * r * a, y = Math.sin(g) * r * b - 1, z = 6 + h * c;
        const wig = Math.sin(u * 2 + n) * 0.25;
        ball([x * (1 + wig * 0.03), y, z + wig], 2.3, fur);
      }
    });
    for (let n = 0; n < 34; n++) {
      const g = n * 2.39996 + 1.1, h = 0.97 - (n / 34) * 0.85, r = Math.sqrt(1 - h * h);
      const p = [Math.cos(g) * r * (a + 2), Math.sin(g) * r * (b + 2) - 1, 6 + h * (c + 2)];
      mark(p, n % 3 ? ["d"] : ["dd"], { d: dot[2] }, 4);
    }
    // 触角（黒いうさ耳）
    for (const s of [-1, 1]) {
      const tw = Math.sin(u * 4 + s) * (t % 24 < 12 ? 2 : 0.6);
      const root = [s * 4, 7, 15], mid = [s * 6 + tw * 0.4, 6, 23], tip = [s * 8 + tw, 4, 31 + (s > 0 ? tw * 0.5 : 0)];
      front(() => {
        chain([root, mid], 1.5, 3, dark);
        chain([mid, tip], 3, 1.6, dark);
      });
      for (let k = 0; k < 3; k++) mark([mid[0] + s * (k - 1) * 0.6, 9.4, 20 + k * 3], ["w"], { w: dot[4] }, 6);
    }
    // 目と頬
    for (const s of [-1, 1]) {
      mark([s * 4.8, 17.6, 7], ["kw", "kk", "kk"], { k: dark[0], w: WHITE }, 7);
      mark([s * 8, 15.2, 4], ["ccc"], { c: cheek }, 7);
    }
    mark([0, 18.4, 4], ["m.m", ".m."], { m: dark[1] }, 7);
    // 後ろのえら
    for (let k = 0; k < 5; k++) {
      const g = (k - 2) * 0.45 + Math.sin(u * 2 + k) * 0.08;
      front(() => chain([[0, -12, 14], [Math.sin(g) * 7, -14 - Math.cos(g) * 2, 19 + Math.cos(g) * 3]], 1.8, 1.2, gill));
    }
    unrot();
    for (const [at, x] of [[0, 14], [24, 66]]) {
      const k = (t - at + 48) % 48;
      if (k < 30) drop(x + Math.sin(k * 0.3) * 2, 44 - k * 0.9, k < 8 ? 1 : 1.8, bubble, bubbleE);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return animal_sea_bunny_slug_iso;
},
function(){
const food_yakisoba_roll_bun_iso = (() => {
  // 紅生姜が映えるふんわりコッペの焼きそばパン　12fps・48コマ（2:1アイソメ立体）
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


  // 切れ目を入れたコッペパン（手前と奥の二枚）の間に焼きそば、紅生姜と青のり
  const crust = tones("#d9913f", 0.45), crumb = tones("#f7dda4", 0.25), noodle = tones("#b96a26", 0.45), noodleL = tones("#e09a45", 0.35);
  const ginger = tones("#e8264a", 0.4), nori = tones("#2f8a48"), cabbage = tones("#b8e07a", 0.3), plate = tones("#f2f4fb", 0.3), rimBlue = tones("#5f86c8", 0.3);
  const shine = hex("#fff3c0"), mist = hex("#ffffff"), mistE = hex("#9aa2c8");
  OX = 40; OY = 52; K = 0.93;
  function rnd(n) { const v = Math.sin(n * 57.9 + 3.1) * 43758.5453; return v - Math.floor(v); }
  function scene(t) {
    const u = t / 48 * Math.PI * 2;
    box(0, 0, -5, 27, 17, 1.2, (x, y, z, i, j, k) => k > 0.9 && (Math.abs(x) > 24 || Math.abs(y) > 14) ? rimBlue : plate, 4);
    const half = (cy, inward) => front(() => ell(0, cy, 2, 24, 7.6, 9.5, (x, y, z) => {
      if (z < -3.6) return null;
      if ((y - cy) * inward > 1.5 && z > 0) return crumb;
      return z < 2 ? crumb : crust;
    }));
    half(-7.5, 1);
    // 焼きそばの土台と麺
    front(() => ell(0, 0, 5.5, 21, 6, 6, noodle));
    for (let n = 0; n < 26; n++) {
      const x0 = -19 + (n % 13) * 3.1 + rnd(n) * 2, y0 = rnd(n + 30) * 8 - 4, ph = rnd(n + 60) * 6.3;
      const pts = Array.from({ length: 7 }, (_, i) => {
        const x = x0 + i * 1.3 - 3.5, y = y0 + Math.sin(i * 1.25 + ph) * 2.4;
        return [x, y, 11.5 + Math.cos(i * 0.9 + ph) * 1.3 - Math.abs(x) * 0.09 - Math.abs(y) * 0.2];
      });
      const c = n % 3 === 0 ? noodleL : noodle;
      wire(pts, c[n % 3 === 0 ? 3 : 2], 2, noodle[0]);
    }
    for (const [x, y] of [[-12, 2], [9, -2], [15, 2], [-3, -3]]) ell(x, y, 12.4 - Math.abs(x) * 0.09, 2.6, 1.8, 0.9, cabbage);
    // 紅生姜
    front(() => {
      for (let n = 0; n < 11; n++) {
        const x = -5 + rnd(n + 90) * 12, y = -2 + rnd(n + 100) * 5, a = rnd(n + 110) * 3.14;
        wire([[x - Math.cos(a) * 2.6, y - Math.sin(a) * 2.6, 13 + rnd(n) * 2], [x + Math.cos(a) * 2.6, y + Math.sin(a) * 2.6, 14 + rnd(n + 1) * 2]], ginger[n % 3 ? 2 : 3], 2, ginger[0]);
      }
    });
    for (let n = 0; n < 34; n++) {
      const x = rnd(n + 130) * 36 - 18, y = rnd(n + 170) * 8 - 4;
      mark([x, y, 13.2 - Math.abs(x) * 0.09], n % 4 ? ["g"] : ["gg"], { g: nori[n % 2 ? 2 : 1] }, 6);
    }
    half(7.5, -1);
    // パンの焼き色の照り
    for (const x of [-13, -4, 6]) {
      line([x, 11.5, 9.4], [x + 5, 11.5, 9.6], crust[4], 6);
      mark([x + 6.5, 11.6, 9], ["s"], { s: shine }, 7);
    }
    const g = Math.floor(t / 3) % 12;
    twinkle(t, 10, 33, 34, shine, 24);
    mark([-15 + g * 2.8, 0, 14], ["s"], { s: shine }, 5);
    // 香ばしい湯気
    for (const [x, ph] of [[-12, 0], [1, 16], [13, 32]]) {
      const k = (t + ph) % 48, p = project([x, -2, 17]);
      for (let i = 0; i < 9; i++) {
        const h = k * 0.35 + i * 1.5;
        if (h > 22 || k < i * 1.5) continue;
        drop(p[0] + Math.sin(h * 0.45 - u + ph) * 2.2, p[1] - h, i > 2 && i < 7 ? 0.9 : 0.4, mist, mistE);
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return food_yakisoba_roll_bun_iso;
}
]);
