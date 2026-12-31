window.pixelBatch("8071-16bit",[
function(){
const brachistochrone_ramp_race_16bit = (() => {
  const N = 72, M = 0; // M は周囲の余白
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  const K = "#251728", W = "#fffefd", cache = {};
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + M, Y = y + M;
    if (X < 1 || Y < 1 || X > N - 2 || Y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[Y * N + X] = col(v);
  }
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  // 部品を別の層へ描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0);
    cur = temp; draw(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) cur[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) cur[i] = e;
      }
    }
  }
  function pick(ramp, l, x, y, d = 0) {
    const b = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)];
    const i = Math.floor(l * ramp.length + ((b + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / (rx + 0.5), v = (y - cy) / (ry + 0.5);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function orb(cx, cy, rx, ry, ramp, d) { oval(cx, cy, rx, ry, ball(cx, cy, rx, ry, ramp, d)); }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0 || 1) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function spark(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 0) return;
    for (let k = 1; k <= r; k++) {
      const v = k === r ? c : W;
      px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
    }
    px(x, y, W);
  }

  const PINE = ["#6c3c14", "#96581c", "#c07c2c", "#e0a448", "#fac870"];
  function art(t) {
    const sx = 11, sy = 18, ex = 59, ey = 48, r = 15;
    const cyc = u => { const a = u * 3.2; return [sx + r * (a - Math.sin(a)) * ((ex - sx) / (r * (3.2 - Math.sin(3.2)))), sy + r * (1 - Math.cos(a)) * ((ey - sy) / (r * (1 - Math.cos(3.2))))]; };
    const str = u => [sx + (ex - sx) * u, sy + (ey - sy) * u];
    // 土台と支柱
    part(() => { rect(5, 58, 62, 4, (x, y) => (y === 58 ? PINE[4] : PINE[3])); rect(5, 62, 62, 3, PINE[1]); }, "#2c1408");
    part(() => { rect(7, 13, 5, 45, tube(7, 12, PINE)); rect(60, 46, 5, 12, tube(60, 65, PINE)); rect(34, 33, 3, 25, tube(34, 37, PINE)); }, "#2c1408");
    // 直線の坂
    part(() => {
      for (let x = sx; x <= 63; x++) {
        const y = Math.round(sy - 4 + (Math.min(x, ex) - sx) * (ey - sy) / (ex - sx));
        rect(x, y, 1, 3, PINE[3]); px(x, y, PINE[4]); px(x, y + 2, PINE[1]);
      }
    }, "#2c1408");
    // 曲線（サイクロイド）の坂
    const floor = [];
    for (let i = 0; i <= 80; i++) { const [x, y] = cyc(i / 80); floor.push([x, y + 4]); }
    part(() => {
      for (const [x, y] of floor) { rect(x, y, 2, 4, PINE[2]); }
      for (const [x, y] of floor) px(x, y, PINE[4]);
      for (const [x, y] of floor) px(x, y + 3, PINE[0]);
      rect(59, 52, 6, 4, PINE[2]); rect(59, 52, 6, 1, PINE[4]);
    }, "#2c1408");
    // 到着側の止め板
    part(() => { rect(62, 31, 3, 23, "#c8ccdc"); px(62, 32, "#ffffff"); }, "#2c2c48");
    const marble = (x, y, roll, ramp) => {
      part(() => orb(x, y, 4, 4, ramp, 0.4), "#1c0c20");
      px(x - 2, y - 2, "#ffffff"); px(x - 1, y - 2, "#ffffff");
      px(x + Math.cos(roll) * 2.4, y + Math.sin(roll) * 2.4, ramp[3]);
    };
    const BLUE = ["#102468", "#1c48b0", "#3078e8", "#80c4ff"];
    const RED = ["#70101c", "#b81c28", "#f03c38", "#ff9c84"];
    const reset = t >= 42;
    const tr = reset ? 0 : Math.max(0, Math.min(1, (t - 6) / 20));
    const tb = reset ? 0 : Math.max(0, Math.min(1, (t - 6) / 28));
    const [bx, by] = str(tb * tb);
    marble(bx + 3, by - 8, tb * tb * 14, BLUE);
    const [rx, ry] = cyc(tr);
    if (tr > 0.05 && tr < 1) {
      for (let k = 1; k <= 3; k++) { const [x, y] = cyc(Math.max(0, tr - k * 0.07)); oval(x + 1, y, 2.6 - k * 0.6, 2.6 - k * 0.6, k === 1 ? "#f86858" : "#ffa890"); }
    }
    marble(rx + 1, ry, tr * 17, RED);
    if (t >= 26 && t < 36) { spark(56, 37, t < 31 ? 3 : 2); spark(49, 41, 1); spark(63, 33, 1); }
    if (reset) { spark(14, 12, 45 - t > 0 ? 3 : 2); spark(19, 20, 2, "#80c4ff"); }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return brachistochrone_ramp_race_16bit;
},
function(){
const pillow_lava_seafloor_16bit = (() => {
  const N = 76, M = 2; // M は周囲の余白
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  const K = "#251728", W = "#fffefd", cache = {};
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + M, Y = y + M;
    if (X < 1 || Y < 1 || X > N - 2 || Y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[Y * N + X] = col(v);
  }
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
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
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(Math.round(x) + a, Math.round(y) + b, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 部品を別の層へ描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0);
    cur = temp; draw(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) cur[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) cur[i] = e;
      }
    }
  }
  function pick(ramp, l, x, y, d = 0) {
    const b = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)];
    const i = Math.floor(l * ramp.length + ((b + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / (rx + 0.5), v = (y - cy) / (ry + 0.5);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function orb(cx, cy, rx, ry, ramp, d) { oval(cx, cy, rx, ry, ball(cx, cy, rx, ry, ramp, d)); }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const ROCK = ["#161220", "#262030", "#3a3444", "#54505e", "#767484", "#9ca0b0"];
  function art(t) {
    // 深い青の海
    part(() => {
      oval(35.5, 35, 30, 30, (x, y) => {
        if (y > 52) return null;
        const ray = Math.sin((x - y * 0.45) * 0.3 + wave(t, 48) * 1.2);
        return pick(["#0c1c4c", "#102a68", "#163c84", "#1e509c", "#2c68b0"], 1 - (y - 5) / 48 + (ray > 0.75 ? 0.18 : 0), x, y, 1);
      });
      rect(6, 36, 60, 24, vgrad(36, 60, ["#102a68", "#0c1c4c", "#0c1c4c"]));
    }, "#060c28");
    const glow = 0.5 + 0.5 * wave(t, 24);
    // 土台の岩盤
    part(() => poly([[5, 52], [66, 52], [67, 60], [59, 66], [13, 66], [4, 60]], vgrad(52, 66, [ROCK[2], ROCK[1], ROCK[0]], 0.8)), "#0a0610");
    const pillow = (x, y, rx, ry, seed) => {
      part(() => orb(x, y, rx, ry, ROCK, 0.9), "#0c0814");
      arc(x, y, rx - 3, ry - 2, 3.5, 4.5, ROCK[5]);
      // 冷え固まった割れ目
      path([[x + rx * 0.1, y - ry * 0.7], [x + rx * 0.3, y - ry * 0.1], [x + rx * 0.15, y + ry * 0.45]], ROCK[1]);
      path([[x + rx * 0.3, y - ry * 0.1], [x + rx * 0.7, y + ry * 0.05]], ROCK[1]);
      if (seed % 2) path([[x - rx * 0.6, y + ry * 0.2], [x - rx * 0.25, y + ry * 0.35]], ROCK[1]);
      const g = 0.5 + 0.5 * wave(t, 24, seed * 1.9);
      arc(x, y, rx, ry, 0.9, 2.2, g > 0.6 ? "#ffa050" : g > 0.25 ? "#e06c3c" : "#8c3c38");
      if (g > 0.7) arc(x, y, rx, ry, 1.25, 1.8, "#ffd890");
    };
    pillow(23, 31, 9, 7, 1);
    pillow(45, 28, 10, 8, 2);
    pillow(14, 41, 8, 7, 3);
    pillow(34, 39, 12, 9, 4);
    pillow(57, 40, 9, 8, 5);
    pillow(22, 51, 12, 8, 6);
    pillow(48, 50, 13, 9, 7);
    pillow(11, 59, 7, 5, 8);
    pillow(35, 59, 10, 6, 9);
    pillow(60, 58, 7, 6, 10);
    for (const [x, y] of [[34, 50], [22, 61], [47, 61], [25, 42]]) {
      oval(x, y, 1 + glow, 1, "#ff8c40"); px(x, y, glow > 0.5 ? "#ffe0a0" : "#ffb060");
    }
    // 昇る小さな気泡
    for (let i = 0; i < 7; i++) {
      const k = (t + i * 7) % 48, x0 = [34, 25, 47, 22, 48, 34, 60][i], y0 = [48, 40, 59, 59, 40, 48, 47][i];
      const x = x0 + Math.sin(k * 0.35 + i) * 2, y = y0 - k * 0.8;
      if (y < 8) continue;
      if (i % 3 === 0 && k > 8) {
        arc(x, y, 2, 2, 0, Math.PI * 2, "#8cc8f4"); px(x - 1, y - 1, "#ffffff");
      } else { px(x, y, "#e0f6ff"); px(x + 1, y, "#8cc8f4"); px(x, y + 1, "#5c94d8"); }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return pillow_lava_seafloor_16bit;
},
function(){
const bg_kyoto_bamboo_snow_night_16bit = (() => {
  const N = 72, M = 0; // M は周囲の余白
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  const K = "#251728", W = "#fffefd", cache = {};
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + M, Y = y + M;
    if (X < 1 || Y < 1 || X > N - 2 || Y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[Y * N + X] = col(v);
  }
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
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
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(Math.round(x) + a, Math.round(y) + b, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 部品を別の層へ描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0);
    cur = temp; draw(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) cur[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) cur[i] = e;
      }
    }
  }
  function pick(ramp, l, x, y, d = 0) {
    const b = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)];
    const i = Math.floor(l * ramp.length + ((b + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / (rx + 0.5), v = (y - cy) / (ry + 0.5);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function orb(cx, cy, rx, ry, ramp, d) { oval(cx, cy, rx, ry, ball(cx, cy, rx, ry, ramp, d)); }

  function art(t) {
    const mid = 35.5;
    // 夜空と雪の地面
    part(() => poly([[9, 5], [62, 5], [66, 9], [66, 62], [62, 66], [9, 66], [5, 62], [5, 9]], (x, y) => {
      if (y < 36) return pick(["#0c1030", "#141c44", "#1e2a5c", "#2c3c70"], (y - 5) / 32, x, y, 1);
      return pick(["#5c6ca4", "#8c9cc8", "#bcc8e4", "#dce4f4"], (y - 36) / 30 + 0.15, x, y, 1);
    }), "#0a0a1c");
    oval(mid, 33, 9, 7, (x, y) => pick(["#2c3c70", "#3c4c80", "#54608c"], 1 - Math.hypot(x - mid, y - 33) / 9, x, y, 1.4));
    // 奥の竹
    for (const [x, lean] of [[16, 1], [22, -1], [27, 0], [44, 0], [49, 1], [56, -1]]) {
      for (let y = 6; y < 40; y++) {
        const bx = x + Math.round(lean * (y - 20) / 16);
        px(bx, y, y % 8 === 0 ? "#3c7468" : "#1c4448"); px(bx + 1, y, "#14303c");
      }
    }
    // 石畳の小径
    poly([[33, 36], [38, 36], [53, 65], [18, 65]], (x, y) => {
      const d = y - 35, row = Math.floor(Math.sqrt(d) * 2.2), half = 3 + d * 0.5;
      const col = Math.floor((x - mid) / half * 2.4 + (row % 2) * 0.5);
      const next = Math.floor(Math.sqrt(d + 1) * 2.2) !== row;
      if (next) return "#343a60";
      if (Math.floor((x + 1 - mid) / half * 2.4 + (row % 2) * 0.5) !== col) return "#3c446c";
      return ((col + row * 3) % 3 === 0) ? "#7c84a8" : "#646c94";
    });
    path([[33, 36], [18, 65]], "#e4ecfc"); path([[38, 36], [53, 65]], "#e4ecfc");
    // 手前の太い竹
    const bamboo = (x, w, lean, ph) => {
      part(() => {
        for (let y = 6; y < 62; y++) {
          const bx = x + Math.round(lean * (62 - y) / 40);
          for (let i = 0; i < w; i++) {
            const node = (y + ph) % 13;
            px(bx + i, y, node === 0 ? "#8cc88c" : node === 1 ? "#0c2c28" : i === 0 ? "#2c7450" : i === 1 ? "#48945c" : i < w - 1 ? "#1c5440" : "#123c34");
          }
        }
      }, "#06141c");
      for (let y = 13 - ph % 13; y < 60; y += 13) {
        if (y < 7) continue;
        const bx = x + Math.round(lean * (62 - y) / 40);
        rect(bx, y - 1, w, 1, "#f0f6ff"); px(bx, y - 2, "#f0f6ff"); px(bx + 1, y - 2, "#c4d4f0");
      }
    };
    bamboo(9, 4, 2, 3); bamboo(18, 3, -1, 9); bamboo(58, 4, -2, 6); bamboo(50, 3, 1, 0);
    // 雪を被った葉
    for (const [x, y, s] of [[13, 11, 1], [24, 9, -1], [56, 12, -1], [47, 8, 1], [63, 22, -1], [8, 26, 1], [33, 7, 1]]) {
      part(() => {
        for (let k = 0; k < 3; k++) {
          const dx = s * (7 - k * 2), dy = 2 + k * 3;
          line(x, y, x + dx, y + dy, "#2c6c4c");
          line(x, y - 1, x + dx * 0.7, y + dy * 0.7 - 1, "#e8f0fc");
        }
      }, "#08201c");
    }
    // 雪の土手
    for (const [x, y, rx] of [[12, 61, 7], [61, 60, 6], [17, 52, 4], [55, 52, 4]]) orb(x, y, rx, 3, ["#8c9cc8", "#bcc8e4", "#e4ecfc", "#fffefd"]);
    // 足元の行灯
    const lamp = (x, y, h, ph) => {
      const f = Math.sin(t / 48 * Math.PI * 2 * 3 + ph) + Math.sin(t / 48 * Math.PI * 2 * 7 + ph * 2) * 0.5;
      const w = Math.max(3, Math.round(h * 0.7)) | 1, lx = x - (w >> 1);
      oval(x, y + 1, w * 0.9 + (f > 0 ? 1 : 0), Math.max(1, h * 0.2), f > 0 ? "#ffc868" : "#e0a468");
      part(() => {
        rect(lx, y - h, w, h, f > 0.4 ? "#ffe488" : f > -0.4 ? "#ffc450" : "#f8a438");
        rect(lx + 1, y - h + 1, w - 2, h - 2, f > 0.4 ? "#fff8d0" : "#ffe488");
        rect(x, y - h, 1, h, "#a45c20");
        rect(lx - 1, y - h - 1, w + 2, 1, "#4c2c18");
        rect(lx, y, w, 1, "#4c2c18");
      }, "#2c1408");
      rect(lx - 1, y - h - 2, w + 2, 1, "#f0f6ff");
    };
    lamp(31, 39, 4, 0); lamp(41, 39, 4, 2);
    lamp(27, 46, 6, 4); lamp(45, 46, 6, 1);
    lamp(20, 58, 10, 3); lamp(52, 58, 10, 5);
    // 粉雪
    for (let i = 0; i < 34; i++) {
      const sp = i % 3 === 0 ? 2 : 1;
      const y = 6 + ((i * 23 + t * sp * 60 / 48) % 60);
      const x = 8 + (i * 37) % 55 + Math.round(Math.sin(t / 48 * Math.PI * 4 + i) * 1.6);
      const yy = Math.floor(y);
      px(x, yy, "#ffffff");
      if (i % 5 === 0) { px(x + 1, yy, "#ccd8f4"); px(x, yy + 1, "#ccd8f4"); }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_kyoto_bamboo_snow_night_16bit;
},
function(){
const archery_bowstring_sight_16bit = (() => {
  const N = 72, M = 0; // M は周囲の余白
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  const K = "#251728", W = "#fffefd", cache = {};
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + M, Y = y + M;
    if (X < 1 || Y < 1 || X > N - 2 || Y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[Y * N + X] = col(v);
  }
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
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
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(Math.round(x) + a, Math.round(y) + b, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 部品を別の層へ描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0);
    cur = temp; draw(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) cur[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) cur[i] = e;
      }
    }
  }
  function pick(ramp, l, x, y, d = 0) {
    const b = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)];
    const i = Math.floor(l * ramp.length + ((b + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / (rx + 0.5), v = (y - cy) / (ry + 0.5);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function orb(cx, cy, rx, ry, ramp, d) { oval(cx, cy, rx, ry, ball(cx, cy, rx, ry, ramp, d)); }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0 || 1) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function spark(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 0) return;
    for (let k = 1; k <= r; k++) {
      const v = k === r ? c : W;
      px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
    }
    px(x, y, W);
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [0, 1, 2, 3, 3, 2, 1, 0][k], c);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const ALU = ["#14121c", "#242432", "#3a3a4e", "#5c5c78", "#9494b4"];
  function art(t) {
    const cx = 28.5, cy = 30;
    // 取付ブラケット
    part(() => {
      poly([[53, 32], [65, 34], [66, 62], [55, 64], [51, 58]], tube(51, 67, ALU));
      rect(58, 39, 3, 19, "#14121c");
    }, "#08060c");
    for (const y of [39, 49, 57]) part(() => { orb(59.5, y, 2.6, 2.6, ["#4c5070", "#848cac", "#c4cce4", "#ffffff"]); line(58.5, y - 1, 60.5, y + 1, "#242432"); }, "#08060c");
    // アーム
    part(() => {
      poly([[44, 27], [56, 34], [57, 45], [52, 46], [42, 39]], vgrad(27, 46, [ALU[4], ALU[3], ALU[2], ALU[1]], 0.7));
    }, "#08060c");
    line(45, 28, 55, 34, "#c4c4e0");
    for (let k = 0; k < 3; k++) line(47 + k * 3, 33 + k * 2, 47 + k * 3, 39 + k * 2, "#14121c");
    // 調整ノブ
    part(() => { rect(48, 46, 8, 9, (x, y) => (x % 2 ? "#e8a820" : "#8c5c10")); rect(48, 46, 8, 2, "#ffdc60"); }, "#2c1c04");
    // 照準リング
    part(() => oval(cx, cy, 22, 22, (x, y) => {
      const d = Math.hypot(x - cx, y - cy);
      if (d < 16.5) return null;
      const lit = -(x - cx) * 0.02 - (y - cy) * 0.025;
      const roundness = 1 - Math.abs(d - 19.3) / 3.6;
      return pick(ALU, 0.15 + roundness * 0.5 + lit, x, y, 0.6);
    }), "#08060c");
    arc(cx, cy, 21, 21, 3.4, 4.6, "#c4c4e0");
    arc(cx, cy, 17, 17, 0.3, 1.5, "#9494b4");
    // 蓄光リング
    arc(cx, cy, 18, 18, 1.8, 3.1, "#b8ff78"); arc(cx, cy, 18, 18, 4.9, 5.8, "#b8ff78");
    // 三色の発光ピン
    const pins = [["#8c0c1c", "#f02c34", "#ff9c94", 22], ["#8c6400", "#f8c810", "#fff4a0", 30], ["#0c6428", "#20d050", "#b4ffb0", 38]];
    pins.forEach(([d, m, l, y], i) => {
      part(() => {
        line(46, y === 30 ? 29 : y === 22 ? 23 : 35, 39, y - 1, ALU[3], 2);
        rect(31, y - 1, 9, 2, ALU[3]);
      }, "#08060c");
      line(33, y - 1, 45, y === 30 ? 29 : y === 22 ? 23 : 35, m);
      const lit = 0.5 + 0.5 * wave(t, 24, -i * 2.1);
      part(() => { oval(cx, y, 2.6, 2.6, m); oval(cx, y, 1, 1, l); px(cx - 1, y - 1, "#ffffff"); }, d);
      if (lit > 0.82) spark(cx, y, lit > 0.96 ? 6 : 4, m);
      else if (lit > 0.4) { px(cx - 4, y, m); px(cx + 4, y, m); }
    });
    // 水準器
    part(() => rect(21, 52, 15, 5, ALU[2]), "#08060c");
    rect(23, 53, 11, 3, "#8ce060"); rect(23, 53, 11, 1, "#d8ffb0");
    const b = Math.round(wave(t, 48) * 3);
    oval(28.5 + b, 54, 1.6, 1, "#f8fff0");
    rect(26, 53, 1, 3, "#1c4c18"); rect(31, 53, 1, 3, "#1c4c18");
    twinkle(t, 6, 14, 17, "#bce8ff");
    twinkle(t, 30, 63, 37, "#bce8ff");
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return archery_bowstring_sight_16bit;
},
function(){
const mexican_rebozo_shawl_16bit = (() => {
  const N = 76, M = 2; // M は周囲の余白
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  const K = "#251728", W = "#fffefd", cache = {};
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + M, Y = y + M;
    if (X < 1 || Y < 1 || X > N - 2 || Y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[Y * N + X] = col(v);
  }
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(Math.round(x) + a, Math.round(y) + b, c);
    }
  }
  // 部品を別の層へ描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0);
    cur = temp; draw(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) cur[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) cur[i] = e;
      }
    }
  }
  function pick(ramp, l, x, y, d = 0) {
    const b = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)];
    const i = Math.floor(l * ramp.length + ((b + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / (rx + 0.5), v = (y - cy) / (ry + 0.5);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function orb(cx, cy, rx, ry, ramp, d) { oval(cx, cy, rx, ry, ball(cx, cy, rx, ry, ramp, d)); }
  function htube(y0, y1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0 || 1) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function spark(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 0) return;
    for (let k = 1; k <= r; k++) {
      const v = k === r ? c : W;
      px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
    }
    px(x, y, W);
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [0, 1, 2, 3, 3, 2, 1, 0][k], c);
  }

  const STRIPE = ["r", "r", "r", "y", "r", "b", "b", "b", "w", "b", "r", "r", "y", "y", "k"];
  const CLOTH = {
    r: ["#7c0c20", "#b81828", "#e83434", "#ff6c54"],
    y: ["#a46408", "#d89810", "#ffc820", "#ffe870"],
    b: ["#101860", "#1c2c98", "#2c48cc", "#5880f4"],
    w: ["#9c94ac", "#ccc4d8", "#f4f0fc", "#ffffff"],
    k: ["#1c0c30", "#2c1448", "#44206c", "#60389c"]
  };
  function art(t) {
    const phase = t / 48 * Math.PI * 4;
    // 掛け棒
    part(() => {
      rect(6, 9, 60, 3, htube(9, 12, ["#4c2410", "#7c441c", "#b47430", "#e8ac5c"]));
      orb(7, 10, 3, 3, ["#4c2410", "#7c441c", "#b47430", "#f4c880"]);
      orb(65, 10, 3, 3, ["#4c2410", "#7c441c", "#b47430", "#f4c880"]);
    });
    const panel = (x0, w, len, ph) => {
      const top = 9, bot = top + len;
      const off = y => Math.sin(phase - (y - top) * 0.14 + ph) * 2.2 * Math.pow((y - top) / len, 1.4);
      part(() => {
        for (let y = top; y <= bot; y++) {
          const o = Math.round(off(y)), flare = Math.round((y - top) / len * 2);
          for (let i = -flare; i < w + flare; i++) {
            const u = (i + flare) / (w + flare * 2 - 1);
            const s = STRIPE[((Math.floor(u * (w + 3)) + (x0 > 30 ? 0 : 4)) % 15 + 15) % 15];
            const fold = Math.sin(u * Math.PI * 3 + ph + Math.sin(phase - y * 0.14) * 0.6);
            let l = fold > 0.45 ? 3 : fold > -0.35 ? 2 : 1;
            if (y - top < 3) l = 3 - (y - top);
            if ((y + i) % 2 && fold < -0.7) l = 0;
            px(x0 + i + o, y, CLOTH[s][l]);
          }
        }
        for (const yy of [bot - 7, bot - 5]) {
          const o = Math.round(off(yy));
          for (let i = -1; i <= w; i++) px(x0 + i + o, yy, (i & 3) < 2 ? "#ffffff" : "#ffc820");
        }
      }, "#2a0a24");
      // 白い編み房
      const o = Math.round(off(bot));
      part(() => {
        rect(x0 - 2 + o, bot + 1, w + 4, 1, "#f4f0fc");
        for (let i = -1; i < w + 1; i++) {
          const k = (i + 1) % 4;
          px(x0 + i + o, bot + 2 + (k === 0 || k === 2 ? 1 : k === 1 ? 2 : 0), "#ffffff");
          px(x0 + i + o, bot + 4 - (k === 0 || k === 2 ? 1 : k === 1 ? 2 : 0), "#ccc4d8");
        }
        for (let i = 0; i < w + 2; i += 4) {
          const n = x0 - 1 + i + o, s = Math.sin(phase - i * 0.35 + ph);
          rect(n, bot + 5, 2, 2, "#f4f0fc");
          line(n, bot + 7, n - 1 + s * 2.2, bot + 12, "#ffffff");
          line(n + 1, bot + 7, n + 1 + s * 2.2, bot + 11, "#ccc4d8");
        }
      }, "#4c4470");
    };
    panel(38, 20, 44, 1.4);
    panel(14, 20, 38, 0);
    // 棒に掛けた折り返し
    part(() => {
      for (let x = 14; x <= 58; x++) {
        const sag = Math.round(Math.sin((x - 14) / 44 * Math.PI) * 9);
        for (let y = 7; y <= 11 + sag; y++) {
          const s = STRIPE[(y - 7 - Math.round(sag * (y - 7) / (4 + sag)) + 30) % 15];
          px(x, y, CLOTH[s][y === 7 ? 3 : y > 9 + sag ? 1 : 2]);
        }
      }
    }, "#2a0a24");
    twinkle(t, 12, 62, 24);
    twinkle(t, 36, 10, 34);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mexican_rebozo_shawl_16bit;
},
function(){
const taiwanese_aiyu_lemon_cup_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#fffefd";
  const base = new Array(S * S), layers = [], post = [], low = [], rgb = {};
  let g = base, depth = 0, lo = S * S, hi = 0;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const i = y * S + x;
    g[i] = c;
    if (i < lo) lo = i;
    if (i > hi) hi = i;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a, clip) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1.04 || (clip && !clip(x, y))) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * (u * ca - v * sa) - 0.55 * (u * sa + v * ca) + 0.7 * Math.sqrt(Math.max(0, 1 - d));
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function part(fn, line) {
    const prev = g, plo = lo, phi = hi, o = line === undefined ? K : line;
    const t = layers[depth] || (layers[depth] = new Array(S * S));
    t.fill(null); depth++; g = t; lo = S * S; hi = 0;
    fn();
    g = prev; depth--;
    const a = Math.max(S, lo - S), b = Math.min(S * S - S - 1, hi + S);
    if (o) {
      for (let i = a; i <= b; i++) {
        if (!t[i] && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
      }
    }
    for (let i = a; i <= b; i++) if (t[i]) prev[i] = t[i];
    lo = Math.min(plo, lo); hi = Math.max(phi, hi);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push(y * S + x, c);
  }
  function under(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1 && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) low.push(y * S + x, c);
      }
    }
  }
  function star(x, y, r, c) {
    if (r < 0) return;
    dot(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (let i = 0; i < low.length; i += 2) if (!out[low[i]]) out[low[i]] = low[i + 1];
    for (let i = 0; i < post.length; i += 2) out[post[i]] = post[i + 1];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const GOLD = ["#a85c08", "#e38a0a", "#ffb414", "#ffd83a", "#fff6a0"];
  const ICE = ["#5f97c4", "#93c8ea", "#c4e8fb", "#eefaff", "#ffffff"];
  function cube(x, y, s, r) {
    const h = Math.round(s / 2);
    part(() => {
      poly([[x - s, y], [x, y - h], [x + s, y], [x + s, y + s], [x, y + s + h], [x - s, y + s]], r[2]);
      poly([[x - s, y], [x, y - h], [x + s, y], [x, y + h]], r[3]);
      poly([[x, y + h], [x + s, y], [x + s, y + s], [x, y + s + h]], r[1]);
      seg(x - s + 1, y + 1, x - 1, y + h, r[4]);
      seg(x, y + h + 1, x, y + s + h - 1, r[3]);
      px(x - 1, y - h + 2, W); px(x, y - h + 2, W); px(x - s + 2, y + 3, r[4]);
    }, r[0]);
  }
  function wob(f, k) { return Math.round(1.2 * Math.sin(f * Math.PI / 12 + k * 1.9)); }
  function scene(f) {
    part(() => poly([[8, 27], [60, 27], [55, 47], [50, 58], [45, 62], [23, 62], [18, 58], [13, 47]], ["#8ab2d8", "#aacdec", "#cfe8fa", "#ecf9ff"]));
    part(() => {
      poly([[12, 29], [56, 29], [52, 46], [47, 56], [43, 58], [25, 58], [21, 56], [16, 46]], ["#d27c08", "#e8920c", "#f9ab14", "#ffc426", "#ffd848"]);
      ell(34, 29, 22, 4, "#ffe462");
      seg(20, 29, 30, 27, "#fff6b0");
    }, "#9a5806");
    cube(21 + wob(f, 0), 37, 7, GOLD);
    cube(46 - wob(f, 1), 36 + wob(f, 3), 7, GOLD);
    cube(33, 33 + wob(f, 2), 6, ICE);
    cube(29 - wob(f, 4), 46, 7, GOLD);
    cube(43 + wob(f, 5), 47 - wob(f, 0), 6, ICE);
    part(() => {
      poly([[11, 22], [16, 14], [25, 16], [27, 24], [20, 28], [13, 27]], ["#1f6b34", "#2f9444", "#54c052", "#96e270"]);
      seg(13, 18, 23, 27, "#c6f59a");
    }, "#123d24");
    const by = Math.round(Math.sin(f * Math.PI / 24));
    part(() => {
      ell(46, 18 + by, 12, 12, ["#d8920a", "#f6bc10", "#ffd820", "#ffee60"]);
      ell(46, 18 + by, 9.5, 9.5, "#fff9dc");
      ell(46, 18 + by, 8, 8, ["#f4c414", "#ffdc28", "#ffee58", "#fff890"]);
      for (let k = 0; k < 8; k++) {
        const a = k * Math.PI / 4 + 0.3;
        seg(46, 18 + by, 46 + 8 * Math.cos(a), 18 + by + 8 * Math.sin(a), "#fff9dc");
        px(46 + 5 * Math.cos(a + 0.39), 18 + by + 5 * Math.sin(a + 0.39), "#fffbc8");
      }
      ell(46, 18 + by, 1.5, 1.5, "#fff9dc");
    }, "#8a5204");
    for (let i = 0; i <= 80; i++) {
      const a = i / 80 * Math.PI;
      px(34 + 26 * Math.cos(a), 27 + 4 * Math.sin(a), "#ffffff");
      px(34 + 26 * Math.cos(a), 28 + 4 * Math.sin(a), "#8fbede");
    }
    seg(12, 32, 17, 47, "#ffffff"); seg(13, 32, 18, 47, "#e4f6ff");
    seg(19, 51, 21, 56, "#ffffff");
    seg(55, 33, 52, 44, "#ffffff");
    rect(27, 60, 14, 1, "#ffffff");
    twinkle(f, 2, 34, 33, "#9fd8ff");
    twinkle(f, 18, 43, 48, "#9fd8ff");
    twinkle(f, 32, 16, 36);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; low.length = 0; g = base; depth = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return taiwanese_aiyu_lemon_cup_16bit;
},
function(){
const clockwork_hopping_bunny_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#fffefd";
  const base = new Array(S * S), layers = [], post = [], low = [], rgb = {};
  let g = base, depth = 0, lo = S * S, hi = 0;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const i = y * S + x;
    g[i] = c;
    if (i < lo) lo = i;
    if (i > hi) hi = i;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a, clip) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1.04 || (clip && !clip(x, y))) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * (u * ca - v * sa) - 0.55 * (u * sa + v * ca) + 0.7 * Math.sqrt(Math.max(0, 1 - d));
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function part(fn, line) {
    const prev = g, plo = lo, phi = hi, o = line === undefined ? K : line;
    const t = layers[depth] || (layers[depth] = new Array(S * S));
    t.fill(null); depth++; g = t; lo = S * S; hi = 0;
    fn();
    g = prev; depth--;
    const a = Math.max(S, lo - S), b = Math.min(S * S - S - 1, hi + S);
    if (o) {
      for (let i = a; i <= b; i++) {
        if (!t[i] && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
      }
    }
    for (let i = a; i <= b; i++) if (t[i]) prev[i] = t[i];
    lo = Math.min(plo, lo); hi = Math.max(phi, hi);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push(y * S + x, c);
  }
  function under(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1 && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) low.push(y * S + x, c);
      }
    }
  }
  function star(x, y, r, c) {
    if (r < 0) return;
    dot(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (let i = 0; i < low.length; i += 2) if (!out[low[i]]) out[low[i]] = low[i + 1];
    for (let i = 0; i < post.length; i += 2) out[post[i]] = post[i + 1];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const TIN = ["#9c96b8", "#c8c4da", "#e9e7f2", "#fbfaff", "#ffffff"];
  const FAR = ["#807a9e", "#a6a1c0", "#c6c2da"];
  const PANTS = ["#3c76a8", "#5ea2cc", "#8cccea", "#c0e8fa"];
  const SILVER = ["#585a72", "#8d93ab", "#c2cada", "#f4f8ff"];
  function scene(f) {
    const t = f % 24;
    const h = [0, 0, 0, 1, 2, 3, 3, 4, 4, 4, 3, 3, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0][t];
    const sq = [1, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 1, 0, 0, 0, 0, 0, 0, 0][t];
    const lag = [0, 0, 0, -1, -3, -3, -2, -1, 0, 1, 2, 3, 3, 3, 2, 0, -1, 0, 1, 0, 0, 0, 0, 0][t];
    const y = -h, u = y + sq;
    under(34, 61, 19 - h, 2, "#5b4d70");
    part(() => ell(43, 56 + y, 9, 3.2, FAR));
    part(() => {
      cap(45, 20 + u, 47 + lag, 12 + u + Math.abs(lag) / 2, 3.8, 3.2, FAR);
      cap(45, 18 + u, 47 + lag, 13 + u + Math.abs(lag) / 2, 1.2, 1.2, "#d88aa6");
    });
    part(() => ell(21, 49 + u, 5, 5, TIN));
    part(() => {
      ell(35, 44 + u, 10.5, 12, TIN);
      px(40, 39 + u, "#8d93ab"); px(40, 43 + u, "#8d93ab");
      ell(35, 44 + u, 10.5, 12, PANTS, 0, (x, yy) => yy >= 47 + u);
      seg(25, 47 + u, 45, 47 + u, "#c0e8fa"); seg(25, 48 + u, 45, 48 + u, "#2c5c88");
    });
    part(() => {
      ell(30, 52 + u, 8.5, 6.5, PANTS);
      seg(24, 55 + u, 34, 57 + u, "#e8f8ff");
      px(36, 50 + u, "#ffe070"); px(37, 50 + u, "#c89020"); px(36, 51 + u, "#c89020");
    }, "#1c4468");
    part(() => {
      ell(36, 58 + y, 11.5, 3.6, TIN);
      seg(43, 57 + y, 43, 60 + y, "#a8a2c2"); seg(40, 58 + y, 40, 61 + y, "#a8a2c2");
    });
    part(() => ell(41, 27 + u, 11.5, 10, TIN));
    const ex = 33 + lag, ey = 12 + u + Math.abs(lag) / 2;
    part(() => {
      cap(38, 19 + u, ex, ey, 4.2, 3.6, TIN);
      cap(37, 17 + u, ex + 0.5, ey + 1, 1.6, 1.4, "#ff9ab8");
    });
    ell(47, 31 + u, 3, 2, "#ffa8bc");
    rect(44, 23 + u, 4, 5, K); rect(45, 22 + u, 2, 7, K);
    rect(44, 23 + u, 2, 2, W); px(47, 27 + u, "#8890c0");
    rect(51, 28 + u, 2, 2, "#e8487a");
    path([[51, 30 + u], [50, 32 + u], [48, 32 + u]], "#8a5a78");
    part(() => ell(46, 43 + u, 5.5, 3.2, TIN, 0.35));
    seg(48, 43 + u, 49, 45 + u, "#a8a2c2");
    const r = 2 + 2.6 * Math.abs(Math.cos(f * Math.PI / 6));
    part(() => ell(27, 42 + u, 3, 3, SILVER), "#2c3050");
    part(() => {
      cap(27, 42 + u, 17, 39 + u, 1.6, 1.6, SILVER);
      ell(13, 39 + u - r, 5, r, SILVER);
      ell(13, 39 + u + r, 5, r, SILVER);
      if (r > 2.8) { ell(13, 39 + u - r, 2, r - 2, "#34364e"); ell(13, 39 + u + r, 2, r - 2, "#34364e"); }
      ell(15, 39 + u, 2, 2, SILVER);
    }, "#242640");
    px(27, 41 + u, "#ffffff");
    twinkle(f, 14, 36, 22 + u, "#bfe8ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; low.length = 0; g = base; depth = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return clockwork_hopping_bunny_16bit;
},
function(){
const nordic_straw_yule_goat_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#fffefd";
  const base = new Array(S * S), layers = [], post = [], low = [], rgb = {};
  let g = base, depth = 0, lo = S * S, hi = 0;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const i = y * S + x;
    g[i] = c;
    if (i < lo) lo = i;
    if (i > hi) hi = i;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a, clip) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1.04 || (clip && !clip(x, y))) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * (u * ca - v * sa) - 0.55 * (u * sa + v * ca) + 0.7 * Math.sqrt(Math.max(0, 1 - d));
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function part(fn, line) {
    const prev = g, plo = lo, phi = hi, o = line === undefined ? K : line;
    const t = layers[depth] || (layers[depth] = new Array(S * S));
    t.fill(null); depth++; g = t; lo = S * S; hi = 0;
    fn();
    g = prev; depth--;
    const a = Math.max(S, lo - S), b = Math.min(S * S - S - 1, hi + S);
    if (o) {
      for (let i = a; i <= b; i++) {
        if (!t[i] && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
      }
    }
    for (let i = a; i <= b; i++) if (t[i]) prev[i] = t[i];
    lo = Math.min(plo, lo); hi = Math.max(phi, hi);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push(y * S + x, c);
  }
  function under(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1 && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) low.push(y * S + x, c);
      }
    }
  }
  function star(x, y, r, c) {
    if (r < 0) return;
    dot(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (let i = 0; i < low.length; i += 2) if (!out[low[i]]) out[low[i]] = low[i + 1];
    for (let i = 0; i < post.length; i += 2) out[post[i]] = post[i + 1];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const STRAW = ["#8a5610", "#b87c14", "#dea426", "#f8cc4a", "#fff096"];
  const DIM = ["#6c400c", "#946010", "#b4821c", "#d0a030"];
  const RIB = ["#8a0c20", "#c4162c", "#ee3038", "#ff7a68"];
  function straw(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, n = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      const s = Math.round(((x - x0) * -dy + (y - y0) * dx) / n);
      let k = Math.floor(((-0.55 * ex - 0.83 * ey) / w + 1) / 2 * r.length);
      if (((s % 3) + 3) % 3 === 0) k -= 1;
      else if ((Math.round(t * n) + s * 3 + 60) % 7 === 0) k += 1;
      return tone(r, k);
    });
  }
  function bundle(a, r) { part(() => straw(a[0], a[1], a[2], a[3], a[4], a[5], r || STRAW), "#4a2a08"); }
  function band(x0, y0, x1, y1) {
    part(() => { cap(x0, y0, x1, y1, 1.2, 1.2, RIB); }, "#4a0614");
  }
  function scene(f) {
    const s = Math.sin(f * Math.PI / 24), s2 = Math.sin(f * Math.PI / 12 + 1);
    bundle([43, 13, 36, 7, 2.5, 2.2], DIM);
    bundle([36, 7, 28, 9, 2.2, 1.6], DIM);
    bundle([23, 40, 24, 57, 3.5, 4], DIM);
    bundle([39, 40, 37, 57, 3.5, 4], DIM);
    bundle([15, 34, 9, 25, 3, 2.2]);
    bundle([9, 25, 8, 19, 2.2, 1.6]);
    bundle([19, 39, 14, 59, 4, 4.6]);
    bundle([42, 39, 48, 59, 4, 4.6]);
    bundle([16, 37, 43, 37, 9, 9]);
    bundle([41, 37, 47, 22, 7, 5.5]);
    bundle([54, 29, 52, 37, 2.2, 1.2]);
    bundle([45, 21, 56, 28, 6, 3.5]);
    bundle([46, 17, 41, 9, 3.2, 2.8]);
    bundle([41, 9, 32, 9, 2.8, 2.4]);
    bundle([32, 9, 26, 15, 2.4, 1.6]);
    bundle([26, 15, 27, 20, 1.6, 1]);
    bundle([44, 18, 38, 20, 2.2, 1]);
    for (const x of [11, 14, 17, 45, 48, 51]) seg(x, 57, x + (x % 2 ? 1 : -1), 61, STRAW[3]);
    band(25, 29, 23, 45);
    band(41, 25, 49, 30);
    band(36, 7, 34, 11);
    band(14, 53, 19, 54);
    band(43, 54, 48, 53);
    rect(50, 22, 3, 3, K); px(50, 22, W);
    px(56, 27, "#5a300a"); px(56, 28, "#5a300a");
    const sw = Math.round(2.5 * s), sw2 = Math.round(2 * s2);
    part(() => {
      cap(43, 30, 40 + sw, 38, 1.6, 2, RIB);
      cap(40 + sw, 38, 41 + sw * 1.5, 46, 2, 1.8, RIB);
      cap(44, 30, 48 + sw2, 37, 1.6, 2, RIB);
      cap(48 + sw2, 37, 56 + sw2, 43, 2, 1.8, RIB);
    }, "#4a0614");
    part(() => {
      ell(40, 28, 4, 3, RIB, 0.7);
      ell(47, 32, 4, 3, RIB, -0.3);
      ell(44, 30, 2.5, 2.5, RIB);
    }, "#4a0614");
    part(() => {
      cap(35, 45, 33 + sw2, 52, 1.5, 1.8, RIB);
      cap(36, 45, 38 + sw2, 50, 1.3, 1.5, RIB);
    }, "#4a0614");
    twinkle(f, 6, 30, 31);
    twinkle(f, 30, 45, 13);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; low.length = 0; g = base; depth = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return nordic_straw_yule_goat_16bit;
},
function(){
const raw_vanadinite_hex_cluster_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#fffefd";
  const base = new Array(S * S), layers = [], post = [], low = [], rgb = {};
  let g = base, depth = 0, lo = S * S, hi = 0;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const i = y * S + x;
    g[i] = c;
    if (i < lo) lo = i;
    if (i > hi) hi = i;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a, clip) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1.04 || (clip && !clip(x, y))) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * (u * ca - v * sa) - 0.55 * (u * sa + v * ca) + 0.7 * Math.sqrt(Math.max(0, 1 - d));
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function part(fn, line) {
    const prev = g, plo = lo, phi = hi, o = line === undefined ? K : line;
    const t = layers[depth] || (layers[depth] = new Array(S * S));
    t.fill(null); depth++; g = t; lo = S * S; hi = 0;
    fn();
    g = prev; depth--;
    const a = Math.max(S, lo - S), b = Math.min(S * S - S - 1, hi + S);
    if (o) {
      for (let i = a; i <= b; i++) {
        if (!t[i] && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
      }
    }
    for (let i = a; i <= b; i++) if (t[i]) prev[i] = t[i];
    lo = Math.min(plo, lo); hi = Math.max(phi, hi);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push(y * S + x, c);
  }
  function under(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1 && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) low.push(y * S + x, c);
      }
    }
  }
  function star(x, y, r, c) {
    if (r < 0) return;
    dot(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (let i = 0; i < low.length; i += 2) if (!out[low[i]]) out[low[i]] = low[i + 1];
    for (let i = 0; i < post.length; i += 2) out[post[i]] = post[i + 1];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const ROCK = ["#5e3c2c", "#86593e", "#ab7a54", "#cea074", "#ecc89c"];
  function prism(x, y, r, h, lean, i, f) {
    const q = r * 0.48, m = r * 0.5;
    const t = (f - i * 6 + 48) % 48, on = t < 7;
    part(() => {
      poly([[x - r, y], [x - m, y + q], [x - m + lean, y + q + h], [x - r + lean, y + h]], on ? "#ff5a38" : "#e02a22");
      poly([[x - m, y + q], [x + m, y + q], [x + m + lean, y + q + h], [x - m + lean, y + q + h]], "#b8101e");
      poly([[x + m, y + q], [x + r, y], [x + r + lean, y + h], [x + m + lean, y + q + h]], "#7c061c");
      poly([[x - r, y], [x - m, y - q], [x + m, y - q], [x + r, y], [x + m, y + q], [x - m, y + q]], on ? "#ff9a70" : "#ff5a3c");
      path([[x - r, y], [x - m, y - q], [x + m, y - q]], "#ffc09a");
      path([[x - r, y], [x - m, y + q], [x + m, y + q], [x + r, y]], "#ff8a5c");
      seg(x - m, y + q + 1, x - m + lean, y + q + h - 1, "#f04830");
      ell(x, y, r * 0.35, q * 0.35, "#e8382c");
      if (on) {
        const s = t / 6;
        seg(x - r + 2 * r * s - 2, y + q * 0.5, x - r + 2 * r * s + 2, y - q * 0.7, W);
        seg(x - m + lean * s, y + q + h * s, x + lean * s, y + q + h * s - 2, "#ffe0d0");
      }
    }, "#47020f");
  }
  function scene(f) {
    part(() => {
      poly([[6, 52], [9, 44], [17, 40], [27, 43], [38, 38], [50, 40], [59, 45], [62, 53], [56, 60], [42, 62], [22, 61], [10, 58]], ROCK);
      poly([[9, 45], [17, 41], [22, 46], [13, 50]], "#e0b488");
      poly([[50, 41], [59, 46], [61, 53], [52, 50]], "#8e6042");
    }, "#321a14");
    prism(24, 22, 8, 25, 3, 1, f);
    prism(40, 13, 9, 34, -1, 2, f);
    prism(53, 28, 7, 18, -4, 3, f);
    prism(14, 34, 6.5, 14, 4, 0, f);
    prism(31, 34, 9, 16, 1, 4, f);
    prism(46, 39, 8, 12, -2, 5, f);
    prism(19, 47, 5.5, 6, 1, 6, f);
    prism(39, 49, 5.5, 5, 0, 7, f);
    part(() => {
      poly([[7, 54], [15, 52], [24, 57], [34, 55], [45, 58], [54, 51], [61, 54], [55, 60], [42, 62], [22, 61], [11, 59]], ROCK);
    }, "#321a14");
    for (let i = 0; i < 46; i++) {
      const x = 10 + (i * 29) % 49, y = 55 + (i * 11) % 7;
      if (base[y * S + x] && ROCK.includes(base[y * S + x])) px(x, y, i % 3 ? "#f6dab4" : "#4e3024");
    }
    [[13, 32], [24, 20], [40, 11], [53, 26], [31, 32], [46, 37], [19, 45], [39, 47]].forEach((p, i) => twinkle(f, i * 6 + 1, p[0] - 3, p[1], "#ffc8b0"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; low.length = 0; g = base; depth = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return raw_vanadinite_hex_cluster_16bit;
},
function(){
const chinese_suona_horn_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#fffefd";
  const base = new Array(S * S), layers = [], post = [], low = [], rgb = {};
  let g = base, depth = 0, lo = S * S, hi = 0;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const i = y * S + x;
    g[i] = c;
    if (i < lo) lo = i;
    if (i > hi) hi = i;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a, clip) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1.04 || (clip && !clip(x, y))) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * (u * ca - v * sa) - 0.55 * (u * sa + v * ca) + 0.7 * Math.sqrt(Math.max(0, 1 - d));
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function part(fn, line) {
    const prev = g, plo = lo, phi = hi, o = line === undefined ? K : line;
    const t = layers[depth] || (layers[depth] = new Array(S * S));
    t.fill(null); depth++; g = t; lo = S * S; hi = 0;
    fn();
    g = prev; depth--;
    const a = Math.max(S, lo - S), b = Math.min(S * S - S - 1, hi + S);
    if (o) {
      for (let i = a; i <= b; i++) {
        if (!t[i] && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
      }
    }
    for (let i = a; i <= b; i++) if (t[i]) prev[i] = t[i];
    lo = Math.min(plo, lo); hi = Math.max(phi, hi);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push(y * S + x, c);
  }
  function under(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1 && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) low.push(y * S + x, c);
      }
    }
  }
  function star(x, y, r, c) {
    if (r < 0) return;
    dot(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (let i = 0; i < low.length; i += 2) if (!out[low[i]]) out[low[i]] = low[i + 1];
    for (let i = 0; i < post.length; i += 2) out[post[i]] = post[i + 1];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const BRASS = ["#8a4c08", "#bc7a0c", "#eaae1c", "#ffd648", "#fff4ae"];
  const WOOD = ["#5c0a18", "#8e1420", "#c22828", "#e84c38", "#ff9070"];
  function scene(f) {
    const v = f % 12 < 6 ? (f % 2 ? 1 : 0) : 0;
    const q = Math.PI / 4;
    part(() => cap(7, 60, 14, 53, 1.4, 1.8, BRASS));
    part(() => { ell(8, 59, 2.5, 1.5, ["#a8864c", "#d8bc78", "#f8e6b0"], -q); });
    part(() => cap(17, 50, 33, 34, 3, 4.6, WOOD));
    for (const k of [0, 1, 2, 3]) {
      const x = 21 + k * 3, y = 46 - k * 3;
      rect(x, y, 2, 2, "#2e0410"); px(x - 1, y, "#ffb090");
    }
    part(() => ell(15, 52, 8, 2.8, BRASS, q));
    px(11, 49, "#fff8cc"); px(12, 49, "#fff8cc");
    part(() => cap(16, 48.5, 20, 52.5, 1.6, 1.6, BRASS));
    part(() => cap(30, 33, 34, 37, 2, 2, BRASS));
    part(() => {
      poly([[30 + v, 31], [34 + v, 25], [34 + v, 17], [35 + v, 12], [55 + v, 32], [50 + v, 33], [42 + v, 34], [36 + v, 37]], BRASS);
      path([[33 + v, 30], [37 + v, 24], [38 + v, 18]], "#fff4ae");
      path([[36 + v, 34], [42 + v, 30], [48 + v, 30]], "#a86208");
      seg(33 + v, 27, 40 + v, 34, "#8a4c08");
      seg(34 + v, 26, 41 + v, 33, "#ffd648");
    }, "#4a2604");
    part(() => {
      ell(45 + v, 22, 15, 6, BRASS, q);
      ell(45 + v, 22, 12, 3.8, "#6e3604", q);
      ell(46 + v, 21, 9, 2, "#42180a", q);
      seg(36 + v, 14, 42 + v, 18, "#fff8cc");
    }, "#4a2604");
    for (let k = 0; k < 3; k++) {
      const p = (f + k * 8) % 24, r = 8 + p * 0.45;
      const sp = 0.62 - p * 0.008;
      for (let i = -12; i <= 12; i++) {
        const a = -q + i / 12 * sp;
        const x = 45 + r * Math.cos(a), y = 22 + r * Math.sin(a);
        dot(x, y, p < 14 ? "#ffd21c" : "#e89c14");
        dot(x - 1, y + 1, "#8a4c08");
        if (p < 8 && Math.abs(i) < 6) dot(x, y - 1, "#fff6b0");
      }
    }
    twinkle(f, 4, 37, 24);
    twinkle(f, 22, 50, 29);
    twinkle(f, 38, 14, 51);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; low.length = 0; g = base; depth = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return chinese_suona_horn_16bit;
}
]);
