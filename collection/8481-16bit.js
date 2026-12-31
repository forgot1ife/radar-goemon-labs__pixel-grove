window.pixelBatch("8481-16bit",[
function(){
const glass_pickle_press_jar_16bit = (() => {
  // ねじで浅漬けを押すガラスの漬物重石器　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#ffffff", TAU = Math.PI * 2;
  let cur = main;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x, sy = y;
    if (sx < 2 || sy < 2 || sx > N - 3 || sy > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[sy * N + sx] = rgb(v);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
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
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function grad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 太さが変わる丸棒。進行方向に対して上側を明るくする
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.25;
        if (ex * ex + ey * ey > w * w) continue;
        if (typeof ramp === "string") px(x, y, ramp);
        else px(x, y, pick(ramp, ((-0.6 * ex - 0.8 * ey) / w + 1) / 2, x, y, 0.5));
      }
    }
  }

  const GREEN = ["#1c5c34", "#2a8c44", "#4cbc54", "#9ce86c"];
  function cucumber(x0, y0, x1, y1) {
    part(() => cap(x0, y0, x1, y1, 4.4, 4.4, ["#1c5424", "#2e7c2c", "#4ca438", "#86c848"]), "#123018");
    for (let k = 1; k < 6; k++) px(x0 + (x1 - x0) * k / 6, y0 + (y1 - y0) * k / 6 + (k % 2 ? -1 : 1), "#c4ec80");
  }
  function slice(x, y) {
    part(() => oval(x, y, 4, 3.4, "#3c8c30"), "#123018");
    oval(x, y, 2.8, 2.2, "#d8f4a8"); px(x - 1, y, "#8cc050"); px(x + 1, y - 1, "#8cc050"); px(x + 1, y + 1, "#8cc050");
  }
  function carrot(x, y) {
    part(() => oval(x, y, 4, 4, ball(x, y, 5, 5, ["#b84808", "#e8680c", "#ff9428", "#ffc460"])), "#6a2404");
    oval(x, y, 1.6, 1.6, "#ffb43c"); px(x, y, "#ffe080");
  }
  function art(t) {
    const sway = Math.sin(t / 24 * TAU);
    const spin = t / 48 * TAU * 2;
    part(() => poly([[9, 24], [59, 24], [59, 58], [55, 62], [13, 62], [9, 58]], grad(24, 62, ["#e4f8f8", "#c8ecf4", "#a8d4ec"])), "#2c4c74");
    // 漬け汁
    for (let x = 11; x <= 57; x++) {
      const top = Math.round(32 + sway * ((x - 34) / 14) + Math.sin(x / 5 + t / 12 * TAU) * 0.6);
      for (let y = top; y <= 60; y++) {
        if (y > 57 && (x < 14 || x > 54)) continue;
        px(x, y, y === top ? "#ffffff" : y === top + 1 ? "#f4fcc0" : pick(["#dcec9c", "#c8de8c", "#b0c87c"], (y - top) / 28, x, y, 1));
      }
    }
    const b = Math.round(sway * 0.7);
    cucumber(17, 54 + b, 33, 46 + b);
    cucumber(37, 56 - b, 52, 52 - b);
    carrot(45, 43 + b); carrot(19, 41 - b); carrot(33, 55);
    slice(29, 40 + b); slice(52, 42 - b); slice(39, 48 - b);
    // 押し板とねじ軸
    part(() => { rect(31, 14, 7, 22, tube(31, 37, GREEN)); }, "#123828");
    for (let y = 15 + (Math.floor(t / 4) % 3); y < 35; y += 3) { line(31, y + 1, 37, y - 1, "#1c5c34"); px(33, y - 1, "#c8f898"); }
    part(() => { rect(16, 35, 37, 3, "#e8fcd8"); rect(18, 38, 33, 1, "#a8d888"); }, "#2a6c3c");
    for (let x = 21; x < 50; x += 6) rect(x, 36, 2, 1, "#6cac6c");
    // 上ぶた
    part(() => poly([[10, 20], [58, 20], [61, 25], [61, 28], [7, 28], [7, 25]], grad(20, 28, ["#a4ec74", "#5cc458", "#38984c", "#2a7440"])), "#123828");
    rect(10, 21, 46, 1, "#d8ffb0");
    for (const x of [8, 56]) { part(() => rect(x, 26, 5, 8, tube(x, x + 4, GREEN)), "#123828"); rect(x + 1, 32, 3, 1, "#c8f898"); }
    // つまみ(回転)
    part(() => rect(29, 15, 11, 5, tube(29, 39, GREEN)), "#123828");
    part(() => { rect(20, 7, 29, 8, tube(20, 48, ["#1c5c34", "#2a8c44", "#4cbc54", "#9ce86c", "#d8ffb0"])); oval(34, 7, 14, 3, "#7cd860"); }, "#123828");
    for (let k = 0; k < 8; k++) {
      const a = spin + k * TAU / 8;
      if (Math.sin(a) > 0) { const x = 34 + Math.round(Math.cos(a) * 13); line(x, 10, x, 13, "#1c5c34"); px(x + 1, 10, "#c8f898"); }
    }
    for (let k = 0; k < 2; k++) {
      const a = spin + k * Math.PI;
      oval(34 + Math.cos(a) * 9, 7 + Math.sin(a) * 1.8, 1.5, 0.8, "#e8ffc8");
    }
    // ガラスの反射
    line(12, 30, 12, 55, W, 2); line(16, 31, 16, 38, "#f4ffff");
    line(56, 36, 56, 52, "#e8f8ff");
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return glass_pickle_press_jar_16bit;
},
function(){
const fx_constellation_link_16bit = (() => {
  // 白い星同士が金の光線で結ばれる星座　12fps・48コマ
  const N = 74;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#ffffff", TAU = Math.PI * 2;
  let cur = main;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x + 3, sy = y + 3;
    if (sx < 2 || sy < 2 || sx > N - 3 || sy > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[sy * N + sx] = rgb(v);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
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
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function sparkle(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const v = Math.abs(i) === r ? c : W; px(x + i, y, v); px(x, y + i, v); }
      if (r >= 3) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }

  const S = [[7, 10], [20, 21], [28, 35], [39, 40], [38, 56], [60, 59], [61, 36]];
  const E = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]];
  function star(x, y, r, hot) {
    part(() => {
      const R = r + 0.4;
      poly([[x, y - R - 1], [x + 1.2, y - 1.2], [x + R + 1, y], [x + 1.2, y + 1.2], [x, y + R + 1], [x - 1.2, y + 1.2], [x - R - 1, y], [x - 1.2, y - 1.2]], hot ? "#fff6b0" : "#d8e4ff");
      oval(x, y, r * 0.7, r * 0.7, W);
    }, hot ? "#b86c10" : "#2c2c74");
    rect(x - 1, y - 1, 2, 2, W);
  }
  function art(t) {
    const done = t >= 37;
    const flash = done ? [1, 2, 3, 4, 4, 3, 3, 2, 2, 1, 0][t - 37] : 0;
    for (const [a, b] of E) {
      const p = S[a], q = S[b];
      const n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]));
      for (let i = 4; i < n - 2; i += 4) px(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n, "#8c94d8");
    }
    for (let k = 0; k < E.length; k++) {
      const p = S[E[k][0]], q = S[E[k][1]];
      let f = Math.max(0, Math.min(1, (t - k * 5) / 5));
      if (f <= 0 || (t >= 46 && k < (t - 45) * 3)) continue;
      const ex = p[0] + (q[0] - p[0]) * f, ey = p[1] + (q[1] - p[1]) * f;
      part(() => line(p[0], p[1], ex, ey, "#ffc838", 2), "#8c4c14");
      line(p[0], p[1], ex, ey, flash > 2 ? W : "#ffee90");
      if (f < 1) sparkle(ex, ey, 3, "#ffc838", "#8c4c14");
    }
    for (let i = 0; i < S.length; i++) {
      const lit = i === 0 ? t >= 0 : t >= i * 5;
      const hit = t - i * 5;
      const pop = hit >= 0 && hit < 5 ? [2, 2, 1, 1, 0][hit] : 0;
      const tw = ((t + i * 7) % 16) < 4 ? 1 : 0;
      star(S[i][0], S[i][1], Math.min(4, 1.6 + (done ? flash * 0.6 : pop) + (done ? 0 : tw * 0.6)), done || (lit && t > 0));
    }
    if (flash > 2) for (const [x, y] of S) { px(x - 3, y - 3, "#ffee90"); px(x + 3, y - 3, "#ffee90"); px(x - 3, y + 3, "#ffee90"); px(x + 3, y + 3, "#ffee90"); }
    for (const [x, y, ph] of [[45, 10, 0], [55, 20, 17], [12, 45, 33], [22, 57, 9], [11, 30, 25], [33, 12, 40]]) {
      const q = (t + ph) % 48;
      sparkle(x, y, q < 12 ? [1, 1, 1, 2, 2, 2, 2, 2, 1, 1, 1, 0][q] : 0, "#a8c4ff", "#2c2c74");
      px(x, y, "#e0e8ff");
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
return fx_constellation_link_16bit;
},
function(){
const norway_hardanger_fiddle_16bit = (() => {
  // 螺鈿と竜頭が華麗な北欧の共鳴バイオリン　12fps・48コマ
  const N = 74;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#ffffff", TAU = Math.PI * 2;
  let cur = main;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x + 3, sy = y + 3;
    if (sx < 2 || sy < 2 || sx > N - 3 || sy > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[sy * N + sx] = rgb(v);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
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
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function sparkle(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const v = Math.abs(i) === r ? c : W; px(x + i, y, v); px(x, y + i, v); }
      if (r >= 3) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }

  const HONEY = ["#7a3408", "#a8540c", "#d07c14", "#eca428", "#ffc850"];
  const PEARL = ["#ffffff", "#c0f8ff", "#e8d0ff", "#ffd0e8", "#fff4b0", "#c8ffd0"];
  function art(t) {
    const body = [[29, 27], [39, 27], [46, 30], [48, 35], [45, 39], [42, 42], [43, 46], [49, 50], [50, 56], [45, 62], [38, 64], [30, 64], [23, 62], [18, 56], [19, 50], [25, 46], [26, 42], [23, 39], [20, 35], [22, 30]];
    part(() => poly(body, (x, y) => pick(HONEY, 1.02 - Math.hypot(x - 27, y - 38) / 34, x, y, 0.8)), "#3a1408");
    path(body.concat([body[0]]).map(([x, y]) => [34 + (x - 34) * 0.86, 46 + (y - 46) * 0.9]), "#4a1c0c");
    // 黒い花唐草
    arc(27, 34, 3, 3, 0.5, 5.2, K); arc(41, 34, 3, 3, -2.1, 2.6, K);
    arc(25, 56, 4, 3.5, 1.2, 6, K); arc(43, 56, 4, 3.5, -2.9, 1.9, K);
    for (const [x, y] of [[24, 33], [44, 33], [30, 37], [38, 37], [22, 53], [46, 53], [29, 59], [39, 59]]) { px(x, y, K); px(x + 1, y + 1, K); }
    // 螺鈿
    const pearls = [[27, 34], [41, 34], [25, 56], [43, 56], [34, 61], [24, 50], [44, 50], [28, 30], [40, 30]];
    pearls.forEach(([x, y], i) => {
      const c = PEARL[(Math.floor(t / 4) + i) % PEARL.length];
      px(x, y, c); px(x - 1, y, "#d8d0e0"); px(x + 1, y, "#d8d0e0"); px(x, y - 1, c); px(x, y + 1, "#d8d0e0");
    });
    for (const x of [27, 41]) { path([[x, 42], [x + (x < 34 ? 1 : -1), 45], [x, 48], [x + (x < 34 ? -1 : 1), 51]], "#2a0c04"); px(x, 41, "#2a0c04"); px(x, 52, "#2a0c04"); }
    // 指板と尾板
    part(() => poly([[31, 16], [37, 16], [38, 39], [30, 39]], "#2c1a28"));
    for (let y = 18; y < 38; y += 4) px(34, y, "#f4ecff");
    part(() => poly([[30, 52], [38, 52], [36, 62], [32, 62]], "#2c1a28"));
    px(34, 57, "#e8d0ff"); px(33, 58, "#c0f8ff"); px(35, 58, "#ffd0e8"); px(34, 59, W);
    rect(29, 49, 11, 2, "#f4dca0"); rect(29, 51, 11, 1, "#8c5c24");
    // 弦(振動)
    for (let k = 0; k < 4; k++) {
      const x = 31 + k * 2;
      const amp = Math.sin(t / 4 * TAU + k * 1.6);
      for (let y = 15; y <= 52; y++) px(x + (y > 39 && y < 49 && Math.abs(amp) > 0.7 ? Math.sign(amp) : 0), y, k % 2 ? "#fff0c0" : "#c8ccdc");
    }
    // 糸巻きと獅子の頭
    for (const [y, s] of [[13, -1], [17, -1], [13, 1], [17, 1]]) {
      part(() => { line(34 + s * 3, y, 34 + s * 8, y - 1, "#c8b08c"); oval(34 + s * 9, y - 1, 2, 1.6, "#f4e8d0"); });
    }
    part(() => poly([[31, 9], [37, 9], [37, 18], [31, 18]], tube(31, 37, HONEY)), "#3a1408");
    part(() => { oval(34, 8, 7, 6, ball(34, 8, 7.5, 6.5, ["#8c4c0c", "#c07c18", "#e8ac30", "#ffd860"])); oval(28, 9, 2.4, 2.4, "#c07c18"); oval(40, 9, 2.4, 2.4, "#c07c18"); }, "#3a1408");
    px(29, 3, "#ffd860"); px(29, 4, "#e8ac30"); px(30, 4, "#e8ac30"); px(39, 3, "#ffd860"); px(39, 4, "#e8ac30"); px(38, 4, "#e8ac30");
    oval(34, 9, 4, 3.6, "#ffd878");
    px(32, 7, K); px(32, 8, K); px(36, 7, K); px(36, 8, K);
    rect(33, 9, 3, 2, "#8c3c14"); px(34, 11, "#8c3c14"); px(32, 12, "#8c3c14"); px(33, 12, "#8c3c14"); px(35, 12, "#8c3c14"); px(36, 12, "#8c3c14");
    // 弓
    const bow = Math.round(8 * Math.sin(t / 24 * TAU));
    part(() => { line(11 + bow, 47, 55 + bow, 41, "#8c2c18", 2); line(12 + bow, 50, 54 + bow, 44, "#f8f4e0"); }, "#2a0c04");
    part(() => { rect(9 + bow, 46, 4, 5, "#2c1a28"); });
    px(10 + bow, 47, "#e8d0ff"); line(54 + bow, 41, 55 + bow, 45, "#8c2c18");
    line(14 + bow, 46, 30 + bow, 44, "#d86c3c");
    for (const [x, y, ph] of [[12, 27, 0], [56, 55, 16], [55, 20, 32]]) {
      const q = (t + ph) % 48;
      sparkle(x, y, q < 14 ? [1, 1, 2, 2, 3, 3, 3, 3, 2, 2, 1, 1, 1, 0][q] : 0, PEARL[1 + Math.floor(t / 4) % 5]);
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
return norway_hardanger_fiddle_16bit;
},
function(){
const ski_slalom_hinged_gate_16bit = (() => {
  // 倒れて弾み戻る競技用スラローム旗門　12fps・36コマ
  const N = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#ffffff", TAU = Math.PI * 2;
  let cur = main;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x + 4, sy = y + 4;
    if (sx < 2 || sy < 2 || sx > N - 3 || sy > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[sy * N + sx] = rgb(v);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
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
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function grad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 太さが変わる丸棒。進行方向に対して上側を明るくする
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.25;
        if (ex * ex + ey * ey > w * w) continue;
        if (typeof ramp === "string") px(x, y, ramp);
        else px(x, y, pick(ramp, ((-0.6 * ex - 0.8 * ey) / w + 1) / 2, x, y, 0.5));
      }
    }
  }
  function sparkle(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const v = Math.abs(i) === r ? c : W; px(x + i, y, v); px(x, y + i, v); }
      if (r >= 3) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }

  const ANG = [0, 0, 0, 0, 0.1, 0.32, 0.58, 0.8, 0.92, 0.92, 0.82, 0.55, 0.2, -0.14, -0.3, -0.28, -0.14, 0.04, 0.17, 0.2, 0.13, 0.02, -0.08, -0.12, -0.08, -0.01, 0.05, 0.07, 0.04, 0, -0.03, -0.03, -0.01, 0, 0, 0];
  const RED = ["#8c0c24", "#c81428", "#ee2c30", "#ff6c50"];
  function art(t) {
    const a = ANG[t], s = Math.sin(a), c = Math.cos(a);
    const bx = 31, by = 52;
    const at = (u, v) => [bx + u * s - v * c, by - u * c - v * s];
    part(() => { oval(34, 59, 29, 5, grad(53, 64, ["#ffffff", "#f0f6ff", "#c8d8f4", "#a4b8e4"])); oval(20, 56, 10, 4, "#ffffff"); oval(46, 57, 13, 4, "#f4f8ff"); }, "#46589c");
    line(37, 58, 58, 60, "#a4b8e4"); line(40, 62, 55, 63, "#a4b8e4"); line(9, 60, 20, 62, "#b8cdf0");
    // 雪面の影と根元の台
    oval(bx + 3, 55, 8, 2, "#a4b8e4");
    part(() => { rect(bx - 4, 52, 9, 4, tube(bx - 4, bx + 4, ["#2c2c40", "#4c5068", "#8c90ac"])); });
    // ばね関節
    for (let k = 0; k < 4; k++) {
      const p = at(k * 2.6 + 0.6, 0);
      part(() => cap(p[0] - 3 * c, p[1] - 3 * s, p[0] + 3 * c, p[1] + 3 * s, 1, 1, ["#6c7088", "#b8bcd0", "#ffffff"]), "#2c2c40");
    }
    const p0 = at(11, 0), p1 = at(45, 0);
    part(() => cap(p0[0], p0[1], p1[0], p1[1], 1.8, 1.8, RED), "#4a0818");
    const q0 = at(13, 0.8), q1 = at(43, 0.8);
    line(q0[0], q0[1], q1[0], q1[1], "#ff8c6c");
    const flap = Math.sin(t / 6 * TAU) * 0.8;
    part(() => poly([at(43, 1), at(43 + flap, 9), at(43, 15), at(30, 15), at(30 - flap, 9), at(30, 1)], (x, y) => {
      const u = (x - bx) * s - (y - by) * c, v = -(x - bx) * c - (y - by) * s;
      if (Math.sin(v * 0.6 - t / 6 * TAU) > 0.6) return "#ff5c44";
      return u > 40 ? "#ff4838" : u < 33 ? "#b80c28" : "#e82030";
    }), "#4a0818");
    const m0 = at(36.5, 4), m1 = at(36.5, 11.5);
    line(m0[0], m0[1], m1[0], m1[1], W, 2);
    const cp = at(45, 0);
    part(() => oval(cp[0], cp[1], 2.4, 2.4, ball(cp[0], cp[1], 3, 3, RED)), "#4a0818");
    px(cp[0] - 1, cp[1] - 1, W);
    // 雪しぶき
    if (t >= 6 && t < 18) {
      const k = t - 6;
      for (const [vx, vy, r] of [[-1.5, -2, 2], [-0.4, -2.6, 1.4], [1.3, -2.2, 2], [2.4, -1.4, 1.4], [-2.2, -1, 1], [3, -2.4, 1]]) {
        const x = bx + vx * k * 0.85, y = by - 1 + vy * k + 0.22 * k * k;
        if (y < 62) part(() => oval(x, y, Math.max(0.5, r - k / 8), Math.max(0.5, r - k / 8), "#ffffff"), "#6c80c4");
      }
    }
    for (const [x, y, ph] of [[52, 55, 0], [13, 56, 18]]) {
      const q = (t + ph) % 36;
      sparkle(x, y, q < 8 ? [1, 1, 2, 2, 2, 1, 1, 0][q] : 0, "#80c8ff", "#6c80c4");
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 36) + 36) % 36);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ski_slalom_hinged_gate_16bit;
},
function(){
const australian_cork_hat_16bit = (() => {
  // コルク栓がぶら下がるつば広荒野帽　12fps・36コマ
  const N = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#ffffff", TAU = Math.PI * 2;
  let cur = main;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x + 4, sy = y + 4;
    if (sx < 2 || sy < 2 || sx > N - 3 || sy > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[sy * N + sx] = rgb(v);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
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
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function grad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }

  const FELT = ["#4a2414", "#6c3818", "#8c5024", "#ac6c34", "#cc8c4c"];
  const CORK = ["#8c5c30", "#bc8850", "#e0b474", "#f8dca4"];
  function hang(x, y, len, t, ph, back) {
    const a = 0.3 * Math.sin(t / 36 * TAU * 2 + ph);
    const ex = x + Math.sin(a) * len, ey = y + Math.cos(a) * len;
    line(x, y, ex, ey, back ? "#8c7460" : "#f0e0c0");
    part(() => poly([[ex - 2, ey - 1], [ex + 2, ey - 1], [ex + 3, ey + 7], [ex - 3, ey + 7]], tube(ex - 3, ex + 3, back ? CORK.slice(0, 3) : CORK)), "#3a1c0c");
    px(ex - 1, ey + 2, "#8c5c30"); px(ex + 1, ey + 4, "#8c5c30"); px(ex, ey - 1, "#5c3018");
  }
  function art(t) {
    hang(15, 29, 13, t, 0.4, true);
    hang(53, 29, 13, t, 3.5, true);
    // つば
    part(() => oval(34, 32, 29, 10, (x, y) => {
      const d = Math.hypot((x - 34) / 29, (y - 32) / 10);
      if (d > 0.88) return y < 32 ? "#cc8c4c" : "#ac6c34";
      return pick(FELT, 0.75 - (x - 10) / 90 - (y - 32) / 40, x, y, 0.8);
    }), "#2a100c");
    arc(34, 32, 26, 8, 0.1, Math.PI - 0.1, "#d89c58");
    oval(34, 30, 19, 5, "#5c2c14");
    // クラウン
    const crown = [[17, 30], [18, 17], [22, 9], [28, 7], [34, 10], [40, 7], [46, 9], [50, 17], [51, 30], [44, 33], [34, 34], [24, 33]];
    part(() => poly(crown, ball(33, 25, 21, 23, FELT)), "#2a100c");
    path([[34, 11], [32, 15], [33, 18]], "#6c3818"); line(27, 8, 30, 10, "#e4ac68"); line(41, 8, 45, 10, "#cc8c4c");
    path([[23, 12], [20, 18], [20, 22]], "#e4ac68");
    // 帯
    part(() => poly([[17, 25], [24, 28], [34, 29], [44, 28], [51, 25], [51, 30], [44, 33], [34, 34], [24, 33], [17, 30]], grad(25, 34, ["#5c3c24", "#3c2018", "#2c1410"])), "#1c0c0c");
    for (const x of [22, 28, 34, 40, 46]) { px(x, 30 + (x > 24 && x < 44 ? 1 : 0), "#f0c860"); }
    part(() => { rect(41, 27, 5, 5, "#e8b840"); }, "#3a1c0c");
    rect(42, 28, 3, 3, "#8c5c18"); px(41, 27, "#fff0a0");
    hang(10, 36, 13, t, 0, false);
    hang(58, 36, 13, t, 3.1, false);
    hang(18, 40, 14, t, 1.1, false);
    hang(50, 40, 14, t, 4.2, false);
    hang(29, 42, 15, t, 2.2, false);
    hang(40, 42, 12, t, 5.3, false);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 36) + 36) % 36);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return australian_cork_hat_16bit;
},
function(){
const argentine_terere_guampa_16bit = (() => {
  // 角杯に氷とハーブを注ぐ冷たいテレレ　12fps・48コマ
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#ffffff", TAU = Math.PI * 2;
  let cur = main;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x + 1, sy = y + 1;
    if (sx < 2 || sy < 2 || sx > N - 3 || sy > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[sy * N + sx] = rgb(v);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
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
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function grad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 太さが変わる丸棒。進行方向に対して上側を明るくする
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.25;
        if (ex * ex + ey * ey > w * w) continue;
        if (typeof ramp === "string") px(x, y, ramp);
        else px(x, y, pick(ramp, ((-0.6 * ex - 0.8 * ey) / w + 1) / 2, x, y, 0.5));
      }
    }
  }
  function sparkle(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const v = Math.abs(i) === r ? c : W; px(x + i, y, v); px(x, y + i, v); }
      if (r >= 3) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }

  const HORN = ["#4a2010", "#7a3814", "#a85c1c", "#d0882c", "#ecb458", "#fce0a0"];
  const SILVER = ["#5c6488", "#909cbc", "#c8d4e8", "#ffffff"];
  function ice(x, y, s) {
    part(() => poly([[x - s, y - s + 2], [x, y - s - 1], [x + s, y - s + 1], [x + s - 1, y + s - 1], [x - 1, y + s], [x - s, y + s - 2]], (a, b) => (a - x + b - y < -2 ? "#f4ffff" : a - x + b - y < 3 ? "#bce8fc" : "#80bce8")), "#2c5c8c");
    line(x - s + 2, y - s + 2, x + 1, y - s + 1, W);
  }
  function art(t) {
    // 角の胴
    const horn = [[13, 27], [49, 27], [48, 37], [45, 46], [39, 54], [30, 59], [21, 62], [10, 61], [6, 57], [11, 56], [17, 52], [17, 45], [14, 36]];
    part(() => poly(horn, (x, y) => {
      const cx = y < 40 ? 31 : 31 - (y - 40) * 0.8, hw = Math.max(5, 19 - Math.max(0, y - 30) * 0.45);
      const u = (x - cx) / hw;
      const stripe = Math.sin(x * 0.55 + y * 0.12) > 0.82 ? -0.18 : 0;
      return pick(HORN, Math.max(0, Math.cos((u + 0.4) * 1.2)) * 0.94 + stripe, x, y, 0.8);
    }), "#2a0c08");
    part(() => poly([[5, 57], [10, 56], [11, 61], [7, 62], [4, 60]], grad(55, 62, ["#6c4828", "#3c2014", "#24100c"])), "#160808");
    path([[19, 33], [20, 41], [23, 47]], "#fff0c0"); px(24, 49, "#fff0c0");
    // 銀の帯
    part(() => poly([[16, 43], [31, 46], [46, 43], [45, 47], [31, 50], [17, 47]], tube(16, 46, SILVER)), "#2c3454");
    for (let x = 20; x < 44; x += 5) px(x, 47 - Math.abs(x - 31) / 6, "#5c6488");
    // 口と中身
    part(() => oval(31, 27, 19, 7, tube(12, 50, SILVER)), "#2c3454");
    oval(31, 27, 16, 5, "#1c3418");
    part(() => {
      oval(31, 26, 15, 4, "#5c8c24");
      oval(24, 25, 8, 4, "#74a82c"); oval(38, 24, 8, 4, "#649828");
    }, "#2c4c14");
    for (let k = 0; k < 40; k++) {
      const x = 18 + (k * 17) % 27, y = 22 + (k * 7) % 8;
      px(x, y, k % 3 === 0 ? "#b4dc58" : k % 3 === 1 ? "#3c6418" : "#90bc3c");
    }
    // 銀の茶こしストロー
    part(() => cap(35, 27, 53, 8, 1.6, 1.6, SILVER), "#2c3454");
    part(() => cap(53, 8, 60, 6, 1.8, 1.8, SILVER), "#2c3454");
    part(() => oval(46, 15.5, 2.4, 2.4, ball(46, 15.5, 3, 3, ["#8c5c10", "#d8a428", "#ffe880"])), "#4a2c08");
    const bob = Math.round(Math.sin(t / 24 * TAU));
    ice(21, 22 + bob, 5);
    ice(42, 24 - bob, 4);
    ice(30, 20 - bob, 5);
    arc(31, 27, 18, 6.4, 0.2, Math.PI - 0.2, "#f4f8ff");
    // 冷気
    for (let k = 0; k < 4; k++) {
      const q = (t + k * 12) % 48;
      const side = k % 2 ? 1 : -1;
      const x = 31 + side * (19 + q * 0.12) + Math.round(Math.sin(q / 6 + k) * 1.5);
      const y = 27 - q * 0.42;
      const r = q < 6 ? 1 : q < 32 ? 2.4 : 1.4;
      part(() => { oval(x, y, r, r * 0.7, "#ffffff"); oval(x + side * 2, y + 1, r * 0.6, r * 0.5, "#e4f4ff"); }, "#80a4d0");
    }
    // 氷のきらめきと水滴
    const g = t % 24;
    sparkle(t < 24 ? 19 : 31, t < 24 ? 20 : 17, g < 9 ? [1, 2, 2, 3, 3, 3, 2, 1, 0][g] : 0, "#80d8ff", "#2c5c8c");
    for (const [x, y0, ph] of [[41, 33, 0], [25, 36, 23]]) {
      const q = (t + ph) % 48, y = y0 + Math.floor(q / 6);
      px(x, y, W); px(x, y + 1, "#bce8fc"); px(x + 1, y + 1, "#80bce8"); px(x, y - 1, "#fce0a0");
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
return argentine_terere_guampa_16bit;
},
function(){
const wooden_stacking_cactus_16bit = (() => {
  // 枝を挿してバランスを競うサボテン積み木　12fps・48コマ
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#ffffff", TAU = Math.PI * 2;
  let cur = main;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x + 2, sy = y + 2;
    if (sx < 2 || sy < 2 || sx > N - 3 || sy > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[sy * N + sx] = rgb(v);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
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
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  // 太さが変わる丸棒。進行方向に対して上側を明るくする
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.25;
        if (ex * ex + ey * ey > w * w) continue;
        if (typeof ramp === "string") px(x, y, ramp);
        else px(x, y, pick(ramp, ((-0.6 * ex - 0.8 * ey) / w + 1) / 2, x, y, 0.5));
      }
    }
  }

  const POT = ["#6c3410", "#9c5418", "#c87828", "#e8a048", "#fccc80"];
  const C1 = ["#145034", "#1e7c44", "#38ac50", "#80d864"];
  const C2 = ["#0c4c54", "#107c7c", "#24b09c", "#78e4c0"];
  const C3 = ["#4c6410", "#74981c", "#a8c828", "#dcf060"];
  const C4 = ["#8c2c14", "#c44c1c", "#f07828", "#ffb050"];
  const C5 = ["#70184c", "#a82c6c", "#e04c8c", "#ff8cb8"];
  function art(t) {
    const k = Math.sin(t / 48 * TAU) * 0.13 + Math.sin(t / 16 * TAU) * 0.015;
    const sx = (y) => 34 + Math.round(k * (47 - y));
    function arm(ya, dir, len, up, ramp) {
      const x0 = sx(ya) + dir * 3, x1 = x0 + dir * len, lift = sx(ya - up) - sx(ya);
      part(() => {
        cap(x0, ya, x1, ya, 3.4, 3.4, ramp);
        cap(x1, ya, x1 + lift, ya - up, 3.4, 3.4, ramp);
      }, "#102418");
      for (let i = 2; i < up; i += 4) { px(x1 + lift * i / up - 1, ya - i, "#fff4c0"); px(x1 + lift * i / up + 2, ya - i + 2, ramp[0]); }
      px(x0 + dir * 3, ya - 1, "#fff4c0");
      part(() => rect(x0 - 1, ya - 3, 3, 7, tube(x0 - 1, x0 + 1, ["#9c5418", "#e8a048", "#fccc80"])), "#3a1c08");
    }
    // 幹
    part(() => cap(sx(48), 48, sx(14), 14, 5.6, 5, (C1)), "#102418");
    for (let y = 16; y < 46; y += 2) { px(sx(y), y, "#145034"); if (y % 6 === 0) { px(sx(y) - 3, y, "#fff4c0"); px(sx(y) + 3, y + 1, "#fff4c0"); } }
    arm(40, -1, 10, 9, C2);
    arm(35, 1, 11, 11, C4);
    arm(24, -1, 8, 10, C3);
    arm(20, 1, 7, 9, C5);
    // 頂上の花
    const tx = sx(9);
    part(() => { oval(tx - 3, 8, 2.4, 2.4, "#ff6c9c"); oval(tx + 3, 8, 2.4, 2.4, "#ff6c9c"); oval(tx, 6, 2.4, 2.4, "#ff94b8"); oval(tx, 10, 2.4, 2, "#e8447c"); }, "#5c1438");
    part(() => oval(tx, 8, 1.4, 1.4, "#ffe45c"), "#b86410");
    // 丸い木の鉢
    part(() => poly([[18, 49], [50, 49], [49, 55], [45, 61], [40, 63], [28, 63], [23, 61], [19, 55]], tube(18, 50, POT)), "#3a1c08");
    path([[20, 54], [26, 56], [34, 57], [42, 56], [48, 54]], "#8c4814");
    path([[23, 59], [30, 61], [38, 61], [45, 59]], "#8c4814");
    part(() => oval(34, 49, 17, 4, tube(17, 51, ["#c87828", "#fccc80", "#ffe4b0"])), "#3a1c08");
    oval(34, 49, 12, 2.4, "#5c2c0c");
    part(() => cap(sx(49), 49, sx(45), 45, 5.4, 5.4, C1), "#102418");
    arc(34, 49, 12, 2.8, 0.3, Math.PI - 0.3, "#fccc80");
    // 予備のパーツ
    part(() => { cap(55, 61, 62, 61, 2, 2, C3); cap(61, 61, 61, 56, 2, 2, C3); }, "#102418");
    part(() => { cap(6, 61, 12, 61, 2, 2, C5); cap(6, 61, 6, 57, 2, 2, C5); }, "#102418");
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return wooden_stacking_cactus_16bit;
},
function(){
const ceramic_sleeping_fox_bookend_16bit = (() => {
  // 丸まって眠る狐を象る白磁ブックエンド　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#ffffff", TAU = Math.PI * 2;
  let cur = main;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x, sy = y;
    if (sx < 2 || sy < 2 || sx > N - 3 || sy > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[sy * N + sx] = rgb(v);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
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
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function grad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 太さが変わる丸棒。進行方向に対して上側を明るくする
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.25;
        if (ex * ex + ey * ey > w * w) continue;
        if (typeof ramp === "string") px(x, y, ramp);
        else px(x, y, pick(ramp, ((-0.6 * ex - 0.8 * ey) / w + 1) / 2, x, y, 0.5));
      }
    }
  }
  function sparkle(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const v = Math.abs(i) === r ? c : W; px(x + i, y, v); px(x, y + i, v); }
      if (r >= 3) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }

  const GLAZE = ["#8084ac", "#a8aecc", "#ccd2e6", "#e8ecf8", "#fbfcff", "#ffffff"];
  const LIFT = [["#8084ac", "#b4bcdc"], ["#a8aecc", "#dce4fa"], ["#ccd2e6", "#f4f8ff"], ["#e8ecf8", "#ffffff"], ["#fbfcff", "#ffffff"]];
  const EDGE = "#34305c";
  function art(t) {
    // L字の台
    part(() => poly([[6, 14], [9, 9], [13, 8], [16, 11], [16, 56], [6, 56]], tube(6, 17, GLAZE)), EDGE);
    part(() => poly([[6, 53], [61, 53], [64, 56], [64, 61], [6, 61]], grad(52, 62, ["#ffffff", "#e8ecf8", "#ccd2e6", "#a8aecc"])), EDGE);
    line(7, 57, 63, 57, "#d8a838"); line(9, 15, 9, 50, W);
    // 胴
    part(() => oval(38, 39, 21, 14, ball(36, 37, 24, 18, GLAZE, 0.8)), EDGE);
    arc(44, 41, 12, 10, 3.5, 5.9, "#a8aecc");
    arc(45, 42, 10, 8, 2.7, 3.6, "#a8aecc");
    // 頭(大きな三角耳ととがった鼻先)
    part(() => poly([[16, 34], [15, 16], [27, 28]], tube(14, 28, GLAZE)), EDGE);
    part(() => poly([[28, 28], [42, 17], [39, 36]], tube(27, 42, GLAZE)), EDGE);
    poly([[18, 29], [17, 21], [23, 28]], "#f4b8c4"); poly([[32, 28], [39, 22], [37, 32]], "#f4b8c4");
    poly([[15, 16], [15, 20], [19, 20]], "#6c6c98"); poly([[42, 17], [37, 21], [41, 23]], "#6c6c98");
    part(() => {
      poly([[18, 31], [24, 27], [32, 27], [38, 32], [42, 40], [36, 41], [32, 45], [24, 49], [18, 52], [14, 52], [16, 46], [18, 40], [13, 41], [17, 36]], ball(27, 36, 14, 14, GLAZE, 0.8));
    }, EDGE);
    // 前にまわした尻尾
    part(() => {
      cap(57, 41, 48, 49, 6, 6.4, GLAZE);
      cap(48, 49, 33, 50, 6.4, 4.4, GLAZE);
      cap(33, 50, 23, 49, 4.4, 1.4, GLAZE);
    }, EDGE);
    poly([[23, 48], [29, 46], [31, 48], [29, 49], [31, 51], [29, 53], [23, 50]], "#8c9cd4");
    line(24, 48, 28, 47, "#c0ccf0");
    arc(46, 39, 11, 9, 0.7, 1.9, "#ccd2e6");
    line(34, 46, 39, 47, "#a8aecc"); line(33, 47, 38, 50, "#a8aecc");
    // 寝顔
    path([[22, 37], [24, 39], [26, 39], [27, 37]], EDGE);
    path([[31, 37], [32, 39], [34, 39], [36, 37]], EDGE);
    rect(14, 50, 3, 2, EDGE); px(14, 50, "#8084ac");
    path([[18, 49], [22, 47], [25, 45]], "#8084ac");
    rect(21, 41, 3, 2, "#f4b8c4"); rect(34, 41, 3, 2, "#f4b8c4");
    // 釉薬の光沢が斜めに流れる
    const band = t / 48 * 120 - 18;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const d = x + y * 0.7 - band;
        if (d < -4 || d > 4) continue;
        for (const [a, b] of LIFT) {
          if (cur[y * N + x] === rgb(a)) { cur[y * N + x] = rgb(Math.abs(d) < 2 ? b : a === "#fbfcff" ? "#ffffff" : b); break; }
        }
        if (d > -1 && d < 1 && cur[y * N + x] === rgb("#ffffff")) px(x, y, "#e4fbff");
      }
    }
    // 寝息
    for (let k = 0; k < 2; k++) {
      const q = (t + k * 24) % 48;
      if (q > 38) continue;
      const x = 40 + q * 0.4 + Math.sin(q / 5) * 1.5, y = 21 - q * 0.36, s = q < 12 ? 1 : 2;
      part(() => { line(x - s, y - s, x + s, y - s, "#d8e8ff"); line(x + s, y - s, x - s, y + s, "#d8e8ff"); line(x - s, y + s, x + s, y + s, "#d8e8ff"); }, "#4c58a4");
    }
    const g = t % 48;
    sparkle(52, 30, g >= 26 && g < 36 ? [1, 2, 3, 3, 3, 3, 2, 2, 1, 1][g - 26] : 0, "#a0dcff", "#34305c");
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ceramic_sleeping_fox_bookend_16bit;
},
function(){
const raw_millefiori_glass_cane_16bit = (() => {
  // 断面に花模様が詰まる硝子細工の棒　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#ffffff", TAU = Math.PI * 2;
  let cur = main;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x, sy = y;
    if (sx < 2 || sy < 2 || sx > N - 3 || sy > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[sy * N + sx] = rgb(v);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  // 太さが変わる丸棒。進行方向に対して上側を明るくする
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.25;
        if (ex * ex + ey * ey > w * w) continue;
        if (typeof ramp === "string") px(x, y, ramp);
        else px(x, y, pick(ramp, ((-0.6 * ex - 0.8 * ey) / w + 1) / 2, x, y, 0.5));
      }
    }
  }
  function sparkle(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const v = Math.abs(i) === r ? c : W; px(x + i, y, v); px(x, y + i, v); }
      if (r >= 3) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }

  const BLUE = ["#0c1c5c", "#14348c", "#1c58bc", "#3088e0", "#70c4ff", "#c8f0ff"];
  function flower(x, y, petal, core, n, a, r) {
    for (let k = 0; k < n; k++) {
      const u = a + k * TAU / n;
      oval(x + Math.cos(u) * r, y + Math.sin(u) * r, 1.05, 1.05, petal);
    }
    px(x, y, core); px(x + 1, y, core); px(x, y + 1, core); px(x + 1, y + 1, core);
  }
  function art(t) {
    const roll = Math.sin(t / 48 * TAU);
    const turn = roll * 0.55;
    const fx = 40 + Math.round(roll * 2), fy = 38;
    const ax = fx - 19, ay = fy - 17;
    // 丸棒の胴
    part(() => cap(ax, ay, fx, fy, 16, 18, BLUE.slice(0, 5)), "#08103c");
    for (let k = 0; k < 7; k++) {
      const u = k * TAU / 7 + roll * 1.4;
      const off = Math.sin(u) * 14;
      if (Math.cos(u) < 0) continue;
      const nx = 0.667 * off, ny = -0.745 * off;
      const c = off > 6 ? "#a8e4ff" : off > -4 ? "#4ca4ec" : "#10286c";
      line(ax + nx - 4, ay + ny - 3.6, fx + nx - 7, fy + ny - 6.3, c);
    }
    line(ax - 4, ay - 10, ax + 8, ay + 1, W, 2); px(ax + 11, ay + 4, W); px(ax + 12, ay + 5, W);
    // 切り口
    part(() => oval(fx, fy, 19, 19, ball(fx, fy, 22, 22, ["#14348c", "#1c58bc", "#3088e0", "#70c4ff"])), "#08103c");
    oval(fx, fy, 16, 16, "#fff4dc");
    oval(fx, fy, 14.6, 14.6, "#16206c");
    for (let k = 0; k < 8; k++) {
      const u = turn + k * TAU / 8;
      const x = fx + Math.cos(u) * 11, y = fy + Math.sin(u) * 11;
      oval(x - 0.0, y, 3, 3, k % 2 ? "#e8243c" : "#ffffff");
      if (k % 2) flower(x, y, "#ffffff", "#ffd028", 4, u, 1.6);
      else flower(x, y, "#e8243c", "#ffd028", 4, u + 0.8, 1.6);
    }
    for (let k = 0; k < 5; k++) {
      const u = -turn * 1.4 + k * TAU / 5;
      const x = fx + Math.cos(u) * 5.6, y = fy + Math.sin(u) * 5.6;
      oval(x, y, 2.6, 2.6, "#ffc818");
      px(x, y, "#c01830"); px(x - 1, y, "#fff4a0"); px(x + 1, y, "#fff4a0"); px(x, y - 1, "#fff4a0"); px(x, y + 1, "#fff4a0");
    }
    oval(fx, fy, 3, 3, "#e8243c");
    flower(fx, fy, "#ffffff", "#ffd028", 6, turn * 2, 2);
    arc(fx, fy, 17.4, 17.4, 3.4, 4.7, "#e8fcff");
    arc(fx, fy, 17.4, 17.4, 0.4, 1.3, "#70c4ff");
    line(fx - 10, fy - 8, fx - 6, fy - 11, W);
    // 輪切りの小片
    part(() => oval(12, 54, 7, 6, "#3088e0"), "#08103c");
    oval(12, 54, 5, 4.2, "#fff4dc"); oval(12, 54, 4, 3.2, "#16206c");
    flower(12, 54, "#ff5468", "#ffd028", 5, t / 48 * TAU, 2.2);
    const g = (t + 6) % 24;
    const spots = [[fx + 12, fy - 14], [fx - 14, fy + 12]];
    const sp = spots[t < 24 ? 0 : 1];
    sparkle(sp[0], sp[1], g < 10 ? [1, 2, 3, 3, 4, 3, 3, 2, 1, 0][g] : 0, "#a0e8ff", "#08103c");
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return raw_millefiori_glass_cane_16bit;
},
function(){
const vintage_mutoscope_peep_16bit = (() => {
  // ハンドルを回して覗く回転写真箱　12fps・24コマ
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#ffffff", TAU = Math.PI * 2;
  let cur = main;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x + 2, sy = y + 2;
    if (sx < 2 || sy < 2 || sx > N - 3 || sy > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[sy * N + sx] = rgb(v);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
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
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  // 太さが変わる丸棒。進行方向に対して上側を明るくする
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.25;
        if (ex * ex + ey * ey > w * w) continue;
        if (typeof ramp === "string") px(x, y, ramp);
        else px(x, y, pick(ramp, ((-0.6 * ex - 0.8 * ey) / w + 1) / 2, x, y, 0.5));
      }
    }
  }
  function sparkle(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const v = Math.abs(i) === r ? c : W; px(x + i, y, v); px(x, y + i, v); }
      if (r >= 3) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }

  const IRON = ["#5c0c1c", "#8c1424", "#bc2030", "#e43c3c", "#ff7c60"];
  const BRASS = ["#6c4008", "#a86c10", "#d89c24", "#ffcc48", "#fff0a8"];
  function art(t) {
    // 鋳鉄の脚
    part(() => {
      cap(27, 48, 14, 61, 3, 2.4, IRON); cap(33, 48, 46, 61, 3, 2.4, IRON);
      rect(27, 42, 7, 18, tube(27, 33, IRON));
    }, "#2a040c");
    for (const x of [13, 47, 30]) part(() => { oval(x, 62, 4, 2, tube(x - 4, x + 4, IRON)); }, "#2a040c");
    part(() => { oval(30, 51, 6, 2.4, ball(30, 51, 7, 3, BRASS)); }, "#3a2004");
    // 筐体
    part(() => oval(29, 27, 21, 20, ball(27, 24, 26, 25, IRON, 0.8)), "#2a040c");
    part(() => oval(29, 28, 15, 14, ball(29, 28, 18, 17, BRASS)), "#3a2004");
    oval(29, 28, 12, 11, "#2c1420");
    // めくれる絵札
    part(() => rect(20, 22, 19, 13, "#f4e4bc"), "#2c1420");
    const f = Math.floor(t / 3) % 4;
    const wy = [-4, -1, 3, -1][f];
    oval(29, 29, 2.6, 2, "#4c2c24"); oval(32, 27, 1.6, 1.6, "#4c2c24"); px(34, 27, "#c87820"); px(35, 27, "#c87820");
    path([[29, 28], [25, 28 + wy], [22, 29 + wy]], "#4c2c24", 2);
    path([[31, 28], [34, 28 + wy], [37, 30 + wy]], "#6c443c");
    line(25, 30, 23, 31, "#4c2c24"); px(32, 26, W);
    line(22, 33, 36, 33, "#c8a878");
    const flip = t % 3;
    rect(20, 22 + flip * 2, 19, 1, "#ffffff"); rect(20, 23 + flip * 2, 19, 1, "#c8a878");
    for (let k = 0; k < 3; k++) line(22 + k, 36 + k, 36 - k, 36 + k, k === flip ? "#fff4d4" : "#a88c64");
    for (let k = 0; k < 8; k++) {
      const u = k * TAU / 8 + TAU / 16;
      const x = 29 + Math.cos(u) * 18, y = 27 + Math.sin(u) * 17;
      px(x, y, "#fff0a8"); px(x + 1, y, "#d89c24"); px(x, y + 1, "#a86c10");
    }
    // 覗き窓のフード
    part(() => poly([[18, 6], [40, 6], [37, 15], [21, 15]], tube(17, 41, BRASS)), "#3a2004");
    part(() => oval(29, 6, 11, 3, "#d89c24"), "#3a2004");
    oval(29, 6, 8, 1.6, "#1c0c18");
    px(25 + Math.floor(t / 6), 6, "#80c8ff");
    // 手回しクランク
    const a = t / 24 * TAU;
    const cx = 52, cy = 29;
    part(() => oval(cx - 2, cy, 4, 6, ball(cx - 2, cy, 5, 7, BRASS)), "#3a2004");
    const hx = cx + 1 + Math.cos(a) * 7, hy = cy + Math.sin(a) * 11;
    part(() => cap(cx, cy, hx, hy, 1.8, 1.6, BRASS), "#3a2004");
    part(() => oval(cx, cy, 2, 2, "#ffcc48"), "#3a2004");
    part(() => cap(hx, hy, hx + 5, hy, 2.6, 2.6, ["#2c1008", "#5c2c10", "#8c4c1c", "#c47c3c"]), "#160804");
    px(cx - 1, cy - 1, W);
    const g = t % 24;
    sparkle(13, 15, g < 8 ? [1, 2, 3, 3, 3, 2, 1, 0][g] : 0, "#ffe66d", "#2a040c");
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 24) + 24) % 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return vintage_mutoscope_peep_16bit;
}
]);
