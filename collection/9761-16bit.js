window.pixelBatch("9761-16bit",[
function(){
const mon_baby_dragon_gold_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const TAU = Math.PI * 2;
  let cur = main, ox = 0, oy = 0;

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(s) { return s.split(" ").map(h => col("#" + h)); }
  const K = col("#251728"), W = col("#fffefd");

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (c && x > 1 && y > 1 && x < N - 2 && y < N - 2) cur[y * N + x] = c;
  }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    for (let i = 0; i < N * N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
    }
  }
  // 外周の太い輪郭
  function rim() {
    temp.set(main);
    for (let i = 0; i < N * N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = K;
    }
  }
  function at(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function wave(t, period, phase = 0) { return Math.sin(t / period * TAU + phase); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, l, x, y, d = 0.5) {
    const i = Math.floor(l * r.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return r[Math.max(0, Math.min(r.length - 1, i))];
  }
  // 左上から光を当てた球面の陰影（配列は暗い順）
  function ball(cx, cy, rx, ry, r, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, (-0.48 * u - 0.6 * v + 0.64 * z + 0.2) / 1.15, x, y, d);
    };
  }
  function oval(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      if (u * u + v * v > 1) return 0;
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  function poly(p, c) {
    let a = 99, b = 99, d = -99, e = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    scan(a, b, d, e, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1], yy = y + 0.013;
        if ((yi > yy) !== (yj > yy) && x + 0.007 < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 太さが変化する管。c が配列なら丸みの陰影を付ける
  function tube(p, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, len = [0];
    for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const total = len[len.length - 1] || 1;
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    scan(Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R, (x, y) => {
      let best = 99, ex = 0, ey = 0, w = 1;
      for (let i = 1; i < p.length; i++) {
        const ax = p[i - 1][0], ay = p[i - 1][1], dx = p[i][0] - ax, dy = p[i][1] - ay;
        const k = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
        const qx = x - ax - k * dx, qy = y - ay - k * dy;
        const rr = r0 + (r1 - r0) * (len[i - 1] + k * (len[i] - len[i - 1])) / total;
        const d = Math.hypot(qx, qy) - rr;
        if (d < best) { best = d; ex = qx; ey = qy; w = rr; }
      }
      if (best > 0.25) return 0;
      if (!Array.isArray(c)) return c;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return c[Math.max(0, Math.min(c.length - 1, Math.floor((l + 1) / 2 * c.length)))];
    });
  }
  function spark(x, y, r, c = W, edge = K) {
    if (r < 0) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      px(x, y, W);
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c : W;
        px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
      }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  function tw(t, start) {
    const d = (t - start + 48) % 48;
    return d < 10 ? [0, 1, 2, 2, 3, 3, 2, 1, 1, 0][d] : -1;
  }

  const GOLD = ramp("8a4510 c4760f eca716 ffd02e fff27c");
  const BELLY = ramp("c4842c e8b455 fbdc8c fff3c2");
  const RED = ramp("6e1430 a81c38 dc3a3a ff6e4c ffa274");
  const HORN = ramp("b08862 e4c69a fff2d6");
  const DARK = col("#7a3410"), PINK = col("#ff7d8c");
  
  function wing(x0, y0, a, k, far) {
    const ca = Math.cos(a), sa = Math.sin(a);
    const R = (u, v) => [x0 + (u * ca - v * sa) * k, y0 + (u * sa + v * ca) * k];
    const root = R(0, 0), elbow = R(-7, -16), tip = R(-17, -19);
    const p1 = R(-14, -10), p2 = R(-18, -2), p3 = R(-10, -2), p4 = R(-10, 8), p5 = R(1, 6);
    part(() => {
      poly([root, elbow, tip, p1, p2, p3, p4, p5], (x, y) => {
        const d = Math.hypot(x - elbow[0], y - elbow[1]) / (22 * k);
        return pick(RED, (far ? 0.55 : 0.92) - d * 0.55, x, y, 0.8);
      });
      path([elbow, p1], RED[0]); path([elbow, p2], RED[0]); path([elbow, p4], RED[0]);
      tube([root, elbow, tip], 2.2 * k, 0.8, far ? GOLD.slice(0, 3) : GOLD);
    });
  }
  
  function draw(t) {
    const flap = 0.26 * wave(t, 24), bob = Math.round(wave(t, 24, -1.2));
    wing(33, 33, 0.55 + flap * 0.8, 0.82, true);
    const wag = Math.round(2 * wave(t, 48));
    part(() => {
      tube([[26, 52], [18, 58], [12, 57], [11 + wag, 49]], 5.5, 2, GOLD);
      poly([[11 + wag, 41], [7 + wag, 49], [11 + wag, 48], [16 + wag, 50]], (x, y) => (x < 11 + wag ? RED[3] : RED[1]));
    });
    part(() => {
      poly([[24, 34], [16, 35], [22, 40]], RED[2]);
      poly([[21, 39], [13, 43], [20, 46]], RED[1]);
    });
    part(() => oval(31, 46, 13, 11.5, ball(31, 45, 14, 13, GOLD)));
    part(() => {
      oval(38, 47, 7, 9.5, ball(36, 45, 10, 12, BELLY));
      for (let y = 42; y <= 54; y += 4) path([[32, y - 1], [37, y + 1], [44, y]], BELLY[0]);
    }, DARK);
    part(() => {
      oval(26, 52, 8, 6.5, ball(25, 51, 9, 8, GOLD));
      oval(31, 58, 6.5, 2.8, ball(30, 57, 8, 4, GOLD));
    });
    for (const x of [33, 35, 37]) px(x, 60, HORN[2]);
    part(() => {
      tube([[42, 42], [45, 48], [44, 56]], 3.8, 3, GOLD);
      oval(46, 58, 4.5, 2.8, ball(45, 57, 6, 4, GOLD));
    });
    for (const x of [46, 48, 50]) px(x, 59, HORN[2]);
    wing(27, 37, flap, 0.9, false);
    at(0, bob, () => {
      part(() => poly([[33, 19], [28, 9], [33, 11], [38, 16]], (x, y) => (x + y < 44 ? HORN[2] : HORN[0])));
      part(() => {
        oval(39, 27, 12.5, 11, ball(39, 26, 14, 13, GOLD));
        oval(49, 31, 8.5, 6.5, ball(48, 29, 10, 8, GOLD));
      });
      part(() => poly([[42, 17], [43, 8], [46, 11], [48, 19]], (x) => (x < 45 ? HORN[2] : HORN[1])));
      part(() => poly([[30, 27], [23, 27], [27, 30], [24, 34], [31, 33]], (x, y) => (y < 30 ? GOLD[3] : GOLD[1])));
      part(() => oval(47, 35, 7.5, 2.8, ball(45, 34, 9, 4, BELLY)), DARK);
      path([[44, 33], [48, 35], [53, 34], [56, 32]], K);
      px(50, 36, W); px(50, 37, W);
      rect(53, 27, 2, 2, DARK);
      path([[31, 20], [34, 18], [38, 17]], GOLD[4]);
      px(33, 24, GOLD[4]); px(32, 27, GOLD[1]); px(34, 29, GOLD[1]); px(36, 34, GOLD[1]);
      if (t === 34 || t === 35) {
        path([[42, 26], [44, 28], [47, 26]], K);
      } else {
        rect(43, 21, 4, 8, K); rect(42, 23, 6, 4, K);
        rect(43, 22, 2, 3, W); px(46, 27, W);
        rect(43, 27, 3, 1, col("#a8301c"));
      }
      path([[41, 19], [45, 18], [48, 20]], DARK);
      rect(48, 30, 3, 2, PINK);
    });
    rim();
    for (let i = 0; i < 4; i++) {
      const p = ((t + i * 6) % 24) / 24;
      const x = 56 + p * 5 + wave(p, 1, i), y = 38 - p * 24 + (i % 2) * 2;
      spark(x, y + bob, p < 0.2 ? 0 : p < 0.65 ? 1 + i % 2 : 0, GOLD[3], col("#8a4510"));
    }
    spark(55, 11, tw(t, 8), GOLD[3], col("#8a4510"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main; ox = 0; oy = 0;
    draw(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mon_baby_dragon_gold_16bit;
},
function(){
const mon_plant_chomp_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const TAU = Math.PI * 2;
  let cur = main, ox = 0, oy = 0;

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(s) { return s.split(" ").map(h => col("#" + h)); }
  const K = col("#251728"), W = col("#fffefd");

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (c && x > 1 && y > 1 && x < N - 2 && y < N - 2) cur[y * N + x] = c;
  }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    for (let i = 0; i < N * N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
    }
  }
  // 外周の太い輪郭
  function rim() {
    temp.set(main);
    for (let i = 0; i < N * N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = K;
    }
  }
  function wave(t, period, phase = 0) { return Math.sin(t / period * TAU + phase); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, l, x, y, d = 0.5) {
    const i = Math.floor(l * r.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return r[Math.max(0, Math.min(r.length - 1, i))];
  }
  // 左上から光を当てた球面の陰影（配列は暗い順）
  function ball(cx, cy, rx, ry, r, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, (-0.48 * u - 0.6 * v + 0.64 * z + 0.2) / 1.15, x, y, d);
    };
  }
  function oval(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      if (u * u + v * v > 1) return 0;
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  function poly(p, c) {
    let a = 99, b = 99, d = -99, e = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    scan(a, b, d, e, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1], yy = y + 0.013;
        if ((yi > yy) !== (yj > yy) && x + 0.007 < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 太さが変化する管。c が配列なら丸みの陰影を付ける
  function tube(p, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, len = [0];
    for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const total = len[len.length - 1] || 1;
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    scan(Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R, (x, y) => {
      let best = 99, ex = 0, ey = 0, w = 1;
      for (let i = 1; i < p.length; i++) {
        const ax = p[i - 1][0], ay = p[i - 1][1], dx = p[i][0] - ax, dy = p[i][1] - ay;
        const k = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
        const qx = x - ax - k * dx, qy = y - ay - k * dy;
        const rr = r0 + (r1 - r0) * (len[i - 1] + k * (len[i] - len[i - 1])) / total;
        const d = Math.hypot(qx, qy) - rr;
        if (d < best) { best = d; ex = qx; ey = qy; w = rr; }
      }
      if (best > 0.25) return 0;
      if (!Array.isArray(c)) return c;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return c[Math.max(0, Math.min(c.length - 1, Math.floor((l + 1) / 2 * c.length)))];
    });
  }
  // 葉脈つきの葉（配列は暗い順の5色）
  function leaf(x0, y0, x1, y1, w, r) {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / L, uy = (y1 - y0) / L;
    const lit = 0.6 * ux - 0.8 * uy > 0 ? -1 : 1;
    scan(Math.min(x0, x1) - w, Math.min(y0, y1) - w, Math.max(x0, x1) + w, Math.max(y0, y1) + w, (x, y) => {
      const s = (x - x0) * ux + (y - y0) * uy, n = (y - y0) * ux - (x - x0) * uy;
      const k = s / L;
      if (k < 0 || k > 1) return 0;
      const h = w * Math.sin(Math.PI * Math.pow(k, 0.8));
      if (Math.abs(n) > h + 0.25) return 0;
      if (Math.abs(n) < 0.6 && k < 0.82) return r[4];
      const vein = ((s - Math.abs(n) * 0.9) % 6 + 6) % 6 < 1.1 && Math.abs(n) < h - 1;
      if (n * lit > 0) return vein ? r[2] : (Math.abs(n) > h - 1.6 ? r[4] : r[3]);
      return vein ? r[0] : (Math.abs(n) > h - 1.4 ? r[1] : r[2]);
    });
  }

  const BUD = ramp("6a0a2c 9e102c cc1a2e ee2c34 ff6656");
  const SPOT = ramp("e8881c ffc22c ffec7a");
  const LEAF = ramp("0e4a2c 177a34 2ea838 62d040 b4f266");
  const SEPAL = ramp("2c6a1c 5c9c1c 9cc828 d8e838 f8fa90");
  const GAPE = ramp("360822 5a0c30 7e1238");
  
  function jaw(hx, hy, a, side, rx, ry, spots) {
    const ca = Math.cos(a), sa = Math.sin(a);
    scan(hx - 16, hy - 34, hx + 40, hy + 30, (x, y) => {
      const u = (x - hx) * ca + (y - hy) * sa, v = (y - hy) * ca - (x - hx) * sa;
      if (v * side < -0.3) return 0;
      const e = ((u - rx) / (rx + 0.3)) ** 2 + (v / (ry + 0.3)) ** 2;
      if (e > 1) return 0;
      if (v * side < 2.6) return v * side < 1.4 ? BUD[0] : BUD[4];
      for (const s of spots) {
        const d = Math.hypot(u - s[0], v - s[1]);
        if (d <= s[2]) return d < s[2] - 1.2 ? SPOT[2] : (v - s[1] < 0 ? SPOT[1] : SPOT[0]);
      }
      const nx = (x - hx - rx) / rx, ny = (y - hy) / (ry + 2);
      return pick(BUD, 0.74 - nx * 0.28 - ny * 0.42 - e * 0.18, x, y, 0.7);
    });
  }
  
  function draw(t) {
    const beat = t % 24;
    const a = [0.32, 0.37, 0.41, 0.44, 0.46, 0.46, 0.45, 0.46, 0.44, 0.38, 0.24, 0.06, 0, 0, 0.07, 0.02, 0, 0, 0.03, 0.07, 0.12, 0.17, 0.23, 0.29][beat];
    const sway = Math.round(2 * wave(t, 48));
    const lf = wave(t, 24);
    const hx = 18 + sway, hy = 30 + (beat >= 11 && beat <= 13 ? 1 : 0);
    part(() => tube([[hx + 9, hy + 5], [23 + sway, 43], [31, 48], [33, 55]], 3.4, 4.2, LEAF));
    part(() => leaf(31, 55, 10, 45 + lf * 2, 6.5, LEAF));
    part(() => leaf(35, 54, 57, 47 - lf * 2, 6.5, LEAF));
    part(() => leaf(33, 55, 18, 59, 3.8, LEAF));
    part(() => leaf(34, 55, 49, 59, 3.8, LEAF));
    part(() => oval(33, 55, 5, 3.5, ball(32, 54, 7, 6, LEAF)));
    const up = (u, v) => [hx + u * Math.cos(-a) - v * Math.sin(-a), hy + u * Math.sin(-a) + v * Math.cos(-a)];
    const dn = (u, v) => [hx + u * Math.cos(a * 0.62) - v * Math.sin(a * 0.62), hy + u * Math.sin(a * 0.62) + v * Math.cos(a * 0.62)];
    if (a > 0.03) {
      part(() => {
        poly([[hx + 1, hy], up(31, 0), up(33, 2), dn(33, -2), dn(31, 0)], (x, y) => pick(GAPE, (x - hx) / 40, x, y, 1));
        const m = dn(22, -4);
        oval(m[0], m[1], 8, 3.2, ball(m[0] - 2, m[1] - 2, 11, 6, ramp("a8244c e04a6c ff7c90 ffb0b8")), a * 0.62);
      }, 0);
    }
    part(() => jaw(hx, hy, a * 0.62, 1, 17, 11, [[9, 7, 2.2], [20, 8, 2.8], [29, 6, 1.7]]));
    part(() => jaw(hx, hy, -a, -1, 17, 14, [[9, -7, 3.4], [20, -11, 2.5], [29, -5, 2], [16, -5, 1.3]]));
    for (const u of [14, 20, 26, 30.5]) part(() => poly([up(u - 2.2, -1), up(u + 2.2, -1), up(u + 0.4, 4.6)], W));
    for (const u of [17, 23, 28.5]) part(() => poly([dn(u - 2, 1), dn(u + 2, 1), dn(u - 0.3, -3.8)], col("#f2ecd8")));
    const top = up(12, -13);
    part(() => {
      leaf(top[0], top[1], top[0] - 9, top[1] - 3 + lf, 3, LEAF);
      leaf(top[0], top[1], top[0] + 1, top[1] - 6, 2.4, LEAF);
    });
    const e = up(23, -8);
    part(() => oval(e[0], e[1], 3.4, 3.8, W));
    rect(Math.round(e[0]), Math.round(e[1]) - 1, 3, 4, K);
    px(e[0], e[1] - 1, W);
    seg(e[0] - 4, e[1] - 6, e[0] + 3, e[1] - 3, K);
    seg(e[0] - 4, e[1] - 5, e[0] + 3, e[1] - 2, K);
    part(() => leaf(hx + 6, hy + 1, hx - 9, hy - 10, 4.6, SEPAL));
    part(() => leaf(hx + 6, hy + 2, hx - 11, hy + 5, 4.6, SEPAL));
    part(() => leaf(hx + 7, hy + 3, hx - 3, hy + 17, 4.6, SEPAL));
    part(() => oval(hx + 6, hy + 2, 3.5, 4.5, ball(hx + 5, hy + 1, 5, 6, SEPAL)));
    rim();
    if (beat >= 12 && beat <= 15) {
      const k = beat - 12;
      for (const [x, y, dx, dy] of [[53, 23, 1, -1], [54, 30, 1, 0], [53, 37, 1, 1]]) {
        part(() => seg(x + sway + dx * k, y + dy * k, x + sway + dx * (k + 2), y + dy * (k + 2), SPOT[2]), col("#8a3a10"));
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main; ox = 0; oy = 0;
    draw(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mon_plant_chomp_16bit;
},
function(){
const mon_snow_slime_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const TAU = Math.PI * 2;
  let cur = main, ox = 0, oy = 0;

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(s) { return s.split(" ").map(h => col("#" + h)); }
  const K = col("#251728"), W = col("#fffefd");

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (c && x > 1 && y > 1 && x < N - 2 && y < N - 2) cur[y * N + x] = c;
  }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    for (let i = 0; i < N * N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
    }
  }
  // 外周の太い輪郭
  function rim() {
    temp.set(main);
    for (let i = 0; i < N * N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = K;
    }
  }
  function wave(t, period, phase = 0) { return Math.sin(t / period * TAU + phase); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, l, x, y, d = 0.5) {
    const i = Math.floor(l * r.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return r[Math.max(0, Math.min(r.length - 1, i))];
  }
  // 左上から光を当てた球面の陰影（配列は暗い順）
  function ball(cx, cy, rx, ry, r, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, (-0.48 * u - 0.6 * v + 0.64 * z + 0.2) / 1.15, x, y, d);
    };
  }
  function oval(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      if (u * u + v * v > 1) return 0;
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  function poly(p, c) {
    let a = 99, b = 99, d = -99, e = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    scan(a, b, d, e, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1], yy = y + 0.013;
        if ((yi > yy) !== (yj > yy) && x + 0.007 < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function spark(x, y, r, c = W, edge = K) {
    if (r < 0) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      px(x, y, W);
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c : W;
        px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
      }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }

  const SNOW = ramp("7890c8 a8c2ec d2e3fb eef6ff ffffff");
  const SCARF = ramp("76102a b41c34 e4343e ff6a5c ffa48c");
  const TIN = ramp("26407a 3a68ac 569cd4 8cd0f0 d8f6ff");
  const ICE = col("#56689c"), BLUSH = col("#ff98b0");
  
  function draw(t) {
    const p = t % 24;
    const hop = [0, 0, 0, 1, 3, 6, 8, 9, 9, 8, 6, 3, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0][p];
    const w = [22, 23, 24, 21, 20, 20, 21, 21, 21, 21, 20, 20, 21, 24, 25, 24, 22, 21, 21, 22, 22, 22, 22, 22][p];
    const h = [33, 31, 29, 34, 36, 36, 34, 33, 33, 34, 35, 36, 34, 30, 28, 29, 32, 35, 34, 33, 33, 33, 33, 33][p];
    const cx = 34, base = 58 - hop, mid = base - Math.round(h * 0.42);
    const inBody = (x, y) => {
      const u = Math.abs(x - cx) / (w + 0.3);
      if (y <= mid) return u * u + ((mid - y) / (h - (base - mid) + 0.3)) ** 2 <= 1;
      return u * u * u + ((y - mid) / (base - mid + 0.3)) ** 3 <= 1;
    };
    const shade = ball(cx - 1, mid - 1, w + 1, h * 0.58, SNOW, 0.8);
    part(() => scan(cx - w - 1, base - h - 1, cx + w + 1, base + 1, (x, y) => (inBody(x, y) ? shade(x, y) : 0)));
    for (const [dx, dy] of [[-15, -3], [-11, -10], [13, -8], [16, 2], [-18, 6], [5, -13], [10, 11]]) {
      px(cx + dx, mid + dy, dx > 0 ? SNOW[1] : W);
      px(cx + dx + 1, mid + dy + 1, SNOW[1]);
    }
    const fy = mid - 3;
    if (p >= 5 && p <= 10) {
      for (const x of [cx - 9, cx + 7]) path([[x - 1, fy + 2], [x + 1, fy], [x + 3, fy + 2]], K);
    } else {
      for (const x of [cx - 9, cx + 7]) {
        rect(x, fy - 1, 4, 6, K); rect(x - 1, fy + 1, 6, 2, K);
        rect(x, fy, 2, 2, W); px(x + 3, fy + 3, W);
      }
    }
    path([[cx - 3, fy + 5], [cx - 1, fy + 6], [cx + 1, fy + 5], [cx + 3, fy + 6], [cx + 5, fy + 5]], K);
    rect(cx - 15, fy + 5, 4, 2, BLUSH); rect(cx + 13, fy + 5, 4, 2, BLUSH);
    const sy = base - Math.round(h * 0.24);
    part(() => scan(cx - w - 1, sy - 5, cx + w + 1, sy + 7, (x, y) => {
      const u = (x - cx) / w, c = sy + 3 * (1 - u * u) - 1;
      if (y < c - 2.6 || y > c + 2.8 || !inBody(x, y)) return 0;
      if (y < c - 1.4) return SCARF[4];
      if (y > c + 1.4) return SCARF[1];
      return u > 0.55 ? SCARF[1] : ((x + y * 2) % 7 === 0 ? SCARF[3] : SCARF[2]);
    }));
    const f = Math.round(2 * wave(t, 12)), lift = hop > 3 ? 3 : 0;
    part(() => {
      const kx = cx + 11, ky = sy + 2;
      poly([[kx, ky], [kx + 6, ky], [kx + 9 + f, ky + 7 - lift], [kx + 3 + f, ky + 9 - lift]], (x, y) => (x - kx - (y - ky) * 0.4 > 3 ? SCARF[1] : SCARF[2]));
      seg(kx + 4 + f, ky + 6 - lift, kx + 8 + f, ky + 5 - lift, W);
      oval(kx + 2, ky, 3.2, 2.8, ball(kx + 1, ky - 1, 5, 4, SCARF));
    });
    const top = base - h;
    const hx = cx - 5;
    part(() => {
      poly([[hx - 6, top - 8], [hx + 7, top - 9], [hx + 11, top + 4], [hx - 9, top + 6]], (x, y) => pick(TIN, 0.9 - (x - hx + 9) / 24, x, y, 0.7));
      oval(hx, top - 8, 6.5, 2.2, ball(hx - 2, top - 9, 9, 4, TIN), -0.06);
    });
    part(() => oval(hx + 1, top + 5, 11.5, 2.2, ball(hx - 3, top + 4, 14, 4, TIN), -0.09));
    path([[hx - 7, top - 1], [hx, top + 1], [hx + 9, top - 3]], TIN[0]);
    path([[hx - 7, top - 2], [hx, top], [hx + 9, top - 4]], TIN[4]);
    for (const [x, y] of [[hx - 8, top - 2], [hx + 9, top - 4]]) { rect(x, y, 2, 2, K); px(x, y, W); }
    rim();
    if (p >= 13 && p <= 19) {
      const k = p - 13;
      for (const side of [-1, 1]) {
        const x = cx + side * (w + 1 + Math.min(3, k));
        spark(x, base - 2 - k * 2, k < 4 ? 1 : 0, SNOW[2], ICE);
        spark(x - side * 3, base - 8 - k * 2 + (k > 3 ? k : 0), 0, SNOW[2], ICE);
      }
    }
    for (const [x, off, r] of [[9, 0, 2], [58, 17, 1], [55, 37, 2], [12, 29, 1]]) {
      const q = (t + off) % 48;
      spark(x + wave(t, 24, off) * 1.6, 8 + q * 0.5, q < 5 || q > 42 ? 0 : r, SNOW[2], ICE);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main; ox = 0; oy = 0;
    draw(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mon_snow_slime_16bit;
},
function(){
const mon_mini_griffin_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const TAU = Math.PI * 2;
  let cur = main, ox = 0, oy = 0;

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(s) { return s.split(" ").map(h => col("#" + h)); }
  const K = col("#251728"), W = col("#fffefd");

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (c && x > 1 && y > 1 && x < N - 2 && y < N - 2) cur[y * N + x] = c;
  }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    for (let i = 0; i < N * N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
    }
  }
  // 外周の太い輪郭
  function rim() {
    temp.set(main);
    for (let i = 0; i < N * N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = K;
    }
  }
  function at(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function wave(t, period, phase = 0) { return Math.sin(t / period * TAU + phase); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, l, x, y, d = 0.5) {
    const i = Math.floor(l * r.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return r[Math.max(0, Math.min(r.length - 1, i))];
  }
  // 左上から光を当てた球面の陰影（配列は暗い順）
  function ball(cx, cy, rx, ry, r, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, (-0.48 * u - 0.6 * v + 0.64 * z + 0.2) / 1.15, x, y, d);
    };
  }
  function oval(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      if (u * u + v * v > 1) return 0;
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  function poly(p, c) {
    let a = 99, b = 99, d = -99, e = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    scan(a, b, d, e, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1], yy = y + 0.013;
        if ((yi > yy) !== (yj > yy) && x + 0.007 < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 太さが変化する管。c が配列なら丸みの陰影を付ける
  function tube(p, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, len = [0];
    for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const total = len[len.length - 1] || 1;
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    scan(Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R, (x, y) => {
      let best = 99, ex = 0, ey = 0, w = 1;
      for (let i = 1; i < p.length; i++) {
        const ax = p[i - 1][0], ay = p[i - 1][1], dx = p[i][0] - ax, dy = p[i][1] - ay;
        const k = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
        const qx = x - ax - k * dx, qy = y - ay - k * dy;
        const rr = r0 + (r1 - r0) * (len[i - 1] + k * (len[i] - len[i - 1])) / total;
        const d = Math.hypot(qx, qy) - rr;
        if (d < best) { best = d; ex = qx; ey = qy; w = rr; }
      }
      if (best > 0.25) return 0;
      if (!Array.isArray(c)) return c;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return c[Math.max(0, Math.min(c.length - 1, Math.floor((l + 1) / 2 * c.length)))];
    });
  }
  function spark(x, y, r, c = W, edge = K) {
    if (r < 0) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      px(x, y, W);
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c : W;
        px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
      }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  function tw(t, start) {
    const d = (t - start + 48) % 48;
    return d < 10 ? [0, 1, 2, 2, 3, 3, 2, 1, 1, 0][d] : -1;
  }

  const FUR = ramp("8c4c12 bc7a1e e4a834 ffd058 fff09c");
  const PLUME = ramp("8c94c0 b8c4e6 e0e8fa ffffff");
  const BEAK = ramp("b85a0c ec8c14 ffbc22 ffe46c");
  const BROWN = col("#7a4018"), ROSE = col("#ff8c96");
  
  function wing(x0, y0, a, k, shift) {
    const ca = Math.cos(a), sa = Math.sin(a);
    const R = (u, v) => [x0 + (u * ca - v * sa) * k, y0 + (u * sa + v * ca) * k];
    const root = R(0, 0), elbow = R(-6, -15), tip = R(-17, -23);
    part(() => {
      poly([root, elbow, tip, R(-14, -16), R(-20, -14), R(-14, -10), R(-19, -6), R(-11, -5), R(-14, 2), R(-7, 1), R(-4, 7), R(3, 4)], (x, y) => {
        const d = Math.hypot(x - elbow[0], y - elbow[1]) / (22 * k);
        return pick(PLUME, 0.98 - d * 0.45 - shift, x, y, 0.6);
      });
      for (const [u, v] of [[-14, -16], [-14, -10], [-11, -5], [-7, 1]]) {
        const q = R(-4, -9), e = R(u, v);
        seg(q[0], q[1], e[0], e[1], PLUME[0]);
      }
      tube([root, elbow, tip], 2.6 * k, 1, shift ? PLUME.slice(0, 3) : PLUME);
      const q = R(-4, -8);
      oval(q[0], q[1], 4.5 * k, 3 * k, ball(q[0] - 1, q[1] - 1, 6, 5, PLUME), 1.1 + a);
    });
  }
  
  function draw(t) {
    const flap = 0.28 * wave(t, 24), bob = Math.round(wave(t, 24, -1.4));
    wing(33, 36, 0.62 + flap * 0.8, 0.85, 0.3);
    const wag = Math.round(3 * wave(t, 16));
    part(() => tube([[23, 53], [15, 55], [10, 49], [12 + wag, 41]], 3, 2, FUR));
    part(() => {
      oval(12 + wag, 39, 3.5, 4.5, ball(11 + wag, 38, 5, 6, ramp("6a3010 9c5416 d0861e f4b83c")), wag * 0.12);
      poly([[10 + wag, 37], [13 + wag * 1.5, 30], [15 + wag, 38]], col("#d0861e"));
    });
    part(() => oval(32, 47, 13, 10.5, ball(31, 45, 15, 13, FUR)));
    part(() => {
      tube([[46, 45], [49, 55]], 3.4, 3, FUR.slice(0, 3));
      oval(50, 57, 4, 2.6, ball(49, 56, 6, 4, FUR.slice(0, 4)));
    });
    part(() => {
      oval(24, 51, 9, 7.5, ball(23, 49, 10, 9, FUR));
      oval(30, 58, 6, 2.8, ball(29, 57, 8, 4, FUR));
    });
    for (const x of [32, 35]) seg(x, 58, x, 60, BROWN);
    part(() => {
      tube([[40, 45], [40, 55]], 4.2, 3.4, FUR);
      oval(42, 58, 5, 3, ball(40, 56, 7, 5, FUR));
    });
    for (const x of [41, 44]) seg(x, 58, x, 60, BROWN);
    wing(29, 39, flap, 0.93, 0);
    at(0, bob, () => {
      part(() => {
        poly([[33, 29], [52, 30], [54, 40], [50, 40], [49, 46], [45, 42], [42, 48], [39, 42], [35, 45], [34, 39], [30, 40]], (x, y) => pick(PLUME, 0.86 - (x - 33) / 48 - (y - 30) / 40, x, y, 0.6));
        path([[39, 38], [42, 42]], PLUME[1]); path([[46, 37], [48, 41]], PLUME[1]);
      });
      part(() => poly([[35, 19], [27, 8], [33, 10], [41, 13]], (x, y) => (y < 11 ? FUR[2] : PLUME[2])));
      part(() => oval(42, 25, 12, 11.5, ball(40, 23, 15, 15, PLUME)));
      part(() => poly([[42, 16], [48, 5], [49, 11], [51, 18]], (x, y) => (y < 9 ? FUR[2] : PLUME[3])));
      part(() => poly([[50, 31], [58, 31], [56, 34], [51, 34]], BEAK[0]));
      part(() => poly([[50, 22], [55, 21], [59, 23], [62, 27], [61, 33], [59, 34], [59, 30], [55, 31], [50, 31]], (x, y) => (y < 24 ? BEAK[3] : y > 28 ? BEAK[1] : BEAK[2])));
      seg(52, 23, 56, 23, W);
      px(56, 26, BEAK[0]); px(57, 26, BEAK[0]);
      path([[38, 20], [43, 16], [50, 19]], FUR[2]);
      path([[38, 19], [43, 15], [49, 17]], FUR[3]);
      if (t === 20 || t === 21) {
        path([[42, 24], [44, 26], [48, 24]], K);
      } else {
        oval(45, 24, 4, 4.5, FUR[2]);
        rect(43, 21, 4, 7, K); rect(42, 23, 6, 3, K);
        rect(43, 22, 2, 2, W); px(46, 26, W);
      }
      rect(46, 30, 3, 2, ROSE);
      px(33, 26, PLUME[0]); px(34, 29, PLUME[0]); px(36, 32, PLUME[0]); px(33, 22, W);
    });
    rim();
    spark(57, 12, tw(t, 4), FUR[3], BROWN);
    spark(56, 48, tw(t, 28), FUR[3], BROWN);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main; ox = 0; oy = 0;
    draw(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mon_mini_griffin_16bit;
},
function(){
const equip_wooden_sword_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const TAU = Math.PI * 2;
  let cur = main, ox = 0, oy = 0;

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(s) { return s.split(" ").map(h => col("#" + h)); }
  const K = col("#251728"), W = col("#fffefd");

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (c && x > 1 && y > 1 && x < N - 2 && y < N - 2) cur[y * N + x] = c;
  }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    for (let i = 0; i < N * N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
    }
  }
  // 外周の太い輪郭
  function rim() {
    temp.set(main);
    for (let i = 0; i < N * N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = K;
    }
  }
  function wave(t, period, phase = 0) { return Math.sin(t / period * TAU + phase); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, l, x, y, d = 0.5) {
    const i = Math.floor(l * r.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return r[Math.max(0, Math.min(r.length - 1, i))];
  }
  // 左上から光を当てた球面の陰影（配列は暗い順）
  function ball(cx, cy, rx, ry, r, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, (-0.48 * u - 0.6 * v + 0.64 * z + 0.2) / 1.15, x, y, d);
    };
  }
  function oval(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      if (u * u + v * v > 1) return 0;
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  // 軸方向 s と直交方向 n の座標で描く（n が負の側が光の当たる面）
  function axis(x0, y0, a, s0, s1, half, fn) {
    const ca = Math.cos(a), sa = Math.sin(a);
    const xs = [], ys = [];
    for (const s of [s0, s1]) for (const n of [-half, half]) { xs.push(x0 + ca * s - sa * n); ys.push(y0 + sa * s + ca * n); }
    scan(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      const s = (x - x0) * ca + (y - y0) * sa, n = (y - y0) * ca - (x - x0) * sa;
      if (s < s0 || s > s1 || Math.abs(n) > half) return 0;
      return fn(s, n, x, y);
    });
  }
  function spark(x, y, r, c = W, edge = K) {
    if (r < 0) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      px(x, y, W);
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c : W;
        px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
      }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  function tw(t, start) {
    const d = (t - start + 48) % 48;
    return d < 10 ? [0, 1, 2, 2, 3, 3, 2, 1, 1, 0][d] : -1;
  }

  const WOOD = ramp("6a3614 98561f c4832f e8ae54 ffd88c");
  const HIDE = ramp("3c1c12 6c341a 98522a c27a3e");
  const CORD = ramp("9a7038 d4ac64 f8dc9c");
  const SHINE = col("#fff4cc"), AMBER = col("#e8ae54");
  
  function draw(t) {
    const x0 = 13, y0 = 55, a = -Math.PI / 4 + 0.07 * wave(t, 48);
    const g = 20 + t * 2.3;
    part(() => axis(x0, y0, a, 22, 64, 6, (s, n) => {
      const h = s < 56 ? 5.6 : 5.6 * Math.sqrt(Math.max(0, (64 - s) / 8));
      if (Math.abs(n) > h) return 0;
      if (Math.abs(s - g + n * 0.15) < 1.3) return SHINE;
      const grain = ((n * 2.6 + Math.sin(s * 0.21) * 2.2 + s * 0.09) % 6 + 6) % 6 < 1;
      const knot = Math.hypot((s - 37) / 2.6, (n - 2) / 1.4);
      if (knot < 1) return knot < 0.5 ? WOOD[0] : WOOD[1];
      if (Math.abs(n - 0.2) < 0.6 && s < 55) return WOOD[1];
      if (n < -3.4) return WOOD[4];
      if (n < 0) return grain ? WOOD[2] : WOOD[3];
      if (n > 3.6) return WOOD[1];
      return grain ? WOOD[1] : WOOD[2];
    }));
    part(() => axis(x0, y0, a, 4, 19, 3.4, (s, n) => {
      const band = ((s + n * 0.8) % 3.6 + 3.6) % 3.6;
      if (band < 1) return HIDE[0];
      return n < -1.2 ? HIDE[3] : n > 1.4 ? HIDE[1] : HIDE[2];
    }));
    part(() => axis(x0, y0, a, 17, 26, 11.5, (s, n) => {
      const c = 20.5 + (n * n) / 55;
      if (Math.abs(s - c) > 3 - Math.max(0, Math.abs(n) - 9.5) * 0.8) return 0;
      if (Math.abs(n) < 3) return ((s - n) % 2.6 + 2.6) % 2.6 < 0.9 ? CORD[0] : n < 0 ? CORD[2] : CORD[1];
      return s - c > 0.6 ? (n < 0 ? WOOD[3] : WOOD[2]) : s - c < -1.4 ? WOOD[0] : WOOD[1];
    }));
    const p = [x0 + Math.cos(a) * 2.5, y0 + Math.sin(a) * 2.5];
    part(() => oval(p[0], p[1], 4.3, 4.3, ball(p[0], p[1], 5, 5, WOOD)));
    rim();
    const tip = [x0 + Math.cos(a) * 60, y0 + Math.sin(a) * 60];
    spark(tip[0] - 1, tip[1], tw(t, 16), AMBER, col("#6a3614"));
    spark(18, 17, tw(t, 34) - 1, AMBER, col("#6a3614"));
    spark(52, 48, tw(t, 2) - 1, AMBER, col("#6a3614"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main; ox = 0; oy = 0;
    draw(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return equip_wooden_sword_16bit;
},
function(){
const equip_iron_broad_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const TAU = Math.PI * 2;
  let cur = main, ox = 0, oy = 0;

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(s) { return s.split(" ").map(h => col("#" + h)); }
  const K = col("#251728"), W = col("#fffefd");

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (c && x > 1 && y > 1 && x < N - 2 && y < N - 2) cur[y * N + x] = c;
  }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    for (let i = 0; i < N * N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
    }
  }
  // 外周の太い輪郭
  function rim() {
    temp.set(main);
    for (let i = 0; i < N * N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = K;
    }
  }
  function at(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function wave(t, period, phase = 0) { return Math.sin(t / period * TAU + phase); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, l, x, y, d = 0.5) {
    const i = Math.floor(l * r.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return r[Math.max(0, Math.min(r.length - 1, i))];
  }
  // 左上から光を当てた球面の陰影（配列は暗い順）
  function ball(cx, cy, rx, ry, r, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, (-0.48 * u - 0.6 * v + 0.64 * z + 0.2) / 1.15, x, y, d);
    };
  }
  function oval(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      if (u * u + v * v > 1) return 0;
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  // 軸方向 s と直交方向 n の座標で描く（n が負の側が光の当たる面）
  function axis(x0, y0, a, s0, s1, half, fn) {
    const ca = Math.cos(a), sa = Math.sin(a);
    const xs = [], ys = [];
    for (const s of [s0, s1]) for (const n of [-half, half]) { xs.push(x0 + ca * s - sa * n); ys.push(y0 + sa * s + ca * n); }
    scan(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      const s = (x - x0) * ca + (y - y0) * sa, n = (y - y0) * ca - (x - x0) * sa;
      if (s < s0 || s > s1 || Math.abs(n) > half) return 0;
      return fn(s, n, x, y);
    });
  }
  function spark(x, y, r, c = W, edge = K) {
    if (r < 0) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      px(x, y, W);
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c : W;
        px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
      }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  function tw(t, start) {
    const d = (t - start + 48) % 48;
    return d < 10 ? [0, 1, 2, 2, 3, 3, 2, 1, 1, 0][d] : -1;
  }

  const IRON = ramp("3c4466 626c94 8c98bc bcc8e2 e6eefc");
  const HILT = ramp("3a1e2c 5e2c38 8a4448 b46458");
  const GEM = ramp("7a1030 d02440 ff6a60");
  
  function draw(t) {
    const x0 = 12, y0 = 56, a = -Math.PI / 4;
    const bob = Math.round(wave(t, 48));
    const g = 14 + (t % 24) * 3.4;
    at(0, bob, () => {
      part(() => axis(x0, y0, a, 21, 65, 8.5, (s, n) => {
        const h = s < 53 ? 8 : 8 * (65 - s) / 12;
        if (Math.abs(n) > h) return 0;
        const d = s - g - n * 0.12;
        if (d > -1.6 && d < 1.6) return W;
        if (d > 2.6 && d < 3.8) return IRON[4];
        const edge = h - Math.abs(n);
        if (Math.abs(n) < 2.2 && s < 52) return Math.abs(n) < 0.6 ? IRON[3] : n < 0 ? IRON[1] : IRON[2];
        if (n < 0) return edge < 1.6 ? W : edge < 2.8 ? IRON[4] : IRON[3];
        return edge < 1.6 ? IRON[3] : edge < 2.8 ? IRON[1] : IRON[2];
      }));
      part(() => axis(x0, y0, a, 4, 18, 3.6, (s, n) => {
        if (((s - n * 0.9) % 3.8 + 3.8) % 3.8 < 1) return HILT[0];
        return n < -1.4 ? HILT[3] : n > 1.4 ? HILT[1] : HILT[2];
      }));
      part(() => axis(x0, y0, a, 15, 27, 13.5, (s, n) => {
        const m = Math.abs(n);
        const c = 20.5 + Math.max(0, m - 8) * 0.55;
        const th = m > 9.5 ? 3.6 : 2.7;
        if (Math.abs(s - c) > th || m > 13) return 0;
        if (s - c > 1) return n < 0 ? IRON[4] : IRON[3];
        if (s - c < -1.2) return IRON[0];
        return n < 0 ? IRON[2] : IRON[1];
      }));
      const c = [x0 + Math.cos(a) * 20.5, y0 + Math.sin(a) * 20.5];
      part(() => oval(c[0], c[1], 3.4, 3.4, ball(c[0], c[1], 4, 4, GEM)));
      px(c[0] - 1, c[1] - 1, W);
      const p = [x0 + Math.cos(a) * 3, y0 + Math.sin(a) * 3];
      part(() => oval(p[0], p[1], 4.4, 4.4, ball(p[0], p[1], 5, 5, IRON)));
      for (const s of [31, 37, 43]) px(x0 + Math.cos(a) * s, y0 + Math.sin(a) * s, IRON[0]);
    });
    rim();
    spark(x0 + Math.cos(a) * 60, y0 + Math.sin(a) * 60 + bob, tw(t % 24, 13), IRON[3], IRON[0]);
    spark(20, 16, tw(t, 30) - 1, IRON[3], IRON[0]);
    spark(54, 46, tw(t, 6) - 1, IRON[3], IRON[0]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main; ox = 0; oy = 0;
    draw(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return equip_iron_broad_16bit;
},
function(){
const equip_crystal_sword_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const TAU = Math.PI * 2;
  let cur = main, ox = 0, oy = 0;

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(s) { return s.split(" ").map(h => col("#" + h)); }
  const K = col("#251728"), W = col("#fffefd");

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (c && x > 1 && y > 1 && x < N - 2 && y < N - 2) cur[y * N + x] = c;
  }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    for (let i = 0; i < N * N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
    }
  }
  // 外周の太い輪郭
  function rim() {
    temp.set(main);
    for (let i = 0; i < N * N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = K;
    }
  }
  function at(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function wave(t, period, phase = 0) { return Math.sin(t / period * TAU + phase); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, l, x, y, d = 0.5) {
    const i = Math.floor(l * r.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return r[Math.max(0, Math.min(r.length - 1, i))];
  }
  // 左上から光を当てた球面の陰影（配列は暗い順）
  function ball(cx, cy, rx, ry, r, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, (-0.48 * u - 0.6 * v + 0.64 * z + 0.2) / 1.15, x, y, d);
    };
  }
  function oval(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      if (u * u + v * v > 1) return 0;
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  function poly(p, c) {
    let a = 99, b = 99, d = -99, e = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    scan(a, b, d, e, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1], yy = y + 0.013;
        if ((yi > yy) !== (yj > yy) && x + 0.007 < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 軸方向 s と直交方向 n の座標で描く（n が負の側が光の当たる面）
  function axis(x0, y0, a, s0, s1, half, fn) {
    const ca = Math.cos(a), sa = Math.sin(a);
    const xs = [], ys = [];
    for (const s of [s0, s1]) for (const n of [-half, half]) { xs.push(x0 + ca * s - sa * n); ys.push(y0 + sa * s + ca * n); }
    scan(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      const s = (x - x0) * ca + (y - y0) * sa, n = (y - y0) * ca - (x - x0) * sa;
      if (s < s0 || s > s1 || Math.abs(n) > half) return 0;
      return fn(s, n, x, y);
    });
  }
  function spark(x, y, r, c = W, edge = K) {
    if (r < 0) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      px(x, y, W);
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c : W;
        px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
      }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  function tw(t, start) {
    const d = (t - start + 48) % 48;
    return d < 10 ? [0, 1, 2, 2, 3, 3, 2, 1, 1, 0][d] : -1;
  }

  const CRY = ramp("1c5890 2a8cc4 50c0e4 92e4f4 dcfaff");
  const SILVER = ramp("424c78 7480ac a8b6da dce6fc ffffff");
  const WRAP = ramp("18246c 2c44a8 4a70d8 80a8f4");
  const PRISM = ramp("ff9ce0 ffee90 a0ffc8 c8b0ff");
  
  function draw(t) {
    const fl = Math.round(wave(t, 48));
    const band = 16 + (t % 24) * 2.2;
    at(0, fl, () => {
      const x0 = 34, y0 = 62, a = -Math.PI / 2;
      part(() => axis(x0, y0, a, 23, 55, 8.5, (s, n) => {
        const jag = s < 43 ? (((s - 20 + 11) % 11) / 11) * 1.6 : 1;
        const h = s < 43 ? 6.4 + jag : 7.8 * (55 - s) / 12;
        if (Math.abs(n) > h) return 0;
        if (Math.abs(n) < 0.6) return CRY[4];
        if (Math.abs(s - band + n * 0.7) < 1.4) return PRISM[Math.floor((s + n + 48) / 4) % 4];
        const facet = Math.floor((s + Math.abs(n) * 1.5) / 8) % 2;
        if (((s + Math.abs(n) * 1.5) % 8) < 1) return n < 0 ? W : CRY[3];
        if (n < 0) return h + n < 1.5 ? CRY[4] : CRY[facet ? 3 : 2];
        return h - n < 1.5 ? CRY[0] : CRY[facet ? 2 : 1];
      }), col("#18306a"));
      part(() => axis(x0, y0, a, 7, 20, 3, (s, n) => {
        if (((s + n) % 4 + 4) % 4 < 1) return SILVER[3];
        return WRAP[n < -1 ? 3 : n > 1 ? 1 : 2];
      }));
      part(() => {
        poly([[34, 36], [40, 38], [46, 37], [50, 33], [52, 37], [48, 42], [40, 43], [34, 45], [28, 43], [20, 42], [16, 37], [18, 33], [22, 37], [28, 38]], (x, y) => {
          return pick(SILVER, 0.95 - (y - 34) / 14 - (x > 34 ? 0.2 : 0), x, y, 0.6);
        });
        path([[20, 37], [24, 40], [30, 40]], SILVER[0]);
        path([[48, 37], [44, 40], [38, 40]], SILVER[0]);
      });
      part(() => oval(34, 40, 3.6, 3.8, ball(33, 39, 5, 5, CRY)));
      px(33, 38, W); px(32, 39, W);
      part(() => oval(34, 56.5, 3.8, 3.6, ball(33, 55, 5, 5, SILVER)));
      rect(33, 56, 2, 2, CRY[2]); px(33, 56, W);
    });
    rim();
    spark(19, 17, tw(t, 0), PRISM[0], col("#7a2c6c"));
    spark(49, 23, tw(t, 12), PRISM[1], col("#8a5a10"));
    spark(21, 28 + fl, tw(t, 24) - 1, PRISM[2], col("#146850"));
    spark(50, 50, tw(t, 36), PRISM[3], col("#4a2c8c"));
    spark(34, 9 + fl, tw(t, 18) - 1, CRY[3], col("#18306a"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main; ox = 0; oy = 0;
    draw(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return equip_crystal_sword_16bit;
},
function(){
const equip_wooden_buckler_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const TAU = Math.PI * 2;
  let cur = main, ox = 0, oy = 0;

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(s) { return s.split(" ").map(h => col("#" + h)); }
  const K = col("#251728"), W = col("#fffefd");

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (c && x > 1 && y > 1 && x < N - 2 && y < N - 2) cur[y * N + x] = c;
  }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    for (let i = 0; i < N * N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
    }
  }
  // 外周の太い輪郭
  function rim() {
    temp.set(main);
    for (let i = 0; i < N * N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = K;
    }
  }
  function wave(t, period, phase = 0) { return Math.sin(t / period * TAU + phase); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, l, x, y, d = 0.5) {
    const i = Math.floor(l * r.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return r[Math.max(0, Math.min(r.length - 1, i))];
  }
  // 左上から光を当てた球面の陰影（配列は暗い順）
  function ball(cx, cy, rx, ry, r, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, (-0.48 * u - 0.6 * v + 0.64 * z + 0.2) / 1.15, x, y, d);
    };
  }
  function oval(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      if (u * u + v * v > 1) return 0;
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function spark(x, y, r, c = W, edge = K) {
    if (r < 0) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      px(x, y, W);
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c : W;
        px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
      }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  function tw(t, start) {
    const d = (t - start + 48) % 48;
    return d < 10 ? [0, 1, 2, 2, 3, 3, 2, 1, 1, 0][d] : -1;
  }

  const WOOD = ramp("4e2410 7a3c16 a85c22 d08636 f0b25c");
  const LEATHER = ramp("4a1c14 70301a 944620 b8622c d8864a");
  const BRASS = ramp("704008 aa700c dca41c ffd43c fff4ac");
  const STITCH = col("#f8d8a0");
  
  function draw(t) {
    const dy = Math.round(wave(t, 48));
    const cx = 33, cy = 33 + dy;
    part(() => oval(cx + 3, cy + 2.5, 25, 25, (x, y) => (x - cx > 12 ? WOOD[0] : WOOD[1])));
    part(() => oval(cx, cy, 25, 25, (x, y) => {
      const r = Math.hypot(x - cx, y - cy), q = Math.atan2(y - cy, x - cx);
      const lit = -(Math.cos(q) * 0.6 + Math.sin(q) * 0.8);
      const turn = ((q + 0.4) % (TAU / 8) + TAU / 8) % (TAU / 8);
      if (turn * r < 1.1) return WOOD[0];
      let l = 2 + lit * 1.6 + (r > 23.6 ? -1 : 0) + (r < 20.8 ? -0.6 : 0);
      if (Math.abs(r - 22.3 - Math.sin(q * 11) * 0.5) < 0.55) l -= 1;
      return WOOD[Math.max(0, Math.min(4, Math.round(l)))];
    }));
    part(() => oval(cx, cy, 18.5, 18.5, (x, y) => {
      const u = (x - cx) / 19, v = (y - cy) / 19, r = Math.hypot(x - cx, y - cy);
      let l = 0.56 - u * 0.26 - v * 0.36 - (u * u + v * v) * 0.1;
      if (r > 17 && u + v < -0.2) l -= 0.3;
      if ((x * 7 + y * 13) % 23 === 0) l -= 0.18;
      return pick(LEATHER, l, x, y, 0.8);
    }));
    for (let i = 0; i < 40; i++) {
      const q = i * TAU / 40;
      if (i % 2) continue;
      seg(cx + Math.cos(q) * 15.5, cy + Math.sin(q) * 15.5, cx + Math.cos(q + 0.07) * 15.5, cy + Math.sin(q + 0.07) * 15.5, STITCH);
    }
    path([[cx - 12, cy + 4], [cx - 9, cy + 7]], LEATHER[0]);
    path([[cx - 11, cy + 3], [cx - 8, cy + 6]], LEATHER[4]);
    path([[cx + 8, cy - 11], [cx + 11, cy - 7]], LEATHER[1]);
    for (let i = 0; i < 8; i++) {
      const q = i * TAU / 8 + 0.01;
      const x = cx + Math.cos(q) * 21.6, y = cy + Math.sin(q) * 21.6;
      part(() => oval(x, y, 1.4, 1.4, BRASS[2]));
      px(x - 0.6, y - 0.6, BRASS[4]); px(x + 0.6, y + 0.6, BRASS[1]);
    }
    part(() => oval(cx, cy, 10, 10, ball(cx, cy, 11, 11, BRASS.slice(0, 4))));
    const sweep = -14 + (t % 24) * 2;
    part(() => oval(cx, cy, 6.8, 6.8, (x, y) => {
      const d = (x - cx) + (y - cy) - sweep;
      if (d > -2.2 && d < 1.2) return BRASS[4];
      return ball(cx, cy, 7.4, 7.4, BRASS)(x, y);
    }), BRASS[0]);
    rect(cx - 4, cy - 4, 2, 2, W); px(cx - 2, cy - 4, BRASS[4]); px(cx - 4, cy - 2, BRASS[4]);
    rim();
    spark(cx - 4, cy - 4, tw(t, 14), BRASS[3], BRASS[0]);
    spark(cx + 6, cy + 4, tw(t, 24) - 1, BRASS[3], BRASS[0]);
    spark(58, 10, tw(t, 36) - 1, BRASS[3], BRASS[0]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main; ox = 0; oy = 0;
    draw(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return equip_wooden_buckler_16bit;
},
function(){
const equip_magic_shield_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const TAU = Math.PI * 2;
  let cur = main, ox = 0, oy = 0;

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(s) { return s.split(" ").map(h => col("#" + h)); }
  const K = col("#251728"), W = col("#fffefd");

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (c && x > 1 && y > 1 && x < N - 2 && y < N - 2) cur[y * N + x] = c;
  }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    for (let i = 0; i < N * N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
    }
  }
  // 外周の太い輪郭
  function rim() {
    temp.set(main);
    for (let i = 0; i < N * N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = K;
    }
  }
  function at(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function wave(t, period, phase = 0) { return Math.sin(t / period * TAU + phase); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, l, x, y, d = 0.5) {
    const i = Math.floor(l * r.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return r[Math.max(0, Math.min(r.length - 1, i))];
  }
  // 左上から光を当てた球面の陰影（配列は暗い順）
  function ball(cx, cy, rx, ry, r, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, (-0.48 * u - 0.6 * v + 0.64 * z + 0.2) / 1.15, x, y, d);
    };
  }
  function oval(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      if (u * u + v * v > 1) return 0;
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  function poly(p, c) {
    let a = 99, b = 99, d = -99, e = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    scan(a, b, d, e, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1], yy = y + 0.013;
        if ((yi > yy) !== (yj > yy) && x + 0.007 < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function spark(x, y, r, c = W, edge = K) {
    if (r < 0) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      px(x, y, W);
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c : W;
        px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
      }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  function tw(t, start) {
    const d = (t - start + 48) % 48;
    return d < 10 ? [0, 1, 2, 2, 3, 3, 2, 1, 1, 0][d] : -1;
  }

  const FRAME = ramp("424c78 6e7aa8 9eaad0 d4def6 ffffff");
  const AURA = ramp("10247c 1844b4 2474e0 3cb0fc 8ce4ff dcfcff");
  const JEWEL = ramp("14287c 2860d0 50b4ff c8f4ff");
  
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j], yy = y + 0.013;
      if ((a[1] > yy) !== (b[1] > yy) && x + 0.007 < (b[0] - a[0]) * (yy - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  }
  
  function draw(t) {
    const dy = Math.round(wave(t, 48));
    const outer = [[34, 7], [42, 11], [50, 12], [57, 10], [56, 30], [51, 44], [43, 54], [34, 60], [25, 54], [17, 44], [12, 30], [11, 10], [18, 12], [26, 11]];
    const inner = [[34, 13], [42, 17], [50, 17], [50, 29], [46, 41], [41, 48], [34, 53], [27, 48], [22, 41], [18, 29], [18, 17], [26, 17]];
    at(0, dy, () => {
      part(() => poly(outer, (x, y) => {
        let l = 0.95 - (x - 10) / 75 - (y - 6) / 90;
        if (!inside(outer, x - 2, y - 2)) l = 1;
        else if (!inside(outer, x + 2, y + 2)) l = 0.22;
        return pick(FRAME, l, x, y, 0.5);
      }));
      part(() => poly(inner, (x, y) => {
        const d = Math.hypot(x - 34, (y - 31) * 0.9);
        const m = ((d - t * 0.75) % 12 + 12) % 12;
        let l = 4 - d / 7;
        if (m < 1.5) l += 2;
        else if (m < 3) l += 1;
        if ((x + y) % 9 === 0 || (x - y + 72) % 9 === 0) l += 0.7;
        if (!inside(inner, x - 2, y - 2)) l = 0;
        return pick(AURA, l / 6 + 0.05, x, y, 0.9);
      }), FRAME[0]);
      const r = 9 + Math.round(wave(t, 24));
      part(() => poly([[34, 31 - r - 3], [36.5, 28.5], [34 + r, 31], [36.5, 33.5], [34, 31 + r + 3], [31.5, 33.5], [34 - r, 31], [31.5, 28.5]], (x, y) => (x + y < 64 ? W : AURA[4])), AURA[1]);
      oval(34, 31, 2.4, 2.4, JEWEL[2]); px(33, 30, W);
      for (const [x, y, s] of [[34, 11, 3.3], [15, 14, 2.4], [53, 14, 2.4], [34, 56.5, 2.5]]) {
        part(() => oval(x, y, s, s, ball(x - 0.5, y - 0.5, s + 0.8, s + 0.8, JEWEL)), FRAME[0]);
        px(x - 1, y - 1, W);
      }
      for (const x of [15, 53]) { rect(x, 27, 1, 8, FRAME[0]); rect(x - 1, 30, 3, 2, FRAME[4]); }
    });
    rim();
    spark(8, 44, tw(t, 4) - 1, AURA[3], AURA[1]);
    spark(59, 41, tw(t, 20) - 1, AURA[3], AURA[1]);
    spark(55, 55, tw(t, 32), AURA[3], AURA[1]);
    spark(11, 56, tw(t, 42) - 1, AURA[3], AURA[1]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main; ox = 0; oy = 0;
    draw(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return equip_magic_shield_16bit;
},
function(){
const equip_steel_spear_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const TAU = Math.PI * 2;
  let cur = main, ox = 0, oy = 0;

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(s) { return s.split(" ").map(h => col("#" + h)); }
  const K = col("#251728"), W = col("#fffefd");

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (c && x > 1 && y > 1 && x < N - 2 && y < N - 2) cur[y * N + x] = c;
  }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    for (let i = 0; i < N * N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
    }
  }
  // 外周の太い輪郭
  function rim() {
    temp.set(main);
    for (let i = 0; i < N * N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = K;
    }
  }
  function at(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function wave(t, period, phase = 0) { return Math.sin(t / period * TAU + phase); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, l, x, y, d = 0.5) {
    const i = Math.floor(l * r.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return r[Math.max(0, Math.min(r.length - 1, i))];
  }
  // 左上から光を当てた球面の陰影（配列は暗い順）
  function ball(cx, cy, rx, ry, r, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, (-0.48 * u - 0.6 * v + 0.64 * z + 0.2) / 1.15, x, y, d);
    };
  }
  function oval(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      if (u * u + v * v > 1) return 0;
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  function poly(p, c) {
    let a = 99, b = 99, d = -99, e = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    scan(a, b, d, e, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1], yy = y + 0.013;
        if ((yi > yy) !== (yj > yy) && x + 0.007 < (xj - xi) * (yy - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  // 軸方向 s と直交方向 n の座標で描く（n が負の側が光の当たる面）
  function axis(x0, y0, a, s0, s1, half, fn) {
    const ca = Math.cos(a), sa = Math.sin(a);
    const xs = [], ys = [];
    for (const s of [s0, s1]) for (const n of [-half, half]) { xs.push(x0 + ca * s - sa * n); ys.push(y0 + sa * s + ca * n); }
    scan(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      const s = (x - x0) * ca + (y - y0) * sa, n = (y - y0) * ca - (x - x0) * sa;
      if (s < s0 || s > s1 || Math.abs(n) > half) return 0;
      return fn(s, n, x, y);
    });
  }
  function spark(x, y, r, c = W, edge = K) {
    if (r < 0) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      px(x, y, W);
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c : W;
        px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
      }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  function tw(t, start) {
    const d = (t - start + 48) % 48;
    return d < 10 ? [0, 1, 2, 2, 3, 3, 2, 1, 1, 0][d] : -1;
  }

  const STEEL = ramp("343c5e 586490 8894bc bcc8e4 eef4ff");
  const SHAFT = ramp("283050 455078 6a76a2 a4b0d4");
  const HIDE = ramp("42201c 70362a 9c5436 c47c4c");
  const TASSEL = ramp("122270 1e3ca8 2c62dc 4a94fc 9cd0ff");
  
  function draw(t) {
    const x0 = 9, y0 = 59, a = -Math.PI / 4;
    const ca = Math.cos(a), sa = Math.sin(a);
    const bob = Math.round(wave(t, 48));
    const at_ = s => [x0 + ca * s, y0 + sa * s];
    at(0, bob, () => {
      part(() => axis(x0, y0, a, 2, 50, 2.3, (s, n) => SHAFT[n < -1 ? 3 : n < 0.2 ? 2 : n < 1.3 ? 1 : 0]));
      part(() => axis(x0, y0, a, 15, 28, 2.8, (s, n) => {
        if (s < 16.5 || s > 26.5) return STEEL[n < 0 ? 4 : 2];
        if (((s + n) % 3.4 + 3.4) % 3.4 < 1) return HIDE[0];
        return HIDE[n < -1 ? 3 : n > 1 ? 1 : 2];
      }));
      const b = at_(2.5);
      part(() => oval(b[0], b[1], 3, 3, ball(b[0], b[1], 4, 4, STEEL)));
      part(() => axis(x0, y0, a, 51, 74, 7, (s, n) => {
        const h = s < 57 ? 2.5 + (s - 51) * 0.72 : 6.9 * (74 - s) / 17;
        if (Math.abs(n) > h) return 0;
        const g = 46 + (t % 24) * 2.4;
        if (Math.abs(s - g + n * 0.2) < 1.2) return W;
        if (Math.abs(n) < 0.7) return STEEL[4];
        const edge = h - Math.abs(n);
        if (n < 0) return edge < 1.3 ? W : STEEL[3];
        return edge < 1.3 ? STEEL[2] : STEEL[1];
      }));
      part(() => axis(x0, y0, a, 46, 53, 7.5, (s, n) => {
        const m = Math.abs(n);
        if (m > 3.8 && (s < 49 + (m - 3.8) * 0.5 || s > 51.6 + (m - 3.8) * 0.3)) return 0;
        if (s > 51.6) return STEEL[n < 0 ? 4 : 2];
        if (s < 47.4) return STEEL[n < 0 ? 3 : 0];
        return STEEL[n < -2 ? 4 : n < 1 ? 3 : 1];
      }));
      const c = at_(50);
      oval(c[0], c[1], 1.7, 1.7, TASSEL[3]); px(c[0] - 1, c[1] - 1, W);
      const k = at_(45);
      const w = wave(t, 16) * 2, w2 = wave(t, 16, -1.4) * 1.6;
      const kx = Math.round(k[0]) + 1, ky = Math.round(k[1]) + 3;
      const ends = [[-6, 15], [-3, 19], [0, 16], [3, 20], [6, 16], [9, 18], [11, 13]];
      const fringe = [[kx - 2, ky + 1], [kx + 3, ky + 1], [kx + 8 + w2, ky + 8]];
      for (let i = ends.length - 1; i >= 0; i--) {
        fringe.push([kx + ends[i][0] + w, ky + ends[i][1] + (i % 2 ? w2 * 0.5 : 0)]);
        if (i) fringe.push([kx + (ends[i][0] + ends[i - 1][0]) / 2 + w * 0.7, ky + 12]);
      }
      fringe.push([kx - 5 + w2, ky + 8]);
      part(() => poly(fringe, (x, y) => pick(TASSEL, 0.78 - (x - kx) / 24 - (y - ky) / 60, x, y, 0.6)), TASSEL[0]);
      for (let i = 1; i < ends.length; i += 2) {
        path([[kx + 1, ky + 3], [kx + ends[i][0] * 0.55 + w2 * 0.6, ky + 9], [kx + ends[i][0] + w, ky + ends[i][1] - 2]], TASSEL[4]);
      }
      for (const i of [2, 4]) seg(kx + 1, ky + 4, kx + ends[i][0] * 0.8 + w * 0.8, ky + ends[i][1] - 3, TASSEL[1]);
      part(() => oval(kx, ky, 3.2, 2.8, ball(kx - 1, ky - 1, 4.5, 4, TASSEL)));
      seg(kx - 3, ky + 2, kx + 3, ky + 2, STEEL[4]);
    });
    rim();
    const tip = at_(69);
    spark(tip[0], tip[1] + bob, tw(t % 24, 6), STEEL[3], STEEL[0]);
    spark(19, 19, tw(t, 34) - 1, STEEL[3], STEEL[0]);
    spark(55, 36, tw(t, 20) - 1, STEEL[3], STEEL[0]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main; ox = 0; oy = 0;
    draw(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return equip_steel_spear_16bit;
}
]);
