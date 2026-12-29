window.pixelBatch("7611-16bit",[
function(){
const swiss_granary_stilt_barn_16bit = (() => {
  // ネズミ返し付きの穀物倉　12fps・48コマ
  const N = 76;
  const O = 4;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (!v || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, g = edge ? 1 : 0;
    for (let y = by0 - g; y <= by1 + g; y++) {
      for (let x = bx0 - g; x <= bx1 + g; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (g && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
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
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  function htube(y0, y1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.2)), x, y, d);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const WOOD = ["#2a120c", "#46200f", "#683216", "#8c4a1e", "#b06a2a", "#d49444"];
  const STONE = ["#4a4a62", "#6c6c84", "#9494a8", "#bcbccb", "#e2e2ea"];
  const art = (t) => {
    part(() => oval(34, 61, 28, 2, (x, y) => ((x + y * 3) % 5 < 2) ? "#3d8f48" : "#2a6a3c"), "#14382a");
    for (const x of [24, 44]) {
      part(() => rect(x - 2, 47, 5, 11, "#46200f"));
      part(() => oval(x, 47, 4, 2, "#6c6c84"));
    }
    for (const x of [13, 55]) {
      part(() => rect(x - 3, 50, 7, 11, tube(x - 4, x + 5, WOOD)));
      part(() => oval(x, 48, 8, 3, ball(x, 47, 9, 5, STONE)));
      line(x - 5, 46, x + 1, 46, "#e2e2ea");
    }
    part(() => rect(12, 22, 45, 23, "#46200f"));
    for (let y = 22; y < 45; y += 5) {
      part(() => rect(12, y, 45, 4, htube(y - 1, y + 5, WOOD)), "#2a120c");
      line(18 + (y % 7) * 3, y + 2, 23 + (y % 7) * 3, y + 2, "#46200f");
      for (const x of [11, 57]) {
        part(() => oval(x, y + 1.5, 2.4, 2, "#d49444"));
        px(x, y + 2, "#683216");
      }
    }
    part(() => rect(27, 27, 14, 18, "#8c4a1e"), "#2a120c");
    for (const x of [30, 34, 37]) line(x, 28, x, 43, "#46200f");
    for (const y of [30, 40]) { line(28, y, 39, y, "#2c2a44"); px(29, y, "#bcbccb"); }
    part(() => rect(37, 34, 2, 3, "#ffd24a"), "#2a120c");
    for (const x of [17, 46]) {
      part(() => rect(x, 30, 5, 5, "#140b14"), "#d49444");
      line(x + 2, 30, x + 2, 34, "#683216");
    }
    part(() => rect(10, 44, 49, 3, htube(43, 48, WOOD)));
    part(() => poly([[34, 5], [65, 25], [3, 25]], (x, y) => {
      const r = Math.floor(y / 4), e = (x + (r & 1) * 3) % 6;
      if (y % 4 === 3 || e === 0) return "#4a1c18";
      return x < 34 ? (y % 4 === 0 ? "#d0663c" : "#a8442a") : (y % 4 === 0 ? "#a8442a" : "#823020");
    }));
    part(() => { line(34, 5, 4, 24, "#683216", 2); line(34, 5, 63, 24, "#683216", 2); });
    line(33, 5, 8, 21, "#d49444");
    part(() => poly([[34, 12], [46, 22], [22, 22]], "#8c4a1e"), "#2a120c");
    part(() => oval(34, 18, 3, 3, "#140b14"), "#d49444");
    for (const [x, y] of [[18, 14], [50, 14]]) part(() => oval(x, y, 4, 2, ball(x, y - 1, 5, 4, STONE)));
    for (const [x, k] of [[8, 0], [60, 2.4]]) {
      const sw = Math.round(wave(t, 24, k) * 2);
      line(x, 25, x + sw, 34, "#d49444");
      part(() => poly([[x - 3 + sw, 34], [x + 4 + sw, 34], [x + 2 + sw, 39], [x - 1 + sw, 39]], "#d0602c"));
      rect(x - 3 + sw, 34, 7, 1, "#f49050");
      part(() => { oval(x - 2 + sw, 32, 2, 1, "#3d8f48"); oval(x + 2 + sw, 31, 2, 1, "#6cba48"); }, "#14382a");
      for (const [dx, dy, c] of [[-2, 30, "#ff5a78"], [2, 29, "#ffe466"], [0, 33, "#ff5a78"]]) {
        part(() => oval(x + dx + sw, dy, 1, 1, c));
      }
    }
    const q = (t % 48) / 48;
    px(20 + q * 30, 53 + wave(t, 12) * 2, "#fffefd"); px(21 + q * 30, 52 + wave(t, 12) * 2, "#ffe466");
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return swiss_granary_stilt_barn_16bit;
},
function(){
const nautilus_shell_buckler_16bit = (() => {
  // オウムガイの丸盾　12fps・48コマ
  const N = 68;
  const O = 0;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (!v || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, g = edge ? 1 : 0;
    for (let y = by0 - g; y <= by1 + g; y++) {
      for (let x = bx0 - g; x <= bx1 + g; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (g && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }

  const BRASS = ["#5c3208", "#94600c", "#c89018", "#f0c434", "#ffea80", "#fffbd0"];
  const IVORY = ["#8a6a5c", "#b89c84", "#dcc8a8", "#f4e6c8", "#fff8e6"];
  const BROWN = ["#4a1a14", "#70281a", "#9a4222", "#c2642e", "#e08c48"];
  const PEARL = ["#ffc8e8", "#d8c8ff", "#b8f0ff", "#d0ffe0", "#fffefd"];
  const art = (t) => {
    part(() => oval(34, 34, 29, 29, ball(34, 34, 31, 31, BRASS)));
    part(() => oval(34, 34, 24, 24, "#5c3208"), "#3a1c04");
    const sx = 38, sy = 37, b = 0.155;
    const head = t / 48 * 4.2 - 0.4;
    part(() => oval(34, 34, 23, 23, (x, y) => {
      const dx = x - sx, dy = y - sy, r = Math.hypot(dx, dy) + 0.01;
      const a = (Math.atan2(dy, dx) + Math.PI * 2) / (Math.PI * 2);
      const w = Math.log(r) / b / (Math.PI * 2) - a + 2;
      const n = Math.floor(w), f = w - n, along = n + a;
      const lit = 0.6 - (x - 34) * 0.014 - (y - 34) * 0.018 + Math.sin(f * Math.PI) * 0.28 - 0.2;
      if (r < 3) return "#70281a";
      if (f < 0.11) return "#4a1a14";
      const d = along - head;
      if (d > -0.34 && d < 0 && f > 0.3 && f < 0.92) return pick(PEARL, ((f * 3 + a * 2) % 1), x, y, 1);
      if (d > -0.5 && d < 0.14 && f > 0.5 && f < 0.75) return "#fffefd";
      const st = (along * 9 + f * 2.2 + Math.sin(f * 7) * 0.35) % 1;
      const stripe = st < 0.42 && f > 0.34 + Math.sin(along * 23) * 0.08;
      return pick(stripe ? BROWN : IVORY, lit, x, y, 0.6);
    }), "#3a1c04");
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4 + 0.39;
      const x = 34 + Math.cos(a) * 26.5, y = 34 + Math.sin(a) * 26.5;
      part(() => oval(x, y, 1.5, 1.5, ball(x, y, 2, 2, BRASS, 0)), "#5c3208");
      px(x - 1, y - 1, W);
    }
    arc(34, 34, 28, 28, 3.4, 4.5, "#fffbd0");
    const g = t / 48 * Math.PI * 2;
    spark(34 + Math.cos(g - 2.2) * 26, 34 + Math.sin(g - 2.2) * 26, (t % 16) < 8 ? 2 : 3, W, "#94600c");
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return nautilus_shell_buckler_16bit;
},
function(){
const blue_quandong_fruit_16bit = (() => {
  // 瑠璃色のクァンドンの実　12fps・48コマ
  const N = 74;
  const O = 3;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (!v || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, g = edge ? 1 : 0;
    for (let y = by0 - g; y <= by1 + g; y++) {
      for (let x = bx0 - g; x <= bx1 + g; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (g && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }

  const LEAF = ["#0a2c24", "#10462e", "#1a6434", "#2c8a3c", "#56b048"];
  const BLUE = ["#101860", "#182c98", "#2048c8", "#3070ee", "#58a4ff", "#b8e8ff"];
  function leaf(bx, by, ex, ey, wid) {
    const dx = ex - bx, dy = ey - by, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
    const q = (s, n) => [bx + ux * s * L - uy * n, by + uy * s * L + ux * n];
    part(() => poly([q(0, 0), q(0.2, -wid * 0.7), q(0.45, -wid), q(0.75, -wid * 0.6), q(1, 0), q(0.75, wid * 0.6), q(0.45, wid), q(0.2, wid * 0.7)], (x, y) => {
      const n = -(x - bx) * uy + (y - by) * ux, s = ((x - bx) * ux + (y - by) * uy) / L;
      return pick(LEAF, (n * ux < 0 ? 0.66 : 0.28) + (s - 0.5) * 0.25, x, y, 0.7);
    }), "#06181a");
    const m = q(0.5, 1), e = q(0.86, 0);
    path([q(0, 0), m, e], "#8cd45c");
    for (const s of [0.3, 0.5, 0.68]) {
      const a = q(s, 0.5), c = q(s + 0.12, -wid * 0.6), d = q(s + 0.12, wid * 0.7);
      line(a[0], a[1], c[0], c[1], "#56b048"); line(a[0], a[1], d[0], d[1], "#2c8a3c");
    }
  }
  const art = (t) => {
    const s = wave(t, 48), s2 = wave(t, 48, -1.1);
    leaf(20, 14, 5 + s2, 36, 6);
    leaf(33, 16, 26 + s2 * 2, 44, 6);
    leaf(46, 16, 63 + s, 33, 6);
    leaf(30, 14, 42 + s2, 3, 5);
    part(() => { path([[4, 8], [14, 11], [26, 15], [40, 16], [52, 13], [62, 8]], "#7a4a24", 3); });
    path([[5, 8], [14, 11], [26, 15], [40, 16], [52, 13]], "#b07c40");
    leaf(14, 11, 24, 3, 3.5);
    leaf(52, 13, 62, 20 + s, 4);
    const fruit = [[19, 40, 9, 0, 17], [46, 37, 9, 2.1, 45], [34, 49, 10, 4.2, 33]];
    fruit.forEach(([fx, fy, r, k, top], i) => {
      const sw = wave(t, 24, k) * 2.2;
      const x = Math.round(fx + sw), y = fy;
      part(() => path([[top, 15], [(top + x) / 2 - 1, 24], [x, y - r + 1]], "#8cae3c", 2), "#1a3410");
      part(() => oval(x, y, r, r, ball(x, y, r + 1, r + 1, BLUE)), "#0a0c34");
      const h = Math.round(wave(t, 24, k + 1.2) * 1.5);
      oval(x - 4 + h, y - 4, 2, 1.5, "#b8e8ff");
      rect(x - 4 + h, y - 5, 2, 2, W);
      px(x - 5 + h, y - 1, "#b8e8ff");
      arc(x, y, r - 2, r - 2, 0.35, 1.5, "#58a4ff");
      part(() => { rect(x - 2, y - r - 1, 5, 2, "#6a9a34"); px(x - 3, y - r, "#6a9a34"); px(x + 3, y - r, "#6a9a34"); }, "#1a3410");
      const g = (t + i * 16) % 48;
      if (g < 8) spark(x - 3, y - 4, g < 4 ? g : 7 - g, W, "#2048c8");
    });
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return blue_quandong_fruit_16bit;
},
function(){
const luthier_peg_shaver_16bit = (() => {
  // 糸巻き用のペグ削り　12fps・48コマ
  const N = 68;
  const O = 0;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (!v || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, g = edge ? 1 : 0;
    for (let y = by0 - g; y <= by1 + g; y++) {
      for (let x = bx0 - g; x <= bx1 + g; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (g && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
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
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3;
        if (ex * ex + ey * ey > w * w) continue;
        if (typeof ramp === "string") px(x, y, ramp);
        else px(x, y, pick(ramp, 0.5 - (0.55 * ex + 0.75 * ey) / w * 0.55, x, y, 0.4));
      }
    }
  }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }

  const BRASS = ["#5c3208", "#94600c", "#c89018", "#f0c434", "#ffea80", "#fffbd0"];
  const EBONY = ["#120a12", "#22141c", "#3a2428", "#584038", "#80604c"];
  const STEEL = ["#4a4a68", "#767a9c", "#a9b0cc", "#d4daf0", "#fffefd"];
  const WOOD = ["#7a3c14", "#b4702c", "#e0a852", "#f8d488", "#fff0c0"];
  function screw(x, y, a) {
    part(() => oval(x, y, 2, 2, ball(x, y, 3, 3, STEEL, 0)));
    line(x - Math.cos(a), y - Math.sin(a), x + Math.cos(a), y + Math.sin(a), "#2c2a44");
  }
  const art = (t) => {
    part(() => poly([[8, 29], [19, 19], [61, 19], [50, 29]], (x, y) => pick(BRASS, 0.55 + (50 - x) * 0.006 + ((x + y) % 11 < 2 ? 0.2 : 0), x, y, 0.8)));
    part(() => poly([[50, 29], [61, 19], [61, 41], [50, 52]], (x, y) => ((x + y * 2) % 9 < 2) ? "#3a2428" : "#22141c"));
    part(() => rect(8, 29, 43, 24, (x, y) => {
      const g = Math.sin(x * 0.45 + Math.sin(y * 0.3) * 2.2);
      return pick(EBONY, 0.42 + g * 0.22 - (x - 8) * 0.004, x, y, 0.7);
    }));
    line(9, 30, 49, 30, "#80604c");
    for (const x of [8, 45]) part(() => rect(x, 29, 6, 24, tube(x - 2, x + 8, BRASS)));
    for (const x of [11, 48]) { screw(x, 33, 0.8); screw(x, 48, -0.5); }
    part(() => oval(29, 41, 11, 10, ball(29, 41, 13, 12, BRASS)));
    part(() => oval(29, 41, 8, 7, "#2a1408"), "#5c3208");
    oval(30, 41, 6, 5, "#48240c"); oval(31, 42, 4, 3, "#1c0a06"); oval(32, 42, 2, 1.5, "#050203");
    arc(29, 41, 8, 7, 0.1, 1.9, "#f0c434");
    arc(29, 41, 10, 9, 3.4, 4.5, "#fffbd0");
    part(() => poly([[18, 26], [42, 20], [46, 24], [22, 30]], (x, y) => pick(STEEL, 0.72 - (y - 20) * 0.05 + ((x - t) % 24 === 0 ? 0.4 : 0), x, y, 0.3)));
    line(22, 29, 45, 23, W);
    screw(27, 25, 0.6); screw(38, 22, 2.1);
    part(() => cap(15, 58, 45, 58, 2, 3.5, EBONY), "#050203");
    line(18, 57, 40, 56, "#80604c");
    part(() => rect(44, 54, 3, 9, tube(43, 48, BRASS)));
    part(() => oval(53, 58, 6, 5, ball(53, 58, 7, 6, EBONY)), "#050203");
    px(50, 56, "#d4b49c"); px(51, 55, "#d4b49c");
    part(() => oval(12, 58, 3, 2, WOOD[2]));
    part(() => { arc(61, 52, 3, 3, 0, 5, WOOD[3]); }, WOOD[0]);
    const q = t / 48;
    const cx = 24 - q * 10 + Math.sin(q * 9) * 3, cy = 22 - q * 12;
    const spin = q * 8;
    if (t < 44) {
      part(() => {
        for (let i = 0; i <= 28; i++) {
          const a = spin + i * 0.33, r = 7 - i * 0.19;
          oval(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.75, 1.3, 1.3, i < 8 ? WOOD[2] : i < 20 ? WOOD[3] : WOOD[4]);
        }
      }, WOOD[0]);
    } else spark(13, 11, 47 - t, "#fff0c0", "#7a3c14");
    const g = (t + 20) % 48;
    if (g < 8) spark(55, 20, g < 4 ? g : 7 - g);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return luthier_peg_shaver_16bit;
},
function(){
const public_shoe_shine_stand_16bit = (() => {
  // 駅前の靴磨き台　12fps・48コマ
  const N = 72;
  const O = 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (!v || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, g = edge ? 1 : 0;
    for (let y = by0 - g; y <= by1 + g; y++) {
      for (let x = bx0 - g; x <= bx1 + g; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (g && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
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
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  function htube(y0, y1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.2)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }

  const WOOD = ["#3a1610", "#602414", "#8c3a1a", "#b45a22", "#da8434", "#f6b462"];
  const BRASS = ["#5c3208", "#94600c", "#c89018", "#f0c434", "#ffea80", "#fffbd0"];
  const RED = ["#5a0c20", "#8c1830", "#bc2c3c", "#e04c50"];
  const art = (t) => {
    for (const x of [13, 39]) part(() => rect(x, 6, 4, 34, tube(x - 1, x + 5, WOOD)));
    part(() => rect(17, 9, 22, 18, vgrad(9, 27, ["#da8434", "#b45a22", "#8c3a1a"])));
    part(() => { oval(28, 10, 13, 4, "#b45a22"); }, K);
    arc(28, 10, 12, 3, 3.4, 5.9, "#f6b462");
    part(() => rect(20, 13, 16, 12, ball(28, 18, 11, 9, RED)), "#3a1610");
    for (const [x, y] of [[24, 16], [32, 16], [28, 19], [24, 22], [32, 22]]) { px(x, y, "#ffd24a"); px(x, y + 1, "#5a0c20"); }
    for (const x of [15, 41]) part(() => oval(x, 6, 2, 2, ball(x, 6, 3, 3, BRASS, 0)));
    part(() => rect(12, 33, 32, 6, htube(31, 40, RED)));
    line(14, 34, 40, 34, "#ff8a80");
    for (const x of [8, 42]) {
      part(() => rect(x + 1, 29, 3, 11, "#8c3a1a"));
      part(() => rect(x - 1, 25, 8, 4, htube(24, 30, WOOD)));
    }
    part(() => rect(9, 39, 38, 4, htube(38, 44, WOOD)));
    part(() => rect(11, 43, 34, 13, tube(8, 50, WOOD)));
    part(() => rect(16, 46, 24, 7, vgrad(46, 53, ["#b45a22", "#8c3a1a"])), "#3a1610");
    part(() => rect(26, 49, 5, 2, "#f0c434"), "#3a1610");
    for (const x of [11, 42]) part(() => rect(x, 56, 4, 5, "#602414"));
    part(() => rect(36, 52, 29, 9, vgrad(52, 61, ["#da8434", "#b45a22", "#8c3a1a", "#602414"])));
    line(37, 53, 63, 53, "#f6b462"); line(37, 57, 63, 57, "#3a1610");
    for (const [x, ph] of [[37, 0], [52, 12]]) {
      part(() => rect(x + 4, 43, 3, 8, tube(x + 3, x + 8, BRASS)), "#4a2604");
      part(() => { oval(x + 5, 51, 5, 1.5, BRASS[2]); }, "#4a2604");
      const sh = ((t + ph) % 24) * 1.4 - 8;
      part(() => poly([[x, 35], [x + 2, 35], [x + 3, 40], [x + 8, 39], [x + 11, 36], [x + 13, 37], [x + 11, 42], [x + 7, 44], [x, 44]], (i, j) => {
        const d = i - x + (j - 40) * 0.8 - sh;
        if (d > 0 && d < 2.5) return "#fffbd0";
        return j < 40 ? "#ffea80" : j < 42 ? "#f0c434" : "#c89018";
      }), "#4a2604");
      line(x + 3, 40, x + 8, 39, "#fffbd0");
    }
    part(() => rect(52, 21, 3, 4, "#8c3a1a"));
    part(() => rect(49, 25, 10, 4, htube(24, 30, WOOD)));
    for (let x = 50; x < 59; x += 2) line(x, 29, x, 32, "#2c2a44");
    part(() => oval(57, 17, 5, 3, ball(57, 16, 6, 4, ["#141020", "#342c48", "#62668a", "#bbc2da"])));
    part(() => oval(57, 16, 2, 1, "#d0302f"));
    const a = (t + 6) % 24, b = (t + 18) % 24;
    if (a < 8) spark(42, 37, a < 4 ? a : 7 - a, W, "#94600c");
    if (b < 8) spark(62, 37, b < 4 ? b : 7 - b, W, "#94600c");
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return public_shoe_shine_stand_16bit;
},
function(){
const stalactite_curtain_drape_16bit = (() => {
  // カーテン状の鍾乳石　12fps・48コマ
  const N = 74;
  const O = 3;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (!v || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, g = edge ? 1 : 0;
    for (let y = by0 - g; y <= by1 + g; y++) {
      for (let x = bx0 - g; x <= bx1 + g; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (g && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }

  const IVORY = ["#7a5a50", "#a8856a", "#d0b48c", "#ecd8ae", "#fbeecb", "#fffaea"];
  const AMBER = ["#5c240e", "#8a3c10", "#b85e16", "#dc8424", "#f4ac3c", "#ffd470"];
  const ROCK = ["#2a1c2c", "#42303c", "#5e4648", "#806050", "#a88060"];
  const art = (t) => {
    part(() => {
      for (let x = 6; x <= 61; x++) {
        const fold = Math.sin(x * 0.36 + Math.sin(x * 0.11) * 1.5);
        const env = 1 - ((x - 34) / 34) ** 2;
        const bot = Math.round(18 + env * 29 + Math.sin(x * 0.36 + 1.2) * 5 + (x % 3 === 0 ? 1 : 0));
        const slope = Math.cos(x * 0.36 + Math.sin(x * 0.11) * 1.5);
        for (let y = 9; y <= bot; y++) {
          const band = (y + Math.sin(x * 0.36) * 3 + Math.sin(x * 0.13) * 4 + 40) % 13;
          const ramp = band < 3.4 || (band > 7 && band < 8.2) ? AMBER : IVORY;
          let l = 0.56 + slope * 0.3 + fold * 0.14 - (y < 13 ? 0.22 : 0);
          if (y > bot - 2) l += 0.2;
          px(x, y, pick(ramp, l, x, y, 0.6));
        }
        if (fold < -0.86) line(x, 12, x, bot - 3, "#8a5a3c");
      }
    });
    part(() => poly([[3, 4], [16, 3], [30, 5], [45, 3], [64, 5], [62, 12], [52, 10], [42, 13], [30, 10], [20, 13], [10, 11], [5, 14]], (x, y) => pick(ROCK, 0.85 - (y - 3) * 0.07 + Math.sin(x * 0.9 + y) * 0.14, x, y, 1)));
    const tip = 33;
    part(() => poly([[tip - 4, 42], [tip + 4, 42], [tip, 53]], tube(tip - 5, tip + 5, IVORY)), "#5c240e");
    part(() => {
      poly([[20, 62], [27, 58], [33, 57], [40, 58], [47, 62]], tube(18, 48, ROCK));
      oval(33, 61, 17, 1.5, "#5e4648");
    });
    oval(33, 58, 5, 1, "#54b8ee");
    const u = t % 48;
    if (u < 22) {
      const r = 0.6 + u / 22 * 1.6;
      part(() => oval(tip, 53 + r, r, r, "#a4e6ff"), "#1c64b8");
      px(tip - 1, 53 + r - 1, W);
    } else if (u < 29) {
      const y = 55 + (u - 22) * (u - 22) * 0.09;
      part(() => { oval(tip, y, 1.5, 2, "#a4e6ff"); px(tip, y - 3, "#54b8ee"); }, "#1c64b8");
      px(tip, y - 1, W);
    } else if (u < 40) {
      const k = u - 29, d = 2 + k * 1.1, h = Math.sin(k / 11 * Math.PI) * 5;
      part(() => {
        px(tip - d, 57 - h, "#a4e6ff"); px(tip + d, 57 - h, "#a4e6ff");
        px(tip - d * 0.5, 56 - h * 1.3, W); px(tip + d * 0.5, 56 - h * 1.3, W);
      }, "#1c64b8");
      arc(tip, 58, d, 1.5, 0, Math.PI, "#c4f2ff");
    }
    for (const [x, y, k] of [[17, 22, 0], [49, 18, 16], [42, 34, 32]]) {
      const g = (t + k) % 48;
      if (g < 8) spark(x, y, g < 4 ? g : 7 - g, W, "#b85e16");
    }
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stalactite_curtain_drape_16bit;
},
function(){
const bg_wind_turbine_meadow_16bit = (() => {
  // 風車の丘　12fps・48コマ
  const N = 74;
  const O = 1;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (!v || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, g = edge ? 1 : 0;
    for (let y = by0 - g; y <= by1 + g; y++) {
      for (let x = bx0 - g; x <= bx1 + g; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (g && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const SKY = ["#3a7cd0", "#4e98e0", "#68b4ec", "#8ccef4", "#b8e6fa"];
  function clip(x, y, c) { if (x >= 5 && x <= 66 && y >= 7 && y <= 64) px(x, y, c); }
  function cloud(cx, cy, s) {
    const blobs = [[-6 * s, 1, 4 * s], [0, -1, 6 * s], [7 * s, 1, 4 * s], [2 * s, 2, 5 * s]];
    for (let y = -9; y <= 6; y++) for (let x = -14; x <= 14; x++) {
      if (y > 3 || !blobs.some((b) => (x - b[0]) ** 2 + ((y - b[1]) * 1.25) ** 2 <= b[2] * b[2])) continue;
      clip(cx + x, cy + y, y >= 2 ? "#b4cdf0" : y >= 0 ? "#e4efff" : W);
    }
  }
  function turbine(x, hub, base, len, a) {
    part(() => poly([[x - 1, hub], [x + 1, hub], [x + 2, base], [x - 2, base]], tube(x - 3, x + 4, ["#8893b6", "#c4ccE4", "#eef2ff", "#fffefd"])), "#3a4a78");
    part(() => {
      for (let k = 0; k < 3; k++) {
        const b = a + k * Math.PI * 2 / 3, c = Math.cos(b), s = Math.sin(b);
        poly([[x, hub], [x + c * len * 0.35 - s * len * 0.17, hub + s * len * 0.35 + c * len * 0.17], [x + c * len, hub + s * len], [x + c * len * 0.3, hub + s * len * 0.3]], "#fffefd");
        line(x, hub, x + c * len, hub + s * len, "#dfe6fa");
      }
    }, "#3a4a78");
    part(() => oval(x, hub, 1.5, 1.5, "#eef2ff"), "#3a4a78");
    px(x, hub, "#d0302f");
  }
  const art = (t) => {
    part(() => rect(5, 7, 62, 58, vgrad(7, 48, SKY)));
    oval(58, 14, 4, 4, "#fff6b0"); oval(58, 14, 2, 2, W);
    const d = t / 48 * 84;
    cloud(5 + ((d + 8) % 84) - 9, 16, 1);
    cloud(5 + ((d + 50) % 84) - 9, 31, 0.75);
    for (let x = 5; x <= 66; x++) {
      const h = Math.round(44 + Math.sin(x * 0.12 + 1) * 4);
      for (let y = h; y <= 64; y++) px(x, y, y === h ? "#a8e08c" : "#72bc78");
    }
    const a = t / 48 * Math.PI * 2 - Math.PI / 2;
    turbine(20, 28, 48, 13, a);
    turbine(52, 34, 49, 12, a + 0.7);
    turbine(36, 25, 50, 16, a + 0.35);
    for (let x = 5; x <= 66; x++) {
      const h = Math.round(52 + Math.sin(x * 0.085 + 3.6) * 5);
      for (let y = h; y <= 64; y++) px(x, y, y === h ? "#d4f468" : y < h + 3 ? "#8ed048" : pick(["#2c7a3c", "#3c9840", "#5cb444"], 1 - (y - h) / 14, x, y, 1));
    }
    for (let x = 8; x <= 64; x += 5) {
      const y = 58 + (x * 7) % 6, w = Math.round(wave(t, 24, -x * 0.18) * 1.4);
      clip(x, y, "#1f6034"); clip(x + w * 0.5, y - 1, "#c4ec60"); clip(x + w, y - 2, "#e4ff8c");
      clip(x + 2, y + 1, "#1f6034"); clip(x + 2 + w, y - 1, "#c4ec60");
    }
    for (const [x, y, c] of [[11, 56, "#fffefd"], [24, 60, "#ffe466"], [43, 58, "#ff8fa8"], [57, 61, "#fffefd"], [33, 62, "#ff8fa8"], [62, 54, "#ffe466"]]) {
      const w = Math.round(wave(t, 24, -x * 0.18));
      clip(x, y + 1, "#1f6034");
      clip(x + w, y, "#f8a020"); clip(x + w - 1, y, c); clip(x + w + 1, y, c); clip(x + w, y - 1, c);
    }
    const bx = 5 + ((t / 48 * 70 + 20) % 70), by = 39 + wave(t, 16) * 2, f = (t % 8) < 4 ? -1 : 1;
    clip(bx, by, "#2c3a68"); clip(bx - 1, by + f, "#2c3a68"); clip(bx + 1, by + f, "#2c3a68"); clip(bx - 2, by, "#2c3a68"); clip(bx + 2, by, "#2c3a68");
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_wind_turbine_meadow_16bit;
},
function(){
const mon_stained_glass_fish_16bit = (() => {
  // ステンドグラスの空中魚　12fps・48コマ
  const N = 74;
  const O = 3;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (!v || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, g = edge ? 1 : 0;
    for (let y = by0 - g; y <= by1 + g; y++) {
      for (let x = bx0 - g; x <= bx1 + g; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (g && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }

  const GLASS = [
    ["#7a0c28", "#c01c34", "#ee4640", "#ff8a66", "#ffc8a8"],
    ["#10246c", "#1c46b0", "#2c78e0", "#60b0fa", "#bce6ff"],
    ["#9a5c08", "#d89410", "#fcc41c", "#ffe45c", "#fff8b8"],
    ["#0c4838", "#14784a", "#24a85c", "#60d478", "#c0fcc0"]
  ];
  const LEAD = "#2c2a44";
  function glass(pts, seeds, t, ox, oy) {
    part(() => poly(pts, (x, y) => {
      let a = 1e9, b = 1e9, s = null;
      for (const q of seeds) {
        const d = Math.hypot(x - ox - q[0], y - oy - q[1]);
        if (d < a) { b = a; a = d; s = q; } else if (d < b) b = d;
      }
      if (b - a < 1.15) return LEAD;
      const g = ((x - ox) + (y - oy) - t * 2.5 + 400) % 60;
      let l = 0.62 - (x - ox - s[0]) * 0.06 - (y - oy - s[1]) * 0.07;
      if (g < 4) l += 0.35;
      return pick(GLASS[s[2]], l, x, y, 0.6);
    }), "#0e0c1c");
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], LEAD);
    }
  }
  const art = (t) => {
    const oy = Math.round(wave(t, 48) * 2), ox = 0;
    const sw = wave(t, 24);
    const P = (x, y) => [x + ox, y + oy];
    const tipx = 6 + Math.round(Math.abs(sw) * 3);
    const bend = sw * 6;
    glass([P(22, 33), P(14, 24 + bend * 0.5), P(tipx, 17 + bend), P(tipx + 5, 33 + bend * 0.6), P(tipx, 49 + bend), P(14, 43 + bend * 0.5), P(22, 37)],
      [[17, 30 + bend * 0.4, 2], [10, 22 + bend, 0], [16, 41 + bend * 0.4, 1], [9, 44 + bend, 3], [11, 33 + bend * 0.7, 0]], t, ox, oy);
    glass([P(27, 24), P(31, 12), P(38 - sw * 2, 5), P(40, 14), P(48, 22)], [[31, 19, 3], [37, 10, 2], [42, 19, 1], [36, 17, 0]], t, ox, oy);
    glass([P(29, 46), P(30, 55), P(34 - sw * 2, 62), P(40, 52), P(47, 47)], [[33, 50, 2], [33, 57, 0], [42, 49, 1]], t, ox, oy);
    glass([P(20, 35), P(25, 27), P(33, 21), P(43, 19), P(53, 23), P(60, 30), P(63, 35), P(60, 40), P(52, 47), P(42, 51), P(32, 48), P(25, 42)],
      [[25, 35, 1], [33, 27, 0], [33, 43, 3], [38, 35, 2], [43, 25, 1], [44, 45, 0], [49, 34, 3], [54, 27, 2], [53, 43, 1], [59, 35, 0]], t, ox, oy);
    part(() => oval(53 + ox, 31 + oy, 4, 4, "#fffefd"), LEAD);
    const blink = t % 48 === 37 || t % 48 === 38;
    if (blink) rect(50 + ox, 31 + oy, 7, 1, LEAD);
    else { rect(53 + ox, 30 + oy, 3, 4, "#140b14"); px(53 + ox, 30 + oy, W); }
    line(63 + ox, 37 + oy, 58 + ox, 39 + oy, "#0e0c1c");
    const fl = Math.round(wave(t, 16) * 3);
    glass([P(39, 39), P(46, 40), P(40, 47 + fl), P(34, 46 + fl)], [[40, 42, 2], [37, 46 + fl, 0]], t, ox, oy);
    for (const [x, y, k] of [[57, 12, 0], [10, 10, 16], [54, 56, 32]]) {
      const g = (t + k) % 48;
      if (g < 12) spark(x, y, [1, 2, 3, 3, 2, 1][g >> 1], "#ffe45c", "#9a5c08");
      else if (g < 30) px(x, y - (g - 12) * 0.2, "#60b0fa");
    }
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mon_stained_glass_fish_16bit;
},
function(){
const rooster_red_comb_16bit = (() => {
  // ぷるんと揺れる鶏冠　12fps・48コマ
  const N = 74;
  const O = 3;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (!v || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, g = edge ? 1 : 0;
    for (let y = by0 - g; y <= by1 + g; y++) {
      for (let x = bx0 - g; x <= bx1 + g; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (g && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const RED = ["#6a0820", "#9c1028", "#d01c2c", "#f23c34", "#ff705c", "#ffb0a0"];
  const FEATHER = ["#9c92ac", "#c4bccc", "#e6e0e4", "#fbf6f0", "#fffefd"];
  const art = (t) => {
    const j = wave(t, 24);
    const lean = (y, k) => wave(t, 24, -k * 0.8) * 3.2 * Math.max(0, (36 - y) / 30) ** 1;
    part(() => {
      poly([[14, 40], [22, 33], [36, 32], [46, 37], [49, 48], [50, 62], [10, 62], [11, 50]], ball(29, 45, 23, 22, FEATHER));
    }, "#4a3a5c");
    for (const [x, y] of [[18, 52], [27, 56], [38, 54], [22, 60], [34, 61], [44, 60], [13, 57], [31, 49]]) {
      path([[x - 3, y - 2], [x, y + 1], [x + 3, y - 2]], "#c4bccc");
    }
    const comb = [[12, 41], [6, 31], [9 , 22], [14, 22], [15, 27], [15, 13], [20, 10], [24, 14], [26, 21], [27, 7], [32, 3], [37, 8], [37, 19], [40, 9], [45, 8], [49, 13], [47, 24], [51, 18], [56, 19], [57, 27], [51, 36], [45, 41], [34, 36], [22, 36]];
    const moved = comb.map(([x, y]) => [x + lean(y, x / 14), y + Math.abs(j) * (y < 20 ? 0.8 : 0)]);
    part(() => poly(moved, (x, y) => {
      const l = 0.78 - (y - 6) * 0.017 - (x - 30) * 0.008 + Math.sin((x - lean(y, x / 14)) * 0.55 + 0.6) * 0.13;
      return pick(RED, l, x, y, 0.8);
    }), "#3a0418");
    for (const [x, y, k] of [[10, 25, 0.6], [18, 14, 1.3], [30, 8, 2.1], [42, 12, 3], [53, 22, 3.8]]) {
      const ox = lean(y, k);
      path([[x + ox - 1, y + 4], [x + ox - 1, y + 1], [x + ox + 1, y - 1]], "#ffb0a0");
      px(x + ox, y, W); px(x + ox + 1, y - 1, W);
    }
    for (const [x, y] of [[17, 30], [27, 26], [38, 27], [47, 30], [32, 31], [22, 21], [43, 20]]) {
      px(x + lean(y, x / 14), y, "#ff705c"); px(x + lean(y, x / 14), y + 1, "#9c1028");
    }
    part(() => {
      oval(36, 43, 12, 10, ball(36, 43, 14, 12, RED));
    }, "#5a0820");
    part(() => oval(27, 47, 4, 5, ball(27, 47, 6, 7, FEATHER)), "#6a0820");
    part(() => oval(39, 41, 5, 5, "#ffcc30"), "#3a0418");
    const blink = t === 33 || t === 34;
    if (blink) rect(36, 41, 7, 2, "#3a0418");
    else { oval(40, 41, 2.5, 3, "#140b14"); rect(39, 39, 2, 2, W); }
    line(34, 35, 43, 36, "#9c1028", 2);
    const sw = Math.round(j * 2);
    part(() => { oval(47 + sw * 0.6, 57, 4, 6, ball(46 + sw, 56, 6, 8, RED)); poly([[44, 49], [49, 49], [51 + sw * 0.6, 56], [43 + sw * 0.6, 56]], "#d01c2c"); }, "#3a0418");
    px(45 + sw, 55, "#ffb0a0"); px(45 + sw, 56, "#ffb0a0");
    part(() => poly([[46, 39], [55, 42], [62, 48], [55, 48], [46, 49]], vgrad(39, 49, ["#ffe878", "#ffc428", "#f09014"])), "#5c2c04");
    part(() => poly([[47, 49], [55, 49], [57, 50], [51, 53], [46, 52]], "#d87810"), "#5c2c04");
    line(46, 48, 59, 47, "#5c2c04"); rect(51, 43, 2, 1, "#8a4a08");
    if (Math.abs(j) > 0.9) {
      const d = j > 0 ? -1 : 1;
      arc(33, 20, 29, 17, d > 0 ? -0.5 : 3.2, d > 0 ? -0.05 : 3.65, "#ff705c");
    }
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return rooster_red_comb_16bit;
},
function(){
const physical_therapy_putty_16bit = (() => {
  // リハビリ粘土の缶　12fps・48コマ
  const N = 72;
  const O = 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (!v || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, g = edge ? 1 : 0;
    for (let y = by0 - g; y <= by1 + g; y++) {
      for (let x = bx0 - g; x <= bx1 + g; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (g && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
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
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }

  const TIN = ["#7c7c9c", "#a8acc6", "#cfd3e4", "#eceef6", "#fffefd"];
  const PUTTY = ["#9a5a04", "#cc8a08", "#f0b410", "#ffd822", "#ffee60", "#fffbb4"];
  const art = (t) => {
    let d;
    if (t < 4) d = 0;
    else if (t < 14) d = Math.sin((t - 4) / 10 * Math.PI / 2);
    else if (t < 20) d = 1;
    else d = Math.exp(-(t - 20) / 9) * Math.cos((t - 20) / 26 * Math.PI * 2.2) * (t < 44 ? 1 : (48 - t) / 4);
    part(() => oval(45, 19, 18, 14, tube(25, 65, TIN)));
    part(() => oval(44, 20, 15, 11, ball(50, 25, 22, 18, ["#8c8cac", "#a8acc6", "#cfd3e4", "#eceef6"])), "#7c7c9c");
    part(() => oval(44, 20, 8, 5, "#ffd822"), "#9a5a04");
    arc(44, 20, 5, 3, 0, Math.PI * 2, "#cc8a08");
    arc(45, 19, 17, 13, 4.2, 5.4, W);
    part(() => { oval(32, 52, 27, 9, tube(4, 60, TIN)); rect(5, 40, 55, 12, tube(4, 60, TIN)); });
    for (let x = 5; x <= 59; x++) {
      const b = Math.round(Math.sqrt(Math.max(0, 1 - ((x - 32) / 27.5) ** 2)) * 9);
      rect(x, 43 + b, 1, 4, x < 16 ? "#f0b410" : x < 34 ? "#ffd822" : x < 48 ? "#f0b410" : "#cc8a08");
      px(x, 42 + b, "#7c7c9c"); px(x, 47 + b, "#7c7c9c");
    }
    part(() => oval(32, 40, 28, 10, tube(4, 60, TIN)));
    part(() => oval(32, 40, 24, 7, "#62628a"), "#7c7c9c");
    part(() => {
      for (let x = 10; x <= 54; x++) {
        const u = (x - 32) / 22.5, e = Math.sqrt(Math.max(0, 1 - u * u));
        const dent = d * Math.exp(-u * u * 9), bulge = Math.max(0, d) * Math.exp(-((Math.abs(u) - 0.55) ** 2) * 18);
        const top = Math.round(40 - e * 15 + dent * 12 - bulge * 3);
        const bot = Math.round(40 + e * 6);
        for (let y = top; y <= bot; y++) {
          const v = (y - 33) / 14;
          let l = 0.66 - u * 0.3 - v * 0.34 - (u * u) * 0.12;
          const rr = Math.hypot(u * 2.6, (y - (28 + d * 10)) / 6);
          if (d > 0.1 && rr < 1) l += -0.34 * d + (y - 28 - d * 10) * 0.05;
          px(x, y, pick(PUTTY, l, x, y, 0.7));
        }
      }
    }, "#6a3a04");
    const hy = 30 + Math.round(d * 6);
    path([[17, hy + 1], [20, hy - 2], [24, hy - 3]], "#fffbb4", 2);
    px(18, hy + 4, W);
    if (d > 0.2) arc(32, hy + 2, 8, 3, 0.2, 2.9, "#cc8a08");
    arc(32, 40, 26, 8.5, 0.4, 1.4, W);
    if (t >= 6 && t < 20) {
      const y = 8 + Math.round(d * 9);
      part(() => poly([[20, y - 4], [24, y - 4], [24, y + 1], [27, y + 1], [22, y + 6], [17, y + 1], [20, y + 1]], "#ff705c"));
    } else if (t >= 22 && t < 34) {
      const k = (t - 22) * 0.5;
      for (const [x, s] of [[9, -1], [55, 1]]) part(() => line(x, 28 - k, x + s * 4, 24 - k, "#ffd822", 2), "#6a3a04");
      spark(22, 16 - k * 0.5, 2, W, "#cc8a08");
    }
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return physical_therapy_putty_16bit;
}
]);
