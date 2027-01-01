window.pixelBatch("9961-16bit",[
function(){
const sport_baseball_helmet_16bit = (() => {
  // 青い野球ヘルメット　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const copy = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  let M = [1, 0, 0, 1, 0, 0];

  function col(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ramp = s => s.split(" ").map(col);
  const INK = col("251728"), WHITE = col("ffffff");

  function put(x, y, v) {
    if (!v || x < 0 || y < 0 || x >= N || y >= N) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function to(x, y) {
    return [M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]];
  }
  function dot(x, y, c) {
    const p = to(x, y);
    put(Math.round(p[0]), Math.round(p[1]), c);
  }
  // 支点まわりの回転・伸縮・移動
  function move(o, draw) {
    const { x = 0, y = 0, a = 0, sx = 1, sy = 1, px = 34, py = 34 } = o;
    const m = M, c = Math.cos(a), s = Math.sin(a);
    const p = c * sx, q = s * sx, r = -s * sy, t = c * sy;
    const e = px + x - p * px - r * py, f = py + y - q * px - t * py;
    M = [m[0] * p + m[2] * q, m[1] * p + m[3] * q, m[0] * r + m[2] * t, m[1] * r + m[3] * t,
      m[0] * e + m[2] * f + m[4], m[1] * e + m[3] * f + m[5]];
    draw();
    M = m;
  }
  function fill(x0, y0, x1, y1, inside, c) {
    const q = [to(x0, y0), to(x1, y0), to(x0, y1), to(x1, y1)];
    const ax = Math.max(0, Math.floor(Math.min(q[0][0], q[1][0], q[2][0], q[3][0])));
    const ay = Math.max(0, Math.floor(Math.min(q[0][1], q[1][1], q[2][1], q[3][1])));
    const zx = Math.min(N - 1, Math.ceil(Math.max(q[0][0], q[1][0], q[2][0], q[3][0])));
    const zy = Math.min(N - 1, Math.ceil(Math.max(q[0][1], q[1][1], q[2][1], q[3][1])));
    const det = M[0] * M[3] - M[1] * M[2];
    for (let y = ay; y <= zy; y++) {
      for (let x = ax; x <= zx; x++) {
        const dx = x - M[4], dy = y - M[5];
        const u = (M[3] * dx - M[2] * dy) / det, v = (M[0] * dy - M[1] * dx) / det;
        if (inside(u, v)) put(x, y, typeof c === "function" ? c(u, v, x, y) : c);
      }
    }
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    fill(cx - a, cy - b, cx + a, cy + b, (u, v) => ((u - cx) / a) ** 2 + ((v - cy) / b) ** 2 <= 1, c);
  }
  function ring(cx, cy, rx, ry, ix, iy, c, keep) {
    fill(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (u, v) =>
      ((u - cx) / (rx + 0.35)) ** 2 + ((v - cy) / (ry + 0.35)) ** 2 <= 1 &&
      ((u - cx) / ix) ** 2 + ((v - cy) / iy) ** 2 > 1 && (!keep || keep(u, v)), c);
  }
  function box(x, y, w, h, c, r = 0) {
    const x1 = x + w - 1, y1 = y + h - 1;
    fill(x - 0.5, y - 0.5, x1 + 0.5, y1 + 0.5, (u, v) => {
      if (u < x - 0.45 || u > x1 + 0.45 || v < y - 0.45 || v > y1 + 0.45) return false;
      if (!r) return true;
      const du = Math.max(x + r - u, u - x1 + r, 0), dv = Math.max(y + r - v, v - y1 + r, 0);
      return du * du + dv * dv <= (r + 0.35) ** 2;
    }, c);
  }
  function poly(p, c) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]);
      x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    fill(x0 - 0.4, y0 - 0.4, x1 + 0.4, y1 + 0.4, (u, v) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[j][0] - ax, dy = p[j][1] - ay;
        const t = Math.max(0, Math.min(1, ((u - ax) * dx + (v - ay) * dy) / (dx * dx + dy * dy || 1)));
        if ((u - ax - t * dx) ** 2 + (v - ay - t * dy) ** 2 <= 0.16) return true;
        if ((ay > v) !== (p[j][1] > v) && u < ax + (v - ay) * dx / dy) hit = !hit;
      }
      return hit;
    }, c);
  }
  function bar(x0, y0, x1, y1, r0, c, r1 = r0) {
    const R = Math.max(r0, r1) + 0.3, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      const t = Math.max(0, Math.min(1, ((u - x0) * dx + (v - y0) * dy) / L));
      const w = r0 + (r1 - r0) * t + 0.2;
      return (u - x0 - t * dx) ** 2 + (v - y0 - t * dy) ** 2 <= w * w;
    }, c);
  }
  function line(p, c) {
    for (let k = 1; k < p.length; k++) {
      const a = to(p[k - 1][0], p[k - 1][1]), b = to(p[k][0], p[k][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) put(Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c);
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けて重ねる
  function part(draw, edge = INK) {
    cur = layer; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < 0) return;
    for (let y = Math.max(0, by0 - 1); y <= Math.min(N - 1, by1 + 1); y++) {
      for (let x = Math.max(0, bx0 - 1); x <= Math.min(N - 1, bx1 + 1); x++) {
        const i = y * N + x;
        if (layer[i]) main[i] = layer[i];
        else if (edge && ((x > 0 && layer[i - 1]) || (x < N - 1 && layer[i + 1]) || layer[i - N] || layer[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 外周の輪郭をもう1px太らせる
  function rim(c = INK) {
    copy.set(main);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (!copy[i] && ((x > 0 && copy[i - 1]) || (x < N - 1 && copy[i + 1]) || copy[i - N] || copy[i + N])) main[i] = c;
      }
    }
  }
  function pick(r, l, x, y, d = 0) {
    const k = Math.floor(l * r.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 左上光源の球面・直線グラデーション・円柱
  function ball(cx, cy, rx, ry, r, d = 0.6) {
    return (u, v, x, y) => {
      const a = (u - cx) / rx, b = (v - cy) / ry, z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return pick(r, 0.1 + 0.9 * Math.max(0, -0.48 * a - 0.6 * b + 0.64 * z), x, y, d);
    };
  }
  function lin(x0, y0, x1, y1, r, d = 0.6) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (u, v, x, y) => pick(r, 1 - ((u - x0) * dx + (v - y0) * dy) / L, x, y, d);
  }
  function tube(x0, x1, r, d = 0.5) {
    return (u, v, x, y) => {
      const a = (u - x0) / (x1 - x0) * 2 - 1;
      return pick(r, Math.max(0, Math.cos((a + 0.35) * 1.15)), x, y, d);
    };
  }
  function star(x, y, r, c = col("ffe45c")) {
    r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) === r ? c : WHITE;
        dot(x + k, y, v); dot(x, y + k, v);
      }
      if (r > 2) for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + i, y + j, c);
    });
  }
  function wave(f, p, ph = 0) { return Math.sin(f / p * Math.PI * 2 + ph); }
  function ease(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }
  function bump(f, at, len) {
    const t = f - at;
    return t >= 0 && t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0;
  }

  const P = 48;
  const BL = ramp("142468 1c3c9c 2458cc 2f7cf0 5caaff b4e2ff");
  const PAD = ramp("161a30 2a2f52 474d78 6a71a0");
  const SHELL = [[9,43],[8,32],[10,23],[15,16],[22,11],[31,9],[40,11],[47,16],[52,24],[54,36],[43,37],[39,40],[38,49],[35,54],[30,56],[24,55],[20,51],[18,45],[13,45]];
  function art(f) {
    const sweep = f >= 8 && f < 30 ? (f - 8) * 3.4 + 6 : -99;
    move({ x: -2, y: Math.round(wave(f, 24) * 1.2), a: wave(f, 48) * 0.05, px: 32, py: 40 }, () => {
      part(() => {
        poly([[36,34],[53,34],[51,42],[45,47],[37,47]], PAD[0]);
        oval(43, 41, 4, 3, ball(43, 41, 5, 4, PAD));
        line([[46,44],[50,40]], PAD[2]);
      });
      part(() => {
        poly(SHELL, ball(27, 27, 28, 32, BL, 0.8));
        line([[10,42],[17,43],[20,49],[25,53],[30,54],[34,52],[36,48],[37,39],[42,35],[52,34]], BL[1]);
        line([[11,41],[18,42]], BL[3]);
        line([[12,28],[17,19],[25,14],[34,13],[42,15],[48,22]], BL[3]);
        poly(SHELL, (u, v) => {
          const d = Math.abs(u + v * 0.55 - sweep);
          return v > 51 || d >= 3.4 ? 0 : d < 1.6 ? WHITE : BL[5];
        });
        oval(16, 24, 2, 4, BL[5]); line([[15,23],[16,21],[18,19]], WHITE); dot(21, 16, WHITE); dot(22, 16, BL[5]);
      });
      for (const [x, y, dx, dy] of [[23,21,4,-2],[32,17,4,0],[42,20,3,2]]) {
        part(() => bar(x, y, x + dx, y + dy, 0.8, BL[0]), BL[1]);
        line([[x, y + 2], [x + dx, y + dy + 2]], BL[4]);
      }
      part(() => { oval(28, 45, 6, 6, lin(23, 40, 33, 51, [BL[1], BL[2], BL[4], BL[5]])); }, BL[0]);
      part(() => { oval(28, 45, 3, 3, PAD[1]); oval(29, 46, 2, 2, INK); }, BL[0]);
      part(() => {
        poly([[42,29],[52,31],[60,34],[64,38],[63,42],[58,43],[50,42],[42,38]], lin(50, 29, 54, 45, [BL[1], BL[2], BL[3], BL[4]]));
        poly([[42,38],[50,41],[58,42],[63,41],[60,45],[50,45],[43,42]], BL[0]);
        line([[44,30],[52,32],[60,35],[63,38]], BL[5]);
        line([[43,38],[51,41],[58,42],[62,42]], BL[3]);
      });
      oval(12, 38, 1, 1, PAD[3]); dot(12, 38, WHITE);
    });
    rim();
    star(54, 15, 3.4 * bump(f, 30, 12));
    star(9, 53, 2.4 * bump(f, 38, 9));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    main.fill(0);
    M = [1, 0, 0, 1, 0, 0];
    art(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sport_baseball_helmet_16bit;
},
function(){
const sport_soccer_shoes_16bit = (() => {
  // 青いサッカー靴　12fps・24コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const copy = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  let M = [1, 0, 0, 1, 0, 0];

  function col(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ramp = s => s.split(" ").map(col);
  const INK = col("251728"), WHITE = col("ffffff");

  function put(x, y, v) {
    if (!v || x < 0 || y < 0 || x >= N || y >= N) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function to(x, y) {
    return [M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]];
  }
  function dot(x, y, c) {
    const p = to(x, y);
    put(Math.round(p[0]), Math.round(p[1]), c);
  }
  // 支点まわりの回転・伸縮・移動
  function move(o, draw) {
    const { x = 0, y = 0, a = 0, sx = 1, sy = 1, px = 34, py = 34 } = o;
    const m = M, c = Math.cos(a), s = Math.sin(a);
    const p = c * sx, q = s * sx, r = -s * sy, t = c * sy;
    const e = px + x - p * px - r * py, f = py + y - q * px - t * py;
    M = [m[0] * p + m[2] * q, m[1] * p + m[3] * q, m[0] * r + m[2] * t, m[1] * r + m[3] * t,
      m[0] * e + m[2] * f + m[4], m[1] * e + m[3] * f + m[5]];
    draw();
    M = m;
  }
  function fill(x0, y0, x1, y1, inside, c) {
    const q = [to(x0, y0), to(x1, y0), to(x0, y1), to(x1, y1)];
    const ax = Math.max(0, Math.floor(Math.min(q[0][0], q[1][0], q[2][0], q[3][0])));
    const ay = Math.max(0, Math.floor(Math.min(q[0][1], q[1][1], q[2][1], q[3][1])));
    const zx = Math.min(N - 1, Math.ceil(Math.max(q[0][0], q[1][0], q[2][0], q[3][0])));
    const zy = Math.min(N - 1, Math.ceil(Math.max(q[0][1], q[1][1], q[2][1], q[3][1])));
    const det = M[0] * M[3] - M[1] * M[2];
    for (let y = ay; y <= zy; y++) {
      for (let x = ax; x <= zx; x++) {
        const dx = x - M[4], dy = y - M[5];
        const u = (M[3] * dx - M[2] * dy) / det, v = (M[0] * dy - M[1] * dx) / det;
        if (inside(u, v)) put(x, y, typeof c === "function" ? c(u, v, x, y) : c);
      }
    }
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    fill(cx - a, cy - b, cx + a, cy + b, (u, v) => ((u - cx) / a) ** 2 + ((v - cy) / b) ** 2 <= 1, c);
  }
  function ring(cx, cy, rx, ry, ix, iy, c, keep) {
    fill(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (u, v) =>
      ((u - cx) / (rx + 0.35)) ** 2 + ((v - cy) / (ry + 0.35)) ** 2 <= 1 &&
      ((u - cx) / ix) ** 2 + ((v - cy) / iy) ** 2 > 1 && (!keep || keep(u, v)), c);
  }
  function box(x, y, w, h, c, r = 0) {
    const x1 = x + w - 1, y1 = y + h - 1;
    fill(x - 0.5, y - 0.5, x1 + 0.5, y1 + 0.5, (u, v) => {
      if (u < x - 0.45 || u > x1 + 0.45 || v < y - 0.45 || v > y1 + 0.45) return false;
      if (!r) return true;
      const du = Math.max(x + r - u, u - x1 + r, 0), dv = Math.max(y + r - v, v - y1 + r, 0);
      return du * du + dv * dv <= (r + 0.35) ** 2;
    }, c);
  }
  function poly(p, c) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]);
      x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    fill(x0 - 0.4, y0 - 0.4, x1 + 0.4, y1 + 0.4, (u, v) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[j][0] - ax, dy = p[j][1] - ay;
        const t = Math.max(0, Math.min(1, ((u - ax) * dx + (v - ay) * dy) / (dx * dx + dy * dy || 1)));
        if ((u - ax - t * dx) ** 2 + (v - ay - t * dy) ** 2 <= 0.16) return true;
        if ((ay > v) !== (p[j][1] > v) && u < ax + (v - ay) * dx / dy) hit = !hit;
      }
      return hit;
    }, c);
  }
  function bar(x0, y0, x1, y1, r0, c, r1 = r0) {
    const R = Math.max(r0, r1) + 0.3, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      const t = Math.max(0, Math.min(1, ((u - x0) * dx + (v - y0) * dy) / L));
      const w = r0 + (r1 - r0) * t + 0.2;
      return (u - x0 - t * dx) ** 2 + (v - y0 - t * dy) ** 2 <= w * w;
    }, c);
  }
  function line(p, c) {
    for (let k = 1; k < p.length; k++) {
      const a = to(p[k - 1][0], p[k - 1][1]), b = to(p[k][0], p[k][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) put(Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c);
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けて重ねる
  function part(draw, edge = INK) {
    cur = layer; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < 0) return;
    for (let y = Math.max(0, by0 - 1); y <= Math.min(N - 1, by1 + 1); y++) {
      for (let x = Math.max(0, bx0 - 1); x <= Math.min(N - 1, bx1 + 1); x++) {
        const i = y * N + x;
        if (layer[i]) main[i] = layer[i];
        else if (edge && ((x > 0 && layer[i - 1]) || (x < N - 1 && layer[i + 1]) || layer[i - N] || layer[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 外周の輪郭をもう1px太らせる
  function rim(c = INK) {
    copy.set(main);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (!copy[i] && ((x > 0 && copy[i - 1]) || (x < N - 1 && copy[i + 1]) || copy[i - N] || copy[i + N])) main[i] = c;
      }
    }
  }
  function pick(r, l, x, y, d = 0) {
    const k = Math.floor(l * r.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 左上光源の球面・直線グラデーション・円柱
  function ball(cx, cy, rx, ry, r, d = 0.6) {
    return (u, v, x, y) => {
      const a = (u - cx) / rx, b = (v - cy) / ry, z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return pick(r, 0.1 + 0.9 * Math.max(0, -0.48 * a - 0.6 * b + 0.64 * z), x, y, d);
    };
  }
  function lin(x0, y0, x1, y1, r, d = 0.6) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (u, v, x, y) => pick(r, 1 - ((u - x0) * dx + (v - y0) * dy) / L, x, y, d);
  }
  function tube(x0, x1, r, d = 0.5) {
    return (u, v, x, y) => {
      const a = (u - x0) / (x1 - x0) * 2 - 1;
      return pick(r, Math.max(0, Math.cos((a + 0.35) * 1.15)), x, y, d);
    };
  }
  function star(x, y, r, c = col("ffe45c")) {
    r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) === r ? c : WHITE;
        dot(x + k, y, v); dot(x, y + k, v);
      }
      if (r > 2) for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + i, y + j, c);
    });
  }
  function wave(f, p, ph = 0) { return Math.sin(f / p * Math.PI * 2 + ph); }
  function ease(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }
  function bump(f, at, len) {
    const t = f - at;
    return t >= 0 && t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0;
  }

  const P = 24;
  const LM = ramp("1e6a2c 33a033 63cc2e 9ceb34 d6ff7c");
  const BU = ramp("14266a 1f45b0 2a6ae4 55a2ff a6d4ff");
  const SV = ramp("6a7094 9aa2c2 ced6ea ffffff");
  function shoe(x, y, a) {
    move({ x, y, a, px: 20, py: 12 }, () => {
      part(() => {
        for (const sx of [3, 11, 26, 34]) poly([[sx,21],[sx+5,21],[sx+4,24],[sx+1,24]], lin(sx, 20, sx + 5, 25, SV));
      });
      part(() => {
        poly([[1,15],[0,8],[2,2],[7,1],[11,4],[16,5],[20,2],[24,4],[30,8],[37,10],[41,13],[42,17],[2,18]], lin(14, -2, 24, 23, LM));
        poly([[0,8],[6,7],[10,12],[12,18],[2,18],[1,15]], lin(0, 5, 13, 20, BU));
        poly([[10,17],[17,13],[26,10],[35,11],[28,14],[19,17]], lin(20, 8, 24, 19, [BU[1], BU[2], BU[3]]));
        line([[12,14],[18,11],[25,8]], LM[4]);
        line([[34,12],[38,13]], LM[4]); dot(37, 13, WHITE);
        oval(7, 3, 4, 1.4, BU[0]);
        line([[2,4],[7,6],[13,6]], BU[3]);
        for (let k = 0; k < 4; k++) dot(28 + k * 3, 16 - (k > 2 ? 1 : 0), LM[1]);
        line([[3,9],[3,14]], BU[4]);
      });
      part(() => poly([[14,5],[16,0],[21,0],[22,4],[17,7]], lin(14, 0, 22, 8, LM)));
      part(() => {
        for (let k = 0; k < 4; k++) bar(18.5 + k * 3.2, 7 + k * 1.9, 21 + k * 3.2, 4 + k * 1.9, 0.5, SV[3]);
      }, BU[1]);
      part(() => {
        poly([[1,19],[42,18],[40,21],[36,22],[4,22],[1,21]], lin(20, 18, 20, 23, [BU[0], BU[1], BU[2]]));
        line([[3,19],[40,19]], SV[3]);
      });
    });
  }
  function art(f) {
    const s = wave(f, 24), back = Math.max(0, s), front = Math.max(0, -s);
    shoe(5, 10 - Math.round(back * 4), back * 0.1);
    shoe(19, 37 - Math.round(front * 4), front * 0.1);
    rim();
    const t = f % 12;
    if (t < 4) {
      const [x, y] = f < 12 ? [12, 58] : [8, 36];
      part(() => { oval(x - t, y - t * 0.5, 3 - t * 0.6, 2.4 - t * 0.5, SV[3]); oval(x + 4, y + 2, 2 - t * 0.4, 1.6 - t * 0.3, SV[2]); }, SV[0]);
    }
    star(56, 15, 3.5 * bump(f, 4, 9));
    star(9, 51, 2.5 * bump(f, 15, 8));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    main.fill(0);
    M = [1, 0, 0, 1, 0, 0];
    art(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sport_soccer_shoes_16bit;
},
function(){
const sport_badminton_birdie_16bit = (() => {
  // 白い羽根シャトル　12fps・36コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const copy = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  let M = [1, 0, 0, 1, 0, 0];

  function col(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ramp = s => s.split(" ").map(col);
  const INK = col("251728"), WHITE = col("ffffff");

  function put(x, y, v) {
    if (!v || x < 0 || y < 0 || x >= N || y >= N) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function to(x, y) {
    return [M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]];
  }
  function dot(x, y, c) {
    const p = to(x, y);
    put(Math.round(p[0]), Math.round(p[1]), c);
  }
  // 支点まわりの回転・伸縮・移動
  function move(o, draw) {
    const { x = 0, y = 0, a = 0, sx = 1, sy = 1, px = 34, py = 34 } = o;
    const m = M, c = Math.cos(a), s = Math.sin(a);
    const p = c * sx, q = s * sx, r = -s * sy, t = c * sy;
    const e = px + x - p * px - r * py, f = py + y - q * px - t * py;
    M = [m[0] * p + m[2] * q, m[1] * p + m[3] * q, m[0] * r + m[2] * t, m[1] * r + m[3] * t,
      m[0] * e + m[2] * f + m[4], m[1] * e + m[3] * f + m[5]];
    draw();
    M = m;
  }
  function fill(x0, y0, x1, y1, inside, c) {
    const q = [to(x0, y0), to(x1, y0), to(x0, y1), to(x1, y1)];
    const ax = Math.max(0, Math.floor(Math.min(q[0][0], q[1][0], q[2][0], q[3][0])));
    const ay = Math.max(0, Math.floor(Math.min(q[0][1], q[1][1], q[2][1], q[3][1])));
    const zx = Math.min(N - 1, Math.ceil(Math.max(q[0][0], q[1][0], q[2][0], q[3][0])));
    const zy = Math.min(N - 1, Math.ceil(Math.max(q[0][1], q[1][1], q[2][1], q[3][1])));
    const det = M[0] * M[3] - M[1] * M[2];
    for (let y = ay; y <= zy; y++) {
      for (let x = ax; x <= zx; x++) {
        const dx = x - M[4], dy = y - M[5];
        const u = (M[3] * dx - M[2] * dy) / det, v = (M[0] * dy - M[1] * dx) / det;
        if (inside(u, v)) put(x, y, typeof c === "function" ? c(u, v, x, y) : c);
      }
    }
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    fill(cx - a, cy - b, cx + a, cy + b, (u, v) => ((u - cx) / a) ** 2 + ((v - cy) / b) ** 2 <= 1, c);
  }
  function ring(cx, cy, rx, ry, ix, iy, c, keep) {
    fill(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (u, v) =>
      ((u - cx) / (rx + 0.35)) ** 2 + ((v - cy) / (ry + 0.35)) ** 2 <= 1 &&
      ((u - cx) / ix) ** 2 + ((v - cy) / iy) ** 2 > 1 && (!keep || keep(u, v)), c);
  }
  function box(x, y, w, h, c, r = 0) {
    const x1 = x + w - 1, y1 = y + h - 1;
    fill(x - 0.5, y - 0.5, x1 + 0.5, y1 + 0.5, (u, v) => {
      if (u < x - 0.45 || u > x1 + 0.45 || v < y - 0.45 || v > y1 + 0.45) return false;
      if (!r) return true;
      const du = Math.max(x + r - u, u - x1 + r, 0), dv = Math.max(y + r - v, v - y1 + r, 0);
      return du * du + dv * dv <= (r + 0.35) ** 2;
    }, c);
  }
  function poly(p, c) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]);
      x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    fill(x0 - 0.4, y0 - 0.4, x1 + 0.4, y1 + 0.4, (u, v) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[j][0] - ax, dy = p[j][1] - ay;
        const t = Math.max(0, Math.min(1, ((u - ax) * dx + (v - ay) * dy) / (dx * dx + dy * dy || 1)));
        if ((u - ax - t * dx) ** 2 + (v - ay - t * dy) ** 2 <= 0.16) return true;
        if ((ay > v) !== (p[j][1] > v) && u < ax + (v - ay) * dx / dy) hit = !hit;
      }
      return hit;
    }, c);
  }
  function bar(x0, y0, x1, y1, r0, c, r1 = r0) {
    const R = Math.max(r0, r1) + 0.3, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      const t = Math.max(0, Math.min(1, ((u - x0) * dx + (v - y0) * dy) / L));
      const w = r0 + (r1 - r0) * t + 0.2;
      return (u - x0 - t * dx) ** 2 + (v - y0 - t * dy) ** 2 <= w * w;
    }, c);
  }
  function line(p, c) {
    for (let k = 1; k < p.length; k++) {
      const a = to(p[k - 1][0], p[k - 1][1]), b = to(p[k][0], p[k][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) put(Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c);
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けて重ねる
  function part(draw, edge = INK) {
    cur = layer; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < 0) return;
    for (let y = Math.max(0, by0 - 1); y <= Math.min(N - 1, by1 + 1); y++) {
      for (let x = Math.max(0, bx0 - 1); x <= Math.min(N - 1, bx1 + 1); x++) {
        const i = y * N + x;
        if (layer[i]) main[i] = layer[i];
        else if (edge && ((x > 0 && layer[i - 1]) || (x < N - 1 && layer[i + 1]) || layer[i - N] || layer[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 外周の輪郭をもう1px太らせる
  function rim(c = INK) {
    copy.set(main);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (!copy[i] && ((x > 0 && copy[i - 1]) || (x < N - 1 && copy[i + 1]) || copy[i - N] || copy[i + N])) main[i] = c;
      }
    }
  }
  function pick(r, l, x, y, d = 0) {
    const k = Math.floor(l * r.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 左上光源の球面・直線グラデーション・円柱
  function ball(cx, cy, rx, ry, r, d = 0.6) {
    return (u, v, x, y) => {
      const a = (u - cx) / rx, b = (v - cy) / ry, z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return pick(r, 0.1 + 0.9 * Math.max(0, -0.48 * a - 0.6 * b + 0.64 * z), x, y, d);
    };
  }
  function lin(x0, y0, x1, y1, r, d = 0.6) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (u, v, x, y) => pick(r, 1 - ((u - x0) * dx + (v - y0) * dy) / L, x, y, d);
  }
  function tube(x0, x1, r, d = 0.5) {
    return (u, v, x, y) => {
      const a = (u - x0) / (x1 - x0) * 2 - 1;
      return pick(r, Math.max(0, Math.cos((a + 0.35) * 1.15)), x, y, d);
    };
  }
  function star(x, y, r, c = col("ffe45c")) {
    r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) === r ? c : WHITE;
        dot(x + k, y, v); dot(x, y + k, v);
      }
      if (r > 2) for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + i, y + j, c);
    });
  }
  function wave(f, p, ph = 0) { return Math.sin(f / p * Math.PI * 2 + ph); }
  function ease(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }
  function bump(f, at, len) {
    const t = f - at;
    return t >= 0 && t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0;
  }

  const P = 36;
  const FE = ramp("8d98c6 b9c4e6 e2e8f8 ffffff");
  const CK = ramp("a89a8a d6cab6 f4eee0 ffffff");
  const GR = ramp("12603c 1e8a54 34b874 78e4a6");
  function feather(bx, tx, ty, r) {
    const by = 44, dx = tx - bx, dy = ty - by, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
    const q = (t, w) => [bx + dx * t + nx * w, by + dy * t + ny * w];
    part(() => {
      bar(bx, by, bx + dx * 0.5, by + dy * 0.5, 0.6, r[3]);
      poly([q(0.4,0), q(0.58,-2.5), q(0.84,-4), q(0.98,-3), q(1.04,0), q(0.98,3), q(0.84,4), q(0.58,2.5)], lin(tx - 7, ty - 2, tx + 8, ty + 16, r));
      line([q(0.42,0), q(0.95,0)], r[0]);
      line([q(0.62,-2), q(0.72,0), q(0.62,2)], r[1]);
      line([q(0.76,-2.6), q(0.86,0), q(0.76,2.6)], r[1]);
    }, col("4a4672"));
  }
  function art(f) {
    const t = f / 36 * Math.PI * 2;
    move({ x: Math.round(Math.cos(t) * 3) - 5, y: Math.round(-Math.sin(t) * 3) + 2, a: 0.55 + Math.sin(t + 0.8) * 0.11, sx: 0.9, sy: 0.9 }, () => {
      for (let i = -2.5; i <= 2.5; i++) feather(34 + i * 2.2, 34 + i * 6.4, 13 + i * i * 0.2, [FE[0], FE[0], FE[1], FE[2]]);
      for (const i of [-3, 3, -2, 2, -1, 1, 0]) feather(34 + i * 2.3, 34 + i * 6.2, 18 - i * i * 0.55, FE);
      line([[24,34],[29,36],[34,37],[39,36],[44,34]], GR[2]);
      line([[26,39],[30,40],[34,41],[38,40],[42,39]], GR[2]);
      part(() => oval(34, 50, 9, 9, ball(32, 47, 12, 13, CK)));
      part(() => {
        box(25, 43, 19, 6, tube(25, 43, GR), 2);
        line([[27,44],[32,44]], GR[3]);
        line([[26,47],[42,47]], GR[0]);
      });
      oval(30, 54, 1.6, 1.2, WHITE);
      line([[37,57],[41,54],[42,51]], CK[0]);
    });
    rim();
    for (let k = 0; k < 3; k++) {
      const p = ((f + k * 6) % 18) / 18;
      const x = 47 + k * 6 - p * 4, y = 45 + k * 5 + p * 5;
      if (p < 0.75) part(() => line([[x, y], [x + 3, y - 4 * (1 - p)]], FE[2]), FE[0]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    main.fill(0);
    M = [1, 0, 0, 1, 0, 0];
    art(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sport_badminton_birdie_16bit;
},
function(){
const sport_table_tennis_ball_16bit = (() => {
  // 卓球の白球と網　12fps・24コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const copy = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  let M = [1, 0, 0, 1, 0, 0];

  function col(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ramp = s => s.split(" ").map(col);
  const INK = col("251728"), WHITE = col("ffffff");

  function put(x, y, v) {
    if (!v || x < 0 || y < 0 || x >= N || y >= N) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function to(x, y) {
    return [M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]];
  }
  function dot(x, y, c) {
    const p = to(x, y);
    put(Math.round(p[0]), Math.round(p[1]), c);
  }
  // 支点まわりの回転・伸縮・移動
  function move(o, draw) {
    const { x = 0, y = 0, a = 0, sx = 1, sy = 1, px = 34, py = 34 } = o;
    const m = M, c = Math.cos(a), s = Math.sin(a);
    const p = c * sx, q = s * sx, r = -s * sy, t = c * sy;
    const e = px + x - p * px - r * py, f = py + y - q * px - t * py;
    M = [m[0] * p + m[2] * q, m[1] * p + m[3] * q, m[0] * r + m[2] * t, m[1] * r + m[3] * t,
      m[0] * e + m[2] * f + m[4], m[1] * e + m[3] * f + m[5]];
    draw();
    M = m;
  }
  function fill(x0, y0, x1, y1, inside, c) {
    const q = [to(x0, y0), to(x1, y0), to(x0, y1), to(x1, y1)];
    const ax = Math.max(0, Math.floor(Math.min(q[0][0], q[1][0], q[2][0], q[3][0])));
    const ay = Math.max(0, Math.floor(Math.min(q[0][1], q[1][1], q[2][1], q[3][1])));
    const zx = Math.min(N - 1, Math.ceil(Math.max(q[0][0], q[1][0], q[2][0], q[3][0])));
    const zy = Math.min(N - 1, Math.ceil(Math.max(q[0][1], q[1][1], q[2][1], q[3][1])));
    const det = M[0] * M[3] - M[1] * M[2];
    for (let y = ay; y <= zy; y++) {
      for (let x = ax; x <= zx; x++) {
        const dx = x - M[4], dy = y - M[5];
        const u = (M[3] * dx - M[2] * dy) / det, v = (M[0] * dy - M[1] * dx) / det;
        if (inside(u, v)) put(x, y, typeof c === "function" ? c(u, v, x, y) : c);
      }
    }
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    fill(cx - a, cy - b, cx + a, cy + b, (u, v) => ((u - cx) / a) ** 2 + ((v - cy) / b) ** 2 <= 1, c);
  }
  function ring(cx, cy, rx, ry, ix, iy, c, keep) {
    fill(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (u, v) =>
      ((u - cx) / (rx + 0.35)) ** 2 + ((v - cy) / (ry + 0.35)) ** 2 <= 1 &&
      ((u - cx) / ix) ** 2 + ((v - cy) / iy) ** 2 > 1 && (!keep || keep(u, v)), c);
  }
  function box(x, y, w, h, c, r = 0) {
    const x1 = x + w - 1, y1 = y + h - 1;
    fill(x - 0.5, y - 0.5, x1 + 0.5, y1 + 0.5, (u, v) => {
      if (u < x - 0.45 || u > x1 + 0.45 || v < y - 0.45 || v > y1 + 0.45) return false;
      if (!r) return true;
      const du = Math.max(x + r - u, u - x1 + r, 0), dv = Math.max(y + r - v, v - y1 + r, 0);
      return du * du + dv * dv <= (r + 0.35) ** 2;
    }, c);
  }
  function poly(p, c) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]);
      x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    fill(x0 - 0.4, y0 - 0.4, x1 + 0.4, y1 + 0.4, (u, v) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[j][0] - ax, dy = p[j][1] - ay;
        const t = Math.max(0, Math.min(1, ((u - ax) * dx + (v - ay) * dy) / (dx * dx + dy * dy || 1)));
        if ((u - ax - t * dx) ** 2 + (v - ay - t * dy) ** 2 <= 0.16) return true;
        if ((ay > v) !== (p[j][1] > v) && u < ax + (v - ay) * dx / dy) hit = !hit;
      }
      return hit;
    }, c);
  }
  function bar(x0, y0, x1, y1, r0, c, r1 = r0) {
    const R = Math.max(r0, r1) + 0.3, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      const t = Math.max(0, Math.min(1, ((u - x0) * dx + (v - y0) * dy) / L));
      const w = r0 + (r1 - r0) * t + 0.2;
      return (u - x0 - t * dx) ** 2 + (v - y0 - t * dy) ** 2 <= w * w;
    }, c);
  }
  function line(p, c) {
    for (let k = 1; k < p.length; k++) {
      const a = to(p[k - 1][0], p[k - 1][1]), b = to(p[k][0], p[k][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) put(Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c);
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けて重ねる
  function part(draw, edge = INK) {
    cur = layer; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < 0) return;
    for (let y = Math.max(0, by0 - 1); y <= Math.min(N - 1, by1 + 1); y++) {
      for (let x = Math.max(0, bx0 - 1); x <= Math.min(N - 1, bx1 + 1); x++) {
        const i = y * N + x;
        if (layer[i]) main[i] = layer[i];
        else if (edge && ((x > 0 && layer[i - 1]) || (x < N - 1 && layer[i + 1]) || layer[i - N] || layer[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 外周の輪郭をもう1px太らせる
  function rim(c = INK) {
    copy.set(main);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (!copy[i] && ((x > 0 && copy[i - 1]) || (x < N - 1 && copy[i + 1]) || copy[i - N] || copy[i + N])) main[i] = c;
      }
    }
  }
  function pick(r, l, x, y, d = 0) {
    const k = Math.floor(l * r.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 左上光源の球面・直線グラデーション・円柱
  function ball(cx, cy, rx, ry, r, d = 0.6) {
    return (u, v, x, y) => {
      const a = (u - cx) / rx, b = (v - cy) / ry, z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return pick(r, 0.1 + 0.9 * Math.max(0, -0.48 * a - 0.6 * b + 0.64 * z), x, y, d);
    };
  }
  function lin(x0, y0, x1, y1, r, d = 0.6) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (u, v, x, y) => pick(r, 1 - ((u - x0) * dx + (v - y0) * dy) / L, x, y, d);
  }
  function tube(x0, x1, r, d = 0.5) {
    return (u, v, x, y) => {
      const a = (u - x0) / (x1 - x0) * 2 - 1;
      return pick(r, Math.max(0, Math.cos((a + 0.35) * 1.15)), x, y, d);
    };
  }
  function star(x, y, r, c = col("ffe45c")) {
    r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) === r ? c : WHITE;
        dot(x + k, y, v); dot(x, y + k, v);
      }
      if (r > 2) for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + i, y + j, c);
    });
  }
  function wave(f, p, ph = 0) { return Math.sin(f / p * Math.PI * 2 + ph); }
  function ease(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }
  function bump(f, at, len) {
    const t = f - at;
    return t >= 0 && t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0;
  }

  const P = 24;
  const RB = ramp("10246a 1a42ac 2464dc 3c90ff 8ac6ff");
  const WD = ramp("6a3416 9a5424 c87c3a eaaa62 ffd596");
  const BW = ramp("9aa0c2 c6cce4 eceffa ffffff");
  function art(f) {
    const t = f / 24, h = Math.round(4 * t * (1 - t) * 23);
    part(() => {
      for (let x = 13; x <= 55; x += 6) line([[x,33],[x,45]], BW[2]);
      line([[10,39],[58,39]], BW[2]);
    }, col("564f78"));
    part(() => { box(10, 30, 48, 3, BW[3]); line([[10,32],[57,32]], BW[1]); });
    part(() => {
      for (const x of [7, 57]) { box(x, 27, 4, 21, tube(x, x + 3, RB), 1); box(x - 1, 46, 6, 3, RB[1], 1); line([[x+1,28],[x+2,28]], RB[4]); }
    });
    move({ y: f < 3 ? 1 : 0, px: 26, py: 44 }, () => {
      part(() => {
        poly([[33,47],[41,48],[50,53],[46,58],[36,52]], lin(44, 47, 38, 56, WD));
        bar(47, 54.5, 57, 59, 3.4, col("3a3050"));
        for (let k = 0; k < 3; k++) line([[46 + k * 4, 56.5 + k * 1.8],[50 + k * 4, 52.5 + k * 1.8]], col("8a82ac"));
        line([[40,49],[46,52]], WD[4]);
      });
      part(() => oval(25, 47, 18, 10.5, lin(18, 40, 32, 60, WD)));
      part(() => {
        oval(25, 44, 18, 10, ball(19, 40, 26, 17, RB, 0.8));
        line([[9,43],[11,39],[15,37],[22,35]], RB[4]);
        line([[31,53],[38,50],[41,47]], RB[1]);
        oval(25, 45, Math.max(2.5, 8 - h / 5), Math.max(1, 3 - h / 10), RB[1]);
      }, RB[0]);
    });
    rim();
    const squash = f === 0 ? 1.4 : 0, cy = 36 - h + (f === 0 ? 2 : 0);
    part(() => {
      oval(25, cy, 7 + squash, 7 - squash, ball(22.5, cy - 2.5, 10, 10, BW));
      const a = f / 24 * Math.PI * 2 + 0.6;
      line([0, 0.45, 0.9, 1.35].map(k => [25 + Math.cos(a + k) * 4.5, cy + Math.sin(a + k) * 4.5]), col("ff9c32"));
      dot(22, cy - 3, WHITE); dot(23, cy - 3, WHITE); dot(22, cy - 2, WHITE);
    });
    if (f < 3) part(() => {
      for (const s of [-1, 1]) {
        line([[25 + s * (11 + f), 35],[25 + s * (14 + f), 32]], col("ffe45c"));
        line([[25 + s * (12 + f), 39],[25 + s * (16 + f), 39]], col("ffe45c"));
      }
    });
    if (h > 8 && t < 0.4) part(() => { line([[20, cy + 11],[20, cy + 14]], BW[2]); line([[30, cy + 11],[30, cy + 14]], BW[2]); }, BW[0]);
    star(50, 17, 3.2 * bump(f, 9, 9));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    main.fill(0);
    M = [1, 0, 0, 1, 0, 0];
    art(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sport_table_tennis_ball_16bit;
},
function(){
const sport_basket_ring_16bit = (() => {
  // 赤いバスケリング　12fps・36コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const copy = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  let M = [1, 0, 0, 1, 0, 0];

  function col(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ramp = s => s.split(" ").map(col);
  const INK = col("251728"), WHITE = col("ffffff");

  function put(x, y, v) {
    if (!v || x < 0 || y < 0 || x >= N || y >= N) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function to(x, y) {
    return [M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]];
  }
  function dot(x, y, c) {
    const p = to(x, y);
    put(Math.round(p[0]), Math.round(p[1]), c);
  }
  // 支点まわりの回転・伸縮・移動
  function move(o, draw) {
    const { x = 0, y = 0, a = 0, sx = 1, sy = 1, px = 34, py = 34 } = o;
    const m = M, c = Math.cos(a), s = Math.sin(a);
    const p = c * sx, q = s * sx, r = -s * sy, t = c * sy;
    const e = px + x - p * px - r * py, f = py + y - q * px - t * py;
    M = [m[0] * p + m[2] * q, m[1] * p + m[3] * q, m[0] * r + m[2] * t, m[1] * r + m[3] * t,
      m[0] * e + m[2] * f + m[4], m[1] * e + m[3] * f + m[5]];
    draw();
    M = m;
  }
  function fill(x0, y0, x1, y1, inside, c) {
    const q = [to(x0, y0), to(x1, y0), to(x0, y1), to(x1, y1)];
    const ax = Math.max(0, Math.floor(Math.min(q[0][0], q[1][0], q[2][0], q[3][0])));
    const ay = Math.max(0, Math.floor(Math.min(q[0][1], q[1][1], q[2][1], q[3][1])));
    const zx = Math.min(N - 1, Math.ceil(Math.max(q[0][0], q[1][0], q[2][0], q[3][0])));
    const zy = Math.min(N - 1, Math.ceil(Math.max(q[0][1], q[1][1], q[2][1], q[3][1])));
    const det = M[0] * M[3] - M[1] * M[2];
    for (let y = ay; y <= zy; y++) {
      for (let x = ax; x <= zx; x++) {
        const dx = x - M[4], dy = y - M[5];
        const u = (M[3] * dx - M[2] * dy) / det, v = (M[0] * dy - M[1] * dx) / det;
        if (inside(u, v)) put(x, y, typeof c === "function" ? c(u, v, x, y) : c);
      }
    }
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    fill(cx - a, cy - b, cx + a, cy + b, (u, v) => ((u - cx) / a) ** 2 + ((v - cy) / b) ** 2 <= 1, c);
  }
  function ring(cx, cy, rx, ry, ix, iy, c, keep) {
    fill(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (u, v) =>
      ((u - cx) / (rx + 0.35)) ** 2 + ((v - cy) / (ry + 0.35)) ** 2 <= 1 &&
      ((u - cx) / ix) ** 2 + ((v - cy) / iy) ** 2 > 1 && (!keep || keep(u, v)), c);
  }
  function box(x, y, w, h, c, r = 0) {
    const x1 = x + w - 1, y1 = y + h - 1;
    fill(x - 0.5, y - 0.5, x1 + 0.5, y1 + 0.5, (u, v) => {
      if (u < x - 0.45 || u > x1 + 0.45 || v < y - 0.45 || v > y1 + 0.45) return false;
      if (!r) return true;
      const du = Math.max(x + r - u, u - x1 + r, 0), dv = Math.max(y + r - v, v - y1 + r, 0);
      return du * du + dv * dv <= (r + 0.35) ** 2;
    }, c);
  }
  function poly(p, c) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]);
      x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    fill(x0 - 0.4, y0 - 0.4, x1 + 0.4, y1 + 0.4, (u, v) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[j][0] - ax, dy = p[j][1] - ay;
        const t = Math.max(0, Math.min(1, ((u - ax) * dx + (v - ay) * dy) / (dx * dx + dy * dy || 1)));
        if ((u - ax - t * dx) ** 2 + (v - ay - t * dy) ** 2 <= 0.16) return true;
        if ((ay > v) !== (p[j][1] > v) && u < ax + (v - ay) * dx / dy) hit = !hit;
      }
      return hit;
    }, c);
  }
  function bar(x0, y0, x1, y1, r0, c, r1 = r0) {
    const R = Math.max(r0, r1) + 0.3, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      const t = Math.max(0, Math.min(1, ((u - x0) * dx + (v - y0) * dy) / L));
      const w = r0 + (r1 - r0) * t + 0.2;
      return (u - x0 - t * dx) ** 2 + (v - y0 - t * dy) ** 2 <= w * w;
    }, c);
  }
  function line(p, c) {
    for (let k = 1; k < p.length; k++) {
      const a = to(p[k - 1][0], p[k - 1][1]), b = to(p[k][0], p[k][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) put(Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c);
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けて重ねる
  function part(draw, edge = INK) {
    cur = layer; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < 0) return;
    for (let y = Math.max(0, by0 - 1); y <= Math.min(N - 1, by1 + 1); y++) {
      for (let x = Math.max(0, bx0 - 1); x <= Math.min(N - 1, bx1 + 1); x++) {
        const i = y * N + x;
        if (layer[i]) main[i] = layer[i];
        else if (edge && ((x > 0 && layer[i - 1]) || (x < N - 1 && layer[i + 1]) || layer[i - N] || layer[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 外周の輪郭をもう1px太らせる
  function rim(c = INK) {
    copy.set(main);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (!copy[i] && ((x > 0 && copy[i - 1]) || (x < N - 1 && copy[i + 1]) || copy[i - N] || copy[i + N])) main[i] = c;
      }
    }
  }
  function pick(r, l, x, y, d = 0) {
    const k = Math.floor(l * r.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 左上光源の球面・直線グラデーション・円柱
  function ball(cx, cy, rx, ry, r, d = 0.6) {
    return (u, v, x, y) => {
      const a = (u - cx) / rx, b = (v - cy) / ry, z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return pick(r, 0.1 + 0.9 * Math.max(0, -0.48 * a - 0.6 * b + 0.64 * z), x, y, d);
    };
  }
  function lin(x0, y0, x1, y1, r, d = 0.6) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (u, v, x, y) => pick(r, 1 - ((u - x0) * dx + (v - y0) * dy) / L, x, y, d);
  }
  function tube(x0, x1, r, d = 0.5) {
    return (u, v, x, y) => {
      const a = (u - x0) / (x1 - x0) * 2 - 1;
      return pick(r, Math.max(0, Math.cos((a + 0.35) * 1.15)), x, y, d);
    };
  }
  function star(x, y, r, c = col("ffe45c")) {
    r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) === r ? c : WHITE;
        dot(x + k, y, v); dot(x, y + k, v);
      }
      if (r > 2) for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + i, y + j, c);
    });
  }
  function wave(f, p, ph = 0) { return Math.sin(f / p * Math.PI * 2 + ph); }
  function ease(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }
  function bump(f, at, len) {
    const t = f - at;
    return t >= 0 && t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0;
  }

  const P = 36;
  const BD = ramp("b2bcdc d2daf0 ecf1fc ffffff");
  const ST = ramp("3e4266 62688e 8e96ba c2cade");
  const RD = ramp("7c0e22 b81a2c e43436 ff6a52");
  const OR = ramp("9a2c08 d8500c ff7a16 ffac3c ffd87a");
  function hoop(front) {
    ring(34, 41, 17.5, 5.6, 14.6, 3.5, lin(22, 35, 40, 49, [OR[1], OR[2], OR[3]]), (u, v) => front ? v >= 41 : v < 41);
  }
  function art(f) {
    const k = Math.exp(-f / 9), sway = Math.sin(f * Math.PI / 6) * 6 * k, stretch = Math.max(0, Math.sin(f * Math.PI / 12)) * k * 2.4;
    part(() => {
      box(7, 5, 55, 32, lin(12, 2, 42, 46, ST), 3);
      line([[10,6],[58,6]], ST[3]);
    });
    part(() => {
      box(10, 8, 49, 26, lin(22, 2, 42, 42, BD, 0.8), 1);
      line([[13,21],[22,12]], WHITE); line([[13,26],[19,20]], WHITE);
      line([[47,32],[56,23]], WHITE); line([[51,32],[56,27]], WHITE);
    }, ST[0]);
    part(() => {
      box(22, 14, 25, 3, RD[2]); box(22, 14, 3, 19, RD[2]); box(44, 14, 3, 19, RD[1]); box(22, 30, 25, 3, RD[1]);
      line([[23,15],[45,15]], RD[3]);
    }, RD[0]);
    for (const [x, y] of [[9,7],[59,7],[9,34],[59,34]]) { dot(x, y, WHITE); dot(x, y + 1, ST[0]); }
    part(() => { box(27, 32, 15, 5, lin(30, 31, 33, 39, RD), 1); dot(29, 34, OR[4]); dot(39, 34, OR[4]); });
    part(() => hoop(false));
    rim();
    part(() => {
      const rows = [[43, 14.5], [49, 12], [55, 10.5], [60, 9.5]];
      const pt = (r, q) => {
        const d = r / 3;
        return [34 + sway * d ** 1.4 + (q * 2 - 1) * rows[r][1], rows[r][0] + stretch * d + (r === 0 ? Math.sin(q * Math.PI) * 3 : 0)];
      };
      for (let r = 0; r < 3; r++) {
        const odd = r % 2;
        for (let i = 0; i <= 4 - odd; i++) {
          const q = (i + odd * 0.5) / 4;
          for (const n of [q - 0.125, q + 0.125]) if (n >= 0 && n <= 1) line([pt(r, q), pt(r + 1, n)], BD[3]);
        }
      }
      line([pt(3, 0), pt(3, 0.25), pt(3, 0.5), pt(3, 0.75), pt(3, 1)], BD[2]);
    }, col("45426c"));
    part(() => hoop(true));
    line([[20,43],[25,45],[31,46]], OR[4]);
    if (f >= 2 && f < 11) part(() => {
      const s = f < 6 ? 1 : -1;
      line([[34 - s * 17, 50],[34 - s * 20, 53]], BD[3]);
      line([[34 - s * 15, 56],[34 - s * 19, 59]], BD[3]);
    }, ST[0]);
    star(51, 42, 3.6 * bump(f, 16, 11));
    star(17, 13, 2.6 * bump(f, 25, 9));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    main.fill(0);
    M = [1, 0, 0, 1, 0, 0];
    art(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sport_basket_ring_16bit;
},
function(){
const sport_running_medal_16bit = (() => {
  // 銀メダルと青リボン　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const copy = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  let M = [1, 0, 0, 1, 0, 0];

  function col(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ramp = s => s.split(" ").map(col);
  const INK = col("251728"), WHITE = col("ffffff");

  function put(x, y, v) {
    if (!v || x < 0 || y < 0 || x >= N || y >= N) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function to(x, y) {
    return [M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]];
  }
  function dot(x, y, c) {
    const p = to(x, y);
    put(Math.round(p[0]), Math.round(p[1]), c);
  }
  // 支点まわりの回転・伸縮・移動
  function move(o, draw) {
    const { x = 0, y = 0, a = 0, sx = 1, sy = 1, px = 34, py = 34 } = o;
    const m = M, c = Math.cos(a), s = Math.sin(a);
    const p = c * sx, q = s * sx, r = -s * sy, t = c * sy;
    const e = px + x - p * px - r * py, f = py + y - q * px - t * py;
    M = [m[0] * p + m[2] * q, m[1] * p + m[3] * q, m[0] * r + m[2] * t, m[1] * r + m[3] * t,
      m[0] * e + m[2] * f + m[4], m[1] * e + m[3] * f + m[5]];
    draw();
    M = m;
  }
  function fill(x0, y0, x1, y1, inside, c) {
    const q = [to(x0, y0), to(x1, y0), to(x0, y1), to(x1, y1)];
    const ax = Math.max(0, Math.floor(Math.min(q[0][0], q[1][0], q[2][0], q[3][0])));
    const ay = Math.max(0, Math.floor(Math.min(q[0][1], q[1][1], q[2][1], q[3][1])));
    const zx = Math.min(N - 1, Math.ceil(Math.max(q[0][0], q[1][0], q[2][0], q[3][0])));
    const zy = Math.min(N - 1, Math.ceil(Math.max(q[0][1], q[1][1], q[2][1], q[3][1])));
    const det = M[0] * M[3] - M[1] * M[2];
    for (let y = ay; y <= zy; y++) {
      for (let x = ax; x <= zx; x++) {
        const dx = x - M[4], dy = y - M[5];
        const u = (M[3] * dx - M[2] * dy) / det, v = (M[0] * dy - M[1] * dx) / det;
        if (inside(u, v)) put(x, y, typeof c === "function" ? c(u, v, x, y) : c);
      }
    }
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    fill(cx - a, cy - b, cx + a, cy + b, (u, v) => ((u - cx) / a) ** 2 + ((v - cy) / b) ** 2 <= 1, c);
  }
  function ring(cx, cy, rx, ry, ix, iy, c, keep) {
    fill(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (u, v) =>
      ((u - cx) / (rx + 0.35)) ** 2 + ((v - cy) / (ry + 0.35)) ** 2 <= 1 &&
      ((u - cx) / ix) ** 2 + ((v - cy) / iy) ** 2 > 1 && (!keep || keep(u, v)), c);
  }
  function box(x, y, w, h, c, r = 0) {
    const x1 = x + w - 1, y1 = y + h - 1;
    fill(x - 0.5, y - 0.5, x1 + 0.5, y1 + 0.5, (u, v) => {
      if (u < x - 0.45 || u > x1 + 0.45 || v < y - 0.45 || v > y1 + 0.45) return false;
      if (!r) return true;
      const du = Math.max(x + r - u, u - x1 + r, 0), dv = Math.max(y + r - v, v - y1 + r, 0);
      return du * du + dv * dv <= (r + 0.35) ** 2;
    }, c);
  }
  function poly(p, c) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]);
      x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    fill(x0 - 0.4, y0 - 0.4, x1 + 0.4, y1 + 0.4, (u, v) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[j][0] - ax, dy = p[j][1] - ay;
        const t = Math.max(0, Math.min(1, ((u - ax) * dx + (v - ay) * dy) / (dx * dx + dy * dy || 1)));
        if ((u - ax - t * dx) ** 2 + (v - ay - t * dy) ** 2 <= 0.16) return true;
        if ((ay > v) !== (p[j][1] > v) && u < ax + (v - ay) * dx / dy) hit = !hit;
      }
      return hit;
    }, c);
  }
  function bar(x0, y0, x1, y1, r0, c, r1 = r0) {
    const R = Math.max(r0, r1) + 0.3, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      const t = Math.max(0, Math.min(1, ((u - x0) * dx + (v - y0) * dy) / L));
      const w = r0 + (r1 - r0) * t + 0.2;
      return (u - x0 - t * dx) ** 2 + (v - y0 - t * dy) ** 2 <= w * w;
    }, c);
  }
  function line(p, c) {
    for (let k = 1; k < p.length; k++) {
      const a = to(p[k - 1][0], p[k - 1][1]), b = to(p[k][0], p[k][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) put(Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c);
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けて重ねる
  function part(draw, edge = INK) {
    cur = layer; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < 0) return;
    for (let y = Math.max(0, by0 - 1); y <= Math.min(N - 1, by1 + 1); y++) {
      for (let x = Math.max(0, bx0 - 1); x <= Math.min(N - 1, bx1 + 1); x++) {
        const i = y * N + x;
        if (layer[i]) main[i] = layer[i];
        else if (edge && ((x > 0 && layer[i - 1]) || (x < N - 1 && layer[i + 1]) || layer[i - N] || layer[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 外周の輪郭をもう1px太らせる
  function rim(c = INK) {
    copy.set(main);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (!copy[i] && ((x > 0 && copy[i - 1]) || (x < N - 1 && copy[i + 1]) || copy[i - N] || copy[i + N])) main[i] = c;
      }
    }
  }
  function pick(r, l, x, y, d = 0) {
    const k = Math.floor(l * r.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 左上光源の球面・直線グラデーション・円柱
  function ball(cx, cy, rx, ry, r, d = 0.6) {
    return (u, v, x, y) => {
      const a = (u - cx) / rx, b = (v - cy) / ry, z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return pick(r, 0.1 + 0.9 * Math.max(0, -0.48 * a - 0.6 * b + 0.64 * z), x, y, d);
    };
  }
  function lin(x0, y0, x1, y1, r, d = 0.6) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (u, v, x, y) => pick(r, 1 - ((u - x0) * dx + (v - y0) * dy) / L, x, y, d);
  }
  function tube(x0, x1, r, d = 0.5) {
    return (u, v, x, y) => {
      const a = (u - x0) / (x1 - x0) * 2 - 1;
      return pick(r, Math.max(0, Math.cos((a + 0.35) * 1.15)), x, y, d);
    };
  }
  function star(x, y, r, c = col("ffe45c")) {
    r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) === r ? c : WHITE;
        dot(x + k, y, v); dot(x, y + k, v);
      }
      if (r > 2) for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + i, y + j, c);
    });
  }
  function wave(f, p, ph = 0) { return Math.sin(f / p * Math.PI * 2 + ph); }
  function ease(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }
  function bump(f, at, len) {
    const t = f - at;
    return t >= 0 && t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0;
  }

  const P = 48;
  const BU = ramp("101e58 18348c 2250c4 2f76ee 6aaeff b4dcff");
  const SV = ramp("474a68 6c7090 969db9 c0c6da e4e8f4 ffffff");
  const BD2 = col("b4dcff");
  function art(f) {
    const s = wave(f, 48), jx = 34 + s * 3.5;
    part(() => {
      poly([[44,6],[57,6],[jx+6,29],[jx-2,31]], lin(44, 6, 62, 30, [BU[0], BU[1], BU[2]]));
      line([[50,7],[jx+2,29]], BD2); line([[51,7],[jx+3,29]], WHITE); line([[52,7],[jx+4,29]], BD2);
    });
    part(() => {
      poly([[11,6],[24,6],[jx+3,31],[jx-6,29]], lin(10, 4, 38, 28, [BU[1], BU[2], BU[3], BU[4]]));
      line([[16,7],[jx-3,29]], BD2); line([[17,7],[jx-2,29]], WHITE); line([[18,7],[jx-1,29]], WHITE);
      line([[12,7],[jx-6,28]], BU[5]);
    });
    move({ x: s * 3.5, a: -s * 0.12, px: 34, py: 29 }, () => {
      part(() => { box(28, 27, 13, 5, lin(28, 26, 38, 33, SV), 2); line([[30,28],[38,28]], SV[5]); });
      part(() => {
        oval(34, 46, 16, 15.5, lin(22, 33, 46, 59, SV));
        oval(34, 46, 13, 12.6, lin(44, 57, 24, 35, [SV[1], SV[2], SV[3], SV[4]]));
        oval(34, 46, 11, 10.6, ball(31, 42, 18, 18, [SV[1], SV[2], SV[3], SV[4], SV[5]]));
        for (let k = 0; k < 12; k++) {
          const a = k * Math.PI / 6 + 0.26;
          dot(34 + Math.cos(a) * 14.4, 46 + Math.sin(a) * 14, k > 5 && k < 11 ? WHITE : SV[1]);
        }
        const star5 = (dx, dy) => Array.from({ length: 10 }, (_, i) => {
          const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 3.6 : 8.4;
          return [34 + dx + Math.cos(a) * r, 46.5 + dy + Math.sin(a) * r];
        });
        poly(star5(1, 1), SV[0]);
        poly(star5(0, 0), lin(29, 40, 40, 54, [SV[2], SV[3], SV[5], SV[5]], 0.4));
        line([[34,39],[34,46],[28,44]], WHITE);
        line([[34,46],[39,52]], SV[2]); line([[34,46],[41,44]], SV[3]);
        const sweep = f >= 8 && f < 26 ? 52 + (f - 8) * 3.4 : -99;
        oval(34, 46, 15.4, 15, (u, v) => {
          const d = Math.abs(u + v - sweep);
          return d < 2 ? WHITE : d < 3.6 ? SV[4] : 0;
        });
      });
      part(() => ring(34, 31, 3.4, 3, 1.5, 1.2, SV[4]), SV[0]);
    });
    rim();
    star(53, 35, 3.6 * bump(f, 4, 12));
    star(13, 49, 3.2 * bump(f, 27, 12));
    star(52, 59, 2.4 * bump(f, 38, 9));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    main.fill(0);
    M = [1, 0, 0, 1, 0, 0];
    art(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sport_running_medal_16bit;
},
function(){
const sport_water_bottle_sport_16bit = (() => {
  // スポーツスクイズ瓶　12fps・24コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const copy = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  let M = [1, 0, 0, 1, 0, 0];

  function col(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ramp = s => s.split(" ").map(col);
  const INK = col("251728"), WHITE = col("ffffff");

  function put(x, y, v) {
    if (!v || x < 0 || y < 0 || x >= N || y >= N) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function to(x, y) {
    return [M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]];
  }
  function dot(x, y, c) {
    const p = to(x, y);
    put(Math.round(p[0]), Math.round(p[1]), c);
  }
  // 支点まわりの回転・伸縮・移動
  function move(o, draw) {
    const { x = 0, y = 0, a = 0, sx = 1, sy = 1, px = 34, py = 34 } = o;
    const m = M, c = Math.cos(a), s = Math.sin(a);
    const p = c * sx, q = s * sx, r = -s * sy, t = c * sy;
    const e = px + x - p * px - r * py, f = py + y - q * px - t * py;
    M = [m[0] * p + m[2] * q, m[1] * p + m[3] * q, m[0] * r + m[2] * t, m[1] * r + m[3] * t,
      m[0] * e + m[2] * f + m[4], m[1] * e + m[3] * f + m[5]];
    draw();
    M = m;
  }
  function fill(x0, y0, x1, y1, inside, c) {
    const q = [to(x0, y0), to(x1, y0), to(x0, y1), to(x1, y1)];
    const ax = Math.max(0, Math.floor(Math.min(q[0][0], q[1][0], q[2][0], q[3][0])));
    const ay = Math.max(0, Math.floor(Math.min(q[0][1], q[1][1], q[2][1], q[3][1])));
    const zx = Math.min(N - 1, Math.ceil(Math.max(q[0][0], q[1][0], q[2][0], q[3][0])));
    const zy = Math.min(N - 1, Math.ceil(Math.max(q[0][1], q[1][1], q[2][1], q[3][1])));
    const det = M[0] * M[3] - M[1] * M[2];
    for (let y = ay; y <= zy; y++) {
      for (let x = ax; x <= zx; x++) {
        const dx = x - M[4], dy = y - M[5];
        const u = (M[3] * dx - M[2] * dy) / det, v = (M[0] * dy - M[1] * dx) / det;
        if (inside(u, v)) put(x, y, typeof c === "function" ? c(u, v, x, y) : c);
      }
    }
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    fill(cx - a, cy - b, cx + a, cy + b, (u, v) => ((u - cx) / a) ** 2 + ((v - cy) / b) ** 2 <= 1, c);
  }
  function ring(cx, cy, rx, ry, ix, iy, c, keep) {
    fill(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (u, v) =>
      ((u - cx) / (rx + 0.35)) ** 2 + ((v - cy) / (ry + 0.35)) ** 2 <= 1 &&
      ((u - cx) / ix) ** 2 + ((v - cy) / iy) ** 2 > 1 && (!keep || keep(u, v)), c);
  }
  function box(x, y, w, h, c, r = 0) {
    const x1 = x + w - 1, y1 = y + h - 1;
    fill(x - 0.5, y - 0.5, x1 + 0.5, y1 + 0.5, (u, v) => {
      if (u < x - 0.45 || u > x1 + 0.45 || v < y - 0.45 || v > y1 + 0.45) return false;
      if (!r) return true;
      const du = Math.max(x + r - u, u - x1 + r, 0), dv = Math.max(y + r - v, v - y1 + r, 0);
      return du * du + dv * dv <= (r + 0.35) ** 2;
    }, c);
  }
  function poly(p, c) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]);
      x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    fill(x0 - 0.4, y0 - 0.4, x1 + 0.4, y1 + 0.4, (u, v) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[j][0] - ax, dy = p[j][1] - ay;
        const t = Math.max(0, Math.min(1, ((u - ax) * dx + (v - ay) * dy) / (dx * dx + dy * dy || 1)));
        if ((u - ax - t * dx) ** 2 + (v - ay - t * dy) ** 2 <= 0.16) return true;
        if ((ay > v) !== (p[j][1] > v) && u < ax + (v - ay) * dx / dy) hit = !hit;
      }
      return hit;
    }, c);
  }
  function bar(x0, y0, x1, y1, r0, c, r1 = r0) {
    const R = Math.max(r0, r1) + 0.3, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      const t = Math.max(0, Math.min(1, ((u - x0) * dx + (v - y0) * dy) / L));
      const w = r0 + (r1 - r0) * t + 0.2;
      return (u - x0 - t * dx) ** 2 + (v - y0 - t * dy) ** 2 <= w * w;
    }, c);
  }
  function line(p, c) {
    for (let k = 1; k < p.length; k++) {
      const a = to(p[k - 1][0], p[k - 1][1]), b = to(p[k][0], p[k][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) put(Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c);
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けて重ねる
  function part(draw, edge = INK) {
    cur = layer; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < 0) return;
    for (let y = Math.max(0, by0 - 1); y <= Math.min(N - 1, by1 + 1); y++) {
      for (let x = Math.max(0, bx0 - 1); x <= Math.min(N - 1, bx1 + 1); x++) {
        const i = y * N + x;
        if (layer[i]) main[i] = layer[i];
        else if (edge && ((x > 0 && layer[i - 1]) || (x < N - 1 && layer[i + 1]) || layer[i - N] || layer[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 外周の輪郭をもう1px太らせる
  function rim(c = INK) {
    copy.set(main);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (!copy[i] && ((x > 0 && copy[i - 1]) || (x < N - 1 && copy[i + 1]) || copy[i - N] || copy[i + N])) main[i] = c;
      }
    }
  }
  function pick(r, l, x, y, d = 0) {
    const k = Math.floor(l * r.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 左上光源の球面・直線グラデーション・円柱
  function ball(cx, cy, rx, ry, r, d = 0.6) {
    return (u, v, x, y) => {
      const a = (u - cx) / rx, b = (v - cy) / ry, z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return pick(r, 0.1 + 0.9 * Math.max(0, -0.48 * a - 0.6 * b + 0.64 * z), x, y, d);
    };
  }
  function lin(x0, y0, x1, y1, r, d = 0.6) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (u, v, x, y) => pick(r, 1 - ((u - x0) * dx + (v - y0) * dy) / L, x, y, d);
  }
  function tube(x0, x1, r, d = 0.5) {
    return (u, v, x, y) => {
      const a = (u - x0) / (x1 - x0) * 2 - 1;
      return pick(r, Math.max(0, Math.cos((a + 0.35) * 1.15)), x, y, d);
    };
  }
  function star(x, y, r, c = col("ffe45c")) {
    r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) === r ? c : WHITE;
        dot(x + k, y, v); dot(x, y + k, v);
      }
      if (r > 2) for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + i, y + j, c);
    });
  }
  function wave(f, p, ph = 0) { return Math.sin(f / p * Math.PI * 2 + ph); }
  function ease(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }
  function bump(f, at, len) {
    const t = f - at;
    return t >= 0 && t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0;
  }

  const P = 24;
  const BU = ramp("0e2862 144490 1b66c6 2a90ee 55bcff b8eaff");
  const WH = ramp("8e98bc bcc5e0 e4e9f7 ffffff");
  const BODY = [[26,20],[38,20],[44,24],[46,29],[46,34],[43,38],[42,42],[43,46],[46,50],[46,57],[43,61],[21,61],[18,57],[18,50],[21,46],[22,42],[21,38],[18,34],[18,29],[20,24]];
  function drop(x, y, s) {
    part(() => {
      poly([[x - s, y - 0.5], [x, y - s * 2.3], [x + s, y - 0.5]], BU[4]);
      oval(x, y, s, s, ball(x - 0.5, y - 0.5, s + 1, s + 1, [BU[3], BU[4], BU[5]]));
      dot(x - 1, y - 1, WHITE);
    }, BU[0]);
  }
  function art(f) {
    const lift = Math.round(Math.max(0, wave(f, 24)) * 3), land = f >= 12 && f < 15;
    move({ y: -lift, sx: land ? 1.05 : 1, sy: land ? 0.96 : 1, px: 32, py: 61 }, () => {
      part(() => {
        poly(BODY, tube(18, 46, BU.slice(0, 5), 0.7));
        for (const y of [38, 41, 44]) { line([[23,y],[41,y]], BU[0]); line([[23,y+1],[33,y+1]], BU[4]); }
        poly([[18,52],[23,50],[30,53],[38,50],[46,52],[46,56],[38,54],[30,57],[23,54],[18,56]], tube(18, 46, WH));
        line([[18,58],[24,56],[30,59],[38,56],[46,58]], BU[4]);
        line([[21,27],[21,34]], BU[5]); line([[22,26],[22,32]], WHITE); dot(22, 34, WHITE);
        line([[21,49],[21,49]], WHITE); line([[25,22],[37,22]], BU[4]);
        line([[42,27],[43,33]], BU[3]);
      });
      part(() => {
        box(23, 15, 19, 6, tube(23, 41, WH), 1);
        for (let x = 26; x <= 38; x += 3) line([[x,16],[x,19]], WH[1]);
        line([[25,15],[32,15]], WHITE);
      });
      part(() => { poly([[29,11],[35,11],[38,14],[26,14]], tube(26, 38, WH)); });
      part(() => { box(29, 8, 7, 4, tube(29, 35, BU), 1); line([[31,8],[32,8]], BU[5]); });
    });
    rim();
    [[54, 22, 2.6, 0], [54, 42, 2.2, 9], [11, 33, 2.4, 16]].forEach(([x, y, s, ph]) => {
      const t = (f + ph) % 24;
      if (t < 20) drop(x, y + Math.round(t / 4), t < 3 ? s - 1 : s);
    });
    star(27 , 26 - lift, 3 * bump(f, 3, 8));
    star(12, 15, 3.4 * bump(f, 11, 10));
    star(53, 55, 2.6 * bump(f, 17, 7));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    main.fill(0);
    M = [1, 0, 0, 1, 0, 0];
    art(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sport_water_bottle_sport_16bit;
},
function(){
const sport_gym_barbell_16bit = (() => {
  // 黒いバーベル　12fps・36コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const copy = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  let M = [1, 0, 0, 1, 0, 0];

  function col(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ramp = s => s.split(" ").map(col);
  const INK = col("251728"), WHITE = col("ffffff");

  function put(x, y, v) {
    if (!v || x < 0 || y < 0 || x >= N || y >= N) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function to(x, y) {
    return [M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]];
  }
  function dot(x, y, c) {
    const p = to(x, y);
    put(Math.round(p[0]), Math.round(p[1]), c);
  }
  // 支点まわりの回転・伸縮・移動
  function move(o, draw) {
    const { x = 0, y = 0, a = 0, sx = 1, sy = 1, px = 34, py = 34 } = o;
    const m = M, c = Math.cos(a), s = Math.sin(a);
    const p = c * sx, q = s * sx, r = -s * sy, t = c * sy;
    const e = px + x - p * px - r * py, f = py + y - q * px - t * py;
    M = [m[0] * p + m[2] * q, m[1] * p + m[3] * q, m[0] * r + m[2] * t, m[1] * r + m[3] * t,
      m[0] * e + m[2] * f + m[4], m[1] * e + m[3] * f + m[5]];
    draw();
    M = m;
  }
  function fill(x0, y0, x1, y1, inside, c) {
    const q = [to(x0, y0), to(x1, y0), to(x0, y1), to(x1, y1)];
    const ax = Math.max(0, Math.floor(Math.min(q[0][0], q[1][0], q[2][0], q[3][0])));
    const ay = Math.max(0, Math.floor(Math.min(q[0][1], q[1][1], q[2][1], q[3][1])));
    const zx = Math.min(N - 1, Math.ceil(Math.max(q[0][0], q[1][0], q[2][0], q[3][0])));
    const zy = Math.min(N - 1, Math.ceil(Math.max(q[0][1], q[1][1], q[2][1], q[3][1])));
    const det = M[0] * M[3] - M[1] * M[2];
    for (let y = ay; y <= zy; y++) {
      for (let x = ax; x <= zx; x++) {
        const dx = x - M[4], dy = y - M[5];
        const u = (M[3] * dx - M[2] * dy) / det, v = (M[0] * dy - M[1] * dx) / det;
        if (inside(u, v)) put(x, y, typeof c === "function" ? c(u, v, x, y) : c);
      }
    }
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    fill(cx - a, cy - b, cx + a, cy + b, (u, v) => ((u - cx) / a) ** 2 + ((v - cy) / b) ** 2 <= 1, c);
  }
  function ring(cx, cy, rx, ry, ix, iy, c, keep) {
    fill(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (u, v) =>
      ((u - cx) / (rx + 0.35)) ** 2 + ((v - cy) / (ry + 0.35)) ** 2 <= 1 &&
      ((u - cx) / ix) ** 2 + ((v - cy) / iy) ** 2 > 1 && (!keep || keep(u, v)), c);
  }
  function box(x, y, w, h, c, r = 0) {
    const x1 = x + w - 1, y1 = y + h - 1;
    fill(x - 0.5, y - 0.5, x1 + 0.5, y1 + 0.5, (u, v) => {
      if (u < x - 0.45 || u > x1 + 0.45 || v < y - 0.45 || v > y1 + 0.45) return false;
      if (!r) return true;
      const du = Math.max(x + r - u, u - x1 + r, 0), dv = Math.max(y + r - v, v - y1 + r, 0);
      return du * du + dv * dv <= (r + 0.35) ** 2;
    }, c);
  }
  function poly(p, c) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]);
      x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    fill(x0 - 0.4, y0 - 0.4, x1 + 0.4, y1 + 0.4, (u, v) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[j][0] - ax, dy = p[j][1] - ay;
        const t = Math.max(0, Math.min(1, ((u - ax) * dx + (v - ay) * dy) / (dx * dx + dy * dy || 1)));
        if ((u - ax - t * dx) ** 2 + (v - ay - t * dy) ** 2 <= 0.16) return true;
        if ((ay > v) !== (p[j][1] > v) && u < ax + (v - ay) * dx / dy) hit = !hit;
      }
      return hit;
    }, c);
  }
  function bar(x0, y0, x1, y1, r0, c, r1 = r0) {
    const R = Math.max(r0, r1) + 0.3, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      const t = Math.max(0, Math.min(1, ((u - x0) * dx + (v - y0) * dy) / L));
      const w = r0 + (r1 - r0) * t + 0.2;
      return (u - x0 - t * dx) ** 2 + (v - y0 - t * dy) ** 2 <= w * w;
    }, c);
  }
  function line(p, c) {
    for (let k = 1; k < p.length; k++) {
      const a = to(p[k - 1][0], p[k - 1][1]), b = to(p[k][0], p[k][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) put(Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c);
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けて重ねる
  function part(draw, edge = INK) {
    cur = layer; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < 0) return;
    for (let y = Math.max(0, by0 - 1); y <= Math.min(N - 1, by1 + 1); y++) {
      for (let x = Math.max(0, bx0 - 1); x <= Math.min(N - 1, bx1 + 1); x++) {
        const i = y * N + x;
        if (layer[i]) main[i] = layer[i];
        else if (edge && ((x > 0 && layer[i - 1]) || (x < N - 1 && layer[i + 1]) || layer[i - N] || layer[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 外周の輪郭をもう1px太らせる
  function rim(c = INK) {
    copy.set(main);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (!copy[i] && ((x > 0 && copy[i - 1]) || (x < N - 1 && copy[i + 1]) || copy[i - N] || copy[i + N])) main[i] = c;
      }
    }
  }
  function pick(r, l, x, y, d = 0) {
    const k = Math.floor(l * r.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 左上光源の球面・直線グラデーション・円柱
  function ball(cx, cy, rx, ry, r, d = 0.6) {
    return (u, v, x, y) => {
      const a = (u - cx) / rx, b = (v - cy) / ry, z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return pick(r, 0.1 + 0.9 * Math.max(0, -0.48 * a - 0.6 * b + 0.64 * z), x, y, d);
    };
  }
  function lin(x0, y0, x1, y1, r, d = 0.6) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (u, v, x, y) => pick(r, 1 - ((u - x0) * dx + (v - y0) * dy) / L, x, y, d);
  }
  function tube(x0, x1, r, d = 0.5) {
    return (u, v, x, y) => {
      const a = (u - x0) / (x1 - x0) * 2 - 1;
      return pick(r, Math.max(0, Math.cos((a + 0.35) * 1.15)), x, y, d);
    };
  }
  function star(x, y, r, c = col("ffe45c")) {
    r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) === r ? c : WHITE;
        dot(x + k, y, v); dot(x, y + k, v);
      }
      if (r > 2) for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + i, y + j, c);
    });
  }
  function wave(f, p, ph = 0) { return Math.sin(f / p * Math.PI * 2 + ph); }
  function ease(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }
  function bump(f, at, len) {
    const t = f - at;
    return t >= 0 && t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0;
  }

  const P = 36;
  const PL = ramp("15101e 251e34 3a3252 585276 8480a6 b4b2d2");
  const SV = ramp("4c5070 787e9e a6aec8 d2d8ea ffffff");
  function plate(x, y, w, h) {
    const top = y - (h >> 1);
    part(() => {
      box(x, top, w, h, (u, v, sx, sy) => pick(PL, (u < x + w * 0.5 ? 0.54 : 0.34) - (v - y) / h * 0.5, sx, sy, 0.9), 3);
      line([[x + 1, top + 3], [x + 1, top + h - 5]], PL[4]);
      line([[x + 2, top + 1], [x + w - 3, top + 1]], PL[5]);
      line([[x + w - 2, top + 3], [x + w - 2, top + h - 4]], PL[0]);
      dot(x + 1, top + 4, WHITE); dot(x + 1, top + 5, WHITE);
    }, col("0c0814"));
  }
  function art(f) {
    let y = 40;
    if (f >= 6 && f < 14) y = 40 - 14 * ease((f - 5) / 9);
    else if (f >= 14 && f < 24) y = 26;
    else if (f >= 24 && f < 32) y = 26 + 14 * ease((f - 23) / 9);
    y = Math.round(y);
    const bend = (f >= 6 && f < 11) || (f >= 32 && f < 34) ? 1 : f >= 14 && f < 17 ? -1 : 0;
    const e = y + bend;
    part(() => {
      const steel = lin(34, y - 3, 34, y + 3, SV, 0);
      poly([[7,e-2],[22,y-2],[45,y-2],[60,e-2],[60,e+1],[45,y+1],[22,y+1],[7,e+1]], steel);
      for (let x = 28; x <= 39; x += 2) { dot(x, y, SV[1]); dot(x + 1, y - 1, SV[1]); }
    });
    part(() => { for (const x of [6, 58]) box(x, e - 3, 4, 7, lin(x, e - 4, x + 3, e + 5, SV), 1); });
    plate(10, e, 4, 26); plate(54, e, 4, 26);
    plate(14, e, 6, 38); plate(48, e, 6, 38);
    for (const x of [20, 45]) part(() => {
      box(x, y - 5, 3, 11, lin(x - 1, y - 6, x + 3, y + 7, SV), 1);
      line([[x + 1, y - 3], [x + 1, y + 2]], SV[4]);
    });
    rim();
    if (f >= 7 && f < 13) part(() => {
      for (const x of [12, 17, 51, 56]) line([[x, y + 22], [x, y + 25 - (f > 10 ? 2 : 0)]], col("ffe45c"));
    });
    if (f >= 15 && f < 23) {
      const k = (f - 15) % 4 < 2 ? 0 : 1;
      part(() => {
        line([[34, y - 10 - k], [34, y - 15 - k]], col("ffe45c"));
        line([[30 - k, y - 9], [27 - k, y - 13]], col("ffe45c"));
        line([[38 + k, y - 9], [41 + k, y - 13]], col("ffe45c"));
      });
    }
    star(34, 55, 3 * bump(f, 16, 8));
    star(56, 14, 2.8 * bump(f, 0, 7));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    main.fill(0);
    M = [1, 0, 0, 1, 0, 0];
    art(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sport_gym_barbell_16bit;
},
function(){
const toy_plush_panda_16bit = (() => {
  // パンダぬいぐるみ　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const copy = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  let M = [1, 0, 0, 1, 0, 0];

  function col(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ramp = s => s.split(" ").map(col);
  const INK = col("251728"), WHITE = col("ffffff");

  function put(x, y, v) {
    if (!v || x < 0 || y < 0 || x >= N || y >= N) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function to(x, y) {
    return [M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]];
  }
  function dot(x, y, c) {
    const p = to(x, y);
    put(Math.round(p[0]), Math.round(p[1]), c);
  }
  // 支点まわりの回転・伸縮・移動
  function move(o, draw) {
    const { x = 0, y = 0, a = 0, sx = 1, sy = 1, px = 34, py = 34 } = o;
    const m = M, c = Math.cos(a), s = Math.sin(a);
    const p = c * sx, q = s * sx, r = -s * sy, t = c * sy;
    const e = px + x - p * px - r * py, f = py + y - q * px - t * py;
    M = [m[0] * p + m[2] * q, m[1] * p + m[3] * q, m[0] * r + m[2] * t, m[1] * r + m[3] * t,
      m[0] * e + m[2] * f + m[4], m[1] * e + m[3] * f + m[5]];
    draw();
    M = m;
  }
  function fill(x0, y0, x1, y1, inside, c) {
    const q = [to(x0, y0), to(x1, y0), to(x0, y1), to(x1, y1)];
    const ax = Math.max(0, Math.floor(Math.min(q[0][0], q[1][0], q[2][0], q[3][0])));
    const ay = Math.max(0, Math.floor(Math.min(q[0][1], q[1][1], q[2][1], q[3][1])));
    const zx = Math.min(N - 1, Math.ceil(Math.max(q[0][0], q[1][0], q[2][0], q[3][0])));
    const zy = Math.min(N - 1, Math.ceil(Math.max(q[0][1], q[1][1], q[2][1], q[3][1])));
    const det = M[0] * M[3] - M[1] * M[2];
    for (let y = ay; y <= zy; y++) {
      for (let x = ax; x <= zx; x++) {
        const dx = x - M[4], dy = y - M[5];
        const u = (M[3] * dx - M[2] * dy) / det, v = (M[0] * dy - M[1] * dx) / det;
        if (inside(u, v)) put(x, y, typeof c === "function" ? c(u, v, x, y) : c);
      }
    }
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    fill(cx - a, cy - b, cx + a, cy + b, (u, v) => ((u - cx) / a) ** 2 + ((v - cy) / b) ** 2 <= 1, c);
  }
  function ring(cx, cy, rx, ry, ix, iy, c, keep) {
    fill(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (u, v) =>
      ((u - cx) / (rx + 0.35)) ** 2 + ((v - cy) / (ry + 0.35)) ** 2 <= 1 &&
      ((u - cx) / ix) ** 2 + ((v - cy) / iy) ** 2 > 1 && (!keep || keep(u, v)), c);
  }
  function box(x, y, w, h, c, r = 0) {
    const x1 = x + w - 1, y1 = y + h - 1;
    fill(x - 0.5, y - 0.5, x1 + 0.5, y1 + 0.5, (u, v) => {
      if (u < x - 0.45 || u > x1 + 0.45 || v < y - 0.45 || v > y1 + 0.45) return false;
      if (!r) return true;
      const du = Math.max(x + r - u, u - x1 + r, 0), dv = Math.max(y + r - v, v - y1 + r, 0);
      return du * du + dv * dv <= (r + 0.35) ** 2;
    }, c);
  }
  function poly(p, c) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]);
      x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    fill(x0 - 0.4, y0 - 0.4, x1 + 0.4, y1 + 0.4, (u, v) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[j][0] - ax, dy = p[j][1] - ay;
        const t = Math.max(0, Math.min(1, ((u - ax) * dx + (v - ay) * dy) / (dx * dx + dy * dy || 1)));
        if ((u - ax - t * dx) ** 2 + (v - ay - t * dy) ** 2 <= 0.16) return true;
        if ((ay > v) !== (p[j][1] > v) && u < ax + (v - ay) * dx / dy) hit = !hit;
      }
      return hit;
    }, c);
  }
  function bar(x0, y0, x1, y1, r0, c, r1 = r0) {
    const R = Math.max(r0, r1) + 0.3, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      const t = Math.max(0, Math.min(1, ((u - x0) * dx + (v - y0) * dy) / L));
      const w = r0 + (r1 - r0) * t + 0.2;
      return (u - x0 - t * dx) ** 2 + (v - y0 - t * dy) ** 2 <= w * w;
    }, c);
  }
  function line(p, c) {
    for (let k = 1; k < p.length; k++) {
      const a = to(p[k - 1][0], p[k - 1][1]), b = to(p[k][0], p[k][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) put(Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c);
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けて重ねる
  function part(draw, edge = INK) {
    cur = layer; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < 0) return;
    for (let y = Math.max(0, by0 - 1); y <= Math.min(N - 1, by1 + 1); y++) {
      for (let x = Math.max(0, bx0 - 1); x <= Math.min(N - 1, bx1 + 1); x++) {
        const i = y * N + x;
        if (layer[i]) main[i] = layer[i];
        else if (edge && ((x > 0 && layer[i - 1]) || (x < N - 1 && layer[i + 1]) || layer[i - N] || layer[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 外周の輪郭をもう1px太らせる
  function rim(c = INK) {
    copy.set(main);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (!copy[i] && ((x > 0 && copy[i - 1]) || (x < N - 1 && copy[i + 1]) || copy[i - N] || copy[i + N])) main[i] = c;
      }
    }
  }
  function pick(r, l, x, y, d = 0) {
    const k = Math.floor(l * r.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 左上光源の球面・直線グラデーション・円柱
  function ball(cx, cy, rx, ry, r, d = 0.6) {
    return (u, v, x, y) => {
      const a = (u - cx) / rx, b = (v - cy) / ry, z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return pick(r, 0.1 + 0.9 * Math.max(0, -0.48 * a - 0.6 * b + 0.64 * z), x, y, d);
    };
  }
  function lin(x0, y0, x1, y1, r, d = 0.6) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (u, v, x, y) => pick(r, 1 - ((u - x0) * dx + (v - y0) * dy) / L, x, y, d);
  }
  function tube(x0, x1, r, d = 0.5) {
    return (u, v, x, y) => {
      const a = (u - x0) / (x1 - x0) * 2 - 1;
      return pick(r, Math.max(0, Math.cos((a + 0.35) * 1.15)), x, y, d);
    };
  }
  function star(x, y, r, c = col("ffe45c")) {
    r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) === r ? c : WHITE;
        dot(x + k, y, v); dot(x, y + k, v);
      }
      if (r > 2) for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + i, y + j, c);
    });
  }
  function wave(f, p, ph = 0) { return Math.sin(f / p * Math.PI * 2 + ph); }
  function ease(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }
  function bump(f, at, len) {
    const t = f - at;
    return t >= 0 && t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0;
  }

  const P = 48;
  const WH = ramp("a49cc0 c8c2dc e8e5f2 fbfaff ffffff");
  const BK = ramp("1a1322 2a2136 3e3350 574a70");
  const RD = ramp("861030 c21c3c ee3c4c ff7a78");
  const PK = col("ff9cb4"), PD = col("c79ab8");
  function art(f) {
    const tilt = wave(f, 48) * 0.1, wv = wave(f, 12);
    part(() => {
      oval(34, 46, 14, 10, ball(30, 42, 20, 16, WH));
      for (let y = 51; y <= 54; y += 2) dot(34, y, WH[0]);
    });
    for (const s of [-1, 1]) {
      const x = 34 + s * 11;
      part(() => oval(x, 54, 8.5, 6.2, ball(x - 2, 51, 11, 9, BK)));
      part(() => oval(x + s, 55, 3.6, 3, PD), BK[0]);
      for (const d of [-3, 0, 3]) dot(x + s + d, 50 + (d ? 1 : 0), PD);
    }
    for (const s of [-1, 1]) {
      const a = 0.25 + wv * 0.4;
      const hx = 34 + s * (12 + Math.cos(a) * 11), hy = 43 - Math.sin(a) * 11;
      part(() => bar(34 + s * 11, 43, hx, hy, 3.6, ball(hx - 2, hy - 3, 13, 10, BK), 4.6));
      part(() => oval(hx + s * 0.5, hy, 1.8, 1.8, PD), BK[0]);
    }
    move({ a: tilt, px: 34, py: 40 }, () => {
      for (const x of [20, 48]) part(() => { oval(x, 14, 6, 6, ball(x - 2, 11, 9, 9, BK)); oval(x, 15, 2.6, 2.6, BK[0]); });
      part(() => {
        const fur = ball(29, 22, 25, 22, WH, 0.7);
        oval(34, 27, 18, 15, fur);
        oval(18, 33, 3, 3, fur); oval(50, 33, 3, 3, fur);
        poly([[30,14],[32,10],[34,12],[37,9],[38,14]], WH[3]);
      });
      for (let y = 15; y <= 19; y += 2) dot(34, y, WH[1]);
      move({ a: 0.6, px: 26, py: 27 }, () => oval(26, 27, 4.6, 6.4, ball(24, 23, 9, 11, BK)));
      move({ a: -0.6, px: 42, py: 27 }, () => oval(42, 27, 4.6, 6.4, ball(40, 23, 9, 11, BK)));
      for (const x of [27, 41]) {
        if (f >= 30 && f < 33) line([[x - 2, 26], [x, 27], [x + 2, 26]], WH[3]);
        else {
          oval(x, 26, 1.6, 2, INK);
          box(x - 1, 24, 2, 2, WHITE);
          dot(x + 1, 27, col("b4a6d4"));
        }
      }
      part(() => { poly([[31,31],[37,31],[34,34]], BK[1]); }, BK[0]);
      dot(33, 31, WH[1]);
      line([[34,34],[34,36],[32,37],[30,36]], INK);
      line([[34,36],[36,37],[38,36]], INK);
      oval(21, 33, 2.6, 1.3, PK); oval(47, 33, 2.6, 1.3, PK);
    });
    part(() => {
      poly([[32,43],[27,50],[31,50],[35,45]], RD[1]);
      poly([[36,43],[41,50],[37,50],[33,45]], RD[2]);
      poly([[34,42],[25,39],[24,47]], lin(24, 38, 33, 48, RD));
      poly([[34,42],[43,39],[44,47]], lin(35, 38, 45, 48, RD));
      line([[26,41],[30,42]], RD[3]); line([[38,42],[42,41]], RD[3]);
    });
    part(() => { oval(34, 43, 3, 2.8, ball(33, 42, 5, 5, RD)); dot(33, 42, WHITE); }, RD[0]);
    rim();
    star(58, 16, 3.4 * bump(f, 8, 12));
    star(9, 18, 3 * bump(f, 30, 12));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    main.fill(0);
    M = [1, 0, 0, 1, 0, 0];
    art(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return toy_plush_panda_16bit;
},
function(){
const toy_plush_penguin_16bit = (() => {
  // ペンギンぬいぐるみ　12fps・32コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const copy = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  let M = [1, 0, 0, 1, 0, 0];

  function col(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ramp = s => s.split(" ").map(col);
  const INK = col("251728"), WHITE = col("ffffff");

  function put(x, y, v) {
    if (!v || x < 0 || y < 0 || x >= N || y >= N) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function to(x, y) {
    return [M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]];
  }
  function dot(x, y, c) {
    const p = to(x, y);
    put(Math.round(p[0]), Math.round(p[1]), c);
  }
  // 支点まわりの回転・伸縮・移動
  function move(o, draw) {
    const { x = 0, y = 0, a = 0, sx = 1, sy = 1, px = 34, py = 34 } = o;
    const m = M, c = Math.cos(a), s = Math.sin(a);
    const p = c * sx, q = s * sx, r = -s * sy, t = c * sy;
    const e = px + x - p * px - r * py, f = py + y - q * px - t * py;
    M = [m[0] * p + m[2] * q, m[1] * p + m[3] * q, m[0] * r + m[2] * t, m[1] * r + m[3] * t,
      m[0] * e + m[2] * f + m[4], m[1] * e + m[3] * f + m[5]];
    draw();
    M = m;
  }
  function fill(x0, y0, x1, y1, inside, c) {
    const q = [to(x0, y0), to(x1, y0), to(x0, y1), to(x1, y1)];
    const ax = Math.max(0, Math.floor(Math.min(q[0][0], q[1][0], q[2][0], q[3][0])));
    const ay = Math.max(0, Math.floor(Math.min(q[0][1], q[1][1], q[2][1], q[3][1])));
    const zx = Math.min(N - 1, Math.ceil(Math.max(q[0][0], q[1][0], q[2][0], q[3][0])));
    const zy = Math.min(N - 1, Math.ceil(Math.max(q[0][1], q[1][1], q[2][1], q[3][1])));
    const det = M[0] * M[3] - M[1] * M[2];
    for (let y = ay; y <= zy; y++) {
      for (let x = ax; x <= zx; x++) {
        const dx = x - M[4], dy = y - M[5];
        const u = (M[3] * dx - M[2] * dy) / det, v = (M[0] * dy - M[1] * dx) / det;
        if (inside(u, v)) put(x, y, typeof c === "function" ? c(u, v, x, y) : c);
      }
    }
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    fill(cx - a, cy - b, cx + a, cy + b, (u, v) => ((u - cx) / a) ** 2 + ((v - cy) / b) ** 2 <= 1, c);
  }
  function ring(cx, cy, rx, ry, ix, iy, c, keep) {
    fill(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (u, v) =>
      ((u - cx) / (rx + 0.35)) ** 2 + ((v - cy) / (ry + 0.35)) ** 2 <= 1 &&
      ((u - cx) / ix) ** 2 + ((v - cy) / iy) ** 2 > 1 && (!keep || keep(u, v)), c);
  }
  function box(x, y, w, h, c, r = 0) {
    const x1 = x + w - 1, y1 = y + h - 1;
    fill(x - 0.5, y - 0.5, x1 + 0.5, y1 + 0.5, (u, v) => {
      if (u < x - 0.45 || u > x1 + 0.45 || v < y - 0.45 || v > y1 + 0.45) return false;
      if (!r) return true;
      const du = Math.max(x + r - u, u - x1 + r, 0), dv = Math.max(y + r - v, v - y1 + r, 0);
      return du * du + dv * dv <= (r + 0.35) ** 2;
    }, c);
  }
  function poly(p, c) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]);
      x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
    }
    fill(x0 - 0.4, y0 - 0.4, x1 + 0.4, y1 + 0.4, (u, v) => {
      let hit = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const ax = p[i][0], ay = p[i][1], dx = p[j][0] - ax, dy = p[j][1] - ay;
        const t = Math.max(0, Math.min(1, ((u - ax) * dx + (v - ay) * dy) / (dx * dx + dy * dy || 1)));
        if ((u - ax - t * dx) ** 2 + (v - ay - t * dy) ** 2 <= 0.16) return true;
        if ((ay > v) !== (p[j][1] > v) && u < ax + (v - ay) * dx / dy) hit = !hit;
      }
      return hit;
    }, c);
  }
  function bar(x0, y0, x1, y1, r0, c, r1 = r0) {
    const R = Math.max(r0, r1) + 0.3, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      const t = Math.max(0, Math.min(1, ((u - x0) * dx + (v - y0) * dy) / L));
      const w = r0 + (r1 - r0) * t + 0.2;
      return (u - x0 - t * dx) ** 2 + (v - y0 - t * dy) ** 2 <= w * w;
    }, c);
  }
  function line(p, c) {
    for (let k = 1; k < p.length; k++) {
      const a = to(p[k - 1][0], p[k - 1][1]), b = to(p[k][0], p[k][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) put(Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c);
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けて重ねる
  function part(draw, edge = INK) {
    cur = layer; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < 0) return;
    for (let y = Math.max(0, by0 - 1); y <= Math.min(N - 1, by1 + 1); y++) {
      for (let x = Math.max(0, bx0 - 1); x <= Math.min(N - 1, bx1 + 1); x++) {
        const i = y * N + x;
        if (layer[i]) main[i] = layer[i];
        else if (edge && ((x > 0 && layer[i - 1]) || (x < N - 1 && layer[i + 1]) || layer[i - N] || layer[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 外周の輪郭をもう1px太らせる
  function rim(c = INK) {
    copy.set(main);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (!copy[i] && ((x > 0 && copy[i - 1]) || (x < N - 1 && copy[i + 1]) || copy[i - N] || copy[i + N])) main[i] = c;
      }
    }
  }
  function pick(r, l, x, y, d = 0) {
    const k = Math.floor(l * r.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 左上光源の球面・直線グラデーション・円柱
  function ball(cx, cy, rx, ry, r, d = 0.6) {
    return (u, v, x, y) => {
      const a = (u - cx) / rx, b = (v - cy) / ry, z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return pick(r, 0.1 + 0.9 * Math.max(0, -0.48 * a - 0.6 * b + 0.64 * z), x, y, d);
    };
  }
  function lin(x0, y0, x1, y1, r, d = 0.6) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (u, v, x, y) => pick(r, 1 - ((u - x0) * dx + (v - y0) * dy) / L, x, y, d);
  }
  function tube(x0, x1, r, d = 0.5) {
    return (u, v, x, y) => {
      const a = (u - x0) / (x1 - x0) * 2 - 1;
      return pick(r, Math.max(0, Math.cos((a + 0.35) * 1.15)), x, y, d);
    };
  }
  function star(x, y, r, c = col("ffe45c")) {
    r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) === r ? c : WHITE;
        dot(x + k, y, v); dot(x, y + k, v);
      }
      if (r > 2) for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + i, y + j, c);
    });
  }
  function wave(f, p, ph = 0) { return Math.sin(f / p * Math.PI * 2 + ph); }
  function ease(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }
  function bump(f, at, len) {
    const t = f - at;
    return t >= 0 && t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0;
  }

  const P = 32;
  const SK = ramp("3a5a98 5886c8 7cb4ea a4d6fa d4f2ff");
  const WH = ramp("a4b4da cddbf0 ecf4fd ffffff");
  const YL = ramp("b0620a e49412 ffc426 ffe254 fff4a4");
  const OR = ramp("a4420a de680e ff901e ffbc58");
  function art(f) {
    const hop = Math.round(Math.abs(Math.sin(f * Math.PI / 16)) * 3);
    const land = f % 16 === 0 || f % 16 === 15;
    const flap = wave(f, 8);
    move({ y: -hop, sx: land ? 1.04 : 1, sy: land ? 0.96 : 1, px: 34, py: 61 }, () => {
      for (const x of [26, 42]) part(() => { oval(x, 59, 6, 2.5, ball(x - 2, 57, 9, 6, OR)); line([[x,60],[x,61]], OR[0]); });
      for (const s of [-1, 1]) {
        const a = 0.25 + flap * 0.55, x = 34 + s * 16, ex = x + s * Math.cos(a) * 8, ey = 40 + Math.sin(a) * 8;
        part(() => { bar(x, 39, ex, ey, 5, lin(ex - 4, ey - 6, ex + 4, ey + 6, [SK[1], SK[2], SK[3]]), 2.8); });
      }
      part(() => {
        const shade = ball(27, 24, 32, 40, SK, 0.8);
        oval(34, 28, 17, 16, shade);
        oval(34, 43, 19, 16, shade);
      });
      part(() => { bar(34, 13, 37, 10, 1.4, SK[3]); bar(33, 13, 30, 11, 1, SK[2]); });
      part(() => {
        const face = ball(30, 24, 26, 24, WH, 0.5);
        oval(27, 27, 8, 9, face); oval(41, 27, 8, 9, face); oval(34, 32, 11, 6, face);
      }, SK[1]);
      part(() => oval(34, 49, 13, 9, ball(30, 45, 20, 15, WH, 0.5)), SK[1]);
      for (const x of [27, 41]) {
        if (f === 20 || f === 21) line([[x - 2, 27], [x, 26], [x + 2, 27]], INK);
        else {
          oval(x, 26, 2.4, 3.2, INK);
          dot(x - 1, 24, WHITE); dot(x, 24, WHITE); dot(x - 1, 25, WHITE); dot(x + 1, 28, SK[2]);
        }
      }
      part(() => {
        poly([[30,31],[34,29],[38,31],[34,35]], lin(31, 29, 36, 36, OR));
        line([[31,32],[37,32]], OR[0]);
        dot(33, 30, OR[3]);
      }, OR[0]);
      oval(21, 32, 2.8, 1.6, col("ff9cb4")); oval(47, 32, 2.8, 1.6, col("ff9cb4"));
      part(() => {
        poly([[16,36],[24,39],[34,40],[44,39],[52,36],[53,41],[45,45],[34,46],[23,45],[15,41]], lin(24, 34, 38, 49, YL));
        line([[19,39],[25,42],[34,43],[43,42],[49,40]], YL[1]);
        line([[23,39],[23,40]], YL[4]); line([[29,41],[36,41]], YL[4]);
      });
      part(() => {
        poly([[42,43],[48,42],[52,54],[45,56]], lin(42, 42, 52, 56, YL));
        line([[44,49],[50,48]], YL[1]); line([[45,51],[51,50]], YL[4]);
        for (const x of [46, 48, 50]) line([[x,55],[x,57]], YL[2]);
      });
      part(() => { oval(44, 43, 3.6, 3, ball(43, 41, 5, 5, YL)); }, YL[0]);
      for (let y = 49; y <= 55; y += 2) dot(34, y, WH[0]);
    });
    rim();
    star(57, 14, 3.4 * bump(f, 5, 10));
    star(9, 22, 2.8 * bump(f, 20, 10));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    main.fill(0);
    M = [1, 0, 0, 1, 0, 0];
    art(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return toy_plush_penguin_16bit;
}
]);
