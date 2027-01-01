window.pixelBatch("9771-16bit",[
function(){
const equip_short_bow_16bit = (() => {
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

  const WOOD = ramp("4a2010 7c3a18 ac5e24 d88a3a f8b964");
  const HIDE = ramp("5a1220 8c2430 bc4038 e46c4c");
  const HORN = ramp("9c7a54 d8bc8c fff0cc");
  const STRING = col("#f4f6ff"), WIND = col("#8fb4e8");
  
  function draw(t) {
    let pull = 0, buzz = 0;
    if (t >= 10 && t < 22) pull = (1 - Math.cos((t - 10) / 12 * Math.PI)) / 2;
    else if (t >= 22 && t < 30) pull = 1;
    else if (t >= 30) buzz = 3.4 * Math.exp(-(t - 30) / 6) * Math.cos((t - 30) * Math.PI / 1.5);
    const idle = t < 10 ? wave(t, 10) * 0.8 : 0;
    const tilt = 0.6, c = Math.cos(tilt), s = Math.sin(tilt);
    const cx = 33 + Math.round(pull), cy = 35;
    const R = (u, v) => [cx + v * c + u * s, cy - u * c + v * s];
    const tipV = -5 - pull * 3, midV = 6 - pull * 1.4;
    const limb = dir => [R(dir * 3, 10), R(dir * 11, 8.6), R(dir * 20, midV), R(dir * 27, tipV), R(dir * 31, tipV + 2.6)];
    const n1 = R(27, tipV), n2 = R(-27, tipV), mid = R(0, tipV - pull * 9 + buzz + idle);
    part(() => { seg(n1[0], n1[1], mid[0], mid[1], STRING); seg(mid[0], mid[1], n2[0], n2[1], STRING); });
    for (const dir of [1, -1]) {
      part(() => tube(limb(dir), 3.7, 2, WOOD));
      for (const u of [14, 17]) {
        const v = u === 14 ? 7.9 : 7.1 - pull * 0.6;
        path([R(dir * u, v - 3), R(dir * u, v + 3)], u === 14 ? HORN[1] : WOOD[0]);
      }
      const q = R(dir * 31, tipV + 2.8);
      part(() => oval(q[0], q[1], 1.8, 1.8, ball(q[0] - 0.5, q[1] - 0.5, 3, 3, HORN)));
      path([R(dir * 7, 8.6), R(dir * 10.5, 7.8)], WOOD[4]);
    }
    part(() => tube([R(-7, 9.5), R(0, 10.4), R(7, 9.5)], 4, 4, HIDE));
    for (const u of [-4, 0, 4]) path([R(u - 1, 7), R(u + 1, 13)], HIDE[0]);
    for (const u of [-8, 8]) path([R(u, 6.5), R(u, 12.5)], HORN[1]);
    part(() => oval(mid[0], mid[1], 1.6, 1.6, HIDE[2]));
    rim();
    if (t >= 30 && t < 37) {
      const k = (t - 30) * 0.6;
      for (const u of [-13, 13]) {
        const p = R(u, tipV - 6 - k), q = R(u * 0.55, tipV - 7.5 - k);
        part(() => seg(p[0], p[1], q[0], q[1], W), WIND);
      }
    }
    const lead = R(0, 14);
    spark(lead[0] + 6, lead[1] + 1, tw(t, 24) - 1, HORN[1], WOOD[1]);
    spark(n1[0] + 8, n1[1] + 3, tw(t, 2), HORN[1], WOOD[1]);
    spark(12, 16, tw(t, 31), HORN[1], WOOD[1]);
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
return equip_short_bow_16bit;
},
function(){
const equip_iron_mace_16bit = (() => {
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

  const IRON = ramp("2c3050 4a5276 727ca4 a0acd0 dce4fa");
  const WOOD = ramp("4e2410 7e3e18 b0642a da9246");
  const HIDE = ramp("401a20 6a2c2c 964638 bc6a48");
  
  function draw(t) {
    const dy = Math.round(wave(t, 48));
    const bx = 43, by = 24;
    const x0 = 11, y0 = 57, a = Math.atan2(by - y0, bx - x0);
    const active = Math.floor(t / 6);
    const order = [6, 7, 0, 1, 2, 4, 5, 3];
    at(0, dy, () => {
      part(() => axis(x0, y0, a, 2, 37, 2.8, (s, n) => {
        if (((s * 0.5 + n * 2 + Math.sin(s * 0.4)) % 5 + 5) % 5 < 0.8) return WOOD[1];
        return WOOD[n < -1.2 ? 3 : n < 0.6 ? 2 : n < 1.8 ? 1 : 0];
      }));
      part(() => axis(x0, y0, a, 4, 18, 3.5, (s, n) => {
        if (((s + n * 0.9) % 3.6 + 3.6) % 3.6 < 1) return HIDE[0];
        return HIDE[n < -1.4 ? 3 : n > 1.4 ? 1 : 2];
      }));
      const p = [x0 + Math.cos(a) * 1.5, y0 + Math.sin(a) * 1.5];
      part(() => oval(p[0], p[1], 4, 4, ball(p[0], p[1], 4.6, 4.6, IRON)));
      for (let i = 0; i < 8; i++) {
        const q = i * TAU / 8;
        if (i === 3) continue;
        const ux = Math.cos(q), uy = Math.sin(q);
        part(() => poly([[bx + ux * 8 - uy * 4.6, by + uy * 8 + ux * 4.6], [bx + ux * 19, by + uy * 19], [bx + ux * 8 + uy * 4.6, by + uy * 8 - ux * 4.6]], (x, y) => {
          const side = (y - by) * ux - (x - bx) * uy;
          const lit = (side > 0 ? -uy : uy) * -0.8 + (side > 0 ? ux : -ux) * 0.6;
          return Math.abs(side) < 0.6 ? IRON[3] : lit < 0 ? IRON[4] : IRON[1];
        }));
      }
      part(() => axis(x0, y0, a, 32, 38, 5, (s, n) => IRON[s < 33.6 ? (n < 0 ? 3 : 1) : n < -2 ? 4 : n < 1 ? 2 : 1]));
      part(() => oval(bx, by, 11.5, 11.5, ball(bx, by, 12.5, 12.5, IRON)));
      for (let x = -11; x <= 11; x++) {
        const y = by + 4.5 * Math.sqrt(Math.max(0, 1 - (x * x) / 132));
        px(bx + x, y, IRON[0]); px(bx + x, y + 1, x < 1 ? IRON[3] : IRON[2]);
      }
      part(() => {
        const c = [bx - 3, by - 3];
        poly([[bx - 1, by - 6.5], [bx + 5.5, by - 1], [bx, by + 4.5], [bx - 5.5, by - 1]], (x, y) => {
          const left = x < c[0] + 2, up = y < c[1] + 2;
          return up ? (left ? IRON[4] : IRON[3]) : left ? IRON[2] : IRON[0];
        });
      }, IRON[0]);
      px(bx - 2, by - 3, W); px(bx - 1, by - 3, W); px(bx - 2, by - 4, W);
      rect(bx - 8, by - 5, 2, 3, IRON[4]); px(bx - 6, by - 7, IRON[4]);
    });
    rim();
    const i = order[active % 8], q = i * TAU / 8;
    const rad = [1, 2, 3, 3, 2, 1][t % 6];
    spark(bx + Math.cos(q) * 17.5, by + Math.sin(q) * 17.5 + dy, rad, IRON[3], IRON[0]);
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
return equip_iron_mace_16bit;
},
function(){
const equip_leather_helmet_16bit = (() => {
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

  const LEATHER = ramp("42180e 6c2e14 9a4a1c c46c28 e8953c ffc066");
  const FLEECE = ramp("b89466 e4c894 fff0cc");
  const BRASS = ramp("7a4a08 bc8010 f0b81c ffe04c fff8c0");
  const STITCH = col("#ffd99a");
  
  function draw(t) {
    const lean = 1.6 * wave(t, 24), sway = Math.round(2 * wave(t, 24, -1.1));
    const tx = y => Math.round(lean * Math.max(0, 46 - y) / 34);
    const lay = (dy, fn) => at(tx(dy), 0, fn);
    for (const side of [-1, 1]) {
      const x = 34 + side * 17;
      part(() => tube([[x, 52], [x - side * 1 + sway, 57], [x - side * 3 + sway, 61]], 1.8, 1.8, LEATHER.slice(1, 5)));
      part(() => oval(x - side * 3 + sway, 61, 2.4, 2.2, ball(x - side * 3 + sway - 1, 60, 3, 3, BRASS)));
      const f = side < 0 ? 0 : 1;
      part(() => poly([[34 + side * 10, 38], [34 + side * 23, 36], [34 + side * 25, 46], [34 + side * 22, 53], [34 + side * 17, 57], [34 + side * 12, 52], [34 + side * 10, 46]], (x2, y) => {
        return pick(FLEECE, 0.95 - (y - 40) / 34 - f * 0.25, x2, y, 0.9);
      }));
      part(() => poly([[34 + side * 11, 38], [34 + side * 21, 36], [34 + side * 22, 45], [34 + side * 20, 50], [34 + side * 17, 53], [34 + side * 14, 49], [34 + side * 12, 45]], (x2, y) => {
        return pick(LEATHER, 0.82 - (y - 38) / 36 - (x2 - 14) / 110, x2, y, 0.7);
      }), FLEECE[0]);
      const bx = 34 + side * 16.5;
      for (const [dx, dy] of [[-3, 42], [3, 42], [-2, 47], [2, 47], [0, 50]]) px(bx + dx, dy, STITCH);
      part(() => oval(bx, 45, 2, 2, ball(bx - 0.5, 44.5, 3, 3, BRASS)));
    }
    const dome = ball(31, 30, 24, 24, LEATHER, 0.8);
    part(() => scan(10, 10, 58, 39, (x, y) => {
      const u = (x - 34 - tx(y)) / 22.5, v = Math.min(0, (y - 34) / 23.5);
      return u * u + v * v <= 1 ? dome(x - tx(y), y) : 0;
    }));
    for (const [pts] of [[[[34, 12], [34, 20], [34, 33]]], [[[30, 12], [22, 18], [19, 25], [18, 33]]], [[[38, 12], [46, 18], [49, 25], [50, 33]]]]) {
      for (let i = 1; i < pts.length; i++) {
        const p = pts[i - 1], q = pts[i];
        seg(p[0] + tx(p[1]), p[1], q[0] + tx(q[1]), q[1], LEATHER[1]);
        seg(p[0] + 1 + tx(p[1]), p[1], q[0] + 1 + tx(q[1]), q[1], LEATHER[4]);
      }
    }
    for (let y = 16; y < 33; y += 4) { px(32 + tx(y), y, STITCH); px(37 + tx(y), y, STITCH); }
    lay(11, () => part(() => oval(34, 11, 4, 2.6, ball(32, 10, 5, 4, LEATHER))));
    const gx = Math.round(wave(t, 48) * 2);
    lay(19, () => {
      oval(24 + gx, 20, 3.6, 2.2, LEATHER[5], -0.6);
      px(23 + gx, 20, col("#ffe4ac")); px(24 + gx, 19, col("#ffe4ac")); px(25 + gx, 19, col("#ffe4ac"));
      px(19 + gx, 26, LEATHER[5]);
    });
    part(() => scan(9, 31, 59, 46, (x, y) => {
      const u = (x - 34 - tx(36)) / 23.6;
      if (Math.abs(u) > 1) return 0;
      const c = 36 + 3 * (1 - u * u);
      if (Math.abs(y - c) > 4.2) return 0;
      if (Math.abs(y - c + 2.4) < 0.5 || Math.abs(y - c - 2.4) < 0.5) return Math.floor(x / 2) % 2 ? STITCH : LEATHER[1];
      return pick(LEATHER, 0.55 - u * 0.3 - (y - c) * 0.045, x, y, 0.7);
    }));
    lay(36, () => {
      part(() => poly([[28, 34], [40, 34], [41, 35], [41, 43], [40, 44], [28, 44], [27, 43], [27, 35]], (x, y) => (x + y < 67 ? BRASS[3] : x + y > 77 ? BRASS[1] : BRASS[2])));
      rect(30, 36, 9, 7, BRASS[0]);
      rect(31, 37, 8, 6, LEATHER[2]); rect(31, 37, 8, 1, LEATHER[1]); rect(31, 42, 8, 1, LEATHER[3]);
      rect(33, 39, 10, 2, BRASS[4]); rect(33, 41, 8, 1, BRASS[0]); rect(42, 39, 1, 2, BRASS[1]);
      rect(29, 35, 6, 1, BRASS[4]); px(29, 36, W);
    });
    rim();
    spark(29 + tx(36), 35, tw(t, 8), BRASS[3], BRASS[0]);
    spark(23 + tx(20) + gx, 19, tw(t, 30) - 1, BRASS[3], LEATHER[2]);
    spark(57, 13, tw(t, 40) - 1, BRASS[3], BRASS[0]);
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
return equip_leather_helmet_16bit;
},
function(){
const equip_gold_armor_16bit = (() => {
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

  const GOLD = ramp("6c3408 a4600a da960e ffc41c ffe454 fffbc8");
  const CAPE = ramp("52081e 84102a bc1c30 e4363a ff6a54");
  const RUBY = ramp("6a0826 b0142c f03040 ff8c80");
  const NECK = col("#3a1830");
  
  function plate(p, lift) {
    part(() => poly(p, (x, y) => {
      let a = 99, b = -99;
      for (const q of p) { a = Math.min(a, q[0]); b = Math.max(b, q[0]); }
      const u = (x - a) / (b - a || 1);
      const l = 0.74 + lift - Math.abs(u - 0.32) * 0.95 - (y - 34) / 130;
      return pick(GOLD, l, x, y, 0.6);
    }));
  }
  
  function draw(t) {
    const flow = wave(t, 24), rise = t % 48 >= 24 ? -1 : 0;
    part(() => poly([[15, 18], [53, 18], [58, 36], [61 + flow * 1.5, 57], [53, 53 + flow], [47 + flow, 61], [39, 56], [34, 61 - flow], [29, 56], [21 - flow, 61], [15, 53 - flow], [7 - flow * 1.5, 57], [10, 36]], (x, y) => {
      const fold = Math.sin(x * 0.62 + (y - 18) * 0.05 * Math.sin(t * TAU / 24));
      return pick(CAPE, 0.46 + fold * 0.34 - (y - 36) / 130, x, y, 0.8);
    }));
    part(() => poly([[22, 46], [46, 46], [50, 57], [40, 55], [34, 59], [28, 55], [18, 57]], (x, y) => {
      const u = Math.abs(x - 27) / 24;
      if (y === 50 || y === 54) return GOLD[1];
      if (y === 51) return GOLD[4];
      return pick(GOLD, 0.68 - u * 0.6, x, y, 0.6);
    }));
    path([[34, 47], [34, 57]], GOLD[0]);
    at(0, rise, () => {
      plate([[24, 14], [29, 13], [34, 16], [39, 13], [44, 14], [50, 20], [49, 30], [45, 40], [44, 44], [24, 44], [23, 40], [19, 30], [18, 20]], 0.04);
      poly([[28, 13], [34, 17], [40, 13], [38, 11], [30, 11]], NECK);
      part(() => poly([[25, 12], [29, 12], [34, 17], [39, 12], [43, 12], [42, 17], [34, 22], [26, 17]], (x, y) => (x < 34 ? (y < 15 ? GOLD[5] : GOLD[3]) : y < 15 ? GOLD[3] : GOLD[2])));
      path([[34, 23], [34, 43]], GOLD[1]);
      path([[33, 23], [33, 42]], GOLD[5]);
      path([[21, 24], [23, 30], [28, 33], [32, 33]], GOLD[1]);
      path([[21, 23], [23, 29], [28, 32], [32, 32]], GOLD[4]);
      path([[47, 24], [45, 30], [40, 33], [35, 33]], GOLD[1]);
      path([[47, 23], [45, 29], [40, 32], [35, 32]], GOLD[3]);
      part(() => poly([[34, 23], [39, 27], [34, 33], [29, 27]], (x, y) => (y < 27 ? (x < 34 ? RUBY[2] : RUBY[1]) : x < 34 ? RUBY[1] : RUBY[0])), GOLD[0]);
      px(32, 26, W); px(33, 25, W); px(33, 26, RUBY[3]); px(36, 28, RUBY[2]);
      part(() => poly([[23, 40], [45, 40], [45, 46], [23, 46]], (x, y) => (y < 42 ? CAPE[2] : y > 44 ? CAPE[0] : CAPE[1])));
      part(() => poly([[30, 40], [38, 40], [39, 43], [38, 47], [30, 47], [29, 43]], (x, y) => (x + y < 75 ? GOLD[4] : GOLD[2])));
      rect(32, 42, 4, 3, GOLD[0]); rect(33, 42, 2, 2, GOLD[5]);
      for (const side of [-1, 1]) {
        const x = 34 + side * 19;
        const lit = side < 0 ? 0 : 0.16;
        const tone = (cx, cy, rx, ry) => (i, j) => pick(GOLD, 0.82 - lit - ((i - cx + rx * 0.4) / rx) ** 2 * 0.28 - ((j - cy + ry * 0.5) / ry) ** 2 * 0.3, i, j, 0.7);
        part(() => oval(x + side * 3, 31, 6, 4.5, tone(x + side * 3, 31, 6, 4.5), side * 0.5));
        part(() => oval(x + side * 1.5, 26.5, 8, 5.5, tone(x + side * 1.5, 26.5, 8, 5.5), side * 0.4));
        part(() => oval(x - side, 20.5, 9, 7.5, tone(x - side, 20.5, 9, 7.5), side * 0.25));
        path([[x - 6, 23], [x - 1, 25], [x + 5, 24]], GOLD[1]);
        path([[x - 5, 16], [x - 2, 14]], GOLD[5]);
        part(() => oval(34 + side * 11, 17, 2.8, 2.8, ball(34 + side * 11 - 0.5, 16.5, 3.6, 3.6, RUBY)), GOLD[0]);
        px(33 + side * 11, 16, W);
      }
      const g = 8 + (t % 48) * 3;
      for (let y = 10; y < 58; y++) {
        for (let x = 6; x < 62; x++) {
          const d = x + y - g;
          if (d < 0 || d > 2) continue;
          const i = y * N + x + rise * N;
          const k = GOLD.indexOf(main[i]);
          if (k > 0) main[i] = GOLD[Math.min(5, k + 2)];
        }
      }
    });
    rim();
    spark(27, 28 + rise, tw(t, 6), GOLD[3], GOLD[0]);
    spark(45, 36 + rise, tw(t, 22) - 1, GOLD[3], GOLD[0]);
    spark(12, 15 + rise, tw(t, 34), GOLD[3], GOLD[0]);
    spark(55, 10, tw(t, 44) - 1, GOLD[3], GOLD[0]);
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
return equip_gold_armor_16bit;
},
function(){
const equip_magic_ring_red_16bit = (() => {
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
  // 厚みのある輪：上面(0)・奥の内壁(1)・手前の外壁(2)
  function hoop(cx, yt, yb, rx, ry, ix, iy, fn) {
    const inside = (x, y, cy, a, b) => ((x - cx) / (a + 0.3)) ** 2 + ((y - cy) / (b + 0.3)) ** 2 <= 1;
    scan(cx - rx - 1, yt - ry - 1, cx + rx + 1, yb + ry + 1, (x, y) => {
      const top = inside(x, y, yt, rx, ry);
      if (!top && !inside(x, y, yb, rx, ry) && !(Math.abs(x - cx) <= rx && y >= yt && y <= yb)) return 0;
      if (inside(x, y, yt, ix, iy)) return inside(x, y, yb, ix, iy) ? 0 : fn(1, x, y);
      return fn(top ? 0 : 2, x, y);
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

  const GOLD = ramp("703408 ac600a de9a10 ffc822 ffe862 fffbd4");
  const RUBY = ramp("52061e 8e0a2a cc1430 f63a40 ff8478 ffd4c8");
  const FIRE = ramp("c4141c f4481a ff8c1c ffc830 fff6a0");
  
  function flame(x, base, h, w, ph, t) {
    const tipx = x + wave(t, 12, ph) * 2.4, tall = h + Math.round(wave(t, 8, ph * 2) * 1.6);
    const shape = (k, hk) => [[x, base + 2], [x - w * k, base - tall * hk * 0.18], [x - w * k * 0.55 + wave(t, 16, ph) * 1.4, base - tall * hk * 0.55], [tipx, base - tall * hk], [x + w * k * 0.4 + wave(t, 16, ph + 2) * 1.4, base - tall * hk * 0.58], [x + w * k, base - tall * hk * 0.2]];
    part(() => poly(shape(1, 1), FIRE[1]), FIRE[0]);
    poly(shape(0.68, 0.74), FIRE[2]);
    poly(shape(0.42, 0.52), FIRE[3]);
    poly(shape(0.22, 0.3), FIRE[4]);
  }
  
  function draw(t) {
    const dy = Math.round(wave(t, 48));
    const glow = Math.round((wave(t, 24) + 1) / 2);
    at(0, dy, () => {
      flame(20, 29, 21, 7, 0.4, t);
      flame(48, 29, 20, 7, 2.6, t);
      flame(34, 18, 11, 10, 4.3, t);
      const gp = t / 48 * TAU;
      part(() => hoop(34, 38, 45, 22, 13, 16, 8, (face, x, y) => {
        const u = (x - 34) / 22;
        const q = Math.atan2((y - 41) / 13, u);
        const d = Math.abs(Math.atan2(Math.sin(q - gp), Math.cos(q - gp)));
        let l;
        if (face === 1) l = 0.22 + u * 0.22;
        else if (face === 0) l = 0.78 - u * 0.16 - (y - 38) / 120;
        else l = 0.62 - (u + 0.35) * (u + 0.35) * 0.42 - (y - 45 - 13 * Math.sqrt(Math.max(0, 1 - u * u)) > -2 ? 0.2 : 0);
        if (d < 0.22) l += 0.34;
        return pick(GOLD, l, x, y, 0.5);
      }));
      for (let i = 0; i < 9; i++) {
        const q = 0.35 + i * 0.3;
        const x = 34 + Math.cos(q) * 22, y = 38 + Math.sin(q) * 13 + 4;
        px(x, y, GOLD[0]); px(x, y - 1, GOLD[5]);
      }
      part(() => poly([[24, 25], [44, 25], [41, 31], [37, 34], [31, 34], [27, 31]], (x, y) => pick(GOLD, 0.8 - (x - 24) / 34 - (y - 25) / 40, x, y, 0.6)));
      const out = [[29, 12], [39, 12], [44, 17], [44, 24], [39, 29], [29, 29], [24, 24], [24, 17]];
      const inn = [[31, 16], [37, 16], [40, 19], [40, 22], [37, 25], [31, 25], [28, 22], [28, 19]];
      const tones = [4, 3, 2, 1, 1, 2, 3, 4];
      part(() => {
        for (let i = 0; i < 8; i++) {
          const j = (i + 1) % 8;
          poly([out[i], out[j], inn[j], inn[i]], RUBY[tones[i]]);
        }
        poly(out.map(p => [34 + (p[0] - 34) * 0.56, 20.5 + (p[1] - 20.5) * 0.56]), (x, y) => pick(RUBY, 0.45 + glow * 0.14 + (y - 20.5) / 16 + (x - 34) / 40, x, y, 0.8));
      }, RUBY[0]);
      for (let i = 0; i < 8; i++) seg(out[i][0], out[i][1], inn[i][0], inn[i][1], i < 2 || i > 6 ? RUBY[5] : RUBY[3]);
      rect(30, 16, 4, 2, W); rect(30, 18, 2, 2, W); px(38, 24, RUBY[5]);
      for (const [x, y, sx, sy] of [[26, 14, 1, 1], [42, 14, -1, 1], [26, 27, 1, -1], [42, 27, -1, -1]]) {
        part(() => poly([[x - sx * 2, y - sy * 2], [x + sx * 4, y - sy], [x + sx, y + sy], [x - sx, y + sy * 4]], (i, j) => (i + j < x + y ? GOLD[5] : GOLD[2])), GOLD[0]);
      }
    });
    rim();
    for (let i = 0; i < 5; i++) {
      const p = ((t + i * 19) % 48) % 24 / 24;
      const x = [13, 54, 18, 50, 57][i] + wave(p, 1, i) * 2, y = 30 - p * 22;
      spark(x, y, p < 0.65 ? 1 : 0, FIRE[3], FIRE[0]);
    }
    spark(30, 16 + dy, tw(t, 20), FIRE[4], RUBY[1]);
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
return equip_magic_ring_red_16bit;
},
function(){
const equip_silver_bracelet_16bit = (() => {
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
  // 厚みのある輪：上面(0)・奥の内壁(1)・手前の外壁(2)
  function hoop(cx, yt, yb, rx, ry, ix, iy, fn) {
    const inside = (x, y, cy, a, b) => ((x - cx) / (a + 0.3)) ** 2 + ((y - cy) / (b + 0.3)) ** 2 <= 1;
    scan(cx - rx - 1, yt - ry - 1, cx + rx + 1, yb + ry + 1, (x, y) => {
      const top = inside(x, y, yt, rx, ry);
      if (!top && !inside(x, y, yb, rx, ry) && !(Math.abs(x - cx) <= rx && y >= yt && y <= yb)) return 0;
      if (inside(x, y, yt, ix, iy)) return inside(x, y, yb, ix, iy) ? 0 : fn(1, x, y);
      return fn(top ? 0 : 2, x, y);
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

  const SILVER = ramp("3c446a 60709c 8e9cc4 bac6e4 e2ecfc ffffff");
  const AQUA = ramp("186c90 30b0d0 90ecf4");
  
  function draw(t) {
    const dy = Math.round(wave(t, 48));
    const cx = 34, yt = 28, yb = 40, rx = 27, ry = 17;
    const gp = t / 48 * TAU;
    const near = (q, a) => Math.abs(Math.atan2(Math.sin(q - a), Math.cos(q - a)));
    at(0, dy, () => {
      part(() => hoop(cx, yt, yb, rx, ry, 22, 12.5, (face, x, y) => {
        const u = Math.max(-1, Math.min(1, (x - cx) / rx));
        const arc = Math.sqrt(1 - u * u);
        let q, l;
        if (face === 0) {
          q = Math.atan2((y - yt) / ry, u);
          l = 4 - u * 1.2 + (y > yt ? 0.4 : -0.6);
        } else if (face === 1) {
          q = Math.atan2(-arc, u);
          const v = y - (yt - 12.5 * Math.sqrt(Math.max(0, 1 - ((x - cx) / 22) ** 2)));
          l = 1.6 + u * 1.4 - (v < 2.5 ? 1 : 0);
          if (Math.abs(v - 6 - 2 * Math.sin(x * 0.7)) < 0.8) l -= 1;
        } else {
          q = Math.atan2(arc, u);
          const v = y - (yt + ry * arc);
          const s = Math.asin(u) * rx;
          l = 3.4 - (u + 0.35) * (u + 0.35) * 2.2;
          if (v < 2.2) l += 1;
          else if (v < 3.2 || (v > 9.2 && v < 10.2)) l -= 1.6;
          else if (v >= 10.2) l += 0.3;
          else {
            const m = ((s % 14) + 14) % 14, c = 6.2 + 2.2 * Math.sin(s * TAU / 14);
            const curl = Math.hypot(m - 3.5, v - 5) - 1.9, curl2 = Math.hypot(m - 10.5, v - 7.4) - 1.9;
            if (Math.abs(v - c) < 0.75 || Math.abs(curl) < 0.5 || Math.abs(curl2) < 0.5) l -= 2.2;
            else if (Math.abs(v - c - 1.2) < 0.6) l += 1;
          }
        }
        const d = near(q, gp);
        if (d < 0.14) l += 2.5;
        else if (d < 0.32) l += 1;
        return pick(SILVER, (l + 0.5) / 6, x, y, 0.35);
      }));
      const gem = [cx, yt + ry + 6];
      part(() => oval(gem[0], gem[1], 4.6, 4.2, ball(gem[0], gem[1], 5, 5, SILVER)));
      part(() => oval(gem[0], gem[1], 2.6, 2.4, ball(gem[0] - 0.5, gem[1] - 0.5, 3.4, 3.2, AQUA)), SILVER[0]);
      px(gem[0] - 1, gem[1] - 1, W);
    });
    rim();
    const gx = cx + Math.cos(gp) * (rx - 2), gy = yt + Math.sin(gp) * (ry - 2) + dy;
    spark(gx, gy, [2, 3, 3, 2, 1, 1][Math.floor(t / 2) % 6], SILVER[3], SILVER[0]);
    spark(10, 56, tw(t, 12) - 1, SILVER[3], SILVER[0]);
    spark(58, 12, tw(t, 34), SILVER[3], SILVER[0]);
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
return equip_silver_bracelet_16bit;
},
function(){
const tool_herb_bundle_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const snap = new Uint32Array(N * N);
  const TAU = Math.PI * 2;
  let cur = main, ox = 0, oy = 0;
  let lx = N, ly = N, hx = 0, hy = 0; // 直近の部品が描かれた範囲

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(s) { return s.split(" ").map(h => col("#" + h)); }
  const K = col("#251728"), W = col("#fffefd");

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < lx) lx = x;
    if (x > hx) hx = x;
    if (y < ly) ly = y;
    if (y > hy) hy = y;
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
    lx = ly = N; hx = hy = 0;
    cur = temp; draw(); cur = main;
    for (let y = ly - 1; y <= hy + 1; y++) {
      for (let i = y * N + lx - 1, end = y * N + hx + 1; i <= end; i++) {
        if (temp[i]) main[i] = temp[i];
        else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = ly; y <= hy; y++) temp.fill(0, y * N + lx, y * N + hx + 1);
  }
  // 外周の太い輪郭
  function rim() {
    snap.set(main);
    for (let i = 0; i < N * N; i++) {
      if (!snap[i] && (snap[i - 1] || snap[i + 1] || snap[i - N] || snap[i + N])) main[i] = K;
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

  const LEAF = ramp("0c4428 14703a 26a03c 5ccc3c aef060");
  const PALE = ramp("1a5c2c 2c8c34 54b838 94dc40 dcfc8c");
  const STEM = ramp("1c4c1c 347424 58a030 8cc848");
  const TWINE = ramp("7a4a1c b07c34 dcac60 fcdc98");
  const BUD = ramp("d8a820 ffe44c fffbe0");
  const HEAL = col("#c8ff9c"), DEEP = col("#146434");
  
  function draw(t) {
    const sway = i => 0.075 * wave(t, 24, i * 1.3);
    for (const [bx, by, mx] of [[22, 58, 29], [28, 60, 32], [35, 59, 35], [41, 60, 37], [46, 57, 40]]) {
      part(() => tube([[34, 42], [mx, 50], [bx, by]], 1.7, 1.7, STEM));
    }
    const blades = [[-1.08, 25, 6, LEAF, 30], [1.08, 25, 6, LEAF, 38], [-0.72, 31, 7, PALE, 31], [0.73, 32, 7, LEAF, 37], [-0.33, 36, 7.5, LEAF, 32], [0.36, 36, 7.5, PALE, 36], [0.01, 39, 8, PALE, 34]];
    blades.forEach(([ang, len, w, r, bx], i) => {
      const a = ang + sway(i);
      part(() => leaf(bx, 45, bx + Math.sin(a) * len, 45 - Math.cos(a) * len, w, r));
    });
    for (const [x, y, i] of [[20, 24, 2], [48, 26, 3], [41, 14, 6]]) {
      const dx = Math.round(Math.sin(sway(i)) * 18);
      part(() => {
        for (const [a, b] of [[0, -2], [2, 0], [0, 2], [-2, 0]]) oval(x + dx + a, y + b, 1.4, 1.4, BUD[2]);
      }, DEEP);
      rect(x + dx - 1, y - 1, 3, 3, BUD[1]); px(x + dx + 1, y + 1, BUD[0]);
    }
    part(() => poly([[25, 42], [43, 42], [44, 45], [42, 51], [26, 51], [24, 45]], (x, y) => {
      const k = ((y - 42 + (x - 34) ** 2 / 90) % 3 + 3) % 3;
      if (k < 0.8) return TWINE[0];
      return pick(TWINE, 0.82 - (x - 26) / 30 - (k > 2 ? 0.18 : 0), x, y, 0.5);
    }));
    const f = wave(t, 16) * 1.4;
    part(() => tube([[39, 47], [43 + f, 52], [44 + f, 57]], 1.4, 1.1, TWINE));
    part(() => tube([[39, 47], [48, 50 + f], [52, 54 + f]], 1.4, 1.1, TWINE));
    for (const [x, y, a] of [[35, 44.5, 0.5], [44, 44.5, -0.5]]) {
      part(() => oval(x, y, 4.4, 2.6, ball(x - 1, y - 1, 5.5, 4, TWINE), a));
      oval(x, y, 1.8, 0.7, TWINE[0], a);
    }
    part(() => oval(39.5, 46.5, 2.4, 2.6, ball(39, 46, 3.4, 3.6, TWINE)));
    rim();
    for (let i = 0; i < 4; i++) {
      const p = ((t + i * 12) % 48) / 48;
      const x = [10, 57, 15, 53][i] + wave(p, 0.5, i) * 1.5, y = [52, 46, 22, 18][i] - p * 10;
      const r = p < 0.15 || p > 0.8 ? 0 : p < 0.3 || p > 0.6 ? 1 : 2;
      if (p < 0.92) spark(x, y, r, HEAL, DEEP);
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
return tool_herb_bundle_16bit;
},
function(){
const tool_antidote_leaf_16bit = (() => {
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
  function oval(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      if (u * u + v * v > 1) return 0;
      return typeof c === "function" ? c(x, y) : c;
    });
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

  const LEAF = ramp("0e4830 167438 28a43c 64d040 b8f468");
  const BERRY = ramp("121c6c 1c38ac 2a62dc 3c96fc 74c8ff c4f0ff");
  const STEM = ramp("3a4a14 5c7420 88a42c b8d048");
  const DEEP = col("#0c1450");
  
  function berry(x, y, r, t, ph) {
    const g = Math.round(wave(t, 24, ph));
    part(() => oval(x, y, r, r, (i, j) => {
      const u = (i - x) / r, v = (j - y) / r, d = Math.hypot(u, v);
      let l = 0.46 - u * 0.2 - v * 0.34;
      if (d > 0.7 && d < 0.92 && u * 0.5 + v * 0.86 > 0.66) l = 0.9;
      else if (d > 0.55 && u * 0.5 + v * 0.86 > 0.45) l = 0.62;
      if (d > 0.9) l -= 0.2;
      return pick(BERRY, l, i, j, 0.7);
    }), DEEP);
    const hx = Math.round(x - r * 0.45) + g, hy = Math.round(y - r * 0.45);
    rect(hx, hy, 3, 2, W); rect(hx - 1, hy + 2, 2, 2, W); px(hx + 4, hy - 1, BERRY[5]);
    px(x + r * 0.45, y + r * 0.5, W);
    part(() => {
      for (const [dx, dy] of [[-5, 2], [-2, 4], [3, 3], [5, 0]]) leaf(x + 0.5, y - r - 0.5, x + dx, y - r - 0.5 + dy, 1.6, LEAF);
    });
  }
  
  function draw(t) {
    const s = wave(t, 24), s2 = wave(t, 24, 1.8);
    part(() => leaf(33, 27, 6 + s2, 17 + s * 2, 10, LEAF));
    part(() => leaf(35, 27, 62 - s2, 18 - s * 2, 10, LEAF));
    part(() => leaf(34, 24, 38 + s * 2, 5 + Math.abs(s2), 6.5, LEAF));
    part(() => leaf(32, 34, 8 + s, 52 + s2 * 2, 7.5, LEAF));
    part(() => leaf(36, 34, 60 - s, 52 - s2 * 2, 7.5, LEAF));
    part(() => tube([[37, 14], [33, 21], [34, 29]], 1.6, 2.2, STEM));
    part(() => {
      tube([[34, 27], [24, 29]], 1.5, 1.5, STEM);
      tube([[34, 27], [44, 29]], 1.5, 1.5, STEM);
      tube([[34, 27], [34, 40]], 1.6, 1.6, STEM);
    });
    const b = Math.round(wave(t, 48));
    berry(22, 39 + b, 10.5, t, 0);
    berry(46, 38 - b, 10.5, t, 2);
    berry(34, 49, 11.5, t, 4);
    rim();
    spark(18, 35 + b, tw(t, 2), BERRY[4], BERRY[1]);
    spark(42, 34 - b, tw(t, 18), BERRY[4], BERRY[1]);
    spark(30, 45, tw(t, 34), BERRY[4], BERRY[1]);
    spark(58, 58, tw(t, 10) - 1, BERRY[4], BERRY[1]);
    spark(9, 6, tw(t, 40) - 1, BERRY[4], BERRY[1]);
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
return tool_antidote_leaf_16bit;
},
function(){
const tool_golden_chest_16bit = (() => {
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
  function tw(t, start) {
    const d = (t - start + 48) % 48;
    return d < 10 ? [0, 1, 2, 2, 3, 3, 2, 1, 1, 0][d] : -1;
  }

  const GOLD = ramp("6c3406 a85c08 dc960e ffc41c ffe658 fffcd0");
  const AMBER = ramp("4c1c08 7c340a ac540c d47c12 f0a420");
  const RUBY = ramp("6a0626 b4102c f43444 ff9c90");
  const GLOW = ramp("e87808 ffc020 ffec60 fffce0");
  
  function band(x0, x1, y0, y1) {
    part(() => scan(x0, y0, x1, y1, (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1);
      return GOLD[x === x0 ? 5 : u < 0.4 ? 4 : u < 0.75 ? 3 : 2];
    }), GOLD[0]);
  }
  function stud(x, y) {
    rect(x - 1, y - 1, 3, 3, GOLD[1]); rect(x - 1, y - 1, 2, 2, GOLD[5]);
  }
  
  function draw(t) {
    const gap = 4 + Math.round(2 * wave(t, 48));
    const lidB = 33 - gap, lidT = lidB - 17;
    part(() => poly([[11, lidB - 2], [57, lidB - 2], [57, 37], [11, 37]], (x, y) => {
      const d = Math.abs(x - 34) / 25, k = (y - lidB) / (36 - lidB + 1);
      return pick(GLOW, 0.66 + k * 0.45 - d * d * 0.55 + 0.14 * Math.sin(x * 0.9 + t * TAU / 12), x, y, 0.9);
    }), K);
    part(() => poly([[10, 36], [58, 36], [58, 57], [56, 59], [12, 59], [10, 57]], (x, y) => {
      const plank = (y - 36) % 7 === 6;
      return plank ? AMBER[1] : pick(AMBER, 0.95 - (x - 10) / 70 - (y - 36) / 46, x, y, 0.7);
    }));
    band(9, 59, 36, 40);
    band(9, 59, 55, 59);
    band(13, 19, 36, 59);
    band(49, 55, 36, 59);
    for (const y of [38, 47, 57]) { stud(16, y); stud(52, y); }
    for (const [a, b] of [[9, 14], [54, 59]]) part(() => rect(a, 59, b - a + 1, 3, GOLD[2]));
    const lidShape = [];
    for (let i = 0; i <= 16; i++) {
      const u = i / 8 - 1;
      lidShape.push([34 + u * 25.3, lidT + 8 * Math.pow(Math.abs(u), 3.2)]);
    }
    lidShape.push([59.3, lidB + 0.4], [8.7, lidB + 0.4]);
    part(() => poly(lidShape, (x, y) => {
      const u = (x - 34) / 25, v = (y - lidT - 8 * Math.pow(Math.abs(u), 3.2)) / (17 - 8 * Math.pow(Math.abs(u), 3.2));
      let l = 0.94 - v * 0.7 - u * 0.18;
      if (v < 0.16) l = 0.66 - u * 0.2;
      if (Math.abs(v - 0.55) < 0.05) l -= 0.3;
      return pick(AMBER, l, x, y, 0.7);
    }));
    part(() => scan(9, lidB - 4, 59, lidB, (x, y) => GOLD[y === lidB - 4 ? 5 : y === lidB ? 1 : x < 30 ? 4 : x < 48 ? 3 : 2]), GOLD[0]);
    for (const [a, b] of [[13, 19], [49, 55]]) {
      part(() => scan(a, lidT + 1, b, lidB, (x, y) => {
        const u = (x - 34) / 25;
        if (y < lidT + 8 * Math.pow(Math.abs(u), 3.2) + 0.5) return 0;
        return GOLD[x === a ? 5 : x < a + 3 ? 4 : x < b - 1 ? 3 : 2];
      }), GOLD[0]);
      stud(a + 3, lidT + 6); stud(a + 3, lidB - 2);
    }
    path([[24, lidT + 4], [31, lidT + 3]], AMBER[4]);
    part(() => poly([[34, lidT + 3], [38, lidT + 7], [34, lidT + 11], [30, lidT + 7]], (x, y) => GOLD[x + y < 34 + lidT + 6 ? 5 : 2]), GOLD[0]);
    px(34, lidT + 7, RUBY[2]); px(33, lidT + 7, RUBY[3]); px(34, lidT + 8, RUBY[1]); px(35, lidT + 7, RUBY[1]);
    part(() => poly([[27, lidB - 3], [41, lidB - 3], [42, 43], [34, 49], [26, 43]], (x, y) => pick(GOLD, 0.92 - (x - 27) / 26 - (y - lidB) / 50, x, y, 0.6)), GOLD[0]);
    const gy = Math.round((lidB + 44) / 2) - 1;
    part(() => poly([[34, gy - 5], [39, gy], [34, gy + 6], [29, gy]], (x, y) => (y < gy ? (x < 34 ? RUBY[2] : RUBY[1]) : x < 34 ? RUBY[1] : RUBY[0])), GOLD[0]);
    px(32, gy - 1, W); px(33, gy - 2, W); px(32, gy, RUBY[3]); px(36, gy + 1, RUBY[2]);
    rim();
    const reach = 2 + (Math.floor(t / 4) % 2);
    for (const side of [-1, 1]) {
      const x = 34 + side * 26;
      part(() => {
        seg(x, lidB + 2, x + side * reach, lidB, GLOW[2]);
        seg(x, lidB + 6, x + side * reach, lidB + 8, GLOW[2]);
      }, AMBER[2]);
    }
    for (let i = 0; i < 4; i++) {
      const p = ((t + i * 12) % 24) / 24;
      const x = [11, 57, 8, 59][i] + wave(p, 1, i), y = [28, 27, 48, 46][i] - p * 14;
      spark(x, y, p < 0.25 ? 1 : p < 0.65 ? 2 : p < 0.85 ? 1 : 0, GLOW[1], AMBER[1]);
    }
    spark(21, 34, tw(t, 6), GLOW[2], AMBER[2]);
    spark(47, 34, tw(t, 30), GLOW[2], AMBER[2]);
    spark(34, 9, tw(t, 18), GLOW[1], AMBER[1]);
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
return tool_golden_chest_16bit;
},
function(){
const tool_copper_key_16bit = (() => {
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

  const COPPER = ramp("4c1a14 843018 b85428 e07c40 fca86c ffdcb8");
  const PATINA = ramp("1e6c60 38a088 74d0b0");
  
  function draw(t) {
    const a = Math.PI / 4 + 0.13 * wave(t, 48);
    const bob = Math.round(wave(t, 24, 1.2));
    const ca = Math.cos(a), sa = Math.sin(a), cx = 34, cy = 34 + bob;
    const P = (s, n) => [cx + ca * s - sa * n, cy + sa * s + ca * n];
    const gs = -36 + (t % 24) * 3;
    const metal = (base, s, n, x, y) => {
      const d = s - gs - n * 0.2;
      if (d > -1.4 && d < 1.4) return COPPER[5];
      return pick(COPPER, (base + 0.5) / 6, x, y, 0.45);
    };
    part(() => axis(cx, cy, a, -8, 28, 3.4, (s, n, x, y) => {
      if (s > 26 && Math.abs(n) > 2.4) return 0;
      return metal(n < -1.8 ? 4 : n < 0 ? 3 : n < 1.6 ? 2 : 1, s, n, x, y);
    }));
    part(() => axis(cx, cy, a, 14, 27, 12, (s, n, x, y) => {
      if (n > -2) return 0;
      if (n < -7 && s > 18.5 && s < 21.8) return 0;
      if (n < -9.5 && s < 16) return 0;
      const lit = s < 15.6 || n < -10.4;
      return metal(lit ? 4 : s > 25 ? 1 : n > -4 ? 1.6 : 2.6, s, n, x, y);
    }));
    for (const [s, h] of [[-6.5, 5.2], [-2.5, 4.4]]) {
      part(() => axis(cx, cy, a, s - 1.4, s + 1.4, h, (i, n, x, y) => metal(n < -2 ? 5 : n < 0.5 ? 3 : n < 3 ? 2 : 1, i, n, x, y)));
    }
    const b = P(-18, 0);
    for (const [s, n] of [[-31, 0], [-18, -13], [-18, 13]]) {
      const q = P(s, n);
      part(() => oval(q[0], q[1], 3.6, 3.6, ball(q[0], q[1], 4.2, 4.2, COPPER)));
      px(q[0] - 1, q[1] - 1, COPPER[5]);
    }
    part(() => {
      const R = 13;
      scan(b[0] - R, b[1] - R, b[0] + R, b[1] + R, (x, y) => {
        const dx = x - b[0], dy = y - b[1], r = Math.hypot(dx, dy);
        if (r > 12.3 || r < 6) return 0;
        const bulge = Math.sin((r - 6) / 6.3 * Math.PI);
        const dir = -(dx * 0.6 + dy * 0.8) / (r || 1);
        const side = r < 9 ? -dir : dir;
        let l = 1.7 + side * 1.9 + bulge * 0.9;
        if (Math.abs(x + y - b[0] - b[1] - (t % 24) * 2 + 22) < 1.6) l = 5;
        return pick(COPPER, (l + 0.5) / 6, x, y, 0.5);
      });
    });
    for (const [s, n, r] of [[-12, 7, 1.1], [6, 1.5, 0.8], [23, -5, 1.0], [-25, -6, 0.8]]) {
      const q = P(s, n);
      oval(q[0], q[1], r, r, PATINA[1]);
      px(q[0], q[1] - 1, PATINA[2]); px(q[0] + 1, q[1] + 1, PATINA[0]);
    }
    path([P(-5, -0.5), P(12, -0.5)], COPPER[4]);
    path([P(0, 1.2), P(10, 1.2)], COPPER[1]);
    rim();
    const q = P(-24, -6);
    spark(q[0], q[1], tw(t, 6), COPPER[4], COPPER[1]);
    const e = P(24, -8);
    spark(e[0], e[1], tw(t, 30) - 1, COPPER[4], COPPER[1]);
    spark(53, 16, tw(t, 18), COPPER[4], COPPER[1]);
    spark(14, 53, tw(t, 40) - 1, COPPER[4], COPPER[1]);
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
return tool_copper_key_16bit;
}
]);
