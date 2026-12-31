window.pixelBatch("8161-hi",[
function(){
const origami_crane_haori_hi = (() => {
  // 白い折り鶴紋が裾に並ぶ陰陽師の羽織　12fps・48コマ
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

  const IND = R("0a0c2a 121844 1b2560 27357e 36499c 4c64b4 6c86cc");
  const GOLD = R("6a3c08 9c6410 cc9420 f0c038 ffe270 fff6c0");
  const PAPER = R("8e9cc4 b8c4e0 d8e0f0 f0f4fc ffffff");
  const COLLAR = R("4a1c58 6a2c74 8c4490 b064a8");
  const EDGE = C("#070718");
  const silk = (x, y) => (mod(x + y, 3) === 0 ? -0.04 : 0.02) + (nz(x * 3, y) - 0.5) * 0.14;
  // 折り鶴（翼・首・尾を面ごとに塗り分ける）
  function crane(x, y, s, d, flap) {
    const p = (a, b) => [x + a * s * d, y + b * s];
    part(() => {
      poly([p(-2, -1), p(-8, -12 - flap), p(4, -2)], PAPER[2]);
      poly([p(-11, -7), p(-3, 1), p(-1, 4)], PAPER[1]);
      poly([p(8, -10), p(12, -7), p(8, -7)], PAPER[3]);
      poly([p(3, 2), p(8, -10), p(9, -7), p(6, 3)], PAPER[3]);
      poly([p(-4, 0), p(5, 0), p(1, 7)], PAPER[4]);
      poly([p(-1, 0), p(9, -11 - flap), p(4, 2)], PAPER[4]);
      line(...p(-1, 0), ...p(9, -11 - flap), PAPER[2]);
      line(...p(-2, 0), ...p(1, 6), PAPER[2]);
    }, IND[0]);
  }
  function render(f) {
    const sw = wave(f, 1), sw2 = wave(f, 1, -1.2);
    const sl = sw * 3, sr = sw2 * 3, hem = sw * 3;
    // 衣紋掛けの棒
    part(() => tube([[17, 30], [147, 30]], 2.5, 2.5, GOLD), EDGE);
    for (const x of [15, 149]) part(() => ell(x, 30, 4, 4, ball(x, 30, 5, 5, GOLD)), EDGE);
    part(() => tube([[82, 16], [82, 28]], 1.8, 1.8, GOLD), EDGE);
    part(() => ell(82, 15, 4, 4, ball(82, 15, 5, 5, GOLD)), EDGE);
    // 広い袖
    for (const [d, s] of [[-1, sl], [1, sr]]) {
      const m = x => 82 + d * x;
      const pts = [[m(28), 28], [m(65), 32], [m(68 + s * d * 0.4), 66], [m(67 + s * d), 94], [m(61 + s * d), 101], [m(46 + s * d * 0.8), 98], [m(31), 82], [m(28), 60]];
      part(() => poly(pts, (x, y) => {
        const fold = Math.sin((Math.abs(x - 82) - s * d * (y - 30) / 60) / 6.5);
        return tone(IND, 0.5 + fold * 0.17 - (d > 0 ? 0.07 : 0) - (y - 30) / 420 + silk(x, y), x, y);
      }), EDGE);
      path([[m(65), 34], [m(68 + s * d * 0.4), 66], [m(67 + s * d), 93], [m(61 + s * d), 99], [m(46 + s * d * 0.8), 96]], GOLD[2], 2);
      // 袖の金雲
      for (const [a, b, r] of [[52, 84, 6], [60, 82, 7.5], [62, 85, 5]]) ell(m(a + s * d * 0.8), b, r, r * 0.55, ball(m(a + s * d * 0.8), b, r * 1.2, r * 0.8, GOLD));
      line(m(42 + s * d * 0.7), 87, m(65 + s * d * 0.8), 87, GOLD[2], 2);
      crane(Math.round(m(52 + s * d * 0.5)), 62, 1.05, -d, Math.round(wave(f, 2, d)));
    }
    // 身頃
    const body = [[54, 28], [110, 28], [114, 66], [121 + hem, 144], [103 + hem, 149], [82 + hem, 145], [62 + hem, 149], [43 + hem, 144], [50, 66]];
    part(() => poly(body, (x, y) => {
      const fold = Math.sin((x - 82 - hem * (y - 28) / 118) / (4.5 + (y - 28) / 26)) * (y - 28) / 120;
      return tone(IND, 0.56 + fold * 0.34 - (x - 82) / 330 + silk(x, y), x, y);
    }), EDGE);
    // 裾の金の雲帯
    for (let x = 45; x <= 120; x++) {
      const xx = x + Math.round(hem), top = 126 + Math.round(Math.sin(x / 7) * 4 + Math.sin(x / 3.1) * 1.5);
      for (let y = top; y < 143; y++) if (main[y * N + xx] !== EDGE) dot(xx, y, tone(GOLD, (y < top + 2 ? 0.95 : 0.66 - (y - top) / 34) + (rnd(x, y) > 0.9 ? 0.25 : 0) - (x - 82) / 260, xx, y));
    }
    for (const [x, y] of [[54, 134], [70, 138], [92, 132], [108, 137]]) { path(arcPts(x + hem, y, 6, 4, PI * 0.9, PI * 2.3, 14), GOLD[5]); path(arcPts(x + 2 + hem, y, 2.5, 2, 0, PI * 1.6, 8), GOLD[1]); }
    // 衿
    for (const d of [-1, 1]) {
      part(() => poly([[82 + d * 17, 27], [82 + d * 8, 27], [82 + d * 1, 68], [82 + d * 3 + hem, 144], [82 + d * 12 + hem * 0.9, 144], [82 + d * 11, 68]], lin(82 - 14, 60, 82 + 20, 70, COLLAR, silk)), EDGE);
      path([[82 + d * 9, 28], [82 + d * 2, 68], [82 + d * 4 + hem, 143]], GOLD[3]);
      for (let y = 40; y < 130; y += 13) { const x = 82 + d * 7 + hem * (y - 40) / 100; part(() => poly([[x, y - 3], [x + 3, y], [x, y + 3], [x - 3, y]], GOLD[4]), COLLAR[0]); }
    }
    part(() => poly([[70, 26], [94, 26], [90, 34], [74, 34]], IND[0]), EDGE);
    // 胸紐と房
    part(() => tube(bez([66, 72], [76, 82], [88, 82], [98, 72]), 2, 2, PAPER), EDGE);
    part(() => ell(82, 80, 4.5, 4, ball(82, 80, 5, 5, PAPER)), EDGE);
    for (const d of [-1, 1]) part(() => tube([[82 + d * 2, 82], [82 + d * 5 + sw * 2, 96]], 1.5, 2.8, PAPER), EDGE);
    // 裾に並ぶ白い鶴
    const glow = Math.floor(mod(f, 48) / 12);
    [[57, 121, 1], [107, 121, -1], [63, 106, 1], [102, 104, -1]].forEach(([x, y, d], i) => {
      const xx = Math.round(x + hem * (y - 28) / 118), big = i < 2 ? 1.2 : 0.85;
      if (glow === i) {
        for (let b = -14; b <= 12; b++) for (let a = -16; a <= 16; a++) {
          const q = a * a / 256 + b * b / 180;
          if (q < 1 && ((a + b) & 1) && q > 0.3) dot(xx + a, y + b, IND[5]);
        }
      }
      crane(xx, y, big, d, Math.round(wave(f, 2, i)));
      if (glow === i) spark(xx + 8 * d, y - 12, 3 + (Math.floor(f / 3) & 1), PAPER[1], IND[0]);
    });
    sheen([IND], mod(f * 4, 192) + 30, 7, 0.5);
    twinkle(f, 6, 136, 116, PAPER[2], EDGE);
    twinkle(f, 28, 26, 122, GOLD[4], EDGE);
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
return origami_crane_haori_hi;
},
function(){
const black_bat_flower_hi = (() => {
  // 黒紫の翼と長いひげが神秘的なタッカ花　12fps・48コマ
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

  const BRACT = R("0e0618 1c0a2c 2c1142 40195a 562676 6e3a90 8c56aa");
  const DEEP = R("08030e 140820 201030 2e1844 3e245a");
  const WHISK = R("2a0c34 481856 6a2c74 8e4a8e b472aa");
  const STEM = R("10301c 1c4c26 2c6c30 448c38 68ac44 98cc5c");
  const EDGE = C("#08020e");
  const vein = (x, y) => (nz(x * 2, y * 2) - 0.5) * 0.2;
  // 翼のように波打つ苞
  function wing(d, flap, back) {
    const m = (x, y) => [82 + d * x, y - flap * (x / 68) * (x / 68) * 9];
    const top = bez([4, 62], [14, 24], [48, 8], [72, 26], 20);
    const low = bez([72, 26], [62, 30], [62, 38], [67, 48], 8).concat(bez([67, 48], [54, 44], [50, 52], [50, 66], 8), bez([50, 66], [38, 58], [32, 64], [28, 78], 8), bez([28, 78], [20, 70], [10, 70], [4, 72], 8));
    const pts = top.concat(low).map(q => m(q[0], q[1]));
    part(() => poly(pts, (x, y) => {
      const r = Math.abs(x - 82) / 72;
      return tone(back, 0.78 - (y - 14) / 100 - r * 0.22 + (d < 0 ? 0.1 : -0.06) + vein(x, y), x, y);
    }), EDGE);
    for (const [ex, ey, cx, cy] of [[70, 27, 34, 20], [65, 47, 34, 34], [49, 64, 28, 46], [28, 75, 16, 58]]) {
      const v = bez(m(6, 64), m(cx * 0.55, cy + 6), m(cx, cy), m(ex, ey), 26);
      path(v, BRACT[1], 2);
      path(v.map(q => [q[0], q[1] - 2]), BRACT[5]);
      for (let k = 8; k < 24; k += 6) line(v[k][0], v[k][1], v[k][0] + d * 6, v[k][1] + 6, BRACT[2]);
    }
    path(top.map(q => m(q[0], q[1] + 2)), BRACT[6]);
  }
  const leaves = bake(() => {
    for (const d of [-1, 1]) {
      const stalk = bez([82, 148], [82 + d * 4, 132], [82 + d * 16, 124], [82 + d * 26, 126], 18);
      part(() => tube(stalk, 3.5, 2, STEM), EDGE);
      const leaf = bez([82 + d * 14, 130], [82 + d * 30, 108], [82 + d * 56, 112], [82 + d * 66, 140], 20).concat(bez([82 + d * 66, 140], [82 + d * 46, 138], [82 + d * 26, 146], [82 + d * 14, 130], 20));
      part(() => poly(leaf, (x, y) => tone(STEM, 0.74 - (y - 112) / 52 + (d < 0 ? 0.08 : -0.08) + vein(x, y), x, y)), EDGE);
      const mid = bez([82 + d * 16, 130], [82 + d * 32, 122], [82 + d * 48, 126], [82 + d * 64, 138], 18);
      path(mid, STEM[5]);
      for (let k = 3; k < 16; k += 3) { line(mid[k][0], mid[k][1], mid[k][0] + d * 6, mid[k][1] - 7, STEM[4]); line(mid[k][0], mid[k][1], mid[k][0] + d * 5, mid[k][1] + 6, STEM[2]); }
    }
    part(() => tube([[82, 152], [80, 116], [82, 80]], 4.5, 3.5, STEM), EDGE);
  });
  function render(f) {
    blit(leaves);
    const flap = wave(f, 1);
    // 後ろの小苞
    for (const d of [-1, 1]) {
      const b = Math.round(wave(f, 1, 1) * 2);
      part(() => poly(bez([82, 70], [82 + d * 2, 36], [82 + d * 16, 18 - b], [82 + d * 30, 12 - b], 16).concat(bez([82 + d * 30, 12 - b], [82 + d * 34, 36], [82 + d * 24, 58], [82, 70], 16)), lin(60, 14, 100, 70, DEEP, vein)), EDGE);
      path(bez([82, 66], [82 + d * 8, 44], [82 + d * 16, 28], [82 + d * 29, 14 - b], 16), DEEP[4]);
    }
    wing(-1, flap, BRACT); wing(1, flap, BRACT);
    // 長い糸ひげ（20本）
    for (let i = 0; i < 20; i++) {
      const d = i & 1 ? 1 : -1, k = i >> 1;
      const sx = 82 + d * (3 + k % 4 * 2), sy = 76;
      const sway = wave(f, 1, -k * 0.55 + (d > 0 ? 1.3 : 0)) * (3 + k % 3 * 2);
      const ex = 82 + d * (8 + k * 6.3) + sway, ey = 152 - (k > 6 ? (k - 6) * 13 : (k % 3) * 5);
      const p = bez([sx, sy], [82 + d * (16 + k * 6.6), 56 + k * 4], [82 + d * (14 + k * 7.4) + sway * 0.4, 100 + k * 2], [ex, ey], 26);
      path(p, i % 5 === 0 ? WHISK[1] : WHISK[2], i % 4 < 2 ? 2 : 1);
      path(p.slice(3, 14), WHISK[3]);
      ell(ex, ey, 1.2, 1.6, WHISK[4]);
    }
    // 中央の花と実
    for (const [x, y, len, ph] of [[68, 92, 0, 0], [96, 92, 0, 1], [74, 101, 0, 2], [90, 101, 0, 3], [82, 106, 0, 4], [82, 93, 0, 5]]) {
      const bx = x + Math.round(wave(f, 2, ph) * 1.3);
      part(() => tube([[82, 76], [(82 + bx) / 2 + (bx - 82) * 0.4, 80], [bx, y - 5]], 2, 1.8, DEEP.slice(1)), EDGE);
      part(() => ell(bx, y, 6, 7.5, ball(bx, y, 7, 9, BRACT.slice(1), (px, py) => (mod(px - bx, 3) === 0 ? -0.2 : 0))), EDGE);
      part(() => ell(bx, y + 7, 3.2, 2.4, ball(bx, y + 7, 4, 3, WHISK)), EDGE);
      dot(bx - 2, y - 3, WHISK[4]); dot(bx - 2, y - 2, WHISK[4]);
    }
    part(() => ell(82, 72, 11, 9, ball(82, 72, 13, 11, BRACT, vein)), EDGE);
    for (let k = -2; k <= 2; k++) line(82 + k * 2, 66, 82 + k * 4, 78, BRACT[1]);
    for (const [x, y] of [[77, 69], [87, 69]]) { ell(x, y, 2.2, 2.2, C("#e0b0f0")); dot(x, y - 1, WHITE); }
    twinkle(f, 3, 30, 30, C("#c884e8"), EDGE);
    twinkle(f, 19, 136, 44, C("#c884e8"), EDGE);
    twinkle(f, 33, 118, 90, C("#e8b8ff"), EDGE);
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
return black_bat_flower_hi;
},
function(){
const mon_thimble_sewing_gnome_hi = (() => {
  // 銀の指ぬきを兜にした縫い糸の小人　12fps・48コマ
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

  const SIL = R("333a54 4e5874 6e7a96 929cb4 b8c2d4 dce4ee fafcff");
  const THR = R("4c0618 7a0c20 ac1428 d82a34 f4564a ff9078");
  const SKIN = R("8c4430 b8684a dc9268 f4b88c ffd8b0 ffecd0");
  const BEARD = R("8a7c90 b4a8b4 d8ced4 f0e8e8 fffcf8");
  const CLO = R("14361e 1f5428 30742e 4a9438 70b448");
  const WOOD = R("3a1e10 603618 8c5424 b87a36 dca454 f4cc7c");
  const BOOT = R("24120c 40220f 603618 865028 aa6e38");
  const EDGE = C("#1c0c1c");
  const knit = (x, y) => (mod(x + y * 2, 5) === 0 ? -0.16 : 0.02) + (nz(x * 3, y * 3) - 0.5) * 0.16;
  function spool(cx, cy) {
    part(() => rect(cx - 17, cy - 17, 34, 34, cylX(cx - 17, cx + 17, THR, (x, y) => (mod(y + Math.round(x * 0.25), 3) === 0 ? -0.2 : 0))), EDGE);
    for (const y of [cy - 20, cy + 20]) {
      part(() => ell(cx, y, 21, 5.5, ball(cx, y - 1, 26, 8, WOOD, (x, yy) => (nz(x, yy * 6) - 0.5) * 0.2)), EDGE);
    }
  }
  function render(f) {
    const bob = Math.round(wave(f, 2) * 2.4), hop = Math.round(Math.max(0, wave(f, 2, -0.8)) * 4);
    // 床の影
    for (let x = 36; x <= 128; x++) for (let y = 147; y <= 152; y++) if (((x - 82) / 46) ** 2 + ((y - 149.5) / 3.4) ** 2 < 1 && (x + y) & 1) dot(x, y, C("#4a4660"));
    // 背の糸巻きマント
    const tailSway = wave(f, 1) * 8;
    const thread = bez([64, 104], [32, 98], [18 + tailSway, 128], [30 + tailSway, 143], 30).concat(bez([30 + tailSway, 143], [40 + tailSway, 153], [52, 142], [42 + tailSway * 0.6, 134], 20));
    part(() => tube(thread, 2.8, 1.6, THR), EDGE);
    spool(60, 107);
    const cape = [[66, 86], [98, 86], [116 - wave(f, 1) * 3, 132], [103, 128], [92, 135], [60, 130], [48 - wave(f, 1) * 3, 134]];
    part(() => poly(cape, (x, y) => tone(THR, 0.6 - (x - 82) / 120 + Math.sin((x - 82) / 5) * 0.18 - (y - 86) / 200 + (mod(y + (x >> 2), 4) === 0 ? -0.14 : 0), x, y)), EDGE);
    // 足
    for (const [x, d] of [[72, -1], [93, 1]]) {
      part(() => rect(x - 5, 126, 10, 15, cylX(x - 6, x + 6, CLO)), EDGE);
      part(() => { ell(x + d * 3, 144, 10, 6, ball(x + d * 3, 143, 12, 8, BOOT)); rect(x - 6, 137, 12, 6, cylX(x - 7, x + 7, BOOT)); }, EDGE);
      rect(x - 6, 137, 12, 2, BOOT[4]);
    }
    // 胴
    part(() => poly([[68, 90], [97, 90], [104, 128], [95, 132], [70, 132], [61, 128]], (x, y) => tone(CLO, 0.7 - (x - 61) / 90 + knit(x, y), x, y)), EDGE);
    rect(63, 115, 40, 6, BOOT[1]); rect(63, 115, 40, 1, BOOT[3]);
    part(() => rect(78, 113, 10, 10, lin(78, 113, 88, 123, SIL.slice(2))), EDGE);
    rect(81, 116, 4, 4, BOOT[1]);
    // 顔
    const hy = bob;
    part(() => ell(82, 76 + hy, 22, 18, ball(82, 74 + hy, 28, 24, SKIN.slice(1))), EDGE);
    for (const d of [-1, 1]) part(() => ell(82 + d * 23, 76 + hy, 5, 6.5, ball(82 + d * 23, 76 + hy, 7, 8, SKIN)), EDGE);
    const blink = f >= 40 && f < 43;
    for (const x of [73, 91]) {
      if (blink) line(x - 3, 74 + hy, x + 3, 74 + hy, EDGE, 2);
      else { ell(x, 73 + hy, 3.2, 4.2, EDGE); rect(x - 2, 70 + hy, 2, 2, WHITE); dot(x + 1, 75 + hy, C("#7c5870")); }
      line(x - 5, 67 + hy, x + 4, 66 + hy, BEARD[2], 2);
    }
    for (const x of [66, 98]) ell(x, 80 + hy, 4, 2.5, (px, py) => ((px + py) & 1) ? C("#f47868") : 0);
    // ひげ
    part(() => {
      for (const [x, y, rx, ry] of [[70, 90, 9, 8], [94, 90, 9, 8], [76, 97, 9, 9], [88, 97, 9, 9], [82, 102, 7, 9]]) ell(x, y + hy, rx, ry, ball(x, y + hy, rx * 1.3, ry * 1.3, BEARD));
    }, BEARD[0]);
    for (const x of [72, 79, 86, 92]) path(bez([x, 89 + hy], [x - 2, 94 + hy], [x + 2, 98 + hy], [82 + (x - 82) * 0.5, 104 + hy], 10), BEARD[1]);
    for (const d of [-1, 1]) part(() => ell(82 + d * 6, 85 + hy, 7, 3.6, ball(82 + d * 6, 84 + hy, 9, 5, BEARD), d * 0.3), BEARD[0]);
    part(() => ell(82, 80 + hy, 5, 4, ball(82, 80 + hy, 6, 5, SKIN)), SKIN[0]);
    // 指ぬきの兜
    const ty = bob - hop;
    const dome = [[54, 66], [57, 42], [62, 30], [70, 24], [94, 24], [102, 30], [107, 42], [110, 66]];
    const shape = dome.map(q => [q[0], q[1] + ty]);
    part(() => poly(shape, cylX(54, 110, SIL)), EDGE);
    part(() => ell(82, 25 + ty, 17, 5.5, ball(82, 24 + ty, 21, 8, SIL)), EDGE);
    // 蜂の巣模様のくぼみ
    for (let row = 0; row < 4; row++) {
      for (let col = -4; col <= 4; col++) {
        const u = col * 9 + (row & 1) * 4.5, half = 19 + row * 2.6;
        if (Math.abs(u) > half) continue;
        const x = Math.round(82 + u * (1.02 - Math.abs(u) / 190)), y = 32 + row * 7 + ty, lv = x < 74 ? 0 : x < 92 ? 1 : 2;
        poly([[x - 1, y - 3], [x + 1, y - 3], [x + 3, y - 1], [x + 3, y + 1], [x + 1, y + 3], [x - 1, y + 3], [x - 3, y + 1], [x - 3, y - 1]], SIL[3 - lv]);
        line(x - 2, y - 2, x + 1, y - 3, SIL[1]); line(x - 3, y - 1, x - 3, y + 1, SIL[1]);
        line(x - 1, y + 3, x + 2, y + 2, SIL[6 - lv]); dot(x + 3, y + 1, SIL[6 - lv]);
      }
    }
    for (const [x, y] of [[74, 24], [82, 23], [90, 24], [78, 27], [86, 27]]) ell(x, y + ty, 1.6, 1, SIL[1]);
    part(() => { poly([[52, 59 + ty], [112, 59 + ty], [114, 67 + ty], [50, 67 + ty]], cylX(50, 114, SIL)); }, EDGE);
    line(52, 61 + ty, 111, 61 + ty, SIL[6]); line(51, 65 + ty, 113, 65 + ty, SIL[1]);
    line(63, 40 + ty, 61, 55 + ty, WHITE, 2);
    // 縫い針と手
    const ny = Math.round(wave(f, 2, 1) * 3);
    part(() => tube([[121, 143 + ny], [126, 56 + ny]], 2, 3.4, SIL.slice(1)), EDGE);
    part(() => ell(126, 50 + ny, 4, 8, ball(126, 50 + ny, 5, 10, SIL), 0.06), EDGE);
    ell(126, 49 + ny, 1.3, 4.5, EDGE);
    const loop = bez([126, 50 + ny], [152, 36], [154 - tailSway * 0.4, 80], [138, 92 + ny], 24).concat(bez([138, 92 + ny], [128, 100], [132, 118], [144 + tailSway * 0.5, 124], 18));
    path(loop, THR[1], 3); path(loop, THR[3]);
    part(() => tube([[96, 98], [110, 110], [120, 104 + ny]], 6, 4.6, CLO), EDGE);
    part(() => ell(123, 103 + ny, 6.5, 6, ball(123, 102 + ny, 8, 8, SKIN)), EDGE);
    line(119, 102 + ny, 126, 101 + ny, SKIN[1]); line(120, 105 + ny, 126, 105 + ny, SKIN[1]);
    part(() => tube([[69, 98], [55, 108], [57, 118]], 6, 4.6, CLO), EDGE);
    part(() => ell(58, 121, 6, 6, ball(58, 120, 8, 8, SKIN)), EDGE);
    twinkle(f, 10, 66, 34 + ty, SIL[5], EDGE);
    twinkle(f, 34, 126, 46 + ny, SIL[5], EDGE);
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
return mon_thimble_sewing_gnome_hi;
},
function(){
const rugby_kicking_tee_red_hi = (() => {
  // 楕円球を斜めに立てる赤い蹴球ティー　12fps・48コマ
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

  const BALL = R("2a0e08 48190c 6c2a10 924016 b45a22 d27a34 e89e54 f8c884");
  const RED = R("54040e 880a14 be141a e62c22 ff5a3c ff946c");
  const GRASS = R("0e3420 175026 236c2a 368a2e 56a834 84c640 b8e25c");
  const SOIL = R("2c180e 4a2a16 6a4022 8c5a30");
  const LACE = R("b0a498 dcd4c8 f8f4ec ffffff");
  const EDGE = C("#1a0808");
  const hide = (x, y) => (rnd(x, y) > 0.82 ? -0.09 : rnd(x, y) < 0.1 ? 0.08 : 0);
  function blade(x, y, h, lean, c) {
    const tip = x + lean;
    poly([[x - 1.6, y], [x + 1.6, y], [x + lean * 0.5 + 0.8, y - h * 0.6], [tip, y - h], [x + lean * 0.5 - 0.6, y - h * 0.55]], c);
  }
  const turf = bake(() => {
    part(() => ell(82, 133, 70, 17, (x, y) => tone(SOIL, 0.75 - (y - 125) / 40 + (nz(x * 3, y * 3) - 0.5) * 0.4, x, y)), EDGE);
    part(() => ell(82, 129, 70, 15, (x, y) => tone(GRASS, 0.56 - (y - 122) / 60 - (x - 82) / 360 + (nz(x * 3, y * 3) - 0.5) * 0.45 + (Math.floor(x / 18) & 1 ? 0.1 : -0.04), x, y)), GRASS[0]);
    for (let k = 0; k < 320; k++) {
      const x = 82 + (rnd(k, 1) - 0.5) * 132, y = 129 + (rnd(k, 2) - 0.5) * 24;
      if (((x - 82) / 68) ** 2 + ((y - 129) / 13) ** 2 > 1) continue;
      line(x, y, x + (rnd(k, 3) - 0.5) * 3, y - 3 - rnd(k, 4) * 3, GRASS[2 + Math.floor(rnd(k, 5) * 4)]);
    }
  });
  function prong(x, y, tx, ty, w) {
    part(() => poly([[x - w, y], [x + w, y], [tx + 4, ty + 2], [tx, ty - 2], [tx - 4, ty + 2]], cylX(Math.min(x, tx) - w, Math.max(x, tx) + w, RED)), EDGE);
    line(tx - 2, ty + 2, x - w * 0.55, y - 4, RED[5]);
    ell(tx, ty + 1, 2.4, 2, RED[4]); dot(tx - 1, ty, WHITE);
  }
  function render(f) {
    blit(turf);
    const tilt = -0.42 + wave(f, 2) * 0.035 + wave(f, 4) * 0.012;
    // 奥の爪
    prong(66, 122, 60, 98, 6); prong(104, 122, 112, 98, 6);
    // 土台
    part(() => ell(84, 124, 34, 9.5, ball(84, 121, 40, 14, RED)), EDGE);
    part(() => ell(84, 120, 20, 5.5, (x, y) => tone(RED, 0.18 + (y - 115) / 18, x, y)), RED[0]);
    // 楕円球
    const px = 86, py = 112, ca = Math.cos(tilt + 0.95), sa = Math.sin(tilt + 0.95);
    const cx = px + sa * 46, cy = py - ca * 46;
    const ang = tilt + 0.95, c = Math.cos(ang), s = Math.sin(ang);
    const L = (u, v) => [cx + u * c - v * s, cy + u * s + v * c];
    const outline = [];
    for (let i = 0; i < 72; i++) {
      const t = i / 72 * TAU, st = Math.sin(t), ct = Math.cos(t);
      outline.push(L(st * 31 * Math.pow(Math.abs(st) + 0.001, -0.08), -ct * 49));
    }
    part(() => poly(outline, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / 33, v = (-dx * s + dy * c) / 50;
      const nx = u * c - v * s * 0.7, ny = u * s + v * c * 0.7;
      return tone(BALL, lit(nx * 0.95, ny * 0.95) + hide(x, y), x, y);
    }), EDGE);
    // 継ぎ目と縫い紐
    for (const k of [-0.62, 0.62]) {
      const p = [];
      for (let i = 1; i < 24; i++) { const v = -1 + i / 12; p.push(L(k * 31 * Math.sqrt(1 - v * v) + 4, v * 48)); }
      path(p, BALL[1], 2); path(p.map(q => [q[0] - 2, q[1]]), BALL[5]);
    }
    part(() => tube([L(-9, -24), L(-10, 0), L(-9, 22)], 2.2, 2.2, LACE), BALL[0]);
    for (let v = -21; v <= 19; v += 5.7) part(() => tube([L(-15, v + 1), L(-4, v - 1)], 1.5, 1.5, LACE), BALL[0]);
    for (const v of [-35, 35]) {
      const band = [];
      for (let u = -1; u <= 1.001; u += 0.1) band.push(L(u * 31 * Math.sqrt(1 - (v / 49) * (v / 49)) * 0.93, v + (1 - u * u) * (v < 0 ? 7 : -7)));
      path(band, LACE[1], 3); path(band.map(q => [q[0], q[1] - 1]), LACE[3]);
    }
    path([L(-22, -20), L(-24, -6), L(-23, 6)], BALL[7], 2);
    // 手前の爪
    prong(62, 126, 56, 108, 7); prong(110, 126, 118, 106, 7);
    part(() => rect(72, 126, 24, 5, cylY(125, 133, RED)), EDGE);
    for (const x of [78, 84, 90]) ell(x, 128, 1.2, 1.2, RED[0]);
    // そよぐ芝先
    for (let k = 0; k < 34; k++) {
      const x = 17 + k * 4 + Math.floor(rnd(k, 8) * 3);
      const edge = Math.sqrt(Math.max(0, 1 - ((x - 82) / 70) ** 2));
      const y = 129 + edge * 13.5;
      const lean = Math.round(wave(f, 2, -x / 16) * 2.6 + (rnd(k, 9) - 0.5) * 4);
      const h = 7 + rnd(k, 10) * 9 * (Math.abs(x - 82) > 30 ? 1.3 : 0.6);
      part(() => blade(x, y, h, lean, GRASS[3 + (k % 3)]), GRASS[1]);
      line(x, y - 1, x + lean * 0.5, y - h * 0.6, GRASS[6 - (k % 2)]);
    }
    // 風
    for (const [y, off] of [[38, 0], [62, 24], [86, 12]]) {
      const t = mod(f + off, 48);
      if (t < 26) {
        const x = 6 + t * 2.2;
        const p = bez([x, y], [x + 8, y - 4], [x + 14, y + 4], [x + 24, y], 14);
        path(p.slice(0, t < 6 ? 8 : 15), C("#8fa8d0"), 2);
      }
    }
    twinkle(f, 14, 128, 40, C("#ffe684"), EDGE);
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
return rugby_kicking_tee_red_hi;
},
function(){
const swiss_edelweiss_shirt_hi = (() => {
  // 青地に白花が並ぶアルプス刺繍シャツ　12fps・48コマ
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

  const SKY = R("245a94 3478b4 4c96cc 6cb4de 90ceea b4e2f4 d8f2fc");
  const PETAL = R("9cacc8 c8d4e6 eef4fc ffffff");
  const BTN = R("5a3418 8c5a2c c08c4c eac080 fff0c8");
  const EDGE = C("#112448");
  const cloth = (x, y) => (mod(x, 3) === 0 ? -0.035 : 0) + (mod(y, 3) === 0 ? -0.035 : 0) + (rnd(x, y) - 0.5) * 0.05;
  function flower(x, y, r) {
    for (let i = 0; i < 6; i++) {
      const a = i * PI / 3 + 0.3, ex = x + Math.cos(a) * r, ey = y + Math.sin(a) * r;
      line(x, y, ex, ey, i > 2 ? PETAL[3] : PETAL[2], 2);
      dot(ex + Math.cos(a), ey + Math.sin(a), PETAL[1]);
    }
    rect(x - 1, y - 1, 3, 3, PETAL[3]);
    dot(x, y, C("#f4c83c")); dot(x + 1, y, C("#f4c83c")); dot(x, y + 1, C("#b88418")); dot(x + 1, y + 1, C("#7c9c48"));
  }
  function sway(x, y, f) {
    const low = Math.max(0, (y - 40) / 100);
    return Math.sin(f / T * TAU - y / 34) * 3.6 * low;
  }
  // 花柄を布の上だけに乗せる
  const mask = new Uint8Array(N * N), KEY = C("#000001");
  function fabric(pts, f, shade, off) {
    part(() => poly(pts, KEY), 0);
    let X0 = N, Y0 = N, X1 = 0, Y1 = 0;
    for (const [x, y] of pts) { X0 = Math.min(X0, x); X1 = Math.max(X1, x); Y0 = Math.min(Y0, y); Y1 = Math.max(Y1, y); }
    X0 = Math.max(2, Math.floor(X0) - 1); Y0 = Math.max(2, Math.floor(Y0) - 1);
    X1 = Math.min(N - 3, Math.ceil(X1) + 1); Y1 = Math.min(N - 3, Math.ceil(Y1) + 1);
    mask.fill(0);
    for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) {
      const i = y * N + x;
      if (main[i] === KEY) { mask[i] = 1; main[i] = tone(SKY, shade(x, y) + cloth(x, y), x, y); }
    }
    for (let row = 0; row < 10; row++) {
      for (let col = 0; col < 11; col++) {
        const y = 28 + row * 14, x0 = 8 + col * 15 + (row & 1) * 7.5 + off;
        const x = Math.round(x0 + sway(x0, y, f));
        if (x > 4 && x < N - 5 && y < N - 6 && mask[y * N + x] && mask[(y - 4) * N + x] && mask[(y + 4) * N + x] && mask[y * N + x - 4] && mask[y * N + x + 4]) {
          flower(x, y, 3.6);
          if (mask[(y + 7) * N + x + 7]) { line(x + 6, y + 7, x + 8, y + 5, SKY[1]); dot(x + 7, y + 7, PETAL[1]); }
        }
      }
    }
    for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) {
      const i = y * N + x;
      if (mask[i] && !(mask[i - 1] && mask[i + 1] && mask[i - N] && mask[i + N])) main[i] = EDGE;
    }
  }
  function render(f) {
    const w = sway(0, 140, f), lift = wave(f, 1, 0.8) * 4;
    // 袖
    for (const d of [-1, 1]) {
      const m = x => 82 + d * Math.round(x * 0.91), l = lift * d * 0.5 + w * 0.6;
      const pts = [[m(22), 30], [m(42), 36], [m(56), 58], [m(66) + l, 96], [m(71) + l, 118], [m(53) + l, 124], [m(46) + l * 0.8, 102], [m(36), 72], [m(30), 62]];
      fabric(pts, f, (x, y) => 0.66 - (d > 0 ? 0.16 : 0) + Math.sin((y * 0.9 - Math.abs(x - 82) * 0.6) / 6) * 0.12 - (y > 108 ? 0.08 : 0), d < 0 ? 4 : 9);
      part(() => poly([[m(52) + l, 119], [m(72) + l, 113], [m(75) + l, 126], [m(56) + l, 133]], lin(m(50) + l, 114, m(70) + l, 134, SKY.slice(1, 6), cloth)), EDGE);
      line(m(54) + l, 122, m(72) + l, 116, PETAL[2]); line(m(55) + l, 129, m(74) + l, 123, PETAL[1]);
      part(() => ell(m(62) + l, 125, 3, 3, ball(m(62) + l, 125, 4, 4, BTN)), EDGE);
    }
    // 身頃
    const body = [[55, 28], [68, 22], [96, 22], [109, 28], [122, 34], [114, 70], [116, 108], [118 + w, 143], [104 + w, 149], [82 + w, 146], [60 + w, 149], [46 + w, 143], [48, 108], [50, 70], [42, 34]];
    fabric(body, f, (x, y) => {
      const fold = Math.sin((x - sway(x, y, f) * 2) / 7.5) * (y > 70 ? (y - 70) / 80 : 0);
      return 0.72 - (x - 82) / 160 + fold * 0.22 - (Math.abs(x - 82) > 27 && y < 80 ? 0.12 : 0) - (y - 22) / 520;
    }, 0);
    // 肩の切替と脇線
    for (const d of [-1, 1]) {
      path(bez([82 + d * 36, 32], [82 + d * 28, 44], [82 + d * 29, 56], [82 + d * 32, 66], 14), EDGE, 1);
      path(bez([82 + d * 28, 36], [82 + d * 20, 46], [82 + d * 12, 44], [82 + d * 6, 44], 14), SKY[1]);
    }
    // 前立てとボタン
    const px = y => 82 + sway(82, y, f);
    const pl = [];
    for (let y = 40; y <= 145; y += 7) pl.push([px(y), y]);
    part(() => { for (let y = 40; y <= 145; y++) for (let x = -6; x <= 6; x++) dot(px(y) + x, y, tone(SKY, 0.82 - (x + 6) / 26 + cloth(x, y), Math.round(px(y) + x), y)); }, EDGE);
    path(pl.map(q => [q[0] - 4, q[1]]), PETAL[1]); path(pl.map(q => [q[0] + 4, q[1]]), SKY[2]);
    for (const y of [52, 72, 92, 112, 132]) {
      const x = px(y);
      part(() => ell(x, y, 3.6, 3.6, ball(x, y, 4.5, 4.5, BTN)), EDGE);
      dot(x - 1, y, BTN[0]); dot(x + 1, y, BTN[0]);
    }
    // 胸ポケット
    part(() => rect(94 + sway(94, 80, f), 68, 17, 18, lin(94, 68, 112, 90, SKY.slice(2))), EDGE);
    flower(Math.round(102 + sway(94, 80, f)), 79, 4);
    line(95 + sway(94, 80, f), 71, 109 + sway(94, 80, f), 71, PETAL[2]);
    // 衿
    part(() => poly([[68, 22], [96, 22], [90, 34], [82, 41], [74, 34]], SKY[0]), EDGE);
    for (const d of [-1, 1]) {
      part(() => poly([[82 + d * 13, 17], [82 + d * 2, 39], [82 + d * 10, 48], [82 + d * 23, 27]], lin(60, 18, 96, 48, SKY.slice(3), cloth)), EDGE);
      path([[82 + d * 13, 20], [82 + d * 3, 39], [82 + d * 10, 45], [82 + d * 21, 27]], PETAL[3]);
      flower(82 + d * 12, 33, 2.6);
    }
    part(() => ell(82, 42, 3, 3, ball(82, 42, 4, 4, BTN)), EDGE);
    sheen([SKY], mod(f * 4, 192) + 30, 9, 0.6);
    // そよ風
    for (const [x0, y, off] of [[13, 140, 0], [112, 18, 20]]) {
      const t = mod(f + off, 48);
      if (t < 24) {
        const x = x0 + t * 0.6;
        path(bez([x, y], [x + 7, y - 5], [x + 14, y + 5], [x + 22, y], 14), C("#8fa8d0"), 2);
      }
    }
    twinkle(f, 8, 24, 40, PETAL[2], EDGE);
    twinkle(f, 30, 142, 56, PETAL[2], EDGE);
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
return swiss_edelweiss_shirt_hi;
},
function(){
const korean_omija_berry_tea_hi = (() => {
  // ルビー色に赤い実が浮く五味子茶杯　12fps・48コマ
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

  const TEA = R("3c0216 620424 8e0830 ba1040 e02654 f85270 ff8c98 ffc4c4");
  const GLS = R("5c7ca4 86a8c8 b0cce2 d4e8f4 f0faff ffffff");
  const WD = R("2c140a 4e2810 744018 9c5c24 c47e34 e4a452 f8cc80");
  const NUT = R("8c5820 b88438 dcb05c f4d488 fff0bc");
  const BERRY = R("4a0410 7c0818 b41020 e42430 ff5c48 ffa488");
  const EDGE = C("#2a1420"), GE = C("#3c547c");
  const grain = (x, y) => (nz(x, y * 6) - 0.5) * 0.3 + (mod(Math.round(y + nz(x, y) * 5), 5) === 0 ? -0.1 : 0);
  // 半径は上が広く、底へ向かって少し絞る
  const half = y => y < 96 ? 46 - (y - 46) * 0.08 : 42 - Math.pow((y - 96) / 30, 2) * 15;
  const base = bake(() => {
    // 木の茶托
    part(() => ell(82, 134, 68, 17, cylY(117, 160, WD.slice(0, 5), grain)), EDGE);
    part(() => ell(82, 128, 68, 17, ball(82, 124, 110, 34, WD, grain)), EDGE);
    part(() => ell(82, 127, 52, 12, (x, y) => tone(WD, 0.3 + (y - 115) / 42 + grain(x, y), x, y)), WD[1]);
    path(arcPts(82, 128, 61, 14.5, 0.2, 2.9, 60), WD[6]);
    for (let x = 30; x <= 134; x++) for (let y = 126; y <= 137; y++) if (((x - 89) / 40) ** 2 + ((y - 132) / 6) ** 2 < 1 && (x + y) & 1) dot(x, y, WD[1]);
  });
  function render(f) {
    blit(base);
    // 湯呑みの外形
    const body = [];
    for (let y = 46; y <= 126; y += 4) body.push([82 - half(y), y]);
    for (let y = 126; y >= 46; y -= 4) body.push([82 + half(y), y]);
    part(() => {
      poly(body, (x, y) => tone(GLS, 0.56 + (x < 50 ? 0.2 : x > 112 ? -0.18 : 0.08) - (y - 46) / 300, x, y));
      ell(82, 46, 46, 11, GLS[3]); ell(82, 124, 29, 7, GLS[2]);
    }, GE);
    // 茶
    const surf = x => 62 + Math.sin(x / 9 - f / T * TAU * 2) * 1.2;
    for (let y = 54; y <= 120; y++) {
      const w = half(y) - 5;
      for (let x = Math.ceil(82 - w); x <= 82 + w; x++) {
        const u = (x - 82) / w;
        const back = surf(x) - 9 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y < back) continue;
        if (y > 113 && u * u + ((y - 113) / 8) ** 2 > 1) continue;
        const swirl = (nz(x + Math.round(wave(f, 1) * 6), y * 2) - 0.5) * 0.16;
        dot(x, y, tone(TEA, 0.34 + Math.max(0, 1 - ((u + 0.45) ** 2 * 5 + ((y - 92) / 34) ** 2)) * 0.42 + (u > 0.6 ? (u - 0.6) * 0.7 : 0) - (Math.abs(u) > 0.9 ? 0.2 : 0) + swirl, x, y));
      }
    }
    // 水面
    for (let y = 50; y <= 74; y++) for (let x = 40; x <= 124; x++) {
      const u = (x - 82) / (half(62) - 5), v = (y - surf(x)) / 9, d = u * u + v * v;
      if (d > 1) continue;
      const ring = Math.sin(Math.sqrt(d) * 14 - f / T * TAU * 3);
      dot(x, y, tone(TEA, 0.64 - v * 0.08 - u * 0.1 + (ring > 0.8 && d > 0.08 ? 0.2 : 0) + (d > 0.86 ? 0.16 : 0), x, y));
    }
    // 松の実
    for (const [ph, rx] of [[0, 20], [3.4, 17]]) {
      const a = f / T * TAU + ph, x = 82 + Math.cos(a) * rx, y = 62 + Math.sin(a) * 4.4;
      part(() => ell(x, y, 7.5, 3.8, ball(x, y - 1, 9, 5.5, NUT), a + 1.2), TEA[1]);
      line(x - Math.cos(a + 1.2) * 4, y - Math.sin(a + 1.2) * 3, x + Math.cos(a + 1.2) * 3, y + Math.sin(a + 1.2) * 2, NUT[4]);
    }
    // 赤い実二粒
    for (const [x0, y0, ph] of [[96, 58, 1], [68, 66, 4]]) {
      const x = x0 + wave(f, 1, ph) * 3, y = y0 + wave(f, 2, ph) * 1.8;
      part(() => ell(x, y, 7, 6.4, ball(x, y, 8, 7.5, BERRY)), TEA[0]);
      rect(Math.round(x) - 4, Math.round(y) - 3, 2, 2, WHITE); dot(x + 2, y - 4, C("#5c3418")); dot(x + 3, y - 5, C("#5c3418"));
      path(arcPts(x, y + 4, 9, 3.4, 0.2, 2.9, 14), TEA[6]);
    }
    // ガラスの縁と反射
    path(arcPts(82, 46, 46, 11, 0, TAU, 120), GE, 4);
    path(arcPts(82, 46, 45, 10, 0, TAU, 120), GLS[4], 2);
    path(arcPts(82, 46, 45, 10, 3.6, 4.6, 24), WHITE, 2);
    path(bez([43, 62], [42, 80], [44, 100], [52, 113], 20), GLS[5], 3);
    path(bez([49, 68], [49, 76], [49, 82], [51, 89], 12), GLS[4], 2);
    path(bez([120, 66], [121, 84], [117, 102], [110, 114], 20), TEA[7]);
    for (let y = 119; y <= 123; y += 4) path(arcPts(82, y - 6, half(y) - 1, 10, 0.3, 2.84, 50), GLS[y === 119 ? 4 : 2], 2);
    // 湯気
    for (const [x0, off] of [[68, 0], [92, 24], [80, 12]]) {
      const t = mod(f + off, 48) / 48;
      const p = [];
      for (let i = 0; i <= 12; i++) {
        const y = 40 - t * 14 - i * 1.6;
        if (y > 12) p.push([x0 + Math.sin(i / 2.2 - f / T * TAU * 2) * 4, y]);
      }
      if (p.length > 4) { const q = p.slice(Math.floor(t * 5), p.length - Math.floor(t * 5)); path(q, C("#a8b8d4"), t < 0.6 ? 3 : 2); path(q.map(v => [v[0] - 1, v[1]]), C("#f4f8ff")); }
    }
    twinkle(f, 5, 44, 52, GLS[3], GE);
    twinkle(f, 29, 118, 88, TEA[6], TEA[0]);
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
return korean_omija_berry_tea_hi;
},
function(){
const cardboard_toy_periscope_hi = (() => {
  // 鏡で角を覗く色紙の潜望鏡おもちゃ　12fps・48コマ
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

  const YEL = R("8c5a04 bc8608 e4ae10 fcd428 ffe854 fff694");
  const BLU = R("14507c 1c74a8 2c9cd0 50bee8 84dcf8 bcf2ff");
  const CUT = R("6c4420 946030 bc884c dcac70");
  const MIR = R("40607c 6890ac 98c0d4 c8e8f0 f0ffff");
  const RD = R("8c1420 c42830 f04c44 ff8870");
  const EDGE = C("#2c1c24");
  const paper = (x, y) => (rnd(x, y) - 0.5) * 0.1 + (nz(x * 3, y * 3) - 0.5) * 0.08;
  function star(x, y, r, c, rot = 0) {
    const p = [];
    for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5 + rot, q = i % 2 ? r * 0.45 : r; p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); }
    poly(p, c);
  }
  // 正面・側面・天面を持つ紙の箱
  function box(x0, y0, x1, y1, front, dx) {
    const d = 13;
    part(() => poly([[x1, y0], [x1 + d, y0 - 9], [x1 + d, y1 - 9], [x1, y1]], (x, y) => tone(front.slice(0, 4), 0.55 - (y - y0) / 500 + paper(x, y), x, y)), EDGE);
    part(() => poly([[x0, y0], [x0 + d, y0 - 9], [x1 + d, y0 - 9], [x1, y0]], (x, y) => tone(front, 0.95 + paper(x, y), x, y)), EDGE);
    part(() => rect(x0, y0, x1 - x0, y1 - y0, (x, y) => tone(front, 0.76 - (x - x0) / (x1 - x0) * 0.24 - (y - y0) / 600 + paper(x, y), x, y)), EDGE);
    line(x0 + 2, y0 + 1, x1 - 3, y0 + 1, front[5]);
    line(x0 + 1, y0 + 2, x0 + 1, y1 - 3, front[4]);
  }
  const lower = bake(() => {
    // 下の覗き筒（左へ突き出す）
    box(36, 108, 104, 146, YEL);
    for (let y = 112; y < 144; y += 6) line(105 + (y % 12 ? 2 : 4), y, 107 + (y % 12 ? 2 : 4), y - 2, YEL[0]);
    for (const [x, y, r] of [[58, 126, 7], [90, 138, 5], [94, 117, 4]]) part(() => star(x, y, r, BLU[3]), BLU[0]);
    // 下の丸い覗き鏡
    part(() => ell(42, 127, 14, 15, ball(42, 126, 18, 19, RD)), EDGE);
    part(() => ell(42, 127, 10, 11, lin(34, 118, 50, 137, MIR)), EDGE);
    line(36, 128, 44, 119, WHITE, 2); line(41, 134, 49, 125, MIR[4]);
    // 中央の縦筒
    box(68, 60, 104, 116, BLU);
    line(70, 113, 101, 113, BLU[1], 2);
    for (const [x, y, r, rot] of [[80, 74, 7, 0], [94, 90, 5, 0.4], [78, 101, 5.5, -0.3]]) part(() => star(x, y, r, YEL[3], rot), YEL[0]);
    for (const [x, y] of [[92, 68], [74, 88], [96, 106], [86, 110], [72, 66]]) part(() => star(x, y, 2.6, YEL[5]), 0);
    // 継ぎ目のテープ
    for (const y of [63, 108]) {
      part(() => poly([[65, y], [106, y], [106, y + 7], [65, y + 7]], (x, yy) => tone(RD, 0.8 - (x - 65) / 80 + (mod(x + yy, 7) < 3 ? 0.14 : 0), x, yy)), EDGE);
    }
  });
  function render(f) {
    blit(lower);
    const nod = Math.round(wave(f, 1) * 4);
    // 上の筒（首を振って辺りをうかがう）
    const x0 = 66 + nod, x1 = 126 + nod;
    box(x0, 26, x1, 62, YEL);
    for (const [x, y, r, rot] of [[x0 + 14, 40, 6.5, 0.2], [x0 + 28, 53, 4, 0]]) part(() => star(x, y, r, BLU[3], rot), BLU[0]);
    part(() => star(x0 + 6, 54, 2.8, BLU[4]), 0);
    part(() => star(x0 + 30, 33, 2.8, BLU[4]), 0);
    // 上の覗き鏡
    const mx = x1 - 14;
    part(() => ell(mx, 44, 16, 16, ball(mx, 43, 20, 20, RD)), EDGE);
    part(() => ell(mx, 44, 12, 12, lin(mx - 9, 34, mx + 9, 55, MIR)), EDGE);
    const look = Math.round(wave(f, 1, -0.8) * 4);
    // 映り込んだ空と雲
    for (let y = -10; y <= 10; y++) for (let x = -10; x <= 10; x++) if (x * x + y * y < 110 && y > 3 + Math.sin((x + look) / 3) * 2) dot(mx + x, 44 + y, MIR[1]);
    ell(mx - 2 + look, 43, 4, 2.4, MIR[4]); ell(mx + 2 + look, 42, 3, 2.6, MIR[4]);
    const g = mod(f * 2, 48) - 24;
    for (let i = -11; i <= 11; i++) for (let k = 0; k < 4; k++) {
      const x = i + g + k - 2, y = -i;
      if (x * x + y * y < 121) dot(mx + x, 44 + y, WHITE);
    }
    part(() => rect(x0 - 2, 30, 6, 28, (x, y) => tone(RD, 0.75 - (x - x0) / 14 + (mod(x + y, 7) < 3 ? 0.14 : 0), x, y)), EDGE);
    // 切り口の段ボール
    for (let x = x0 + 14; x < x1 + 10; x += 4) { line(x, 19, x + 2, 17, CUT[1]); }
    line(x0 + 13, 18, x1 + 11, 18, CUT[3]);
    if (f >= 4 && f < 16) {
      const k = f - 4, s = k < 6 ? k + 1 : 12 - k;
      spark(mx - 6, 36, s, MIR[2], EDGE);
    }
    // 視線の合図
    if (f % 24 < 14) for (const [dy, len] of [[-10, 6], [0, 8], [10, 6]]) line(x1 + 17, 42 + dy, x1 + 17 + len, 42 + dy * 1.3, C("#f4a020"), 2);
    twinkle(f, 24, 36, 96, YEL[4], EDGE);
    twinkle(f, 36, 120, 100, BLU[4], EDGE);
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
return cardboard_toy_periscope_hi;
},
function(){
const brass_key_tassel_charm_hi = (() => {
  // 真鍮の古鍵に赤い房が揺れる鍵飾り　12fps・48コマ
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

  const BRS = R("3c2004 643a08 8e580c b87c14 dca424 f8cc44 ffe884 fff8cc");
  const RED = R("3c0410 660818 921022 bc1a2c e43a3c ff6e5c ffa68c");
  const EDGE = C("#200e10");
  const age = (x, y) => (nz(x * 3, y * 3) - 0.5) * 0.2 + (rnd(x, y) > 0.94 ? -0.16 : 0);
  // 持ち手から鍵先まで一体の古鍵（吊り点を中心に揺らす）
  function render(f) {
    const a = wave(f, 1) * 0.1, ca = Math.cos(a), sa = Math.sin(a);
    const P = (x, y) => [72 + x * ca - (y - 14) * sa, 14 + x * sa + (y - 14) * ca];
    const M = pts => pts.map(q => P(q[0], q[1]));
    // 吊り金具と紐
    part(() => tube([[72, 8], [72, 16]], 1.8, 1.8, BRS), EDGE);
    part(() => tube(arcPts(72, 17, 5, 5, 0, TAU, 24), 2, 2, BRS), EDGE);
    part(() => tube(M([[0, 20], [0, 30]]), 2.4, 2.4, RED), EDGE);
    // 軸
    part(() => tube(M([[0, 72], [0, 138]]), 6, 5.4, BRS, age), EDGE);
    path(M([[-2, 74], [-2, 136]]), BRS[7]);
    // 鍵の歯
    part(() => poly(M([[4, 112], [23, 112], [23, 121], [16, 121], [16, 126], [25, 126], [25, 138], [4, 138]]), lin(70, 112, 98, 140, BRS.slice(1), age)), EDGE);
    path(M([[7, 114], [21, 114]]), BRS[7]); path(M([[8, 128], [23, 128]]), BRS[6]); path(M([[9, 133], [21, 133]]), BRS[2], 2);
    part(() => ell(P(0, 141)[0], P(0, 141)[1], 6, 4.5, ball(P(0, 141)[0], P(0, 141)[1], 7, 6, BRS)), EDGE);
    // 透かし持ち手
    const ring = (cx, cy, r, w) => part(() => tube(M(arcPts(cx, cy, r, r, 0, TAU, 40)), w, w, BRS, age), EDGE);
    ring(-15, 51, 11, 3.4); ring(15, 51, 11, 3.4); ring(0, 39, 11, 3.4);
    ring(0, 52, 23, 3.8);
    for (const d of [-1, 1]) {
      part(() => tube(M(bez([0, 70], [d * 16, 66], [d * 18, 54], [d * 10, 52], 16).concat(bez([d * 10, 52], [d * 5, 51], [d * 5, 58], [d * 10, 58], 10))), 2.2, 1.6, BRS), EDGE);
      part(() => ell(P(d * 27, 52)[0], P(d * 27, 52)[1], 4.4, 4.4, ball(P(d * 27, 52)[0], P(d * 27, 52)[1], 5, 5, BRS)), EDGE);
    }
    part(() => ell(P(0, 29)[0], P(0, 29)[1], 5.5, 5.5, ball(P(0, 29)[0], P(0, 29)[1], 6.5, 6.5, BRS)), EDGE);
    part(() => ell(P(0, 52)[0], P(0, 52)[1], 6, 6, ball(P(0, 52)[0], P(0, 52)[1], 7, 7, R("3c0410 921022 d8283c ff6e70 ffd0c8"))), EDGE);
    rect(Math.round(P(-2, 50)[0]), Math.round(P(-2, 50)[1]), 2, 2, WHITE);
    for (const [y, r] of [[76, 9], [83, 7.5], [106, 7.5]]) {
      part(() => tube(M([[-r + 2, y], [r - 2, y]]), 3.2, 3.2, BRS), EDGE);
    }
    // 結び紐と房（少し遅れて波打つ）
    const sw = wave(f, 1, -1.1), knot = P(0, 76);
    const hx = knot[0] + 34 + sw * 4, hy = 90;
    for (const [off, sag] of [[0, 14], [4, 24]]) {
      part(() => tube(bez(knot, [knot[0] + 14, knot[1] - 12 + off], [hx + 4, hy - sag - off], [hx, hy], 24), 2, 2, RED), EDGE);
    }
    part(() => tube(bez(knot, [knot[0] - 14, knot[1] + 2], [knot[0] - 16, knot[1] + 20], [knot[0] - 8 + sw * 2, knot[1] + 26], 20), 1.8, 1.4, RED), EDGE);
    part(() => ell(knot[0], knot[1], 7.5, 5.5, ball(knot[0], knot[1] - 1, 9, 7, RED)), EDGE);
    // 房の本体
    const tail = y => sw * ((y - hy) / 56) * 8 + Math.sin(y / 9 - f / T * TAU * 2) * ((y - hy) / 56) * 4;
    part(() => {
      for (let y = hy + 12; y <= hy + 62; y++) {
        const t = (y - hy - 12) / 50, w = 9 + t * 9;
        for (let x = Math.round(-w); x <= w; x++) {
          const xx = hx + x + tail(y), strand = mod(x - Math.round(Math.sin(y / 11) * 1.4), 3);
          if (y > hy + 62 - rnd(x, 7) * 9) continue;
          dot(xx, y, tone(RED, 0.64 - x / w * 0.3 + (strand === 0 ? -0.24 : strand === 1 ? 0.14 : 0) - t * 0.08, Math.round(xx), y));
        }
      }
    }, RED[0]);
    part(() => ell(hx, hy + 3, 7.5, 7, ball(hx, hy + 1, 9, 9, RED)), EDGE);
    part(() => rect(hx - 9 + tail(hy + 11), hy + 8, 19, 8, cylX(hx - 9, hx + 10, BRS)), EDGE);
    for (let x = -7; x <= 8; x += 4) line(hx + x + tail(hy + 11), hy + 10, hx + x + 2 + tail(hy + 11), hy + 13, BRS[2]);
    path(arcPts(hx, hy + 3, 5, 4.5, 3.4, 4.7, 10), RED[6]);
    sheen([BRS], mod(f * 5, 240) + 10, 8, 0.6);
    twinkle(f, 4, Math.round(P(-20, 36)[0]), Math.round(P(-20, 36)[1]), BRS[6], EDGE);
    twinkle(f, 22, Math.round(P(22, 116)[0]), Math.round(P(22, 116)[1]), BRS[6], EDGE);
    twinkle(f, 36, Math.round(P(-4, 96)[0]), Math.round(P(-4, 96)[1]), BRS[5], EDGE);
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
return brass_key_tassel_charm_hi;
},
function(){
const raw_wulfenite_orange_blades_hi = (() => {
  // 橙の四角薄板結晶が輝く鉱石原石　12fps・48コマ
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

  const ORG = R("6a1c02 9a3002 c84c04 ee6c08 ff9010 ffb42c ffd458 fff0a0");
  const ROCK = R("1e1a20 312c34 48424a 625a60 807678 a09494 c0b4ae");
  const CALC = R("8c8278 b4aa9c d8d0c0 f4eee0");
  const EDGE = C("#24100a");
  const rough = (x, y) => (nz(x * 2, y * 2) - 0.5) * 0.4 + (rnd(x, y) - 0.5) * 0.22;
  // 薄い四角板：表面と側面の厚みを持つ
  function blade(f, x, y, w, h, rot, ph, thick = 3) {
    const c = Math.cos(rot), s = Math.sin(rot);
    const P = (u, v) => [x + u * c - v * s, y + u * s + v * c];
    const face = [P(-w / 2 + 4, -h), P(w / 2 - 3, -h + 1), P(w / 2, -h + 5), P(w / 2 - 1, 0), P(-w / 2, 0), P(-w / 2, -h + 4)];
    const side = [face[1], [face[1][0] + thick, face[1][1] - thick * 0.6], [face[2][0] + thick, face[2][1] - thick * 0.6], [face[3][0] + thick, face[3][1] - thick * 0.6], face[3], face[2]];
    part(() => poly(side, (px, py) => tone(ORG, 0.3 - (py - y + h) / h * 0.12 + 0.12, px, py)), EDGE);
    part(() => poly([face[0], [face[0][0] + thick, face[0][1] - thick * 0.6], side[1], face[1]], ORG[6]), EDGE);
    const glow = Math.sin(f / T * TAU + ph);
    part(() => poly(face, (px, py) => {
      const dx = px - x, dy = py - y, u = (dx * c + dy * s) / w, v = -(-dx * s + dy * c) / h;
      let l = 0.36 + v * 0.36 - u * 0.2 + (nz(px * 2, py) - 0.5) * 0.12;
      l += Math.max(0, 1 - Math.hypot(u + 0.1, v - 0.3 - glow * 0.2) * 2.6) * 0.3;
      if (Math.abs(u + v * 0.5 - 0.28 - glow * 0.3) < 0.055) l += 0.3;
      return tone(ORG, l, px, py);
    }), EDGE);
    // 成長縞と稜線
    for (const k of [0.16, 0.3]) path([P(-w / 2 + w * k, -h + h * k), P(w / 2 - w * k, -h + h * k), P(w / 2 - w * k, -h * 0.12)], k < 0.2 ? ORG[6] : ORG[3]);
    path([P(-w / 2 + 1, -2), P(-w / 2 + 1, -h + 4), P(-w / 2 + 5, -h + 1), P(w / 2 - 4, -h + 2)], ORG[7]);
  }
  const matrix = bake(() => {
    const hull = [[12, 128], [20, 112], [38, 108], [52, 96], [76, 102], [96, 94], [112, 106], [136, 106], [152, 124], [148, 140], [128, 150], [92, 147], [62, 152], [30, 146], [16, 140]];
    part(() => poly(hull, (x, y) => tone(ROCK, 0.66 - (y - 100) / 90 - (x - 82) / 400 + rough(x, y), x, y)), EDGE);
    // 割れ面
    for (const [pts, l] of [[[[14, 128], [38, 112], [52, 128], [30, 140]], 0.6], [[[52, 98], [76, 104], [66, 124], [52, 128]], 0.75], [[[112, 108], [136, 108], [128, 128], [104, 126]], 0.66], [[[128, 128], [150, 124], [146, 140], [128, 148]], 0.22], [[[62, 134], [92, 128], [92, 146], [64, 150]], 0.34]]) {
      poly(pts, (x, y) => tone(ROCK, l + rough(x, y) * 0.8, x, y));
      path(pts.slice(0, 3), ROCK[5]);
      path([pts[2], pts[3]], ROCK[1], 2);
    }
    for (let k = 0; k < 14; k++) {
      const x = 26 + rnd(k, 3) * 112, y = 114 + rnd(k, 4) * 28;
      part(() => ell(x, y, 2.5 + rnd(k, 5) * 2, 2, ball(x, y, 5, 4, CALC)), ROCK[1]);
    }
    for (let k = 0; k < 50; k++) { const x = 24 + rnd(k, 8) * 116, y = 110 + rnd(k, 9) * 34; dot(x, y, k & 1 ? ORG[4] : ROCK[6]); }
  });
  function render(f) {
    blit(matrix);
    blade(f, 66, 106, 34, 70, -0.2, 0);
    blade(f, 105, 108, 38, 84, 0.12, 2);
    blade(f, 45, 116, 27, 44, -0.48, 4);
    blade(f, 119, 116, 28, 46, 0.45, 1);
    blade(f, 82, 120, 36, 44, -0.04, 3, 4);
    blade(f, 56, 130, 24, 26, -0.34, 5, 2);
    blade(f, 116, 132, 30, 28, 0.3, 2.6, 3);
    // 根元の母岩のかけら
    for (const [x, y, rx, ry] of [[40, 121, 10, 6], [72, 124, 11, 7], [96, 126, 12, 7], [132, 122, 9, 6], [58, 134, 9, 6], [118, 137, 11, 6]]) {
      const q = [[x - rx - 2, y + 2], [x - rx * 0.5, y - ry], [x + rx * 0.3, y - ry * 0.7], [x + rx + 2, y - 1], [x + rx * 0.7, y + ry], [x - rx * 0.6, y + ry + 1]];
      part(() => poly(q, (px, py) => tone(ROCK, (py < y - 1 + (px - x) * 0.3 ? 0.76 : px > x + 1 ? 0.3 : 0.5) + rough(px, py) * 0.8, px, py)), EDGE);
      line(q[1][0], q[1][1] + 1, x + 1, y, ROCK[5]);
    }
    twinkle(f, 2, 108, 30, ORG[5], ORG[0]);
    twinkle(f, 14, 48, 46, ORG[5], ORG[0]);
    twinkle(f, 24, 90, 82, ORG[6], ORG[0]);
    twinkle(f, 34, 142, 78, ORG[5], ORG[0]);
    for (let k = 0; k < 6; k++) {
      const t = mod(f + k * 8, 48) / 48, x = 30 + rnd(k, 12) * 108, y = 80 - t * 54 - rnd(k, 13) * 14;
      if (t < 0.8) { dot(x, y, ORG[5]); dot(x + 1, y, ORG[4]); dot(x, y - 1, ORG[7]); }
    }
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
return raw_wulfenite_orange_blades_hi;
},
function(){
const japanese_tsuridaiko_drum_hi = (() => {
  // 火炎の金枠に丸太鼓が収まる雅楽釣太鼓　12fps・48コマ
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

  const RED = R("46060c 700a12 9e1218 cc2220 ee4228 ff7040 ffa468");
  const GOLD = R("5e3204 8c5206 bc7c0c e8aa1c ffd238 ffec78 fffac4");
  const HIDE = R("9c7c58 c4a478 e2c89c f4e2bc fff4da fffcf0");
  const BLK = R("0c0810 1a121c 2c2230 443848 645668");
  const BLUE = R("0c1c50 14348c 2458c4 4c8cea");
  const GRN = R("0c3c30 147050 24a470 5cd098");
  const EDGE = C("#220a0a");
  const CX = 82, CY = 72;
  const grain = (x, y) => (nz(x, y * 5) - 0.5) * 0.18;
  const frameArt = bake(() => {
    // 火焔の飾り枠
    for (let i = 0; i < 18; i++) {
      const a = -PI / 2 + i * TAU / 18, big = i === 0 ? 1.02 : i % 2 ? 0.8 : 1;
      if (Math.sin(a) > 0.82) continue;
      const P = (r, da) => [CX + Math.cos(a + da) * r, CY + Math.sin(a + da) * r];
      const curl = Math.cos(a) > 0.01 ? -1 : 1;
      const flame = bez(P(50, -0.17), P(62, -0.2 * curl), P(56, 0.08 * curl), P(50 + 18 * big, 0.14 * curl), 14).concat(bez(P(50 + 18 * big, 0.14 * curl), P(62, 0.02 * curl), P(64, 0.2), P(50, 0.17), 14));
      part(() => poly(flame, (x, y) => tone(RED, 0.45 + (Math.hypot(x - CX, y - CY) - 50) / 30, x, y)), EDGE);
      path(flame.slice(2, 14), GOLD[4], 2);
      path([P(52, 0), P(56, 0.04 * curl), P(50 + 12 * big, 0.11 * curl)], GOLD[3]);
    }
    part(() => ell(CX, CY, 53, 53, (x, y) => Math.hypot(x - CX, y - CY) > 40 ? tone(RED, lit((x - CX) / 62, (y - CY) / 62) + grain(x, y), x, y) : 0), EDGE);
    for (const r of [52, 42]) {
      path(arcPts(CX, CY, r, r, 0, TAU, 160), GOLD[2], 3);
      path(arcPts(CX, CY, r, r, 2.6, 5.2, 60), GOLD[5]);
    }
    for (let i = 0; i < 16; i++) {
      const a = i * TAU / 16 + 0.2, x = CX + Math.cos(a) * 47, y = CY + Math.sin(a) * 47;
      part(() => ell(x, y, 3, 3, ball(x, y, 4, 4, GOLD)), RED[0]);
    }
    // 台座と脚
    part(() => rect(73, 120, 18, 16, cylX(73, 91, RED, grain)), EDGE);
    for (const d of [-1, 1]) {
      part(() => tube(bez([82 + d * 10, 126], [82 + d * 28, 124], [82 + d * 30, 142], [82 + d * 48, 140], 18), 4, 3, RED), EDGE);
      part(() => ell(82 + d * 48, 137, 4.5, 4.5, ball(82 + d * 48, 137, 5.5, 5.5, GOLD)), EDGE);
    }
    part(() => rect(28, 141, 108, 9, cylY(140, 151, BLK)), EDGE);
    line(30, 143, 133, 143, GOLD[3]);
    part(() => rect(68, 134, 28, 7, cylY(133, 142, GOLD)), EDGE);
    part(() => ell(82, 10, 6, 6, ball(82, 10, 7, 7, GOLD)), EDGE);
  });
  function tomoe(r, rot) {
    for (let k = 0; k < 3; k++) {
      const a = rot + k * TAU / 3;
      const hx = CX + Math.cos(a) * r * 0.46, hy = CY + Math.sin(a) * r * 0.46;
      const tail = arcPts(CX, CY, r * 0.66, r * 0.66, a, a + 2.15, 20);
      const col = [RED, BLUE, GRN][k];
      part(() => { ell(hx, hy, r * 0.29, r * 0.29, col[2]); tube([[hx, hy]].concat(tail.slice(2)), r * 0.26, 0.8, col.slice(1)); }, BLK[1]);
      ell(hx, hy, r * 0.09, r * 0.09, HIDE[4]);
    }
  }
  function render(f) {
    blit(frameArt);
    const beat = f % 24, hit = beat < 8 ? Math.sin(beat / 8 * PI) : 0;
    const r = 31 + Math.round(hit * 3);
    // 吊り紐
    for (const d of [-1, 1]) line(82 + d * 2, 20, 82 + d * 18, 40, GOLD[1], 3);
    // 太鼓
    part(() => ell(CX, CY, 37, 37, ball(CX, CY, 42, 42, BLK)), EDGE);
    for (let i = 0; i < 28; i++) {
      const a = i * TAU / 28, x = CX + Math.cos(a) * 34, y = CY + Math.sin(a) * 34;
      part(() => ell(x, y, 2, 2, ball(x, y, 3, 3, GOLD)), BLK[0]);
    }
    part(() => ell(CX, CY, r, r, (x, y) => tone(HIDE, 0.82 - Math.hypot(x - CX + 9, y - CY + 11) / r * 0.42 + (nz(x * 3, y * 3) - 0.5) * 0.2, x, y)), BLK[0]);
    path(arcPts(CX, CY, r - 3, r - 3, 0, TAU, 90), RED[3], 2);
    tomoe(r - 4, hit * 0.14 - 0.5);
    part(() => ell(CX, CY, 4, 4, ball(CX, CY, 5, 5, GOLD)), BLK[0]);
    // 金の音波
    if (beat < 18) {
      const rr = 40 + beat * 2.2;
      for (const d of [0, PI]) for (const off of [0, -9]) {
        const q = rr + off;
        if (q < 44) continue;
        const span = 0.55 - beat * 0.018;
        const p = arcPts(CX, CY + 2, Math.min(q, 70), Math.min(q, 70), d - span, d + span, 26);
        if (beat < 9) { path(p, GOLD[0], 4); path(p, GOLD[4], 2); } else if (beat < 14) path(p, GOLD[3], 2); else path(p, GOLD[2]);
      }
    }
    // ばち（交互に打つ）
    for (const [d, off] of [[-1, 0], [1, 24]]) {
      const t = mod(f - off, 48);
      const s = t < 3 ? 1 - t / 3 : t > 40 ? (t - 40) / 8 : 0;
      const tip = [82 + d * (38 - s * 20), 108 - s * 20], end = [82 + d * (62 - s * 4), 138 - s * 3];
      part(() => tube([end, tip], 2.6, 2.6, HIDE), EDGE);
      part(() => ell(tip[0], tip[1], 6.5, 6.5, ball(tip[0], tip[1], 8, 8, RED)), EDGE);
      part(() => ell(end[0], end[1], 3.4, 3.4, ball(end[0], end[1], 4, 4, GOLD)), EDGE);
    }
    if (beat < 6) spark(82 + (f < 24 ? -20 : 20), 90, 6 - beat, GOLD[4], EDGE);
    sheen([GOLD], mod(f * 5, 240) + 10, 8, 0.6);
    twinkle(f, 12, 82, 9, GOLD[5], EDGE);
    twinkle(f, 30, 130, 34, GOLD[5], EDGE);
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
return japanese_tsuridaiko_drum_hi;
}
]);
