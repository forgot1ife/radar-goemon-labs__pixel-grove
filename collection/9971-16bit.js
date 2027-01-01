window.pixelBatch("9971-16bit",[
function(){
const toy_building_castle_16bit = (() => {
  // 積み木のお城　12fps・36コマ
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
  const RD = ramp("8c1424 c22531 e8423c ff7058 ffac8c");
  const BU = ramp("16327a 2150b8 2d74e4 58a0ff a4d0ff");
  const YL = ramp("a86408 dc9410 ffc21c ffdc4c fff2a4");
  const WD = ramp("98866e c6b496 e8dcc2 f8f0de ffffff");
  function block(x, y, w, h, r) {
    part(() => {
      box(x, y, w, h, r[2]);
      box(x, y, w, 2, r[4]);
      box(x, y + 2, 2, h - 2, r[3]);
      box(x + w - 2, y + 2, 2, h - 2, r[1]);
      box(x + 2, y + h - 2, w - 4, 2, r[1]);
      const g = y + Math.round(h * 0.45);
      line([[x + 3, g], [x + 6, g - 1], [x + w - 6, g - 1], [x + w - 3, g]], r[3]);
      if (h > 8) line([[x + 4, g + 3], [x + w - 5, g + 3]], r[1]);
    });
  }
  function roof(x0, x1, y0, y1, r) {
    const m = (x0 + x1) / 2;
    part(() => {
      poly([[m, y0], [x1, y1], [x0, y1]], r[2]);
      poly([[m, y0], [m, y1 - 3], [x0, y1]], r[3]);
      line([[m - 1, y0 + 2], [x0 + 2, y1 - 2]], r[4]);
      line([[m + 1, y0 + 3], [x1 - 3, y1 - 2]], r[1]);
      box(x0 + 1, y1 - 1, x1 - x0 - 1, 2, r[1]);
      dot(m, y0 + 1, WHITE);
    });
  }
  function art(f) {
    let h = 0;
    if (f < 12) h = Math.round(Math.sin(f * Math.PI / 12) * 5);
    else if (f < 18) h = Math.round(Math.sin((f - 12) * Math.PI / 6) * 2);
    block(6, 48, 15, 15, BU);
    block(47, 48, 15, 15, RD);
    block(7, 35, 13, 13, YL);
    block(48, 35, 13, 13, BU);
    roof(6, 21, 21, 34, BU);
    roof(47, 62, 21, 34, YL);
    part(() => {
      const arch = [[22,45],[45,45],[45,62],[40,62],[40,57],[38,53],[34,51],[30,53],[28,57],[28,62],[22,62]];
      poly(arch, WD[2]);
      line([[23,45],[44,45]], WD[4]); line([[23,46],[23,61]], WD[3]); line([[44,47],[44,61]], WD[1]);
      line([[27,61],[27,56],[29,52],[34,49],[39,52],[41,56],[41,61]], WD[1]);
      line([[25,49],[30,48]], WD[3]); line([[38,48],[43,50]], WD[1]);
    });
    block(21, 38, 26, 7, RD);
    block(26, 25, 16, 13, WD);
    part(() => { oval(34, 31, 4, 4, ball(32, 29, 7, 7, BU)); line([[34,28],[34,34]], WD[3]); line([[31,31],[37,31]], WD[3]); }, WD[0]);
    move({ y: -h, sy: f === 12 ? 0.9 : 1, px: 34, py: 24 }, () => {
      roof(22, 46, 11, 24, RD);
      part(() => { oval(34, 19, 2.4, 2.4, ball(33, 18, 4, 4, YL)); }, RD[0]);
    });
    rim();
    star(51, 13, 3.4 * bump(f, 11, 10));
    star(16, 12, 2.8 * bump(f, 18, 10));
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
return toy_building_castle_16bit;
},
function(){
const toy_wooden_plane_16bit = (() => {
  // 木のおもちゃ飛行機　12fps・24コマ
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
  const WD = ramp("6c3818 9a5628 c67e3c e4a65a f8ce88 ffeab8");
  const RD = ramp("7e0e1e b81a26 e63032 ff6450 ffa68c");
  function art(f) {
    const th = f / 12 * Math.PI * 2 + 0.4;
    move({ y: Math.round(wave(f, 24) * 2), a: wave(f, 24, 1.2) * 0.04 }, () => {
      part(() => {
        poly([[8,18],[15,18],[23,32],[9,34]], lin(6, 16, 22, 36, [WD[1], WD[2], WD[3], WD[4]]));
        poly([[8,18],[15,18],[18,23],[8,23]], RD[2]);
        line([[9,19],[14,19]], RD[4]);
        line([[10,26],[15,31]], WD[1]);
      });
      part(() => { bar(22, 42, 20, 52, 1.4, WD[1]); bar(38, 42, 40, 52, 1.4, WD[1]); });
      part(() => { bar(21, 16, 23, 30, 1.2, WD[3]); bar(39, 15, 39, 30, 1.2, WD[2]); });
      part(() => oval(31, 24, 4.6, 4.8, ball(29, 22, 8, 8, [WD[2], WD[3], WD[4], WD[5]])));
      line([[32,23],[32,25]], INK); line([[35,23],[35,25]], INK);
      line([[32,27],[34,27]], RD[1]); dot(30, 26, RD[3]);
      part(() => { poly([[27,20],[29,18],[33,18],[36,21],[27,22]], RD[2]); dot(30, 19, RD[4]); }, RD[0]);
      part(() => {
        poly([[9,33],[16,30],[26,28],[44,28],[50,30],[53,35],[52,40],[46,44],[36,45],[24,44],[12,38]], lin(30, 26, 33, 47, [WD[0], WD[1], WD[2], WD[3], WD[4]]));
        line([[17,31],[28,29],[43,29]], WD[5]);
        line([[15,35],[24,34],[33,35],[47,33]], WD[2]);
        line([[22,39],[30,38],[44,39]], WD[1]);
        oval(47, 37, 1.6, 1.2, WD[1]);
        oval(31, 29, 5.5, 1.2, WD[0]);
      });
      part(() => poly([[45,28],[49,29],[51,33],[51,40],[46,44]], lin(45, 28, 52, 44, RD)), RD[0]);
      part(() => {
        poly([[6,34],[15,33],[19,35],[15,39],[7,38]], lin(8, 32, 12, 41, [WD[1], WD[2], WD[3], WD[4]]));
        line([[8,35],[14,34]], WD[5]);
      });
      part(() => {
        poly([[15,11],[43,9],[48,12],[45,16],[18,18],[14,15]], lin(26, 8, 30, 20, [WD[1], WD[2], WD[3], WD[4]]));
        line([[17,12],[42,10]], WD[5]);
        line([[24,14],[38,13]], WD[2]);
        poly([[43,9],[48,12],[45,16],[42,16]], RD[2]);
        poly([[15,11],[19,11],[19,18],[14,15]], RD[2]);
        dot(45, 11, RD[4]); dot(16, 12, RD[4]);
      });
      part(() => {
        poly([[19,39],[37,38],[41,41],[37,45],[22,46],[18,42]], lin(26, 37, 30, 48, [WD[1], WD[2], WD[3], WD[4]]));
        line([[20,40],[36,39]], WD[5]);
        line([[23,43],[34,42]], WD[2]);
        poly([[37,38],[41,41],[37,45],[35,45],[35,38]], RD[2]);
      });
      for (const x of [19, 41]) {
        part(() => {
          oval(x, 53, 6.4, 6.4, ball(x - 2, 50, 10, 10, RD));
          ring(x, 53, 4, 4, 2.8, 2.8, RD[0]);
        });
        part(() => oval(x, 53, 2, 2, WD[4]), RD[0]);
        const a = f / 12 * Math.PI * 2;
        dot(x + Math.cos(a), 53 + Math.sin(a), WD[0]);
      }
      const ex = Math.sin(th) * 5, ey = Math.cos(th) * 15;
      part(() => {
        for (const s of [-1, 1]) {
          bar(54, 36, 54 + ex * s, 36 + ey * s, 1.1, lin(50, 24, 60, 48, [RD[1], RD[2], RD[3]]), 3);
          line([[54 + ex * s * 0.35, 36 + ey * s * 0.35], [54 + ex * s * 0.85, 36 + ey * s * 0.85]], RD[4]);
        }
      }, RD[0]);
      part(() => { oval(55, 36, 2.6, 3.2, ball(54, 34, 4, 5, RD)); dot(54, 35, WHITE); }, RD[0]);
      for (const s of [0, Math.PI]) {
        for (const d of [0.55, 0.75, 0.95]) dot(54 + Math.sin(th - d + s) * 6, 36 + Math.cos(th - d + s) * 17, RD[3]);
      }
    });
    rim();
    star(54, 11, 3.4 * bump(f, 6, 10));
    star(8, 49, 2.6 * bump(f, 16, 8));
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
return toy_wooden_plane_16bit;
},
function(){
const toy_toy_boat_bath_16bit = (() => {
  // お風呂の赤い船　12fps・48コマ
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
  const RD = ramp("7e0e20 b81a2a e62e34 ff6050 ffa890");
  const WH = ramp("9aa6c8 c6d0e8 e8eefa ffffff");
  const YL = ramp("a86408 dc9410 ffc21c ffe050 fff4a8");
  const SEA = ramp("18448e 226cca 3696ee 6ac4ff c8f0ff");
  function bubble(x, y, r) {
    part(() => {
      oval(x, y, r, r, SEA[4]);
      oval(x + 0.5, y + 0.5, r - 1.2, r - 1.2, SEA[3]);
      dot(x - r * 0.4, y - r * 0.4, WHITE);
    }, SEA[1]);
  }
  function art(f) {
    move({ y: Math.round(wave(f, 24) * 1.4), a: wave(f, 48) * 0.075, px: 34, py: 50 }, () => {
      part(() => { bar(52, 22, 52, 36, 0.6, YL[1]); poly([[53,21],[59,25],[53,29]], lin(53, 21, 58, 30, RD)); dot(55, 24, WHITE); });
      part(() => {
        box(31, 11, 9, 9, tube(31, 39, YL));
        box(31, 13, 9, 3, tube(31, 39, RD));
        box(30, 8, 11, 3, tube(30, 40, YL), 1);
        line([[32,8],[35,8]], YL[4]);
      });
      part(() => {
        box(19, 22, 27, 15, lin(22, 20, 40, 44, WH), 2);
        line([[20,35],[44,35]], WH[0]);
      });
      part(() => { box(17, 18, 31, 5, lin(30, 17, 32, 24, RD), 2); line([[19,19],[40,19]], RD[4]); });
      for (const x of [23, 35]) part(() => {
        box(x, 26, 7, 7, lin(x, 25, x + 7, 34, [SEA[1], SEA[2], SEA[3]]), 2);
        line([[x + 1, 29], [x + 1, 27], [x + 3, 27]], WHITE);
      }, SEA[0]);
      part(() => {
        poly([[8,35],[60,33],[56,45],[49,55],[18,55],[11,45]], lin(28, 30, 34, 55, [RD[0], RD[1], RD[2], RD[3]]));
        poly([[9,37],[59,35],[58,38],[10,40]], WH[3]);
        line([[9,35],[59,33]], YL[3]); line([[10,36],[58,34]], YL[2]);
        line([[12,42],[22,41]], RD[4]);
      });
      for (const x of [21, 33, 45]) part(() => {
        oval(x, 44, 2.6, 2.6, WH[3]);
        oval(x, 44, 1.2, 1.2, SEA[2]);
      }, RD[0]);
    });
    part(() => {
      const top = u => 50 + Math.sin(u * 0.33 - f * Math.PI / 12) * 1.8;
      fill(7, 46, 61, 63, (u, v) => {
        const k = (u - 34) / 27.4;
        return Math.abs(k) <= 1 && v >= top(u) && v <= Math.min(61, 53 + 10 * Math.sqrt(Math.max(0, 1 - k * k)));
      }, (u, v, x, y) => {
        const d = v - top(u);
        if (d < 1.2) return SEA[4];
        if ((y === 56 || y === 59) && (x + (y === 56 ? 44 - f : f) ) % 12 < 4) return SEA[3];
        return pick([SEA[1], SEA[2], SEA[3]], 1 - d / 10, x, y, 0.9);
      });
    }, SEA[0]);
    rim();
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 16) % 48;
      if (t < 34) {
        const x = 44 + t * 0.34, y = 9 - t * 0.05, r = 1.2 + Math.min(t, 24) * 0.065;
        part(() => { oval(x, y, r, r, WH[3]); dot(x + 1, y + 1, WH[1]); }, WH[0]);
      }
    }
    [[10, 44, 0], [58, 46, 9], [14, 26, 17]].forEach(([x, y, ph]) => {
      const t = (f + ph) % 24, by = y - t * 0.55;
      if (t < 17) bubble(x, by, 1.6 + t * 0.08);
      else if (t < 20) part(() => {
        const d = t - 14;
        for (const [i, j] of [[-1,-1],[1,-1],[-1,1],[1,1]]) dot(x + i * d * 0.8, by + j * d * 0.8, SEA[4]);
      }, SEA[1]);
    });
    star(56, 59, 2.4 * bump(f, 20, 9));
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
return toy_toy_boat_bath_16bit;
},
function(){
const toy_origami_boat_16bit = (() => {
  // 青い折り紙の船　12fps・36コマ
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
  const BU = ramp("102a74 1a48b8 2868e2 4690fc 7cbcff c0e4ff");
  const SEA = ramp("1c5aa8 2e8ad8 62c4f8 c4f0ff");
  function art(f) {
    move({ y: Math.round(wave(f, 18) * 1.2), a: wave(f, 36) * 0.085, px: 34, py: 50 }, () => {
      part(() => {
        poly([[34,8],[34,39],[18,39]], lin(20, 10, 38, 48, [BU[3], BU[4], BU[5]]));
        poly([[34,8],[50,39],[34,39]], lin(36, 12, 46, 42, [BU[1], BU[2], BU[3]]));
        line([[34,9],[34,37]], BU[0]);
        line([[33,11],[20,37]], WHITE);
        line([[34,16],[27,37]], BU[3]);
        line([[34,18],[41,37]], BU[1]);
      }, BU[0]);
      part(() => {
        poly([[8,31],[22,37],[46,37],[60,31],[50,52],[18,52]], BU[2]);
        poly([[8,31],[22,37],[18,52]], lin(8, 30, 24, 52, [BU[3], BU[4], BU[5]]));
        poly([[60,31],[46,37],[50,52]], lin(46, 34, 58, 48, [BU[0], BU[1]]));
        poly([[22,37],[46,37],[34,51]], lin(24, 36, 42, 52, [BU[2], BU[3], BU[4]]));
        line([[9,32],[22,37],[46,37],[59,32]], BU[5]);
        line([[10,33],[21,38]], WHITE); line([[23,37],[33,37]], WHITE);
        line([[22,38],[34,51],[46,38]], BU[0]);
        line([[19,51],[49,51]], BU[1]);
        line([[34,40],[34,49]], BU[4]);
      }, BU[0]);
    });
    for (const [y, x0, x1, ph] of [[54, 8, 60, 0], [61, 18, 50, 0]]) {
      part(() => {
        const p = [];
        for (let x = x0; x <= x1; x += 2) p.push([x, y + Math.sin(x * 0.42 - f * Math.PI / 9 + ph) * 1.4]);
        for (let i = 1; i < p.length; i++) bar(p[i-1][0], p[i-1][1], p[i][0], p[i][1], 0.9, SEA[2]);
        for (let i = 1 + Math.floor(f / 3) % 6; i < p.length - 1; i += 6) line([[p[i-1][0], p[i-1][1] - 1], [p[i][0], p[i][1] - 1]], SEA[3]);
      }, SEA[0]);
    }
    rim();
    star(46, 13, 3.4 * bump(f, 6, 11));
    star(14, 20, 2.8 * bump(f, 23, 10));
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
return toy_origami_boat_16bit;
},
function(){
const toy_rattle_baby_16bit = (() => {
  // 赤ちゃんガラガラ　12fps・24コマ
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
  const PK = ramp("962660 d24484 fc70a8 ffa4ca ffd6e8");
  const YL = ramp("b06c0a e09a14 ffc828 ffe254 fff4a8");
  const GL = ramp("a4c4ee c8e0fa e6f3ff ffffff");
  const BEADS = [
    [-5, 4, ramp("c01830 f8404a ff9c90")], [1, 6, ramp("1a4cc0 2e86f4 98d0ff")], [6, 2, ramp("12824a 2cc46c 9cf0b0")],
    [-2, -1, ramp("c88008 ffc41c fff098")], [4, -4, ramp("6a2cb8 9c5cf0 d4b4ff")]
  ];
  function art(f) {
    const s = wave(f, 12);
    move({ a: s * 0.3, px: 34, py: 42 }, () => {
      part(() => {
        ring(34, 51.5, 10, 9.2, 5, 4.4, ball(30, 47, 15, 15, PK));
        line([[27,49],[29,46],[32,44]], PK[4]);
      });
      part(() => {
        box(30, 35, 9, 10, tube(30, 38, YL), 2);
        line([[31,40],[37,40]], YL[0]); line([[31,41],[34,41]], YL[4]);
      });
      part(() => oval(34, 43.5, 6.5, 2.4, tube(28, 40, YL)));
      for (const [x, y] of [[18,23],[50,23],[34,8.5]]) part(() => { oval(x, y, 3, 3, ball(x - 1, y - 1, 5, 5, YL)); dot(x - 1, y - 1, WHITE); });
      part(() => oval(34, 23, 15.5, 15, ball(28, 17, 25, 25, PK, 0.8)));
      part(() => oval(34, 23, 11, 10.6, ball(31, 19, 22, 22, GL)), PK[0]);
      BEADS.forEach(([x, y, r], i) => {
        const bx = 34 + x - Math.sin(f * Math.PI / 6 + i * 0.5) * 2.4;
        const by = 23 + y - Math.abs(Math.cos(f * Math.PI / 6 + i * 0.9)) * (i % 3 + 1) * 1.1;
        part(() => { oval(bx, by, 2.6, 2.6, ball(bx - 1, by - 1, 4, 4, r)); dot(bx - 1, by - 1, WHITE); }, PK[0]);
      });
      line([[26,21],[28,16],[31,14]], WHITE); dot(26, 24, WHITE);
      for (let k = 0; k < 8; k++) {
        const a = k * Math.PI / 4 + 0.39;
        dot(34 + Math.cos(a) * 13.4, 23 + Math.sin(a) * 13, k === 5 ? WHITE : YL[3]);
      }
    });
    rim();
    const m = f % 12, side = m < 6 ? 1 : -1, t = m % 6;
    if (t >= 1 && t <= 4) {
      const x = 34 + side * (t > 2 ? 27 : 25);
      part(() => {
        line([[x - side, 9], [x + side, 13], [x + side, 17]], YL[3]);
        line([[x - side * 4, 11], [x - side * 2, 14], [x - side * 2, 16]], PK[3]);
      });
      star(34 + side * 24, 30 + t, t === 2 || t === 3 ? 2.6 : 1.4);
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
return toy_rattle_baby_16bit;
},
function(){
const toy_slingshot_wood_16bit = (() => {
  // 木のY字パチンコ　12fps・48コマ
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
  const WD = ramp("5c2c14 8a4a22 b87034 da9a50 f4c47c");
  const RD = ramp("6e0a1a b81428 ee2c38 ff7466");
  const LT = ramp("4a2616 74401f a4622e cc8c4c");
  const GS = ramp("545874 848aa6 b4bace e4e8f2");
  const SNAP = [15, 12, 15, 26, 29, 26, 21, 20, 22, 23];
  function art(f) {
    let y = 23;
    if (f >= 6 && f < 22) y = 23 + 19 * ease((f - 5) / 16);
    else if (f >= 22 && f < 30) y = 42 + (f % 2);
    else if (f >= 30 && f < 40) y = SNAP[f - 30];
    y = Math.round(y);
    part(() => {
      bar(34, 57, 34, 43, 4.6, tube(29, 39, WD));
      bar(34, 44, 15, 16, 4.6, lin(21, 31, 28, 27, [WD[1], WD[2], WD[3], WD[4]]), 3.8);
      bar(34, 44, 53, 16, 4.6, lin(41, 27, 47, 32, [WD[1], WD[2], WD[3], WD[4]]), 3.8);
      oval(34, 43, 5.5, 5, tube(28, 40, WD));
      line([[31,40],[24,30],[17,18]], WD[4]);
      line([[38,41],[45,31],[50,23]], WD[1]);
      line([[35,48],[32,40],[27,33]], WD[1]);
      oval(35, 46, 2, 1.4, WD[1]); dot(35, 46, WD[0]);
    });
    part(() => {
      box(29, 50, 11, 9, tube(29, 39, LT), 1);
      for (const v of [50, 53, 56]) { line([[29, v + 2], [39, v]], LT[0]); line([[30, v + 3], [36, v + 2]], LT[3]); }
    });
    part(() => { oval(34, 59.5, 5.4, 2.2, tube(29, 39, WD)); });
    const stretched = y > 32 ? 1.2 : 1.7;
    part(() => {
      bar(15, 17, 29, y, stretched, RD[2]);
      bar(53, 17, 39, y, stretched, RD[1]);
    }, RD[0]);
    line([[17,17],[28,y-1]], RD[3]);
    for (const x of [15, 53]) part(() => {
      box(x - 4, 15, 9, 6, tube(x - 4, x + 4, RD), 2);
      line([[x - 3, 17], [x + 3, 17]], RD[0]);
      line([[x - 2, 19], [x + 1, 19]], RD[3]);
    });
    if (f < 30 || f >= 42) part(() => { oval(34, y - 3, 4.2, 3.8, ball(32, y - 5, 6, 6, GS)); dot(33, y - 5, WHITE); });
    part(() => {
      poly([[27,y-3],[30,y-1],[34,y],[38,y-1],[41,y-3],[41,y+2],[37,y+5],[31,y+5],[27,y+2]], lin(28, y - 4, 38, y + 7, LT));
      for (let x = 30; x <= 38; x += 2) dot(x, y + 3, LT[3]);
      dot(29, y, INK); dot(39, y, INK);
    });
    rim();
    if (f >= 30 && f < 36) {
      const sy = Math.max(9, 18 - (f - 30) * 3);
      part(() => { oval(34, sy - (f > 32 ? 0 : 1), 3.4, 3.2, ball(32, sy - 2, 5, 5, GS)); dot(33, sy - 2, WHITE); });
      part(() => { line([[31, sy + 5], [31, sy + 8]], GS[3]); line([[37, sy + 5], [37, sy + 8]], GS[3]); }, GS[0]);
    }
    if (f >= 31 && f < 37) part(() => {
      const d = (f - 31) * 0.7;
      for (const s of [-1, 1]) {
        line([[34 + s * (13 + d), 27], [34 + s * (17 + d), 29]], col("ffe45c"));
        line([[34 + s * (12 + d), 32], [34 + s * (14 + d), 36]], col("ffe45c"));
      }
    });
    star(34, 9, 4 * bump(f, 36, 8));
    star(55, 47, 2.8 * bump(f, 10, 10));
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
return toy_slingshot_wood_16bit;
},
function(){
const play_chess_king_b_16bit = (() => {
  // 黒いキング駒　12fps・48コマ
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
  const BK = ramp("0d0a14 17121f 241d33 372d4c 584a7c b4a6d8");
  const EDGE = col("08050e");
  function art(f) {
    const gx = f >= 10 && f < 34 ? 12 + (f - 10) * 2 : -99;
    const gloss = (x0, x1) => {
      const base = tube(x0, x1, [BK[0], BK[1], BK[2], BK[3], BK[4]], 0.7);
      return (u, v, x, y) => {
        const d = Math.abs(u + v * 0.12 - gx - 4);
        if (d < 1) return WHITE;
        if (d < 2.4) return BK[5];
        if (Math.abs(u - (x0 + (x1 - x0) * 0.25)) < 0.7) return BK[5];
        if (u > x1 - 2.4 && u < x1 - 0.9) return BK[3];
        return base(u, v, x, y);
      };
    };
    move({ a: wave(f, 48) * 0.06, sy: 0.96, px: 34, py: 61 }, () => {
      part(() => {
        poly([[20,54],[48,54],[52,58],[52,60],[50,61],[18,61],[16,60],[16,58]], gloss(16, 52));
        line([[18,58],[50,58]], BK[0]); line([[19,57],[30,57]], BK[5]);
      }, EDGE);
      part(() => { oval(34, 53, 13.5, 2.6, gloss(20, 48)); line([[23,52],[32,51]], BK[5]); }, EDGE);
      part(() => poly([[29,33],[39,33],[40,40],[43,47],[46,51],[22,51],[25,47],[28,40]], gloss(23, 45)), EDGE);
      part(() => { oval(34, 33, 8, 1.8, gloss(26, 42)); }, EDGE);
      part(() => poly([[23,19],[45,19],[42,25],[40,29],[28,29],[26,25]], gloss(23, 45)), EDGE);
      part(() => { oval(34, 29.5, 10.5, 2.2, gloss(23, 45)); line([[26,29],[32,28]], BK[5]); }, EDGE);
      part(() => { oval(34, 19, 11, 2.8, gloss(23, 45)); line([[26,18],[34,17]], BK[5]); }, EDGE);
      part(() => oval(34, 16.5, 5, 1.8, gloss(29, 39)), EDGE);
      part(() => {
        box(32, 4, 5, 13, gloss(31, 38));
        box(27, 7, 15, 4, gloss(27, 42));
        line([[28,8],[31,8]], BK[5]); line([[33,5],[34,5]], WHITE);
      }, EDGE);
      line([[28,23],[29,26]], WHITE);
      dot(27, 44, BK[5]); dot(26, 47, BK[5]); dot(20, 59, WHITE);
    });
    rim(EDGE);
    star(47, 9, 3.8 * bump(f, 30, 12));
    star(17, 34, 3 * bump(f, 4, 10));
    star(52, 45, 2.6 * bump(f, 18, 9));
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
return play_chess_king_b_16bit;
},
function(){
const play_card_diamond_ace_16bit = (() => {
  // ダイヤのカード　12fps・48コマ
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
  const PA = ramp("a8acca d0d4e8 eaedf7 f9faff ffffff");
  const RD = ramp("6e0a1e a8122a dc1f34 f8464c ff948a");
  const GEM = [[34,18],[39,27],[46,34],[39,41],[34,50],[29,41],[22,34],[29,27]];
  function pip(x, y) {
    part(() => {
      poly([[x, y - 4], [x + 3, y], [x, y + 4], [x - 3, y]], RD[2]);
      line([[x - 1, y], [x, y - 2]], RD[4]);
    }, RD[0]);
  }
  function art(f) {
    const s = wave(f, 48);
    move({ a: s * 0.09, sx: 1 - Math.abs(s) * 0.07 }, () => {
      part(() => box(17, 10, 38, 50, PA[0], 4));
      part(() => {
        box(15, 9, 38, 50, lin(27, 14, 44, 66, [PA[1], PA[2], PA[3], PA[4]]), 4);
        line([[20,12],[47,12],[49,14],[49,53],[47,55],[20,55],[18,53],[18,14],[20,12]], col("ccd0ea"));
        line([[17,13],[17,30]], WHITE);
      });
      pip(23, 18);
      pip(44, 49);
      part(() => {
        poly(GEM, RD[2]);
        poly([[34,18],[34,34],[22,34],[29,27]], RD[3]);
        poly([[34,34],[46,34],[39,41],[34,50]], RD[1]);
        poly([[34,26],[40,34],[34,42],[28,34]], lin(30, 28, 38, 40, [RD[2], RD[3], RD[4]]));
        line([[34,19],[34,26]], RD[4]); line([[23,34],[28,34]], RD[4]);
        line([[40,34],[45,34]], RD[0]); line([[34,42],[34,49]], RD[0]);
        const sweep = f >= 12 && f < 32 ? 48 + (f - 12) * 2.2 : -99;
        poly(GEM, (u, v) => {
          const d = Math.abs(u + v - sweep);
          return d < 1.5 ? WHITE : d < 3 ? RD[4] : 0;
        });
        line([[29,30],[32,25]], WHITE); dot(28, 32, WHITE); dot(32, 31, WHITE);
      }, RD[0]);
    });
    rim();
    star(45, 22, 4.2 * bump(f, 28, 12));
    star(23, 43, 2.8 * bump(f, 40, 8));
    star(59, 13, 2.6 * bump(f, 4, 10));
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
return play_card_diamond_ace_16bit;
},
function(){
const play_card_club_ace_16bit = (() => {
  // クラブのカード　12fps・48コマ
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
  const PA = ramp("a8acca d0d4e8 eaedf7 f9faff ffffff");
  const CB = ramp("150f20 261e38 3c3258 5c5080 988ab8");
  function pip(x, y) {
    ["..###..", ".#####.", "..###..", "##.#.##", "#######", "##.#.##", "...#...", "..###.."].forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] === "#") dot(x - 3 + i, y - 3 + j, CB[1]);
    });
    dot(x - 1, y - 3, CB[3]);
  }
  function art(f) {
    const s = wave(f, 48);
    move({ y: Math.round(wave(f, 24) * 1.1), a: -s * 0.085, sx: 1 - Math.abs(s) * 0.06 }, () => {
      part(() => box(13, 10, 38, 50, PA[0], 4));
      part(() => {
        box(15, 9, 38, 50, lin(27, 14, 44, 66, [PA[1], PA[2], PA[3], PA[4]]), 4);
        line([[20,12],[47,12],[49,14],[49,53],[47,55],[20,55],[18,53],[18,14],[20,12]], col("ccd0ea"));
        line([[17,13],[17,30]], WHITE);
      });
      pip(22, 16);
      pip(46, 48);
      part(() => {
        const shapes = c => {
          oval(34, 24, 6, 6, c);
          oval(26, 36, 6, 6, c);
          oval(42, 36, 6, 6, c);
          oval(34, 33, 2.4, 4.5, c);
          box(30, 34, 9, 4, c);
          poly([[33,36],[35,36],[36,44],[40,49],[28,49],[32,44]], c);
        };
        shapes(lin(24, 20, 44, 48, [CB[0], CB[1], CB[2], CB[3]]));
        const sweep = f >= 14 && f < 34 ? 44 + (f - 14) * 2.3 : -99;
        shapes((u, v) => {
          const d = Math.abs(u + v - sweep);
          return d < 1.5 ? CB[4] : d < 3 ? CB[3] : 0;
        });
        line([[30,24],[31,21],[34,20]], CB[4]); dot(31, 22, WHITE);
        line([[22,36],[23,33],[26,32]], CB[4]); dot(23, 34, WHITE);
        line([[39,33],[41,32],[44,32]], CB[4]);
        line([[31,47],[33,44]], CB[3]);
      }, CB[0]);
    });
    rim();
    star(45, 21, 4 * bump(f, 24, 12));
    star(22, 46, 2.8 * bump(f, 38, 9));
    star(9, 12, 2.6 * bump(f, 6, 10));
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
return play_card_club_ace_16bit;
},
function(){
const play_dice_red_clear_16bit = (() => {
  // 赤い透明サイコロ　12fps・48コマ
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
  const RD = ramp("5a0618 8a0a26 b81034 e02646 fa5468 ff949a ffd4ce");
  const HALF = 14;
  const PIPS = {
    1: [[0.5,0.5]], 2: [[0.28,0.28],[0.72,0.72]], 3: [[0.25,0.25],[0.5,0.5],[0.75,0.75]],
    4: [[0.28,0.28],[0.72,0.28],[0.28,0.72],[0.72,0.72]], 5: [[0.25,0.25],[0.75,0.25],[0.5,0.5],[0.25,0.75],[0.75,0.75]],
    6: [[0.28,0.23],[0.72,0.23],[0.28,0.5],[0.72,0.5],[0.28,0.77],[0.72,0.77]]
  };
  const FACES = [
    [1, [0,1,0], [-1,1,-1], [2,0,0], [0,0,2]], [6, [0,-1,0], [-1,-1,-1], [2,0,0], [0,0,2]],
    [2, [0,0,1], [-1,1,1], [2,0,0], [0,-2,0]], [5, [0,0,-1], [1,1,-1], [-2,0,0], [0,-2,0]],
    [3, [1,0,0], [1,1,1], [0,0,-2], [0,-2,0]], [4, [-1,0,0], [-1,1,-1], [0,0,2], [0,-2,0]]
  ];
  function art(f) {
    let turn = 0.64, lift = 0, sx = 1, sy = 1;
    if (f >= 20 && f < 42) {
      const t = (f - 19) / 23;
      turn += Math.PI * 2 * ease(t);
      lift = Math.round(Math.sin(t * Math.PI) * 12);
    } else if (f === 18 || f === 19 || f === 42 || f === 43) { sx = 1.07; sy = 0.92; }
    const c = Math.cos(turn), s = Math.sin(turn), ct = Math.cos(0.52), st = Math.sin(0.52);
    const view = p => {
      const x = p[0] * c + p[2] * s, z = -p[0] * s + p[2] * c;
      return [x, p[1] * ct - z * st, p[1] * st + z * ct];
    };
    const screenAt = p => {
      const q = view(p);
      return [34 + q[0] * HALF * sx, 61 + (39 - q[1] * HALF - 61) * sy - lift];
    };
    const faces = FACES.map(([value, n, o, e1, e2]) => {
      const a = screenAt(o);
      const b = screenAt([o[0] + e1[0], o[1] + e1[1], o[2] + e1[2]]);
      const d = screenAt([o[0] + e2[0], o[1] + e2[1], o[2] + e2[2]]);
      const u = [b[0] - a[0], b[1] - a[1]], v = [d[0] - a[0], d[1] - a[1]];
      const nv = view(n);
      return { value, o: a, u, v, det: u[0] * v[1] - u[1] * v[0], front: nv[2] > 0.03, light: -0.45 * nv[0] + 0.72 * nv[1] + 0.35 * nv[2] };
    });
    const uv = (face, x, y) => {
      if (Math.abs(face.det) < 1) return null;
      const dx = x - face.o[0], dy = y - face.o[1];
      const a = (dx * face.v[1] - dy * face.v[0]) / face.det, b = (face.u[0] * dy - face.u[1] * dx) / face.det;
      return a >= -0.025 && a <= 1.025 && b >= -0.025 && b <= 1.025 ? [a, b] : null;
    };
    const near = (value, q, r) => PIPS[value].some(p => (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 <= r * r);
    const front = faces.filter(x => x.front), back = faces.filter(x => !x.front);
    part(() => {
      for (let y = 1; y < 67; y++) {
        for (let x = 1; x < 67; x++) {
          let face = null, q = null;
          for (const k of front) { q = uv(k, x, y); if (q) { face = k; break; } }
          if (!face) continue;
          const edge = Math.min(q[0], q[1], 1 - q[0], 1 - q[1]);
          let level = face.light > 0.6 ? 3 : face.light > 0.15 ? 2 : 1;
          if ((q[0] - 0.62) ** 2 + (q[1] - 0.72) ** 2 < 0.085) level++;
          for (const k of back) {
            const h = uv(k, x, y);
            if (!h) continue;
            if (near(k.value, h, 0.1)) level += 2;
            else if (Math.min(h[0], h[1], 1 - h[0], 1 - h[1]) < 0.045) level++;
          }
          if (edge < 0.075) level = (face.light > 0.6 ? 5 : 4);
          let color = RD[Math.min(level, 6)];
          if (near(face.value, q, face.value === 1 ? 0.17 : 0.105)) color = WHITE;
          else if (near(face.value, [q[0] - 0.035, q[1] - 0.045], face.value === 1 ? 0.17 : 0.105)) color = RD[0];
          put(x, y, color);
        }
      }
    });
    const top = faces[0];
    const at = (a, b) => [top.o[0] + top.u[0] * a + top.v[0] * b, top.o[1] + top.u[1] * a + top.v[1] * b];
    line([at(0.08, 0.3), at(0.08, 0.08), at(0.34, 0.08)], RD[6]);
    rim();
    if (f >= 42 && f < 47) part(() => {
      const d = f - 42;
      for (const side of [-1, 1]) {
        line([[34 + side * (21 + d), 60], [34 + side * (25 + d), 60]], RD[5]);
        line([[34 + side * (20 + d), 55], [34 + side * (23 + d), 52]], RD[5]);
      }
    });
    star(21, 25, 4 * bump(f, 4, 11));
    star(50, 47, 2.8 * bump(f, 11, 9));
    star(54, 18, 3.2 * bump(f, 29, 10));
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
return play_dice_red_clear_16bit;
}
]);
