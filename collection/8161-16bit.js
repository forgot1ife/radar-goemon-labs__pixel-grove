window.pixelBatch("8161-16bit",[
function(){
const origami_crane_haori_16bit = (() => {
  const N = 68, T = 48, K = "#251728", W = "#fffefd", PI = Math.PI, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), cache = {};
  let cur = main;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = col(c);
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
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  function pick(r, l) { return r[Math.max(0, Math.min(r.length - 1, Math.floor(l * r.length)))]; }
  function wave(f, k = 1, ph = 0) { return Math.sin(f / T * TAU * k + ph); }
  function spark(x, y, r, c = "#ffe45c", edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(f, at, x, y, c, edge) {
    const t = (f - at + T) % T;
    if (t < 8) spark(x, y, [1, 1, 2, 3, 3, 2, 1, 1][t], c, edge);
  }

  const AI = ["#0e1438", "#18235a", "#253682", "#354ea4", "#5876c8", "#8ea8e8"];
  const KIN = ["#8a5a10", "#c89020", "#f2c440", "#ffe880"];
  const CRANE = [
    ".....W.....",
    ".....WW....",
    "WW...WWS..W",
    ".W...WWS.WW",
    ".WW.WWSSWW.",
    "..WWWWSWW..",
    "...SWWWW...",
    "....SSS...."];
  const MINI = [
    "..W....",
    "WWWS..W",
    ".WWWWWS",
    "..SWW.."];
  function art(f) {
    const s = Math.round(wave(f, 1) * 2), s2 = Math.round(wave(f, 1, -0.9) * 2);
    const glow = wave(f, 2) > 0.2;
    const crane = (x0, y0, rows, flip) => {
      part(() => rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const c = row[flip ? row.length - 1 - i : i];
          if (c === "W") px(x0 + i, y0 + j, glow ? "#fffff4" : "#eef2ff");
          else if (c === "S") px(x0 + i, y0 + j, glow ? "#ffe9a0" : "#aab8e4");
        }
      }), "#0a0e28");
    };
    const fold = (x, y) => Math.sin(x * 0.55 + Math.sin(y * 0.12) * 2) * 0.1;
    const fabric = base => (x, y) => pick(AI, base - (x - 34) / 120 - (y - 30) / 130 + fold(x, y));
    for (const side of [-1, 1]) {
      const q = side < 0 ? s : s2, X = v => 34 + side * v;
      const sleeve = [[X(10), 11], [X(22), 14], [X(26), 19], [X(26) + q, 44], [X(24) + q, 46], [X(14) + q, 45], [X(13), 24]];
      part(() => poly(sleeve, fabric(side < 0 ? 0.52 : 0.38)));
      path([[X(25) + q, 43], [X(15) + q, 43]], KIN[1]);
      path([[X(25) + q * 0.9, 41], [X(16) + q * 0.9, 41]], "#c0283c");
      const bx = Math.round(X(19) + q * 0.8);
      part(() => { rect(bx - 6, 36, 9, 2, KIN[2]); rect(bx - 2, 38, 9, 2, KIN[1]); }, null);
      path([[bx - 5, 36], [bx + 1, 36]], KIN[3]);
      crane(Math.round(X(19) + q * 0.6 - 3), 24, MINI, side > 0);
    }
    part(() => poly([[25, 9], [43, 9], [48, 15], [49, 36], [52 + s2, 60], [43 + s, 62], [34, 61], [25 + s2, 62], [16 + s, 60], [19, 36], [20, 15]], fabric(0.46)));
    path([[21, 18], [24, 28]], AI[0]); path([[47, 18], [44, 28]], AI[0]);
    part(() => poly([[28, 9], [40, 9], [35, 30], [36, 62], [32, 62], [33, 30]], (x, y) => y < 18 ? (x < 34 ? "#ffffff" : "#d0d8f0") : pick(["#1a0c30", "#321850", "#4c2870"], 0.9 - (y - 18) / 46)));
    path([[31, 10], [34, 18], [37, 10]], "#c0283c");
    for (const side of [-1, 1]) {
      const X = v => 34 + side * v;
      part(() => poly([[X(5), 8], [X(9), 9], [X(5), 30], [X(4), 61], [X(1), 61], [X(1), 30]], x => side < 0 ? (x < 31 ? "#fff8dc" : "#e8c870") : (x > 37 ? "#d0a848" : "#f4dc90")));
    }
    for (const side of [-1, 1]) {
      const q = side < 0 ? s : s2;
      const cx = Math.round(34 + side * 10.5 + q * 0.7);
      part(() => { rect(cx - 6, 44, 9, 2, KIN[2]); rect(cx - 2, 46, 8, 2, KIN[1]); }, null);
      path([[cx - 5, 44], [cx + 1, 44]], KIN[3]);
      crane(cx - 5, 50, CRANE, side > 0);
      for (let k = 0; k < 4; k++) px(cx - 5 + k * 3, 59 + (k & 1), KIN[k & 1 ? 2 : 3]);
    }
    oval(34, 31, 2, 2, KIN[2]); px(33, 30, KIN[3]);
    part(() => {
      path([[33, 33], [32 + s * 0.4, 37], [31 + s, 40]], W);
      path([[35, 33], [36 + s * 0.4, 37], [36 + s, 40]], W);
      rect(30 + s, 40, 2, 3, KIN[2]); rect(36 + s, 40, 2, 3, KIN[2]);
    }, "#0a0e28");
    twinkle(f, 2, 19 + s, 52, "#fff0a0");
    twinkle(f, 18, 50 + s2, 55, "#fff0a0");
    twinkle(f, 34, 14, 26, "#aac8ff");
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % T) + T) % T);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return origami_crane_haori_16bit;
},
function(){
const black_bat_flower_16bit = (() => {
  const N = 68, T = 48, K = "#251728", W = "#fffefd", PI = Math.PI, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), cache = {};
  let cur = main;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = col(c);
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
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function curve(a, b, c, n = 10) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  function pick(r, l) { return r[Math.max(0, Math.min(r.length - 1, Math.floor(l * r.length)))]; }
  function ball(cx, cy, rx, ry, r) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function grad(x0, y0, x1, y1, r) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(r, ((x - x0) * dx + (y - y0) * dy) / L + (((x + y) & 1) - 0.5) * 0.08);
  }
  function rot(p, cx, cy, a) {
    const s = Math.sin(a), c = Math.cos(a);
    return p.map(q => [cx + q[0] * c - q[1] * s, cy + q[0] * s + q[1] * c]);
  }
  function wave(f, k = 1, ph = 0) { return Math.sin(f / T * TAU * k + ph); }
  function spark(x, y, r, c = "#ffe45c", edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }

  const BAT = ["#140820", "#261038", "#3c1a58", "#59287a", "#7e42a0", "#ac72c8"];
  const STEM = ["#16361e", "#285428", "#467a30", "#76a840"];
  function art(f) {
    const flap = wave(f, 2), sw = k => wave(f, 1, k);
    part(() => path(curve([33, 24], [30, 44], [33, 61], 16), STEM[2], 3));
    path(curve([32, 24], [29, 44], [32, 61], 16), STEM[3]);
    const whisk = (k, ex, ey, cx, cy, front) => {
      const s = sw(k * 0.7) * 2.6, sx = 33 + (k % 5) - 2, sy = 28 + (k % 3);
      const p = curve([sx, sy], [cx + s * 0.4, cy], [ex + s, ey + sw(k * 1.3 + 1)], 22);
      path(p.map(q => [q[0] + 1, q[1]]), front ? "#2c1040" : "#1c0a2c");
      path(p, front ? "#a866b4" : "#70407e");
      const t = p[p.length - 1];
      px(t[0], t[1], front ? "#e4b0e0" : "#a866b4");
    };
    [[9, 48, 13, 27], [13, 58, 15, 31], [17, 52, 22, 30], [20, 62, 24, 34], [59, 46, 54, 27], [55, 57, 53, 32], [51, 51, 46, 30], [46, 62, 45, 36], [26, 56, 27, 36], [40, 57, 40, 34]]
      .forEach((q, k) => whisk(k, q[0], q[1], q[2], q[3], false));
    for (const side of [-1, 1]) {
      const tip = sw(side) * 1.5;
      part(() => poly(rot([[0, 4], [-5, -5], [-4, -13], [0, -17], [5, -12], [5, -4]], 34 + side * 6, 22, side * 0.35 + tip * 0.04),
        grad(28 + side * 6, 4, 42 + side * 6, 24, [BAT[4], BAT[3], BAT[2], BAT[1]])));
      path([[34 + side * 6, 22], [34 + side * 10 + tip, 9]], BAT[5]);
    }
    for (const side of [-1, 1]) {
      const X = (d, y) => [34 + side * d, y + flap * 3.4 * Math.pow(d / 28, 1.4)];
      const wing = [X(0, 17), X(6, 13), X(14, 8), X(22, 9), X(29, 13), X(25, 16), X(29, 22), X(23, 23), X(25, 31), X(18, 29), X(17, 36), X(11, 30), X(5, 32), X(0, 28)];
      part(() => poly(wing, (x, y) => {
        const d = Math.abs(x - 34), yy = y - flap * 3.4 * Math.pow(d / 28, 1.4);
        let l = 0.68 - d / 70 - (yy - 8) / 46 + (side < 0 ? 0.14 : 0);
        l += Math.sin(Math.atan2(yy - 22, d + 1) * 9) * 0.12;
        return pick(BAT, l);
      }));
      for (const [d, y] of [[28, 13], [27, 22], [23, 30], [16, 34], [21, 10]]) path(curve(X(2, 22), X(d * 0.55, y * 0.5 + 8), X(d, y), 12), BAT[4]);
      path([X(3, 17), X(9, 12), X(15, 10), X(21, 10)], BAT[5]);
    }
    for (const [x, y, k] of [[27, 29, 0], [41, 29, 1], [30, 35, 2], [38, 35, 3], [34, 31, 4]]) {
      const dx = Math.round(sw(k) * 1.2);
      path([[34, 23], [x + dx, y - 2]], STEM[2], 2);
      part(() => oval(x + dx, y, 3, 3.5, ball(x + dx, y, 4, 4.5, ["#1c0820", "#3a1038", "#621c52", "#8c3068", "#c45c8c"])));
      px(x + dx - 1, y - 2, "#e89cc0"); px(x + dx, y + 1, "#e8d860"); px(x + dx - 1, y + 2, STEM[3]);
    }
    part(() => oval(34, 22, 3, 3, ball(34, 22, 4, 4, STEM)));
    [[14, 45, 17, 29], [52, 43, 50, 28], [30, 62, 24, 46], [39, 60, 45, 47], [23, 46, 26, 34], [44, 49, 42, 34]]
      .forEach((q, k) => whisk(k + 10, q[0], q[1], q[2], q[3], true));
    for (let k = 0; k < 4; k++) {
      const p = (f + k * 12) % 48;
      if (p < 12) spark([9, 57, 15, 52][k], [34, 36, 12, 8][k], [1, 1, 2, 2, 3, 3, 3, 2, 2, 1, 1, 1][p], "#c890ff", BAT[1]);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % T) + T) % T);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return black_bat_flower_16bit;
},
function(){
const mon_thimble_sewing_gnome_16bit = (() => {
  const N = 68, T = 48, K = "#251728", W = "#fffefd", PI = Math.PI, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), cache = {};
  let cur = main;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = col(c);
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
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function curve(a, b, c, n = 10) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  function pick(r, l) { return r[Math.max(0, Math.min(r.length - 1, Math.floor(l * r.length)))]; }
  function ball(cx, cy, rx, ry, r) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, r) {
    return x => pick(r, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)));
  }
  function htube(y0, y1, r) { const t = tube(y0, y1, r); return (x, y) => t(y); }
  function grad(x0, y0, x1, y1, r) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(r, ((x - x0) * dx + (y - y0) * dy) / L + (((x + y) & 1) - 0.5) * 0.08);
  }
  function wave(f, k = 1, ph = 0) { return Math.sin(f / T * TAU * k + ph); }
  function spark(x, y, r, c = "#ffe45c", edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(f, at, x, y, c, edge) {
    const t = (f - at + T) % T;
    if (t < 8) spark(x, y, [1, 1, 2, 3, 3, 2, 1, 1][t], c, edge);
  }

  const TIN = ["#3e465c", "#606a84", "#8a94ac", "#b6c0d2", "#e0e6f0", "#ffffff"];
  const THR = ["#6a0c1c", "#a4162a", "#d82c38", "#ff5c54", "#ffa090"];
  const SKIN = ["#c87248", "#e89c70", "#ffc69a", "#ffe2c4"];
  function art(f) {
    const hop = [0, -1, -2, -3, -2, -1, 0, 1, 0, 0, 0, 0][Math.floor(f / 2) % 12];
    const br = wave(f, 2) > 0 ? 1 : 0;
    const tail = [];
    for (let i = 0; i <= 20; i++) tail.push([24 - i * 0.9, 45 + i * 0.5 + Math.sin(i * 0.5 - f * TAU / 16) * (0.5 + i * 0.16)]);
    part(() => path(tail, THR[2], 2));
    path(tail.slice(0, 16), THR[3]);
    const fl = Math.round(wave(f, 2) * 2);
    part(() => poly([[22, 39], [46, 39], [50, 50], [52, 58], [44, 56], [34, 59], [24, 56], [13 + fl, 59], [17, 49]], (x, y) => {
      const row = (y + Math.round(Math.sin(x * 0.2) * 2)) % 3;
      let l = 0.66 - (x - 34) / 60 - (y - 40) / 70;
      if (row === 0) l -= 0.26; else if (row === 1) l += 0.16;
      return pick(THR, l);
    }));
    for (const x of [26, 37]) {
      part(() => rect(x + 1, 53, 4, 5, "#4a5890"));
      part(() => poly([[x, 55], [x + 6, 55], [x + 9, 58], [x + 9, 61], [x - 1, 61], [x - 1, 57]], htube(54, 66, ["#3a1c10", "#6a3820", "#98582c", "#c88448"])));
      px(x + 1, 56, "#e0a860");
    }
    part(() => poly([[27, 41], [41, 41], [44, 55], [24, 55]], grad(22, 38, 44, 58, ["#8ce0b8", "#4cbc94", "#2c9078", "#1c6460"])));
    path([[26, 50], [42, 50]], "#6a3820", 2);
    rect(32, 49, 4, 4, "#f2c440"); rect(33, 50, 2, 2, "#8a5a10");
    part(() => { oval(34, 34 + br * 0.3, 11, 9, ball(34, 34, 13, 11, [SKIN[0], SKIN[1], SKIN[2], SKIN[2], SKIN[3]])); });
    part(() => { poly([[22, 27], [27, 28], [25, 35], [22, 37]], "#8c4820"); poly([[46, 27], [41, 28], [44, 35], [47, 37]], "#6c3418"); });
    const blink = f % 48 > 44;
    for (const x of [28, 37]) {
      if (blink) rect(x, 35, 4, 1, K);
      else { rect(x + 1, 32, 2, 6, K); rect(x, 33, 4, 4, K); rect(x + 1, 33, 1, 2, W); px(x + 2, 36, "#8ca8e0"); }
    }
    rect(25, 38, 3, 2, "#ff8c90"); rect(41, 38, 3, 2, "#ff8c90");
    px(34, 37, SKIN[0]);
    path([[32, 40], [33, 41], [35, 41], [36, 40]], "#80281c");
    const hy = hop;
    part(() => poly([[22, 30 + hy], [24, 16 + hy], [26, 10 + hy], [30, 7 + hy], [38, 7 + hy], [42, 10 + hy], [44, 16 + hy], [46, 30 + hy]], (x, y) => {
      const v = y - hy, r = Math.floor(v / 3), ox = (x + (r & 1) * 2) % 4;
      let l = 0.72 - (x - 29) / 30;
      if (x >= 27 && x <= 29) l = 0.95;
      if (v < 27 && v % 3 === 1 && ox === 1) l -= 0.34;
      else if (v < 27 && v % 3 === 2 && ox === 1) l += 0.26;
      return pick(TIN, l);
    }));
    part(() => poly([[21, 27 + hy], [47, 27 + hy], [48, 31 + hy], [20, 31 + hy]], tube(19, 50, TIN)));
    path([[21, 28 + hy], [46, 28 + hy]], TIN[5]);
    path([[22, 30 + hy], [46, 30 + hy]], TIN[1]);
    const nd = Math.round(wave(f, 2, 1));
    part(() => path([[56, 7 + nd], [52, 59 + nd]], TIN[3], 3));
    path([[55, 8 + nd], [51, 57 + nd]], TIN[5]);
    path([[55, 9 + nd], [55, 14 + nd]], K);
    part(() => path(curve([55, 12 + nd], [65, 22 + nd], [58, 32], 14).concat(curve([58, 32], [52, 40], [55, 47 + nd], 10)), THR[3]), THR[0]);
    part(() => path([[42, 43], [48, 46], [52, 43 + nd]], "#4cbc94", 4));
    part(() => oval(53, 43 + nd, 3, 3, ball(53, 43 + nd, 4, 4, SKIN)));
    path([[52, 42 + nd], [55, 43 + nd]], SKIN[0]);
    part(() => path([[27, 43], [22, 47], [23, 50]], "#3ca884", 4));
    part(() => oval(23, 51, 2.6, 2.6, ball(23, 51, 3.5, 3.5, SKIN)));
    twinkle(f, 12, 28, 11 + hy, "#aac8ff");
    twinkle(f, 34, 56, 9 + nd, "#ffe45c");
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % T) + T) % T);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mon_thimble_sewing_gnome_16bit;
},
function(){
const rugby_kicking_tee_red_16bit = (() => {
  const N = 68, T = 48, K = "#251728", W = "#fffefd", PI = Math.PI, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), cache = {};
  let cur = main;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = col(c);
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
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function curve(a, b, c, n = 10) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  function pick(r, l) { return r[Math.max(0, Math.min(r.length - 1, Math.floor(l * r.length)))]; }
  function tube(x0, x1, r) {
    return x => pick(r, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)));
  }
  function htube(y0, y1, r) { const t = tube(y0, y1, r); return (x, y) => t(y); }
  function wave(f, k = 1, ph = 0) { return Math.sin(f / T * TAU * k + ph); }

  const TEE = ["#5c0a14", "#96121e", "#cc1f26", "#f24434", "#ff8a6c"];
  const LEATHER = ["#3a1a10", "#5e2c16", "#86421e", "#ad5c2a", "#d07e3c", "#eea85c"];
  const TURF = ["#14421e", "#1f6428", "#338a2c", "#56b032", "#9cda48"];
  function art(f) {
    const a = 0.36 + wave(f, 3) * 0.045 + wave(f, 1) * 0.02;
    part(() => oval(34, 56, 28, 6, (x, y) => {
      const n = (x * 5 + y * 11) % 13;
      return pick(TURF, 0.66 - (y - 52) / 16 - (x - 34) / 130 + (n < 2 ? 0.2 : n > 10 ? -0.18 : 0));
    }));
    const blades = front => {
      for (let k = 0; k < 17; k++) {
        const x = 8 + k * 3.3, edge = Math.sqrt(Math.max(0, 1 - Math.pow((x - 34) / 28, 2)));
        const y = front ? 56 + 5 * edge : 56 - 5 * edge;
        if (front && (k % 2)) continue;
        const s = Math.round(wave(f, 2, x * 0.12) * 1.6), h = front ? 4 : 4 + (k % 3);
        part(() => { path([[x, y], [x + s, y - h]], TURF[3]); px(x + 1, y, TURF[2]); px(x + 1, y - 1, TURF[3]); }, TURF[0]);
        px(x + s, y - h, TURF[4]);
      }
    };
    blades(false);
    part(() => oval(34, 52, 15, 4, htube(46, 60, TEE)));
    const prong = (x, tx, ty, by, shade) => part(() => {
      poly([[x - 4, by], [tx - 1, ty], [tx + 1, ty], [x + 4, by]], (i, j) => pick(TEE, shade - (i - x) / 14 - (j - ty) / 60));
    });
    prong(24, 22, 39, 53, 0.45);
    prong(45, 48, 40, 53, 0.34);
    const cx = 34 + Math.sin(a) * 21 - 7, cy = 48 - Math.cos(a) * 21;
    const sn = Math.sin(a), cs = Math.cos(a);
    const ball2 = (x, y) => {
      const dx = x - cx, dy = y - cy, u = dx * cs + dy * sn, v = -dx * sn + dy * cs;
      const nu = u / 14.2, nv = v / 21.5, d = nu * nu + nv * nv;
      if (d > 1) return null;
      const lit = 0.12 + 0.86 * Math.max(0, -0.46 * (nu * cs - nv * sn) - 0.56 * (nu * sn + nv * cs) + 0.68 * Math.sqrt(1 - d));
      const bow = v / 21.5, seam = u - 3.5 * (1 - bow * bow);
      if (Math.abs(v) > 13.5 && Math.abs(v) < 16.8) return lit > 0.55 ? "#fffaf0" : lit > 0.3 ? "#e0d4c0" : "#a89a8c";
      if (Math.abs(v) < 8 && Math.abs(seam) < 3 && (Math.round(v + 40) % 3 === 0)) return "#fff6e0";
      if (Math.abs(seam) < 0.6) return Math.abs(v) < 8 ? "#f0e0c0" : LEATHER[0];
      if (Math.abs(seam - 1.3) < 0.6) return pick(LEATHER, lit + 0.2);
      return pick(LEATHER, lit + (((x * 3 + y * 5) % 7 === 0) ? -0.1 : 0));
    };
    part(() => {
      for (let y = Math.floor(cy - 24); y <= cy + 24; y++) for (let x = Math.floor(cx - 20); x <= cx + 20; x++) px(x, y, ball2);
    });
    path(curve([cx - 9, cy - 6], [cx - 8, cy - 13], [cx - 2, cy - 17], 8), LEATHER[5]);
    prong(28, 25, 45, 55, 0.82);
    prong(41, 44, 45, 55, 0.66);
    part(() => poly([[20, 53], [48, 53], [46, 57], [22, 57]], htube(50, 60, TEE)));
    path([[22, 54], [44, 54]], TEE[4]);
    blades(true);
    if (f % 24 < 8) {
      const d = Math.floor(f % 24 / 3);
      for (const [x, y, dx, dy] of [[14, 22, -1, 0], [15, 30, -1, 1], [56, 16, 1, -1], [57, 25, 1, 0]]) {
        part(() => path([[x + dx * d, y + dy * d], [x + dx * (d + 2), y + dy * (d + 2)]], "#fffdf0"), "#5a6c9c");
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % T) + T) % T);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return rugby_kicking_tee_red_16bit;
},
function(){
const swiss_edelweiss_shirt_16bit = (() => {
  const N = 68, T = 48, K = "#251728", W = "#fffefd", PI = Math.PI, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), cache = {};
  let cur = main;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = col(c);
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
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function curve(a, b, c, n = 10) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  function pick(r, l) { return r[Math.max(0, Math.min(r.length - 1, Math.floor(l * r.length)))]; }
  function grad(x0, y0, x1, y1, r) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(r, ((x - x0) * dx + (y - y0) * dy) / L + (((x + y) & 1) - 0.5) * 0.08);
  }
  function wave(f, k = 1, ph = 0) { return Math.sin(f / T * TAU * k + ph); }

  const SKY = ["#2e5890", "#4880ba", "#68a8da", "#90caf0", "#bce4fc", "#e4f6ff"];
  function art(f) {
    const s = Math.round(wave(f, 2) * 2), s2 = Math.round(wave(f, 2, -1) * 2), hem = wave(f, 2, -1.6);
    const cloth = base => (x, y) => pick(SKY, base - (x - 34) / 110 - (y - 30) / 140 + Math.sin(x * 0.5 + Math.sin(y * 0.11 - f * TAU / 24) * 2) * 0.09);
    const flower = (x, y) => {
      x = Math.round(x); y = Math.round(y);
      rect(x - 1, y - 1, 3, 3, W);
      px(x - 2, y, W); px(x + 2, y, W); px(x, y - 2, W); px(x, y + 2, W);
      px(x - 2, y - 2, "#dce8fc"); px(x + 2, y - 2, "#dce8fc"); px(x - 2, y + 2, "#dce8fc"); px(x + 2, y + 2, "#dce8fc");
      px(x, y, "#ffc820"); px(x + 1, y + 1, "#3c6498");
    };
    for (const side of [-1, 1]) {
      const q = side < 0 ? s : s2, X = v => 34 + side * v;
      part(() => poly([[X(9), 11], [X(18), 15], [X(22), 24], [X(26) + q, 46], [X(17) + q, 50], [X(14), 27], [X(11), 22]], cloth(side < 0 ? 0.7 : 0.54)));
      path([[X(15), 24], [X(18), 29]], SKY[1]);
      path([[X(17) + q * 0.5, 34], [X(21) + q * 0.5, 37]], SKY[1]);
      part(() => poly([[X(17) + q, 45], [X(26) + q, 42], [X(27) + q, 48], [X(19) + q, 51]], cloth(side < 0 ? 0.92 : 0.8)));
      path([[X(18) + q, 46], [X(25) + q, 44]], "#c0344c");
      px(X(22) + q, 47, "#8a5020");
      flower(X(17) + q * 0.2, 22);
      flower(X(19) + q * 0.6, 34);
    }
    part(() => poly([[25, 10], [43, 10], [50, 14], [47, 28], [48 + hem, 44], [50 + hem * 2, 59], [42 + hem, 62], [34, 60], [26 + hem, 62], [18 + hem * 2, 59], [20 + hem, 44], [21, 28], [18, 14]], cloth(0.72)));
    path([[21, 17], [23, 28]], SKY[1]); path([[47, 17], [45, 28]], SKY[1]);
    path(curve([23, 44], [28, 50], [24 + hem, 58], 8), SKY[1]);
    path(curve([45, 44], [40, 50], [44 + hem, 58], 8), SKY[1]);
    for (const [x, y] of [[25, 22], [26, 34], [42, 34], [25 + hem, 46], [43 + hem, 46], [29 + hem, 56], [40 + hem, 55], [20 + hem * 2, 54], [48 + hem * 2, 54]]) flower(x, y);
    part(() => rect(31, 14, 6, 46, x => x === 31 ? SKY[5] : x > 34 ? SKY[3] : SKY[4]), SKY[1]);
    for (const y of [21, 30, 39, 48, 56]) {
      part(() => rect(33, y, 3, 3, "#c88c48"), "#5c3418");
      px(33, y, "#ffe0a8"); px(34, y + 1, "#5c3418");
    }
    part(() => poly([[39, 21], [46, 21], [46, 28], [42, 30], [39, 28]], cloth(0.8)), SKY[1]);
    path([[39, 23], [46, 23]], "#c0344c"); flower(43, 26);
    part(() => oval(34, 11, 8, 3, "#24446c"));
    for (const side of [-1, 1]) {
      const X = v => 34 + side * v;
      part(() => poly([[X(0), 13], [X(5), 7], [X(10), 9], [X(12), 16], [X(7), 15], [X(4), 21]], side < 0 ? grad(20, 8, 34, 20, ["#ffffff", "#ffffff", "#dcecff"]) : "#d4e6fc"), "#24446c");
      path([[X(4), 18], [X(9), 12]], "#c0344c");
    }
    px(34, 14, "#8a5020");
    for (let k = 0; k < 3; k++) {
      const p = (f + k * 16) % 48;
      const x = 6 + p * 0.3 + k * 2, y = 54 - k * 17 + Math.sin(p * TAU / 24) * 2;
      if (p < 30) part(() => path(curve([x, y], [x + 3, y - 2], [x + 6, y], 6), "#ffffff"), "#7ca4d8");
    }
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % T) + T) % T);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return swiss_edelweiss_shirt_16bit;
},
function(){
const korean_omija_berry_tea_16bit = (() => {
  const N = 68, T = 48, K = "#251728", W = "#fffefd", PI = Math.PI, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), cache = {};
  let cur = main;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = col(c);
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
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  function pick(r, l) { return r[Math.max(0, Math.min(r.length - 1, Math.floor(l * r.length)))]; }
  function ball(cx, cy, rx, ry, r) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, r) {
    return x => pick(r, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)));
  }
  function htube(y0, y1, r) { const t = tube(y0, y1, r); return (x, y) => t(y); }
  function grad(x0, y0, x1, y1, r) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(r, ((x - x0) * dx + (y - y0) * dy) / L + (((x + y) & 1) - 0.5) * 0.08);
  }
  function rot(p, cx, cy, a) {
    const s = Math.sin(a), c = Math.cos(a);
    return p.map(q => [cx + q[0] * c - q[1] * s, cy + q[0] * s + q[1] * c]);
  }
  function wave(f, k = 1, ph = 0) { return Math.sin(f / T * TAU * k + ph); }
  function spark(x, y, r, c = "#ffe45c", edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(f, at, x, y, c, edge) {
    const t = (f - at + T) % T;
    if (t < 8) spark(x, y, [1, 1, 2, 3, 3, 2, 1, 1][t], c, edge);
  }

  const RUBY = ["#4a0418", "#760a22", "#a8102c", "#d42038", "#f4485a", "#ff8c90"];
  const HINOKI = ["#4a2412", "#7a4020", "#a86230", "#d08e48", "#f0ba6c"];
  const PANE = ["#8cb0cc", "#b4d0e4", "#d4e8f4", "#eef8ff"];
  function art(f) {
    part(() => {
      oval(34, 54, 29, 8, htube(44, 66, HINOKI));
    });
    part(() => oval(34, 51.5, 29, 7.5, grad(14, 42, 50, 62, [HINOKI[4], HINOKI[4], HINOKI[3], HINOKI[2]])));
    arc(34, 51.5, 24, 5.5, 0, TAU, HINOKI[2]);
    arc(34, 51.5, 25, 6.2, 0.3, 2.8, HINOKI[4]);
    oval(34, 52, 18, 4, HINOKI[1]);
    part(() => poly([[11, 21], [57, 21], [56, 32], [52, 41], [46, 47], [43, 50], [43, 53], [25, 53], [25, 50], [22, 47], [16, 41], [12, 32]],
      (x, y) => { const l = (x - 11) / 46; return l < 0.1 ? PANE[1] : l < 0.3 ? PANE[3] : l < 0.75 ? PANE[2] : l < 0.9 ? PANE[1] : PANE[0]; }));
    poly([[13, 28], [55, 28], [53, 35], [50, 41], [44, 46], [39, 48], [29, 48], [24, 46], [18, 41], [15, 35]], (x, y) => {
      const u = (x - 34) / 21, v = (y - 28) / 20;
      let l = 0.66 - 0.3 * u - 0.34 * v - 0.2 * u * u;
      if (Math.hypot(x - 27, (y - 40) * 1.4) < 7 + wave(f, 2)) l += 0.22;
      return pick(RUBY, l + (((x + y) & 1) - 0.5) * 0.06);
    });
    for (const [x, y, k] of [[24, 41, 0], [43, 39, 2], [37, 45, 4]]) {
      const dy = Math.round(wave(f, 1, k));
      oval(x, y + dy, 2, 2, ball(x, y + dy, 3, 3, ["#3a0212", "#5c0618", "#8c0c24", "#c01c34"]));
      px(x - 1, y - 1 + dy, "#ff8c90");
    }
    oval(34, 28, 21, 6.5, (x, y) => pick(RUBY, 0.5 + (x - 34) / 110 + (y - 28) / 18));
    arc(34, 28, 21, 6.5, 0, PI, "#ff8c90");
    arc(34, 28, 21, 6.5, PI, TAU, RUBY[1]);
    for (let k = 0; k < 2; k++) {
      const p = ((f + k * 12) % 24) / 24;
      arc(34, 28.5, 4 + p * 15, 1.4 + p * 4.3, 0, TAU, p < 0.5 ? RUBY[5] : RUBY[4]);
    }
    const floaters = [];
    for (let k = 0; k < 4; k++) {
      const a = f * TAU / 48 + k * PI / 2;
      floaters.push([34 + Math.cos(a) * 12, 28 + Math.sin(a) * 3.6, k]);
    }
    floaters.sort((p, q) => p[1] - q[1]).forEach(([x, y, k]) => {
      if (k % 2 === 0) {
        const a = f * TAU / 24 + k;
        const nut = rot([[-4.5, 0], [-2, -2], [2, -2.4], [4.5, 0], [2, 2.2], [-2, 1.8]], x, y, a);
        part(() => poly(nut, grad(x - 4, y - 4, x + 4, y + 4, ["#fffbe4", "#ffe8b0", "#eac070", "#c08c40"])), "#5c2810");
        px(x - 1, y - 1, W);
      } else {
        part(() => oval(x, y - 1, 3, 3, ball(x, y - 1, 3.6, 3.6, ["#8c0c24", "#d42038", "#ff4c54", "#ff9c98"])), "#38040f");
        px(x - 1, y - 3, W); px(x, y - 3, "#ffd0cc"); px(x + 1, y - 4, "#56a440");
      }
    });
    arc(34, 22, 23, 7, 0, PI, PANE[0]);
    arc(34, 21, 23, 7.5, 0, TAU, W);
    arc(34, 21, 24, 8.3, PI, TAU, K);
    arc(34, 21, 22, 6.3, PI * 1.05, PI * 1.95, PANE[1]);
    path([[15, 33], [18, 40], [22, 44]], W, 2);
    path([[14, 28], [14, 30]], W);
    path([[52, 34], [50, 39]], "#ffd8dc");
    twinkle(f, 4, 15, 22, "#b4d0e4");
    twinkle(f, 26, 52, 17, "#ff8c90");
    twinkle(f, 38, 10, 46, "#ffe45c");
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % T) + T) % T);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return korean_omija_berry_tea_16bit;
},
function(){
const cardboard_toy_periscope_16bit = (() => {
  const N = 68, T = 48, K = "#251728", W = "#fffefd", PI = Math.PI, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), cache = {};
  let cur = main;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = col(c);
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
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  function pick(r, l) { return r[Math.max(0, Math.min(r.length - 1, Math.floor(l * r.length)))]; }
  function grad(x0, y0, x1, y1, r) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(r, ((x - x0) * dx + (y - y0) * dy) / L + (((x + y) & 1) - 0.5) * 0.08);
  }
  function wave(f, k = 1, ph = 0) { return Math.sin(f / T * TAU * k + ph); }
  function spark(x, y, r, c = "#ffe45c", edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(f, at, x, y, c, edge) {
    const t = (f - at + T) % T;
    if (t < 8) spark(x, y, [1, 1, 2, 3, 3, 2, 1, 1][t], c, edge);
  }

  const YEL = ["#9c5c08", "#cc8a10", "#f6b820", "#ffd83c", "#ffee80", "#fffac4"];
  const BLU = ["#1c4c84", "#2c70b0", "#46a0d8", "#72c8ee", "#aee6fc"];
  const MIR = ["#3c68a0", "#70a8d8", "#b4e0f8", "#f4ffff"];
  function art(f) {
    const nod = Math.round(wave(f, 1) * 2.4), lift = wave(f, 2) > 0.6 ? 1 : 0;
    const starry = (base, face, dot, dot2) => (x, y) => {
      const gx = ((x % 9) + 9) % 9, row = Math.floor(y / 8), gy = ((y % 8) + 8) % 8;
      const sx = (gx + (row & 1) * 4) % 9;
      const m = (sx === 3 && gy >= 1 && gy <= 5) || (gy === 3 && sx >= 1 && sx <= 5) || ((sx === 2 || sx === 4) && (gy === 2 || gy === 4));
      if (m) return sx === 3 && gy === 3 ? dot2 : dot;
      return base[face];
    };
    part(() => poly([[41, 17], [47, 13], [47, 47], [41, 51]], starry(YEL, 1, "#e8f4ff", "#72c8ee")));
    part(() => rect(27, 17, 15, 35, starry(YEL, 3, "#46a0d8", "#e8f8ff")));
    path([[28, 19], [28, 49]], YEL[5]);
    path([[40, 19], [40, 49]], YEL[2]);
    const hx = nod, hy = -lift;
    const T2 = p => p.map(q => [q[0] + hx, q[1] + hy]);
    part(() => poly(T2([[24, 10], [30, 5], [57, 5], [51, 10]]), BLU[4]));
    part(() => poly(T2([[51, 10], [57, 5], [57, 18], [51, 23]]), BLU[1]));
    part(() => poly(T2([[24, 10], [51, 10], [51, 23], [24, 23]]), starry(BLU, 2, "#fff06a", "#ffffff")));
    path(T2([[25, 11], [50, 11]]), BLU[4]);
    part(() => oval(54 + hx, 14 + hy, 3.6, 6, grad(50 + hx, 8 + hy, 59 + hx, 20 + hy, ["#f4f6fc", "#b8c0d8", "#7c86a4"])));
    oval(54 + hx, 14 + hy, 1.8, 4.2, grad(52 + hx, 9 + hy, 57 + hx, 19 + hy, [MIR[3], MIR[2], MIR[1], MIR[0]]));
    const gl = (f % 24) - 4;
    if (gl >= 0 && gl < 8) px(53 + hx + (gl > 4 ? 1 : 0), 11 + hy + gl, W);
    part(() => poly([[39, 49], [46, 45], [46, 57], [39, 62]], BLU[1]));
    part(() => poly([[17, 49], [24, 45], [46, 45], [39, 49]], BLU[4]));
    part(() => rect(17, 49, 23, 13, starry(BLU, 2, "#fff06a", "#ffffff")));
    path([[18, 50], [38, 50]], BLU[4]);
    part(() => oval(15, 55, 4, 6.5, grad(10, 47, 20, 62, ["#f4f6fc", "#b8c0d8", "#7c86a4"])));
    oval(15, 55, 2, 4.4, grad(12, 50, 18, 60, [MIR[3], MIR[2], MIR[1], MIR[0]]));
    px(14, 52, W); px(15, 53, W);
    for (const [x, y, ox, oy] of [[25, 20, hx, hy], [25, 45, 0, 0]]) {
      part(() => poly([[x + ox, y + oy], [x + 18 + ox, y - 1 + oy], [x + 18 + ox, y + 4 + oy], [x + ox, y + 5 + oy]], (i, j) => Math.floor((i - j + 80) / 3) % 2 ? "#ff5c6c" : "#ffd0d4"), "#7c1c2c");
    }
    for (const [x, y] of [[29, 22], [40, 22], [29, 47], [40, 46]]) { px(x + (y < 30 ? hx : 0), y + (y < 30 ? hy : 0), W); }
    const g = (f + 36) % 48;
    if (g < 10) spark(56 + hx, 9 + hy, [1, 2, 3, 4, 5, 4, 3, 2, 1, 1][g], "#aee6fc");
    twinkle(f, 24, 14, 24, "#ffd83c");
    twinkle(f, 38, 56, 36, "#72c8ee");
    for (let k = 0; k < 3; k++) {
      const d = (f + k * 4) % 12;
      if (d < 7) { px(59 + hx + d / 3, 10 + hy + k * 4 + (k - 1) * d / 3, "#46a0d8"); px(60 + hx + d / 3, 10 + hy + k * 4 + (k - 1) * d / 3, "#aee6fc"); }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % T) + T) % T);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cardboard_toy_periscope_16bit;
},
function(){
const brass_key_tassel_charm_16bit = (() => {
  const N = 68, T = 48, K = "#251728", W = "#fffefd", PI = Math.PI, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), cache = {};
  let cur = main;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = col(c);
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
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function curve(a, b, c, n = 10) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  function pick(r, l) { return r[Math.max(0, Math.min(r.length - 1, Math.floor(l * r.length)))]; }
  function ball(cx, cy, rx, ry, r) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, r) {
    return x => pick(r, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)));
  }
  function htube(y0, y1, r) { const t = tube(y0, y1, r); return (x, y) => t(y); }
  function wave(f, k = 1, ph = 0) { return Math.sin(f / T * TAU * k + ph); }
  function spark(x, y, r, c = "#ffe45c", edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(f, at, x, y, c, edge) {
    const t = (f - at + T) % T;
    if (t < 8) spark(x, y, [1, 1, 2, 3, 3, 2, 1, 1][t], c, edge);
  }

  const BRASS = ["#5c3408", "#8c5a10", "#bc861c", "#e4b434", "#ffda60", "#fff4ae"];
  const SILK = ["#54041c", "#840a26", "#b41230", "#e02a40", "#ff6068", "#ffaaa4"];
  function art(f) {
    const a = wave(f, 1) * 0.13;
    const sn = Math.sin(a), cs = Math.cos(a), PX = 37, PY = 8;
    const at = (x, y) => [PX + x * cs - y * sn, PY + x * sn + y * cs];
    const local = (x, y) => [(x - PX) * cs + (y - PY) * sn, -(x - PX) * sn + (y - PY) * cs];
    const shape = pts => pts.map(q => at(q[0], q[1]));
    part(() => arc(37, 7, 3, 3, 0, TAU, BRASS[3], 2));
    part(() => path([at(0, 2), at(0, 7)], SILK[3], 2));
    part(() => poly(shape([[-2, 23], [3, 23], [3, 47], [2, 49], [-1, 49], [-2, 47]]), (x, y) => {
      const u = local(x, y)[0];
      return pick(BRASS, u < -0.6 ? 0.84 : u < 0.8 ? 0.66 : u < 2 ? 0.45 : 0.25);
    }));
    part(() => poly(shape([[3, 35], [13, 35], [13, 39], [8, 39], [8, 41], [12, 41], [12, 47], [9, 47], [9, 44], [7, 44], [7, 47], [3, 47]]), (x, y) => {
      const q = local(x, y);
      return pick(BRASS, 0.82 - q[0] / 30 - (q[1] - 35) / 30);
    }));
    for (const [v, w] of [[24, 4.5], [28, 3.5], [32, 3.5]]) {
      part(() => poly(shape([[-w, v], [w + 0.6, v], [w + 0.6, v + 2], [-w, v + 2]]), (x, y) => pick(BRASS, 0.75 - local(x, y)[0] / 12)));
    }
    part(() => oval(at(0.5, 51)[0], at(0.5, 51)[1], 2.6, 2.6, ball(at(0.5, 51)[0], at(0.5, 51)[1], 3.5, 3.5, BRASS)));
    const lobes = [[0, 8], [-8, 15], [8, 15], [0, 21]];
    part(() => {
      const c = at(0, 15);
      for (let y = Math.floor(c[1] - 16); y <= c[1] + 16; y++) {
        for (let x = Math.floor(c[0] - 17); x <= c[0] + 17; x++) {
          const [u, v] = local(x, y);
          let inside = Math.hypot(u, v - 15) < 6.5, hole = false;
          for (const [lx, ly] of lobes) {
            const d = Math.hypot(u - lx, v - ly);
            if (d < 6.4) inside = true;
            if (d < 2.7) hole = true;
          }
          if (inside && !hole) {
            let l = 0.68 - u / 36 - (v - 15) / 34;
            for (const [lx, ly] of lobes) { const d = Math.hypot(u - lx, v - ly); if (d < 3.8) l += (u - lx + v - ly) > 0 ? 0.2 : -0.3; }
            px(x, y, pick(BRASS, l));
          }
        }
      }
    });
    const gem = at(0, 15);
    part(() => oval(gem[0], gem[1], 2.6, 2.6, ball(gem[0], gem[1], 3.2, 3.2, SILK)));
    px(gem[0] - 1, gem[1] - 1, W);
    for (const [x, y] of [[-3, 11], [3, 11], [-3, 19], [3, 19]]) { const p = at(x, y); px(p[0], p[1], BRASS[5]); }
    const knot = at(-11, 19);
    const sw = wave(f, 1, -0.8) * 3.2, sw2 = wave(f, 2, -1.6) * 1.2;
    const kx = knot[0] - 2, ky = knot[1] + 2;
    part(() => path(curve([knot[0], knot[1] - 2], [kx - 4, ky - 3], [kx - 1, ky + 3], 10), SILK[3], 2));
    const hx = kx - 1 + sw * 0.3, hy = ky + 6;
    for (let k = -4; k <= 4; k++) {
      const x0 = hx + k * 0.9, end = [hx + k * 2.1 + sw + wave(f, 2, k * 0.8) * 0.9, 54 - Math.abs(k) * 0.7 + (k & 1) * 2];
      const p = curve([x0, hy + 6], [hx + k * 1.8 - sw2, hy + 15], end, 16);
      part(() => path(p, SILK[k < -1 ? 4 : k < 2 ? 3 : 2], 2), k === -4 || k === 4 ? K : null);
      path(p.map(q => [q[0] + 1, q[1]]), SILK[1]);
    }
    part(() => oval(hx, hy, 4.5, 4, ball(hx, hy, 5.5, 5, SILK)));
    part(() => poly([[hx - 4, hy + 3], [hx + 4, hy + 3], [hx + 5, hy + 8], [hx - 5, hy + 8]], htube(hy + 1, hy + 11, SILK)));
    part(() => rect(hx - 4, hy + 3, 9, 3, tube(hx - 5, hx + 6, BRASS)));
    px(hx - 2, hy - 2, SILK[5]); px(hx - 3, hy - 1, SILK[5]);
    const t1 = at(-7, 9), t2 = at(12, 36);
    twinkle(f, 6, t1[0], t1[1], "#ffda60");
    twinkle(f, 24, t2[0], t2[1], "#ffda60");
    twinkle(f, 38, 54, 14, "#ffaaa4");
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % T) + T) % T);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return brass_key_tassel_charm_16bit;
},
function(){
const raw_wulfenite_orange_blades_16bit = (() => {
  const N = 68, T = 48, K = "#251728", W = "#fffefd", PI = Math.PI, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), cache = {};
  let cur = main;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = col(c);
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
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  function pick(r, l) { return r[Math.max(0, Math.min(r.length - 1, Math.floor(l * r.length)))]; }
  function grad(x0, y0, x1, y1, r) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(r, ((x - x0) * dx + (y - y0) * dy) / L + (((x + y) & 1) - 0.5) * 0.08);
  }
  function spark(x, y, r, c = "#ffe45c", edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(f, at, x, y, c, edge) {
    const t = (f - at + T) % T;
    if (t < 8) spark(x, y, [1, 1, 2, 3, 3, 2, 1, 1][t], c, edge);
  }

  const WULF = ["#7c2400", "#b23c00", "#e05c00", "#fa8008", "#ffa426", "#ffc850", "#ffeaa0"];
  const ROCK = ["#2e2c3a", "#48465a", "#66647a", "#8a889c", "#b0aebe", "#d4d2dc"];
  function art(f) {
    part(() => poly([[7, 48], [14, 40], [24, 43], [34, 38], [46, 41], [55, 39], [62, 47], [61, 55], [52, 60], [17, 61], [6, 56]], grad(10, 30, 50, 66, [ROCK[3], ROCK[3], ROCK[2], ROCK[1]])));
    const sweep = (f * 2) % 48;
    const blade = (q, tx, ty, base, ph) => {
      const back = q.map(p => [p[0] + tx, p[1] + ty]);
      part(() => {
        for (let i = 0; i < 4; i++) {
          const j = (i + 1) % 4;
          poly([q[i], q[j], back[j], back[i]], i === 0 || i === 3 ? WULF[5] : WULF[2]);
        }
        poly(back, WULF[1]);
      }, "#4a1400");
      const cx = (q[0][0] + q[2][0]) / 2, cy = (q[0][1] + q[2][1]) / 2;
      part(() => poly(q, (x, y) => {
        let l = base - (x - cx) / 80 - (y - cy) / 46;
        l += Math.max(0, 0.22 - Math.hypot(x - cx + 2, y - cy + 3) / 44);
        const d = ((x + y - sweep - ph) % 48 + 48) % 48;
        if (d < 4) l += 0.24; else if (d < 7 && ((x + y) & 1)) l += 0.2;
        return pick(WULF, l);
      }), "#4a1400");
      path([q[0], q[1]], WULF[6]);
      path([q[0], q[3]], WULF[5]);
      const inner = q.map(p => [cx + (p[0] - cx) * 0.6, cy + (p[1] - cy) * 0.6]);
      path([inner[0], inner[1], inner[2]], WULF[5]);
      path([inner[2], inner[3], inner[0]], WULF[2]);
    };
    blade([[14, 11], [31, 6], [37, 37], [20, 42]], 2, -1, 0.62, 0);
    blade([[44, 12], [59, 24], [46, 47], [32, 35]], 2, -1, 0.5, 14);
    blade([[5, 27], [16, 23], [25, 46], [14, 50]], 2, -1, 0.64, 30);
    blade([[51, 33], [62, 40], [54, 52], [43, 45]], 1, -2, 0.68, 8);
    blade([[23, 31], [43, 27], [46, 48], [26, 52]], 2, -2, 0.68, 22);
    const stone = (pts, shade) => part(() => poly(pts, (x, y) => {
      const n = (x * 7 + y * 5) % 17;
      return pick(ROCK, shade - (y - 48) / 34 - (x - 34) / 150 + (n < 2 ? 0.17 : n > 14 ? -0.13 : 0));
    }));
    stone([[6, 49], [13, 45], [22, 50], [20, 60], [9, 60], [5, 55]], 0.62);
    stone([[19, 50], [29, 46], [38, 52], [36, 62], [20, 61]], 0.52);
    stone([[36, 52], [45, 45], [52, 49], [50, 61], [36, 62]], 0.66);
    stone([[50, 50], [58, 45], [63, 50], [61, 58], [50, 61]], 0.42);
    for (const p of [[[7, 50], [13, 46], [20, 50]], [[21, 50], [29, 47], [36, 52]], [[38, 51], [45, 46], [51, 49]], [[52, 50], [58, 46]]]) path(p, ROCK[5]);
    for (const [x, y] of [[13, 55], [28, 56], [45, 55], [56, 53], [33, 59]]) { px(x, y, ROCK[5]); px(x + 1, y + 1, ROCK[0]); }
    for (const [x, y] of [[24, 46], [43, 48], [18, 51]]) part(() => poly([[x - 2, y], [x + 1, y - 3], [x + 3, y], [x, y + 2]], WULF[4]), "#4a1400");
    twinkle(f, 2, 20, 13, "#ffc850");
    twinkle(f, 14, 52, 22, "#ffc850");
    twinkle(f, 26, 28, 35, "#ffeaa0");
    twinkle(f, 38, 10, 29, "#ffc850");
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % T) + T) % T);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return raw_wulfenite_orange_blades_16bit;
},
function(){
const japanese_tsuridaiko_drum_16bit = (() => {
  const N = 68, T = 48, K = "#251728", W = "#fffefd", PI = Math.PI, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), cache = {};
  let cur = main;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = col(c);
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
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  function pick(r, l) { return r[Math.max(0, Math.min(r.length - 1, Math.floor(l * r.length)))]; }
  function ball(cx, cy, rx, ry, r) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, r) {
    return x => pick(r, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)));
  }
  function htube(y0, y1, r) { const t = tube(y0, y1, r); return (x, y) => t(y); }
  function grad(x0, y0, x1, y1, r) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(r, ((x - x0) * dx + (y - y0) * dy) / L + (((x + y) & 1) - 0.5) * 0.08);
  }
  function wave(f, k = 1, ph = 0) { return Math.sin(f / T * TAU * k + ph); }
  function spark(x, y, r, c = "#ffe45c", edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(f, at, x, y, c, edge) {
    const t = (f - at + T) % T;
    if (t < 8) spark(x, y, [1, 1, 2, 3, 3, 2, 1, 1][t], c, edge);
  }

  const SHU = ["#5c0c14", "#901418", "#c82820", "#ee4c2c", "#ff8854"];
  const KIN = ["#6c3c04", "#a46808", "#d89c18", "#ffcc34", "#ffe874", "#fffac8"];
  const HIDE = ["#b4885c", "#d8b480", "#f0d8a8", "#fcecc8", "#fff8e4"];
  const LAC = ["#14101c", "#2a2436", "#4a4058", "#6e6484"];
  function art(f) {
    const beat = f % 24;
    const pop = beat < 2 ? 1.4 : beat < 4 ? -0.6 : beat < 6 ? 0.5 : 0;
    const cx = 30, cy = 30;
    const flame = [];
    for (let k = 0; k <= 36; k++) {
      const a = PI * 0.82 + k / 36 * PI * 1.36;
      const top = Math.max(0, -Math.sin(a));
      const tip = k % 4 === 2;
      const r = tip ? 22.6 + top * top * 2 + wave(f, 4, k) * 0.8 : k % 4 === 3 ? 21 : 20;
      const lean = tip ? (Math.cos(a) < 0 ? 0.09 : -0.09) : 0;
      flame.push([cx + Math.cos(a + lean) * r, cy + Math.sin(a + lean) * r]);
    }
    part(() => poly([[cx - 5, 11], [cx - 4, 7], [cx - 1, 8], [cx + Math.round(wave(f, 4)), 4], [cx + 3, 8], [cx + 5, 6], [cx + 6, 11]], grad(cx - 3, 2, cx + 3, 14, [KIN[5], KIN[4], KIN[3], KIN[2]])), "#5c1c04");
    part(() => poly(flame, (x, y) => {
      const d = Math.hypot(x - cx, y - cy);
      return d > 23.6 ? "#ff6420" : d > 22 ? KIN[2] : d > 21 ? KIN[3] : KIN[4];
    }), "#5c1c04");
    part(() => {
      path([[19, 47], [17, 58]], SHU[2], 4);
      path([[41, 47], [43, 58]], SHU[1], 4);
    });
    part(() => poly([[10, 56], [50, 56], [52, 58], [52, 61], [46, 61], [44, 59], [16, 59], [14, 61], [8, 61], [8, 58]], htube(55, 66, LAC)));
    path([[11, 57], [49, 57]], LAC[3]);
    for (const x of [11, 49]) { rect(x - 1, 58, 3, 2, KIN[3]); px(x - 1, 58, KIN[5]); }
    part(() => {
      for (let y = cy - 22; y <= cy + 22; y++) {
        for (let x = cx - 22; x <= cx + 22; x++) {
          const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
          if (d <= 20.4 && d >= 16.6) px(x, y, pick(SHU, 0.52 - (dx + dy) / 56 + (d < 17.6 ? -0.2 : d > 19.4 ? 0.12 : 0)));
        }
      }
    });
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8 + TAU / 16, x = cx + Math.cos(a) * 18.5, y = cy + Math.sin(a) * 18.5;
      rect(x - 0.5, y - 0.5, 2, 2, KIN[3]); px(x, y, KIN[5]);
    }
    path([[cx, 13], [cx, 18]], KIN[1], 2);
    path([[cx, 42], [cx, 47]], KIN[1], 2);
    const R = 12.6 + pop;
    part(() => oval(cx, cy, R, R, ball(cx - 2, cy - 2, R + 6, R + 6, SHU)));
    oval(cx, cy, R - 2.2, R - 2.2, ball(cx, cy, R + 3, R + 3, HIDE));
    for (let k = 0; k < 14; k++) {
      const a = k * TAU / 14, x = cx + Math.cos(a) * (R - 1), y = cy + Math.sin(a) * (R - 1);
      px(x, y, LAC[0]); px(x, y - 1, KIN[4]);
    }
    const TOMOE = ["#c42430", "#24386c", "#1c6c50"];
    const spin = beat < 6 ? (beat - 3) * 0.03 : 0;
    for (let y = -8; y <= 8; y++) {
      for (let x = -8; x <= 8; x++) {
        for (let k = 0; k < 3; k++) {
          const base = -PI / 2 + k * TAU / 3 + spin;
          const head = Math.hypot(x - Math.cos(base) * 4.1, y - Math.sin(base) * 4.1) < 2.9;
          const rr = Math.hypot(x, y);
          let da = ((Math.atan2(y, x) - base) % TAU + TAU) % TAU;
          const tail = da < 2.1 && rr < 7 && rr > 3.2 + da * 1.6;
          if (head || tail) px(cx + x, cy + y, TOMOE[k]);
        }
      }
    }
    oval(cx, cy, 0.8, 0.8, KIN[3]);
    for (let k = 0; k < 3; k++) {
      const base = -PI / 2 + k * TAU / 3 + spin;
      px(cx + Math.cos(base) * 4.1 - 1, cy + Math.sin(base) * 4.1 - 1, HIDE[4]);
    }
    if (beat < 12) {
      const r = 14 + beat * 0.45;
      for (const [a0, a1] of [[2.6, 3.7], [-0.55, 0.55]]) {
        part(() => arc(cx, cy, r, r, a0, a1, beat < 7 ? KIN[5] : KIN[4], beat < 6 ? 2 : 1), KIN[1]);
      }
      const d = beat * 0.6;
      for (const [x, y, sx] of [[9 - d * 0.4, 14 - d * 0.8, -1], [52 + d * 0.3, 12 - d * 0.8, 1]]) {
        if (beat < 9) part(() => { oval(x, y + 4, 1.6, 1.2, KIN[3]); path([[x + 1, y + 4], [x + 1, y], [x + 1 + sx * 2, y + 1]], KIN[3]); }, "#5c2c04");
      }
    }
    const strike = beat < 3 ? 2 : 0;
    for (const [x0, y0, x1, y1] of [[55, 60, 53 - strike, 41 + strike], [56, 60, 59 - strike, 39 + strike]]) {
      part(() => path([[x0, y0], [x1, y1]], "#d89c58", 3));
      path([[x0 - 1, y0 - 2], [x1 - 1, y1 + 2]], "#ffdc9c");
      part(() => oval(x1, y1, 2.6, 3, ball(x1, y1, 3.5, 4, ["#8c8ca8", "#c8c8dc", "#f0f0fa", "#ffffff"])));
      path([[x1 - 2, y1 + 3], [x1 + 2, y1 + 3]], SHU[3], 2);
    }
    twinkle(f, 10, cx - 17, cy - 15, "#ffcc34");
    twinkle(f, 34, cx + 17, cy - 15, "#ffcc34");
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % T) + T) % T);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return japanese_tsuridaiko_drum_16bit;
}
]);
