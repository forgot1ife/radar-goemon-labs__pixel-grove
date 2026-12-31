window.pixelBatch("8681-16bit",[
function(){
const street_mountain_trail_register_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  let cur = main;
  function rgb(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x++; y++; // 余白を1px足して中央へ寄せる
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (c) cur[y * N + x] = rgb(c);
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    temp.fill(0);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)));
  }
  function grad(x0, y0, x1, y1, ramp) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L + (((x + y) & 1) ? 0.04 : -0.04));
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }

  const art = (function () {
  const WD = ["#2c1612", "#4a2618", "#6e3b22", "#95562e", "#c07a42"];
  return function (t) {
    // 支柱
    part(() => rect(25, 42, 10, 19, tube(25, 34, WD)));
    line(28, 45, 28, 58, WD[1]); line(32, 48, 32, 55, WD[1]);
    // 箱
    part(() => rect(12, 22, 36, 24, tube(8, 56, [WD[1], WD[2], WD[3], WD[4]])));
    for (const x of [17, 43]) line(x, 23, x, 45, WD[1]);
    part(() => rect(17, 25, 26, 13, grad(17, 25, 17, 38, ["#22100e", "#3a2018", "#5a3420"])), WD[0]);
    // 届用紙の束とクリップ
    part(() => rect(22, 27, 14, 9, "#fdf6e2"));
    for (const y of [30, 32, 34]) line(24, y, 33, y, "#9c93b0");
    rect(26, 26, 6, 2, "#a19fba");
    // 記入台
    part(() => poly([[13, 38], [47, 38], [52, 44], [8, 44]], grad(20, 37, 30, 46, ["#fffefd", "#f2efe4", "#d8d2c4"])));
    part(() => rect(8, 45, 45, 3, tube(4, 56, [WD[2], WD[3], WD[4]])));
    line(16, 41, 26, 41, "#b7b0a8"); line(29, 41, 40, 41, "#b7b0a8"); line(19, 39, 24, 39, "#d8d2c4");
    // 三角屋根
    part(() => poly([[30, 4], [57, 22], [55, 26], [30, 11], [5, 26], [3, 22]], grad(20, 4, 36, 28, [WD[3], WD[2], WD[2], WD[1]])));
    part(() => poly([[30, 11], [50, 23], [10, 23]], WD[2]));
    for (const y of [15, 19]) line(30 - (y - 9) * 1.6, y, 30 + (y - 9) * 1.6, y, WD[1]);
    path([[5, 22], [30, 6], [55, 22]], WD[4]);
    for (let i = 1; i < 5; i++) {
      line(30 - i * 5.5, 5 + i * 3.6, 29 - i * 5.5, 8 + i * 3.6, WD[0]);
      line(30 + i * 5.5, 5 + i * 3.6, 31 + i * 5.5, 8 + i * 3.6, WD[0]);
    }
    part(() => oval(30, 17, 3.5, 3.5, ball(30, 17, 3.5, 3.5, ["#1f5a46", "#2f8a5c", "#7cc47a"])));
    path([[28, 18], [30, 15], [32, 18]], W);
    // 紐の赤鉛筆
    const a = 0.3 * wave(t, 48) + 0.08 * wave(t, 16);
    const ax = 50, ay = 30, bx = ax + Math.sin(a) * 13 + 3, by = ay + Math.cos(a) * 12;
    part(() => rect(46, 28, 5, 3, "#a19fba"));
    part(() => path([[ax, ay], [ax + 3 + Math.sin(a) * 4, ay + 6], [bx, by]], "#f0e4c0"));
    const dx = Math.sin(a * 1.4), dy = Math.cos(a * 1.4);
    part(() => {
      line(bx, by, bx + dx * 12, by + dy * 12, "#e8333c", 3);
      line(bx + dx * 13, by + dy * 13, bx + dx * 16, by + dy * 16, "#f0c896", 2);
    });
    line(bx - 1, by + 1, bx - 1 + dx * 10, by + 1 + dy * 10, "#ff8a7a");
    px(bx + dx * 17, by + dy * 17, K); rect(bx - 1, by - 1, 3, 2, "#d6d8ea");
    // 根元の石と草
    part(() => { oval(18, 59, 6, 3.5, ball(18, 59, 6, 4, ["#56506a", "#85809a", "#b9b6c8", "#dedce6"])); });
    part(() => { oval(41, 60, 5, 2.8, ball(41, 60, 5, 3, ["#56506a", "#85809a", "#b9b6c8"])); });
    const g = Math.round(wave(t, 24));
    for (const x of [8, 25, 34, 49]) {
      part(() => {
        line(x, 62, x - 2 + g, 57, "#4ea848"); line(x + 1, 62, x + 1 + g, 55, "#86d05a"); line(x + 2, 62, x + 4 + g, 58, "#2f7a3c");
      }, "#1d3a2a");
    }
  };
})();

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return street_mountain_trail_register_16bit;
},
function(){
const sci_galvanic_daniell_cell_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  let cur = main;
  function rgb(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x++; y++; // 余白を1px足して中央へ寄せる
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (c) cur[y * N + x] = rgb(c);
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    temp.fill(0);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)));
  }
  function grad(x0, y0, x1, y1, ramp) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L + (((x + y) & 1) ? 0.04 : -0.04));
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }

  const art = (function () {
  const CU = ["#6a2412", "#a8481e", "#d8743a", "#ffb474"];
  const ZN = ["#5a5c78", "#8e92ae", "#c2c6da", "#f4f6ff"];
  return function (t) {
    const glow = 0.5 + 0.5 * wave(t, 24);
    function beaker(x, liquid, light, dot) {
      part(() => rect(x, 35, 25, 27, "#e6f4fc"));
      rect(x + 1, 41, 23, 20, grad(x, 40, x + 8, 64, liquid));
      rect(x + 1, 41, 23, 1, light);
      part(() => rect(x - 1, 33, 27, 2, "#cfe6f4"));
      for (let i = 0; i < 7; i++) {
        const a = t * TAU / 48 + i * TAU / 7;
        const qx = x + 12 + Math.cos(a) * 8, qy = 51 + Math.sin(a) * 7;
        rect(qx, qy, 2, 2, dot);
        px(qx, qy, W);
      }
      for (const y of [46, 51, 56]) rect(x + 20, y, 3, 1, "#8fb4d8");
    }
    beaker(5, ["#64c8f4", "#2f8fe0", "#1f62b8"], "#c8f0ff", "#9ee6ff");
    beaker(38, ["#e4f6fa", "#c8e8f0", "#a4ccdc"], "#ffffff", "#7fa8c8");
    // 電極
    part(() => rect(10, 27, 6, 28, tube(10, 15, CU)));
    part(() => rect(52, 27, 6, 28, tube(52, 57, ZN)));
    line(11, 29, 11, 39, CU[3]); line(53, 29, 53, 39, W);
    // 塩橋（逆U字管）
    const bridge = [[23, 50], [23, 33], [25, 29], [29, 27], [39, 27], [43, 29], [45, 33], [45, 50]];
    part(() => path(bridge, "#bfe2f2", 4));
    path(bridge, "#e8fbff", 2);
    path([[23, 46], [23, 34], [26, 29], [31, 28]], W);
    for (let i = 0; i < 4; i++) {
      const x = 27 + ((t / 2 + i * 6) % 24) / 24 * 15;
      px(x, 29, "#c78ae8"); px(x + 1, 29, "#c78ae8");
    }
    part(() => { rect(21, 50, 6, 3, "#f0e8d8"); rect(43, 50, 6, 3, "#f0e8d8"); });
    // 導線
    const left = [[13, 27], [13, 16], [17, 12], [29, 18]], right = [[55, 27], [55, 16], [51, 12], [39, 18]];
    part(() => path(left, "#d8343c", 2));
    part(() => path(right, "#3a3f66", 2));
    for (let i = 0; i < 2; i++) {
      const u = ((t + i * 12) % 24) / 24;
      rect(13, 26 - u * 13, 2, 2, "#ffe86a");
      rect(55, 13 + u * 13, 2, 2, "#ffe86a");
    }
    part(() => { rect(10, 24, 7, 4, "#ffc94a"); rect(52, 24, 7, 4, "#ffc94a"); });
    // 豆電球
    part(() => rect(30, 17, 9, 6, tube(30, 38, ["#7a5a1e", "#c49a34", "#ffe082"])));
    line(30, 19, 38, 19, "#7a5a1e"); line(30, 21, 38, 21, "#7a5a1e");
    const bulb = glow > 0.6 ? ["#ffc436", "#ffe25a", "#fff6a8", "#ffffff"] : ["#f0a02c", "#ffc93c", "#ffe678", "#fffbd8"];
    part(() => oval(34, 10, 7, 7, ball(34, 10, 7, 7, bulb)), glow > 0.6 ? "#c86a10" : "#8a4a14");
    path([[32, 16], [32, 11], [34, 13], [36, 11], [36, 16]], "#d86018");
    px(30, 7, W); px(31, 6, W);
    const r = 10 + Math.round(glow * 2);
    for (const a of [-2.75, -2.15, -1, -0.4, 0.15, Math.PI - 0.15]) {
      part(() => line(34 + Math.cos(a) * r, 10 + Math.sin(a) * r, 34 + Math.cos(a) * (r + 1 + glow * 2), 10 + Math.sin(a) * (r + 1 + glow * 2), "#ffd84a"), "#a8641c");
    }
  };
})();

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sci_galvanic_daniell_cell_16bit;
},
function(){
const terr_submerged_forest_stumps_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  let cur = main;
  function rgb(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x++; y++; // 余白を1px足して中央へ寄せる
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (c) cur[y * N + x] = rgb(c);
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let qx = cx + Math.cos(a0) * rx, qy = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      line(qx, qy, x, y, c, w);
      qx = x; qy = y;
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    temp.fill(0);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function tube(x0, x1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)));
  }
  function grad(x0, y0, x1, y1, ramp) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L + (((x + y) & 1) ? 0.04 : -0.04));
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function star(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    });
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 9) star(x, y, [1, 1, 2, 3, 3, 3, 2, 1, 1][k], c);
  }

  const art = (function () {
  const WOOD = ["#8a8698", "#b9b4bd", "#dcd7d4", "#fbf7ee"];
  function caustic(x, y, t) {
    const a = t * TAU / 48;
    const u = Math.sin(x * 0.42 + 1.8 * Math.sin(y * 0.31 + a));
    const v = Math.sin(y * 0.66 - 1.6 * Math.sin(x * 0.27 - a));
    return Math.abs(u + v);
  }
  return function (t) {
    // 水の側面
    part(() => {
      poly([[6, 33], [34, 46], [34, 63], [6, 50]], grad(6, 33, 14, 62, ["#4fd8d0", "#2bb4bc", "#1e8ea6", "#166884"]));
      poly([[34, 46], [62, 33], [62, 50], [34, 63]], grad(56, 33, 44, 64, ["#2aaab4", "#1d869c", "#156480", "#104c68"]));
    });
    for (let x = 7; x <= 61; x++) {
      const k = x <= 34 ? (x - 6) / 28 : (62 - x) / 28;
      const edge = Math.round(33 + 13 * k), bot = Math.round(50 + 13 * k);
      for (let y = bot - 4; y <= bot - 1; y++) {
        const lit = caustic(x, y * 1.4, t) < 0.3;
        px(x, y, lit ? "#fff2b8" : x <= 34 ? (y < bot - 2 ? "#c9b98c" : "#a8946c") : (y < bot - 2 ? "#a09474" : "#83765c"));
      }
      for (let y = edge + 2; y < bot - 4; y++) if (caustic(x * 0.9, y * 0.8, t) < 0.12) px(x, y, "#7ae8dc");
      px(x, edge, "#d8fff6");
    }
    // 水中の幹
    part(() => { rect(13, 40, 5, 14, tube(13, 17, ["#3e8e96", "#6cbcb8", "#9edcd0"])); line(13, 53, 10, 55, "#6cbcb8", 2); line(17, 52, 20, 55, "#3e8e96", 2); }, "#14586e");
    part(() => { rect(43, 44, 6, 12, tube(43, 48, ["#2a7488", "#469ca6", "#78c4c2"])); line(43, 55, 40, 57, "#469ca6", 2); }, "#0e4058");
    line(34, 47, 34, 61, "#8ceadc");
    // 水面
    part(() => poly([[34, 20], [62, 33], [34, 46], [6, 33]], grad(20, 22, 50, 44, ["#8af4e0", "#52dcd4", "#34c2c8", "#22a4bc"])));
    for (let y = 21; y <= 45; y++) {
      for (let x = 8; x <= 60; x++) {
        if (Math.abs(x - 34) / 27 + Math.abs(y - 33) / 12.5 > 1) continue;
        const c = caustic(x, y * 1.5, t);
        if (c < 0.17) px(x, y, "#e4fff4");
        else if (c < 0.36) px(x, y, "#8cf0e0");
      }
    }
    // 突き出る枯れ木
    function trunk(x, base, top, w, branches) {
      oval(x, base + 1, w + 3, 2, "#1c8ca4");
      arc(x, base + 1, w + 2 + Math.round(wave(t, 24, x)), 2, 0, Math.PI, "#dcfff6");
      part(() => {
        poly([[x - w, base], [x - w + 1, top + 3], [x - 1, top + 1], [x, top + 4], [x + w - 1, top], [x + w, base]], tube(x - w, x + w, WOOD));
        for (const b of branches) path(b, WOOD[2], 2);
      });
      line(x - 1, top + 6, x - 1, base - 4, WOOD[1]);
      px(x + 1, base - 6, WOOD[0]); px(x + 1, base - 5, WOOD[0]);
    }
    trunk(32, 29, 4, 3, [[[30, 14], [24, 10], [23, 6]], [[34, 18], [40, 14], [41, 8]], [[24, 10], [19, 10]]]);
    trunk(17, 33, 16, 3, [[[16, 23], [10, 19], [10, 15]]]);
    trunk(49, 34, 12, 3, [[[50, 20], [56, 17], [58, 12]], [[48, 25], [43, 22]]]);
    // 手前の切り株
    for (const [x, y, r] of [[27, 39, 4], [42, 38, 3]]) {
      arc(x, y + 1, r + 2 + Math.round(wave(t, 24, r)), 2.5, 0, Math.PI, "#dcfff6");
      part(() => { rect(x - r, y - 5, r * 2 + 1, 6, tube(x - r, x + r, WOOD)); line(x - r, y, x - r - 2, y + 1, WOOD[1]); });
      part(() => oval(x, y - 5, r, 1.6, "#efe6d2"), "#8a8698");
      px(x, y - 5, "#a8947c");
    }
    twinkle(t, 6, 12, 31, "#c8fff0");
    twinkle(t, 30, 55, 34, "#c8fff0");
  };
})();

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return terr_submerged_forest_stumps_16bit;
},
function(){
const bg_bamboo_raft_karst_river_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  let cur = main;
  function rgb(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x++; y++; // 余白を1px足して中央へ寄せる
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (c) cur[y * N + x] = rgb(c);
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    temp.fill(0);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function grad(x0, y0, x1, y1, ramp) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L + (((x + y) & 1) ? 0.04 : -0.04));
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }

  const art = (function () {
  const SKY = ["#ffe6d2", "#f6e4e0", "#dce4f0", "#c4daee", "#a8cbe8"];
  function peak(x, base, w, h, ramp) {
    for (let dx = -w; dx <= w; dx++) {
      const u = Math.abs(dx) / w;
      const top = Math.round(base - h * Math.pow(Math.max(0, 1 - u * u), 0.9) + ((dx * 7 + x) % 5 === 0 ? 1 : 0));
      for (let y = top; y <= base; y++) {
        if (x + dx < 5 || x + dx > 62) continue;
        const d = y - top;
        const c = d < 1 ? ramp[3] : dx < -w * 0.15 + d * 0.15 ? ramp[2] : ((dx + y) % 7 === 0 && d > 3 ? ramp[0] : ramp[1]);
        px(x + dx, y, c);
      }
    }
  }
  return function (t) {
    part(() => rect(5, 6, 58, 55, "#ffffff"), "#251728");
    for (let y = 6; y < 42; y++) rect(5, y, 58, 1, SKY[Math.min(4, Math.floor((42 - y) / 7.5))]);
    oval(50, 15, 4, 4, "#ffb884"); oval(49, 14, 2.5, 2.5, "#ffe0b0");
    peak(14, 42, 9, 30, ["#9fb0d2", "#acbcdc", "#bccbe6", "#d2ddf0"]);
    peak(34, 42, 8, 24, ["#9fb0d2", "#acbcdc", "#bccbe6", "#d2ddf0"]);
    peak(55, 42, 10, 21, ["#98aacc", "#a6b8d8", "#b8c8e4", "#d2ddf0"]);
    peak(23, 42, 8, 22, ["#566e94", "#6a86a8", "#86a4be", "#b4ccd8"]);
    peak(46, 42, 7, 29, ["#4c668c", "#5f7ea2", "#7c9cb8", "#b4ccd8"]);
    peak(8, 42, 10, 15, ["#1f4a4e", "#2e6460", "#468474", "#86b89a"]);
    peak(58, 42, 9, 13, ["#1f4a4e", "#2e6460", "#468474", "#86b89a"]);
    // 松の影
    for (const [x, y] of [[9, 29], [57, 31], [46, 14], [22, 21]]) {
      rect(x - 2, y, 5, 1, "#1f4a4e"); rect(x - 1, y - 1, 3, 1, "#2e6460"); px(x, y + 1, "#1f4a4e");
    }
    // 流れる朝霧
    for (const [y, w, off, sp] of [[25, 20, 0, 1], [33, 26, 30, -1], [39, 18, 14, 1]]) {
      const x = ((off + sp * t * 58 / 48) % 58 + 58) % 58;
      for (const [row, inset] of [[0, 4], [1, 0], [2, 6]]) {
        for (let i = inset; i < w - inset; i++) {
          const q = 5 + Math.floor((x + i) % 58);
          px(q, y + row, row === 0 ? "#fdf8f4" : row === 1 ? "#eef0f8" : "#cfdcec");
        }
      }
    }
    // 鏡の川面
    for (let y = 43; y < 61; y++) {
      const d = y - 43;
      const shift = Math.round(wave(t, 24, y * 1.3) * (0.5 + d / 12));
      for (let x = 5; x < 63; x++) {
        const sx = x + shift;
        let c = d < 4 ? "#7cc4c0" : d < 10 ? "#54acb0" : "#368c9c";
        const far = Math.max(1 - Math.abs(sx - 46) / 7, 0) * 14, near = Math.max(1 - Math.abs(sx - 8) / 10, 1 - Math.abs(sx - 58) / 9, 0) * 10;
        const mid = Math.max(1 - Math.abs(sx - 23) / 8, 0) * 11;
        if (d < near) c = d < near - 3 ? "#245e66" : "#2f7278";
        else if (d < far || d < mid) c = "#4a8e9e";
        if ((y + Math.floor(t / 6)) % 4 === 0 && (sx * 3 + y * 11) % 17 < 4) c = "#c8f0e8";
        px(x, y, c);
      }
    }
    rect(5, 42, 58, 1, "#d8efe8");
    // 竹いかだと船頭
    const bx = Math.round(31 + 7 * wave(t, 48)), by = 52 + Math.round(wave(t, 24));
    rect(bx - 13, by + 4, 28, 1, "#1e5560"); rect(bx - 9, by + 6, 20, 1, "#2a6a74");
    part(() => {
      rect(bx - 14, by, 28, 2, "#e8c060"); rect(bx - 13, by + 2, 27, 2, "#a87830");
      line(bx - 14, by - 1, bx - 17, by - 3, "#e8c060", 2); line(bx + 13, by - 1, bx + 16, by - 2, "#e8c060", 2);
    });
    for (let x = bx - 10; x <= bx + 10; x += 5) { px(x, by, "#7a5220"); px(x, by + 1, "#fff0a0"); px(x, by + 2, "#5a3a18"); }
    part(() => { poly([[bx - 4, by - 9], [bx + 2, by - 9], [bx + 3, by - 1], [bx - 5, by - 1]], "#c8503c"); });
    line(bx - 3, by - 8, bx - 4, by - 2, "#f08060");
    part(() => oval(bx - 1, by - 11, 2.5, 2.5, "#f4c49a"));
    part(() => poly([[bx - 1, by - 18], [bx + 6, by - 12], [bx - 8, by - 12]], grad(bx - 8, by - 18, bx + 4, by - 10, ["#fff0b0", "#e8c060", "#b08030"])));
    px(bx, by - 11, K);
    part(() => line(bx + 8, by - 17, bx + 1 + Math.round(2 * wave(t, 24)), by + 6, "#8a5a28"));
    part(() => oval(bx + 4, by - 6, 1.5, 1.5, "#f4c49a"));
    // 朝の鳥
    for (const [x, y, ph] of [[27, 12, 0], [33, 16, 2]]) {
      const f = Math.round(wave(t, 12, ph));
      const q = x + Math.round(3 * wave(t, 48, ph));
      path([[q - 3, y - f], [q - 1, y], [q, y], [q + 2, y - f]], "#3a3f66");
    }
  };
})();

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_bamboo_raft_karst_river_16bit;
},
function(){
const sport_bowling_ball_rack_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  let cur = main;
  function rgb(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x++; y++; // 余白を1px足して中央へ寄せる
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (c) cur[y * N + x] = rgb(c);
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let qx = cx + Math.cos(a0) * rx, qy = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      line(qx, qy, x, y, c, w);
      qx = x; qy = y;
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    temp.fill(0);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)));
  }
  function grad(x0, y0, x1, y1, ramp) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L + (((x + y) & 1) ? 0.04 : -0.04));
  }
  function ease(t, a, b) {
    const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return u * u * (3 - 2 * u);
  }
  function star(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    });
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 9) star(x, y, [1, 1, 2, 3, 3, 3, 2, 1, 1][k], c);
  }

  const art = (function () {
  const SV = ["#4a4a68", "#76789a", "#a9adc8", "#dfe2f0", "#ffffff"];
  const BK = ["#17121f", "#2c2638", "#453e56", "#655e7a"];
  const RD = ["#6e0c22", "#b01830", "#e8333c", "#ff7a64", "#ffc4aa"];
  const BL = ["#112a78", "#1c48b4", "#2e74e8", "#6cb0ff", "#c4e4ff"];
  const PU = ["#3a1468", "#5e249c", "#8a3ed0", "#bc7cf4", "#e8cafc"];
  function ball3(x, y, r, R, rot) {
    part(() => oval(x, y, r, r, ball(x, y, r + 0.5, r + 0.5, R)));
    rect(x - r * 0.55, y - r * 0.6, 2, 2, R[4]); px(x - r * 0.55, y - r * 0.6, W);
    for (const [hx, hy] of [[0.05, -0.35], [0.45, -0.15], [0.3, 0.3]]) {
      const c = Math.cos(rot), s = Math.sin(rot);
      const ux = (hx * c - hy * s) * r, uy = (hx * s + hy * c) * r;
      rect(x + ux - 1, y + uy - 1, 2, 2, K);
      px(x + ux, y + uy + 1, R[3]);
    }
  }
  return function (t) {
    // 奥の返球口フード
    part(() => {
      oval(34, 19, 15, 13, ball(31, 14, 20, 18, SV));
      rect(19, 19, 31, 17, tube(19, 50, SV));
    });
    part(() => { oval(34, 22, 9, 9, BK[0]); rect(25, 22, 19, 12, BK[0]); });
    arc(34, 22, 9, 9, Math.PI, TAU, BK[2]);
    path([[21, 16], [25, 10], [31, 7]], W);
    rect(30, 8, 9, 2, "#e8333c"); px(31, 8, "#ffc4aa");
    // 本体ベース
    part(() => poly([[5, 45], [11, 39], [57, 39], [63, 45], [61, 55], [52, 60], [16, 60], [7, 55]], grad(20, 38, 40, 62, [BK[3], BK[2], BK[1], BK[1]])));
    part(() => poly([[5, 45], [11, 39], [57, 39], [63, 45], [56, 49], [12, 49]], grad(10, 38, 50, 52, [SV[4], SV[3], SV[2], SV[1]])));
    line(8, 52, 20, 57, SV[2]); line(20, 57, 48, 57, SV[2]); line(48, 57, 60, 52, SV[1]);
    rect(16, 53, 36, 2, "#e8333c"); rect(16, 53, 36, 1, "#ff7a64");
    part(() => { rect(14, 61, 8, 2, SV[1]); rect(46, 61, 8, 2, SV[1]); });
    // レール
    part(() => {
      line(28, 32, 23, 47, SV[3], 2); line(40, 32, 45, 47, SV[3], 2);
    });
    const hit = t >= 18 && t < 22 ? 1 : 0;
    ball3(15 - hit, 35, 9, BL, 0.2);
    ball3(53 + hit, 35, 9, PU, -0.5);
    // 赤い球: 奥から押し出されて手前で弾み、また奥へ戻る
    let u;
    if (t < 18) u = ease(t, 0, 18);
    else if (t < 36) u = 1;
    else u = 1 - ease(t, 36, 47);
    const bounce = t >= 18 && t < 30 ? Math.round(Math.abs(Math.sin((t - 18) / 6 * Math.PI)) * (t < 24 ? 3 : 1)) : 0;
    const r = 6.5 + 4.5 * u;
    ball3(34, 24 + 19 * u - bounce, r, RD, (u - 1) * TAU);
    // 受け止め金具
    part(() => path([[21, 50], [25, 55], [43, 55], [47, 50]], SV[3], 2));
    if (t >= 18 && t < 25) {
      const d = t - 18;
      part(() => {
        line(21 - d, 45, 18 - d, 43, "#ffe45c"); line(47 + d, 45, 50 + d, 43, "#ffe45c");
      });
    }
    twinkle(t, 28, 30, 40, "#ffffff");
    twinkle(t, 6, 45, 12, "#dfe2ff");
  };
})();

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sport_bowling_ball_rack_16bit;
},
function(){
const cloth_french_breton_cap_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  let cur = main;
  function rgb(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x++; y++; // 余白を1px足して中央へ寄せる
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (c) cur[y * N + x] = rgb(c);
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let qx = cx + Math.cos(a0) * rx, qy = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      line(qx, qy, x, y, c, w);
      qx = x; qy = y;
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    temp.fill(0);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)));
  }
  function grad(x0, y0, x1, y1, ramp) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L + (((x + y) & 1) ? 0.04 : -0.04));
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function star(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    });
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 9) star(x, y, [1, 1, 2, 3, 3, 3, 2, 1, 1][k], c);
  }

  const art = (function () {
  const NV = ["#0e1234", "#19204e", "#26326e", "#384a92", "#5a70ba"];
  const GD = ["#8a5410", "#c8881c", "#f2bc34", "#ffe06a", "#fff6c4"];
  const VS = ["#0a0a1e", "#15163a", "#262a5a", "#454c88"];
  function button(x, y) {
    part(() => oval(x, y, 5, 5, ball(x, y, 5.5, 5.5, GD)));
    arc(x, y, 3.5, 3.5, 0, TAU, GD[1]);
    line(x, y - 2, x, y + 2, GD[0]); line(x - 1, y - 1, x + 1, y - 1, GD[0]);
    path([[x - 2, y + 1], [x - 1, y + 2], [x + 1, y + 2], [x + 2, y + 1]], GD[0]);
    px(x - 2, y - 2, W);
  }
  return function (t) {
    const bob = Math.round(wave(t, 48));
    // つば
    part(() => poly([[11, 44 + bob], [57, 44 + bob], [59, 50 + bob], [52, 56 + bob], [42, 59 + bob], [26, 59 + bob], [16, 56 + bob], [9, 50 + bob]], grad(24, 44, 34, 62, [VS[2], VS[2], VS[1], VS[0]])));
    path([[11, 51 + bob], [18, 55 + bob], [28, 57 + bob], [41, 57 + bob], [50, 55 + bob], [57, 51 + bob]], VS[3]);
    // 丸い頭
    part(() => poly([[34, 10 + bob], [47, 11 + bob], [57, 15 + bob], [63, 22 + bob], [61, 28 + bob], [55, 33 + bob], [56, 45 + bob], [46, 47 + bob], [22, 47 + bob], [12, 45 + bob], [13, 33 + bob], [7, 28 + bob], [5, 22 + bob], [11, 15 + bob], [21, 11 + bob]], ball(30, 28 + bob, 36, 27, NV)));
    path([[8, 24 + bob], [15, 31 + bob], [26, 34 + bob], [42, 34 + bob], [53, 31 + bob], [60, 24 + bob]], NV[0]);
    path([[10, 20 + bob], [15, 16 + bob], [23, 13 + bob], [32, 12 + bob]], NV[4]);
    path([[34, 11 + bob], [33, 18 + bob], [34, 33 + bob]], NV[1]);
    part(() => oval(34, 9 + bob, 3.5, 2, ball(34, 9 + bob, 4, 2.5, NV)));
    // 腰の帯
    part(() => poly([[13, 37 + bob], [24, 39 + bob], [44, 39 + bob], [55, 37 + bob], [56, 45 + bob], [44, 48 + bob], [24, 48 + bob], [12, 45 + bob]], tube(8, 62, [NV[0], NV[1], NV[2], NV[3]])));
    // 金の組紐
    for (let x = 15; x <= 53; x++) {
      const y = Math.round(42 + bob + 2.4 * (1 - ((x - 34) / 20) * ((x - 34) / 20)));
      const k = (x + 100) % 4;
      px(x, y - 2, K); px(x, y + 2, K);
      px(x, y - 1, k < 2 ? GD[3] : GD[1]); px(x, y, k === 0 || k === 3 ? GD[1] : GD[3]); px(x, y + 1, k < 2 ? GD[1] : GD[2]);
      const sx = 10 + t * 1.7;
      if (Math.abs(x - sx) < 2) { px(x, y - 1, W); px(x, y, GD[4]); }
    }
    button(13, 41 + bob); button(55, 41 + bob);
    // 正面の小さな錨章
    part(() => {
      rect(33, 19 + bob, 3, 11, GD[2]); rect(30, 21 + bob, 9, 2, GD[2]);
      arc(34, 25 + bob, 6, 6, 0.3, Math.PI - 0.3, GD[2], 2);
    });
    part(() => oval(34, 17 + bob, 2.5, 2.5, GD[3]));
    px(34, 17 + bob, NV[1]); line(33, 20 + bob, 33, 28 + bob, GD[4]);
    // つばの艶
    const g = -6 + t * 1.8;
    for (let y = 49; y <= 56; y++) {
      const x = Math.round(g - (y - 49) * 0.8);
      if (x > 13 && x < 52) { px(x, y + bob, "#8a94d0"); px(x + 1, y + bob, "#dfe6ff"); px(x + 2, y + bob, "#8a94d0"); }
    }
    twinkle(t, 14, 24, 42);
    twinkle(t, 32, 55, 39);
  };
})();

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cloth_french_breton_cap_16bit;
},
function(){
const drink_italian_bicerin_layer_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  let cur = main;
  function rgb(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x++; y++; // 余白を1px足して中央へ寄せる
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (c) cur[y * N + x] = rgb(c);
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let qx = cx + Math.cos(a0) * rx, qy = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      line(qx, qy, x, y, c, w);
      qx = x; qy = y;
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    temp.fill(0);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)));
  }
  function grad(x0, y0, x1, y1, ramp) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L + (((x + y) & 1) ? 0.04 : -0.04));
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function star(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    });
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 9) star(x, y, [1, 1, 2, 3, 3, 3, 2, 1, 1][k], c);
  }

  const art = (function () {
  const CH = ["#2a0f0c", "#431a12", "#60281a", "#7e3a22"];
  const CF = ["#6a3416", "#92501e", "#b8722c", "#d89848"];
  const CR = ["#d8c8b8", "#f0e4d2", "#fffaf0", "#ffffff"];
  return function (t) {
    // 受け皿
    part(() => oval(33, 57, 28, 6, grad(10, 50, 50, 66, ["#ffffff", "#e8eaf6", "#c8cce4", "#a4a8c8"])));
    oval(33, 56, 18, 3, "#b8bcdc"); arc(33, 57, 24, 4.5, 0.3, 2.8, "#d8a838");
    // 取っ手
    part(() => path([[47, 30], [55, 30], [59, 34], [59, 40], [55, 45], [47, 48]], "#cbe8f4", 4));
    path([[48, 29], [55, 29], [59, 34]], W);
    // グラス
    part(() => poly([[16, 24], [50, 24], [47, 52], [43, 57], [23, 57], [19, 52]], "#d8f2fa"));
    function layer(y0, y1, R) {
      for (let y = y0; y <= y1; y++) {
        const half = 15.5 - Math.max(0, y - 24) * 0.1 - Math.max(0, y - 50) * 0.5;
        for (let x = Math.ceil(33 - half); x <= 33 + half; x++) px(x, y, tube(17, 50, R)(x, y));
      }
    }
    layer(44, 53, CH);
    layer(34, 43, CF);
    layer(25, 33, CR);
    for (let x = 18; x <= 48; x++) {
      const a = Math.round(0.8 * wave(x + t / 2, 12)), b = Math.round(0.8 * wave(x - t / 2, 16));
      px(x, 34 + a, "#e8c08a"); px(x, 33 + a, CR[1]);
      px(x, 44 + b, CH[3]); px(x, 43 + b, "#a05a26");
    }
    // 生クリームの盛り
    part(() => {
      oval(33, 24, 16, 3.5, CR[2]);
      oval(27, 21, 7, 4, ball(27, 21, 9, 6, CR)); oval(39, 21, 7, 4, ball(39, 20, 9, 6, CR));
      oval(33, 19, 7, 4.5, ball(32, 18, 9, 7, CR));
    });
    path([[29, 19], [32, 21], [36, 20], [37, 17]], CR[0]);
    for (const [x, y] of [[27, 21], [34, 16], [40, 20], [31, 23], [37, 23]]) { px(x, y, "#5c2a18"); px(x + 1, y, "#8a4424"); }
    // グラスの縁と反射
    arc(33, 25, 17, 3, 0.1, Math.PI - 0.1, "#9fd4ea");
    const gl = Math.round(wave(t, 48) * 1);
    line(21 + gl, 29, 23 + gl, 50, "#ffffff", 2);
    line(25 + gl, 31, 25 + gl, 36, "#f4fcff");
    line(45, 28, 44, 48, "#a8dcee");
    rect(23, 55, 21, 2, "#a8dcee"); rect(25, 55, 8, 1, W);
    const sh = (t * 1.3) % 48;
    if (sh < 28) { px(20 + sh, 40, W); px(21 + sh, 39, W); px(19 + sh, 49, "#ffd8a0"); }
    // 湯気
    for (const [x, ph] of [[25, 0], [33, 16], [42, 32]]) {
      const u = ((t + ph) % 48) / 48;
      const base = 14 - u * 6, len = Math.round(3 + 4 * Math.sin(u * Math.PI));
      part(() => {
        for (let k = 0; k < len; k++) {
          const y = base - k + 1, q = x + Math.sin(y * 0.55 + ph) * 2;
          rect(q, y, k > 0 && k < len - 1 ? 3 : 2, 1, "#ffffff");
        }
      }, "#b4aed0");
    }
    twinkle(t, 20, 54, 20, "#ffe9a0");
  };
})();

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return drink_italian_bicerin_layer_16bit;
},
function(){
const toy_wooden_pretend_bakery_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  let cur = main;
  function rgb(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x++; y++; // 余白を1px足して中央へ寄せる
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (c) cur[y * N + x] = rgb(c);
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    temp.fill(0);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)));
  }
  function grad(x0, y0, x1, y1, ramp) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L + (((x + y) & 1) ? 0.04 : -0.04));
  }
  function ease(t, a, b) {
    const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return u * u * (3 - 2 * u);
  }
  function star(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    });
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 9) star(x, y, [1, 1, 2, 3, 3, 3, 2, 1, 1][k], c);
  }

  const art = (function () {
  const WD = ["#8a5a30", "#bc8650", "#dcae72", "#f4d29a", "#fff0c8"];
  const BR = ["#8a400e", "#bc6416", "#e28e2a", "#fcbc50", "#ffe296"];
  function croissant(x, y) {
    part(() => {
      oval(x - 6, y + 2, 2.5, 2, ball(x - 6, y + 1, 3, 3, BR));
      oval(x + 6, y + 2, 2.5, 2, ball(x + 6, y + 1, 3, 3, BR));
      oval(x - 3.5, y + 0.5, 3.5, 3.2, ball(x - 4, y, 4, 4, BR));
      oval(x + 3.5, y + 0.5, 3.5, 3.2, ball(x + 3, y, 4, 4, BR));
      oval(x, y - 0.5, 3.5, 4, ball(x, y - 1, 4, 4.5, BR));
    });
    line(x - 3, y - 2, x - 4, y + 3, BR[1]); line(x + 3, y - 2, x + 4, y + 3, BR[1]);
    px(x - 1, y - 3, BR[4]); px(x, y - 3, BR[4]);
  }
  return function (t) {
    // 日よけと柱
    part(() => { rect(7, 13, 3, 26, tube(7, 9, WD)); rect(40, 13, 3, 26, tube(40, 42, WD)); });
    part(() => {
      for (let x = 5; x <= 45; x++) {
        const stripe = Math.floor((x - 4) / 6) % 2;
        const low = 15 + Math.round(Math.sin(((x - 4) % 6 + 0.5) / 6 * Math.PI) * 3);
        for (let y = 7; y <= low; y++) {
          if (y < 9 && (x < 7 || x > 42)) continue;
          px(x, y, stripe ? (y < 10 ? "#ffffff" : y < 15 ? "#fff4e0" : "#e4d4c0") : (y < 10 ? "#ff9a80" : y < 15 ? "#ee4e46" : "#b42c3a"));
        }
      }
    });
    // ショーケース本体
    part(() => rect(5, 38, 43, 24, grad(10, 36, 40, 66, [WD[3], WD[2], WD[2], WD[1]])));
    part(() => { rect(8, 40, 37, 9, "#8a5a30"); rect(8, 51, 37, 9, "#8a5a30"); });
    rect(8, 40, 37, 2, "#6a4022"); rect(8, 51, 37, 2, "#6a4022");
    rect(8, 48, 37, 1, WD[4]); rect(8, 59, 37, 1, WD[4]);
    // 食パン
    part(() => { rect(11, 43, 11, 6, grad(11, 42, 20, 50, [BR[3], BR[2], BR[1]])); oval(13.5, 43, 3, 2, BR[3]); oval(19.5, 43, 3, 2, BR[2]); });
    rect(13, 44, 7, 4, "#fff0c4"); rect(13, 44, 7, 1, "#ffe0a0");
    // あんぱん
    for (const x of [29, 39]) {
      part(() => oval(x, 46, 5, 3.3, ball(x, 45, 5.5, 4.5, BR)));
      px(x, 44, K); px(x - 1, 43, W); px(x + 1, 44, "#fff0c4"); px(x, 45, "#fff0c4");
    }
    // 下段の丸パン
    for (const x of [14, 26, 38]) {
      part(() => oval(x, 56, 5, 3.3, ball(x, 55, 5.5, 4.5, BR)));
      line(x - 2, 55, x + 1, 54, BR[4]); line(x, 57, x + 2, 56, BR[1]);
    }
    part(() => rect(4, 35, 45, 3, tube(0, 60, [WD[2], WD[3], WD[4]])));
    part(() => { rect(7, 62, 5, 2, WD[1]); rect(41, 62, 5, 2, WD[1]); });
    // 上に並ぶ小さなパン
    part(() => oval(18, 31, 6, 3.5, ball(17, 30, 7, 5, BR)));
    for (let i = -3; i <= 3; i += 3) line(18 + i - 1, 29, 18 + i + 1, 31, BR[4]);
    // トングとクロワッサン
    const lift = Math.round(14 * (ease(t, 12, 22) - ease(t, 34, 44)));
    const open = t < 9 ? Math.abs(Math.cos(t * Math.PI / 6)) : ease(t, 44, 48); // ぱくぱく
    const cx = 51, cy = 45 - lift;
    part(() => poly([[41, 50], [61, 50], [59, 54], [43, 54]], grad(42, 49, 58, 56, [WD[4], WD[3], WD[2]])));
    croissant(cx, cy);
    const g = Math.round(3 * open);
    const ty = cy - 1;
    const TG = "#c8783c";
    part(() => {
      line(53, ty - 21, 44 - g, ty - 1, TG, 2);
      line(55, ty - 21, 59 + g, ty - 1, "#a85c28", 2);
    });
    line(52, ty - 20, 44 - g, ty - 2, "#f4b470");
    part(() => { oval(45 - g, ty + 1, 2, 3, "#e89c54"); oval(58 + g, ty + 1, 2, 3, "#c8783c"); });
    px(44 - g, ty - 1, "#ffe0b0");
    part(() => oval(54, ty - 22, 3, 3, ball(54, ty - 22, 3.5, 3.5, ["#6a6488", "#a9a6c4", "#e8e8f4"])));
    px(53, ty - 23, W);
    twinkle(t, 24, 58, 14, "#ffe66d");
  };
})();

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return toy_wooden_pretend_bakery_16bit;
},
function(){
const deco_japanese_kumiko_coaster_panel_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  let cur = main;
  function rgb(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x++; y++; // 余白を1px足して中央へ寄せる
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (c) cur[y * N + x] = rgb(c);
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    temp.fill(0);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function grad(x0, y0, x1, y1, ramp) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L + (((x + y) & 1) ? 0.04 : -0.04));
  }
  function star(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    });
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 9) star(x, y, [1, 1, 2, 3, 3, 3, 2, 1, 1][k], c);
  }

  const art = (function () {
  const WD = ["#9a6a3a", "#c89860", "#e8c48a", "#fbe2b2", "#fff6dc"];
  const inside = (x, y, r) => {
    const dx = Math.abs(x - 34), dy = Math.abs(y - 34);
    return dy <= r * 0.866 && dx + dy * 0.577 <= r;
  };
  // 麻の葉の格子を一度だけ計算する
  const S = 12.5, H = S * 0.866;
  const segs = [];
  for (let row = -3; row <= 2; row++) {
    for (let i = -4; i <= 4; i++) {
      const y0 = 34 + row * H, y1 = y0 + H;
      const o0 = ((row % 2) + 2) % 2 ? S / 2 : 0, o1 = o0 ? 0 : S / 2;
      const a = [34 + i * S + o0, y0], b = [a[0] + S, y0];
      const c = [34 + i * S + o1 + (o0 ? S : 0), y1], d = [c[0] - S, y1];
      for (const tri of [[a, b, c], [a, c, d]]) {
        const gx = (tri[0][0] + tri[1][0] + tri[2][0]) / 3, gy = (tri[0][1] + tri[1][1] + tri[2][1]) / 3;
        for (let k = 0; k < 3; k++) {
          segs.push([tri[k], tri[(k + 1) % 3], 0.75]);
          segs.push([tri[k], [gx, gy], 0.55]);
        }
      }
    }
  }
  const map = new Uint8Array(68 * 68);
  for (let y = 8; y < 61; y++) {
    for (let x = 4; x < 65; x++) {
      if (!inside(x, y, 26)) continue;
      for (const [p, q, w] of segs) {
        const vx = q[0] - p[0], vy = q[1] - p[1];
        const u = Math.max(0, Math.min(1, ((x - p[0]) * vx + (y - p[1]) * vy) / (vx * vx + vy * vy)));
        if (Math.hypot(x - p[0] - u * vx, y - p[1] - u * vy) <= w) { map[y * 68 + x] = w > 0.6 ? 2 : 1; break; }
      }
    }
  }
  const hex = r => [[34 - r, 34], [34 - r / 2, 34 - r * 0.866], [34 + r / 2, 34 - r * 0.866], [34 + r, 34], [34 + r / 2, 34 + r * 0.866], [34 - r / 2, 34 + r * 0.866]];
  return function (t) {
    part(() => poly(hex(30), grad(14, 6, 50, 62, [WD[3], WD[2], WD[2], WD[1], WD[0]])));
    part(() => poly(hex(26), "#e8607a"), "#5a2a1c");
    const g = -18 + t * 2.4;
    for (let y = 9; y < 60; y++) {
      for (let x = 6; x < 63; x++) {
        if (!inside(x, y, 25)) continue;
        const d = x + (y - 34) * 0.7 - g;
        const lit = d >= 0 && d < 7;
        const r = Math.hypot(x - 34, y - 34);
        const m = map[y * 68 + x];
        if (m) {
          let c = m === 2 ? (lit ? W : y < 30 ? WD[4] : WD[3]) : (lit ? WD[4] : y < 34 ? WD[3] : WD[2]);
          px(x, y, c);
        } else {
          const shade = map[(y - 1) * 68 + x] || map[y * 68 + x - 1];
          let c = r < 12 ? "#ff8fa2" : r < 20 ? "#ee6a84" : "#d04a6c";
          if (shade) c = "#a02c50";
          else if ((x * 7 + y * 13) % 19 === 0) c = "#ffc2cc";
          if (lit && !shade) c = "#ffb6c2";
          px(x, y, c);
        }
      }
    }
    // 枠の面取りと木目
    const o = hex(29), inn = hex(27);
    for (let i = 0; i < 6; i++) {
      const a = o[i], b = o[(i + 1) % 6];
      line(a[0], a[1], b[0], b[1], i < 3 ? WD[4] : WD[1]);
      line(inn[i][0], inn[i][1], inn[(i + 1) % 6][0], inn[(i + 1) % 6][1], i < 3 ? WD[0] : WD[3]);
      line(a[0], a[1], inn[i][0], inn[i][1], WD[0]);
    }
    part(() => oval(34, 34, 3, 3, ball(34, 34, 3.5, 3.5, ["#c89860", "#fbe2b2", "#fff6dc"])), "#5a2a1c");
    px(34, 34, "#e8607a");
    twinkle(t, 10, 20, 12);
    twinkle(t, 34, 49, 56);
  };
})();

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return deco_japanese_kumiko_coaster_panel_16bit;
},
function(){
const mat_raw_gum_arabic_tears_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  let cur = main;
  function rgb(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x++; y++; // 余白を1px足して中央へ寄せる
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (c) cur[y * N + x] = rgb(c);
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
    let qx = cx + Math.cos(a0) * rx, qy = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      line(qx, qy, x, y, c, w);
      qx = x; qy = y;
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    temp.fill(0);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function grad(x0, y0, x1, y1, ramp) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L + (((x + y) & 1) ? 0.04 : -0.04));
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function star(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    });
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 9) star(x, y, [1, 1, 2, 3, 3, 3, 2, 1, 1][k], c);
  }

  const art = (function () {
  const R = [
    ["#8a3406", "#bc5a0a", "#e88a14", "#ffb632", "#ffe07a"],
    ["#a85a0a", "#d88a16", "#f8b42a", "#ffd85a", "#fff2ae"],
    ["#742004", "#a63a06", "#d4600e", "#f48e22", "#ffc25a"]
  ];
  // [x, y, rx, ry, 色, 傾き] 奥から手前へ
  const G = [
    [34, 17, 9, 8.5, 1], [23, 26, 9.5, 8.5, 0], [45, 25, 9, 9, 2], [33, 31, 10, 9.5, 1],
    [15, 37, 9, 8.5, 2], [53, 37, 9, 8.5, 0], [25, 43, 10, 9, 1], [43, 42, 10.5, 9.5, 0],
    [12, 51, 8, 7, 1], [56, 51, 7.5, 7, 2], [34, 52, 10, 8, 2], [20, 54, 7.5, 6.5, 0], [47, 54, 8, 7, 1]
  ];
  return function (t) {
    part(() => oval(34, 57, 28, 6, grad(10, 50, 50, 66, ["#f6f0e2", "#e2d8c4", "#c4b8a8"])));
    G.forEach(([x, y, rx, ry, ci], i) => {
      const c = R[ci];
      part(() => oval(x, y, rx, ry, ball(x, y, rx + 0.5, ry + 0.5, c)), "#4a1a08");
      // 右下へ抜ける屈折光
      const glow = 0.5 + 0.5 * wave(t, 48, -i * 0.8);
      arc(x, y, rx - 2.5, ry - 2.5, 0.25, 1.35, c[4], glow > 0.55 ? 2 : 1);
      if (glow > 0.8) px(x + rx * 0.3, y + ry * 0.3, "#fffad8");
      oval(x - rx * 0.4, y - ry * 0.42, 1.6, 1.3, "#fff6d0");
      px(x - rx * 0.4, y - ry * 0.42, W);
      px(x + rx * 0.15, y - ry * 0.55, c[4]);
      if (i % 3 === 0) { px(x + 2, y + 1, c[1]); px(x + 3, y, c[3]); }
    });
    // こぼれた小粒
    for (const [x, y, ci] of [[8, 60, 1], [60, 60, 0]]) {
      part(() => oval(x, y, 3, 2.5, ball(x, y, 3.5, 3, R[ci])), "#4a1a08");
      px(x - 1, y - 1, W);
    }
    twinkle(t, 0, 19, 22);
    twinkle(t, 12, 49, 20);
    twinkle(t, 24, 39, 47);
    twinkle(t, 36, 29, 13);
    twinkle(t, 30, 57, 32);
    for (let i = 0; i < 4; i++) {
      const u = ((t + i * 12) % 48) / 48;
      const x = [8, 58, 13, 55][i], y = 30 - u * 20;
      if (u > 0.1 && u < 0.85) part(() => px(x, y, "#ffe27a"), "#b8660c");
    }
  };
})();

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mat_raw_gum_arabic_tears_16bit;
}
]);
