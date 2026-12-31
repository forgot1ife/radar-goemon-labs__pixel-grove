window.pixelBatch("8441-16bit",[
function(){
const rattan_weaving_bodkin_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, t = 0;
  const cache = new Map();
  const K = "#251728", W = "#fffdf6";
  function rgb(h) {
    let v = cache.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      cache.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rrect(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const dx = Math.max(0, r - i, i - (w - 1 - r)), dy = Math.max(0, r - j, j - (h - 1 - r));
      if (dx * dx + dy * dy <= r * r + r * 0.6) px(x + i, y + j, c);
    }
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      out.push([0, 1].map(k => r * r * r * a[k] + 3 * r * r * s * b[k] + 3 * r * s * s * c[k] + s * s * s * d[k]));
    }
    return out;
  }
  function taper(p, r0, r1, c) {
    for (let i = 1; i < p.length; i++) {
      for (let k = 0; k <= 3; k++) {
        const s = (i - 1 + k / 3) / (p.length - 1);
        const x = p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k / 3;
        const y = p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k / 3;
        const r = r0 + (r1 - r0) * s;
        oval(x, y, r, r, c);
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return x => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)));
  }
  function bar(y0, y1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0 || 1) * 2 - 1 + 0.4) * 1.15)));
  }
  function vg(y0, y1, ramp) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1) + (((x + y) & 1) - 0.5) * 0.08);
  }
  function wave(p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function rnd(i) { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }
  function spark(x, y, r, c = "#ffd84a", edge = "#7a4a22") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      px(x, y, W);
      if (r > 1) { px(x - 1, y, W); px(x + 1, y, W); px(x, y - 1, W); px(x, y + 1, W); }
    }, edge);
  }
  function twinkle(at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  function art() {
  const WD = ["#3c1408", "#60240c", "#8c3c14", "#b45c20", "#d88438", "#f4b868"];
  const AG = ["#4c5470", "#78829c", "#a8b2c8", "#d4dcec", "#ffffff"];
  const k = t / 48;
  const d = Math.round(k < 0.35 ? (1 - Math.cos(k / 0.35 * Math.PI)) * 3 : k < 0.6 ? 6 : (1 + Math.cos((k - 0.6) / 0.4 * Math.PI)) * 3);
  const RT = ["#8c5c24", "#c49048", "#e8bc70", "#fbe0a0"];
  const gap = d > 4 ? 1 : 0;
  part(() => oval(44, 47, 17, 13, (x, y) => {
    const u = Math.floor((x + y) / 5), v = Math.floor((x - y + 64) / 5);
    const over = (u + v) % 2 === 0;
    const m = over ? (x + y) % 5 : (x - y + 64) % 5;
    if (m === 0) return "#5c3414";
    return RT[m === 1 ? 3 : m === 4 ? 1 : 2];
  }), "#3c200c");
  for (let a = 0; a < TAU; a += TAU / 22) {
    const x = 44 + Math.cos(a) * 17, y = 47 + Math.sin(a) * 13;
    part(() => oval(x, y, 1.8, 1.8, ball(x, y, 2.5, 2.5, RT)), "#4c2c10");
  }
  oval(44 + gap, 45, 3 + gap, 2 + gap, "#3c200c");
  const needle = bez([23 + d, 20 + d], [34 + d, 25 + d], [39 + d, 31 + d], [41 + d, 42 + d], 24);
  part(() => taper(needle, 4.2, 0.4, AG[2]), "#242840");
  for (let i = 1; i < needle.length - 3; i++) {
    const w = 3 * (1 - i / 24);
    px(needle[i][0] + w * 0.6, needle[i][1] - w * 0.8, AG[4]);
    px(needle[i][0] - w * 0.6, needle[i][1] + w * 0.8, AG[1]);
    px(needle[i][0], needle[i][1], AG[3]);
  }
  part(() => oval(22 + d, 19 + d, 4, 4, ball(22 + d, 19 + d, 5, 5, ["#7c5010", "#b8841c", "#ecbc38", "#fff09c"])));
  part(() => oval(15 + d, 14 + d, 9, 8.5, (x, y) => {
    const base = ball(15 + d, 14 + d, 10.5, 10, WD)(x, y);
    const r = Math.hypot(x - 21 - d, (y - 24 - d) * 1.15);
    return Math.floor(r) % 5 === 0 ? WD[Math.max(0, WD.indexOf(base) - 1)] : base;
  }));
  oval(11 + d, 10 + d, 2, 1.5, "#ffdca0"); px(10 + d, 9 + d, W);
  if (gap) for (const [a, b] of [[-7, -2], [7, 2], [6, -4], [-5, 4]]) line(44 + a, 45 + b, 44 + a * 1.4, 45 + b * 1.4, "#fff4c0");
  const g = t % 24;
  if (g < 12) { const q = needle[g * 2]; spark(q[0], q[1] - 1, g < 2 || g > 9 ? 1 : 2, "#c4e8ff", "#343c6c"); }
  }
  return function(frame = 0) {
    t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return rattan_weaving_bodkin_16bit;
},
function(){
const char_tapestry_weaver_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, t = 0;
  const cache = new Map();
  const K = "#251728", W = "#fffdf6";
  function rgb(h) {
    let v = cache.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      cache.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rrect(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const dx = Math.max(0, r - i, i - (w - 1 - r)), dy = Math.max(0, r - j, j - (h - 1 - r));
      if (dx * dx + dy * dy <= r * r + r * 0.6) px(x + i, y + j, c);
    }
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      out.push([0, 1].map(k => r * r * r * a[k] + 3 * r * r * s * b[k] + 3 * r * s * s * c[k] + s * s * s * d[k]));
    }
    return out;
  }
  function taper(p, r0, r1, c) {
    for (let i = 1; i < p.length; i++) {
      for (let k = 0; k <= 3; k++) {
        const s = (i - 1 + k / 3) / (p.length - 1);
        const x = p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k / 3;
        const y = p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k / 3;
        const r = r0 + (r1 - r0) * s;
        oval(x, y, r, r, c);
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return x => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)));
  }
  function bar(y0, y1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0 || 1) * 2 - 1 + 0.4) * 1.15)));
  }
  function vg(y0, y1, ramp) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1) + (((x + y) & 1) - 0.5) * 0.08);
  }
  function wave(p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function rnd(i) { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }
  function spark(x, y, r, c = "#ffd84a", edge = "#7a4a22") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      px(x, y, W);
      if (r > 1) { px(x - 1, y, W); px(x + 1, y, W); px(x, y - 1, W); px(x, y + 1, W); }
    }, edge);
  }
  function twinkle(at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  function art() {
  const WD = ["#4c2410", "#74401c", "#a0602c", "#c88844", "#e8b068"];
  const RD = ["#7c1424", "#b42030", "#e43c3c", "#ff7c64"];
  const SK = ["#d88c6c", "#f4b490", "#ffd4b4"];
  const shx = Math.round(34 - 15 * Math.cos(t / 24 * Math.PI));
  const beat = (t % 24) < 3 ? 1 : 0;
  part(() => poly([[18, 33], [23, 25], [45, 25], [50, 33], [50, 42], [18, 42]], tube(18, 50, ["#1c4c60", "#2c7484", "#44a0a4", "#78cccc"])));
  part(() => oval(34, 17, 9, 9, ball(32, 15, 13, 13, SK)), "#4c2420");
  part(() => {
    poly([[23, 17], [24, 9], [29, 5], [39, 5], [44, 9], [45, 18], [42, 15], [39, 11], [30, 11], [26, 15]], tube(22, 46, RD));
    poly([[43, 10], [49, 12], [47, 17], [50, 21], [44, 19]], RD[1]);
  }, "#3c0814");
  path([[25, 10], [34, 8], [43, 10]], "#ffd050"); px(29, 7, RD[3]); px(30, 7, RD[3]);
  path([[27, 13], [30, 12], [32, 13]], "#4c2418"); path([[36, 13], [38, 12], [41, 13]], "#4c2418");
  if (t % 48 >= 20 && t % 48 < 23) { rect(29, 18, 3, 1, K); rect(37, 18, 3, 1, K); }
  else { rect(30, 16, 2, 3, K); rect(37, 16, 2, 3, K); px(30, 16, W); px(37, 16, W); }
  rect(27, 20, 2, 1, "#ff8c8c"); rect(40, 20, 2, 1, "#ff8c8c"); path([[32, 22], [34, 23], [36, 22]], "#a43c3c");
  part(() => poly([[26, 25], [42, 25], [37, 31], [34, 33], [31, 31]], (x) => (x < 32 ? RD[3] : x < 37 ? RD[2] : RD[1])), "#3c0814");
  rect(13, 35, 43, 22, "#3c2c40");
  for (let x = 13; x <= 55; x += 2) rect(x, 35, 1, 22, x % 4 === 1 ? "#f8ecd4" : "#dccca8");
  const fy = 44 + beat;
  part(() => rect(13, fy, 43, 57 - fy, (x, y) => {
    for (const [fx, c, m] of [[20, "#ff6c8c", "#ffe45c"], [34, "#ffc43c", "#c83c28"], [48, "#b87cf0", "#ffe45c"]]) {
      const dx = x - fx, dy = y - 51;
      if (Math.abs(dx) <= 1 && Math.abs(dy) <= 1) return m;
      if ((Math.abs(dx) <= 1 && Math.abs(dy) <= 4) || (Math.abs(dy) <= 1 && Math.abs(dx) <= 4)) return c;
      if (Math.abs(dx) === 3 && Math.abs(dy) === 3) return "#68c464";
    }
    if (y >= 55) return (x % 4 < 2 ? "#ffcc48" : "#c83c28");
    if (y === fy) return "#8cb4e8";
    return (x + y) % 2 ? "#2c4c8c" : "#38609c";
  }), "#1c1c44");
  part(() => { rect(9, 32, 50, 4, bar(32, 35, WD)); rect(9, 55, 50, 4, bar(55, 58, WD)); });
  part(() => { rect(7, 28, 6, 33, tube(7, 13, WD)); rect(55, 28, 6, 33, tube(55, 61, WD)); });
  part(() => { oval(10, 27, 3, 3, ball(10, 27, 4, 4, WD)); oval(58, 27, 3, 3, ball(58, 27, 4, 4, WD)); });
  const trail = Math.sin(t / 24 * Math.PI) >= 0 ? -1 : 1;
  path([[shx + trail * 7, 41], [shx + trail * 10, 42], [shx + trail * 12, 43]], "#ff5c70", 2);
  part(() => poly([[shx - 8, 41], [shx - 3, 38], [shx + 3, 38], [shx + 8, 41], [shx + 3, 43], [shx - 3, 43]], bar(38, 43, WD)));
  rect(shx - 3, 40, 7, 2, "#ff5c70"); px(shx - 2, 40, "#ffc0c8");
  const hand = (x, y, sx) => {
    part(() => taper([[sx, 30], [x, y - 2]], 3.5, 2.2, "#44a0a4"), "#10303c");
    part(() => oval(x, y, 3, 2.5, ball(x, y, 4, 3.5, SK)), "#4c2420");
  };
  const near = (shx - 19) / 30;
  hand(15 + Math.round((1 - near) * 3), 37 + Math.round(near * 2), 21);
  hand(53 - Math.round(near * 3), 39 - Math.round(near * 2), 47);
  twinkle(2, 45, 50);
  twinkle(26, 22, 48);
  }
  return function(frame = 0) {
    t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return char_tapestry_weaver_16bit;
},
function(){
const human_hyoid_neck_bone_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, t = 0;
  const cache = new Map();
  const K = "#251728", W = "#fffdf6";
  function rgb(h) {
    let v = cache.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      cache.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rrect(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const dx = Math.max(0, r - i, i - (w - 1 - r)), dy = Math.max(0, r - j, j - (h - 1 - r));
      if (dx * dx + dy * dy <= r * r + r * 0.6) px(x + i, y + j, c);
    }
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      out.push([0, 1].map(k => r * r * r * a[k] + 3 * r * r * s * b[k] + 3 * r * s * s * c[k] + s * s * s * d[k]));
    }
    return out;
  }
  function taper(p, r0, r1, c) {
    for (let i = 1; i < p.length; i++) {
      for (let k = 0; k <= 3; k++) {
        const s = (i - 1 + k / 3) / (p.length - 1);
        const x = p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k / 3;
        const y = p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k / 3;
        const r = r0 + (r1 - r0) * s;
        oval(x, y, r, r, c);
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return x => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)));
  }
  function bar(y0, y1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0 || 1) * 2 - 1 + 0.4) * 1.15)));
  }
  function vg(y0, y1, ramp) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1) + (((x + y) & 1) - 0.5) * 0.08);
  }
  function wave(p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function rnd(i) { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }
  function spark(x, y, r, c = "#ffd84a", edge = "#7a4a22") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      px(x, y, W);
      if (r > 1) { px(x - 1, y, W); px(x + 1, y, W); px(x, y - 1, W); px(x, y + 1, W); }
    }, edge);
  }
  function twinkle(at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  function art() {
  const BN = ["#8c6c58", "#b89878", "#dcc4a0", "#f2e2c0", "#fff6e0", "#ffffff"];
  const bob = Math.round(wave(24) * 2.4);
  const Y = v => v + bob - 2;
  oval(34, 60, 17 + bob, 2, "#b4a8c4");
  const L = bez([34, Y(46)], [22, Y(47)], [15, Y(38)], [9, Y(16)], 24);
  const R = L.map(p => [68 - p[0], p[1]]);
  const shade = ball(29, Y(30), 36, 26, BN);
  part(() => { taper(L, 5.5, 2.4, shade); taper(R, 5.5, 2.4, shade); }, "#4c3040");
  for (const [bx, dir] of [[22, -1], [46, 1]]) {
    part(() => taper([[bx, Y(41)], [bx - dir * 1, Y(34)], [bx - dir * 2, Y(29)]], 3, 1.6, ball(bx - 2, Y(33), 7, 11, BN)), "#4c3040");
  }
  part(() => { oval(9, Y(15), 3.5, 3.5, ball(9, Y(15), 4.5, 4.5, BN)); oval(59, Y(15), 3.5, 3.5, ball(59, Y(15), 4.5, 4.5, BN)); }, "#4c3040");
  part(() => oval(34, Y(46), 12, 8, ball(32, Y(44), 15, 11, BN)), "#4c3040");
  path([[25, Y(46)], [30, Y(48)], [34, Y(47)], [38, Y(48)], [43, Y(46)]], BN[1]);
  path([[34, Y(40)], [34, Y(45)]], BN[2]);
  path([[26, Y(41)], [30, Y(39)], [33, Y(39)]], BN[5], 2);
  path([[11, Y(20)], [15, Y(31)], [18, Y(36)]], BN[5]);
  for (const [x, y] of [[28, 50], [39, 51], [41, 43], [17, 37], [51, 38], [54, 30]]) px(x, Y(y), BN[1]);
  const w = (t % 16) / 16;
  for (const d of [-1, 1]) {
    for (let n = 0; n < 2; n++) {
      const r = 3 + n * 4 + w * 4;
      if (r > 12) continue;
      const arc = [];
      for (let a = -0.8; a <= 0.81; a += 0.2) arc.push([34 + d * (Math.cos(a) * r + 0), 23 + Math.sin(a) * r]);
      part(() => path(arc, n ? "#8cb8ff" : "#c4e0ff"), "#3c4c94");
    }
  }
  twinkle(4, 34, Y(33));
  twinkle(18, 55, Y(46));
  twinkle(32, 12, Y(45));
  }
  return function(frame = 0) {
    t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return human_hyoid_neck_bone_16bit;
},
function(){
const ui_cargo_weight_scale_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, t = 0;
  const cache = new Map();
  const K = "#251728", W = "#fffdf6";
  function rgb(h) {
    let v = cache.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      cache.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rrect(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const dx = Math.max(0, r - i, i - (w - 1 - r)), dy = Math.max(0, r - j, j - (h - 1 - r));
      if (dx * dx + dy * dy <= r * r + r * 0.6) px(x + i, y + j, c);
    }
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      out.push([0, 1].map(k => r * r * r * a[k] + 3 * r * r * s * b[k] + 3 * r * s * s * c[k] + s * s * s * d[k]));
    }
    return out;
  }
  function taper(p, r0, r1, c) {
    for (let i = 1; i < p.length; i++) {
      for (let k = 0; k <= 3; k++) {
        const s = (i - 1 + k / 3) / (p.length - 1);
        const x = p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k / 3;
        const y = p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k / 3;
        const r = r0 + (r1 - r0) * s;
        oval(x, y, r, r, c);
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return x => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)));
  }
  function bar(y0, y1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0 || 1) * 2 - 1 + 0.4) * 1.15)));
  }
  function vg(y0, y1, ramp) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1) + (((x + y) & 1) - 0.5) * 0.08);
  }
  function wave(p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function rnd(i) { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }
  function spark(x, y, r, c = "#ffd84a", edge = "#7a4a22") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      px(x, y, W);
      if (r > 1) { px(x - 1, y, W); px(x + 1, y, W); px(x, y - 1, W); px(x, y + 1, W); }
    }, edge);
  }
  function twinkle(at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  function art() {
  const BL = ["#4c2c18", "#744824", "#9c6834", "#c48c4c", "#e4b470"];
  const MT = ["#3c445c", "#646c88", "#949cb4", "#c8d0e0", "#f4f8ff"];
  const sw = Math.sin(t / 48 * TAU);
  const bob = Math.round(1.6 * Math.abs(Math.sin(t / 24 * TAU)));
  part(() => { poly([[7, 57], [7, 51], [10, 43], [15, 37], [23, 33], [34, 31], [45, 33], [53, 37], [58, 43], [61, 51], [61, 57]], tube(2, 66, MT)); }, "#1c1c30");
  part(() => oval(34, 58, 25, 24, (x, y) => (y > 58 ? null : "#2c3048")), "#1c1c30");
  oval(34, 58, 23, 22, (x, y) => {
    if (y > 56) return null;
    const r = Math.hypot(x - 34, y - 58), a = Math.atan2(58 - y, x - 34);
    if (r < 14) return r < 13 ? "#f4f0e4" : "#c8c0b4";
    if (Math.abs((a / Math.PI * 9) % 1 - 0.5) < 0.07) return "#2c3048";
    if (a > 2.1) return r > 19 ? "#2ca048" : "#54d464";
    if (a > 1.05) return r > 19 ? "#d89c10" : "#ffd43c";
    return r > 19 ? "#b4242c" : "#f4503c";
  });
  part(() => rrect(6, 56, 56, 6, 2, vg(56, 62, [MT[3], MT[2], MT[1]])), "#1c1c30");
  rect(10, 57, 48, 1, MT[4]);
  const a = 2.05 - sw * 0.5;
  const tip = [34 + Math.cos(a) * 20, 56 - Math.sin(a) * 20];
  part(() => poly([[34 + Math.sin(a) * 2.5, 56 + Math.cos(a) * 2.5], tip, [34 - Math.sin(a) * 2.5, 56 - Math.cos(a) * 2.5]], "#ffffff"), "#1c1c30");
  part(() => oval(34, 55, 3, 3, ball(34, 55, 4, 4, MT)), "#1c1c30");
  part(() => { rect(31, 28, 7, 4, tube(31, 38, MT)); rect(19, 26 + bob, 31, 3, bar(26 + bob, 29 + bob, MT)); }, "#1c1c30");
  const y0 = 5 + bob;
  part(() => {
    oval(34, y0 + 15, 14, 7, ball(31, y0 + 13, 18, 11, BL));
    poly([[25, y0 + 12], [30, y0 + 6], [38, y0 + 6], [43, y0 + 12]], ball(31, y0 + 13, 18, 11, BL));
    poly([[28, y0 + 1], [32, y0 + 2], [35, y0], [38, y0 + 2], [41, y0 + 1], [37, y0 + 6], [31, y0 + 6]], tube(28, 42, BL));
  }, "#2c1408");
  for (let y = y0 + 11; y < y0 + 21; y += 3) for (let x = 25 + (y % 2); x < 45; x += 4) px(x, y, BL[1]);
  part(() => rect(29, y0 + 5, 11, 2, "#f4dc9c"), "#5c3c14");
  path([[39, y0 + 7], [42, y0 + 9], [43, y0 + 12]], "#f4dc9c");
  rrect(30, y0 + 13, 9, 6, 1, "#f4dc9c"); path([[34, y0 + 14], [34, y0 + 17]], BL[1]); path([[32, y0 + 16], [34, y0 + 18], [36, y0 + 16]], BL[1]);
  const lamp = a > 2.1 ? "#54f464" : "#ffe43c";
  for (const x of [11, 57]) { part(() => oval(x, 32, 3, 3, lamp), "#1c1c30"); px(x - 1, 31, W); rect(x, 36, 1, 5, MT[1]); }
  twinkle(8, 54, 15);
  twinkle(32, 13, 14);
  }
  return function(frame = 0) {
    t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_cargo_weight_scale_16bit;
},
function(){
const mobile_beehive_trailer_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, t = 0;
  const cache = new Map();
  const K = "#251728", W = "#fffdf6";
  function rgb(h) {
    let v = cache.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      cache.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rrect(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const dx = Math.max(0, r - i, i - (w - 1 - r)), dy = Math.max(0, r - j, j - (h - 1 - r));
      if (dx * dx + dy * dy <= r * r + r * 0.6) px(x + i, y + j, c);
    }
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      out.push([0, 1].map(k => r * r * r * a[k] + 3 * r * r * s * b[k] + 3 * r * s * s * c[k] + s * s * s * d[k]));
    }
    return out;
  }
  function taper(p, r0, r1, c) {
    for (let i = 1; i < p.length; i++) {
      for (let k = 0; k <= 3; k++) {
        const s = (i - 1 + k / 3) / (p.length - 1);
        const x = p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k / 3;
        const y = p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k / 3;
        const r = r0 + (r1 - r0) * s;
        oval(x, y, r, r, c);
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return x => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)));
  }
  function bar(y0, y1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0 || 1) * 2 - 1 + 0.4) * 1.15)));
  }
  function vg(y0, y1, ramp) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1) + (((x + y) & 1) - 0.5) * 0.08);
  }
  function wave(p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function rnd(i) { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }
  function spark(x, y, r, c = "#ffd84a", edge = "#7a4a22") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      px(x, y, W);
      if (r > 1) { px(x - 1, y, W); px(x + 1, y, W); px(x, y - 1, W); px(x, y + 1, W); }
    }, edge);
  }
  function twinkle(at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  function art() {
  const WD = ["#4c2812", "#744420", "#a06430", "#c88c48", "#ecb870"];
  const shake = (t % 12) < 6 ? 0 : 1;
  const hive = (x, y, blue) => {
    const C = blue ? ["#3c74a8", "#68a8d4", "#94d0ec", "#c8f0fc"] : ["#b89458", "#dcc084", "#f8e4b0", "#fff6d8"];
    part(() => rect(x, y + 3, 14, 12, (a) => (a < x + 3 ? C[3] : a > x + 10 ? C[1] : C[2])), "#33202c");
    part(() => { rect(x - 1, y, 16, 3, C[1]); rect(x, y, 14, 1, C[3]); }, "#33202c");
    rect(x, y + 9, 14, 1, C[0]);
    rect(x + 5, y + 5, 4, 2, C[0]); px(x + 5, y + 5, C[3]);
    rect(x + 3, y + 12, 8, 2, "#3c2414"); rect(x + 3, y + 14, 8, 1, C[3]);
  };
  [15, 31, 47].forEach((x, i) => {
    hive(x, 13 + shake, i % 2 === 0);
    hive(x, 29 + shake, i % 2 === 1);
  });
  part(() => { rect(6, 48 + shake, 9, 2, "#8c94ac"); oval(7, 49 + shake, 2, 2, "#646c88"); });
  part(() => { rect(13, 45 + shake, 50, 6, bar(45 + shake, 51 + shake, WD)); }, "#2c1408");
  for (let x = 22; x < 62; x += 10) rect(x, 46 + shake, 1, 5, WD[1]);
  rect(14, 45 + shake, 48, 1, WD[4]);
  part(() => { rect(10, 50 + shake, 2, 8, "#8c94ac"); rect(8, 58, 6, 2, "#646c88"); });
  for (const cx of [27, 51]) {
    part(() => oval(cx, 54, 7, 7, "#34304a"), "#0c0a18");
    oval(cx, 54, 5, 5, ball(cx, 54, 6, 6, ["#646c88", "#949cb4", "#c8d0e0", "#f4f8ff"]));
    for (let i = 0; i < 4; i++) { const a = t / 48 * TAU + i * TAU / 4; line(cx, 54, cx + Math.cos(a) * 4, 54 + Math.sin(a) * 4, "#545c78"); }
    oval(cx, 54, 1.5, 1.5, "#e8b84a");
    part(() => path([[cx - 9, 52], [cx - 6, 47], [cx + 6, 47], [cx + 9, 52]], "#c4503c", 2), "#2c1408");
  }
  for (let i = 0; i < 2; i++) {
    const a = t / 48 * TAU * (i ? -1 : 1) + i * 2.4;
    const x = i ? 46 + Math.cos(a) * 13 : 20 + Math.cos(a) * 13;
    const y = i ? 13 + Math.sin(a * 2) * 3 : 26 + Math.sin(a) * 15;
    const d = (i ? 1 : -1) * Math.sin(a) > 0 ? 1 : -1;
    part(() => oval(x - d, y - 3, 2, t % 4 < 2 ? 2 : 1, "#e4f8ff"), "#4c6ca4");
    part(() => oval(x, y, 3, 2, (a2) => (Math.abs(a2 - Math.round(x)) % 3 === 1 ? "#3c2410" : "#ffc81c")), "#2c1408");
    px(x + d * 2, y - 1, "#2c1408"); px(x - 1, y - 1, "#fff09c");
  }
  }
  return function(frame = 0) {
    t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mobile_beehive_trailer_16bit;
},
function(){
const scottish_stone_broch_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, t = 0;
  const cache = new Map();
  const K = "#251728", W = "#fffdf6";
  function rgb(h) {
    let v = cache.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      cache.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rrect(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const dx = Math.max(0, r - i, i - (w - 1 - r)), dy = Math.max(0, r - j, j - (h - 1 - r));
      if (dx * dx + dy * dy <= r * r + r * 0.6) px(x + i, y + j, c);
    }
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      out.push([0, 1].map(k => r * r * r * a[k] + 3 * r * r * s * b[k] + 3 * r * s * s * c[k] + s * s * s * d[k]));
    }
    return out;
  }
  function taper(p, r0, r1, c) {
    for (let i = 1; i < p.length; i++) {
      for (let k = 0; k <= 3; k++) {
        const s = (i - 1 + k / 3) / (p.length - 1);
        const x = p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k / 3;
        const y = p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k / 3;
        const r = r0 + (r1 - r0) * s;
        oval(x, y, r, r, c);
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return x => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)));
  }
  function bar(y0, y1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0 || 1) * 2 - 1 + 0.4) * 1.15)));
  }
  function vg(y0, y1, ramp) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1) + (((x + y) & 1) - 0.5) * 0.08);
  }
  function wave(p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function rnd(i) { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }
  function spark(x, y, r, c = "#ffd84a", edge = "#7a4a22") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      px(x, y, W);
      if (r > 1) { px(x - 1, y, W); px(x + 1, y, W); px(x, y - 1, W); px(x, y + 1, W); }
    }, edge);
  }
  function twinkle(at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  function art() {
  const ST = ["#34344a", "#4e5064", "#6c7082", "#8e94a2", "#b4bac2", "#d8dcdc"];
  const half = y => {
    const u = (y - 18) / 40;
    return 15 + Math.pow(Math.max(0, u - 0.3) / 0.7, 1.6) * 8 + Math.pow(Math.max(0, 0.3 - u) / 0.3, 2) * 1.5;
  };
  part(() => oval(34, 56, 27, 5, (x, y) => (rnd(x * 5 + y * 31) > 0.7 ? "#8cc44c" : y < 56 ? "#5ca43c" : "#3c7c34")), "#1c3c20");
  const stone = (x, y) => {
    const row = Math.floor((y + 1) / 4), w = half(y);
    const u = Math.asin(Math.max(-1, Math.min(1, (x - 34) / (w + 0.5))));
    const s = u * 17 / 7 + rnd(row) * 3, col = Math.floor(s);
    const light = Math.cos(u + 0.55);
    let i = 1 + Math.round(light * 3 + (rnd(row * 17 + col * 3) - 0.5) * 1.6);
    if ((y + 1) % 4 === 0 || s - col < 0.14) i -= 2;
    else if ((y + 1) % 4 === 1) i += 1;
    return ST[Math.max(0, Math.min(5, i))];
  };
  const left = [], right = [];
  for (let y = 19; y <= 56; y += 3) { left.push([34 - half(y), y]); right.push([34 + half(y), y]); }
  const top = [[18, 19], [19, 15], [23, 15], [24, 17], [29, 13], [36, 13], [37, 15], [43, 15], [44, 18], [50, 19]];
  part(() => poly(left.concat([[34 - half(56), 56], [34, 58], [34 + half(56), 56]], right.reverse(), top.reverse()), stone), "#1c1828");
  part(() => oval(34, 19, 13, 4, (x, y) => ((x + y * 3) % 6 === 0 ? ST[0] : y < 19 ? ST[2] : ST[1])), ST[4]);
  oval(34, 20, 8, 2, "#1c1828");
  part(() => poly([[29, 56], [29, 48], [31, 46], [37, 46], [39, 48], [39, 56]], "#1c1424"), ST[1]);
  part(() => rect(27, 43, 15, 3, ST[4]), "#1c1828"); rect(28, 43, 12, 1, ST[5]);
  rect(33, 49, 1, 8, "#3c2c30");
  for (const [x, y] of [[21, 33], [46, 41]]) { rect(x, y, 3, 4, "#1c1424"); rect(x, y - 1, 3, 1, ST[5]); }
  for (const [x, y] of [[13, 54], [18, 56], [49, 55], [55, 53], [46, 57], [23, 57]]) { path([[x, y], [x - 1, y - 3]], "#8cc44c"); path([[x + 1, y], [x + 2, y - 2]], "#5ca43c"); }
  oval(12, 56, 1, 1, "#ffe45c"); oval(56, 55, 1, 1, "#f48cc0");
  const k = t / 48;
  const fx = 44 + Math.sin(k * TAU * 2) * 3 + k * 12, fy = 19 - Math.sin(Math.min(1, k * 1.4) * Math.PI / 2) * 9 + Math.max(0, k - 0.75) * 4;
  const tilt = Math.cos(k * TAU * 2) * 3;
  part(() => taper(bez([fx - 5, fy + 3 - tilt / 2], [fx - 2, fy - 1], [fx + 2, fy - 2], [fx + 5, fy - 2 + tilt / 2], 10), 0.6, 2.2, "#ffffff"), "#545c84");
  path([[fx - 7, fy + 4 - tilt / 2], [fx - 3, fy + 1], [fx + 3, fy - 2]], "#8c94bc");
  const gx = 12 + Math.round(wave(48) * 3), gy = 12 + Math.round(wave(24) * 1.5), f = wave(12) > 0 ? -2 : 1;
  part(() => { path([[gx - 5, gy + f], [gx - 2, gy - 1], [gx, gy + 1], [gx + 2, gy - 1], [gx + 5, gy + f]], "#ffffff", 2); }, "#343c5c");
  }
  return function(frame = 0) {
    t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return scottish_stone_broch_16bit;
},
function(){
const aurora_silk_whip_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, t = 0;
  const cache = new Map();
  const K = "#251728", W = "#fffdf6";
  function rgb(h) {
    let v = cache.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      cache.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rrect(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const dx = Math.max(0, r - i, i - (w - 1 - r)), dy = Math.max(0, r - j, j - (h - 1 - r));
      if (dx * dx + dy * dy <= r * r + r * 0.6) px(x + i, y + j, c);
    }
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      out.push([0, 1].map(k => r * r * r * a[k] + 3 * r * r * s * b[k] + 3 * r * s * s * c[k] + s * s * s * d[k]));
    }
    return out;
  }
  function taper(p, r0, r1, c) {
    for (let i = 1; i < p.length; i++) {
      for (let k = 0; k <= 3; k++) {
        const s = (i - 1 + k / 3) / (p.length - 1);
        const x = p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k / 3;
        const y = p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k / 3;
        const r = r0 + (r1 - r0) * s;
        oval(x, y, r, r, c);
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return x => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)));
  }
  function bar(y0, y1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0 || 1) * 2 - 1 + 0.4) * 1.15)));
  }
  function vg(y0, y1, ramp) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1) + (((x + y) & 1) - 0.5) * 0.08);
  }
  function wave(p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function rnd(i) { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }
  function spark(x, y, r, c = "#ffd84a", edge = "#7a4a22") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      px(x, y, W);
      if (r > 1) { px(x - 1, y, W); px(x + 1, y, W); px(x, y - 1, W); px(x, y + 1, W); }
    }, edge);
  }
  function twinkle(at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  function art() {
  const SEG = 90;
  const pts = [];
  const base = bez([19, 47], [60, 49], [6, 19], [48, 17], SEG);
  for (let i = 0; i <= SEG; i++) {
    const s = i / SEG;
    const off = Math.sin(s * 11 - t / 24 * TAU) * 4 * Math.min(1, s * 2.2);
    pts.push([base[i][0] + off * 0.45, base[i][1] + off * 0.85]);
  }
  const C = [["#0c7c58", "#1cc084", "#8cfcc4"], ["#0c7898", "#1cbcd4", "#94f4fc"], ["#1c48b0", "#3480ec", "#9cccff"], ["#4c28a4", "#7c4ce4", "#c8a8ff"], ["#8c249c", "#cc4cd4", "#ffaef4"]];
  const width = s => 1.6 + Math.sin(Math.min(1, s * 1.1) * Math.PI) * 3.4 + Math.sin(s * 17 - t / 12 * Math.PI) * 0.8;
  part(() => {
    for (let i = 0; i <= SEG; i++) {
      const s = i / SEG, c = C[Math.min(4, Math.floor(s * 5))], r = width(s);
      oval(pts[i][0], pts[i][1], r, r, c[1]);
    }
  }, "#1c1448");
  for (let i = 3; i <= SEG; i++) {
    const s = i / SEG, c = C[Math.min(4, Math.floor(s * 5))], r = width(s);
    const x = pts[i][0], y = pts[i][1];
    px(x, y - r + 1, c[2]);
    if ((i + 96 - t * 2) % 24 < 8) { px(x, y - r + 2, c[2]); px(x, y - 1, W); }
    px(x, y + r - 1, c[0]); px(x, y + r - 2, c[0]);
  }
  const AG = ["#4c5470", "#7c86a4", "#acb6cc", "#dce4f4", "#ffffff"];
  part(() => taper([[11, 57], [20, 47]], 3.6, 3.6, ball(13, 48, 14, 14, AG)), "#1c1c38");
  for (const [x, y] of [[13, 55], [17, 50]]) {
    path([[x - 2, y], [x + 2, y]], "#ffd43c"); path([[x, y - 2], [x, y + 2]], "#ffd43c"); px(x, y, W);
  }
  part(() => { oval(9, 58, 3, 2.5, ball(9, 58, 4, 3.5, AG)); taper([[17, 44], [23, 50]], 1.8, 1.8, "#ffcc34"); }, "#4c2c10");
  px(18, 45, "#fff4a0"); oval(20, 47, 1, 1, "#34d4ec");
  const tip = pts[SEG];
  spark(tip[0] + 2, tip[1], 3 + (t % 8 < 4 ? 1 : 0), "#ffec5c", "#6c3c94");
  for (let i = 0; i < 7; i++) {
    const k = (t + i * 7) % 24;
    if (k > 18) continue;
    const a = -2.4 + i * 0.75;
    spark(tip[0] + Math.cos(a) * (3 + k / 3), tip[1] + Math.sin(a) * (3 + k / 3) + k * k / 50, k > 4 && k < 12 ? 2 : 1, i % 2 ? "#8cfcf0" : "#ffd4fc", "#4c2c84");
  }
  twinkle(10, 14, 16, "#9ce4ff", "#3c3c94");
  twinkle(30, 54, 55, "#c8ffb4", "#1c6c5c");
  }
  return function(frame = 0) {
    t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return aurora_silk_whip_16bit;
},
function(){
const bleeding_tooth_mushroom_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, t = 0;
  const cache = new Map();
  const K = "#251728", W = "#fffdf6";
  function rgb(h) {
    let v = cache.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      cache.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rrect(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const dx = Math.max(0, r - i, i - (w - 1 - r)), dy = Math.max(0, r - j, j - (h - 1 - r));
      if (dx * dx + dy * dy <= r * r + r * 0.6) px(x + i, y + j, c);
    }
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      out.push([0, 1].map(k => r * r * r * a[k] + 3 * r * r * s * b[k] + 3 * r * s * s * c[k] + s * s * s * d[k]));
    }
    return out;
  }
  function taper(p, r0, r1, c) {
    for (let i = 1; i < p.length; i++) {
      for (let k = 0; k <= 3; k++) {
        const s = (i - 1 + k / 3) / (p.length - 1);
        const x = p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k / 3;
        const y = p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k / 3;
        const r = r0 + (r1 - r0) * s;
        oval(x, y, r, r, c);
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return x => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)));
  }
  function bar(y0, y1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0 || 1) * 2 - 1 + 0.4) * 1.15)));
  }
  function vg(y0, y1, ramp) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1) + (((x + y) & 1) - 0.5) * 0.08);
  }
  function wave(p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function rnd(i) { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }
  function spark(x, y, r, c = "#ffd84a", edge = "#7a4a22") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      px(x, y, W);
      if (r > 1) { px(x - 1, y, W); px(x + 1, y, W); px(x, y - 1, W); px(x, y + 1, W); }
    }, edge);
  }
  function twinkle(at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  function art() {
  const WH = ["#b8a8c0", "#d8ccd8", "#efe8ea", "#fbf7f2", "#ffffff"];
  part(() => oval(34, 58, 27, 5, (x, y) => (rnd(x * 11 + y * 7) > 0.65 ? "#84b83c" : y < 58 ? "#5c9434" : "#3c682c")), "#1c3418");
  part(() => poly([[25, 37], [43, 37], [41, 48], [45, 57], [40, 60], [28, 60], [23, 57], [27, 48]], tube(21, 47, WH)), "#5c3c54");
  for (const [x, y] of [[30, 45], [33, 51], [37, 47], [31, 56], [39, 55]]) path([[x, y], [x, y + 2]], WH[1]);
  for (let x = 12; x <= 56; x += 4) part(() => poly([[x - 2, 35], [x + 2, 35], [x, 40 + (x % 3) * 1.5]], "#e8c8c8"), "#6c4454");
  const bumps = [[14, 31, 8], [22, 22, 10], [34, 18, 12], [46, 22, 10], [54, 31, 8], [34, 29, 14], [23, 31, 10], [45, 31, 10]];
  const shade = ball(31, 25, 33, 23, WH);
  part(() => { for (const [x, y, r] of bumps) oval(x, y, r, r * 0.82, shade); }, "#5c3c54");
  for (let i = 0; i < 85; i++) {
    const x = 10 + rnd(i) * 48, y = 11 + rnd(i + 100) * 27;
    const nx = (x - 34) / 27, ny = (y - 27) / 15;
    if (nx * nx + ny * ny > 1) continue;
    px(x, y, i % 3 ? "#ffffff" : "#d0c0d0");
  }
  const RB = ["#6c0424", "#b40c30", "#ec1c38", "#ff6068"];
  const drops = [[19, 25, 3.2, 0], [30, 16, 2.6, 2], [42, 19, 3.6, 4], [33, 29, 4, 1], [50, 30, 2.8, 3], [23, 34, 2, 5], [44, 33, 2.2, 0.5], [13, 32, 1.6, 3.5]];
  drops.forEach(([x, y, r, ph], i) => {
    const g = r + wave(24, ph) * 0.7;
    oval(x, y + 1, g + 1, g + 0.6, "#e8a8b8");
    part(() => oval(x, y, g, g * 0.95, ball(x + 0.5, y + 0.5, g + 1, g + 1, RB)), "#4c0418");
    if (g > 2.3) { rect(x - g * 0.5, y - g * 0.55, 2, 1, "#ffffff"); px(x - g * 0.5, y - g * 0.55 + 1, "#ffd0d4"); px(x + g * 0.45, y + g * 0.35, "#ff9ca4"); }
    else px(x - 1, y - 1, W);
  });
  const k = t / 48;
  const dy = k < 0.5 ? 0 : (k - 0.5) * (k - 0.5) * 100;
  const fy = Math.min(55, 37 + dy);
  part(() => { oval(54, fy, 1.6, 2 + (dy > 0 && fy < 55 ? 0.6 : 0), RB[2]); px(54, fy - 3, RB[2]); }, "#4c0418");
  px(53, fy - 1, W);
  for (const [x, y] of [[13, 56], [18, 60], [52, 59], [56, 55]]) { path([[x, y], [x - 2, y - 4]], "#84b83c"); path([[x, y], [x + 1, y - 5]], "#a8d44c"); }
  twinkle(6, 45, 15, "#ffd4e0", "#8c1c3c");
  twinkle(22, 17, 21, "#ffd4e0", "#8c1c3c");
  twinkle(38, 37, 27, "#ffd4e0", "#8c1c3c");
  }
  return function(frame = 0) {
    t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bleeding_tooth_mushroom_16bit;
},
function(){
const mon_prism_chameleon_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, t = 0;
  const cache = new Map();
  const K = "#251728", W = "#fffdf6";
  function rgb(h) {
    let v = cache.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      cache.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rrect(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const dx = Math.max(0, r - i, i - (w - 1 - r)), dy = Math.max(0, r - j, j - (h - 1 - r));
      if (dx * dx + dy * dy <= r * r + r * 0.6) px(x + i, y + j, c);
    }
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      out.push([0, 1].map(k => r * r * r * a[k] + 3 * r * r * s * b[k] + 3 * r * s * s * c[k] + s * s * s * d[k]));
    }
    return out;
  }
  function taper(p, r0, r1, c) {
    for (let i = 1; i < p.length; i++) {
      for (let k = 0; k <= 3; k++) {
        const s = (i - 1 + k / 3) / (p.length - 1);
        const x = p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k / 3;
        const y = p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k / 3;
        const r = r0 + (r1 - r0) * s;
        oval(x, y, r, r, c);
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return x => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)));
  }
  function bar(y0, y1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0 || 1) * 2 - 1 + 0.4) * 1.15)));
  }
  function vg(y0, y1, ramp) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1) + (((x + y) & 1) - 0.5) * 0.08);
  }
  function wave(p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function rnd(i) { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }
  function spark(x, y, r, c = "#ffd84a", edge = "#7a4a22") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      px(x, y, W);
      if (r > 1) { px(x - 1, y, W); px(x + 1, y, W); px(x, y - 1, W); px(x, y + 1, W); }
    }, edge);
  }
  function twinkle(at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  function art() {
  const HUE = [["#a81c4c", "#ec3c68", "#ff94a8"], ["#c4581c", "#fc8c34", "#ffc884"], ["#b89c14", "#f8dc3c", "#fff4a4"], ["#188c5c", "#34cc80", "#a4f8bc"], ["#1470ac", "#2cb0e8", "#a0e8ff"], ["#4c34ac", "#7c64ec", "#c4b4ff"]];
  const shift = t / 8;
  const col = (ph, s) => HUE[Math.floor(ph + shift) % 6][s];
  part(() => taper([[9, 56], [24, 54], [44, 56], [59, 53]], 3, 2.4, bar(51, 58, ["#4c2814", "#744424", "#a06838", "#c89458"])), "#24100c");
  path([[14, 54], [24, 53]], "#e4b478"); path([[36, 55], [46, 56]], "#4c2814");
  part(() => { oval(12, 50, 3, 2, "#54c44c"); oval(56, 58, 4, 2, "#54c44c"); }, "#144c24");
  const sw = wave(48) * 1.6;
  const tail = [];
  for (let i = 0; i <= 40; i++) {
    const s = i / 40, a = -2.2 + s * 7.6, r = 11.5 * (1 - s * 0.78);
    tail.push([48.5 + Math.cos(a) * r + sw * s, 40 + Math.sin(a) * r]);
  }
  tail.unshift([39, 33]);
  part(() => {
    for (let i = tail.length - 1; i >= 0; i--) {
      const r = 4.2 - i / tail.length * 3;
      oval(tail[i][0], tail[i][1], r, r, col(2 + i / 7, 1));
    }
  }, "#1c1444");
  for (let i = 2; i < tail.length - 3; i += 3) { px(tail[i][0], tail[i][1] - 1, W); px(tail[i][0] + 1, tail[i][1] + 1, col(2 + i / 7, 0)); }
  const leg = (x, fx, ph) => {
    part(() => { taper([[x, 38], [x - 4, 45], [fx, 51]], 3, 2, col(ph, 1)); oval(fx - 2, 52, 2, 1.5, col(ph, 2)); oval(fx + 2, 52, 2, 1.5, col(ph, 1)); }, "#1c1444");
    path([[x - 1, 39], [x - 4, 44]], col(ph, 2));
  };
  leg(29, 28, 3);
  leg(43, 43, 4);
  const V = {
    a: [17, 29], b: [26, 21], c: [37, 19], d: [46, 24], e: [49, 33], f: [42, 41], g: [30, 43], h: [20, 39], m: [28, 31], n: [39, 30]
  };
  const faces = [["a", "b", "m", 0, 2], ["b", "c", "m", 0.7, 1], ["c", "n", "m", 1.4, 2], ["c", "d", "n", 2.1, 1], ["d", "e", "n", 2.8, 0], ["e", "f", "n", 3.5, 0], ["f", "g", "n", 2.6, 1], ["g", "m", "n", 1.8, 2], ["g", "h", "m", 1.1, 0], ["h", "a", "m", 0.5, 1]];
  part(() => { for (const [a, b, c, ph, s] of faces) poly([V[a], V[b], V[c]], col(ph, s)); }, "#1c1444");
  for (const [a, b] of [["a", "m"], ["b", "m"], ["c", "m"], ["c", "n"], ["d", "n"], ["e", "n"], ["f", "n"], ["g", "n"], ["g", "m"], ["h", "m"], ["m", "n"]]) line(V[a][0], V[a][1], V[b][0], V[b][1], "#f4fcff");
  for (const [x, y] of [[29, 18], [36, 16], [43, 19]]) part(() => poly([[x - 3, y + 4], [x, y - 2], [x + 3, y + 4]], col(x / 7, 2)), "#1c1444");
  part(() => {
    poly([[6, 34], [10, 27], [15, 21], [23, 15], [27, 23], [26, 34], [19, 40], [9, 39]], col(0.3, 1));
  }, "#1c1444");
  poly([[10, 27], [15, 21], [23, 15], [20, 26]], col(0.3, 2));
  poly([[9, 39], [19, 40], [26, 34], [18, 34]], col(0.3, 0));
  line(23, 15, 20, 26, "#f4fcff"); line(20, 26, 26, 34, "#f4fcff");
  path([[7, 35], [13, 36], [18, 34]], "#1c1444");
  part(() => oval(17, 28, 5, 5, col(3.3, 2)), "#1c1444");
  const look = Math.round(wave(24));
  rrect(15 + look, 26, 4, 4, 1, "#1c1028"); px(15 + look, 26, W); px(16 + look, 26, W);
  const beam = 6 + (t % 24) * 2.6;
  for (let y = 18; y < 42; y++) { const x = beam + (34 - y) * 0.5; const i = y * N + Math.round(x); if (x > 2 && x < 65 && main[i] && main[i] !== rgb("#1c1444")) { px(x, y, W); } }
  twinkle(4, 52, 17, "#9cf4ff", "#3c3c94");
  twinkle(20, 10, 16, "#ffd4fc", "#6c2c84");
  twinkle(36, 36, 9, "#fff49c", "#8c5c14");
  }
  return function(frame = 0) {
    t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mon_prism_chameleon_16bit;
},
function(){
const wooden_oshizushi_mold_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, t = 0;
  const cache = new Map();
  const K = "#251728", W = "#fffdf6";
  function rgb(h) {
    let v = cache.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      cache.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rrect(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const dx = Math.max(0, r - i, i - (w - 1 - r)), dy = Math.max(0, r - j, j - (h - 1 - r));
      if (dx * dx + dy * dy <= r * r + r * 0.6) px(x + i, y + j, c);
    }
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      out.push([0, 1].map(k => r * r * r * a[k] + 3 * r * r * s * b[k] + 3 * r * s * s * c[k] + s * s * s * d[k]));
    }
    return out;
  }
  function taper(p, r0, r1, c) {
    for (let i = 1; i < p.length; i++) {
      for (let k = 0; k <= 3; k++) {
        const s = (i - 1 + k / 3) / (p.length - 1);
        const x = p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k / 3;
        const y = p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k / 3;
        const r = r0 + (r1 - r0) * s;
        oval(x, y, r, r, c);
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return x => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)));
  }
  function bar(y0, y1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0 || 1) * 2 - 1 + 0.4) * 1.15)));
  }
  function vg(y0, y1, ramp) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1) + (((x + y) & 1) - 0.5) * 0.08);
  }
  function wave(p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function rnd(i) { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }
  function spark(x, y, r, c = "#ffd84a", edge = "#7a4a22") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      px(x, y, W);
      if (r > 1) { px(x - 1, y, W); px(x + 1, y, W); px(x, y - 1, W); px(x, y + 1, W); }
    }, edge);
  }
  function twinkle(at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  function art() {
  const HK = ["#9c6c40", "#c49460", "#e4bc84", "#f6d8a4", "#ffeac4", "#fff8e4"];
  const k = t / 48;
  const press = Math.round(k < 0.2 ? 0 : k < 0.4 ? (k - 0.2) / 0.2 * 5 : k < 0.7 ? 5 : k < 0.9 ? (0.9 - k) / 0.2 * 5 : 0);
  const salY = 29 + press, riceY = 38 + Math.round(press * 0.7);
  const grain = base => (x, y) => (Math.sin(x * 1.9 + Math.sin(y * 0.3) * 2.5) > 0.85 ? HK[base - 1] : HK[base]);
  part(() => poly([[13, 30], [19, 23], [61, 23], [55, 30]], HK[1]), "#4c2c18");
  part(() => rect(13, riceY, 42, 52 - riceY, (x, y) => (y < riceY + 1 ? "#ffffff" : x > 49 ? "#ece4d4" : "#fbf6ea")), "#7c6450");
  for (let i = 0; i < 34; i++) {
    const x = 15 + rnd(i) * 36, y = riceY + 2 + rnd(i + 50) * (48 - riceY);
    path([[x, y], [x + 1, y]], i % 3 ? "#d8ccb4" : "#ffffff");
  }
  part(() => rect(13, salY, 42, riceY - salY, (x, y) => {
    if ((x + (y - salY) * 2) % 11 < 2) return "#ffc4a4";
    return y < salY + 2 ? "#ff8c64" : y > riceY - 3 ? "#d83c2c" : "#f4603c";
  }), "#8c1c14");
  const g = 15 + ((t * 2) % 40);
  rect(g, salY + 1, 4, 1, "#fff0e4"); rect(16, salY + 2, 2, 1, "#ffe0cc");
  path([[13, riceY + 2], [20, riceY + 3], [27, riceY + 2]], "#4c9c3c");
  const ly = 19 + press;
  part(() => poly([[13, ly + 5], [19, ly], [61, ly], [55, ly + 5]], grain(4)), "#4c2c18");
  part(() => rect(13, ly + 5, 42, salY - ly - 5, grain(2)), "#4c2c18");
  rect(14, ly + 5, 40, 1, HK[5]);
  part(() => { rect(25, ly - 6, 5, 8, tube(25, 30, HK)); rect(43, ly - 6, 5, 8, tube(43, 48, HK)); });
  part(() => rrect(21, ly - 10, 32, 5, 2, bar(ly - 10, ly - 5, HK)));
  rect(24, ly - 9, 24, 1, HK[5]);
  const wall = (x) => {
    part(() => poly([[x, 27], [x + 6, 20], [x + 9, 20], [x + 3, 27]], HK[5]), "#4c2c18");
    part(() => poly([[x + 3, 27], [x + 9, 20], [x + 9, 46], [x + 3, 53]], HK[1]), "#4c2c18");
    part(() => rect(x, 27, 4, 27, grain(x < 34 ? 4 : 3)), "#4c2c18");
    rect(x, 28, 1, 25, HK[5]);
  };
  wall(8);
  wall(54);
  part(() => poly([[55, 52], [62, 45], [62, 53], [55, 60]], HK[1]), "#4c2c18");
  part(() => rect(6, 52, 53, 9, grain(3)), "#4c2c18");
  rect(7, 52, 51, 1, HK[5]); rect(7, 59, 51, 1, HK[2]);
  for (const x of [11, 57]) { oval(x, 56, 1.5, 1.5, HK[1]); px(x - 1, 55, HK[0]); }
  if (press >= 5) { for (const d of [[10, 14], [59, 13]]) spark(d[0], d[1], t % 6 < 3 ? 2 : 1); }
  twinkle(2, 32, salY + 3, "#ffffff", "#b4341c");
  twinkle(36, 46, riceY + 8);
  }
  return function(frame = 0) {
    t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return wooden_oshizushi_mold_16bit;
}
]);
