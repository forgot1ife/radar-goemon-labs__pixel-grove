window.pixelBatch("8171-hi",[
function(){
const stork_clattering_bill_hi = (() => {
  // カタカタ鳴らすコウノトリの長嘴　12fps・48コマ
  const N = 164, T = 48, PI = Math.PI, TAU = PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), depth = new Float32Array(N * N);
  let cur = main, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const HC = {};
  function C(h) {
    let v = HC[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = HC[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const R = s => s.split(" ").map(v => C("#" + v));
  const INK = C("#241426"), WHITE = C("#fffdf6");
  function rnd(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const NZ = new Float32Array(16384);
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const gx = x >> 2, gy = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
      const a = rnd(gx, gy), b = rnd((gx + 1) & 31, gy), c = rnd(gx, (gy + 1) & 31), d = rnd((gx + 1) & 31, (gy + 1) & 31);
      NZ[(y << 7) | x] = a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
    }
  }
  const nz = (x, y) => NZ[((y & 127) << 7) | (x & 127)];
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, l, x, y) {
    const i = Math.floor(l * r.length + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.7);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const dot = (x, y, c) => put(Math.round(x), Math.round(y), c);
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = Math.ceil(Math.max(rx, ry)) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / a, v = (dy * ca - dx * sa) / b;
        if (u * u + v * v <= 1) put(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) dot(x, y, c);
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else ell(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t, k0 = s * s * s, k1 = 3 * s * s * t, k2 = 3 * s * t * t, k3 = t * t * t;
      out.push([k0 * a[0] + k1 * b[0] + k2 * c[0] + k3 * d[0], k0 * a[1] + k1 * b[1] + k2 * c[1] + k3 * d[1]]);
    }
    return out;
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 24) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return out;
  }
  const lit = (u, v) => {
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z);
  };
  // 丸みのある管。r0→r1 へ太さが変わり、左上光源で陰影が付く
  function tube(p, r0, r1, r, tex) {
    let X0 = N, Y0 = N, X1 = 0, Y1 = 0;
    const R0 = Math.max(r0, r1) + 1;
    for (const q of p) {
      X0 = Math.min(X0, q[0] - R0); Y0 = Math.min(Y0, q[1] - R0);
      X1 = Math.max(X1, q[0] + R0); Y1 = Math.max(Y1, q[1] + R0);
    }
    X0 = Math.max(0, Math.floor(X0)); Y0 = Math.max(0, Math.floor(Y0));
    X1 = Math.min(N - 1, Math.ceil(X1)); Y1 = Math.min(N - 1, Math.ceil(Y1));
    for (let y = Y0; y <= Y1; y++) depth.fill(0, y * N + X0, y * N + X1 + 1);
    const n = p.length - 1;
    for (let s = 0; s < n; s++) {
      const ax = p[s][0], ay = p[s][1], dx = p[s + 1][0] - ax, dy = p[s + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const ra = r0 + (r1 - r0) * s / n, rb = r0 + (r1 - r0) * (s + 1) / n, m = Math.max(ra, rb) + 1;
      for (let y = Math.floor(Math.min(ay, ay + dy) - m); y <= Math.max(ay, ay + dy) + m; y++) {
        for (let x = Math.floor(Math.min(ax, ax + dx) - m); x <= Math.max(ax, ax + dx) + m; x++) {
          if (x < 0 || y < 0 || x >= N || y >= N) continue;
          let t = ((x - ax) * dx + (y - ay) * dy) / L;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = x - ax - t * dx, ey = y - ay - t * dy, w = ra + (rb - ra) * t + 0.3;
          const d2 = (ex * ex + ey * ey) / (w * w);
          if (d2 > 1) continue;
          const h = 1.001 - d2, i = y * N + x;
          if (h <= depth[i]) continue;
          depth[i] = h;
          put(x, y, tone(r, lit(ex / w, ey / w) + (tex ? tex(x, y) : 0), x, y));
        }
      }
    }
  }
  const ball = (cx, cy, rx, ry, r, tex) => (x, y) => tone(r, lit((x - cx) / rx, (y - cy) / ry) + (tex ? tex(x, y) : 0), x, y);
  const lin = (x0, y0, x1, y1, r, tex) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => tone(r, 1 - ((x - x0) * dx + (y - y0) * dy) / L + (tex ? tex(x, y) : 0), x, y);
  };
  const cylX = (x0, x1, r, tex) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return tone(r, 0.08 + 0.86 * Math.max(0, Math.cos((u + 0.38) * 1.2)) + (tex ? tex(x, y) : 0), x, y);
  };
  const cylY = (y0, y1, r, tex) => (x, y) => {
    const u = (y - y0) / (y1 - y0) * 2 - 1;
    return tone(r, 0.08 + 0.86 * Math.max(0, Math.cos((u + 0.42) * 1.2)) + (tex ? tex(x, y) : 0), x, y);
  };
  // 部品を別の層へ描き、縁取りを付けてから重ねる
  function part(draw, edge = INK) {
    bx0 = by0 = N; bx1 = by1 = -1; cur = temp;
    draw();
    cur = main;
    if (bx1 < 0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function bake(draw) {
    main.fill(0); cur = main;
    draw();
    let x0 = N, y0 = N, x1 = -1, y1 = -1;
    for (let i = 0; i < N * N; i++) {
      if (!main[i]) continue;
      const x = i % N, y = (i / N) | 0;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, pix = new Uint32Array(w * h);
    for (let y = 0; y < h; y++) pix.set(main.subarray((y0 + y) * N + x0, (y0 + y) * N + x0 + w), y * w);
    main.fill(0);
    return { x: x0, y: y0, w, h, pix };
  }
  function blit(s, dx = 0, dy = 0) {
    for (let y = 0; y < s.h; y++) {
      const ty = s.y + y + dy;
      if (ty < 2 || ty > N - 3) continue;
      for (let x = 0; x < s.w; x++) {
        const c = s.pix[y * s.w + x], tx = s.x + x + dx;
        if (c && tx >= 2 && tx <= N - 3) main[ty * N + tx] = c;
      }
    }
  }
  // 斜めの光の帯が通る部分だけ、同じ色列の一段明るい色へ置き換える
  function sheen(ramps, pos, width, slope = 0.6) {
    const up = new Map();
    for (const r of ramps) for (let i = 0; i + 1 < r.length; i++) up.set(r[i], r[i + 1]);
    for (let y = 2; y < N - 2; y++) {
      const a = Math.round(pos - y * slope);
      for (let x = Math.max(2, a); x < Math.min(N - 2, a + width); x++) {
        const v = up.get(main[y * N + x]);
        if (v !== undefined && (x !== a && x !== a + width - 1 || (x + y) & 1)) main[y * N + x] = v;
      }
    }
  }
  function spark(x, y, s, c = C("#ffe770"), edge = INK) {
    x = Math.round(x); y = Math.round(y);
    if (s < 1) return;
    part(() => {
      for (let i = -s; i <= s; i++) {
        const k = Math.abs(i) >= s - 1 ? c : WHITE;
        put(x + i, y, k); put(x, y + i, k);
      }
      if (s > 2) rect(x - 1, y - 1, 3, 3, WHITE);
    }, edge);
  }
  function twinkle(f, at, x, y, c, edge) {
    const t = (f - at + T) % T;
    if (t < 10) spark(x, y, [1, 2, 3, 4, 5, 5, 4, 3, 2, 1][t], c, edge);
  }
  const wave = (f, k = 1, ph = 0) => Math.sin(f / T * TAU * k + ph);
  const mod = (a, m) => ((a % m) + m) % m;

  const BILL = R("58060c 8c0e10 c01c12 e83618 ff5a22 ff8438 ffb060 ffd8a0");
  const FEA = R("62688c 8c94b4 b8c0d8 d8deee eef2fa ffffff");
  const BLK = R("0c0a14 1a1826 2c2a3e 44425c 65647e");
  const EDGE = C("#2a1420");
  const horn = (x, y) => (nz(x, y * 4) - 0.5) * 0.14;
  const barb = (x, y) => (mod(Math.round(x * 0.7 + y + nz(x, y) * 5), 6) === 0 ? -0.12 : 0) + (nz(x * 3, y * 3) - 0.5) * 0.12;
  function feather(x, y, len, w, ang, r) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const P = (u, v) => [x + u * c - v * s, y + u * s + v * c];
    part(() => poly([P(0, -w * 0.5), P(len * 0.35, -w), P(len * 0.8, -w * 0.6), P(len, 0), P(len * 0.8, w * 0.6), P(len * 0.35, w), P(0, w * 0.5)],
      (px, py) => tone(r, 0.66 - ((px - x) * -s + (py - y) * c) / (w * 4) + ((px - x) * c + (py - y) * s) / len * 0.18, px, py)), r[0]);
    line(...P(3, 0), ...P(len * 0.86, 0), r[Math.max(1, r.length - 4)]);
  }
  function neck(f) {
    // 首と胸の羽毛（左下から頭へ）
    const n = bez([35, 131], [25, 110], [32, 91], [45, 72], 24);
    part(() => tube(n, 22, 18, FEA, barb), EDGE);
    for (let i = 0; i < 6; i++) feather(21 + i * 7, 117 + (i & 1) * 5 - i * 1.5 + Math.round(wave(f, 1, i) * 1), 30, 6, 1.5 - i * 0.09, FEA);
    for (let i = 0; i < 5; i++) feather(23 + i * 6, 133 - i * 2, 15, 4.5, 2.0 - i * 0.2, i < 2 ? BLK : FEA);
  }
  function render(f) {
    // 1回12コマでカタカタ
    const t = f % 12;
    const open = (f % 48) < 36 ? [0, 0.45, 1, 1, 0.6, 0.15, 0, 0.45, 0.9, 0.7, 0.3, 0][t] : Math.max(0, wave(f, 4)) * 0.2;
    const nod = Math.round(wave(f, 2) * 2 - open * 1.5);
    neck(f);
    const hx = 46, hy = 65 + nod;
    // 下の嘴
    const a = 0.2 + open * 0.24;
    const jx = 62, jy = hy + 5;
    const L = (u, v) => [jx + u * 0.88 * Math.cos(a) - v * Math.sin(a), jy + u * 0.88 * Math.sin(a) + v * Math.cos(a)];
    part(() => poly([L(0, -5), L(30, -4), L(62, -2), L(93, 0), L(92, 2), L(60, 6), L(28, 10), L(0, 12)], (x, y) => {
      const v = -(x - jx) * Math.sin(a) + (y - jy) * Math.cos(a);
      return tone(BILL, 0.62 - v / 22 + horn(x, y), x, y);
    }), EDGE);
    path([L(6, -2), L(60, 0), L(88, 1)], BILL[6]);
    // 上の嘴
    const b = 0.14 - open * 0.2;
    const U = (u, v) => [jx + u * 0.88 * Math.cos(b) - v * Math.sin(b), jy - 7 + u * 0.88 * Math.sin(b) + v * Math.cos(b)];
    part(() => poly([U(-4, -13), U(16, -11), U(40, -7), U(70, -3), U(96, 1), U(97, 3), U(93, 4), U(60, 5), U(30, 6), U(-2, 7)], (x, y) => {
      const v = -(x - jx) * Math.sin(b) + (y - jy + 7) * Math.cos(b);
      return tone(BILL, 0.56 - v / 19 + horn(x, y), x, y);
    }), EDGE);
    path([U(0, -10), U(24, -8), U(58, -3), U(90, 1)], BILL[7], 2);
    path([U(8, 2), U(48, 2), U(82, 2)], BILL[2]);
    path([U(10, -3), U(22, -3)], BILL[0], 2);
    // 頭
    part(() => ell(hx, hy, 23, 21, ball(hx, hy, 27, 25, FEA, barb)), EDGE);
    for (let i = 0; i < 4; i++) feather(36 - i * 1, 50 + nod + i * 8, 20 - i * 2, 4, 3.5 - i * 0.28 + wave(f, 2, i) * 0.04 - open * 0.1, FEA);
    // 目まわりの朱色の肌と瞳
    part(() => ell(57, hy - 4, 9, 7, ball(57, hy - 6, 12, 10, BLK.slice(1)), 0.2), BLK[0]);
    part(() => ell(56, hy - 5, 4.5, 4.5, ball(56, hy - 5, 6, 6, R("8c4a08 cc8410 f8c830 fff080"))), BLK[0]);
    ell(57, hy - 5, 2.2, 2.4, BLK[0]); dot(55, hy - 7, WHITE); dot(56, hy - 7, WHITE);
    path(bez([47, hy - 14], [53, hy - 17], [61, hy - 14], [68, hy - 8], 12), BLK[2], 2);
    // 弾む白い音粒
    for (let k = 0; k < 2; k++) {
      const s = mod(f - k * 6, 12) / 12;
      if (f % 48 >= 40) continue;
      for (const d of [-1, 1]) {
        const x = 121 + k * 9 + s * 12, y = 87 + d * (18 + s * 22) - Math.sin(s * PI) * 5;
        const r = 4.4 - s * 3;
        part(() => ell(x, y, r, r, ball(x, y, r + 1, r + 1, FEA.slice(2))), FEA[0]);
      }
    }
    if (open > 0.5) for (const [dy, len] of [[-12, 8], [0, 10], [12, 8]]) line(137, 93 + nod + dy, 137 + len * 0.9, 93 + nod + dy * 1.4, FEA[0], 2);
    twinkle(f, 14, 106, 56, FEA[3], EDGE);
    twinkle(f, 38, 84, 118, BILL[7], EDGE);
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    render(mod(Math.floor(frame), T));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stork_clattering_bill_hi;
},
function(){
const cooper_hoop_driver_hi = (() => {
  // 樽の鉄輪を打ち締める楔形の鉄締め具　12fps・48コマ
  const N = 164, T = 48, PI = Math.PI, TAU = PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), depth = new Float32Array(N * N);
  let cur = main, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const HC = {};
  function C(h) {
    let v = HC[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = HC[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const R = s => s.split(" ").map(v => C("#" + v));
  const INK = C("#241426"), WHITE = C("#fffdf6");
  function rnd(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const NZ = new Float32Array(16384);
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const gx = x >> 2, gy = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
      const a = rnd(gx, gy), b = rnd((gx + 1) & 31, gy), c = rnd(gx, (gy + 1) & 31), d = rnd((gx + 1) & 31, (gy + 1) & 31);
      NZ[(y << 7) | x] = a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
    }
  }
  const nz = (x, y) => NZ[((y & 127) << 7) | (x & 127)];
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, l, x, y) {
    const i = Math.floor(l * r.length + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.7);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const dot = (x, y, c) => put(Math.round(x), Math.round(y), c);
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = Math.ceil(Math.max(rx, ry)) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / a, v = (dy * ca - dx * sa) / b;
        if (u * u + v * v <= 1) put(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) dot(x, y, c);
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else ell(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t, k0 = s * s * s, k1 = 3 * s * s * t, k2 = 3 * s * t * t, k3 = t * t * t;
      out.push([k0 * a[0] + k1 * b[0] + k2 * c[0] + k3 * d[0], k0 * a[1] + k1 * b[1] + k2 * c[1] + k3 * d[1]]);
    }
    return out;
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 24) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return out;
  }
  const lit = (u, v) => {
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z);
  };
  // 丸みのある管。r0→r1 へ太さが変わり、左上光源で陰影が付く
  function tube(p, r0, r1, r, tex) {
    let X0 = N, Y0 = N, X1 = 0, Y1 = 0;
    const R0 = Math.max(r0, r1) + 1;
    for (const q of p) {
      X0 = Math.min(X0, q[0] - R0); Y0 = Math.min(Y0, q[1] - R0);
      X1 = Math.max(X1, q[0] + R0); Y1 = Math.max(Y1, q[1] + R0);
    }
    X0 = Math.max(0, Math.floor(X0)); Y0 = Math.max(0, Math.floor(Y0));
    X1 = Math.min(N - 1, Math.ceil(X1)); Y1 = Math.min(N - 1, Math.ceil(Y1));
    for (let y = Y0; y <= Y1; y++) depth.fill(0, y * N + X0, y * N + X1 + 1);
    const n = p.length - 1;
    for (let s = 0; s < n; s++) {
      const ax = p[s][0], ay = p[s][1], dx = p[s + 1][0] - ax, dy = p[s + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const ra = r0 + (r1 - r0) * s / n, rb = r0 + (r1 - r0) * (s + 1) / n, m = Math.max(ra, rb) + 1;
      for (let y = Math.floor(Math.min(ay, ay + dy) - m); y <= Math.max(ay, ay + dy) + m; y++) {
        for (let x = Math.floor(Math.min(ax, ax + dx) - m); x <= Math.max(ax, ax + dx) + m; x++) {
          if (x < 0 || y < 0 || x >= N || y >= N) continue;
          let t = ((x - ax) * dx + (y - ay) * dy) / L;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = x - ax - t * dx, ey = y - ay - t * dy, w = ra + (rb - ra) * t + 0.3;
          const d2 = (ex * ex + ey * ey) / (w * w);
          if (d2 > 1) continue;
          const h = 1.001 - d2, i = y * N + x;
          if (h <= depth[i]) continue;
          depth[i] = h;
          put(x, y, tone(r, lit(ex / w, ey / w) + (tex ? tex(x, y) : 0), x, y));
        }
      }
    }
  }
  const ball = (cx, cy, rx, ry, r, tex) => (x, y) => tone(r, lit((x - cx) / rx, (y - cy) / ry) + (tex ? tex(x, y) : 0), x, y);
  const lin = (x0, y0, x1, y1, r, tex) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => tone(r, 1 - ((x - x0) * dx + (y - y0) * dy) / L + (tex ? tex(x, y) : 0), x, y);
  };
  const cylX = (x0, x1, r, tex) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return tone(r, 0.08 + 0.86 * Math.max(0, Math.cos((u + 0.38) * 1.2)) + (tex ? tex(x, y) : 0), x, y);
  };
  const cylY = (y0, y1, r, tex) => (x, y) => {
    const u = (y - y0) / (y1 - y0) * 2 - 1;
    return tone(r, 0.08 + 0.86 * Math.max(0, Math.cos((u + 0.42) * 1.2)) + (tex ? tex(x, y) : 0), x, y);
  };
  // 部品を別の層へ描き、縁取りを付けてから重ねる
  function part(draw, edge = INK) {
    bx0 = by0 = N; bx1 = by1 = -1; cur = temp;
    draw();
    cur = main;
    if (bx1 < 0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function bake(draw) {
    main.fill(0); cur = main;
    draw();
    let x0 = N, y0 = N, x1 = -1, y1 = -1;
    for (let i = 0; i < N * N; i++) {
      if (!main[i]) continue;
      const x = i % N, y = (i / N) | 0;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, pix = new Uint32Array(w * h);
    for (let y = 0; y < h; y++) pix.set(main.subarray((y0 + y) * N + x0, (y0 + y) * N + x0 + w), y * w);
    main.fill(0);
    return { x: x0, y: y0, w, h, pix };
  }
  function blit(s, dx = 0, dy = 0) {
    for (let y = 0; y < s.h; y++) {
      const ty = s.y + y + dy;
      if (ty < 2 || ty > N - 3) continue;
      for (let x = 0; x < s.w; x++) {
        const c = s.pix[y * s.w + x], tx = s.x + x + dx;
        if (c && tx >= 2 && tx <= N - 3) main[ty * N + tx] = c;
      }
    }
  }
  // 斜めの光の帯が通る部分だけ、同じ色列の一段明るい色へ置き換える
  function sheen(ramps, pos, width, slope = 0.6) {
    const up = new Map();
    for (const r of ramps) for (let i = 0; i + 1 < r.length; i++) up.set(r[i], r[i + 1]);
    for (let y = 2; y < N - 2; y++) {
      const a = Math.round(pos - y * slope);
      for (let x = Math.max(2, a); x < Math.min(N - 2, a + width); x++) {
        const v = up.get(main[y * N + x]);
        if (v !== undefined && (x !== a && x !== a + width - 1 || (x + y) & 1)) main[y * N + x] = v;
      }
    }
  }
  function spark(x, y, s, c = C("#ffe770"), edge = INK) {
    x = Math.round(x); y = Math.round(y);
    if (s < 1) return;
    part(() => {
      for (let i = -s; i <= s; i++) {
        const k = Math.abs(i) >= s - 1 ? c : WHITE;
        put(x + i, y, k); put(x, y + i, k);
      }
      if (s > 2) rect(x - 1, y - 1, 3, 3, WHITE);
    }, edge);
  }
  function twinkle(f, at, x, y, c, edge) {
    const t = (f - at + T) % T;
    if (t < 10) spark(x, y, [1, 2, 3, 4, 5, 5, 4, 3, 2, 1][t], c, edge);
  }
  const wave = (f, k = 1, ph = 0) => Math.sin(f / T * TAU * k + ph);
  const mod = (a, m) => ((a % m) + m) % m;

  const WOOD = R("321608 56280e 7c3c14 a4581e cc7c30 eaa44c fccc7c");
  const IRON = R("14141e 262838 3c4054 585e74 7a8298 a8b0c2 d8dee8 ffffff");
  const OAK = R("2a1a10 44291a 624024 865a30 a87840 c89858 e4bc7c");
  const EDGE = C("#160a08");
  const grain = (x, y) => (nz(x * 5, y >> 1) - 0.5) * 0.34 + (rnd(x >> 2, y) - 0.5) * 0.08;
  const forge = (x, y) => (nz(x * 3, y * 3) - 0.5) * 0.3 + (rnd(x, y) > 0.93 ? -0.18 : 0);
  // 鉄輪を締めた樽の肩
  const barrel = bake(() => {
    const top = 106, half = y => 56 + Math.sin((y - top) / 60 * PI) * 7;
    const body = [];
    for (let y = top; y <= 142; y += 4) body.push([82 - half(y), y + 6]);
    for (let y = 142; y >= top; y -= 4) body.push([82 + half(y), y + 6]);
    body.splice(body.length / 2, 0, ...arcPts(82, 146, half(140), 6, PI, 0, 24));
    part(() => poly(body, cylX(20, 146, OAK, grain)), EDGE);
    for (let k = -5; k <= 5; k++) {
      const x = 82 + Math.sin(k / 6.4 * PI / 2) * 56;
      path(bez([x, 114], [x * 1.08 - 6.5, 126], [x * 1.08 - 6.5, 136], [x, 150], 20).filter(q => q[1] < 149), OAK[0]);
    }
    // 天板
    part(() => ell(82, 110, 56, 13, (x, y) => tone(OAK, 0.5 - (x - 82) / 220 + grain(y, x) + (mod(y, 7) === 0 ? -0.3 : 0), x, y)), EDGE);
    path(arcPts(82, 110, 56, 13, 0, TAU, 160), OAK[6], 3);
    path(arcPts(82, 111, 49, 10, 0, TAU, 140), OAK[0], 2);
    // 下の鉄帯
    const h2 = bez([21, 135], [40, 151], [124, 151], [143, 135], 40);
    part(() => tube(h2, 4, 4, IRON.slice(0, 6), forge), EDGE);
  });
  function hoop(drop) {
    const p = arcPts(82, 122 + drop, 62, 13, 0.02, PI - 0.02, 60);
    part(() => tube(p, 5, 5, IRON.slice(1), forge), EDGE);
    path(p.map(q => [q[0], q[1] - 3]), IRON[6]);
    for (let i = 6; i < 58; i += 12) ell(p[i][0], p[i][1], 1.6, 1.6, IRON[6]);
  }
  function render(f) {
    // 12コマで振り上げて打つ
    const t = f % 12;
    const lift = [0, 2, 4, 8, 11, 13, 14, 12, 8, 3, 0, 0][t];
    const hit = t === 10 || t === 11 || t === 0 || t === 1;
    blit(barrel);
    hoop(t === 10 || t === 11 ? 2 : t === 0 ? 1 : 0);
    const dy = -lift, dx = Math.round(lift * 0.35);
    const T0 = (x, y) => [x + dx, y + dy];
    // 木の柄
    const h = [T0(75, 82), T0(98, 57), T0(124, 30)];
    part(() => tube(bez(h[0], T0(82, 72), h[1], h[2], 24), 7, 9.5, WOOD, grain), EDGE);
    part(() => ell(h[2][0], h[2][1], 11, 9, ball(h[2][0], h[2][1], 13, 11, WOOD, grain), -0.75), EDGE);
    path(arcPts(h[2][0] + 1, h[2][1] - 1, 6, 4.5, 0, TAU, 24).map(q => q), WOOD[2]);
    path([T0(78, 75), T0(91, 61), T0(116, 34)], WOOD[6]);
    // 口金
    part(() => tube([T0(68, 89), T0(80, 77)], 10, 9.5, IRON), EDGE);
    line(...T0(71, 75), ...T0(82, 87), IRON[1], 2);
    // 扇形の鍛造鉄楔
    const wedge = [T0(62, 76), T0(81, 95), T0(70, 108), T0(59, 118), T0(45, 123), T0(35, 109), T0(30, 93), T0(41, 90), T0(52, 83)];
    part(() => poly(wedge, (x, y) => tone(IRON, 0.62 - (x - dx - 55) / 90 - (y - dy - 100) / 120 + forge(x - dx, y - dy), x, y)), EDGE);
    path([T0(61, 79), T0(52, 86), T0(42, 92), T0(33, 95)], IRON[6], 2);
    path([T0(79, 96), T0(68, 108), T0(46, 121)], IRON[1], 2);
    // 先端の溝
    part(() => tube([T0(35, 105), T0(46, 117)], 3, 3, IRON.slice(0, 4)), IRON[0]);
    path([T0(33, 101), T0(48, 117)], IRON[6]);
    path([T0(40, 106), T0(49, 115)], IRON[7]);
    for (const [x, y] of [[60, 92], [69, 99]]) { const q = T0(x, y); part(() => ell(q[0], q[1], 3, 3, ball(q[0], q[1], 4, 4, IRON)), IRON[0]); }
    if (hit) {
      const k = t >= 10 ? t - 10 : t + 2;
      spark(34, 122, 8 - k * 2, C("#ffc838"), EDGE);
      for (let i = 0; i < 9; i++) {
        const a = PI * 0.75 + i * PI / 6.5, d = 11 + k * 6 + (i % 3) * 2;
        const x = 34 + Math.cos(a) * d * 1.1, y = 120 + Math.sin(a) * d;
        line(x, y, x + Math.cos(a) * (6 - k), y + Math.sin(a) * (6 - k), C(i & 1 ? "#ff8c18" : "#ffd84c"), k < 2 ? 2 : 1);
      }
      for (const d of [-1, 1]) path(arcPts(40, 122, 20 + k * 5, 9 + k * 2, d > 0 ? -0.5 : PI - 0.3, d > 0 ? 0.3 : PI + 0.5, 10), C("#8c94b8"), 2);
    }
    sheen([IRON], mod(f * 5, 240) + 10, 6, 0.8);
    twinkle(f, 3, Math.round(124 + dx), Math.round(24 + dy), WOOD[6], EDGE);
    twinkle(f, 28, 126, 128, IRON[6], EDGE);
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    render(mod(Math.floor(frame), T));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cooper_hoop_driver_hi;
},
function(){
const char_globe_map_maker_hi = (() => {
  // 地球儀へ世界地図を貼る地球儀職人　12fps・48コマ
  const N = 164, T = 48, PI = Math.PI, TAU = PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), depth = new Float32Array(N * N);
  let cur = main, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const HC = {};
  function C(h) {
    let v = HC[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = HC[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const R = s => s.split(" ").map(v => C("#" + v));
  const INK = C("#241426"), WHITE = C("#fffdf6");
  function rnd(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const NZ = new Float32Array(16384);
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const gx = x >> 2, gy = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
      const a = rnd(gx, gy), b = rnd((gx + 1) & 31, gy), c = rnd(gx, (gy + 1) & 31), d = rnd((gx + 1) & 31, (gy + 1) & 31);
      NZ[(y << 7) | x] = a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
    }
  }
  const nz = (x, y) => NZ[((y & 127) << 7) | (x & 127)];
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, l, x, y) {
    const i = Math.floor(l * r.length + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.7);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const dot = (x, y, c) => put(Math.round(x), Math.round(y), c);
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = Math.ceil(Math.max(rx, ry)) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / a, v = (dy * ca - dx * sa) / b;
        if (u * u + v * v <= 1) put(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) dot(x, y, c);
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else ell(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t, k0 = s * s * s, k1 = 3 * s * s * t, k2 = 3 * s * t * t, k3 = t * t * t;
      out.push([k0 * a[0] + k1 * b[0] + k2 * c[0] + k3 * d[0], k0 * a[1] + k1 * b[1] + k2 * c[1] + k3 * d[1]]);
    }
    return out;
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 24) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return out;
  }
  const lit = (u, v) => {
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z);
  };
  // 丸みのある管。r0→r1 へ太さが変わり、左上光源で陰影が付く
  function tube(p, r0, r1, r, tex) {
    let X0 = N, Y0 = N, X1 = 0, Y1 = 0;
    const R0 = Math.max(r0, r1) + 1;
    for (const q of p) {
      X0 = Math.min(X0, q[0] - R0); Y0 = Math.min(Y0, q[1] - R0);
      X1 = Math.max(X1, q[0] + R0); Y1 = Math.max(Y1, q[1] + R0);
    }
    X0 = Math.max(0, Math.floor(X0)); Y0 = Math.max(0, Math.floor(Y0));
    X1 = Math.min(N - 1, Math.ceil(X1)); Y1 = Math.min(N - 1, Math.ceil(Y1));
    for (let y = Y0; y <= Y1; y++) depth.fill(0, y * N + X0, y * N + X1 + 1);
    const n = p.length - 1;
    for (let s = 0; s < n; s++) {
      const ax = p[s][0], ay = p[s][1], dx = p[s + 1][0] - ax, dy = p[s + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const ra = r0 + (r1 - r0) * s / n, rb = r0 + (r1 - r0) * (s + 1) / n, m = Math.max(ra, rb) + 1;
      for (let y = Math.floor(Math.min(ay, ay + dy) - m); y <= Math.max(ay, ay + dy) + m; y++) {
        for (let x = Math.floor(Math.min(ax, ax + dx) - m); x <= Math.max(ax, ax + dx) + m; x++) {
          if (x < 0 || y < 0 || x >= N || y >= N) continue;
          let t = ((x - ax) * dx + (y - ay) * dy) / L;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = x - ax - t * dx, ey = y - ay - t * dy, w = ra + (rb - ra) * t + 0.3;
          const d2 = (ex * ex + ey * ey) / (w * w);
          if (d2 > 1) continue;
          const h = 1.001 - d2, i = y * N + x;
          if (h <= depth[i]) continue;
          depth[i] = h;
          put(x, y, tone(r, lit(ex / w, ey / w) + (tex ? tex(x, y) : 0), x, y));
        }
      }
    }
  }
  const ball = (cx, cy, rx, ry, r, tex) => (x, y) => tone(r, lit((x - cx) / rx, (y - cy) / ry) + (tex ? tex(x, y) : 0), x, y);
  const lin = (x0, y0, x1, y1, r, tex) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => tone(r, 1 - ((x - x0) * dx + (y - y0) * dy) / L + (tex ? tex(x, y) : 0), x, y);
  };
  const cylX = (x0, x1, r, tex) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return tone(r, 0.08 + 0.86 * Math.max(0, Math.cos((u + 0.38) * 1.2)) + (tex ? tex(x, y) : 0), x, y);
  };
  const cylY = (y0, y1, r, tex) => (x, y) => {
    const u = (y - y0) / (y1 - y0) * 2 - 1;
    return tone(r, 0.08 + 0.86 * Math.max(0, Math.cos((u + 0.42) * 1.2)) + (tex ? tex(x, y) : 0), x, y);
  };
  // 部品を別の層へ描き、縁取りを付けてから重ねる
  function part(draw, edge = INK) {
    bx0 = by0 = N; bx1 = by1 = -1; cur = temp;
    draw();
    cur = main;
    if (bx1 < 0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function bake(draw) {
    main.fill(0); cur = main;
    draw();
    let x0 = N, y0 = N, x1 = -1, y1 = -1;
    for (let i = 0; i < N * N; i++) {
      if (!main[i]) continue;
      const x = i % N, y = (i / N) | 0;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, pix = new Uint32Array(w * h);
    for (let y = 0; y < h; y++) pix.set(main.subarray((y0 + y) * N + x0, (y0 + y) * N + x0 + w), y * w);
    main.fill(0);
    return { x: x0, y: y0, w, h, pix };
  }
  function blit(s, dx = 0, dy = 0) {
    for (let y = 0; y < s.h; y++) {
      const ty = s.y + y + dy;
      if (ty < 2 || ty > N - 3) continue;
      for (let x = 0; x < s.w; x++) {
        const c = s.pix[y * s.w + x], tx = s.x + x + dx;
        if (c && tx >= 2 && tx <= N - 3) main[ty * N + tx] = c;
      }
    }
  }
  // 斜めの光の帯が通る部分だけ、同じ色列の一段明るい色へ置き換える
  function sheen(ramps, pos, width, slope = 0.6) {
    const up = new Map();
    for (const r of ramps) for (let i = 0; i + 1 < r.length; i++) up.set(r[i], r[i + 1]);
    for (let y = 2; y < N - 2; y++) {
      const a = Math.round(pos - y * slope);
      for (let x = Math.max(2, a); x < Math.min(N - 2, a + width); x++) {
        const v = up.get(main[y * N + x]);
        if (v !== undefined && (x !== a && x !== a + width - 1 || (x + y) & 1)) main[y * N + x] = v;
      }
    }
  }
  function spark(x, y, s, c = C("#ffe770"), edge = INK) {
    x = Math.round(x); y = Math.round(y);
    if (s < 1) return;
    part(() => {
      for (let i = -s; i <= s; i++) {
        const k = Math.abs(i) >= s - 1 ? c : WHITE;
        put(x + i, y, k); put(x, y + i, k);
      }
      if (s > 2) rect(x - 1, y - 1, 3, 3, WHITE);
    }, edge);
  }
  function twinkle(f, at, x, y, c, edge) {
    const t = (f - at + T) % T;
    if (t < 10) spark(x, y, [1, 2, 3, 4, 5, 5, 4, 3, 2, 1][t], c, edge);
  }
  const wave = (f, k = 1, ph = 0) => Math.sin(f / T * TAU * k + ph);
  const mod = (a, m) => ((a % m) + m) % m;

  const SKIN = R("84422c aa6040 d08860 ecac80 fccca0 ffe4c4");
  const HAIR = R("6c6880 9490a4 bcb8c8 e0dce6 f8f6fa");
  const SMOCK = R("5c6484 868eac b0b8ce d4daea ecf0f8 ffffff");
  const SEA = R("0c2c5c 12447c 1c609c 2c80b8 4ca4d0 80c8e4");
  const LAND = R("244c20 3a6c26 58902e 82b03c b4d058 e0e884");
  const PAP = R("a8845c ccac7c ead4a4 faecc4 fff8e0");
  const BRS = R("5c3408 8c580c c08818 ecb830 ffe070 fff6b8");
  const WD = R("2c1408 4c240e 703818 965024 bc7434 dc9c50");
  const APR = R("3c2418 5c3820 80542c a8743c");
  const EDGE = C("#201020");
  const GX = 107, GY = 82, GR = 36;
  const grain = (x, y) => (nz(x, y * 6) - 0.5) * 0.3;
  // 経度方向に1周する大陸の模様を作っておく
  const MAP = new Uint8Array(128 * 64);
  for (const [u, v, a, b] of [[14, 18, 15, 10], [22, 27, 8, 8], [30, 42, 8, 13], [58, 17, 12, 8], [66, 33, 11, 14], [78, 15, 20, 10], [92, 24, 10, 8], [104, 45, 10, 7], [118, 12, 8, 5], [44, 8, 6, 4]]) {
    for (let y = 0; y < 64; y++) for (let x = 0; x < 128; x++) {
      let dx = Math.abs(x - u); dx = Math.min(dx, 128 - dx);
      if ((dx / a) ** 2 + ((y - v) / b) ** 2 < 0.5 + nz(x * 2, y * 2)) MAP[y * 128 + x] = 1;
    }
  }
  const stand = bake(() => {
    // 作業台
    part(() => rect(26, 136, 128, 9, cylY(133, 147, WD, grain)), EDGE);
    line(27, 137, 152, 137, WD[5]);
    part(() => rect(142, 145, 7, 9, cylX(142, 149, WD)), EDGE);
    // 地球儀の台と半円の金具
    part(() => ell(GX, 135, 20, 4.5, ball(GX, 133, 26, 8, BRS)), EDGE);
    part(() => rect(GX - 4, 122, 8, 12, cylX(GX - 4, GX + 4, BRS)), EDGE);
    part(() => tube(arcPts(GX, GY, GR + 6, GR + 6, -1.15, 1.9, 40), 3, 3, BRS), EDGE);
    part(() => ell(GX, 123, 9, 3.5, ball(GX, 122, 11, 5, BRS)), EDGE);
    // 糊の壺と地図片
    part(() => poly([[138, 120], [152, 120], [150, 135], [140, 135]], cylX(138, 152, R("3c5c74 5c8ca4 8cbcd0 c4e4ee"))), EDGE);
    part(() => rect(137, 117, 16, 4, cylX(137, 153, PAP)), EDGE);
    part(() => tube([[146, 118], [153, 103]], 2, 2, WD), EDGE);
  });
  function globe(f) {
    const spin = f * 128 / T;
    part(() => ell(GX, GY, GR, GR, (x, y) => {
      const u = (x - GX) / (GR + 0.3), v = (y - GY) / (GR + 0.3);
      const lat = Math.asin(Math.max(-1, Math.min(1, v))), c = Math.cos(lat) || 0.001;
      const lon = Math.asin(Math.max(-1, Math.min(1, u / c)));
      const mx = Math.floor(mod(lon / TAU * 128 - spin, 128)), my = Math.floor((lat / PI + 0.5) * 63);
      const land = MAP[my * 128 + mx], l = lit(u, v) + (nz(mx * 3, my * 3) - 0.5) * (land ? 0.28 : 0.08);
      if (mx % 16 === 0 || (my % 11 === 0 && !land)) return tone(PAP, l * 0.7, x, y);
      return tone(land ? LAND : SEA, l, x, y);
    }), EDGE);
    path(arcPts(GX, GY, GR - 4, GR - 4, 3.5, 4.3, 16), SEA[5]);
    dot(GX - 17, GY - 20, WHITE); dot(GX - 16, GY - 21, WHITE); rect(GX - 19, GY - 18, 2, 2, WHITE);
    part(() => ell(GX - 13, GY - 38, 3.6, 3.6, ball(GX - 13, GY - 38, 4.5, 4.5, BRS)), EDGE);
    part(() => ell(GX + 13, GY + 38, 3.6, 3.6, ball(GX + 13, GY + 38, 4.5, 4.5, BRS)), EDGE);
  }
  function render(f) {
    blit(stand);
    globe(f);
    const press = wave(f, 2), bob = Math.round(wave(f, 1));
    // 胴と前掛け
    part(() => poly([[20, 82 + bob], [34, 74 + bob], [54, 74 + bob], [66, 86 + bob], [70, 136], [72, 152], [14, 152], [12, 120]], (x, y) => tone(SMOCK, 0.78 - (x - 14) / 110 + Math.sin(x / 5 + (y - 90) / 14) * 0.1 - (y - 80) / 380, x, y)), EDGE);
    part(() => poly([[30, 100 + bob], [56, 100 + bob], [62, 150], [24, 150]], (x, y) => tone(APR, 0.72 - (x - 24) / 80 + (nz(x * 3, y * 3) - 0.5) * 0.2, x, y)), EDGE);
    for (const x of [32, 54]) line(x, 100 + bob, x + (x < 40 ? -4 : 2), 78 + bob, APR[1], 3);
    part(() => rect(33, 116, 20, 13, APR[2]), APR[0]);
    for (const [x, c] of [[37, "#e85840"], [42, "#f8d048"], [47, "#58a8e8"]]) line(x, 109, x + 1, 120, C(c), 2);
    // 頭
    const hy = 50 + bob + Math.round(Math.max(0, press));
    part(() => ell(44, hy, 21, 23, ball(44, hy - 2, 27, 30, SKIN)), EDGE);
    part(() => ell(28, hy + 3, 5, 7, ball(28, hy + 3, 7, 9, SKIN)), EDGE);
    part(() => {
      for (const [x, y, r] of [[30, -14, 9], [40, -21, 9], [52, -20, 8], [24, -5, 8], [22, 5, 6], [23, 13, 5]]) ell(x, hy + y, r, r * 0.85, ball(x, hy + y, r * 1.3, r * 1.2, HAIR, (a, b) => (nz(a * 4, b * 4) - 0.5) * 0.3));
    }, HAIR[0]);
    // 丸眼鏡と顔
    for (const [x, r] of [[47, 7.5], [62, 6]]) {
      ell(x, hy - 1, r, r, C("#d8ecf8"));
      ell(x + 2, hy - 1, 2, 2.8, EDGE); dot(x + 1, hy - 3, WHITE);
      path(arcPts(x, hy - 1, r, r, 0, TAU, 40), BRS[1], 2);
      path(arcPts(x, hy - 1, r - 2, r - 2, 3.4, 4.3, 8), WHITE);
    }
    line(54, hy - 2, 56, hy - 2, BRS[1], 2); line(29, hy - 1, 40, hy - 2, BRS[2], 2);
    for (const [x, w] of [[46, 7], [62, 5]]) line(x - w, hy - 11, x + w - 2, hy - 12, HAIR[1], 3);
    part(() => ell(58, hy + 8, 6, 5, ball(58, hy + 7, 8, 7, SKIN)), SKIN[0]);
    part(() => { ell(49, hy + 14, 10, 4.6, ball(49, hy + 12, 12, 7, HAIR), 0.25); ell(62, hy + 14, 7, 4, ball(62, hy + 12, 9, 6, HAIR), -0.25); }, HAIR[0]);
    line(52, hy + 19, 58, hy + 19, SKIN[0], 2);
    ell(40, hy + 8, 4, 2.6, (x, y) => ((x + y) & 1) ? C("#e8705c") : 0);
    // 地球儀へ添える地図片
    const gx = 76 + Math.round(press * 3), gy = 72 + Math.round(wave(f, 2, 1.4) * 4);
    const strip = bez([gx - 4, gy + 16], [gx - 2, gy - 8], [gx + 12, gy - 24], [gx + 28, gy - 28], 24);
    part(() => tube(strip, 6, 1.2, PAP), EDGE);
    path(strip.slice(2, 16), LAND[3], 3);
    path(strip.slice(5, 11), LAND[1]);
    // 奥の腕と手
    const hx2 = 84 + Math.round(wave(f, 2, 3) * 4), hy2 = 108 + Math.round(press * 2);
    part(() => tube([[56, 88 + bob], [68, 112], [hx2 - 6, hy2 + 1]], 7.5, 5.5, SMOCK), EDGE);
    part(() => ell(hx2, hy2, 6.5, 5.5, ball(hx2, hy2 - 1, 8, 7, SKIN)), EDGE);
    part(() => tube([[hx2 + 3, hy2 - 2], [hx2 + 9, hy2 - 5]], 2.4, 2, SKIN), EDGE);
    // 手前の腕と手（優しくなでる）
    part(() => tube([[30, 86 + bob], [44, 106], [gx - 9, gy + 15]], 9, 5.5, SMOCK), EDGE);
    part(() => ell(gx - 3, gy + 11, 6.5, 6, ball(gx - 3, gy + 10, 8, 8, SKIN)), EDGE);
    part(() => { tube([[gx - 1, gy + 8], [gx + 6, gy + 2]], 2.4, 2, SKIN); tube([[gx + 1, gy + 12], [gx + 8, gy + 8]], 2.2, 1.8, SKIN); }, EDGE);
    line(gx - 14, gy + 12, gx - 7, gy + 20, SMOCK[1], 2);
    twinkle(f, 8, 122, 54, SEA[5], EDGE);
    twinkle(f, 32, 134, 98, BRS[4], EDGE);
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    render(mod(Math.floor(frame), T));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return char_globe_map_maker_hi;
},
function(){
const dental_amalgam_capsule_hi = (() => {
  // 歯科材料を混ぜる小さな混合カプセル　12fps・48コマ
  const N = 164, T = 48, PI = Math.PI, TAU = PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), depth = new Float32Array(N * N);
  let cur = main, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const HC = {};
  function C(h) {
    let v = HC[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = HC[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const R = s => s.split(" ").map(v => C("#" + v));
  const INK = C("#241426"), WHITE = C("#fffdf6");
  function rnd(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const NZ = new Float32Array(16384);
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const gx = x >> 2, gy = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
      const a = rnd(gx, gy), b = rnd((gx + 1) & 31, gy), c = rnd(gx, (gy + 1) & 31), d = rnd((gx + 1) & 31, (gy + 1) & 31);
      NZ[(y << 7) | x] = a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
    }
  }
  const nz = (x, y) => NZ[((y & 127) << 7) | (x & 127)];
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, l, x, y) {
    const i = Math.floor(l * r.length + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.7);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const dot = (x, y, c) => put(Math.round(x), Math.round(y), c);
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = Math.ceil(Math.max(rx, ry)) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / a, v = (dy * ca - dx * sa) / b;
        if (u * u + v * v <= 1) put(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) dot(x, y, c);
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else ell(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t, k0 = s * s * s, k1 = 3 * s * s * t, k2 = 3 * s * t * t, k3 = t * t * t;
      out.push([k0 * a[0] + k1 * b[0] + k2 * c[0] + k3 * d[0], k0 * a[1] + k1 * b[1] + k2 * c[1] + k3 * d[1]]);
    }
    return out;
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 24) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return out;
  }
  const lit = (u, v) => {
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z);
  };
  // 丸みのある管。r0→r1 へ太さが変わり、左上光源で陰影が付く
  function tube(p, r0, r1, r, tex) {
    let X0 = N, Y0 = N, X1 = 0, Y1 = 0;
    const R0 = Math.max(r0, r1) + 1;
    for (const q of p) {
      X0 = Math.min(X0, q[0] - R0); Y0 = Math.min(Y0, q[1] - R0);
      X1 = Math.max(X1, q[0] + R0); Y1 = Math.max(Y1, q[1] + R0);
    }
    X0 = Math.max(0, Math.floor(X0)); Y0 = Math.max(0, Math.floor(Y0));
    X1 = Math.min(N - 1, Math.ceil(X1)); Y1 = Math.min(N - 1, Math.ceil(Y1));
    for (let y = Y0; y <= Y1; y++) depth.fill(0, y * N + X0, y * N + X1 + 1);
    const n = p.length - 1;
    for (let s = 0; s < n; s++) {
      const ax = p[s][0], ay = p[s][1], dx = p[s + 1][0] - ax, dy = p[s + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const ra = r0 + (r1 - r0) * s / n, rb = r0 + (r1 - r0) * (s + 1) / n, m = Math.max(ra, rb) + 1;
      for (let y = Math.floor(Math.min(ay, ay + dy) - m); y <= Math.max(ay, ay + dy) + m; y++) {
        for (let x = Math.floor(Math.min(ax, ax + dx) - m); x <= Math.max(ax, ax + dx) + m; x++) {
          if (x < 0 || y < 0 || x >= N || y >= N) continue;
          let t = ((x - ax) * dx + (y - ay) * dy) / L;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = x - ax - t * dx, ey = y - ay - t * dy, w = ra + (rb - ra) * t + 0.3;
          const d2 = (ex * ex + ey * ey) / (w * w);
          if (d2 > 1) continue;
          const h = 1.001 - d2, i = y * N + x;
          if (h <= depth[i]) continue;
          depth[i] = h;
          put(x, y, tone(r, lit(ex / w, ey / w) + (tex ? tex(x, y) : 0), x, y));
        }
      }
    }
  }
  const ball = (cx, cy, rx, ry, r, tex) => (x, y) => tone(r, lit((x - cx) / rx, (y - cy) / ry) + (tex ? tex(x, y) : 0), x, y);
  const lin = (x0, y0, x1, y1, r, tex) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => tone(r, 1 - ((x - x0) * dx + (y - y0) * dy) / L + (tex ? tex(x, y) : 0), x, y);
  };
  const cylX = (x0, x1, r, tex) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return tone(r, 0.08 + 0.86 * Math.max(0, Math.cos((u + 0.38) * 1.2)) + (tex ? tex(x, y) : 0), x, y);
  };
  const cylY = (y0, y1, r, tex) => (x, y) => {
    const u = (y - y0) / (y1 - y0) * 2 - 1;
    return tone(r, 0.08 + 0.86 * Math.max(0, Math.cos((u + 0.42) * 1.2)) + (tex ? tex(x, y) : 0), x, y);
  };
  // 部品を別の層へ描き、縁取りを付けてから重ねる
  function part(draw, edge = INK) {
    bx0 = by0 = N; bx1 = by1 = -1; cur = temp;
    draw();
    cur = main;
    if (bx1 < 0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function bake(draw) {
    main.fill(0); cur = main;
    draw();
    let x0 = N, y0 = N, x1 = -1, y1 = -1;
    for (let i = 0; i < N * N; i++) {
      if (!main[i]) continue;
      const x = i % N, y = (i / N) | 0;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, pix = new Uint32Array(w * h);
    for (let y = 0; y < h; y++) pix.set(main.subarray((y0 + y) * N + x0, (y0 + y) * N + x0 + w), y * w);
    main.fill(0);
    return { x: x0, y: y0, w, h, pix };
  }
  function blit(s, dx = 0, dy = 0) {
    for (let y = 0; y < s.h; y++) {
      const ty = s.y + y + dy;
      if (ty < 2 || ty > N - 3) continue;
      for (let x = 0; x < s.w; x++) {
        const c = s.pix[y * s.w + x], tx = s.x + x + dx;
        if (c && tx >= 2 && tx <= N - 3) main[ty * N + tx] = c;
      }
    }
  }
  // 斜めの光の帯が通る部分だけ、同じ色列の一段明るい色へ置き換える
  function sheen(ramps, pos, width, slope = 0.6) {
    const up = new Map();
    for (const r of ramps) for (let i = 0; i + 1 < r.length; i++) up.set(r[i], r[i + 1]);
    for (let y = 2; y < N - 2; y++) {
      const a = Math.round(pos - y * slope);
      for (let x = Math.max(2, a); x < Math.min(N - 2, a + width); x++) {
        const v = up.get(main[y * N + x]);
        if (v !== undefined && (x !== a && x !== a + width - 1 || (x + y) & 1)) main[y * N + x] = v;
      }
    }
  }
  function spark(x, y, s, c = C("#ffe770"), edge = INK) {
    x = Math.round(x); y = Math.round(y);
    if (s < 1) return;
    part(() => {
      for (let i = -s; i <= s; i++) {
        const k = Math.abs(i) >= s - 1 ? c : WHITE;
        put(x + i, y, k); put(x, y + i, k);
      }
      if (s > 2) rect(x - 1, y - 1, 3, 3, WHITE);
    }, edge);
  }
  function twinkle(f, at, x, y, c, edge) {
    const t = (f - at + T) % T;
    if (t < 10) spark(x, y, [1, 2, 3, 4, 5, 5, 4, 3, 2, 1][t], c, edge);
  }
  const wave = (f, k = 1, ph = 0) => Math.sin(f / T * TAU * k + ph);
  const mod = (a, m) => ((a % m) + m) % m;

  const WH = R("6c7694 949eb8 bcc6da dce4f0 f2f6fc ffffff");
  const BL = R("0c5074 1478a0 24a4c8 48c8e4 84e4f4 c8f8fc");
  const AG = R("3a4054 5c6478 848ea2 b4bcca dee4ec ffffff");
  const EDGE = C("#161c34");
  const ang = -0.63, ca = Math.cos(ang), sa = Math.sin(ang);
  function render(f) {
    // 左右の高速振動。12コマごとに一瞬ゆるむ
    const amp = (f % 24) < 18 ? 1 : 0.25;
    const ox = Math.round([0, 6, 0, -6][f % 4] * amp), oy = Math.round([0, -1, 0, 1][f % 4] * amp);
    const P = (u, v) => [82 + ox + u * ca - v * sa, 83 + oy + u * sa + v * ca];
    const shade = (r, x, y, extra = 0) => {
      const dx = x - 82 - ox, dy = y - 83 - oy, u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
      const cap = Math.max(0, Math.abs(u) - 40) / 26;
      return tone(r, lit(cap * Math.sign(u) * 0.9, v / 33) + extra + (u > -60 ? 0.02 : 0), x, y);
    };
    function half(sign) {
      const p = [P(0, -31), P(sign * 38, -31)];
      for (let i = 0; i <= 16; i++) { const a = -PI / 2 + i * PI / 16; p.push(P(sign * (38 + Math.cos(a) * 30), Math.sin(a) * 31)); }
      p.push(P(sign * 38, 31), P(0, 31));
      return p;
    }
    // 残像
    for (const d of [-1, 1]) {
      const s = d * (1 + (f % 2));
      if (amp < 1) continue;
      for (let k = 0; k < 3; k++) {
        const x = 82 + d * (63 + k * 4 + (f % 2));
        path(arcPts(82, 83, Math.abs(x - 82), 50 + k * 4, d > 0 ? -0.5 + k * 0.08 : PI - 0.5 + k * 0.08, d > 0 ? 0.5 - k * 0.08 : PI + 0.5 - k * 0.08, 18), k < 1 ? BL[1] : k < 2 ? BL[2] : BL[3], 2);
      }
    }
    part(() => poly(half(-1), (x, y) => shade(BL, x, y)), EDGE);
    part(() => poly(half(1), (x, y) => shade(WH, x, y)), EDGE);
    // 中央の継ぎ輪
    part(() => poly([P(-6, -34), P(6, -34), P(6, 34), P(-6, 34)], (x, y) => shade(WH, x, y, -0.14)), EDGE);
    for (const u of [-2, 2]) line(...P(u, -31), ...P(u, 31), WH[1]);
    for (const v of [-24, -12, 0, 12, 24]) line(...P(-5, v), ...P(5, v), WH[0]);
    // 水色側の窓と跳ねる銀粒
    const win = [];
    for (let i = 0; i < 32; i++) { const a = i / 32 * TAU; win.push(P(-34 + Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), 0.7) * 22, Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), 0.8) * 20)); }
    part(() => poly(win, (x, y) => {
      const dx = x - 82 - ox, dy = y - 83 - oy, v = -dx * sa + dy * ca;
      return tone(BL, 0.26 + v / 80 + (v > 6 ? 0.12 : 0), x, y);
    }), BL[0]);
    for (let k = 0; k < 13; k++) {
      const u = -34 + (rnd(k, 1) - 0.5) * 30 + wave(f, 6 + (k % 3), k * 2.1) * 5;
      const v = 12 - Math.abs(wave(f, 3 + (k % 4), k)) * (14 + rnd(k, 2) * 14);
      const q = P(Math.max(-50, Math.min(-18, u)), v), r = 3.4 + rnd(k, 3) * 2;
      part(() => ell(q[0], q[1], r, r, ball(q[0], q[1], r + 1, r + 1, AG)), AG[0]);
      rect(Math.round(q[0] - 2), Math.round(q[1] - 2), 2, 2, WHITE);
    }
    path([P(-52, -13), P(-44, -17), P(-24, -17)], BL[5], 2);
    path([P(-54, -6), P(-53, -9)], WHITE, 2);
    // 白側の光沢と目盛り
    path([P(10, -24), P(36, -24), P(48, -21), P(56, -14)], WHITE, 4);
    path([P(12, -16), P(30, -16)], WHITE, 2);
    path([P(10, 25), P(38, 25), P(52, 18)], WH[2], 3);
    part(() => poly([P(20, -7), P(48, -7), P(48, 9), P(20, 9)], (x, y) => shade(BL, x, y, 0.05)), BL[0]);
    part(() => poly([P(31, -5), P(37, -5), P(37, -2), P(40, -2), P(40, 4), P(37, 4), P(37, 7), P(31, 7), P(31, 4), P(28, 4), P(28, -2), P(31, -2)], WH[5]), BL[0]);
    // 端のつまみ
    for (const d of [-1, 1]) {
      part(() => poly([P(d * 67, -11), P(d * 74, -9), P(d * 74, 9), P(d * 67, 11)], (x, y) => shade(d < 0 ? BL : WH, x, y, -0.1)), EDGE);
    }
    twinkle(f, 0, 44, 40, BL[3], EDGE);
    twinkle(f, 12, 126, 120, C("#ffe06c"), EDGE);
    twinkle(f, 24, 112, 30, C("#ffe06c"), EDGE);
    twinkle(f, 36, 40, 128, BL[3], EDGE);
    for (const [x, y, at] of [[64, 22, 5], [142, 74, 19], [22, 88, 29], [96, 142, 41]]) if (mod(f - at, 48) < 6) spark(x, y, 3, C("#ffe06c"), EDGE);
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    render(mod(Math.floor(frame), T));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return dental_amalgam_capsule_hi;
},
function(){
const chuck_a_luck_cage_hi = (() => {
  // 砂時計金網で回る鳥籠サイコロ　12fps・48コマ
  const N = 164, T = 48, PI = Math.PI, TAU = PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), depth = new Float32Array(N * N);
  let cur = main, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const HC = {};
  function C(h) {
    let v = HC[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = HC[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const R = s => s.split(" ").map(v => C("#" + v));
  const INK = C("#241426"), WHITE = C("#fffdf6");
  function rnd(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const NZ = new Float32Array(16384);
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const gx = x >> 2, gy = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
      const a = rnd(gx, gy), b = rnd((gx + 1) & 31, gy), c = rnd(gx, (gy + 1) & 31), d = rnd((gx + 1) & 31, (gy + 1) & 31);
      NZ[(y << 7) | x] = a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
    }
  }
  const nz = (x, y) => NZ[((y & 127) << 7) | (x & 127)];
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, l, x, y) {
    const i = Math.floor(l * r.length + (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.7);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const dot = (x, y, c) => put(Math.round(x), Math.round(y), c);
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = Math.ceil(Math.max(rx, ry)) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / a, v = (dy * ca - dx * sa) / b;
        if (u * u + v * v <= 1) put(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) dot(x, y, c);
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else ell(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t, k0 = s * s * s, k1 = 3 * s * s * t, k2 = 3 * s * t * t, k3 = t * t * t;
      out.push([k0 * a[0] + k1 * b[0] + k2 * c[0] + k3 * d[0], k0 * a[1] + k1 * b[1] + k2 * c[1] + k3 * d[1]]);
    }
    return out;
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 24) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return out;
  }
  const lit = (u, v) => {
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z);
  };
  // 丸みのある管。r0→r1 へ太さが変わり、左上光源で陰影が付く
  function tube(p, r0, r1, r, tex) {
    let X0 = N, Y0 = N, X1 = 0, Y1 = 0;
    const R0 = Math.max(r0, r1) + 1;
    for (const q of p) {
      X0 = Math.min(X0, q[0] - R0); Y0 = Math.min(Y0, q[1] - R0);
      X1 = Math.max(X1, q[0] + R0); Y1 = Math.max(Y1, q[1] + R0);
    }
    X0 = Math.max(0, Math.floor(X0)); Y0 = Math.max(0, Math.floor(Y0));
    X1 = Math.min(N - 1, Math.ceil(X1)); Y1 = Math.min(N - 1, Math.ceil(Y1));
    for (let y = Y0; y <= Y1; y++) depth.fill(0, y * N + X0, y * N + X1 + 1);
    const n = p.length - 1;
    for (let s = 0; s < n; s++) {
      const ax = p[s][0], ay = p[s][1], dx = p[s + 1][0] - ax, dy = p[s + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const ra = r0 + (r1 - r0) * s / n, rb = r0 + (r1 - r0) * (s + 1) / n, m = Math.max(ra, rb) + 1;
      for (let y = Math.floor(Math.min(ay, ay + dy) - m); y <= Math.max(ay, ay + dy) + m; y++) {
        for (let x = Math.floor(Math.min(ax, ax + dx) - m); x <= Math.max(ax, ax + dx) + m; x++) {
          if (x < 0 || y < 0 || x >= N || y >= N) continue;
          let t = ((x - ax) * dx + (y - ay) * dy) / L;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = x - ax - t * dx, ey = y - ay - t * dy, w = ra + (rb - ra) * t + 0.3;
          const d2 = (ex * ex + ey * ey) / (w * w);
          if (d2 > 1) continue;
          const h = 1.001 - d2, i = y * N + x;
          if (h <= depth[i]) continue;
          depth[i] = h;
          put(x, y, tone(r, lit(ex / w, ey / w) + (tex ? tex(x, y) : 0), x, y));
        }
      }
    }
  }
  const ball = (cx, cy, rx, ry, r, tex) => (x, y) => tone(r, lit((x - cx) / rx, (y - cy) / ry) + (tex ? tex(x, y) : 0), x, y);
  const lin = (x0, y0, x1, y1, r, tex) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => tone(r, 1 - ((x - x0) * dx + (y - y0) * dy) / L + (tex ? tex(x, y) : 0), x, y);
  };
  const cylX = (x0, x1, r, tex) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return tone(r, 0.08 + 0.86 * Math.max(0, Math.cos((u + 0.38) * 1.2)) + (tex ? tex(x, y) : 0), x, y);
  };
  const cylY = (y0, y1, r, tex) => (x, y) => {
    const u = (y - y0) / (y1 - y0) * 2 - 1;
    return tone(r, 0.08 + 0.86 * Math.max(0, Math.cos((u + 0.42) * 1.2)) + (tex ? tex(x, y) : 0), x, y);
  };
  // 部品を別の層へ描き、縁取りを付けてから重ねる
  function part(draw, edge = INK) {
    bx0 = by0 = N; bx1 = by1 = -1; cur = temp;
    draw();
    cur = main;
    if (bx1 < 0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function bake(draw) {
    main.fill(0); cur = main;
    draw();
    let x0 = N, y0 = N, x1 = -1, y1 = -1;
    for (let i = 0; i < N * N; i++) {
      if (!main[i]) continue;
      const x = i % N, y = (i / N) | 0;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, pix = new Uint32Array(w * h);
    for (let y = 0; y < h; y++) pix.set(main.subarray((y0 + y) * N + x0, (y0 + y) * N + x0 + w), y * w);
    main.fill(0);
    return { x: x0, y: y0, w, h, pix };
  }
  function blit(s, dx = 0, dy = 0) {
    for (let y = 0; y < s.h; y++) {
      const ty = s.y + y + dy;
      if (ty < 2 || ty > N - 3) continue;
      for (let x = 0; x < s.w; x++) {
        const c = s.pix[y * s.w + x], tx = s.x + x + dx;
        if (c && tx >= 2 && tx <= N - 3) main[ty * N + tx] = c;
      }
    }
  }
  // 斜めの光の帯が通る部分だけ、同じ色列の一段明るい色へ置き換える
  function sheen(ramps, pos, width, slope = 0.6) {
    const up = new Map();
    for (const r of ramps) for (let i = 0; i + 1 < r.length; i++) up.set(r[i], r[i + 1]);
    for (let y = 2; y < N - 2; y++) {
      const a = Math.round(pos - y * slope);
      for (let x = Math.max(2, a); x < Math.min(N - 2, a + width); x++) {
        const v = up.get(main[y * N + x]);
        if (v !== undefined && (x !== a && x !== a + width - 1 || (x + y) & 1)) main[y * N + x] = v;
      }
    }
  }
  function spark(x, y, s, c = C("#ffe770"), edge = INK) {
    x = Math.round(x); y = Math.round(y);
    if (s < 1) return;
    part(() => {
      for (let i = -s; i <= s; i++) {
        const k = Math.abs(i) >= s - 1 ? c : WHITE;
        put(x + i, y, k); put(x, y + i, k);
      }
      if (s > 2) rect(x - 1, y - 1, 3, 3, WHITE);
    }, edge);
  }
  function twinkle(f, at, x, y, c, edge) {
    const t = (f - at + T) % T;
    if (t < 10) spark(x, y, [1, 2, 3, 4, 5, 5, 4, 3, 2, 1][t], c, edge);
  }
  const wave = (f, k = 1, ph = 0) => Math.sin(f / T * TAU * k + ph);
  const mod = (a, m) => ((a % m) + m) % m;

  const BRS = R("4a2804 744208 a4680e d0941c f0bc34 ffe064 fff6ac");
  const WD = R("2c0e0a 4e1a10 742a18 9c3e20 c05a2c e08048");
  const FELT = R("0c3c2c 126040 1a8450 2cac68");
  const EDGE = C("#200c08");
  const CX = 82, CY = 74;
  const grain = (x, y) => (nz(x, y * 6) - 0.5) * 0.3;
  const stand = bake(() => {
    part(() => poly([[20, 134], [144, 134], [152, 150], [12, 150]], lin(80, 132, 84, 152, WD, grain)), EDGE);
    part(() => ell(82, 137, 44, 5, lin(60, 130, 100, 146, FELT)), BRS[2]);
    line(14, 148, 150, 148, BRS[3], 2);
    for (const x of [22, 142]) part(() => ell(x, 145, 3, 3, ball(x, 145, 4, 4, BRS)), EDGE);
    for (const d of [-1, 1]) {
      const x = 82 + d * 56;
      part(() => tube([[x, 136], [x, 72]], 4.5, 4, BRS), EDGE);
      part(() => tube(bez([x, 118], [x - d * 2, 134], [x - d * 8, 136], [x - d * 18, 136], 14), 2.6, 2, BRS), EDGE);
      part(() => ell(x, 135, 9, 4, ball(x, 133, 11, 6, BRS)), EDGE);
      part(() => ell(x, 102, 6.5, 3.5, ball(x, 101, 8, 5, BRS)), EDGE);
    }
  });
  // ケージは中心軸まわりに回る。th=回転角
  function cage(f, th, front) {
    const c = Math.cos(th), s = Math.sin(th);
    const P = (x, y) => [CX + x * c - y * s, CY + x * s + y * c];
    const R0 = y => 11 + Math.pow(Math.abs(y) / 52, 0.8) * 31;
    if (!front) {
      // 奥の金網（暗い針金）
      for (let k = -2; k <= 2; k++) {
        const p = [];
        for (let y = -52; y <= 52; y += 4) p.push(P(Math.sin(k * 0.52 + 0.26) * R0(y), y));
        path(p, BRS[1]);
      }
      for (let y = -52; y <= 52; y += 13) path(arcPts(0, y, R0(y), R0(y) * 0.2, PI, TAU, 24).map(q => P(q[0], q[1])), BRS[1]);
      return;
    }
    for (let k = -3; k <= 3; k++) {
      const p = [];
      for (let y = -52; y <= 52; y += 4) p.push(P(Math.sin(k * 0.5) * R0(y), y));
      path(p, BRS[2], 2);
      path(p.map(q => [q[0] - 1, q[1]]), BRS[5]);
    }
    for (let y = -39; y <= 39; y += 13) {
      const p = arcPts(0, y, R0(y), R0(y) * 0.2, 0, PI, 24).map(q => P(q[0], q[1]));
      path(p, BRS[3]);
    }
    for (const y of [-52, 52]) {
      const rim = arcPts(0, y, R0(y), 7, 0, TAU, 48).map(q => P(q[0], q[1]));
      part(() => tube(rim, 3.2, 3.2, BRS), EDGE);
    }
    const waist = arcPts(0, 0, 13, 3.6, 0, PI, 16).map(q => P(q[0], q[1]));
    part(() => tube(waist, 3, 3, BRS), EDGE);
    for (const y of [-58, 58]) {
      const q = P(0, y);
      part(() => tube([P(0, y - Math.sign(y) * 6), q], 4, 3, BRS), EDGE);
      part(() => ell(q[0], q[1], 4.5, 4.5, ball(q[0], q[1], 5.5, 5.5, BRS)), EDGE);
    }
  }
  function die(x, y, rot, r, n) {
    const c = Math.cos(rot), s = Math.sin(rot), h = 9;
    const P = (u, v) => [x + u * c - v * s, y + u * s + v * c];
    part(() => {
      poly([P(-h, -h), P(h, -h), P(h + 5, -h - 4), P(-h + 5, -h - 4)], r[4]);
      poly([P(h, -h), P(h + 5, -h - 4), P(h + 5, h - 4), P(h, h)], r[1]);
      poly([P(-h, -h), P(h, -h), P(h, h), P(-h, h)], lin(x - 8, y - 9, x + 9, y + 10, r.slice(1, 5)));
    }, EDGE);
    path([P(-h + 1, -h + 1), P(h - 1, -h + 1)], r[4]);
    const spots = [[], [[0, 0]], [[-4, -4], [4, 4]], [[-5, -5], [0, 0], [5, 5]], [[-4, -4], [4, -4], [-4, 4], [4, 4]], [[-5, -5], [5, -5], [0, 0], [-5, 5], [5, 5]]][n];
    for (const [u, v] of spots) { const q = P(u, v); ell(q[0], q[1], 1.8, 1.8, WHITE); }
  }
  function render(f) {
    blit(stand);
    // 前半で半回転、間を置いて残りの半回転
    const ease = t => t * t * (3 - 2 * t);
    const spinT = f < 24 ? (f < 6 ? 0 : f < 18 ? ease((f - 6) / 12) : 1) : (f < 30 ? 1 : f < 42 ? 1 + ease((f - 30) / 12) : 2);
    const th = spinT * PI;
    cage(f, th, false);
    const moving = (f % 24) >= 6 && (f % 24) < 18;
    const set = [[R("5a0410 8c0c1c c41c2c ec4448 ff8478"), 0, 5], [R("0a2470 1040a8 1c64d8 4494f4 90c8ff"), 1, 3], [R("0c4a1c 147428 24a03c 48c858 98ec90"), 2, 4]];
    const rest = [[63, 105], [83, 108], [103, 104]];
    set.forEach(([r, i, n]) => {
      const t = f % 24;
      let x = rest[i][0], y = rest[i][1], rot = [-0.12, 0.06, 0.2][i];
      if (moving) {
        const u = (t - 6) / 12, k = Math.sin(u * PI);
        const mid = [[54, 72], [108, 62], [111, 84]][i];
        x += (mid[0] - x) * k + Math.sin(u * PI * 3 + i) * 3 * k;
        y += (mid[1] - y) * k + Math.sin(u * PI * 4 + i * 2) * 4 * k;
        rot += u * TAU * (i === 1 ? -1 : 1);
      } else if (t >= 18) {
        y -= Math.round(Math.abs(Math.sin((t - 18) / 6 * PI * 2)) * 6 * (1 - (t - 18) / 6));
      }
      die(x, y, rot, r, moving && (t + i) % 4 < 2 ? 1 + ((n + t + i) % 5) : n);
    });
    cage(f, th, true);
    // 軸受け
    for (const d of [-1, 1]) {
      part(() => tube([[82 + d * 56, CY], [82 + d * 40, CY]], 3.2, 3.2, BRS), EDGE);
      part(() => ell(82 + d * 56, CY, 8, 8, ball(82 + d * 56, CY, 10, 10, BRS)), EDGE);
      part(() => ell(82 + d * 56, CY, 3, 3, ball(82 + d * 56, CY, 4, 4, WD)), BRS[0]);
    }
    part(() => rect(146, CY - 2, 6, 4, BRS[3]), EDGE);
    part(() => tube([[152, CY], [152, CY + Math.round(Math.cos(th * 2) * 14)]], 2.6, 2.6, BRS), EDGE);
    part(() => ell(152, CY + Math.round(Math.cos(th * 2) * 14), 3.8, 3.8, ball(152, CY + Math.cos(th * 2) * 14, 5, 5, WD)), EDGE);
    if (moving) for (const d of [-1, 1]) path(arcPts(82, CY, 66, 64, d > 0 ? -1.2 + spinT : PI - 1.2 + spinT, d > 0 ? -0.75 + spinT : PI - 0.75 + spinT, 14), C("#8c94b8"), 2);
    sheen([BRS], mod(f * 5, 240) + 10, 7, 0.7);
    twinkle(f, 19, 30, 28, BRS[5], EDGE);
    twinkle(f, 43, 134, 40, BRS[5], EDGE);
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    render(mod(Math.floor(frame), T));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return chuck_a_luck_cage_hi;
},
function(){
const electric_salad_spinner_hi = (() => {
  // ボタンで野菜の水を切る電動水切り　12fps・48コマ
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(A);
  let g = fb, ox = 0, oy = 0, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const hexCache = {}, rampCache = {}, layers = {}, pool = [];

  function col(h) {
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = (a >> 8) & 255, bb = (a >> 16) & 255;
    return (0xff000000 | (Math.round(bb + (((b >> 16) & 255) - bb) * t) << 16) | (Math.round(gg + (((b >> 8) & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 暗い順に並べた色列から中間色を足した階調表を作る
  function ramp(s) {
    let r = rampCache[s];
    if (r) return r;
    const src = s.split(" ").map(h => col("#" + h));
    const n = (src.length - 1) * 2 + 1;
    r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, i >> 1);
      r[i] = mix(src[k], src[k + 1], i / 2 - k);
    }
    return (rampCache[s] = r);
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 質感：明るさの増減を返す
  const TX = {
    wood: (x, y) => { const w = y * 0.42 + noise(x * 0.05, y * 0.11) * 6; return ((w % 2 + 2) % 2 < 0.32 ? -0.16 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.12; },
    woodv: (x, y) => TX.wood(y, x),
    cloth: (x, y) => ((x + y * 2) % 4 === 0 ? -0.08 : (x * 2 + y) % 5 === 0 ? 0.06 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    brush: (x, y) => (noise(x * 0.06, y * 1.3) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.24 + (hash(x, y) > 0.94 ? 0.14 : hash(x, y) < 0.06 ? -0.15 : 0),
    fur: (x, y) => (noise(x * 0.75 + y * 0.25, y * 0.24) - 0.5) * 0.34,
    leaf: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.2 + (hash(x, y) > 0.96 ? 0.12 : 0),
    skin: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.1 + (hash(x >> 1, y >> 1) > 0.9 ? -0.09 : 0),
    fry: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.36 + (noise(x * 0.8, y * 0.8) - 0.5) * 0.2,
    soft: (x, y) => (noise(x * 0.09, y * 0.09) - 0.5) * 0.08
  };

  function put(x, y, c) {
    x += ox; y += oy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function tone(r, t, x, y, tex) {
    if (tex) t += tex(x, y);
    t += (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.09;
    const k = Math.round(t * (r.length - 1));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 自由形状：fnが明るさ(0〜1)を返す。null は塗らない
  function area(x0, y0, x1, y1, m, fn, tex) {
    const r = ramp(m);
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, tone(r, t, x, y, tex));
      }
    }
  }
  // 球状の陰影を持つ楕円
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const r = ramp(m), a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42 + (o.b || 0);
        if (ny > 0.4 && d > 0.7) t += 0.11;
        if (o.sh) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.94) t += (h - 0.94) * 8 * o.sh; }
        put(x, y, tone(r, t, x, y, o.tex));
      }
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 面取りのある多角形（左上が明るく右下が暗い）
  function poly(p, m, o) {
    o = o || {};
    const r = ramp(m);
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const base = o.t === undefined ? 0.56 : o.t, gr = o.g === undefined ? 0.4 : o.g, bv = o.bv === undefined ? 2 : o.bv;
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(c); x++) {
        if (!inside(p, x, y)) continue;
        let t = base + gr * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
        if (bv) {
          if (!inside(p, x - bv * 0.6, y - bv)) t += 0.2;
          else if (!inside(p, x + bv * 0.6, y + bv)) t -= 0.2;
        }
        put(x, y, tone(r, t, x, y, o.tex));
      }
    }
  }
  const tD = new Float32Array(A), tX = new Float32Array(A), tY = new Float32Array(A), tS = new Float32Array(A), tM = new Int32Array(A);
  let mark = 0;
  // 折れ線に沿った丸棒（円柱の陰影）。band(s,side) で位置ごとの縞や節を足せる
  function tube(p, r0, r1, m, o) {
    o = o || {};
    const r = ramp(m), seg = [], R = Math.max(r0, r1), hits = [];
    let total = 0;
    for (let i = 1; i < p.length; i++) { const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); seg.push(l); total += l; }
    mark++;
    let run = 0;
    for (let k = 0; k < seg.length; k++) {
      const a = p[k], b = p[k + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
      for (let y = Math.max(1, Math.floor(Math.min(a[1], b[1]) - R)); y <= Math.min(N - 2, Math.ceil(Math.max(a[1], b[1]) + R)); y++) {
        for (let x = Math.max(1, Math.floor(Math.min(a[0], b[0]) - R)); x <= Math.min(N - 2, Math.ceil(Math.max(a[0], b[0]) + R)); x++) {
          let s = ((x - a[0]) * dx + (y - a[1]) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const q = (run + s * seg[k]) / (total || 1), w = r0 + (r1 - r0) * q;
          const ex = x - a[0] - s * dx, ey = y - a[1] - s * dy, d = (ex * ex + ey * ey) / (w * w);
          if (d > 1) continue;
          const i = y * N + x;
          if (tM[i] !== mark) { tM[i] = mark; hits.push(i); } else if (d >= tD[i]) continue;
          tD[i] = d; tX[i] = ex / w; tY[i] = ey / w; tS[i] = q;
        }
      }
      run += seg[k];
    }
    for (const i of hits) {
      const x = i % N, y = (i / N) | 0, nx = tX[i], ny = tY[i], nz = Math.sqrt(Math.max(0, 1 - tD[i]));
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.38) / 1.38 + (o.b || 0);
      if (ny > 0.35 && tD[i] > 0.62) t += 0.11;
      if (o.sh) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.93) t += (h - 0.93) * 8 * o.sh; }
      if (o.band) t += o.band(tS[i] * total, nx * 0.6 + ny * 0.8);
      put(x, y, tone(r, t, x, y, o.tex));
    }
  }
  function line(p, c, w) {
    const k = col(c), W = w || 1, h = W >> 1;
    for (let s = 1; s < p.length; s++) {
      const a = p[s - 1], b = p[s];
      const n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n) - h, y = Math.round(a[1] + (b[1] - a[1]) * i / n) - h;
        for (let u = 0; u < W; u++) for (let v = 0; v < W; v++) put(x + u, y + v, k);
      }
    }
  }
  function curve(p, step) {
    const q = [], n = step || 6;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        q.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    q.push(p[p.length - 1]);
    return q;
  }
  function rect(x, y, w, h, c) {
    const k = col(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(x) + i, Math.round(y) + j, k);
  }
  function disc(cx, cy, rx, ry, c) {
    const k = col(c);
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) put(x, y, k);
      }
    }
  }
  // 部品を描いて輪郭線と落ち影を付けて重ねる
  function render(fn) {
    const prev = g, a = ox, b = oy, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    const buf = pool.pop() || new Uint32Array(A);
    g = buf; ox = 0; oy = 0; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    const L = { idx: [], col: [], ol: [], sh: [] };
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) { L.idx.push(i); L.col.push(buf[i]); continue; }
        if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) L.ol.push(i);
        else if (buf[i - N * 2 - 1] || buf[i - N * 3 - 2]) L.sh.push(i);
      }
    }
    L.box = [bx0 - 1, by0 - 1, bx1 + 3, by1 + 3];
    for (let i = 0; i < L.idx.length; i++) buf[L.idx[i]] = 0;
    pool.push(buf);
    g = prev; ox = a; oy = b; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    return L;
  }
  function blit(L, edge, dx, dy) {
    const d = dy * N + dx;
    bx0 = Math.min(bx0, L.box[0] + dx); by0 = Math.min(by0, L.box[1] + dy);
    bx1 = Math.max(bx1, L.box[2] + dx); by1 = Math.max(by1, L.box[3] + dy);
    const lim = i => { const x = (i % N) + dx, y = ((i / N) | 0) + dy; return x > 0 && y > 0 && x < N - 1 && y < N - 1; };
    if (edge !== "") {
      for (const i of L.sh) { if (!lim(i)) continue; const c = g[i + d]; if (c) g[i + d] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      const k = col(edge || "#251728");
      for (const i of L.ol) if (lim(i)) g[i + d] = k;
    }
    for (let j = 0; j < L.idx.length; j++) { const i = L.idx[j]; if (lim(i)) g[i + d] = L.col[j]; }
  }
  // 毎コマ描く部品
  function part(fn, edge) { blit(render(fn), edge, ox, oy); }
  // 一度だけ描いて使い回す部品（dx,dy で移動できる）
  function still(key, fn, edge, dx, dy) {
    const L = layers[key] || (layers[key] = render(fn));
    blit(L, edge, Math.round(dx || 0), Math.round(dy || 0));
  }
  // 十字のきらめき
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const C = c || "#ffe27a";
    for (let k = 1; k <= r; k++) {
      const k2 = col(k > r * 0.55 ? C : "#ffffff");
      put(x - k, y, k2); put(x + k, y, k2); put(x, y - k, k2); put(x, y + k, k2);
    }
    rect(x - 1, y - 1, 3, 3, "#ffffff");
    if (r > 4) { put(x - 2, y - 2, col(C)); put(x + 2, y - 2, col(C)); put(x - 2, y + 2, col(C)); put(x + 2, y + 2, col(C)); }
  }
  // f が at から len コマの間だけ瞬く
  function twinkle(f, at, x, y, r, c, T) {
    const len = 12, t = ((f - at) % (T || 48) + (T || 48)) % (T || 48);
    if (t < len) star(x, y, Math.round(Math.sin((t + 0.5) / len * Math.PI) * r), c);
  }
  // 立ちのぼる湯気（不透明の小さな帯）
  function steam(x, y, h, p, seed, w) {
    part(() => {
      for (let k = 0; k < h; k++) {
        const u = ((k / 34 - p * 2 + seed) % 1 + 1) % 1;
        if (u > 0.76) continue;
        const rr = (w || 2.4) * Math.sin((u + 0.06) / 0.84 * Math.PI) * (1 - k / h * 0.45);
        if (rr < 0.6) continue;
        const sx = x + Math.sin(k * 0.17 - p * TAU + seed * 5) * (2 + k * 0.08);
        disc(sx, y - k, rr, 0.8, "#ffffff");
        put(Math.round(sx + rr * 0.6), Math.round(y - k), col("#d3d6f2"));
        if (rr > 1.8) put(Math.round(sx + rr * 0.2), Math.round(y - k), col("#e8eafc"));
      }
    }, "#aaa6cc");
  }

  const T = 48;
  const WHITE = "6f7290 9ea4bd c9cede e8ebf2 fbfcfd ffffff";
  const GREEN = "14502e 1f7a35 3aa53c 6cca45 a8e65a dcf88c";
  const BASKET = "0f5a3c 1c8a52 37b469 6fd68d b5f0bd";
  const bowlHalf = y => 57 - 17 * Math.pow(Math.max(0, (y - 68) / 76), 2.2) - (y > 136 ? (y - 136) * 1.1 : 0);
  function leaf(x, y, s, a, dark) {
    part(() => {
      const ca = Math.cos(a), sa = Math.sin(a), pts = [];
      for (let i = 0; i < 16; i++) {
        const t = i / 16 * TAU, w = 1 + (i & 1 ? 0.2 : -0.04);
        const u = Math.cos(t) * 15 * s * w, v = Math.sin(t) * 11 * s * w;
        pts.push([x + u * ca - v * sa, y + u * sa + v * ca]);
      }
      poly(pts, dark ? "0c3c2a 14502e 1f7a35 2f8f38 55b040" : GREEN, { t: 0.55, g: 0.55, bv: 2, tex: TX.leaf });
      line(curve([[x - 12 * s * ca, y - 12 * s * sa], [x, y + 1], [x + 11 * s * ca, y + 11 * s * sa]]), dark ? "#6fbf55" : "#e9fbb0", 1);
      for (const d of [-5, 2]) {
        line([[x + d * s * ca, y + d * s * sa], [x + (d + 5) * s * ca + 6 * s * sa, y + (d + 5) * s * sa - 6 * s * ca]], dark ? "#4a9c48" : "#c4ee77", 1);
      }
    }, "#123c24");
  }
  function scene(f, p) {
    still("glass", () => {
      area(20, 66, 144, 146, "8fb4cc b4d4e4 d3ebf3 ecf8fb", (x, y) => {
        const h = bowlHalf(y);
        if (Math.abs(x - 82) > h) return null;
        const u = (x - 82) / h;
        return 0.66 - u * 0.22 - Math.max(0, Math.abs(u) - 0.78) * 1.8 - (y - 66) / 240;
      });
    }, "#3c5270");
    const spin = p * 2;
    still("spin" + (f % 24), () => {
    const items = [];
    for (let i = 0; i < 10; i++) {
      const a = spin + i * TAU / 10 * 3;
      items.push({ z: Math.cos(a), x: 82 + Math.sin(a) * 30, y: 92 + (i % 3) * 14 + Math.sin(p * 4 + i) * 1.4, i });
    }
    items.sort((u, v) => u.z - v.z);
    for (const q of items) leaf(q.x, q.y, 0.92 + 0.22 * q.z, q.i * 1.3 + Math.sin(spin + q.i) * 0.5, q.z < -0.2);
    // 回る内かご（手前の縦桟）
    part(() => {
      for (let i = 0; i < 10; i++) {
        const a = spin + i * TAU / 10;
        if (Math.cos(a) < 0.12) continue;
        const s = Math.sin(a);
        tube([[82 + s * 45, 80], [82 + s * 43, 108], [82 + s * 31, 132]], 1.4, 1.2, BASKET);
      }
    }, "#10452f");
    }, "");
    still("basket", () => {
      tube(curve([[36, 78], [50, 84], [82, 87], [114, 84], [128, 78]]), 3.4, 3.4, BASKET, { sh: 1 });
      tube(curve([[40, 108], [58, 114], [82, 116], [106, 114], [124, 108]]), 2, 2, BASKET);
      tube(curve([[52, 132], [66, 137], [82, 138], [98, 137], [112, 132]]), 3.4, 3.4, BASKET);
    }, "#10452f");
    still("shine", () => {
      line(curve([[31, 74], [32, 100], [39, 122], [50, 134]]), "#ffffff", 3);
      line(curve([[37, 76], [38, 94], [42, 108]]), "#e4f7ff", 1);
      line(curve([[133, 76], [130, 108], [120, 130]]), "#d6f1fb", 2);
    }, "");
    still("foot", () => {
      poly([[50, 141], [114, 141], [120, 151], [44, 151]], WHITE, { t: 0.55, g: 0.6 });
      line([[52, 146], [112, 146]], "#8b90ab", 1);
    });
    // 透明壁に弾ける水滴
    const drops = [[33, 92], [44, 122], [70, 133], [119, 118], [131, 88], [96, 127], [52, 98], [126, 104]];
    part(() => {
      drops.forEach((d, i) => {
        const t = (f + i * 7) % 24;
        const y = d[1] + Math.floor(t / 4);
        disc(d[0], y, 2, 2.4, "#bfeaff");
        put(d[0], Math.round(y) - 3, col("#bfeaff"));
        disc(d[0] - 1, y - 1, 0, 0, "#ffffff");
      });
    }, "#4f86ad");
    drops.forEach((d, i) => {
      const t = (f + i * 7) % 24;
      if (t < 8) star(d[0] + 5, d[1] - 4, Math.round(Math.sin(t / 8 * Math.PI) * 5), "#8fe0ff");
    });
    still("lid", () => {
      area(24, 40, 140, 70, WHITE, (x, y) => {
        const u = (x - 82) / 57, v = (y - 68) / 28;
        if (u * u + v * v > 1 || y > 68) return null;
        return 0.78 - u * 0.3 - (v + 0.6) * 0.3 + (u * u + v * v > 0.86 && u < 0 ? 0.14 : 0);
      });
      line(curve([[37, 56], [50, 48], [66, 44]]), "#ffffff", 2);
    }, "#353552");
    still("rim", () => {
      tube(curve([[24, 66], [50, 71], [82, 73], [114, 71], [140, 66]]), 5, 5, WHITE, { sh: 0.8 });
      line(curve([[28, 69], [56, 74], [108, 74], [136, 69]]), "#8c93b0", 1);
      disc(82, 62, 25, 5, "#8c93b0");
      disc(82, 61, 23, 4, "#d5d9e6");
    }, "#353552");
    const press = (f % 24) < 4 ? 0 : 3;
    still("button", () => {
      poly([[66, 46], [68, 30], [74, 26], [90, 26], [96, 30], [98, 46], [90, 49], [74, 49]], "8e2f14 c74a12 f0701a ff9a2e ffc15c ffe29a", { t: 0.55, g: 0.6 });
      disc(82, 30, 11, 3, "#ffb445");
      line([[73, 29], [83, 28]], "#ffedb8", 2);
      line([[70, 38], [71, 45]], "#ffc15c", 2);
    }, "#5a2010", 0, 3 - press);
    // 回転の風切り線
    part(() => {
      for (let k = 0; k < 2; k++) {
        const a = spin * 1.5 + k * Math.PI, pts = [];
        for (let i = 0; i <= 8; i++) {
          const q = a + i * 0.11;
          if (Math.sin(q) > -0.1) pts.push([82 + Math.cos(q) * 50, 101 + Math.sin(q) * 14 + k * 14]);
        }
        if (pts.length > 1) line(pts, "#ffffff", 1);
      }
    }, "");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % T) + T) % T;
    fb.fill(0);
    g = fb; ox = 0; oy = 0;
    scene(f, f / T * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_salad_spinner_hi;
},
function(){
const wooden_pantograph_arm_hi = (() => {
  // 絵を拡大複写する菱形リンク写図器　12fps・48コマ
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(A);
  let g = fb, ox = 0, oy = 0, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const hexCache = {}, rampCache = {}, layers = {}, pool = [];

  function col(h) {
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = (a >> 8) & 255, bb = (a >> 16) & 255;
    return (0xff000000 | (Math.round(bb + (((b >> 16) & 255) - bb) * t) << 16) | (Math.round(gg + (((b >> 8) & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 暗い順に並べた色列から中間色を足した階調表を作る
  function ramp(s) {
    let r = rampCache[s];
    if (r) return r;
    const src = s.split(" ").map(h => col("#" + h));
    const n = (src.length - 1) * 2 + 1;
    r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, i >> 1);
      r[i] = mix(src[k], src[k + 1], i / 2 - k);
    }
    return (rampCache[s] = r);
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 質感：明るさの増減を返す
  const TX = {
    wood: (x, y) => { const w = y * 0.42 + noise(x * 0.05, y * 0.11) * 6; return ((w % 2 + 2) % 2 < 0.32 ? -0.16 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.12; },
    woodv: (x, y) => TX.wood(y, x),
    cloth: (x, y) => ((x + y * 2) % 4 === 0 ? -0.08 : (x * 2 + y) % 5 === 0 ? 0.06 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    brush: (x, y) => (noise(x * 0.06, y * 1.3) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.24 + (hash(x, y) > 0.94 ? 0.14 : hash(x, y) < 0.06 ? -0.15 : 0),
    fur: (x, y) => (noise(x * 0.75 + y * 0.25, y * 0.24) - 0.5) * 0.34,
    leaf: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.2 + (hash(x, y) > 0.96 ? 0.12 : 0),
    skin: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.1 + (hash(x >> 1, y >> 1) > 0.9 ? -0.09 : 0),
    fry: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.36 + (noise(x * 0.8, y * 0.8) - 0.5) * 0.2,
    soft: (x, y) => (noise(x * 0.09, y * 0.09) - 0.5) * 0.08
  };

  function put(x, y, c) {
    x += ox; y += oy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function tone(r, t, x, y, tex) {
    if (tex) t += tex(x, y);
    t += (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.09;
    const k = Math.round(t * (r.length - 1));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 自由形状：fnが明るさ(0〜1)を返す。null は塗らない
  function area(x0, y0, x1, y1, m, fn, tex) {
    const r = ramp(m);
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, tone(r, t, x, y, tex));
      }
    }
  }
  // 球状の陰影を持つ楕円
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const r = ramp(m), a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42 + (o.b || 0);
        if (ny > 0.4 && d > 0.7) t += 0.11;
        if (o.sh) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.94) t += (h - 0.94) * 8 * o.sh; }
        put(x, y, tone(r, t, x, y, o.tex));
      }
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 面取りのある多角形（左上が明るく右下が暗い）
  function poly(p, m, o) {
    o = o || {};
    const r = ramp(m);
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const base = o.t === undefined ? 0.56 : o.t, gr = o.g === undefined ? 0.4 : o.g, bv = o.bv === undefined ? 2 : o.bv;
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(c); x++) {
        if (!inside(p, x, y)) continue;
        let t = base + gr * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
        if (bv) {
          if (!inside(p, x - bv * 0.6, y - bv)) t += 0.2;
          else if (!inside(p, x + bv * 0.6, y + bv)) t -= 0.2;
        }
        put(x, y, tone(r, t, x, y, o.tex));
      }
    }
  }
  const tD = new Float32Array(A), tX = new Float32Array(A), tY = new Float32Array(A), tS = new Float32Array(A), tM = new Int32Array(A);
  let mark = 0;
  // 折れ線に沿った丸棒（円柱の陰影）。band(s,side) で位置ごとの縞や節を足せる
  function tube(p, r0, r1, m, o) {
    o = o || {};
    const r = ramp(m), seg = [], R = Math.max(r0, r1), hits = [];
    let total = 0;
    for (let i = 1; i < p.length; i++) { const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); seg.push(l); total += l; }
    mark++;
    let run = 0;
    for (let k = 0; k < seg.length; k++) {
      const a = p[k], b = p[k + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
      for (let y = Math.max(1, Math.floor(Math.min(a[1], b[1]) - R)); y <= Math.min(N - 2, Math.ceil(Math.max(a[1], b[1]) + R)); y++) {
        for (let x = Math.max(1, Math.floor(Math.min(a[0], b[0]) - R)); x <= Math.min(N - 2, Math.ceil(Math.max(a[0], b[0]) + R)); x++) {
          let s = ((x - a[0]) * dx + (y - a[1]) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const q = (run + s * seg[k]) / (total || 1), w = r0 + (r1 - r0) * q;
          const ex = x - a[0] - s * dx, ey = y - a[1] - s * dy, d = (ex * ex + ey * ey) / (w * w);
          if (d > 1) continue;
          const i = y * N + x;
          if (tM[i] !== mark) { tM[i] = mark; hits.push(i); } else if (d >= tD[i]) continue;
          tD[i] = d; tX[i] = ex / w; tY[i] = ey / w; tS[i] = q;
        }
      }
      run += seg[k];
    }
    for (const i of hits) {
      const x = i % N, y = (i / N) | 0, nx = tX[i], ny = tY[i], nz = Math.sqrt(Math.max(0, 1 - tD[i]));
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.38) / 1.38 + (o.b || 0);
      if (ny > 0.35 && tD[i] > 0.62) t += 0.11;
      if (o.sh) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.93) t += (h - 0.93) * 8 * o.sh; }
      if (o.band) t += o.band(tS[i] * total, nx * 0.6 + ny * 0.8);
      put(x, y, tone(r, t, x, y, o.tex));
    }
  }
  function line(p, c, w) {
    const k = col(c), W = w || 1, h = W >> 1;
    for (let s = 1; s < p.length; s++) {
      const a = p[s - 1], b = p[s];
      const n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n) - h, y = Math.round(a[1] + (b[1] - a[1]) * i / n) - h;
        for (let u = 0; u < W; u++) for (let v = 0; v < W; v++) put(x + u, y + v, k);
      }
    }
  }
  function curve(p, step) {
    const q = [], n = step || 6;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        q.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    q.push(p[p.length - 1]);
    return q;
  }
  function rect(x, y, w, h, c) {
    const k = col(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(x) + i, Math.round(y) + j, k);
  }
  function disc(cx, cy, rx, ry, c) {
    const k = col(c);
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) put(x, y, k);
      }
    }
  }
  // 部品を描いて輪郭線と落ち影を付けて重ねる
  function render(fn) {
    const prev = g, a = ox, b = oy, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    const buf = pool.pop() || new Uint32Array(A);
    g = buf; ox = 0; oy = 0; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    const L = { idx: [], col: [], ol: [], sh: [] };
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) { L.idx.push(i); L.col.push(buf[i]); continue; }
        if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) L.ol.push(i);
        else if (buf[i - N * 2 - 1] || buf[i - N * 3 - 2]) L.sh.push(i);
      }
    }
    L.box = [bx0 - 1, by0 - 1, bx1 + 3, by1 + 3];
    for (let i = 0; i < L.idx.length; i++) buf[L.idx[i]] = 0;
    pool.push(buf);
    g = prev; ox = a; oy = b; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    return L;
  }
  function blit(L, edge, dx, dy) {
    const d = dy * N + dx;
    bx0 = Math.min(bx0, L.box[0] + dx); by0 = Math.min(by0, L.box[1] + dy);
    bx1 = Math.max(bx1, L.box[2] + dx); by1 = Math.max(by1, L.box[3] + dy);
    const lim = i => { const x = (i % N) + dx, y = ((i / N) | 0) + dy; return x > 0 && y > 0 && x < N - 1 && y < N - 1; };
    if (edge !== "") {
      for (const i of L.sh) { if (!lim(i)) continue; const c = g[i + d]; if (c) g[i + d] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      const k = col(edge || "#251728");
      for (const i of L.ol) if (lim(i)) g[i + d] = k;
    }
    for (let j = 0; j < L.idx.length; j++) { const i = L.idx[j]; if (lim(i)) g[i + d] = L.col[j]; }
  }
  // 毎コマ描く部品
  function part(fn, edge) { blit(render(fn), edge, ox, oy); }
  // 一度だけ描いて使い回す部品（dx,dy で移動できる）
  function still(key, fn, edge, dx, dy) {
    const L = layers[key] || (layers[key] = render(fn));
    blit(L, edge, Math.round(dx || 0), Math.round(dy || 0));
  }
  // 十字のきらめき
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const C = c || "#ffe27a";
    for (let k = 1; k <= r; k++) {
      const k2 = col(k > r * 0.55 ? C : "#ffffff");
      put(x - k, y, k2); put(x + k, y, k2); put(x, y - k, k2); put(x, y + k, k2);
    }
    rect(x - 1, y - 1, 3, 3, "#ffffff");
    if (r > 4) { put(x - 2, y - 2, col(C)); put(x + 2, y - 2, col(C)); put(x - 2, y + 2, col(C)); put(x + 2, y + 2, col(C)); }
  }
  // f が at から len コマの間だけ瞬く
  function twinkle(f, at, x, y, r, c, T) {
    const len = 12, t = ((f - at) % (T || 48) + (T || 48)) % (T || 48);
    if (t < len) star(x, y, Math.round(Math.sin((t + 0.5) / len * Math.PI) * r), c);
  }
  // 立ちのぼる湯気（不透明の小さな帯）
  function steam(x, y, h, p, seed, w) {
    part(() => {
      for (let k = 0; k < h; k++) {
        const u = ((k / 34 - p * 2 + seed) % 1 + 1) % 1;
        if (u > 0.76) continue;
        const rr = (w || 2.4) * Math.sin((u + 0.06) / 0.84 * Math.PI) * (1 - k / h * 0.45);
        if (rr < 0.6) continue;
        const sx = x + Math.sin(k * 0.17 - p * TAU + seed * 5) * (2 + k * 0.08);
        disc(sx, y - k, rr, 0.8, "#ffffff");
        put(Math.round(sx + rr * 0.6), Math.round(y - k), col("#d3d6f2"));
        if (rr > 1.8) put(Math.round(sx + rr * 0.2), Math.round(y - k), col("#e8eafc"));
      }
    }, "#aaa6cc");
  }

  const T = 48;
  const WOOD = "6b3f22 9a6433 c48d4e e2b473 f4d59a fff0c6";
  const BRASS = "4f2f0c 8a5a14 c08a24 e8bc48 ffe58a fffbe0";
  function arm(a, b, ext) {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l;
    part(() => {
      tube([[a[0] - ux * 5, a[1] - uy * 5], [b[0] + ux * (ext || 5), b[1] + uy * (ext || 5)]], 5.4, 5.4, WOOD, {
        band: (s, side) => (noise(s * 0.09 + a[1], side * 5) > 0.6 ? -0.17 : 0) + (side < -0.5 ? 0.12 : 0) + (noise(s * 0.5, side * 3) - 0.5) * 0.1
      });
      // 等間隔の調整穴
      for (let s = 13; s < l - 8; s += 9) {
        disc(a[0] + ux * s, a[1] + uy * s, 1, 1, "#6b3f22");
        put(Math.round(a[0] + ux * s + 1), Math.round(a[1] + uy * s + 2), col("#fff0c6"));
      }
    }, "#3d2014");
  }
  function pin(x, y, r) {
    part(() => {
      ell(x, y, r, r, BRASS, { sh: 1.4 });
      disc(x, y, 1, 1, "#6a430e");
      put(Math.round(x - 2), Math.round(y - 2), col("#ffffff"));
    }, "#3a2208");
  }
  const L = 50, E = 29;
  function joints(p) {
    const th = 0.66 + 0.13 * Math.sin(p), c = Math.cos(th), s = Math.sin(th);
    const P0 = [23, 88];
    return {
      P0, P1: [23 + L * c, 88 - L * s], P2: [23 + L * c, 88 + L * s], P3: [23 + 2 * L * c, 88],
      E1: [23 + 2 * L * c + E * c, 88 - E * s], E2: [23 + 2 * L * c + E * c, 88 + E * s]
    };
  }
  function scene(f, p) {
    const J = joints(p);
    // 鉛筆が描く赤い弧（往復に合わせて伸び縮み）
    part(() => {
      const tx = J.E1[0] - 9, ty = J.E1[1] + 38, len = 20 + 14 * (0.5 - 0.5 * Math.cos(p)), pts = [];
      for (let i = 0; i <= 14; i++) {
        const q = i / 14;
        pts.push([tx - q * len, ty + Math.sin(q * 2.4) * 15 - q * 2]);
      }
      line(pts, "#e4474a", 3);
      line(pts, "#ff8a70", 1);
    }, "#8a2430");
    arm(J.P0, J.P1);
    arm(J.P0, J.P2);
    arm(J.P2, J.E1, 6);
    arm(J.P1, J.E2, 3);
    // 固定する鉛の重し
    part(() => {
      ell(J.P0[0], J.P0[1] + 3, 12, 11, "16121f 2a2638 48435a 6e6a86 a29fbd dcdaf0", { sh: 1.5 });
      disc(J.P0[0], J.P0[1] - 3, 6, 3, "#4a465e");
    }, "#110c18");
    pin(J.P0[0], J.P0[1] - 4, 4);
    pin(J.P1[0], J.P1[1], 5);
    pin(J.P2[0], J.P2[1], 5);
    pin(J.P3[0], J.P3[1], 5);
    // 下の腕の先の針（なぞり棒）
    part(() => {
      tube([[J.E2[0], J.E2[1] - 3], [J.E2[0], J.E2[1] + 4]], 4, 4, BRASS, { sh: 1 });
      tube([[J.E2[0], J.E2[1] + 4], [J.E2[0], J.E2[1] + 10]], 1.8, 0.7, "3b3d55 70748f b9bdd4 f2f4ff");
    }, "#2c1c10");
    // 赤鉛筆
    const x = J.E1[0], y = J.E1[1];
    const tip = [x - 9, y + 38], neck = [x - 4, y + 23], end = [x + 7, y - 26];
    part(() => {
      tube([neck, end], 6.6, 6.6, "5d0f1e 8f1a28 c6282f ea4a3c ff7f5c ffc0a0", {
        sh: 0.8, band: (s, side) => (side > -0.15 && side < 0.2 ? -0.2 : 0) + (side < -0.55 ? 0.15 : 0)
      });
      poly([[neck[0] - 7, neck[1] - 1], [neck[0] + 6, neck[1] + 2], [tip[0] + 1, tip[1] - 3], [tip[0] - 1, tip[1] - 3]], "a8713c d9a45f f2cc8c ffe9bd", { t: 0.55, g: 0.6, tex: TX.woodv });
      poly([[tip[0] - 3, tip[1] - 6], [tip[0] + 3, tip[1] - 4], [tip[0], tip[1] + 1]], "7a1020 b81f2a e8423c ff8a70", { t: 0.5, g: 0.6, bv: 1 });
      tube([[end[0] - 0.5, end[1] + 3], [end[0] + 1, end[1] - 5]], 7, 7, "54607c 8f9ab4 c9d2e4 f6f9ff", { sh: 1, band: s => (((s | 0) % 3 === 0) ? -0.25 : 0) });
      tube([[end[0] + 1.6, end[1] - 8], [end[0] + 2.4, end[1] - 12]], 6, 5, "8a3050 c85474 f0869c ffc0cc");
    }, "#3a0c16");
    part(() => {
      tube([[x - 8, y - 2], [x + 10, y + 2]], 3.4, 3.4, BRASS, { sh: 1.2 });
    }, "#3a2208");
    pin(x - 7, y - 2, 3.4);
    if (f % 24 < 12) star(tip[0] - 7, tip[1] + 1, Math.round(Math.sin((f % 24) / 12 * Math.PI) * 4), "#ff9a80");
    twinkle(f, 6, J.P1[0] - 2, J.P1[1] - 3, 6);
    twinkle(f, 30, J.P2[0] - 2, J.P2[1] - 3, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % T) + T) % T;
    fb.fill(0);
    g = fb; ox = 0; oy = 0;
    scene(f, f / T * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_pantograph_arm_hi;
},
function(){
const vintage_luggage_rack_hi = (() => {
  // 宿で鞄を乗せる布帯の折りたたみ荷物台　12fps・48コマ
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(A);
  let g = fb, ox = 0, oy = 0, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const hexCache = {}, rampCache = {}, layers = {}, pool = [];

  function col(h) {
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = (a >> 8) & 255, bb = (a >> 16) & 255;
    return (0xff000000 | (Math.round(bb + (((b >> 16) & 255) - bb) * t) << 16) | (Math.round(gg + (((b >> 8) & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 暗い順に並べた色列から中間色を足した階調表を作る
  function ramp(s) {
    let r = rampCache[s];
    if (r) return r;
    const src = s.split(" ").map(h => col("#" + h));
    const n = (src.length - 1) * 2 + 1;
    r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, i >> 1);
      r[i] = mix(src[k], src[k + 1], i / 2 - k);
    }
    return (rampCache[s] = r);
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 質感：明るさの増減を返す
  const TX = {
    wood: (x, y) => { const w = y * 0.42 + noise(x * 0.05, y * 0.11) * 6; return ((w % 2 + 2) % 2 < 0.32 ? -0.16 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.12; },
    woodv: (x, y) => TX.wood(y, x),
    cloth: (x, y) => ((x + y * 2) % 4 === 0 ? -0.08 : (x * 2 + y) % 5 === 0 ? 0.06 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    brush: (x, y) => (noise(x * 0.06, y * 1.3) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.24 + (hash(x, y) > 0.94 ? 0.14 : hash(x, y) < 0.06 ? -0.15 : 0),
    fur: (x, y) => (noise(x * 0.75 + y * 0.25, y * 0.24) - 0.5) * 0.34,
    leaf: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.2 + (hash(x, y) > 0.96 ? 0.12 : 0),
    skin: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.1 + (hash(x >> 1, y >> 1) > 0.9 ? -0.09 : 0),
    fry: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.36 + (noise(x * 0.8, y * 0.8) - 0.5) * 0.2,
    soft: (x, y) => (noise(x * 0.09, y * 0.09) - 0.5) * 0.08
  };

  function put(x, y, c) {
    x += ox; y += oy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function tone(r, t, x, y, tex) {
    if (tex) t += tex(x, y);
    t += (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.09;
    const k = Math.round(t * (r.length - 1));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 自由形状：fnが明るさ(0〜1)を返す。null は塗らない
  function area(x0, y0, x1, y1, m, fn, tex) {
    const r = ramp(m);
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, tone(r, t, x, y, tex));
      }
    }
  }
  // 球状の陰影を持つ楕円
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const r = ramp(m), a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42 + (o.b || 0);
        if (ny > 0.4 && d > 0.7) t += 0.11;
        if (o.sh) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.94) t += (h - 0.94) * 8 * o.sh; }
        put(x, y, tone(r, t, x, y, o.tex));
      }
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 面取りのある多角形（左上が明るく右下が暗い）
  function poly(p, m, o) {
    o = o || {};
    const r = ramp(m);
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const base = o.t === undefined ? 0.56 : o.t, gr = o.g === undefined ? 0.4 : o.g, bv = o.bv === undefined ? 2 : o.bv;
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(c); x++) {
        if (!inside(p, x, y)) continue;
        let t = base + gr * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
        if (bv) {
          if (!inside(p, x - bv * 0.6, y - bv)) t += 0.2;
          else if (!inside(p, x + bv * 0.6, y + bv)) t -= 0.2;
        }
        put(x, y, tone(r, t, x, y, o.tex));
      }
    }
  }
  const tD = new Float32Array(A), tX = new Float32Array(A), tY = new Float32Array(A), tS = new Float32Array(A), tM = new Int32Array(A);
  let mark = 0;
  // 折れ線に沿った丸棒（円柱の陰影）。band(s,side) で位置ごとの縞や節を足せる
  function tube(p, r0, r1, m, o) {
    o = o || {};
    const r = ramp(m), seg = [], R = Math.max(r0, r1), hits = [];
    let total = 0;
    for (let i = 1; i < p.length; i++) { const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); seg.push(l); total += l; }
    mark++;
    let run = 0;
    for (let k = 0; k < seg.length; k++) {
      const a = p[k], b = p[k + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
      for (let y = Math.max(1, Math.floor(Math.min(a[1], b[1]) - R)); y <= Math.min(N - 2, Math.ceil(Math.max(a[1], b[1]) + R)); y++) {
        for (let x = Math.max(1, Math.floor(Math.min(a[0], b[0]) - R)); x <= Math.min(N - 2, Math.ceil(Math.max(a[0], b[0]) + R)); x++) {
          let s = ((x - a[0]) * dx + (y - a[1]) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const q = (run + s * seg[k]) / (total || 1), w = r0 + (r1 - r0) * q;
          const ex = x - a[0] - s * dx, ey = y - a[1] - s * dy, d = (ex * ex + ey * ey) / (w * w);
          if (d > 1) continue;
          const i = y * N + x;
          if (tM[i] !== mark) { tM[i] = mark; hits.push(i); } else if (d >= tD[i]) continue;
          tD[i] = d; tX[i] = ex / w; tY[i] = ey / w; tS[i] = q;
        }
      }
      run += seg[k];
    }
    for (const i of hits) {
      const x = i % N, y = (i / N) | 0, nx = tX[i], ny = tY[i], nz = Math.sqrt(Math.max(0, 1 - tD[i]));
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.38) / 1.38 + (o.b || 0);
      if (ny > 0.35 && tD[i] > 0.62) t += 0.11;
      if (o.sh) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.93) t += (h - 0.93) * 8 * o.sh; }
      if (o.band) t += o.band(tS[i] * total, nx * 0.6 + ny * 0.8);
      put(x, y, tone(r, t, x, y, o.tex));
    }
  }
  function line(p, c, w) {
    const k = col(c), W = w || 1, h = W >> 1;
    for (let s = 1; s < p.length; s++) {
      const a = p[s - 1], b = p[s];
      const n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n) - h, y = Math.round(a[1] + (b[1] - a[1]) * i / n) - h;
        for (let u = 0; u < W; u++) for (let v = 0; v < W; v++) put(x + u, y + v, k);
      }
    }
  }
  function curve(p, step) {
    const q = [], n = step || 6;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        q.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    q.push(p[p.length - 1]);
    return q;
  }
  function rect(x, y, w, h, c) {
    const k = col(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(x) + i, Math.round(y) + j, k);
  }
  function disc(cx, cy, rx, ry, c) {
    const k = col(c);
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) put(x, y, k);
      }
    }
  }
  // 部品を描いて輪郭線と落ち影を付けて重ねる
  function render(fn) {
    const prev = g, a = ox, b = oy, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    const buf = pool.pop() || new Uint32Array(A);
    g = buf; ox = 0; oy = 0; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    const L = { idx: [], col: [], ol: [], sh: [] };
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) { L.idx.push(i); L.col.push(buf[i]); continue; }
        if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) L.ol.push(i);
        else if (buf[i - N * 2 - 1] || buf[i - N * 3 - 2]) L.sh.push(i);
      }
    }
    L.box = [bx0 - 1, by0 - 1, bx1 + 3, by1 + 3];
    for (let i = 0; i < L.idx.length; i++) buf[L.idx[i]] = 0;
    pool.push(buf);
    g = prev; ox = a; oy = b; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    return L;
  }
  function blit(L, edge, dx, dy) {
    const d = dy * N + dx;
    bx0 = Math.min(bx0, L.box[0] + dx); by0 = Math.min(by0, L.box[1] + dy);
    bx1 = Math.max(bx1, L.box[2] + dx); by1 = Math.max(by1, L.box[3] + dy);
    const lim = i => { const x = (i % N) + dx, y = ((i / N) | 0) + dy; return x > 0 && y > 0 && x < N - 1 && y < N - 1; };
    if (edge !== "") {
      for (const i of L.sh) { if (!lim(i)) continue; const c = g[i + d]; if (c) g[i + d] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      const k = col(edge || "#251728");
      for (const i of L.ol) if (lim(i)) g[i + d] = k;
    }
    for (let j = 0; j < L.idx.length; j++) { const i = L.idx[j]; if (lim(i)) g[i + d] = L.col[j]; }
  }
  // 毎コマ描く部品
  function part(fn, edge) { blit(render(fn), edge, ox, oy); }
  // 一度だけ描いて使い回す部品（dx,dy で移動できる）
  function still(key, fn, edge, dx, dy) {
    const L = layers[key] || (layers[key] = render(fn));
    blit(L, edge, Math.round(dx || 0), Math.round(dy || 0));
  }
  // 十字のきらめき
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const C = c || "#ffe27a";
    for (let k = 1; k <= r; k++) {
      const k2 = col(k > r * 0.55 ? C : "#ffffff");
      put(x - k, y, k2); put(x + k, y, k2); put(x, y - k, k2); put(x, y + k, k2);
    }
    rect(x - 1, y - 1, 3, 3, "#ffffff");
    if (r > 4) { put(x - 2, y - 2, col(C)); put(x + 2, y - 2, col(C)); put(x - 2, y + 2, col(C)); put(x + 2, y + 2, col(C)); }
  }
  // f が at から len コマの間だけ瞬く
  function twinkle(f, at, x, y, r, c, T) {
    const len = 12, t = ((f - at) % (T || 48) + (T || 48)) % (T || 48);
    if (t < len) star(x, y, Math.round(Math.sin((t + 0.5) / len * Math.PI) * r), c);
  }
  // 立ちのぼる湯気（不透明の小さな帯）
  function steam(x, y, h, p, seed, w) {
    part(() => {
      for (let k = 0; k < h; k++) {
        const u = ((k / 34 - p * 2 + seed) % 1 + 1) % 1;
        if (u > 0.76) continue;
        const rr = (w || 2.4) * Math.sin((u + 0.06) / 0.84 * Math.PI) * (1 - k / h * 0.45);
        if (rr < 0.6) continue;
        const sx = x + Math.sin(k * 0.17 - p * TAU + seed * 5) * (2 + k * 0.08);
        disc(sx, y - k, rr, 0.8, "#ffffff");
        put(Math.round(sx + rr * 0.6), Math.round(y - k), col("#d3d6f2"));
        if (rr > 1.8) put(Math.round(sx + rr * 0.2), Math.round(y - k), col("#e8eafc"));
      }
    }, "#aaa6cc");
  }

  const T = 48;
  const AMBER = "3c1708 6e2f0e a04f16 cc7522 eea03a ffcf74";
  const DEEP = "260e08 45190a 6b2a0e 8f4214 b05e1e d08634";
  const RED = "4c0a18 7c1220 ae1f2a d63a36 f0664a ffa47c";
  const CREAM = "7a5a4a b8987a e0c8a0 f8e8c4 fffbe8";
  const grain = (s, side) => (noise(s * 0.07, side * 6) > 0.62 ? -0.18 : 0) + (noise(s * 0.6, side * 2.4) - 0.5) * 0.1;
  function wood(a, b, r, m) { tube([a, b], r, r, m, { sh: 0.8, band: grain }); }
  function stud(x, y) {
    ell(x, y, 3.4, 3.4, "4f2f0c 8a5a14 c08a24 e8bc48 ffe58a fffbe0", { sh: 1.5 });
    put(x - 1, y - 1, col("#ffffff"));
  }
  function strap(i, sag) {
    const bx = 49 + i * 33, fx = 40 + i * 42;
    part(() => {
      area(20, 40, 146, 112, RED, (x, y) => {
        // 奥の横木から手前の横木まで。中央がたわむ
        let v = (y - 44) / 38;
        for (let k = 0; k < 2; k++) {
          const cx = bx + (fx - bx) * v;
          const edge = Math.abs(x - cx) / (10.5 + v * 2);
          v = (y - 44 - sag * (1 - edge * edge * 0.25) * Math.sin(Math.max(0, Math.min(1, v)) * Math.PI)) / 38;
        }
        if (v < 0 || v > 1) return null;
        const u = (x - (bx + (fx - bx) * v)) / (10.5 + v * 2);
        if (Math.abs(u) > 1) return null;
        const stripe = Math.abs(Math.abs(u) - 0.52) < 0.14 ? 0.34 : Math.abs(u) < 0.09 ? 0.28 : 0;
        return 0.5 - u * 0.14 + stripe - Math.sin(v * Math.PI) * 0.1 + (v < 0.16 ? 0.16 : 0) - (v > 0.86 ? 0.14 : 0) + (Math.abs(u) > 0.84 ? -0.18 : 0);
      }, TX.cloth);
    }, "#35060e");
  }
  function scene(f, p) {
    const sag = 8 + 3.5 * Math.sin(p);
    still("backlegs", () => {
      wood([44, 50], [118, 132], 5, DEEP);
      wood([118, 50], [44, 132], 5, DEEP);
      wood([44, 122], [118, 122], 3.6, DEEP);
      ell(44, 133, 6, 3.5, DEEP);
      ell(118, 133, 6, 3.5, DEEP);
    }, "#1c0806");
    still("backrail", () => {
      wood([30, 43], [132, 43], 6.4, AMBER);
      stud(32, 43);
      stud(130, 43);
    }, "#2a0e06");
    for (let i = 0; i < 3; i++) strap(i, sag);
    still("sides", () => {
      wood([31, 44], [22, 82], 5, AMBER);
      wood([131, 44], [142, 82], 5, AMBER);
    }, "#2a0e06");
    still("frontlegs", () => {
      wood([34, 84], [130, 144], 6.6, AMBER);
      wood([130, 84], [34, 144], 6.6, AMBER);
      wood([44, 135], [120, 135], 4, AMBER);
      stud(82, 114);
      ell(33, 147, 9, 4.6, AMBER);
      ell(131, 147, 9, 4.6, AMBER);
    }, "#2a0e06");
    still("frontrail", () => {
      wood([20, 83], [144, 83], 8, AMBER);
      line([[24, 78], [138, 78]], "#ffdf96", 1);
      for (let i = 0; i < 3; i++) {
        const x = 40 + i * 42;
        poly([[x - 13, 76], [x + 13, 76], [x + 13, 91], [x - 13, 91]], RED, { t: 0.55, g: 0.35, tex: TX.cloth });
        line([[x - 7, 77], [x - 7, 90]], "#f8e8c4", 3);
        line([[x + 7, 77], [x + 7, 90]], "#e0c8a0", 3);
        line([[x - 11, 89], [x + 11, 89]], "#7c1220", 1);
        for (const d of [-9, 0, 9]) stud(x + d, 84);
      }
      stud(22, 83);
      stud(142, 83);
    }, "#2a0e06");
    for (let i = 0; i < 6; i++) {
      const pt = [[31, 83], [82, 84], [133, 83], [40, 83], [124, 84], [130, 43]][i];
      twinkle(f, i * 8, pt[0] - 1, pt[1] - 2, 6);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % T) + T) % T;
    fb.fill(0);
    g = fb; ox = 0; oy = 0;
    scene(f, f / T * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return vintage_luggage_rack_hi;
},
function(){
const portable_ph_probe_meter_hi = (() => {
  // 細い棒センサーで測る携帯酸性度計　12fps・48コマ
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(A);
  let g = fb, ox = 0, oy = 0, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const hexCache = {}, rampCache = {}, layers = {}, pool = [];

  function col(h) {
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = (a >> 8) & 255, bb = (a >> 16) & 255;
    return (0xff000000 | (Math.round(bb + (((b >> 16) & 255) - bb) * t) << 16) | (Math.round(gg + (((b >> 8) & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 暗い順に並べた色列から中間色を足した階調表を作る
  function ramp(s) {
    let r = rampCache[s];
    if (r) return r;
    const src = s.split(" ").map(h => col("#" + h));
    const n = (src.length - 1) * 2 + 1;
    r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, i >> 1);
      r[i] = mix(src[k], src[k + 1], i / 2 - k);
    }
    return (rampCache[s] = r);
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 質感：明るさの増減を返す
  const TX = {
    wood: (x, y) => { const w = y * 0.42 + noise(x * 0.05, y * 0.11) * 6; return ((w % 2 + 2) % 2 < 0.32 ? -0.16 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.12; },
    woodv: (x, y) => TX.wood(y, x),
    cloth: (x, y) => ((x + y * 2) % 4 === 0 ? -0.08 : (x * 2 + y) % 5 === 0 ? 0.06 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    brush: (x, y) => (noise(x * 0.06, y * 1.3) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.24 + (hash(x, y) > 0.94 ? 0.14 : hash(x, y) < 0.06 ? -0.15 : 0),
    fur: (x, y) => (noise(x * 0.75 + y * 0.25, y * 0.24) - 0.5) * 0.34,
    leaf: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.2 + (hash(x, y) > 0.96 ? 0.12 : 0),
    skin: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.1 + (hash(x >> 1, y >> 1) > 0.9 ? -0.09 : 0),
    fry: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.36 + (noise(x * 0.8, y * 0.8) - 0.5) * 0.2,
    soft: (x, y) => (noise(x * 0.09, y * 0.09) - 0.5) * 0.08
  };

  function put(x, y, c) {
    x += ox; y += oy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function tone(r, t, x, y, tex) {
    if (tex) t += tex(x, y);
    t += (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.09;
    const k = Math.round(t * (r.length - 1));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 自由形状：fnが明るさ(0〜1)を返す。null は塗らない
  function area(x0, y0, x1, y1, m, fn, tex) {
    const r = ramp(m);
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, tone(r, t, x, y, tex));
      }
    }
  }
  // 球状の陰影を持つ楕円
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const r = ramp(m), a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42 + (o.b || 0);
        if (ny > 0.4 && d > 0.7) t += 0.11;
        if (o.sh) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.94) t += (h - 0.94) * 8 * o.sh; }
        put(x, y, tone(r, t, x, y, o.tex));
      }
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 面取りのある多角形（左上が明るく右下が暗い）
  function poly(p, m, o) {
    o = o || {};
    const r = ramp(m);
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const base = o.t === undefined ? 0.56 : o.t, gr = o.g === undefined ? 0.4 : o.g, bv = o.bv === undefined ? 2 : o.bv;
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(c); x++) {
        if (!inside(p, x, y)) continue;
        let t = base + gr * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
        if (bv) {
          if (!inside(p, x - bv * 0.6, y - bv)) t += 0.2;
          else if (!inside(p, x + bv * 0.6, y + bv)) t -= 0.2;
        }
        put(x, y, tone(r, t, x, y, o.tex));
      }
    }
  }
  const tD = new Float32Array(A), tX = new Float32Array(A), tY = new Float32Array(A), tS = new Float32Array(A), tM = new Int32Array(A);
  let mark = 0;
  // 折れ線に沿った丸棒（円柱の陰影）。band(s,side) で位置ごとの縞や節を足せる
  function tube(p, r0, r1, m, o) {
    o = o || {};
    const r = ramp(m), seg = [], R = Math.max(r0, r1), hits = [];
    let total = 0;
    for (let i = 1; i < p.length; i++) { const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); seg.push(l); total += l; }
    mark++;
    let run = 0;
    for (let k = 0; k < seg.length; k++) {
      const a = p[k], b = p[k + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
      for (let y = Math.max(1, Math.floor(Math.min(a[1], b[1]) - R)); y <= Math.min(N - 2, Math.ceil(Math.max(a[1], b[1]) + R)); y++) {
        for (let x = Math.max(1, Math.floor(Math.min(a[0], b[0]) - R)); x <= Math.min(N - 2, Math.ceil(Math.max(a[0], b[0]) + R)); x++) {
          let s = ((x - a[0]) * dx + (y - a[1]) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const q = (run + s * seg[k]) / (total || 1), w = r0 + (r1 - r0) * q;
          const ex = x - a[0] - s * dx, ey = y - a[1] - s * dy, d = (ex * ex + ey * ey) / (w * w);
          if (d > 1) continue;
          const i = y * N + x;
          if (tM[i] !== mark) { tM[i] = mark; hits.push(i); } else if (d >= tD[i]) continue;
          tD[i] = d; tX[i] = ex / w; tY[i] = ey / w; tS[i] = q;
        }
      }
      run += seg[k];
    }
    for (const i of hits) {
      const x = i % N, y = (i / N) | 0, nx = tX[i], ny = tY[i], nz = Math.sqrt(Math.max(0, 1 - tD[i]));
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.38) / 1.38 + (o.b || 0);
      if (ny > 0.35 && tD[i] > 0.62) t += 0.11;
      if (o.sh) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.93) t += (h - 0.93) * 8 * o.sh; }
      if (o.band) t += o.band(tS[i] * total, nx * 0.6 + ny * 0.8);
      put(x, y, tone(r, t, x, y, o.tex));
    }
  }
  function line(p, c, w) {
    const k = col(c), W = w || 1, h = W >> 1;
    for (let s = 1; s < p.length; s++) {
      const a = p[s - 1], b = p[s];
      const n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n) - h, y = Math.round(a[1] + (b[1] - a[1]) * i / n) - h;
        for (let u = 0; u < W; u++) for (let v = 0; v < W; v++) put(x + u, y + v, k);
      }
    }
  }
  function curve(p, step) {
    const q = [], n = step || 6;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        q.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    q.push(p[p.length - 1]);
    return q;
  }
  function rect(x, y, w, h, c) {
    const k = col(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(x) + i, Math.round(y) + j, k);
  }
  function disc(cx, cy, rx, ry, c) {
    const k = col(c);
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) put(x, y, k);
      }
    }
  }
  // 部品を描いて輪郭線と落ち影を付けて重ねる
  function render(fn) {
    const prev = g, a = ox, b = oy, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    const buf = pool.pop() || new Uint32Array(A);
    g = buf; ox = 0; oy = 0; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    const L = { idx: [], col: [], ol: [], sh: [] };
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) { L.idx.push(i); L.col.push(buf[i]); continue; }
        if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) L.ol.push(i);
        else if (buf[i - N * 2 - 1] || buf[i - N * 3 - 2]) L.sh.push(i);
      }
    }
    L.box = [bx0 - 1, by0 - 1, bx1 + 3, by1 + 3];
    for (let i = 0; i < L.idx.length; i++) buf[L.idx[i]] = 0;
    pool.push(buf);
    g = prev; ox = a; oy = b; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    return L;
  }
  function blit(L, edge, dx, dy) {
    const d = dy * N + dx;
    bx0 = Math.min(bx0, L.box[0] + dx); by0 = Math.min(by0, L.box[1] + dy);
    bx1 = Math.max(bx1, L.box[2] + dx); by1 = Math.max(by1, L.box[3] + dy);
    const lim = i => { const x = (i % N) + dx, y = ((i / N) | 0) + dy; return x > 0 && y > 0 && x < N - 1 && y < N - 1; };
    if (edge !== "") {
      for (const i of L.sh) { if (!lim(i)) continue; const c = g[i + d]; if (c) g[i + d] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      const k = col(edge || "#251728");
      for (const i of L.ol) if (lim(i)) g[i + d] = k;
    }
    for (let j = 0; j < L.idx.length; j++) { const i = L.idx[j]; if (lim(i)) g[i + d] = L.col[j]; }
  }
  // 毎コマ描く部品
  function part(fn, edge) { blit(render(fn), edge, ox, oy); }
  // 一度だけ描いて使い回す部品（dx,dy で移動できる）
  function still(key, fn, edge, dx, dy) {
    const L = layers[key] || (layers[key] = render(fn));
    blit(L, edge, Math.round(dx || 0), Math.round(dy || 0));
  }
  // 十字のきらめき
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const C = c || "#ffe27a";
    for (let k = 1; k <= r; k++) {
      const k2 = col(k > r * 0.55 ? C : "#ffffff");
      put(x - k, y, k2); put(x + k, y, k2); put(x, y - k, k2); put(x, y + k, k2);
    }
    rect(x - 1, y - 1, 3, 3, "#ffffff");
    if (r > 4) { put(x - 2, y - 2, col(C)); put(x + 2, y - 2, col(C)); put(x - 2, y + 2, col(C)); put(x + 2, y + 2, col(C)); }
  }
  // f が at から len コマの間だけ瞬く
  function twinkle(f, at, x, y, r, c, T) {
    const len = 12, t = ((f - at) % (T || 48) + (T || 48)) % (T || 48);
    if (t < len) star(x, y, Math.round(Math.sin((t + 0.5) / len * Math.PI) * r), c);
  }
  // 立ちのぼる湯気（不透明の小さな帯）
  function steam(x, y, h, p, seed, w) {
    part(() => {
      for (let k = 0; k < h; k++) {
        const u = ((k / 34 - p * 2 + seed) % 1 + 1) % 1;
        if (u > 0.76) continue;
        const rr = (w || 2.4) * Math.sin((u + 0.06) / 0.84 * Math.PI) * (1 - k / h * 0.45);
        if (rr < 0.6) continue;
        const sx = x + Math.sin(k * 0.17 - p * TAU + seed * 5) * (2 + k * 0.08);
        disc(sx, y - k, rr, 0.8, "#ffffff");
        put(Math.round(sx + rr * 0.6), Math.round(y - k), col("#d3d6f2"));
        if (rr > 1.8) put(Math.round(sx + rr * 0.2), Math.round(y - k), col("#e8eafc"));
      }
    }, "#aaa6cc");
  }

  const T = 48;
  const BLUE = "0e1c50 17377e 2157b4 2f80dc 58aef2 a6dcff";
  const GREY = "43486a 71789a a7aec8 d6dbe9 f7f9ff";
  const WATER = "14508c 1f7cc0 36a8e4 6ccff6 b8efff f0fdff";
  function scene(f, p) {
    // 測定：下げる→液に浸る→保持→上げる
    const k = f < 10 ? f / 10 : f < 34 ? 1 : f < 44 ? 1 - (f - 34) / 10 : 0;
    const dip = Math.round(14 * k * k * (3 - 2 * k));
    const level = f < 8 ? 0.12 : f < 26 ? 0.12 + 0.76 * (1 - Math.pow(1 - (f - 8) / 18, 2)) : f < 36 ? 0.88 : 0.88 - 0.76 * (f - 36) / 12;
    const hx = 124, hy = 40 + dip;
    part(() => {
      tube(curve([[52, 36], [52, 20], [74, 13], [108, 13], [122, 20 + dip * 0.4], [hx, hy - 8]], 7), 3.6, 3.6, "17132a 2c2848 4b4670 7a75a2 b4b0d8", { sh: 1, band: s => ((s % 6) < 1.4 ? -0.12 : 0) });
    }, "#0d0a18");
    still("body", () => {
      poly([[24, 40], [30, 34], [80, 34], [86, 40], [89, 144], [82, 151], [28, 151], [21, 144]], BLUE, { t: 0.55, g: 0.5, bv: 3, tex: TX.soft });
      line(curve([[27, 46], [26, 90], [25, 140]]), "#8fcfff", 2);
      poly([[30, 45], [80, 45], [81, 93], [29, 93]], "0c1024 1a2444 2c3a62 43598a", { t: 0.45, g: 0.3 });
      rect(34, 49, 43, 40, "#0f2a26");
      rect(35, 50, 41, 38, "#163c34");
      for (let y = 52; y < 87; y += 3) rect(35, y, 41, 1, "#1b463c");
      // 目盛り
      for (let i = 0; i <= 10; i++) rect(36 + i * 4, 80, 1, i % 5 ? 2 : 4, "#7fd8b0");
      for (let i = 0; i < 3; i++) {
        const x = 40 + i * 16;
        disc(x, 108, 6, 6, "#10245c");
        ell(x, 107, 5.4, 5.4, i === 2 ? "8a4a08 c87414 f4a428 ffd460 fff0b0" : GREY, { sh: 1.2 });
      }
      poly([[36, 122], [74, 122], [74, 134], [36, 134]], GREY, { t: 0.62, g: 0.4 });
      line([[44, 128], [66, 128]], "#43486a", 2);
      for (let x = 34; x <= 76; x += 6) { line([[x, 141], [x, 146]], "#10245c", 2); line([[x + 2, 141], [x + 2, 146]], "#58aef2", 1); }
      disc(75, 40, 2, 2, "#8cffa0");
    }, "#0a1032");
    still("socket", () => {
      poly([[43, 26], [61, 26], [63, 35], [41, 35]], GREY, { t: 0.55, g: 0.6 });
    });
    part(() => {
      // 緑の棒グラフ
      for (let i = 0; i < 8; i++) {
        const on = i < level * 8;
        const h = 6 + i * 2.6;
        rect(37 + i * 5, 76 - h, 4, h, on ? "#3ee06a" : "#24584a");
        if (on) { rect(37 + i * 5, 76 - h, 4, 2, "#c8ffb0"); rect(40 + i * 5, 78 - h, 1, h - 2, "#22a852"); }
      }
      line([[37, 85], [37 + Math.round(level * 39), 85]], "#8cffa0", 2);
    }, "");
    still("glassgloss", () => { line([[33, 63], [33, 49], [45, 49]], "#bfe8ff", 1); }, "");
    // 水色の雫だまり
    still("pool", () => {
      ell(123, 141, 28, 10, WATER, { sh: 1.5 });
      disc(112, 137, 8, 2, "#d8f8ff");
      disc(151, 147, 2, 2, "#6ccff6");
      disc(96, 150, 2, 1, "#6ccff6");
    }, "#0c3560");
    if (dip > 9) {
      part(() => {
        const t = (f % 12) / 12, rx = 10 + t * 15, ry = 3 + t * 5, pts = [];
        for (let i = 0; i <= 24; i++) pts.push([hx + Math.cos(i / 24 * TAU) * rx, 139 + Math.sin(i / 24 * TAU) * ry]);
        line(pts, "#eafcff", 1);
      }, "");
    }
    // 電極
    part(() => {
      tube([[hx, hy - 6], [hx, hy + 34]], 9, 9, GREY, { sh: 1 });
      tube([[hx, hy + 33], [hx, hy + 40]], 10.5, 10.5, BLUE, { sh: 1 });
      for (let y = hy + 2; y < hy + 30; y += 5) line([[hx - 7, y], [hx + 7, y + 1]], "#a7aec8", 1);
      line([[hx - 5, hy - 2], [hx - 5, hy + 30]], "#ffffff", 2);
    }, "#1c2040");
    part(() => {
      tube([[hx, hy + 44], [hx, hy + 76]], 5.6, 5.6, "7c9ab8 b4d2e6 e2f2fa ffffff", { sh: 1 });
      ell(hx, hy + 80, 7.6, 8.2, "7c9ab8 b4d2e6 e2f2fa ffffff", { sh: 1.5 });
      line([[hx, hy + 44], [hx, hy + 76]], "#8b7a9e", 1);
      disc(hx, hy + 80, 2, 2, "#c6a6d8");
      line([[hx - 4, hy + 46], [hx - 4, hy + 72]], "#ffffff", 2);
    }, "#34507a");
    if (dip > 9) {
      part(() => {
        ell(hx, 143, 15, 5, WATER, { b: 0.12 });
        line([[hx - 12, 140], [hx - 4, 139]], "#ffffff", 1);
      }, "");
      const t = (f % 12) / 12;
      part(() => {
        disc(hx - 13 - t * 8, 135 - Math.sin(t * Math.PI) * 10, 1.6, 2, "#8fe4ff");
        disc(hx + 13 + t * 8, 135 - Math.sin(t * Math.PI) * 13, 1.6, 2, "#8fe4ff");
      }, "#1c6ea8");
    }
    twinkle(f, 14, hx - 8, hy + 76, 6, "#8fe0ff");
    twinkle(f, 28, 78, 38, 5, "#b8ffc0");
    twinkle(f, 2, 104, 137, 5, "#8fe0ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % T) + T) % T;
    fb.fill(0);
    g = fb; ox = 0; oy = 0;
    scene(f, f / T * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return portable_ph_probe_meter_hi;
},
function(){
const pneumatic_trash_chute_hi = (() => {
  // 地下へ吸い込む銀色の街角ごみ投入柱　12fps・48コマ
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(A);
  let g = fb, ox = 0, oy = 0, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const hexCache = {}, rampCache = {}, layers = {}, pool = [];

  function col(h) {
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = (a >> 8) & 255, bb = (a >> 16) & 255;
    return (0xff000000 | (Math.round(bb + (((b >> 16) & 255) - bb) * t) << 16) | (Math.round(gg + (((b >> 8) & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 暗い順に並べた色列から中間色を足した階調表を作る
  function ramp(s) {
    let r = rampCache[s];
    if (r) return r;
    const src = s.split(" ").map(h => col("#" + h));
    const n = (src.length - 1) * 2 + 1;
    r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, i >> 1);
      r[i] = mix(src[k], src[k + 1], i / 2 - k);
    }
    return (rampCache[s] = r);
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 質感：明るさの増減を返す
  const TX = {
    wood: (x, y) => { const w = y * 0.42 + noise(x * 0.05, y * 0.11) * 6; return ((w % 2 + 2) % 2 < 0.32 ? -0.16 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.12; },
    woodv: (x, y) => TX.wood(y, x),
    cloth: (x, y) => ((x + y * 2) % 4 === 0 ? -0.08 : (x * 2 + y) % 5 === 0 ? 0.06 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    brush: (x, y) => (noise(x * 0.06, y * 1.3) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.24 + (hash(x, y) > 0.94 ? 0.14 : hash(x, y) < 0.06 ? -0.15 : 0),
    fur: (x, y) => (noise(x * 0.75 + y * 0.25, y * 0.24) - 0.5) * 0.34,
    leaf: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.2 + (hash(x, y) > 0.96 ? 0.12 : 0),
    skin: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.1 + (hash(x >> 1, y >> 1) > 0.9 ? -0.09 : 0),
    fry: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.36 + (noise(x * 0.8, y * 0.8) - 0.5) * 0.2,
    soft: (x, y) => (noise(x * 0.09, y * 0.09) - 0.5) * 0.08
  };

  function put(x, y, c) {
    x += ox; y += oy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function tone(r, t, x, y, tex) {
    if (tex) t += tex(x, y);
    t += (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.09;
    const k = Math.round(t * (r.length - 1));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 自由形状：fnが明るさ(0〜1)を返す。null は塗らない
  function area(x0, y0, x1, y1, m, fn, tex) {
    const r = ramp(m);
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, tone(r, t, x, y, tex));
      }
    }
  }
  // 球状の陰影を持つ楕円
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const r = ramp(m), a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42 + (o.b || 0);
        if (ny > 0.4 && d > 0.7) t += 0.11;
        if (o.sh) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.94) t += (h - 0.94) * 8 * o.sh; }
        put(x, y, tone(r, t, x, y, o.tex));
      }
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 面取りのある多角形（左上が明るく右下が暗い）
  function poly(p, m, o) {
    o = o || {};
    const r = ramp(m);
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const base = o.t === undefined ? 0.56 : o.t, gr = o.g === undefined ? 0.4 : o.g, bv = o.bv === undefined ? 2 : o.bv;
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(c); x++) {
        if (!inside(p, x, y)) continue;
        let t = base + gr * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
        if (bv) {
          if (!inside(p, x - bv * 0.6, y - bv)) t += 0.2;
          else if (!inside(p, x + bv * 0.6, y + bv)) t -= 0.2;
        }
        put(x, y, tone(r, t, x, y, o.tex));
      }
    }
  }
  const tD = new Float32Array(A), tX = new Float32Array(A), tY = new Float32Array(A), tS = new Float32Array(A), tM = new Int32Array(A);
  let mark = 0;
  // 折れ線に沿った丸棒（円柱の陰影）。band(s,side) で位置ごとの縞や節を足せる
  function tube(p, r0, r1, m, o) {
    o = o || {};
    const r = ramp(m), seg = [], R = Math.max(r0, r1), hits = [];
    let total = 0;
    for (let i = 1; i < p.length; i++) { const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); seg.push(l); total += l; }
    mark++;
    let run = 0;
    for (let k = 0; k < seg.length; k++) {
      const a = p[k], b = p[k + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
      for (let y = Math.max(1, Math.floor(Math.min(a[1], b[1]) - R)); y <= Math.min(N - 2, Math.ceil(Math.max(a[1], b[1]) + R)); y++) {
        for (let x = Math.max(1, Math.floor(Math.min(a[0], b[0]) - R)); x <= Math.min(N - 2, Math.ceil(Math.max(a[0], b[0]) + R)); x++) {
          let s = ((x - a[0]) * dx + (y - a[1]) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const q = (run + s * seg[k]) / (total || 1), w = r0 + (r1 - r0) * q;
          const ex = x - a[0] - s * dx, ey = y - a[1] - s * dy, d = (ex * ex + ey * ey) / (w * w);
          if (d > 1) continue;
          const i = y * N + x;
          if (tM[i] !== mark) { tM[i] = mark; hits.push(i); } else if (d >= tD[i]) continue;
          tD[i] = d; tX[i] = ex / w; tY[i] = ey / w; tS[i] = q;
        }
      }
      run += seg[k];
    }
    for (const i of hits) {
      const x = i % N, y = (i / N) | 0, nx = tX[i], ny = tY[i], nz = Math.sqrt(Math.max(0, 1 - tD[i]));
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.38) / 1.38 + (o.b || 0);
      if (ny > 0.35 && tD[i] > 0.62) t += 0.11;
      if (o.sh) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.93) t += (h - 0.93) * 8 * o.sh; }
      if (o.band) t += o.band(tS[i] * total, nx * 0.6 + ny * 0.8);
      put(x, y, tone(r, t, x, y, o.tex));
    }
  }
  function line(p, c, w) {
    const k = col(c), W = w || 1, h = W >> 1;
    for (let s = 1; s < p.length; s++) {
      const a = p[s - 1], b = p[s];
      const n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n) - h, y = Math.round(a[1] + (b[1] - a[1]) * i / n) - h;
        for (let u = 0; u < W; u++) for (let v = 0; v < W; v++) put(x + u, y + v, k);
      }
    }
  }
  function curve(p, step) {
    const q = [], n = step || 6;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        q.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    q.push(p[p.length - 1]);
    return q;
  }
  function rect(x, y, w, h, c) {
    const k = col(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(x) + i, Math.round(y) + j, k);
  }
  function disc(cx, cy, rx, ry, c) {
    const k = col(c);
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) put(x, y, k);
      }
    }
  }
  // 部品を描いて輪郭線と落ち影を付けて重ねる
  function render(fn) {
    const prev = g, a = ox, b = oy, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    const buf = pool.pop() || new Uint32Array(A);
    g = buf; ox = 0; oy = 0; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    const L = { idx: [], col: [], ol: [], sh: [] };
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) { L.idx.push(i); L.col.push(buf[i]); continue; }
        if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) L.ol.push(i);
        else if (buf[i - N * 2 - 1] || buf[i - N * 3 - 2]) L.sh.push(i);
      }
    }
    L.box = [bx0 - 1, by0 - 1, bx1 + 3, by1 + 3];
    for (let i = 0; i < L.idx.length; i++) buf[L.idx[i]] = 0;
    pool.push(buf);
    g = prev; ox = a; oy = b; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    return L;
  }
  function blit(L, edge, dx, dy) {
    const d = dy * N + dx;
    bx0 = Math.min(bx0, L.box[0] + dx); by0 = Math.min(by0, L.box[1] + dy);
    bx1 = Math.max(bx1, L.box[2] + dx); by1 = Math.max(by1, L.box[3] + dy);
    const lim = i => { const x = (i % N) + dx, y = ((i / N) | 0) + dy; return x > 0 && y > 0 && x < N - 1 && y < N - 1; };
    if (edge !== "") {
      for (const i of L.sh) { if (!lim(i)) continue; const c = g[i + d]; if (c) g[i + d] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      const k = col(edge || "#251728");
      for (const i of L.ol) if (lim(i)) g[i + d] = k;
    }
    for (let j = 0; j < L.idx.length; j++) { const i = L.idx[j]; if (lim(i)) g[i + d] = L.col[j]; }
  }
  // 毎コマ描く部品
  function part(fn, edge) { blit(render(fn), edge, ox, oy); }
  // 一度だけ描いて使い回す部品（dx,dy で移動できる）
  function still(key, fn, edge, dx, dy) {
    const L = layers[key] || (layers[key] = render(fn));
    blit(L, edge, Math.round(dx || 0), Math.round(dy || 0));
  }
  // 十字のきらめき
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const C = c || "#ffe27a";
    for (let k = 1; k <= r; k++) {
      const k2 = col(k > r * 0.55 ? C : "#ffffff");
      put(x - k, y, k2); put(x + k, y, k2); put(x, y - k, k2); put(x, y + k, k2);
    }
    rect(x - 1, y - 1, 3, 3, "#ffffff");
    if (r > 4) { put(x - 2, y - 2, col(C)); put(x + 2, y - 2, col(C)); put(x - 2, y + 2, col(C)); put(x + 2, y + 2, col(C)); }
  }
  // f が at から len コマの間だけ瞬く
  function twinkle(f, at, x, y, r, c, T) {
    const len = 12, t = ((f - at) % (T || 48) + (T || 48)) % (T || 48);
    if (t < len) star(x, y, Math.round(Math.sin((t + 0.5) / len * Math.PI) * r), c);
  }
  // 立ちのぼる湯気（不透明の小さな帯）
  function steam(x, y, h, p, seed, w) {
    part(() => {
      for (let k = 0; k < h; k++) {
        const u = ((k / 34 - p * 2 + seed) % 1 + 1) % 1;
        if (u > 0.76) continue;
        const rr = (w || 2.4) * Math.sin((u + 0.06) / 0.84 * Math.PI) * (1 - k / h * 0.45);
        if (rr < 0.6) continue;
        const sx = x + Math.sin(k * 0.17 - p * TAU + seed * 5) * (2 + k * 0.08);
        disc(sx, y - k, rr, 0.8, "#ffffff");
        put(Math.round(sx + rr * 0.6), Math.round(y - k), col("#d3d6f2"));
        if (rr > 1.8) put(Math.round(sx + rr * 0.2), Math.round(y - k), col("#e8eafc"));
      }
    }, "#aaa6cc");
  }

  const T = 48;
  const SILVER = "2b2f4a 51597a 7f89a8 adb8d0 d7e0ee f8fbff";
  const STONE = "4a4456 6e6876 948e96 b8b2b4 d8d2ce";
  // 投入柱の軸：足元から左上へ傾く
  const bx = 96, by = 128, tx = 72, ty = 61;
  const dx = tx - bx, dy = ty - by, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
  const vx = -uy, vy = ux, R = 29;
  function local(x, y) { return [(x - bx) * ux + (y - by) * uy, (x - bx) * vx + (y - by) * vy]; }
  // 口の楕円（軸に直交）
  function mouth(cx, cy, rw, rh, m, fn) {
    area(cx - 40, cy - 40, cx + 40, cy + 40, m, (x, y) => {
      const a = (x - cx) * vx + (y - cy) * vy, b = (x - cx) * ux + (y - cy) * uy;
      const u = a / rw, v = b / rh;
      if (u * u + v * v > 1) return null;
      return fn(u, v);
    });
  }
  function scene(f, p) {
    const open = f < 8 ? 0 : f < 18 ? (f - 8) / 10 : f < 32 ? 1 : f < 42 ? 1 - (f - 32) / 10 : 0;
    const o = open * open * (3 - 2 * open);
    still("slab", () => {
      poly([[28, 122], [136, 122], [152, 142], [12, 142]], STONE, { t: 0.66, g: 0.3, tex: TX.stone });
      poly([[12, 142], [152, 142], [152, 150], [12, 150]], STONE, { t: 0.34, g: 0.2, tex: TX.stone });
      line([[20, 132], [144, 132]], "#8c8690", 1);
      for (let x = 30; x < 140; x += 27) { line([[x + 6, 123], [x, 132]], "#8c8690", 1); line([[x + 18, 133], [x + 14, 141]], "#8c8690", 1); line([[x + 8, 143], [x + 8, 149]], "#4a4456", 1); }
    }, "#2a2436");
    still("flange", () => {
      ell(99, 131, 40, 12, SILVER, { sh: 1 });
      ell(97, 128, 32, 9, "1c1f34 2b2f4a 51597a 7f89a8");
      for (const q of [[66, 133], [84, 141], [112, 141], [132, 133]]) { disc(q[0], q[1], 2, 1.5, "#2b2f4a"); put(q[0] - 1, q[1] - 1, col("#f8fbff")); }
    }, "#1a1a30");
    still("pipe", () => {
      area(20, 30, 150, 150, SILVER, (x, y) => {
        const l = local(x, y), s = l[0], t = l[1] / R;
        const bulge = s < 0 ? Math.sqrt(Math.max(0, 1 - t * t)) * 8 : 0;
        if (Math.abs(t) > 1 || s < -bulge || s > len) return null;
        // 磨いた金属の帯状反射
        let v = 0.55 - t * 0.2 + Math.cos((t + 0.35) * 4.4) * 0.22;
        if (Math.abs(t + 0.5) < 0.07) v = 1;
        if (Math.abs(t - 0.86) < 0.05) v = 0.8;
        if (Math.abs(s - 8) < 2 || Math.abs(s - len + 10) < 1.4) v -= 0.28;
        return v;
      }, TX.brush);
      // 色分け帯
      const bands = [["0f5560 17878a 2fbab0 7ce8d4 d0fff0", 22, 32], ["8a2c14 c4481a f07826 ffae4c ffe0a0", 35, 41], ["8a6008 c89410 f4c622 ffe766 fff8b8", 44, 49]];
      for (const b of bands) {
        area(20, 30, 150, 150, b[0], (x, y) => {
          const l = local(x, y), t = l[1] / R, s = l[0] - Math.sqrt(Math.max(0, 1 - t * t)) * 7;
          if (Math.abs(t) > 1 || s < b[1] - 6 || s > b[2] - 6) return null;
          return 0.55 - t * 0.22 + Math.cos((t + 0.35) * 4.4) * 0.24 + (s < b[1] - 4.6 ? 0.2 : 0);
        });
      }
    }, "#161832");
    still("collar", () => {
      mouth(tx, ty, R + 4, 15, SILVER, (u, v) => 0.62 - u * 0.25 + v * 0.3);
      mouth(tx + ux * 2, ty + uy * 2, R - 3, 11, "060a1c 0e1a3a 1a2e5c 27447e", (u, v) => 0.5 + v * 0.5);
    }, "#161832");
    // 内部の青い表示灯
    part(() => {
      const glow = 0.35 + 0.65 * o * (0.75 + 0.25 * Math.sin(p * 6));
      mouth(tx + ux * 1, ty + uy * 1, 15, 6, "14346e 1c62c0 2ca8f0 86e6ff f0ffff", (u, v) => glow - (u * u + v * v) * 0.45 + 0.12);
      mouth(tx + ux * 4, ty + uy * 4, 4, 2, "2ca8f0 86e6ff f0ffff", () => glow);
    }, "");
    // 蓋（奥のちょうつがいで跳ね上がる）
    const hx = tx + vx * (R - 1), hy = ty + vy * (R - 1);
    const ang = o * 1.55, ca = Math.cos(ang), sa = Math.sin(ang);
    const cx = hx - vx * (R - 1) * ca + ux * ((R - 1) * sa * 0.62 + 3);
    const cy = hy - vy * (R - 1) * ca + uy * ((R - 1) * sa * 0.62 + 3);
    const wx = vx * ca - ux * sa * 0.8, wy = vy * ca - uy * sa * 0.8;
    const nx = -wy, ny = wx, wl = Math.hypot(wx, wy);
    part(() => {
      for (let layer = 4; layer >= 0; layer--) {
        area(cx - 40, cy - 40, cx + 40, cy + 40, SILVER, (x, y) => {
          const px = x - cx, py = y - cy + layer * 0.9 - 2;
          const a = (px * wx + py * wy) / (wl * wl), b = (px * nx + py * ny) / Math.hypot(nx, ny);
          const u = a / (R - 1), v = b / (12 + 8 * sa);
          if (u * u + v * v > 1) return null;
          if (layer) return 0.28 - u * 0.1;
          return 0.72 - u * 0.22 - v * 0.14 + (u * u + v * v > 0.7 ? 0.14 : 0) - (Math.abs(u * u + v * v - 0.46) < 0.07 ? 0.24 : 0);
        }, TX.brush);
      }
      disc(cx - wx * 6, cy - wy * 6, 5, 3, "#51597a");
      disc(cx - wx * 6, cy - wy * 6 - 1, 4, 2, "#d7e0ee");
      line([[cx + wx * 12 - 4, cy + wy * 12 - 3], [cx + wx * 12 + 6, cy + wy * 12 - 2]], "#ffffff", 2);
    }, "#161832");
    part(() => {
      ell(hx + 1, hy, 5, 5, "8a2c14 c4481a f07826 ffae4c ffe0a0", { sh: 1.4 });
    }, "#3a1408");
    if (o > 0.6) {
      // 吸い込む風
      part(() => {
        for (let i = 0; i < 4; i++) {
          const t = ((f / 12) + i / 4) % 1;
          const a = -44 + i * 25, r = 34 * (1 - t) + 4;
          const x = tx + vx * a * (1 - t * 0.75) + ux * r, y = ty + vy * a * (1 - t * 0.75) + uy * r;
          line([[x, y], [x + ux * 7 + vx * a * 0.1, y + uy * 7 + vy * a * 0.1]], "#aee8ff", 2);
        }
      }, "#3e6ea8");
    }
    still("leaf", () => {
      ell(32, 126, 7, 3.5, "1f6a30 3aa040 78cc48 c0ee78", { a: -0.4 });
      line([[26, 129], [38, 123]], "#dcf8a0", 1);
    }, "#14401e");
    twinkle(f, 2, 78, 96, 7, "#bfe8ff");
    twinkle(f, 26, 100, 118, 5, "#bfe8ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % T) + T) % T;
    fb.fill(0);
    g = fb; ox = 0; oy = 0;
    scene(f, f / T * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pneumatic_trash_chute_hi;
}
]);
