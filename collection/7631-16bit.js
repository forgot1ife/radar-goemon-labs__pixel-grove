window.pixelBatch("7631-16bit",[
function(){
const plinko_peg_board_16bit = (() => {
  const N = 72, OX = 1, OY = 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), cache = {};
  let cur = main;

  function rgb(h) {
    if (cache[h]) return cache[h];
    const n = parseInt(h.slice(1), 16);
    return (cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + OX, Y = y + OY;
    if (X < 2 || Y < 2 || X > N - 3 || Y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[Y * N + X] = rgb(v);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]]);
    }
    return p;
  }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp; draw(); cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return (x) => pick(ramp, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15));
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    });
  }
  function twinkle(t, at, x, y, c) {
    const d = (t - at + 48) % 48;
    if (d < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][d], c);
  }

  function art(t) {
  part(() => poly([[16, 3], [52, 3], [62, 16], [62, 64], [6, 64], [6, 16]], (x, y) => x < 10 || y < 7 ? "#e8a860" : x > 57 || y > 60 ? "#7a421c" : "#b87034"));
  part(() => poly([[18, 7], [50, 7], [58, 18], [58, 60], [10, 60], [10, 18]], (x, y) => ((x + y) % 14 < 7 ? "#1f5c6c" : "#1a5060")), "#4a2812");
  path([[13, 19], [13, 40]], "#347c8c");
  const pins = [];
  for (let r = 0; r < 5; r++) for (let i = 0; i <= r + 1; i++) pins.push([34 + (i - (r + 1) / 2) * 8, 18 + r * 7]);
  const drop = (offset, dirs) => {
    const k = (t + offset) % 48;
    const pts = [[34, 8], [34, 14]];
    let x = 34;
    for (let r = 0; r < 5; r++) { x += dirs[r] * 4; pts.push([x, 21 + r * 7]); }
    pts.push([x, 57]);
    const u = Math.min(pts.length - 1.001, k / 5.6), i = Math.floor(u), f = u - i;
    const cx = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f;
    const hop = i > 0 && i < 6 ? Math.sin(f * Math.PI) * 2.5 : 0;
    const cy = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f * f - hop;
    if (k < 46) {
      part(() => oval(cx, cy, 3.2, 3.2, ball(cx, cy, 3.2, 3.2, ["#8c1020", "#d02030", "#f84840", "#ff9078"])));
      rect(cx - 1, cy - 1, 2, 2, "#ffc0b0");
    }
  };
  for (const [x, y] of pins) {
    part(() => oval(x, y, 1, 1, "#c8d0e0"), "#0e2c38");
    px(x, y - 1, "#ffffff"); px(x - 1, y, "#ffffff");
  }
  drop(8, [-1, 1, -1, -1, 1]);
  drop(32, [1, -1, 1, 1, 1]);
  const cols = [["#d83848", "#f87078"], ["#e88018", "#ffb850"], ["#e8c020", "#fff078"], ["#38a850", "#80e088"], ["#2c70d8", "#70b4ff"], ["#8c48c0", "#c088f0"]];
  for (let i = 0; i < 6; i++) {
    const x = 10 + i * 8;
    part(() => rect(x, 53, 8, 8, (xx, y) => y < 55 ? cols[i][1] : cols[i][0]));
    rect(x + 3, 57, 2, 2, "#ffffff");
  }
  for (let x = 14; x <= 54; x += 8) {
    px(x, 10, ((t / 4 | 0) + x / 8 | 0) % 2 ? "#fff4a0" : "#c07828");
  }
  twinkle(t, 2, 14, 30, "#ffe45c");
  twinkle(t, 26, 54, 30, "#ffe45c");
}

  return function(frame = 0) {
    main.fill(0); cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return plinko_peg_board_16bit;
},
function(){
const electric_foot_spa_tub_16bit = (() => {
  const N = 75, OX = 2, OY = 4, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), cache = {};
  let cur = main;

  function rgb(h) {
    if (cache[h]) return cache[h];
    const n = parseInt(h.slice(1), 16);
    return (cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + OX, Y = y + OY;
    if (X < 2 || Y < 2 || X > N - 3 || Y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[Y * N + X] = rgb(v);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]]);
    }
    return p;
  }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp; draw(); cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return (x) => pick(ramp, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15));
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    });
  }
  function twinkle(t, at, x, y, c) {
    const d = (t - at + 48) % 48;
    if (d < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][d], c);
  }

  function art(t) {
  part(() => path(bez([54, 52], [66, 55], [62, 63]), "#8890a8", 2));
  part(() => {
    poly([[5, 33], [63, 33], [57, 56], [52, 60], [16, 60], [11, 56]], tube(5, 63, ["#7c8cb8", "#a8bcdc", "#d4e4f4", "#f4faff", "#ffffff"]));
    oval(34, 33, 29, 13, (x, y) => y < 30 ? "#ffffff" : x < 24 ? "#f4faff" : "#d4e4f4");
    oval(34, 58, 19, 5, tube(5, 63, ["#7c8cb8", "#a8bcdc", "#d4e4f4", "#f4faff"]));
  });
  path(bez([11, 49], [34, 60], [57, 49]), "#3ca8d8", 3);
  path(bez([11, 48], [34, 59], [57, 48]), "#8fe0f4");
  part(() => oval(34, 33, 24, 9, (x, y) => y < 28 ? "#2880b8" : y < 33 ? "#3ca8d8" : y < 39 ? "#62ccea" : "#8fe0f4"), "#5a74a8");
  for (const [nx, ny] of [[19, 34], [25, 31], [25, 37], [31, 34], [39, 34], [45, 31], [45, 37], [51, 34]]) {
    const dx = Math.round(wave(t, 16, ny * 0.7) * 0.7);
    oval(nx + dx, ny, 2, 1.3, "#1c60a0"); px(nx + dx - 1, ny - 1, "#b4f0ff");
  }
  for (let i = 0; i < 16; i++) {
    const k = (t + i * 7) % 16, x = 15 + (i * 17) % 39, y = 30 + (i * 5) % 10 - k * 0.25;
    if (k < 6) { px(x, y, "#ffffff"); px(x + 1, y, "#d8f8ff"); }
    else if (k < 12) { oval(x, y, 1.5, 1.5, "#ffffff"); px(x, y + 1, "#8fe0f4"); }
    else if (k < 14) { px(x - 2, y, "#ffffff"); px(x + 2, y, "#ffffff"); px(x, y - 2, "#ffffff"); }
  }
  for (let i = 0; i < 3; i++) {
    const k = (t + i * 16) % 48, x = 20 + i * 14, y = 24 - k * 0.36, r = k < 10 ? 1 : k < 36 ? 2 : 1;
    const p = [];
    for (let j = 0; j < 9; j++) p.push([x + wave(j + k / 3, 8) * 2, y - j]);
    if (k < 44) part(() => path(p, "#ffffff", r), "#98acd0");
  }
  part(() => rect(25, 48, 18, 7, (x, y) => y < 50 ? "#4a5678" : "#323a58"));
  const on = (t / 6 | 0) % 4;
  for (let i = 0; i < 3; i++) rect(28 + i * 5, 51, 2, 2, i < on ? "#5cf0ff" : "#1c4468");
  twinkle(t, 18, 9, 27, "#8fe0f4");
}

  return function(frame = 0) {
    main.fill(0); cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return electric_foot_spa_tub_16bit;
},
function(){
const carpenter_flat_pencil_16bit = (() => {
  const N = 76, OX = 7, OY = 5, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), cache = {};
  let cur = main;

  function rgb(h) {
    if (cache[h]) return cache[h];
    const n = parseInt(h.slice(1), 16);
    return (cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + OX, Y = y + OY;
    if (X < 2 || Y < 2 || X > N - 3 || Y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[Y * N + X] = rgb(v);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]]);
    }
    return p;
  }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp; draw(); cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return (x) => pick(ramp, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15));
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    });
  }
  function twinkle(t, at, x, y, c) {
    const d = (t - at + 48) % 48;
    if (d < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][d], c);
  }

  function art(t) {
  const s = wave(t, 24), dx = Math.round(s * 5);
  const u = [0.707, -0.707], v = [0.707, 0.707], T = [17 + dx, 52];
  const q = (d, w) => [T[0] + u[0] * d + v[0] * w, T[1] + u[1] * d + v[1] * w];
  part(() => {
    const p = [];
    for (let x = 6; x <= 52; x++) p.push([x, 58 + Math.round(wave(x, 23) * 1.2)]);
    path(p.filter((a) => a[0] <= 30 + dx * 3 || a[0] < 16), "#4a4458", 3);
  }, "");
  for (let x = 8; x < 30 + dx * 3; x += 5) px(x, 58 + Math.round(wave(x, 23) * 1.2), "#9a94b0");
  part(() => poly([q(15, -9), q(49, -9), q(51, -7), q(51, 7), q(49, 9), q(15, 9), q(17, 6), q(14, 3), q(17, 0), q(14, -3), q(17, -6)], (x, y) => {
    const w = (x - T[0]) * v[0] + (y - T[1]) * v[1];
    return w < -6 ? "#ff8468" : w < -3 ? "#f8503c" : w < 3 ? "#dc2c2c" : w < 5 ? "#b01c2c" : "#7c1028";
  }));
  path([q(19, -5), q(46, -5)], "#ffb0a0");
  path([q(24, 0), q(30, 0)], "#ffd45c", 2); path([q(34, 0), q(36, 0)], "#ffd45c", 2); path([q(39, 0), q(42, 0)], "#ffd45c");
  part(() => poly([q(44, -9), q(47, -9), q(47, 9), q(44, 9)], "#ffd45c"));
  part(() => poly([q(5, -5), q(15, -9), q(17, -6), q(14, -3), q(17, 0), q(14, 3), q(17, 6), q(15, 9), q(5, 5)], (x, y) => {
    const w = (x - T[0]) * v[0] + (y - T[1]) * v[1];
    return w < -3 ? "#ffe0b0" : w < 3 ? "#eeb878" : "#b87c48";
  }));
  path([q(7, -1), q(13, -3)], "#c8905c"); path([q(8, 2), q(13, 4)], "#96603c");
  part(() => poly([q(0, -3), q(6, -5), q(6, 5), q(0, 3)], (x, y) => {
    const w = (x - T[0]) * v[0] + (y - T[1]) * v[1];
    return w < -2 ? "#a8a8c4" : w < 1.5 ? "#62607a" : "#36324a";
  }));
  path([q(1, -2), q(5, -3)], "#e8e8f8");
  if (Math.abs(s) < 0.92) {
    const d = wave(t, 24, Math.PI / 2) > 0 ? -1 : 1;
    for (let i = 0; i < 3; i++) part(() => line(T[0] + d * (8 + i * 2), 44 + i * 5, T[0] + d * (13 + i), 44 + i * 5, "#ffd45c"), "#a86018");
  }
  twinkle(t, 6, 50, 9, "#ffffff");
}

  return function(frame = 0) {
    main.fill(0); cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return carpenter_flat_pencil_16bit;
},
function(){
const plant_terrarium_table_16bit = (() => {
  const N = 71, OX = 1, OY = 0, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), cache = {};
  let cur = main;

  function rgb(h) {
    if (cache[h]) return cache[h];
    const n = parseInt(h.slice(1), 16);
    return (cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + OX, Y = y + OY;
    if (X < 2 || Y < 2 || X > N - 3 || Y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[Y * N + X] = rgb(v);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]]);
    }
    return p;
  }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp; draw(); cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return (x) => pick(ramp, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15));
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    });
  }
  function twinkle(t, at, x, y, c) {
    const d = (t - at + 48) % 48;
    if (d < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][d], c);
  }

  function art(t) {
  const wood = ["#6c3818", "#96582c", "#c08044", "#e8ac68"];
  for (const x of [10, 52]) part(() => rect(x, 48, 6, 15, tube(x, x + 5, wood)));
  part(() => rect(17, 48, 4, 8, "#6c3818")); part(() => rect(47, 48, 4, 8, "#6c3818"));
  part(() => rect(7, 23, 54, 27, (x, y) => x < 10 ? "#e8ac68" : x > 57 || y > 47 ? "#6c3818" : "#a86834"));
  part(() => rect(11, 26, 46, 20, (x, y) => y < 34 ? "#24384c" : y < 40 ? "#2c4854" : "#34545c"), "#4a2410");
  rect(11, 42, 46, 4, (x, y) => (x * 7 + y * 3) % 5 ? "#5c3820" : "#8a5c34");
  for (const [x, y, rx, ry] of [[17, 42, 7, 4], [33, 43, 9, 3], [50, 41, 8, 5], [26, 43, 4, 3]]) {
    part(() => oval(x, y, rx, ry, ball(x, y, rx, ry, ["#24682c", "#3c9434", "#68bc3c", "#a8e050"])), "#143820");
    for (let i = 0; i < 6; i++) px(x - rx + 2 + (i * 5) % (rx * 2 - 2), y - 2 + i % 3, "#c8f468");
  }
  for (const [x, y, n, ph] of [[21, 41, 3, 0], [44, 41, 3, 2.2]]) {
    for (let i = 0; i < n; i++) {
      const sw = wave(t, 24, ph + i) * 1.4, a = (i - 1) * 7;
      const stem = bez([x, y], [x + a * 0.3, y - 14], [x + a + sw, y - 11 + Math.abs(a) * 0.6], 8);
      path(stem, "#54b848");
      for (let j = 2; j < 8; j += 2) {
        const p = stem[j];
        rect(p[0] - 2, p[1], 2, 1, "#88e060"); rect(p[0] + 1, p[1] - 1, 2, 1, "#88e060");
      }
    }
  }
  rect(33, 37, 2, 5, "#f0e4cc");
  part(() => poly([[29, 38], [31, 34], [34, 33], [37, 34], [39, 38]], "#e84840"));
  px(32, 35, "#ffffff"); px(36, 36, "#ffffff");
  const g = (t * 2) % 96;
  for (let y = 26; y < 46; y++) {
    const x = g - 20 + (46 - y);
    if (x >= 11 && x < 56) { px(x, y, "#b8e8ec"); px(x + 1, y, "#8cc8d4"); }
  }
  path([[13, 28], [19, 28]], "#d8f8ff"); path([[13, 29], [13, 33]], "#d8f8ff");
  part(() => poly([[11, 13], [57, 13], [64, 23], [4, 23]], (x, y) => pick(["#78b8cc", "#a0d8e4", "#c8eef4"], 1 - (x - 4) / 70 - (y - 13) / 24)));
  part(() => rect(4, 23, 61, 3, (x) => x % 13 < 2 ? "#e8fcff" : "#4c98ac"));
  for (let y = 14; y < 23; y++) {
    const x = (t * 2) % 96 - 14 + (23 - y);
    if (x > 13 - (y - 13) * 0.6 && x < 53) { px(x, y, "#ffffff"); px(x + 1, y, "#ffffff"); px(x + 4, y, "#e8fcff"); }
  }
  twinkle(t, 8, 15, 10, "#c8f8ff");
  twinkle(t, 32, 55, 17, "#c8f8ff");
}

  return function(frame = 0) {
    main.fill(0); cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return plant_terrarium_table_16bit;
},
function(){
const logic_analyzer_probes_16bit = (() => {
  const N = 72, OX = 1, OY = 3, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), cache = {};
  let cur = main;

  function rgb(h) {
    if (cache[h]) return cache[h];
    const n = parseInt(h.slice(1), 16);
    return (cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + OX, Y = y + OY;
    if (X < 2 || Y < 2 || X > N - 3 || Y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[Y * N + X] = rgb(v);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]]);
    }
    return p;
  }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp; draw(); cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return (x) => pick(ramp, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15));
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    });
  }
  function twinkle(t, at, x, y, c) {
    const d = (t - at + 48) % 48;
    if (d < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][d], c);
  }

  function art(t) {
  const cols = [["#d82838", "#ff7868"], ["#e87810", "#ffb850"], ["#e8c018", "#fff070"], ["#289c48", "#70e078"], ["#2468d8", "#68b0ff"]];
  const ends = [[9, 24], [18, 11], [34, 7], [50, 11], [59, 24]];
  for (let i = 0; i < 5; i++) {
    const s = wave(t, 48, i * 1.3) * 1.6, e = [ends[i][0] + s, ends[i][1] + wave(t, 24, i) * 0.8];
    const root = [22 + i * 6, 40];
    part(() => path(bez(root, [root[0] + (e[0] - root[0]) * 0.15, e[1] + 6], [e[0], e[1] + 7], 20), cols[i][0], 2));
    part(() => rect(e[0] - 2, e[1], 5, 8, (x) => x < e[0] ? cols[i][1] : cols[i][0]));
    part(() => {
      line(e[0], e[1] - 1, e[0], e[1] - 4, "#e8ecf4");
      line(e[0], e[1] - 4, e[0] + 2, e[1] - 3, "#e8ecf4");
    });
    rect(e[0] - 1, e[1] + 3, 3, 1, K);
  }
  part(() => poly([[13, 39], [55, 39], [60, 45], [8, 45]], (x, y) => y < 41 ? "#6c6888" : "#565270"));
  for (let i = 0; i < 5; i++) part(() => rect(20 + i * 6, 39, 5, 3, cols[i][0]));
  part(() => poly([[8, 45], [60, 45], [60, 60], [57, 63], [11, 63], [8, 60]], (x, y) => x < 11 || y < 47 ? "#4c4864" : x > 56 || y > 60 ? "#181424" : "#2c283e"));
  part(() => rect(13, 49, 30, 11, "#0c2430"), "#706c8c");
  for (let x = 14; x < 42; x++) {
    for (let ch = 0; ch < 2; ch++) {
      const hi = (x + t * (ch ? 1 : 2)) % (ch ? 16 : 12) < (ch ? 8 : 6);
      px(x, 51 + ch * 5 + (hi ? 0 : 2), ch ? "#ffe45c" : "#5cf08c");
      if ((x + t * (ch ? 1 : 2)) % (ch ? 8 : 6) === 0) rect(x, 51 + ch * 5, 1, 3, ch ? "#ffe45c" : "#5cf08c");
    }
  }
  const lit = (t % 4) < 2;
  part(() => oval(51, 52, 3, 3, lit ? "#48c8ff" : "#1c4c8c"));
  if (lit) { rect(50, 50, 2, 2, "#ffffff"); px(56, 52, "#48c8ff"); px(46, 52, "#48c8ff"); px(51, 47, "#48c8ff"); }
  for (let i = 0; i < 4; i++) rect(47 + i * 3, 58, 2, 2, (t / 3 | 0) % 4 === i ? "#68f080" : "#585470");
}

  return function(frame = 0) {
    main.fill(0); cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return logic_analyzer_probes_16bit;
},
function(){
const marangoni_soap_boat_16bit = (() => {
  const N = 71, OX = 1, OY = -3, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), cache = {};
  let cur = main;

  function rgb(h) {
    if (cache[h]) return cache[h];
    const n = parseInt(h.slice(1), 16);
    return (cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + OX, Y = y + OY;
    if (X < 2 || Y < 2 || X > N - 3 || Y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[Y * N + X] = rgb(v);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]]);
    }
    return p;
  }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp; draw(); cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return (x) => pick(ramp, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15));
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    });
  }
  function twinkle(t, at, x, y, c) {
    const d = (t - at + 48) % 48;
    if (d < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][d], c);
  }

  function art(t) {
  part(() => {
    oval(34, 42, 30, 20, ball(34, 40, 34, 26, ["#4a5890", "#7484b8", "#a8b8dc", "#d8e4f8"]));
    oval(34, 34, 30, 21, (x, y) => (x + y < 56 ? "#ffffff" : x + y > 82 ? "#b4c4e4" : "#e4ecfa"));
  });
  path(bez([9, 49], [34, 66], [59, 49]), "#3858a8");
  part(() => oval(34, 34, 26, 17, (x, y) => y < 23 ? "#2870b0" : y < 34 ? "#3890cc" : y < 44 ? "#50acde" : "#6cc4ea"), "#5870a8");
  for (let i = 0; i < 4; i++) {
    const x = [17, 38, 47, 23][i] + Math.round(wave(t, 24, i * 2) * 2), y = [30, 21, 41, 45][i];
    path([[x, y], [x + 4, y]], "#a8e4f8");
  }
  const a = t / 48 * Math.PI * 2 + 0.9;
  const pos = (g) => [34 + Math.cos(g) * 15, 34 + Math.sin(g) * 9];
  const rain = ["#ffffff", "#ffc0e0", "#ffe890", "#b8f8a0", "#90ecf8", "#a8bcff", "#dcb0ff"];
  for (let i = 30; i >= 3; i--) {
    const g = a - i * 0.085, p = pos(g), spread = 1 + i * 0.2;
    const nx = Math.cos(g), ny = Math.sin(g);
    for (let k = -1; k <= 1; k++) {
      if (i > 20 && (i + k) % 2) continue;
      const c = rain[((i >> 1) + k + 8 - (t / 4 | 0) % 7 + 7) % 7];
      rect(p[0] + nx * spread * k - 0.5, p[1] + ny * spread * k * 0.8 - 0.5, i < 23 ? 2 : 1, i < 23 ? 2 : 1, c);
    }
  }
  const c = pos(a), hx = -Math.sin(a) * 15, hy = Math.cos(a) * 9, len = Math.hypot(hx, hy);
  const f = [hx / len, hy / len], s = [-f[1], f[0]];
  const q = (d, w, z = 0) => [c[0] + f[0] * d + s[0] * w, c[1] + (f[1] * d + s[1] * w) * 0.8 - z];
  part(() => poly([q(11, 0), q(2, 7), q(-8, 6), q(-8, 2), q(-4, 0), q(-8, -2), q(-8, -6), q(2, -7)], (x, y) => (x + y < c[0] + c[1] - 3 ? "#ff6c5c" : x + y > c[0] + c[1] + 5 ? "#a81830" : "#e43038")));
  path([q(9, 0, 1), q(1, 5, 1), q(-6, 4, 1)], "#ffa090");
  path([q(9, 0, 1), q(1, -5, 1), q(-6, -4, 1)], "#ffa090");
  part(() => poly([q(6, 0, 1), q(-3, 0, 12), q(-5, 0, 1)], "#ff5450"));
  part(() => poly([q(6, 0, 1), q(-3, 0, 12), q(1, 2, 1)], "#ffa894"), "#a81830");
  twinkle(t, 10, 13, 17, "#ffffff");
  twinkle(t, 34, 55, 52, "#ffffff");
}

  return function(frame = 0) {
    main.fill(0); cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return marangoni_soap_boat_16bit;
},
function(){
const walrus_ivory_tusks_16bit = (() => {
  const N = 72, OX = 1, OY = 3, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), cache = {};
  let cur = main;

  function rgb(h) {
    if (cache[h]) return cache[h];
    const n = parseInt(h.slice(1), 16);
    return (cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + OX, Y = y + OY;
    if (X < 2 || Y < 2 || X > N - 3 || Y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[Y * N + X] = rgb(v);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]]);
    }
    return p;
  }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp; draw(); cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return (x) => pick(ramp, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15));
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    });
  }
  function twinkle(t, at, x, y, c) {
    const d = (t - at + 48) % 48;
    if (d < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][d], c);
  }

  function art(t) {
  const skin = ["#5c3430", "#84503e", "#a87054", "#c8906c", "#e0ac84"];
  part(() => oval(34, 19, 25, 17, ball(34, 19, 27, 20, skin)));
  for (const x of [20, 48]) {
    const shut = t % 48 > 40 && t % 48 < 44;
    if (shut) path([[x - 2, 11], [x + 2, 11]], K);
    else { part(() => oval(x, 11, 2, 2, "#1c0e18")); px(x - 1, 10, "#ffffff"); }
    path([[x - 3, 7], [x + 3, x < 34 ? 6 : 8]], "#5c3430");
  }
  const tusk = (a, b, c, side) => {
    const p = bez(a, b, c, 40);
    part(() => {
      p.forEach((q, i) => {
        const r = 4.6 * (1 - i / 46);
        oval(q[0], q[1], r, r, (x) => pick(["#b89868", "#dcc490", "#f4e6bc", "#fffbe8"], 0.66 - (x - q[0]) / (r * 2.2)));
      });
    });
    const g = ((t * 2 + (side > 0 ? 0 : 20)) % 48) | 0;
    if (g < 36) { const q = p[g]; rect(q[0] - 2, q[1], 2, 3, "#ffffff"); }
    path(p.slice(6, 26).map((q) => [q[0] + 2, q[1]]), "#c8ac78");
  };
  tusk([25, 30], [17, 46], [20, 63], -1);
  tusk([43, 30], [51, 46], [48, 63], 1);
  for (const x of [23, 45]) {
    part(() => oval(x, 27, 13, 10, ball(x, 27, 14, 12, ["#8a5444", "#b07860", "#cc9878", "#e4b494", "#f4ccac"])));
  }
  part(() => oval(34, 18, 7, 5, ball(34, 18, 8, 6, ["#4c2830", "#74444a", "#9c6464"])));
  oval(31, 18, 1.2, 2, K); oval(37, 18, 1.2, 2, K);
  path([[34, 22], [34, 32]], "#6c3830");
  for (const s of [-1, 1]) {
    for (let r = 0; r < 3; r++) {
      for (let i = 0; i < 5; i++) {
        const x = 34 + s * (3 + i * 4 + (r % 2) * 2), y = 23 + r * 4 + i * 0.3;
        const tw = Math.round(wave(t, 8, i * 1.7 + r + s) * (t % 24 < 14 ? 1 : 0.3));
        const len = 4 + i * 0.9 + r * 1.2;
        const end = [x + s * (i * 1.3 + 1) + tw, y + len];
        px(x, y - 1, "#6c3830");
        path(bez([x, y], [x + s * 2, y + 1], end, 8), r === 1 ? "#fff0d4" : "#f0d4a8");
        px(end[0], end[1], "#8a5c48");
      }
    }
  }
  twinkle(t, 4, 17, 52, "#fff4b0");
  twinkle(t, 28, 52, 47, "#fff4b0");
}

  return function(frame = 0) {
    main.fill(0); cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return walrus_ivory_tusks_16bit;
},
function(){
const medicine_dropper_amber_16bit = (() => {
  const N = 72, OX = 0, OY = 3, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), cache = {};
  let cur = main;

  function rgb(h) {
    if (cache[h]) return cache[h];
    const n = parseInt(h.slice(1), 16);
    return (cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + OX, Y = y + OY;
    if (X < 2 || Y < 2 || X > N - 3 || Y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[Y * N + X] = rgb(v);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]]);
    }
    return p;
  }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp; draw(); cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return (x) => pick(ramp, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15));
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    });
  }
  function twinkle(t, at, x, y, c) {
    const d = (t - at + 48) % 48;
    if (d < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][d], c);
  }

  function art(t) {
  const amber = ["#5c2408", "#8c3c0c", "#b85a10", "#dc8018", "#f8ac34"];
  part(() => {
    poly([[14, 25], [30, 25], [30, 30], [37, 36], [37, 60], [34, 63], [10, 63], [7, 60], [7, 36], [14, 30]], tube(7, 37, amber));
  });
  rect(9, 40, 27, 1, "#f8ac34");
  path([[10, 37], [10, 59]], "#ffdc80", 2);
  part(() => rect(11, 42, 22, 15, (x) => x > 28 ? "#d8d0c0" : "#fbf6e8"), "#5c2408");
  rect(14, 46, 4, 9, "#38a870"); rect(12, 49, 8, 3, "#38a870");
  for (const [y, w] of [[46, 9], [49, 7], [53, 8]]) rect(22, y, w, 1, "#8a7c90");
  part(() => rect(13, 21, 18, 5, (x, y) => y < 23 ? "#f8ac34" : "#b85a10"));
  oval(22, 21, 6, 1, "#3c1804");
  const k = t % 48, sq = k >= 8 && k < 24 ? 1 : 0;
  part(() => {
    oval(50, 9, 6 - sq, 7, ball(50, 9, 7, 8, ["#140c18", "#2c2034", "#4c3c58", "#7c6888"]));
    rect(47, 13, 7, 4, "#2c2034");
  });
  rect(46 + sq, 6, 2, 3, "#c8b8d8");
  part(() => rect(44, 17, 13, 5, (x) => x % 3 === 0 ? "#1c1028" : x < 49 ? "#645470" : "#382a44"));
  part(() => poly([[47, 23], [54, 23], [54, 36], [51, 42], [50, 42], [47, 36]], "#d0ecf8"), "#48688c");
  rect(48, 28 + (sq ? 3 : 0), 5, 8 - (sq ? 3 : 0), "#88d8f0");
  poly([[48, 36], [53, 36], [51, 40], [50, 40]], "#88d8f0");
  for (let y = 25; y <= 35; y += 2) rect(y % 4 === 1 ? 51 : 52, y, y % 4 === 1 ? 3 : 2, 1, "#2c4868");
  path([[48, 24], [48, 34]], "#ffffff");
  let dy = 0, r = 0;
  if (k >= 8 && k < 26) { r = 1 + (k - 8) / 9; dy = 43 + r; }
  else if (k >= 26 && k < 34) { r = 2.6; dy = 46 + (k - 26) * (k - 26) * 0.22; }
  else if (k < 8) { r = 0.6; dy = 43; }
  if (r) {
    part(() => {
      oval(50.5, dy, r, r, "#8ce4fc");
      if (r > 1.4) poly([[50.5, dy - r - 2], [50.5 - r + 0.5, dy - 0.5], [50.5 + r - 0.5, dy - 0.5]], "#8ce4fc");
    }, "#285c88");
    px(50, dy - 1, "#ffffff");
  }
  part(() => {
    poly([[41, 56], [62, 56], [58, 62], [45, 62]], tube(41, 62, ["#7880a8", "#a8b4d4", "#e0e8f8"]));
    oval(51.5, 56, 10.5, 2, "#e8f0fc");
  });
  oval(51.5, 56, 7, 1, "#8ce4fc");
  if (k >= 34 && k < 44) {
    const d = k - 34;
    for (const s of [-1, 1]) {
      const x = 50.5 + s * (2 + d), y = 54 - Math.sin(d / 9 * Math.PI) * 6;
      part(() => rect(x, y, 2, 2, "#8ce4fc"), "#285c88");
    }
    path([[50 - d * 0.6, 56], [52 + d * 0.6, 56]], "#ffffff");
  }
  twinkle(t, 2, 34, 29, "#ffe45c");
}

  return function(frame = 0) {
    main.fill(0); cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return medicine_dropper_amber_16bit;
},
function(){
const tram_ticket_punch_box_16bit = (() => {
  const N = 72, OX = 1, OY = 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), cache = {};
  let cur = main;

  function rgb(h) {
    if (cache[h]) return cache[h];
    const n = parseInt(h.slice(1), 16);
    return (cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + OX, Y = y + OY;
    if (X < 2 || Y < 2 || X > N - 3 || Y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[Y * N + X] = rgb(v);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]]);
    }
    return p;
  }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp; draw(); cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return (x) => pick(ramp, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15));
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    });
  }
  function twinkle(t, at, x, y, c) {
    const d = (t - at + 48) % 48;
    if (d < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][d], c);
  }

  function art(t) {
  const k = t % 48;
  const push = k < 16 ? 0 : k < 22 ? (k - 16) : k < 30 ? 6 : k < 36 ? 6 - (k - 30) : 0;
  const punched = k >= 24;
  part(() => rect(31, 42, 7, 19, tube(31, 37, ["#140c18", "#2c2438", "#4c4460", "#8880a0"])));
  part(() => { poly([[26, 59], [43, 59], [47, 64], [22, 64]], (x, y) => y < 61 ? "#645c78" : "#342c44"); });
  part(() => rect(29, 41, 11, 4, "#4c4460"));
  part(() => {
    poly([[17, 6], [21, 3], [47, 3], [51, 6], [53, 12], [53, 38], [49, 42], [19, 42], [15, 38], [15, 12]], (x, y) => x < 19 ? "#fff080" : x > 48 || y > 38 ? "#c87c08" : y < 8 ? "#ffe858" : "#fcc818");
  });
  path([[18, 13], [50, 13]], "#c87c08"); path([[18, 14], [50, 14]], "#fff4a0");
  part(() => rect(27, 6, 15, 5, "#f8f4e8"));
  poly([[31, 7], [38, 7], [34.5, 10]], "#d83838");
  part(() => rect(21, 17, 27, 9, (x, y) => y < 19 ? "#4c4460" : "#1c1428"));
  const glow = k >= 22 && k < 32;
  rect(25, 20, 19, 3, glow ? "#c8ffb0" : (t / 6 | 0) % 2 ? "#50e868" : "#2cb44c");
  const ty = 22 - push;
  part(() => rect(28, ty, 13, 21, (x, y) => x > 38 ? "#ccd0e0" : "#fbfcff"), "#54486c");
  rect(30, ty + 4, 9, 2, "#e04848"); rect(30, ty + 8, 7, 1, "#8c88a8"); rect(30, ty + 11, 9, 1, "#8c88a8");
  for (let x = 30; x < 40; x += 2) rect(x, ty + 14, 1, 4, "#383048");
  if (punched) oval(35, ty + 19, 1.5, 1.5, "#54486c");
  part(() => rect(21, 17, 27, 5, (x, y) => y < 19 ? "#645c78" : "#2c2438"));
  rect(25, 20, 19, 1, glow ? "#c8ffb0" : "#50e868");
  for (const x of [19, 49]) { rect(x, 35, 2, 2, "#8a5408"); px(x, 35, "#fff4a0"); }
  part(() => oval(20, 29, 2, 2, glow ? "#80ff70" : "#e04040"));
  if (k >= 22 && k < 30) {
    const r = k - 22;
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 0], [1, 0]]) {
      part(() => line(34 + sx * (16 + r * 0.6), 24 + sy * (6 + r), 34 + sx * (19 + r), 24 + sy * (8 + r * 1.4), "#ffffff"), "#c87c08");
    }
  }
  twinkle(t, 2, 48, 8, "#ffffff");
}

  return function(frame = 0) {
    main.fill(0); cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tram_ticket_punch_box_16bit;
},
function(){
const waterfall_plunge_ledge_16bit = (() => {
  const N = 74, OX = 2, OY = 3, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), cache = {};
  let cur = main;

  function rgb(h) {
    if (cache[h]) return cache[h];
    const n = parseInt(h.slice(1), 16);
    return (cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + OX, Y = y + OY;
    if (X < 2 || Y < 2 || X > N - 3 || Y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[Y * N + X] = rgb(v);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]]);
    }
    return p;
  }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp; draw(); cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return (x) => pick(ramp, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15));
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    });
  }
  function twinkle(t, at, x, y, c) {
    const d = (t - at + 48) % 48;
    if (d < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][d], c);
  }

  function art(t) {
  const rock = ["#1c2030", "#2c3244", "#444c5c", "#646c74"];
  const stone = (x, y) => {
    const h = ((x / 7 | 0) * 13 + ((y + (x / 7 | 0) * 3) / 6 | 0) * 7) % 3;
    return rock[Math.max(0, Math.min(3, h + (x < 14 ? 1 : 0) - (x > 54 ? 1 : 0)))];
  };
  part(() => poly([[4, 58], [4, 18], [9, 9], [18, 5], [28, 8], [40, 4], [52, 7], [60, 13], [64, 22], [64, 58]], stone));
  part(() => poly([[12, 52], [13, 30], [19, 21], [32, 18], [48, 21], [56, 30], [57, 52]], (x, y) => y < 28 ? "#1c2438" : y < 34 ? "#283450" : "#384868"), "#0c0e1c");
  part(() => rect(8, 41, 53, 6, (x, y) => y < 43 ? (x % 9 < 1 ? "#8c8070" : "#d8c8a0") : (x % 9 < 1 ? "#4c4038" : "#8c7860")));
  path([[14, 37], [14, 41]], "#8c7860", 2); path([[53, 37], [53, 41]], "#8c7860", 2);
  path([[15, 36], [23, 38]], "#b89868"); path([[45, 38], [53, 36]], "#b89868");
  oval(45, 33, 3, 3, "#c87828"); rect(44, 32, 2, 2, "#ffe878"); px(45, 36, "#8c7860"); rect(45, 37, 1, 4, "#8c7860");
  for (let x = 19; x <= 49; x++) {
    const col = (x * 7) % 11, side = x < 23 || x > 45;
    for (let y = 10; y < 55; y++) {
      const f = (y - t * 2 + col * 5 + 480) % 16;
      const see = y > 33 && y < 48 && x > 22 && x < 46;
      if (see && (col % 3 !== 0 || (y < 39 && f > 9))) continue;
      if (side && f > 11 && y > 20) continue;
      px(x, y, f < 3 ? "#ffffff" : f < 7 ? "#d8f4ff" : f < 12 ? "#94d4f4" : "#5ca8e0");
    }
  }
  path([[18, 12], [18, 50]], "#2c5c94"); path([[50, 12], [50, 50]], "#2c5c94");
  part(() => poly([[17, 12], [20, 7], [34, 9], [48, 7], [51, 12]], "#d8f4ff"), "#2c5c94");
  for (let x = 20; x < 49; x += 4) px(x + (t / 3 | 0) % 4, 10, "#ffffff");
  for (const [x, y, r] of [[9, 12, 6], [16, 7, 5], [55, 10, 7], [61, 20, 4], [44, 6, 4], [7, 26, 4], [60, 39, 4]]) {
    part(() => oval(x, y, r, r * 0.55, ball(x, y, r, r * 0.6, ["#1c5430", "#347c34", "#5ca83c", "#98d048"])), "#10301c");
  }
  for (const [x, y, n] of [[10, 15, 9], [58, 14, 12], [6, 28, 7]]) {
    for (let i = 0; i < n; i++) px(x + Math.round(wave(t, 24, i * 0.5 + x) * i / n), y + i, i % 3 ? "#347c34" : "#98d048");
  }
  part(() => oval(34, 57, 29, 6, (x, y) => y < 56 ? "#3c80bc" : y < 60 ? "#2c64a0" : "#204c80"));
  for (let i = 0; i < 3; i++) {
    const k = (t + i * 8) % 24;
    path([[13 - k * 0.2 + i * 2, 58 + i], [17 - k * 0.2 + i * 2, 58 + i]], "#94d4f4");
    path([[50 + k * 0.2 - i * 2, 58 + i], [54 + k * 0.2 - i * 2, 58 + i]], "#94d4f4");
  }
  part(() => {
    for (let i = 0; i < 9; i++) {
      const r = 2.6 + wave(t, 12, i * 2.1) * 1.2;
      oval(19 + i * 3.8, 54 + (i % 2), r, r, "#ffffff");
    }
  }, "#5ca8e0");
  for (let i = 0; i < 10; i++) {
    const k = (t + i * 5) % 12;
    px(20 + i * 3 + (i % 2 ? k / 3 : -k / 3), 52 - Math.sin(k / 11 * Math.PI) * 5, "#ffffff");
  }
  for (const [x, y] of [[9, 56], [59, 55]]) {
    part(() => oval(x, y, 5, 4, ball(x, y, 5, 4, rock.concat("#8c949c"))));
    oval(x - 1, y - 3, 3, 1, "#5ca83c");
  }
}

  return function(frame = 0) {
    main.fill(0); cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return waterfall_plunge_ledge_16bit;
}
]);
