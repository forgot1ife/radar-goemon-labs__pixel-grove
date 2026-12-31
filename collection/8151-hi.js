window.pixelBatch("8151-hi",[
function(){
const victorian_fainting_couch_hi = (() => {
  // 片側背もたれが優雅に巻く長椅子　12fps・48コマ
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

  const VEL = R("33061c 4f0a26 6e0e30 8f1537 b32042 d23853 ea5b6c f88c92");
  const WOOD = R("2a120c 47200f 683317 8c4a22 b06a2e d0903f ecbc62");
  const GOLD = R("6e3e0c a0661a cf9426 f2bf3a ffe06c fff5bc");
  const pile = (x, y) => (nz(x * 3, y * 3) - 0.5) * 0.12 + (rnd(x, y) > 0.9 ? 0.07 : 0);
  const grain = (x, y) => (nz(x, y * 6) - 0.5) * 0.3;
  function leg(x, d, r) {
    part(() => {
      tube(bez([x, 108], [x + d * 13, 116], [x - d * 5, 128], [x + d * 4, 137]), 7, 3, r, grain);
      ell(x + d * 6, 140, 7.5, 4.5, ball(x + d * 6, 139, 9, 6, r));
      for (let i = -4; i <= 4; i += 4) line(x + d * 6 + i, 140, x + d * 6 + i + d, 144, r[1], 2);
      ell(x + d * 2, 110, 5, 4, ball(x + d * 2, 110, 6, 5, GOLD));
    });
  }
  const base = bake(() => {
    const DARK = R("180a08 2a1109 3c1b0e 50260f 653317 7a421e");
    leg(48, -1, DARK); leg(118, 1, DARK);
    leg(27, -1, WOOD); leg(139, 1, WOOD);
    // 片側だけの背もたれ
    const back = [[17, 100], [16, 66], [18, 44], [28, 30], [44, 25], [58, 32], [63, 45], [62, 56], [70, 70], [86, 80], [104, 83], [112, 88], [113, 100]];
    part(() => poly(back, (x, y) => tone(VEL, 0.86 - (x - 16) / 150 - (y - 26) / 175 + pile(x, y), x, y)));
    // ボタン締めのひだ
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 5; col++) {
        const x = 26 + col * 17 + (row & 1) * 8, y = 58 + row * 13;
        if (x > 58 && y < 76) continue;
        if (x > 86 && y < 90) continue;
        line(x - 7, y - 5, x - 2, y - 1, VEL[2], 2);
        line(x + 2, y + 1, x + 7, y + 5, VEL[2]);
        line(x + 2, y - 2, x + 7, y - 5, VEL[2], 2);
        line(x - 7, y + 6, x - 3, y + 2, VEL[2]);
        line(x - 6, y - 6, x - 3, y - 3, VEL[5]);
        ell(x, y, 2.4, 2.4, ball(x, y, 3, 3, GOLD));
        dot(x + 2, y + 2, VEL[0]); dot(x + 1, y + 3, VEL[0]);
      }
    }
    // 巻き上がった上端
    part(() => {
      tube([[18, 66], [17, 52], [19, 43]], 3.2, 3.2, GOLD);
      tube(bez([19, 43], [24, 26], [48, 18], [60, 34]).concat(bez([60, 34], [66, 44], [59, 52], [63, 58]), bez([63, 58], [70, 76], [92, 84], [110, 85])), 3.6, 2.8, GOLD);
    });
    part(() => ell(40, 42, 17, 17, ball(40, 42, 21, 21, VEL, pile)));
    part(() => ell(40, 42, 11.5, 11.5, ball(40, 42, 15, 15, VEL, pile)), VEL[1]);
    path(arcPts(40, 42, 7.5, 7.5, -0.6, 4.4), VEL[1], 2);
    part(() => ell(40, 42, 3.6, 3.6, ball(40, 42, 4.5, 4.5, GOLD)), VEL[0]);
    // 座面
    const seat = [[17, 96], [27, 90], [134, 90], [145, 93], [150, 99], [146, 108], [16, 108], [13, 102]];
    part(() => poly(seat, (x, y) => tone(VEL, 0.95 - (y - 90) / 22 - (x > 138 ? 0.2 : 0) + pile(x, y), x, y)));
    line(27, 92, 134, 92, VEL[6]); line(28, 93, 132, 93, VEL[5]);
    line(16, 104, 147, 104, VEL[1], 2); line(16, 103, 147, 103, VEL[5]);
    for (const x of [34, 56, 78, 100, 122]) { ell(x, 98, 2, 2, ball(x, 98, 3, 3, GOLD)); line(x - 6, 95, x - 2, 97, VEL[2]); line(x + 3, 99, x + 7, 101, VEL[2]); }
    // 木の幕板と彫り飾り
    part(() => poly([[17, 109], [148, 109], [146, 116], [130, 119], [112, 116], [96, 118], [82, 123], [68, 118], [52, 116], [34, 119], [18, 116]], cylY(108, 126, WOOD, grain)));
    line(18, 111, 147, 111, GOLD[3]); line(18, 112, 147, 112, GOLD[1]);
    for (const x of [44, 82, 120]) {
      part(() => ell(x, 116, 3.5, 3, ball(x, 116, 4.5, 4, GOLD)), WOOD[0]);
      for (const d of [-1, 1]) path(bez([x + d * 5, 116], [x + d * 10, 112], [x + d * 16, 117], [x + d * 11, 119], 10), GOLD[2]);
    }
  });
  function render(f) {
    blit(base);
    sheen([VEL], mod(f * 5, 240) - 6 + 4, 14, 0.7);
    // ふっくら弾む円筒枕
    const hop = Math.max(0, wave(f, 2)), lift = Math.round(hop * 6), squash = Math.max(0, -wave(f, 2)) * 2;
    const cy = 79 - lift + Math.round(squash / 2), ry = 11.5 - squash / 2;
    part(() => {
      poly([[72, cy - ry + 1], [80, cy - ry], [106, cy - ry - squash / 2], [116, cy - ry + 1], [116, cy + ry - 1], [106, cy + ry + squash / 2], [80, cy + ry], [72, cy + ry - 1]], cylY(cy - ry - 1, cy + ry + 1, VEL, pile));
      ell(72, cy, 5, ry, cylY(cy - ry - 1, cy + ry + 1, VEL, pile));
    });
    for (const x of [80, 108]) {
      path(arcPts(x - 4, cy, 4.5, ry - 0.5, -PI / 2, PI / 2, 16), GOLD[2], 2);
      path(arcPts(x - 4, cy, 4.5, ry - 0.5, -PI / 2, 0, 10), GOLD[4]);
    }
    part(() => ell(116, cy, 7, ry, ball(116, cy, 10, ry + 2, VEL, pile)));
    path(arcPts(116, cy, 4.4, ry - 3.5, 0, TAU, 20), VEL[2]);
    part(() => ell(116, cy, 2.4, 2.8, ball(116, cy, 3.5, 3.5, GOLD)), VEL[0]);
    line(116, cy + 3, 119, cy + 10, GOLD[2]); line(119, cy + 8, 120, cy + 12, GOLD[4], 2);
    twinkle(f, 4, 132, 66, GOLD[4]);
    twinkle(f, 20, 27, 34, VEL[7]);
    twinkle(f, 34, 100, 58, GOLD[4]);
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
return victorian_fainting_couch_hi;
},
function(){
const studio_audio_patchbay_hi = (() => {
  // 銀の差し込み穴が二段並ぶ音響配線盤　12fps・48コマ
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

  const RACK = R("0b0c12 14161f 1e212d 2a2e3d 383d50 4c5268 676e86");
  const STEEL = R("3a4056 596079 7d85a0 a7aec4 ced4e2 eef2fa");
  const RED = R("500814 86101c bf1e24 ea3a2e ff6e4c ffab84");
  const YEL = R("6e3c04 a46606 d89a0c fac81e ffe654 fff8ac");
  const brushed = (x, y) => (nz(x >> 2, y * 5) - 0.5) * 0.14 + (rnd(x >> 3, y) - 0.5) * 0.08;
  const COLS = [31, 45, 59, 73, 91, 105, 119, 133];
  const base = bake(() => {
    // 奥行きのある天面と側面
    part(() => poly([[13, 53], [22, 44], [149, 44], [151, 53]], lin(80, 44, 80, 53, R("2a2e3d 383d50 4c5268 676e86"), brushed)));
    part(() => poly([[151, 53], [155, 48], [155, 103], [151, 110]], RACK[1]));
    part(() => poly([[12, 53], [151, 53], [151, 111], [12, 111]], (x, y) => tone(RACK, 0.64 - (y - 53) / 190 - (x - 12) / 600 + brushed(x, y), x, y)));
    line(13, 54, 150, 54, RACK[6]); line(13, 55, 150, 55, RACK[5]);
    line(13, 110, 150, 110, RACK[0]);
    for (let x = 30; x < 140; x += 5) { line(x, 47, x + 2, 47, RACK[1]); line(x + 1, 50, x + 3, 50, RACK[1]); }
    // 取付耳とねじ
    for (const x of [13, 143]) {
      part(() => rect(x, 56, 8, 52, lin(x, 60, x + 8, 70, STEEL.slice(0, 5), brushed)), RACK[0]);
      for (const y of [63, 101]) {
        part(() => ell(x + 3.5, y, 3, 3, ball(x + 3.5, y, 4, 4, STEEL)), RACK[0]);
        line(x + 2, y + 1, x + 5, y - 1, RACK[1]);
      }
    }
    for (const y of [65, 91]) {
      part(() => rect(24, y - 8, 116, 17, RACK[2]), RACK[0]);
      line(24, y + 9, 140, y + 9, RACK[5]);
    }
    line(82, 57, 82, 107, RACK[0], 2); line(84, 57, 84, 107, RACK[5]);
    // 二段に並ぶ銀の端子穴
    for (const y of [65, 91]) {
      for (const x of COLS) {
        part(() => ell(x, y, 5.8, 5.8, ball(x, y, 6.6, 6.6, STEEL)), RACK[0]);
        ell(x, y, 3.6, 3.6, STEEL[1]);
        ell(x, y, 2.7, 2.7, RACK[0]);
        path(arcPts(x, y, 3.2, 3.2, 0.1, 1.9, 8), STEEL[5]);
        dot(x - 4, y - 3, WHITE);
      }
    }
  });
  function plug(x, y, r) {
    part(() => {
      tube([[x, y - 1], [x, y + 3]], 5.2, 5.2, STEEL);
      tube([[x, y + 3], [x, y + 8]], 4.4, 3.4, r);
    });
    ell(x - 1, y - 2, 1.6, 1.2, WHITE);
  }
  function cable(a, b, sag, r, sway) {
    const p = bez([a[0], a[1] + 7], [a[0] - 4 + sway, a[1] + sag], [b[0] + 4 + sway, b[1] + sag], [b[0], b[1] + 7], 36);
    part(() => tube(p, 3, 3, r));
    return p;
  }
  function render(f) {
    blit(base);
    // 信号灯が順に点く
    const step = Math.floor(f / 6) % 8;
    COLS.forEach((x, i) => {
      const on = i === step, after = i === mod(step - 1, 8);
      for (const y of [77, 103]) {
        const lx = x + 6;
        if (on) { ell(lx, y, 3.6, 3.6, C("#145c34")); part(() => ell(lx, y, 2.2, 2.2, C("#4cff86")), RACK[0]); dot(lx - 1, y - 1, WHITE); }
        else part(() => ell(lx, y, 1.8, 1.8, C(after ? "#22a85a" : "#1d4a36")), RACK[0]);
      }
    });
    const s = wave(f, 1) * 3, s2 = wave(f, 1, 2.1) * 3, s3 = wave(f, 2, 1) * 2;
    const p1 = cable([31, 65], [91, 91], 46, RED, s);
    const p2 = cable([59, 91], [133, 65], 66, YEL, s2);
    const p3 = cable([73, 65], [119, 65], -34, RED, s3);
    for (const [x, y, r] of [[31, 65, RED], [91, 91, RED], [59, 91, YEL], [133, 65, YEL], [73, 65, RED], [119, 65, RED]]) plug(x, y, r);
    // ケーブルを走る信号
    for (const [p, r, off] of [[p1, RED, 0], [p2, YEL, 16], [p3, RED, 32]]) {
      const i = Math.floor(mod(f + off, T) / T * (p.length - 4)) + 2;
      ell(p[i][0], p[i][1] - 1, 2, 1.6, r[5]); dot(p[i][0], p[i][1] - 1, WHITE);
    }
    twinkle(f, 10, 141, 40, C("#8affb0"), RACK[0]);
    twinkle(f, 34, 22, 118, STEEL[4], RACK[0]);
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
return studio_audio_patchbay_hi;
},
function(){
const port_fog_bell_tower_post_hi = (() => {
  // 霧の港で鐘を鳴らす赤い霧鐘支柱　12fps・48コマ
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

  const IRON = R("3c0a12 66101a 93191e c02a24 e2452e f6704a ffa078");
  const BRZ = R("2c1608 4e2a0c 7a4612 a4681c cc9030 e8ba52 fbe292");
  const STONE = R("2b2f42 43485c 5e6478 7d8496 9ea5b2 bfc5cc dde0e2");
  const FOG = R("93a6c4 aebfd8 c8d7ea dfeaf6 f4f9ff");
  const rust = (x, y) => (nz(x * 2, y * 2) - 0.5) * 0.18 - (rnd(x, y) > 0.95 ? 0.15 : 0);
  const stony = (x, y) => (nz(x * 2, y * 3) - 0.5) * 0.25 + (rnd(x, y) - 0.5) * 0.14;
  function puff(cx, cy, s) {
    part(() => {
      ell(cx, cy, 12 * s, 6 * s, ball(cx, cy - 1, 15 * s, 9 * s, FOG));
      ell(cx - 10 * s, cy + 2 * s, 8 * s, 4 * s, ball(cx - 10 * s, cy + 1, 10 * s, 6 * s, FOG));
      ell(cx + 10 * s, cy + 2 * s, 9 * s, 4 * s, ball(cx + 10 * s, cy + 1, 11 * s, 6 * s, FOG));
    }, C("#7486a8"));
  }
  const base = bake(() => {
    part(() => poly([[40, 138], [50, 132], [114, 132], [124, 138], [124, 148], [40, 148]], lin(80, 132, 84, 149, STONE, stony)));
    line(41, 139, 123, 139, STONE[6]);
    for (let x = 52; x < 120; x += 17) line(x, 140, x, 147, STONE[1]);
    // 奥の支柱
    part(() => { tube([[68, 134], [74, 44]], 2.5, 2.5, IRON, (x, y) => -0.3); tube([[96, 134], [90, 44]], 2.5, 2.5, IRON, () => -0.3); });
    // 手前の支柱と筋交い
    for (const y of [[132, 108], [108, 92]]) {
      const w = v => 56 + (132 - v) / 90 * 12;
      part(() => { tube([[w(y[0]), y[0]], [164 - w(y[1]), y[1]]], 2, 2, IRON, rust); tube([[164 - w(y[0]), y[0]], [w(y[1]), y[1]]], 2, 2, IRON, rust); });
    }
    part(() => { tube([[54, 135], [68, 40]], 4.6, 3.8, IRON, rust); tube([[110, 135], [96, 40]], 4.6, 3.8, IRON, rust); });
    for (const y of [108, 92]) {
      const x = 56 + (132 - y) / 90 * 12;
      part(() => tube([[x, y], [164 - x, y]], 3, 3, IRON, rust));
      for (const bx of [x, 82, 164 - x]) { ell(bx, y, 2, 2, BRZ[5]); dot(bx + 1, y + 1, BRZ[2]); }
    }
    // 鐘を吊る梁と天板
    part(() => rect(60, 44, 44, 7, cylY(43, 52, IRON, rust)));
    part(() => poly([[54, 38], [60, 32], [104, 32], [110, 38], [110, 43], [54, 43]], cylY(31, 45, IRON, rust)));
    line(56, 38, 108, 38, IRON[6]);
    for (let x = 60; x <= 104; x += 11) { ell(x, 41, 1.5, 1.5, BRZ[4]); }
    // 灯器の台
    part(() => rect(72, 27, 20, 5, cylX(72, 92, STONE)));
  });
  function render(f) {
    const blink = (f % 24) < 12;
    puff(34 + Math.round(wave(f, 1) * 6), 118, 0.9);
    puff(130 - Math.round(wave(f, 1, 1) * 6), 106, 0.8);
    // 音波紋（霧へ広がる）
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 8) % 24) / 24, rx = 30 + t * 36;
      for (const d of [0, PI]) {
        const p = arcPts(82, 74, rx, rx * 0.8, d - 0.62 + t * 0.12, d + 0.62 - t * 0.12, 20);
        path(p, FOG[t < 0.45 ? 4 : t < 0.75 ? 2 : 1], t < 0.45 ? 3 : t < 0.75 ? 2 : 1);
        if (t < 0.45) path(p.map(q => [q[0] + (d ? 2 : -2), q[1] + 1]), C("#7486a8"));
      }
    }
    const main0 = base.pix;
    for (let y = 0; y < base.h; y++) for (let x = 0; x < base.w; x++) if (main0[y * base.w + x]) main[(base.y + y) * N + base.x + x] = main0[y * base.w + x];
    // 標識灯
    if (blink) { ell(82, 20, 12, 11, (x, y) => ((x + y) & 1) ? C("#ffb09a") : 0); }
    part(() => ell(82, 21, 7, 7.5, ball(82, 21, 8, 9, blink ? R("d81c24 ff4038 ff7a5a ffb48c fff0dc") : R("4a0a14 70101c 941c24 b83030 d86050"))));
    rect(74, 26, 17, 3, STONE[2]); line(75, 26, 89, 26, STONE[5]);
    part(() => poly([[76, 15], [82, 11], [88, 15]], STONE[3]));
    // 揺れる青銅の霧鐘
    const a = wave(f, 2) * 0.28, px = 82, py = 50;
    const rot = (x, y) => [px + x * Math.cos(a) - y * Math.sin(a), py + x * Math.sin(a) + y * Math.cos(a)];
    part(() => tube([rot(0, 0), rot(0, 9)], 3, 3, BRZ));
    const prof = [[-7, 8], [0, 6], [7, 8], [13, 13], [15, 22], [17, 33], [23, 41], [23, 45], [-23, 45], [-23, 41], [-17, 33], [-15, 22], [-13, 13]].map(q => rot(q[0], q[1]));
    const c = rot(0, 26);
    part(() => ell(rot(Math.sin(f / T * TAU * 2 - 1.2) * 9, 49)[0], rot(0, 49)[1], 4.5, 4.5, ball(rot(Math.sin(f / T * TAU * 2 - 1.2) * 9, 49)[0], rot(0, 49)[1], 5, 5, BRZ)));
    part(() => poly(prof, cylX(c[0] - 24, c[0] + 24, BRZ, (x, y) => (nz(x * 2, y * 2) - 0.5) * 0.12)));
    for (const [y, w] of [[38, 20], [17, 14]]) { line(...rot(-w, y), ...rot(w, y), BRZ[2]); line(...rot(-w, y - 1), ...rot(w - 6, y - 1), BRZ[5]); }
    line(...rot(-22, 43), ...rot(22, 43), BRZ[1], 2);
    line(...rot(-9, 14), ...rot(-12, 34), BRZ[6], 2);
    puff(52 + Math.round(wave(f, 1, 2) * 4), 143, 0.85);
    puff(116 - Math.round(wave(f, 1, 3) * 4), 145, 0.75);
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
return port_fog_bell_tower_post_hi;
},
function(){
const dinoflagellate_biolum_hi = (() => {
  // 衝撃で蒼く光る渦鞭毛藻の微生物　12fps・48コマ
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

  const SEA = R("10204a 173068 20488a 2c64a8 3f86c4 5fa8d8 86c6e8");
  const GLOW = R("1a4a86 2470ae 34a0cc 58cce0 8ceaee c4fcf6 f4ffff");
  const AMB = R("4a2a58 6e3c66 9a5a6a c4826a e4ae78 f8d898");
  const CX = 82, CY = 79;
  const speck = (x, y) => (nz(x * 2, y * 2) - 0.5) * 0.2 + (rnd(x, y) > 0.92 ? 0.12 : 0);
  const HULL = [[82, 15], [87, 30], [95, 43], [108, 52], [117, 66], [119, 80], [116, 92], [112, 104], [120, 130], [100, 115], [90, 118], [82, 112], [72, 118], [64, 115], [46, 128], [52, 103], [47, 91], [45, 79], [48, 65], [57, 52], [69, 43], [77, 30]];
  function flagellum(f, x, y, ang, len, amp, ph, r) {
    const p = [], ca = Math.cos(ang), sa = Math.sin(ang);
    for (let i = 0; i <= 30; i++) {
      const t = i / 30, s = Math.sin(t * 9 - f / T * TAU * 3 + ph) * amp * Math.sqrt(t);
      p.push([x + ca * len * t - sa * s, y + sa * len * t + ca * s]);
    }
    part(() => tube(p, 2.4, 1, r));
  }
  function render(f) {
    const pulse = Math.pow(Math.max(0, Math.sin((f - 6) / T * TAU)), 1.4);
    // 波の筋
    for (let k = 0; k < 3; k++) {
      const y = 34 + k * 48, shift = f / T * 48;
      for (let x = 12; x < 153; x++) {
        const s = Math.sin((x + shift) / 48 * TAU), yy = y + Math.round(s * 4);
        if (mod(x + shift + k * 17, 48) < 30) { dot(x, yy, SEA[5]); if (s < -0.2) dot(x, yy + 1, SEA[3]); }
      }
    }
    if (pulse > 0.15) {
      const rr = 46 + pulse * 14;
      for (let y = CY - 62; y <= CY + 62; y++) for (let x = CX - 62; x <= CX + 62; x++) {
        const d = Math.hypot(x - CX, y - CY);
        if (d < rr && d > 32 && (x + y * 2) % (d < rr - 8 ? 3 : 6) === 0) dot(x, y, GLOW[d < rr - 8 ? 3 : 2]);
      }
    }
    flagellum(f, 84, 86, 1.75, 62, 8, 0, GLOW.slice(1));
    const light = (x, y) => {
      const u = (x - CX) / 40, v = (y - CY) / 46, d = u * u + v * v;
      const l = lit(u * 0.9, v * 0.9), core = Math.max(0, 1 - d * 1.15) * pulse;
      const i = l * 0.62 + core * 0.75 + speck(x, y) + (d > 0.7 ? (d - 0.7) * 0.35 : 0);
      return tone(pulse > 0.25 ? GLOW : SEA, i, x, y);
    };
    part(() => poly(HULL, light), C("#0a1236"));
    // 鎧板の継ぎ目（回転して流れる）
    const seam = pulse > 0.4 ? GLOW[2] : SEA[1], ridge = pulse > 0.4 ? GLOW[6] : SEA[6];
    for (let k = 0; k < 6; k++) {
      const ph = k / 6 * TAU + f / T * TAU;
      if (Math.cos(ph) < 0.05) continue;
      const sx = Math.sin(ph);
      for (const [y0, y1, w0, w1] of [[46, 72, 13, 35], [90, 112, 35, 24]]) {
        const p = bez([CX + sx * w0, y0], [CX + sx * (w0 + w1) * 0.58, y0 + 6], [CX + sx * w1, (y0 + y1) / 2], [CX + sx * w1 * 0.94, y1], 18);
        path(p, seam, 2);
        path(p.map(q => [q[0] - 2, q[1]]), ridge);
        for (let i = 3; i < 18; i += 5) dot(p[i][0] + 3, p[i][1], ridge);
      }
    }
    // 腹の横溝
    const groove = bez([46, 76], [56, 92], [108, 92], [118, 76], 40);
    part(() => tube(groove, 4.5, 4.5, pulse > 0.3 ? GLOW.slice(0, 5) : SEA.slice(0, 5)), C("#0a1236"));
    path(groove.map(q => [q[0], q[1] - 6]), ridge, 2);
    path(groove.map(q => [q[0], q[1] + 6]), ridge);
    for (let i = 0; i < 40; i++) if (mod(i * 3 - f, 9) < 4) dot(groove[i][0], groove[i][1], GLOW[5]);
    // 体内の核と粒
    const nx = 82 + Math.round(wave(f, 1) * 3);
    part(() => ell(nx, 67, 11, 9, ball(nx, 67, 13, 11, pulse > 0.4 ? GLOW.slice(3) : AMB, speck)), pulse > 0.4 ? GLOW[2] : AMB[0]);
    for (const [x, y, r] of [[64, 66, 4], [100, 72, 3.5], [68, 103, 4.5], [96, 101, 3.5], [83, 48, 3], [103, 94, 2.5], [60, 90, 2.5]]) {
      const b = Math.round(wave(f, 2, x) * 1.5);
      part(() => ell(x, y + b, r, r, ball(x, y + b, r + 1, r + 1, pulse > 0.5 ? GLOW.slice(3) : AMB)), pulse > 0.5 ? GLOW[2] : SEA[0]);
    }
    path([[78, 30], [82, 17], [83, 30]], ridge);
    line(58, 54, 72, 45, ridge, 2); line(53, 62, 56, 57, WHITE, 2);
    flagellum(f, 50, 84, 2.85, 34, 6, 2, GLOW.slice(2));
    flagellum(f, 114, 84, -0.15, 36, 6, 4, GLOW.slice(2));
    twinkle(f, 14, 128, 42, GLOW[4], SEA[0]);
    twinkle(f, 24, 36, 56, GLOW[4], SEA[0]);
    twinkle(f, 32, 132, 112, GLOW[5], SEA[0]);
    for (let k = 0; k < 9; k++) {
      const x = 18 + rnd(k, 3) * 128, y = 140 - mod(f + k * 11, T) / T * 24 - rnd(k, 7) * 100;
      if (Math.abs(x - 82) > 44) { ell(x, y + 6, 1.5, 1.5, GLOW[3]); dot(x, y + 5, GLOW[6]); }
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
return dinoflagellate_biolum_hi;
},
function(){
const tidal_bore_river_step_hi = (() => {
  // 川を逆流する白い段波の水路地形　12fps・48コマ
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

  const GRASS = R("123a24 1c5a2c 2c7a30 4a9a34 72ba3e a4d850 d4ee78");
  const SOIL = R("2a1710 46271a 643a24 875332 a87044 c89260");
  const WAT = R("0c3060 11498a 1866ac 2488c6 3caad8 66c8e6 9ce2f0");
  const FOAM = R("7fb8dc aad8ee d2eefa effaff ffffff");
  const rough = (x, y) => (nz(x * 2, y * 2) - 0.5) * 0.3 + (rnd(x, y) - 0.5) * 0.16;
  function tree(x, y, s, sw) {
    part(() => tube([[x, y], [x + sw * 0.4, y - 7 * s]], 2, 1.5, SOIL));
    part(() => {
      ell(x + sw, y - 14 * s, 8 * s, 9 * s, ball(x + sw, y - 14 * s, 9 * s, 10 * s, GRASS, rough));
      ell(x - 5 * s + sw, y - 9 * s, 5 * s, 5 * s, ball(x - 5 * s + sw, y - 9 * s, 6 * s, 6 * s, GRASS, rough));
      ell(x + 5 * s + sw, y - 9 * s, 5 * s, 5 * s, ball(x + 5 * s + sw, y - 9 * s, 6 * s, 6 * s, GRASS, rough));
    }, GRASS[0]);
  }
  const base = bake(() => {
    // 奥の土手
    part(() => poly([[22, 50], [145, 50], [150, 72], [14, 72]], lin(80, 50, 82, 76, GRASS.slice(2, 6), rough)));
    part(() => poly([[15, 70], [149, 70], [149, 78], [15, 78]], lin(80, 68, 82, 80, SOIL, rough)));
    // 手前の断面
    part(() => poly([[12, 122], [152, 122], [150, 142], [144, 148], [20, 148], [14, 142]], lin(80, 120, 84, 150, SOIL, rough)));
    for (const [x, y, r] of [[24, 135, 4], [47, 141, 3], [73, 133, 3.5], [96, 140, 4.5], [121, 134, 3], [140, 140, 3.5], [60, 143, 2], [110, 145, 2]]) part(() => ell(x, y, r, r * 0.7, ball(x, y, r + 1, r, R("4a4650 6c6872 928e96 bab4b6 dcd6d0"))), SOIL[0]);
    for (const y of [130, 138]) for (let x = 12; x < 152; x++) if (nz(x * 2, y) > 0.45) dot(x, y + Math.round(nz(x, y) * 4), SOIL[1]);
  });
  const front = bake(() => {
    part(() => poly([[12, 110], [152, 110], [153, 123], [11, 123]], lin(80, 110, 81, 126, GRASS.slice(1, 6), rough)));
    for (let x = 12; x < 154; x += 3) {
      const h = 2 + Math.floor(rnd(x, 5) * 4);
      line(x, 111, x + (rnd(x, 9) > 0.5 ? 1 : -1), 111 - h, GRASS[3 + (x % 3 === 0 ? 1 : 0)]);
      line(x + 1, 123, x + 1, 123 + Math.floor(rnd(x, 2) * 5), GRASS[2], 2);
    }
    for (const [x, y] of [[26, 116], [64, 119], [117, 115], [141, 119]]) { ell(x, y, 2, 1.6, FOAM[4]); dot(x, y, C("#ffcf3a")); }
  });
  const edgeX = (y, f) => 79 + Math.round(wave(f, 1) * 7 + Math.sin(y * 0.23 + f / T * TAU * 2) * 3 + (y - 92) * 0.28);
  function render(f) {
    blit(base);
    const flow = f / T * 48;
    // 川面：左は低く静か、右は段波で高く盛り上がる
    for (let x = 14; x <= 150; x++) {
      for (let y = 66; y <= 112; y++) {
        const ex = edgeX(y, f), high = x >= ex;
        const top = high ? 68 + Math.round(Math.sin((x + flow) / 16 * TAU) * 1.2) : 78;
        if (y < top) continue;
        const rip = Math.sin((x + (high ? flow : -flow * 0.5) + nz(x, y * 3) * 14) / 12 * TAU + y * 0.9);
        let l = (high ? 0.62 : 0.42) - (y - 90) / 150 + (rip > 0.78 ? 0.28 : rip < -0.8 ? -0.14 : 0);
        if (high && x - ex < 26) l += (26 - (x - ex)) / 70;
        dot(x, y, tone(WAT, l, x, y));
      }
    }
    // 白い段波の壁
    part(() => {
      for (let y = 67; y <= 111; y++) {
        const ex = edgeX(y, f), w = 12 + Math.round(nz(y * 3, f < 24 ? f * 2 : (48 - f) * 2) * 6);
        for (let x = ex - 8; x < ex + w; x++) {
          const u = (x - ex + 8) / (w + 8), bubble = nz(x * 3 + Math.round(f * 128 / T), y * 3);
          dot(x, y, tone(FOAM, 0.95 - u * 0.55 + (bubble - 0.5) * 0.9, x, y));
        }
      }
    }, WAT[1]);
    for (let k = 0; k < 8; k++) {
      const y = 70 + k * 5.6, x = edgeX(y, f) - 6 + Math.sin(f / T * TAU * 4 + k * 2) * 2;
      part(() => ell(x, y, 4.5, 3.6, ball(x, y, 5.5, 4.5, FOAM)), WAT[3]);
    }
    // 後ろに残る泡
    for (let k = 0; k < 26; k++) {
      const y = 72 + rnd(k, 1) * 36, d = mod(rnd(k, 2) * 60 + f * 60 / T * 2, 60);
      const x = edgeX(y, f) + 14 + d;
      if (x < 148) { line(x, y, x + (d < 25 ? 3 : 1), y, FOAM[d < 30 ? 2 : 0], d < 18 ? 2 : 1); }
    }
    // 水しぶき
    for (let k = 0; k < 22; k++) {
      const t = mod(f + k * 7, 16) / 16, y0 = 70 + rnd(k, 4) * 36;
      const x = edgeX(y0, f) - 4 - t * (8 + rnd(k, 5) * 18), y = y0 - Math.sin(t * PI) * (10 + rnd(k, 6) * 16);
      if (t < 0.55) { ell(x, y, 1.6, 1.6, FOAM[4]); dot(x + 1, y + 1, WAT[4]); } else dot(x, y, FOAM[3]);
    }
    blit(front);
    const sw = Math.round(wave(f, 1, 1) * 1.4);
    tree(29, 66, 1.15, sw); tree(48, 63, 0.9, sw); tree(105, 64, 1, -sw); tree(128, 66, 1.3, sw); tree(142, 68, 0.75, -sw);
    for (const x of [66, 80, 90]) part(() => ell(x, 66, 7, 4.5, ball(x, 65, 8, 6, GRASS, rough)), GRASS[0]);
    twinkle(f, 8, 32, 92, FOAM[2], WAT[1]);
    twinkle(f, 30, 134, 100, FOAM[2], WAT[1]);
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
return tidal_bore_river_step_hi;
},
function(){
const bg_vietnam_limestone_bay_hi = (() => {
  // 霧の碧海に奇岩島と帆船が浮かぶ海景　12fps・48コマ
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

  const SKY = R("8fb4c8 a6c8d4 bedad8 d6e8da ecf0d8 fcf4d4 fff0c4");
  const SEA = R("0c3c48 10545a 17706a 25897a 40a68c 66c2a0 98dcba cdf0d4");
  const ROCK = R("23303e 37485a 506674 6e868a 92a69e bcc6ae e0dfc0");
  const TREE = R("0e2c28 174430 225e34 347a38 529640 80b44c b4d066");
  const FAR = R("7f9cb4 8faebc a2c0c4 b8d0cc");
  const SAIL = R("3c160c 602410 8a3814 b4521c d87428 f09c40 ffc870");
  const X0 = 9, X1 = 154, Y0 = 20, Y1 = 143, HZ = 82;
  const inFrame = (x, y) => {
    if (x < X0 || x > X1 || y < Y0 || y > Y1) return false;
    const dx = Math.max(X0 + 8 - x, x - (X1 - 8), 0), dy = Math.max(Y0 + 8 - y, y - (Y1 - 8), 0);
    return dx * dx + dy * dy <= 70;
  };
  const crag = (x, y) => (nz(x * 4, y) - 0.5) * 0.45 + (nz(x * 2, y * 2) - 0.5) * 0.2;
  const leaves = (x, y) => (nz(x * 3, y * 3) - 0.5) * 0.45 + (rnd(x, y) - 0.5) * 0.2;
  // 切り立った石灰岩の島と頂の緑
  function island(cx, base, w, h, seed) {
    const pts = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16, u = t * 2 - 1;
      const top = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.6)), 0.55);
      pts.push([cx + u * w / 2 + (rnd(seed, i) - 0.5) * 4, base - h * top * (0.86 + rnd(seed, i + 40) * 0.2)]);
    }
    pts[0] = [cx - w / 2 - 2, base]; pts[16] = [cx + w / 2 + 2, base];
    part(() => poly(pts, (x, y) => tone(ROCK, 0.66 - (x - cx) / w * 0.75 - (y - base + h) / h * 0.22 + crag(x, y), x, y)), ROCK[0]);
    for (let k = 0; k < 5; k++) {
      const x = cx - w * 0.32 + rnd(seed, k + 7) * w * 0.64, y = base - h * (0.25 + rnd(seed, k + 9) * 0.45);
      line(x, y, x + 1, y + 7 + rnd(seed, k) * 9, ROCK[1]); line(x + 1, y, x + 2, y + 6, ROCK[5]);
    }
    part(() => {
      for (let i = 3; i <= 13; i++) {
        const [x, y] = pts[i], r = 3.5 + rnd(seed, i + 3) * 3.5;
        ell(x, y + 2, r, r * 0.82, ball(x, y + 2, r + 1, r, TREE, leaves));
      }
      for (let k = 0; k < 7; k++) {
        const x = cx - w * 0.36 + rnd(seed, k + 60) * w * 0.72, y = base - h * (0.12 + rnd(seed, k + 70) * 0.55);
        ell(x, y, 3.6, 2.4, ball(x, y, 4.5, 3.5, TREE, leaves));
      }
    }, TREE[0]);
    line(cx - w / 2 - 1, base - 1, cx + w / 2 + 1, base - 1, ROCK[0], 2);
  }
  const base = bake(() => {
    for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) {
      if (!inFrame(x, y)) continue;
      if (y < HZ) {
        const sun = Math.max(0, 1 - Math.hypot(x - 104, (y - 48) * 1.2) / 62);
        dot(x, y, tone(SKY, (y - Y0) / (HZ - Y0) * 0.62 + sun * 0.5, x, y));
      } else dot(x, y, tone(SEA, 0.82 - (y - HZ) / (Y1 - HZ) * 0.72 + (nz(x, y * 4) - 0.5) * 0.2, x, y));
    }
    ell(108, 40, 9, 9, ball(108, 40, 14, 14, R("ffe6a0 fff0bc fff8d8 fffdf0")));
    // 遠くの島影
    for (const [cx, w, h] of [[24, 30, 30], [50, 24, 20], [86, 34, 24], [103, 20, 36], [148, 30, 26]]) {
      for (let x = Math.round(cx - w / 2); x <= cx + w / 2; x++) {
        const u = (x - cx) / (w / 2), t = HZ - h * Math.pow(Math.max(0, 1 - u * u), 0.45) - nz(x * 4, cx) * 5;
        for (let y = Math.round(t); y < HZ; y++) if (inFrame(x, y)) dot(x, y, tone(FAR, (y - t) / 34 + (u < 0 ? 0.15 : -0.05), x, y));
      }
    }
    island(38, 97, 40, 66, 3);
    island(133, 102, 36, 58, 11);
    island(73, 89, 22, 34, 19);
    // 水面への映り込み
    for (const [cx, w, base, len] of [[38, 40, 98, 28], [133, 36, 103, 26], [73, 22, 90, 14]]) {
      for (let y = base; y < base + len; y++) {
        const hw = w / 2 * (1 - (y - base) / len * 0.6);
        for (let x = Math.round(cx - hw); x <= cx + hw; x++) if (inFrame(x, y) && nz(x, y * 5) > 0.34 + (y - base) / len * 0.3) dot(x, y, tone(SEA, 0.12 + (y - base) / len * 0.3, x, y));
      }
    }
  });
  const mistAt = (cx, cy, rx, ry, f) => {
    for (let y = Math.round(cy - ry); y <= cy + ry; y++) for (let x = Math.round(cx - rx); x <= cx + rx; x++) {
      const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v + (nz(x - Math.round(cx), y * 4) - 0.5) * 0.7;
      if (d > 1 || !inFrame(x, y)) continue;
      if (d < 0.3) dot(x, y, C("#f4f8f0"));
      else if (d < 0.62) dot(x, y, (x + y) & 1 ? C("#e2eee8") : (y & 1 ? C("#f4f8f0") : 0));
      else if ((x + y * 2) % 4 === 0) dot(x, y, C("#dcebe6"));
    }
  };
  function boat(x, y, s, f, ph) {
    const tilt = Math.round(wave(f, 2, ph));
    part(() => {
      for (const [mx, h, w] of [[-10, 24, 11], [5, 34, 14], [18, 20, 9]]) {
        const bx = x + mx * s, top = y - h * s - 6 * s;
        const sail = [[bx - w * s * 0.3, top + tilt], [bx + w * s * 0.5, top + 4 * s + tilt], [bx + w * s * 0.72, y - 12 * s], [bx + w * s * 0.55, y - 6 * s], [bx - w * s * 0.45, y - 6 * s]];
        poly(sail, (px, py) => tone(SAIL, 0.74 - (px - bx) / (w * s) * 0.5 - (py - top) / (h * s) * 0.2 + (mod(py - tilt - Math.round((px - bx) / 4), 5) === 0 ? -0.25 : 0), px, py));
      }
    }, SAIL[0]);
    for (const [mx, h] of [[-10, 24], [5, 34], [18, 20]]) line(x + mx * s - 3 * s, y - h * s - 9 * s + tilt, x + mx * s - 3 * s, y - 3 * s, SAIL[0]);
    part(() => poly([[x - 24 * s, y - 8 * s], [x - 17 * s, y - 4 * s], [x + 18 * s, y - 5 * s], [x + 28 * s, y - 11 * s], [x + 22 * s, y + 3 * s], [x + 13 * s, y + 6 * s], [x - 15 * s, y + 6 * s]], cylY(y - 9 * s, y + 8 * s, SAIL.slice(0, 6))), C("#1c0a08"));
    line(x - 19 * s, y - 2 * s, x + 23 * s, y - 3 * s, SAIL[5]);
    for (let i = -12; i <= 16; i += 7) dot(x + i * s, y + 2 * s, C("#ffd87a"));
  }
  function render(f) {
    blit(base);
    // 雲
    for (const [sx, y, r] of [[30, 32, 1], [110, 28, 0.7]]) {
      const x = sx + Math.round(wave(f, 1, sx) * 5);
      for (const [dx, dy, rx] of [[0, 0, 11], [9, 2, 9], [-10, 3, 9]]) ell(x + dx * r, y + dy, rx * r, 3.5 * r, (px, py) => inFrame(px, py) ? tone(R("dcebe6 ecf4ec fafcf4"), 0.9 - (py - y) / 7, px, py) : 0);
    }
    // さざ波
    for (let k = 0; k < 46; k++) {
      const y = HZ + 4 + Math.floor(rnd(k, 1) * 56), ph = f / T + rnd(k, 2);
      const x = X0 + rnd(k, 3) * 140 + Math.sin(ph * TAU) * 4;
      const len = Math.round((Math.sin(ph * TAU) + 1) * (2 + (y - HZ) / 14));
      for (let i = 0; i < len; i++) if (inFrame(Math.round(x) + i, y)) dot(x + i, y, SEA[y < 108 ? 7 : 5]);
    }
    mistAt(56 + wave(f, 1) * 12, 84, 34, 6, f);
    boat(90 + Math.round(wave(f, 1, 1) * 3), 117 + Math.round(wave(f, 2)), 1, f, 0);
    boat(40 + Math.round(wave(f, 1, 3) * 2), 107 + Math.round(wave(f, 2, 2)), 0.5, f, 2);
    for (let i = -30; i <= 30; i += 1) {
      const x = 90 + i, y = 126 + Math.round(wave(f, 2, i * 0.3));
      if (mod(i + f, 12) < 8) { dot(x, y, SEA[7]); dot(x + 3, y + 3, SEA[1]); }
    }
    mistAt(120 - wave(f, 1, 2) * 12, 95, 30, 5, f);
    mistAt(34 - wave(f, 1) * 7, 134, 26, 4, f);
    for (const [sx, y, ph] of [[58, 38, 0], [72, 46, 2], [50, 49, 4]]) {
      const x = sx + Math.round(wave(f, 1) * 6), k = Math.round(wave(f, 4, ph) * 2);
      path([[x - 4, y - k], [x - 1, y], [x, y + 1], [x + 1, y], [x + 4, y - k]], ROCK[1]);
    }
    for (let i = X0; i <= X1; i++) for (const y of [Y0, Y1]) if (inFrame(i, y)) dot(i, y, INK);
    for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) if (inFrame(x, y) && (!inFrame(x - 1, y) || !inFrame(x + 1, y) || !inFrame(x, y - 1) || !inFrame(x, y + 1))) dot(x, y, INK);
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
return bg_vietnam_limestone_bay_hi;
},
function(){
const surgical_bone_rongeur_hi = (() => {
  // 先端が丸く噛み合う外科鉗子　12fps・48コマ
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

  const STL = R("272c3c 40485c 5e687e 808ca2 a4b0c2 c6d0dc e2e8ee f8fbff");
  const matte = (x, y) => (rnd(x, y) - 0.5) * 0.09 + (nz(x, y * 5) - 0.5) * 0.08;
  const EDGE = C("#151a2a");
  function side(d, open, f) {
    const mx = x => 82 + d * x;
    const spread = open * 7;
    // 握り柄：軸の先から下へ大きく開く
    const h = bez([mx(1), 72], [mx(12 + spread * 0.4), 90], [mx(30 + spread), 104], [mx(27 + spread), 132], 30)
      .concat(bez([mx(27 + spread), 132], [mx(25 + spread), 143], [mx(20 + spread), 148], [mx(15 + spread), 149], 10));
    part(() => tube(h, 5, 4.4, STL, matte), EDGE);
    path(h.slice(2, 26).map(q => [q[0] - 1, q[1]]), STL[6]);
    // 滑り止めの刻み
    for (let i = 17; i < 30; i += 2) line(h[i][0] - 3, h[i][1] + 1, h[i][0] + 3, h[i][1] - 1, STL[1]);
  }
  function jaw(d, open) {
    const mx = x => 82 + d * x;
    const o = open * 9;
    const j = bez([mx(-2), 70], [mx(-3), 52], [mx(16 + o), 42], [mx(10 + o), 22], 26);
    part(() => tube(j, 6.5, 4.2, STL, matte), EDGE);
    const tip = [mx(8 + o), 22];
    part(() => ell(tip[0], tip[1], 8, 10, ball(tip[0], tip[1], 9.5, 12, STL, matte), d * 0.35), EDGE);
    ell(tip[0] - d * 2, tip[1] + 1, 4.2, 6.6, (x, y) => tone(STL, 0.18 + (x - tip[0] + 5) / 16 + (y - tip[1]) / 26, x, y), d * 0.35);
    path(arcPts(tip[0] - d * 2, tip[1] + 1, 4.2, 6.6, d > 0 ? 1.7 : -0.6, d > 0 ? 3.9 : 1.5, 12), WHITE);
    path(j.slice(3, 20).map(q => [q[0] - 2, q[1]]), STL[7]);
  }
  function pivot(x, y, r) {
    part(() => ell(x, y, r, r, ball(x, y, r + 1, r + 1, STL)), EDGE);
    part(() => ell(x, y, r * 0.52, r * 0.52, ball(x, y, r * 0.7, r * 0.7, STL.slice(1, 7))), EDGE);
    line(x - r * 0.35, y + r * 0.25, x + r * 0.35, y - r * 0.25, STL[1], 2);
  }
  function render(f) {
    // 素早く握って、ゆっくり開く
    const t = f % 24;
    const open = t < 10 ? 1 : t < 14 ? 1 - (t - 9) / 5 : t < 17 ? 0 : (t - 16) / 8;
    side(-1, open, f); side(1, open, f);
    // 板ばね
    for (const d of [-1, 1]) {
      const s = bez([82 + d * (20 + open * 6), 101], [82 + d * 17, 108], [82 + d * 7, 108], [82 - d * 2, 126 - open * 3], 18);
      part(() => tube(s, 2.2, 1.6, STL.slice(1)), EDGE);
    }
    for (const d of [-1, 1]) { const x = 82 + d * (20 + open * 6); part(() => ell(x, 101, 2.6, 2.6, ball(x, 101, 3, 3, STL)), EDGE); }
    // 上の軸と下の軸をつなぐ二重関節
    jaw(-1, open); jaw(1, open);
    part(() => tube([[76, 68], [82, 78], [88, 68]], 4.4, 4.4, STL, matte), EDGE);
    part(() => tube([[82, 68], [82, 88]], 5.6, 5, STL, matte), EDGE);
    pivot(82, 67, 8.5);
    pivot(82, 86, 6.5);
    if (t >= 14 && t < 22) {
      const k = t - 14;
      spark(82, 17, k < 4 ? 3 + k : 10 - k, C("#9fd8ff"), EDGE);
      if (k < 5) for (const d of [-1, 1]) { line(82 + d * (15 + k * 2), 16 - k, 82 + d * (19 + k * 2), 14 - k, C("#5aa8e8"), 2); line(82 + d * (16 + k * 2), 27, 82 + d * (21 + k * 2), 28, C("#5aa8e8"), 2); }
    }
    sheen([STL], mod(f * 5, 240) + 20, 9, 0.8);
    twinkle(f, 2, 50, 130, STL[6], EDGE);
    twinkle(f, 26, 118, 60, STL[6], EDGE);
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
return surgical_bone_rongeur_hi;
},
function(){
const ui_dialogue_branch_tree_hi = (() => {
  // 会話の分岐先を三節で示す選択枝UI　12fps・48コマ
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

  const BUB = R("8d9ac4 b4c0de d3dcf0 e9eefa fafcff");
  const PANEL = R("191a36 242650 33376c 454b8a 5c66aa");
  const BLUE = R("0c2a6c 144aa4 2070d2 3e9cee 74c4ff b8e6ff");
  const CRIM = R("5a0c22 8e1430 c42440 ee4450 ff7a70 ffb8a4");
  const LEAF = R("0a4434 10684a 1c9460 34c078 6ae098 b8f8c4");
  const GLD = R("7a4408 b87410 eaac22 ffd848 fff2a0");
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const dx = Math.max(r - i, i - (w - 1 - r), 0), dy = Math.max(r - j, j - (h - 1 - r), 0);
      if (dx * dx + dy * dy <= r * r + 1) put(x + i, y + j, c);
    }
  }
  const YS = [38, 82, 126];
  const paths = YS.map(y => bez([61, 82], [84, 82], [76, y], [102, y], 48));
  function icon(k, x, y) {
    if (k === 0) {
      const p = [];
      for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, r = i % 2 ? 4.5 : 10; p.push([x + Math.cos(a) * r, y + 1 + Math.sin(a) * r]); }
      part(() => poly(p, lin(x - 6, y - 8, x + 6, y + 8, GLD)), BLUE[0]);
    } else if (k === 1) {
      part(() => { ell(x - 4, y - 3, 5, 5, WHITE); ell(x + 4, y - 3, 5, 5, WHITE); poly([[x - 9, y - 1], [x + 9, y - 1], [x, y + 9]], WHITE); }, CRIM[0]);
      line(x - 6, y + 2, x, y + 7, CRIM[5]); line(x + 7, y, x + 2, y + 5, CRIM[5]);
    } else {
      part(() => poly([[x - 8, y - 8], [x, y - 10], [x + 8, y - 8], [x + 7, y + 2], [x, y + 10], [x - 7, y + 2]], lin(x - 6, y - 8, x + 6, y + 8, BUB.slice(1))), LEAF[0]);
      line(x, y - 6, x, y + 5, LEAF[2], 2); line(x - 4, y - 2, x + 4, y - 2, LEAF[2], 2);
    }
  }
  function render(f) {
    // 枝の線
    for (const [i, r] of [[0, BLUE], [2, LEAF], [1, CRIM]]) {
      const p = paths[i], w = i === 1 ? 4.4 : 3.4;
      part(() => tube(p, w, w, i === 1 ? CRIM : r.slice(1, 5)), PANEL[0]);
      if (i !== 1) for (let k = 0; k < p.length; k++) if (mod(k - f / 2, 8) < 2) ell(p[k][0], p[k][1], 1, 1, r[5]);
    }
    // 分岐点
    part(() => ell(72, 82, 7, 7, ball(72, 82, 8, 8, CRIM)), PANEL[0]);
    ell(70, 80, 2, 2, WHITE);
    // 左の丸い吹き出し
    const by = Math.round(wave(f, 1) * 2);
    part(() => {
      ell(37, 80 + by, 27, 25, ball(37, 80 + by, 36, 32, BUB));
      poly([[27, 101 + by], [43, 102 + by], [21, 118 + by]], BUB[2]);
    }, PANEL[1]);
    path(arcPts(37, 80 + by, 22, 20, 3.3, 4.5, 16), WHITE, 3);
    path(arcPts(37, 80 + by, 23, 21, 0.3, 1.4, 16), BUB[1], 2);
    for (let k = 0; k < 3; k++) {
      const up = Math.round(Math.max(0, wave(f, 2, -k * 1.3)) * 5), x = 23 + k * 14, y = 81 + by - up;
      part(() => ell(x, y, 4.6, 4.6, ball(x, y, 5.5, 5.5, PANEL.slice(1))), PANEL[0]);
      dot(x - 2, y - 2, BUB[3]);
    }
    // 右の三つの色札
    const arrive = f % 24;
    [BLUE, CRIM, LEAF].forEach((r, i) => {
      const sel = i === 1, pop = sel && arrive >= 18 ? Math.round(Math.sin((arrive - 18) / 6 * PI) * 3) : 0;
      const bob = sel ? 0 : Math.round(wave(f, 1, i * 2) * 1.6);
      const x = 101 - pop, y = YS[i] - 17 - pop + bob, w = 50 + pop, h = 34 + pop * 2;
      part(() => rr(x + 2, y + 4, w, h, 8, PANEL[2]), 0);
      part(() => rr(x, y, w, h, 8, lin(x + 10, y, x + 16, y + h + 2, r.slice(1, 5))), r[0]);
      line(x + 7, y + 2, x + w - 8, y + 2, r[5], 2);
      line(x + 7, y + h - 4, x + w - 8, y + h - 4, r[1], 2);
      part(() => ell(x + 16, y + h / 2, 12.5, 12.5, ball(x + 16, y + h / 2, 17, 17, r.slice(0, 4))), r[0]);
      icon(i, x + 16, Math.round(y + h / 2));
      // 選択肢の文の代わりの帯
      rr(x + 32, y + Math.round(h / 2) - 8, 16, 5, 2, WHITE);
      rr(x + 32, y + Math.round(h / 2) + 2, 12, 5, 2, r[5]);
      if (sel) {
        const c = (f % 12) < 6 ? GLD[3] : GLD[4];
        for (const [sx, sy, dx, dy] of [[x - 4, y - 4, 1, 1], [x + w + 1, y - 4, -1, 1], [x - 4, y + h + 2, 1, -1], [x + w + 1, y + h + 2, -1, -1]]) {
          part(() => { rect(Math.min(sx, sx + dx * 8), sy, 9, 3, c); rect(sx, Math.min(sy, sy + dy * 8), 3, 9, c); }, PANEL[0]);
        }
      }
    });
    // 中央の赤い線を流れる光
    const p = paths[1], head = Math.min(48, arrive * 2.7);
    for (let k = 6; k >= 1; k--) {
      const i = Math.round(head - k * 2.6);
      if (i >= 0 && arrive < 20) ell(p[i][0] + 3, p[i][1], 3.4 - k * 0.4, 2.6 - k * 0.3, k < 3 ? CRIM[5] : CRIM[4]);
    }
    if (arrive < 20) {
      const [x, y] = p[Math.round(head)];
      for (let j = -7; j <= 7; j++) for (let i = -7; i <= 7; i++) if (i * i + j * j <= 49 && i * i + j * j > 18 && ((i + j) & 1)) dot(x + i, y + j, GLD[4]);
      part(() => ell(x, y, 4, 4, WHITE), GLD[2]);
    }
    if (arrive >= 19) spark(101, 62, 8 - (arrive - 19), GLD[3], PANEL[0]);
    twinkle(f, 8, 62, 42, GLD[3], PANEL[0]);
    twinkle(f, 32, 72, 120, BLUE[4], PANEL[0]);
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
return ui_dialogue_branch_tree_hi;
},
function(){
const swiss_yellow_postbus_hi = (() => {
  // 山道を駆ける鮮やかな黄色の郵便バス　12fps・48コマ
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

  const YEL = R("6a3404 9a5204 cc7c04 f0a400 ffc60c ffdc30 ffec68 fff8b0");
  const RED = R("56040e 8c0a16 c4141c e82c24 ff5c40");
  const ROOF = R("7c8aa6 a4b2c8 c8d4e2 e6eef6 ffffff");
  const GLASS = R("14284a 1e4068 2e6090 4c8cbc 7cbce0 c0ecfc");
  const TIRE = R("0e0c14 1c1a26 2c2a3a 423f52 5c586c");
  const RIM = R("3c4258 5c647c 848ea6 b0bace dce4f0 ffffff");
  const EDGE = C("#24100c"), BL = C("#2c4c8c");
  const base = bake(() => {
    // 屋根と車体
    part(() => poly([[16, 58], [20, 49], [28, 45], [124, 45], [136, 49], [141, 58]], cylY(44, 66, ROOF)), EDGE);
    part(() => poly([[13, 58], [141, 58], [147, 66], [151, 94], [155, 100], [155, 118], [150, 122], [13, 122], [9, 116], [9, 66]], (x, y) => tone(YEL, 0.82 - (y - 58) / 118 - (x - 10) / 900 + (y < 63 ? 0.14 : 0), x, y)), EDGE);
    line(14, 59, 140, 59, YEL[7]);
    // 窓
    for (const x of [15, 37, 59, 81]) {
      part(() => poly([[x + 1, 64], [x + 17, 64], [x + 18, 65], [x + 18, 84], [x, 84], [x, 65]], lin(x, 64, x + 8, 88, GLASS)), YEL[0]);
      line(x + 2, 80, x + 12, 66, GLASS[4], 2); line(x + 8, 82, x + 15, 72, GLASS[4]);
      line(x + 1, 86, x + 17, 86, YEL[6]);
    }
    // 乗降扉と運転席
    part(() => rect(103, 63, 20, 55, lin(103, 70, 125, 110, YEL.slice(2, 7))), EDGE);
    for (const x of [105, 114]) part(() => rect(x, 66, 7, 34, lin(x, 66, x + 4, 104, GLASS)), YEL[0]);
    line(113, 64, 113, 117, YEL[1]); rect(110, 103, 2, 7, RIM[4]); rect(115, 103, 2, 7, RIM[4]);
    part(() => poly([[126, 63], [139, 63], [144, 69], [147, 86], [126, 86]], lin(126, 63, 144, 90, GLASS)), EDGE);
    line(129, 82, 137, 66, GLASS[5], 2); line(135, 83, 142, 73, GLASS[4]);
    // 運転手
    part(() => ell(135, 77, 3.5, 4, C("#e8a878")), GLASS[0]);
    rect(131, 71, 9, 3, RED[2]); part(() => rect(130, 81, 11, 5, BL), GLASS[0]);
    // 赤い横帯
    rect(10, 91, 93, 10, RED[2]); rect(123, 91, 28, 10, RED[2]);
    rect(10, 91, 93, 2, RED[4]); rect(123, 91, 28, 2, RED[4]);
    rect(10, 99, 93, 2, RED[1]); rect(123, 99, 29, 2, RED[1]);
    rect(10, 102, 93, 1, ROOF[4]); rect(123, 102, 29, 1, ROOF[4]);
    // 荷室の扉と下回り
    for (const x of [46, 62]) { for (let i = 0; i < 15; i++) { dot(x + i, 107, YEL[1]); dot(x + i, 117, YEL[1]); dot(x + i, 108, YEL[5]); } line(x, 107, x, 117, YEL[1]); line(x + 14, 107, x + 14, 117, YEL[1]); rect(x + 5, 110, 5, 2, RIM[2]); }
    rect(10, 117, 144, 2, YEL[1]);
    part(() => rect(146, 114, 10, 8, cylY(113, 123, RIM)), EDGE);
    part(() => rect(9, 113, 7, 9, cylY(112, 123, RIM)), EDGE);
    part(() => rect(10, 93, 4, 12, RED[3]), EDGE);
    for (let y = 105; y < 112; y += 2) line(146, y, 152, y, YEL[1]);
    // タイヤ上の泥よけ
    for (const x of [32, 130]) part(() => ell(x, 120, 17, 17, (px, py) => py <= 122 ? TIRE[1] : 0), YEL[1]);
    // 屋根の小さな角笛マーク
    part(() => rect(64, 30, 28, 17, lin(70, 30, 82, 50, YEL.slice(3))), EDGE);
    part(() => { path(arcPts(77, 37, 8, 6, 0, TAU, 28), INK, 2); }, 0);
    part(() => poly([[82, 34], [89, 32], [89, 43], [82, 40]], INK), 0);
    rect(68, 36, 4, 3, INK); line(70, 33, 84, 33, RED[2], 2);
    // 荷物ラック
    line(24, 41, 60, 41, RIM[2], 2); line(96, 41, 122, 41, RIM[2], 2);
    for (const x of [24, 42, 59, 96, 109, 122]) line(x, 42, x, 45, RIM[1], 2);
  });
  function wheel(x, y, a) {
    part(() => ell(x, y, 15, 15, ball(x, y, 18, 18, TIRE)), EDGE);
    for (let i = 0; i < 12; i++) { const t = a + i * PI / 6; line(x + Math.cos(t) * 12.5, y + Math.sin(t) * 12.5, x + Math.cos(t) * 14.5, y + Math.sin(t) * 14.5, TIRE[4]); }
    part(() => ell(x, y, 8.5, 8.5, ball(x, y, 11, 11, RIM)), TIRE[0]);
    for (let i = 0; i < 5; i++) { const t = a + i * TAU / 5; ell(x + Math.cos(t) * 5, y + Math.sin(t) * 5, 1.8, 1.8, RIM[0]); }
    part(() => ell(x, y, 2.4, 2.4, ball(x, y, 3, 3, RIM.slice(1))), RIM[0]);
  }
  function render(f) {
    const hop = (f % 12) < 3 ? -1 : (f % 12) >= 6 && (f % 12) < 9 ? 1 : 0;
    // 路面の影と流れる小石
    for (let y = 134; y <= 140; y++) for (let x = 14; x <= 150; x++) {
      const u = (x - 82) / 70, v = (y - 137) / 4;
      if (u * u + v * v < 1 && ((x + y) & 1 || u * u + v * v < 0.35)) dot(x, y, C("#4a4a68"));
    }
    for (let k = 0; k < 6; k++) { const x = 144 - mod(k * 27 + f * 27 * 2 / 24, 132); rect(x, 142 + (k & 1) * 3, 9 - (k & 1) * 3, 2, C("#7a7e9c")); }
    blit(base, 0, hop);
    // 丸目ライト
    const on = (f % 24) < 18;
    part(() => ell(149, 101 + hop, 5.5, 7, ball(149, 101 + hop, 7, 8.5, RIM)), EDGE);
    ell(149, 101 + hop, 3.6, 4.8, ball(149, 101 + hop, 5, 6, on ? R("ffc830 ffe870 fff8c0 ffffff") : R("8a8a70 c0c0a0 e8e8d0 fffff0")));
    dot(147, 98 + hop, WHITE);
    if (on && (f % 6) < 3) spark(150, 100 + hop, 4, YEL[6], EDGE);
    wheel(32, 122, f / T * TAU * 4);
    wheel(130, 122, f / T * TAU * 4 + 0.4);
    // 排気
    const t = (f % 16) / 16;
    if (t < 0.8) part(() => ell(19 - t * 7, 134 - t * 3, 2 + t * 3, 2 + t * 2, ball(19 - t * 7, 134 - t * 3, 4 + t * 3, 4 + t * 2, ROOF.slice(1))), ROOF[0]);
    sheen([YEL], mod(f * 6, 288) + 20, 8, 0.7);
    twinkle(f, 4, 92, 29 + hop, YEL[6], EDGE);
    twinkle(f, 22, 64, 32 + hop, YEL[6], EDGE);
    twinkle(f, 36, 36, 48 + hop, ROOF[4], EDGE);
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
return swiss_yellow_postbus_hi;
},
function(){
const nordic_fish_smokehouse_hi = (() => {
  // 煙突から薫香が昇る海辺の魚燻製小屋　12fps・48コマ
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

  const RW = R("3c0a10 601016 861a1c ac2a22 cc402c e46040 f8885c");
  const TRIM = R("7a86a0 a2aec2 c8d2de e8eef4 ffffff");
  const TAR = R("14121e 22202e 34303e 484252 625a68 827886");
  const STN = R("2a2e3c 454a5a 636a7a 868e9a aab0b6 ccd0d0");
  const PLK = R("2c160c 4a2812 6c3e1a 905826 b47a38 d4a054");
  const FISH = R("3a4866 5c6c8c 8494b0 aebcd0 d4deea f8fcff");
  const SMK = R("8c8a9e aaa8b8 c6c4d0 dedce4 f2f0f4 ffffff");
  const EDGE = C("#1e1020");
  const board = (x, y) => (mod(x, 7) === 0 ? -0.34 : mod(x, 7) === 1 ? 0.16 : 0) + (nz(x * 5, y) - 0.5) * 0.18;
  const base = bake(() => {
    // 岩場と桟橋
    part(() => poly([[10, 140], [20, 130], [54, 132], [120, 130], [148, 134], [155, 145], [148, 150], [16, 150]], (x, y) => tone(STN, 0.72 - (y - 130) / 30 + (nz(x * 2, y * 2) - 0.5) * 0.5, x, y)), EDGE);
    for (const [x, y] of [[24, 143], [46, 146], [88, 144], [121, 147], [140, 141]]) { line(x, y, x + 9, y - 2, STN[1]); line(x, y + 1, x + 8, y - 1, STN[4]); }
    part(() => rect(19, 128, 124, 7, cylY(127, 137, PLK)), EDGE);
    for (let x = 26; x < 142; x += 11) line(x, 129, x, 134, PLK[0]);
    // 本体の縦板壁
    part(() => poly([[30, 128], [30, 80], [78, 56], [126, 80], [126, 128]], (x, y) => tone(RW, 0.66 - (x - 30) / 340 - (y > 122 ? 0.14 : 0) + board(x, y) + (y < 92 - Math.abs(x - 78) * 0.1 ? -0.12 : 0), x, y)), EDGE);
    for (const x of [30, 122]) part(() => rect(x, 80, 5, 48, cylX(x, x + 5, TRIM)), EDGE);
    // 扉
    part(() => rect(66, 92, 24, 36, lin(66, 92, 90, 128, PLK.slice(1, 5), (x, y) => (mod(x, 6) === 0 ? -0.3 : 0))), TRIM[3]);
    part(() => { line(66, 90, 89, 90, TRIM[4], 2); line(64, 92, 64, 127, TRIM[3], 2); line(91, 92, 91, 127, TRIM[1], 2); }, EDGE);
    rect(68, 100, 20, 3, TAR[2]); rect(68, 118, 20, 3, TAR[2]); ell(84, 110, 2, 2, C("#f0c850"));
    // 窓
    for (const x of [39, 101]) {
      part(() => rect(x, 93, 18, 17, TRIM[3]), EDGE);
      rect(x + 3, 96, 12, 11, C("#ffb83c"));
      rect(x + 3, 96, 12, 3, C("#ffe684")); rect(x + 8, 96, 2, 11, TRIM[2]); rect(x + 3, 101, 12, 2, TRIM[2]);
      part(() => rect(x - 1, 110, 20, 3, TRIM[2]), EDGE);
    }
    // 屋根
    part(() => poly([[18, 88], [78, 54], [138, 88], [134, 94], [78, 63], [22, 94]], lin(40, 56, 60, 100, TAR, (x, y) => mod(x * 2 + y * 3, 11) < 2 ? -0.2 : 0)), EDGE);
    line(20, 88, 78, 55, TAR[5], 2); line(23, 94, 78, 63, TRIM[3], 2); line(78, 63, 133, 94, TRIM[1], 2);
    // 大きな白い三角煙突
    part(() => poly([[50, 73], [69, 25], [88, 25], [107, 73], [78, 57]], (x, y) => tone(TRIM, (x < 78 ? 0.9 : 0.52) - (y - 25) / 220 + (mod(y + (x < 78 ? x * 0.6 : -x * 0.6), 9) < 1 ? -0.26 : 0) + (nz(x * 2, y * 2) - 0.5) * 0.12, x, y)), EDGE);
    line(78, 27, 78, 56, TRIM[1], 2);
    part(() => rect(65, 20, 27, 7, cylX(65, 92, TAR)), EDGE);
    part(() => rect(69, 16, 19, 4, TAR[1]), EDGE);
    line(67, 21, 82, 21, TAR[5]);
    // 軒先の干し棒
    line(12, 96, 30, 96, PLK[4], 2); line(126, 96, 150, 96, PLK[3], 2);
    line(14, 98, 14, 128, PLK[2], 3); line(149, 98, 149, 128, PLK[1], 3);
  });
  function fish(x, f, ph) {
    const a = wave(f, 2, ph) * 2.4;
    line(x, 97, x + a * 0.3, 101, PLK[5]);
    const cx = x + a * 0.7;
    part(() => {
      poly([[cx - 3, 105], [x + a * 0.3 - 3, 100], [x + a * 0.3 + 3, 100], [cx + 3, 105]], FISH[2]);
      ell(cx + a * 0.3, 111, 3.8, 9, ball(cx + a * 0.3, 111, 4.8, 12, FISH), -a * 0.05);
    }, FISH[0]);
    dot(cx + a * 0.4 - 1, 116, INK);
    for (let k = 0; k < 4; k++) dot(cx + a * 0.3 + (k & 1 ? 1 : -1), 107 + k * 2, FISH[1]);
    line(cx + a * 0.3 - 1, 105, cx + a * 0.3 - 2, 113, FISH[5]);
  }
  function render(f) {
    // 渦を巻いて昇る薫煙
    for (let k = 5; k >= 0; k--) {
      const t = mod(f + k * 8, 48) / 48;
      const x = 79 + Math.sin(t * 8 + 0.6) * 7 * t + t * 44, y = 18 - Math.sin(t * PI * 0.55) * 3 + (1 - t) * 1;
      const r = 4 + t * 6 - (t > 0.82 ? (t - 0.82) * 34 : 0);
      if (r < 1.2) continue;
      part(() => {
        ell(x, y, r, r * 0.82, ball(x, y, r * 1.2, r, SMK));
        ell(x - r * 0.7, y + r * 0.3, r * 0.6, r * 0.55, ball(x - r * 0.7, y + r * 0.3, r * 0.8, r * 0.7, SMK));
      }, SMK[0]);
      path(arcPts(x, y, r * 0.5, r * 0.4, t * 9, t * 9 + 3.6, 12), SMK[1]);
    }
    blit(base);
    fish(19, f, 0); fish(26, f, 1.4);
    fish(131, f, 2.2); fish(138, f, 3.3); fish(145, f, 4.6);
    // 窓の灯りのゆらぎ
    if ((f % 16) < 8) for (const x of [42, 104]) { rect(x, 103, 5, 4, C("#ffd458")); rect(x + 7, 103, 5, 4, C("#ffd458")); }
    // 海
    for (let y = 147; y <= 153; y++) for (let x = 8; x <= 155; x++) {
      const edge = Math.min(x - 8, 155 - x);
      if (edge < (y - 147) * 1.6) continue;
      const s = Math.sin((x + (y & 2 ? f : -f) * 24 / 48) / 24 * TAU * 2 + y);
      dot(x, y, C(y === 147 && s > 0 ? "#e4f8ff" : s > 0.7 ? "#8cd4ee" : y < 151 ? "#2c84b8" : "#18588c"));
    }
    twinkle(f, 12, 111, 60, C("#ffe684"), EDGE);
    twinkle(f, 34, 44, 58, TRIM[4], EDGE);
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
return nordic_fish_smokehouse_hi;
}
]);
