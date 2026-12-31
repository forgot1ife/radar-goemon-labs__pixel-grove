window.pixelBatch("8311-16bit",[
function(){
const raw_gold_thread_spool_16bit = (() => {
  // 輝く金糸が木芯に巻かれた織物金糸　12fps・48コマ
  const N = 72, PAD = (N - 68) / 2, K = "#251728", W = "#ffffff", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function u32(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 - PAD || y < 3 - PAD || x > N - 4 - PAD || y > N - 4 - PAD) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    x += PAD; y += PAD;
    cur[y * N + x] = u32(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? u32(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 全体のシルエットに濃い外周線を足す
  function rim() {
    const e = u32(K);
    for (let i = N + 1; i < N * N - N - 1; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) temp[i] = 1;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = e; temp[i] = 0; }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * a - 0.6 * b + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function ease(v) { v = clamp(v); return v * v * (3 - 2 * v); }
  function star(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t], c);
  }

  const art = function (f, T) {
  const WOOD = ["#4e2610", "#7a4218", "#a86428", "#d08c40", "#eeb868"];
  const GOLD = ["#8a4c04", "#c07c08", "#eaac14", "#ffd93c", "#fff29a", "#fffff0"];
  const flange = y => {
    part(() => { oval(34, y + 4, 23, 6, tube(11, 57, WOOD)); rect(11, y, 47, 5, tube(11, 57, WOOD)); });
    part(() => oval(34, y, 23, 6, (x, yy) => pick(WOOD, 0.95 - (x - 11) / 80 - (yy - y + 6) / 30, x, yy, 0.8)), "#3a1a0a");
    arc(34, y, 17, 4, 0, TAU, WOOD[2]);
    arc(34, y, 11, 2.5, 0.3, 2.9, WOOD[2]);
  };
  flange(52);
  part(() => {
    for (let y = 16; y <= 51; y++) {
      const bulge = Math.round(Math.sin((y - 16) / 35 * Math.PI) * 2);
      for (let x = 17 - bulge; x <= 51 + bulge; x++) {
        const groove = (y + Math.round(Math.sin((x - 34) / 17 * 1.5) * 2)) % 3;
        const c = Math.cos(((x - 34) / 19 + 0.35) * 1.25);
        let i = Math.floor(c * 3.6) + (groove === 0 ? -1 : groove === 1 ? 1 : 0);
        const s = (x + y * 0.7 - f * 2 + 960) % 48;
        if (s < 7) i += s > 1 && s < 5 ? 2 : 1;
        px(x, y, GOLD[Math.max(0, Math.min(5, i))]);
      }
    }
  }, "#5c2c02");
  path([[18, 40], [30, 37], [42, 33], [50, 28]], GOLD[1]);
  path([[18, 39], [30, 36], [42, 32], [50, 27]], GOLD[4]);
  arc(34, 17, 16, 4, 0.2, 2.9, GOLD[0]);
  flange(11);
  part(() => oval(34, 10, 5, 2, "#2a1206"), "#eeb868");
  const sway = Math.sin(T * 2) * 1.5;
  part(() => path([[50, 44], [57, 46 + sway], [60, 52], [56, 57 + sway], [58, 62]], GOLD[3], 2), "#5c2c02");
  path([[51, 44], [57, 46 + sway], [59, 50]], GOLD[4]);
  line(14, 9, 22, 7, "#ffdfa0");
  twinkle(f, 0, 24, 24, "#ffd93c");
  twinkle(f, 14, 45, 39, "#ffd93c");
  twinkle(f, 30, 29, 46, "#ffd93c");
  twinkle(f, 40, 49, 21, "#ffd93c");
  rim();
};

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return raw_gold_thread_spool_16bit;
},
function(){
const mexican_guitarron_bass_16bit = (() => {
  // 背中が丸く膨らむ大型の低音ギターロン　12fps・48コマ
  const N = 76, PAD = (N - 68) / 2, K = "#251728", W = "#ffffff", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function u32(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 - PAD || y < 3 - PAD || x > N - 4 - PAD || y > N - 4 - PAD) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    x += PAD; y += PAD;
    cur[y * N + x] = u32(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? u32(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 全体のシルエットに濃い外周線を足す
  function rim() {
    const e = u32(K);
    for (let i = N + 1; i < N * N - N - 1; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) temp[i] = 1;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = e; temp[i] = 0; }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * a - 0.6 * b + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function ease(v) { v = clamp(v); return v * v * (3 - 2 * v); }
  function star(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t], c);
  }

  const art = function (f, T) {
  const AM = ["#5c200a", "#8e3a0c", "#be5c12", "#e88820", "#ffb844", "#ffe08a"];
  const DK = ["#2a0e08", "#4a1c0c", "#6e2c10", "#944018"];
  const bounce = -Math.round(Math.abs(Math.sin(T * 2)) * 2);
  const b = y => y + bounce;
  part(() => { oval(39, b(46), 20, 17, ball(32, b(40), 30, 26, DK)); oval(38, b(31), 13, 9, DK[2]); });
  part(() => {
    oval(32, b(46), 20, 16.5, ball(32, b(46), 24, 20, AM));
    oval(32, b(31), 13, 9, ball(32, b(33), 18, 14, AM));
    rect(21, b(34), 23, 6, (x, y) => ball(32, b(42), 22, 20, AM)(x, y));
  }, "#3a1206");
  for (let i = 0; i < 40; i++) {
    const a = i / 40 * TAU;
    const x = 32 + Math.cos(a) * 18, y = b(46) + Math.sin(a) * 14.5;
    if (y > b(36)) px(x, y, i % 2 ? "#fff0d0" : (i % 4 ? "#1e7a5a" : "#c82030"));
  }
  arc(32, b(31), 11, 7, 3.0, 6.4, "#fff0d0");
  part(() => oval(32, b(39), 7, 6, (x, y) => "#1a0806"), "#fff0d0");
  arc(32, b(39), 9, 8, 0, TAU, "#c82030");
  for (let i = 0; i < 12; i++) px(32 + Math.cos(i / 12 * TAU) * 9, b(39) + Math.sin(i / 12 * TAU) * 8, "#ffe66d");
  arc(32, b(39), 5, 4, 3.3, 4.8, "#4a1c0c");
  part(() => poly([[22, b(52)], [42, b(52)], [40, b(56)], [24, b(56)]], (x, y) => y < b(53) ? "#6e3a22" : "#2a0e08"));
  part(() => rect(28, b(13), 9, 20, (x, y) => (y - b(13)) % 4 === 3 ? "#d8c8a8" : x < 31 ? "#5a2c14" : "#3a1a0c"));
  part(() => {
    poly([[27, b(14)], [25, b(7)], [28, b(4)], [32, b(6)], [36, b(4)], [39, b(7)], [37, b(14)]], (x, y) => ball(30, b(8), 10, 9, AM)(x, y));
  }, "#3a1206");
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const y = b(5 + i * 4), x = 32 + s * (10 - (i === 0 ? 0 : 1));
      part(() => { line(32 + s * 6, y + 1, x, y + 1, "#c0cade"); oval(x + s, y + 1, 1.8, 1.4, s < 0 ? "#fff6e0" : "#d8c8a8"); });
    }
  }
  oval(32, b(8), 1.2, 1.2, "#c82030");
  for (let k = 0; k < 6; k++) {
    const x = 27 + k * 2;
    const amp = Math.sin(f * Math.PI / 2 + k * 2) * (k % 2 ? 1 : 1.4);
    for (let y = b(9); y <= b(53); y++) {
      const v = clamp((y - b(24)) / 28);
      const off = y > b(24) ? Math.round(Math.sin(v * Math.PI) * amp) : 0;
      const nx = y < b(32) ? 32 + (x - 32) * 0.65 : x;
      px(nx + off, y, k % 2 ? "#f4f0e4" : "#b8a890");
    }
  }
  rect(26, b(53), 13, 1, "#fff6e0");
  arc(32, b(46), 17, 14, 2.5, 3.5, AM[5], 2);
  arc(32, b(31), 10, 6, 3.4, 4.2, "#fff4c8");
  const note = (x, y, c) => part(() => { oval(x - 1, y + 4, 2, 1.5, c); line(x + 1, y - 2, x + 1, y + 4, c); line(x + 1, y - 2, x + 4, y, c, 2); });
  const p = (f % 24) / 24;
  note(10 - p * 3, 32 - p * 20, "#ffd93c");
  note(55 + p * 3, 27 - ((p + 0.5) % 1) * 18, "#7ad8ff");
  twinkle(f, 10, 22, b(44), "#ffe08a");
  rim();
};

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mexican_guitarron_bass_16bit;
},
function(){
const web_accordion_fold_rows_16bit = (() => {
  // 矢印の回転で見出しが開閉する折畳みUI　12fps・48コマ
  const N = 68, PAD = (N - 68) / 2, K = "#251728", W = "#ffffff", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function u32(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 - PAD || y < 3 - PAD || x > N - 4 - PAD || y > N - 4 - PAD) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    x += PAD; y += PAD;
    cur[y * N + x] = u32(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? u32(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 全体のシルエットに濃い外周線を足す
  function rim() {
    const e = u32(K);
    for (let i = N + 1; i < N * N - N - 1; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) temp[i] = 1;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = e; temp[i] = 0; }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * a - 0.6 * b + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function ease(v) { v = clamp(v); return v * v * (3 - 2 * v); }
  function star(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t], c);
  }

  const art = function (f, T) {
  const open = f < 14 ? 1 : f < 22 ? 1 - ease((f - 14) / 8) : f < 34 ? 0 : f < 42 ? ease((f - 34) / 8) : 1;
  const panel = Math.round(open * 20);
  const top = Math.round(34 - (34 + panel) / 2);
  const bar = (y, fill, lip, edge) => part(() => {
    rect(6, y + 1, 56, 8, fill);
    rect(7, y, 54, 1, W);
    rect(7, y + 9, 54, 1, lip);
    rect(6, y + 8, 56, 1, lip);
  }, edge);
  const skeleton = (x, y, w, c) => { rect(x, y, w, 2, c); px(x - 1, y, c); px(x + w, y + 1, c); };
  const chevron = (x, y) => { path([[x - 2, y - 2], [x, y], [x - 2, y + 2]], "#9aa4be", 1); };
  const hy = top + 12;
  bar(top, (x, y) => y < top + 4 ? "#ffffff" : "#eef1f9", "#b8c0d8", K);
  skeleton(19, top + 4, 24, "#a8b0c8");
  chevron(14, top + 5);
  oval(56, top + 5, 2, 2, "#c4cce0");
  const by = hy + 12 + panel;
  if (panel > 0) {
    part(() => {
      rect(8, hy + 10, 52, panel, (x, y) => x < 11 ? "#3a8cf0" : y === hy + 10 ? "#b0c4ee" : "#dce8ff");
    });
    const rows = [[16, 34, "#6e8cc8"], [16, 40, "#8ea8da"], [16, 26, "#8ea8da"]];
    rows.forEach((r, i) => {
      const y = hy + 13 + i * 6;
      if (y + 1 < hy + 10 + panel) {
        oval(14, y + 0.5, 1, 1, "#3a8cf0");
        skeleton(r[0] + 2, y, r[1], r[2]);
        const shine = (f * 3 + i * 9) % 60;
        for (let k = 0; k < 5; k++) if (shine + k + 17 < 18 + r[1]) rect(18 + shine + k, y, 1, 2, "#c0d4ff");
      }
    });
  }
  bar(hy, (x, y) => y < hy + 4 ? "#f4f8ff" : "#dde8fc", "#8ea4d4", K);
  skeleton(22, hy + 3, 26, "#2c4a8c");
  skeleton(22, hy + 6, 16, "#8ea4d4");
  const a = (open - 1) * Math.PI / 2;
  const rot = (x, y) => [14 + x * Math.cos(a) - y * Math.sin(a), hy + 4.5 + x * Math.sin(a) + y * Math.cos(a)];
  part(() => poly([rot(-4.5, -2.5), rot(4.5, -2.5), rot(0, 4)], (x, y) => y < hy + 4 ? "#6cc0ff" : "#1e6ad8"), "#0c2c6c");
  oval(55, hy + 4.5, 2.5, 2.5, open > 0.5 ? "#34c46a" : "#a8b0c8");
  px(54, hy + 3, W);
  bar(by, (x, y) => y < by + 4 ? "#ffffff" : "#eef1f9", "#b8c0d8", K);
  skeleton(19, by + 4, 30, "#a8b0c8");
  chevron(14, by + 5);
  oval(56, by + 5, 2, 2, "#c4cce0");
  const tap = f >= 9 && f < 17 ? f - 9 : f >= 29 && f < 37 ? f - 29 : -1;
  const press = tap >= 4 ? 0 : tap >= 0 ? 1 : 0;
  if (tap >= 4) {
    arc(16, hy + 6, 3 + (tap - 4) * 2, 3 + (tap - 4) * 1.5, 0, TAU, "#3a8cf0");
  }
  const mx = tap >= 0 ? 17 : 42 + Math.round(Math.sin(T * 2) * 2), my = (tap >= 0 ? hy + 6 : hy + 10) + press;
  part(() => poly([[mx, my], [mx + 9, my + 8], [mx + 5, my + 8], [mx + 7, my + 13], [mx + 4, my + 14], [mx + 2, my + 10], [mx, my + 12]], (x, y) => x < mx + 3 ? "#ffffff" : "#d4dcf0"));
  rim();
};

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return web_accordion_fold_rows_16bit;
},
function(){
const animal_indian_giant_squirrel_16bit = (() => {
  // 紫と赤茶とクリームに彩られたオオリス　12fps・48コマ
  const N = 76, PAD = (N - 68) / 2, K = "#251728", W = "#ffffff", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function u32(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 - PAD || y < 3 - PAD || x > N - 4 - PAD || y > N - 4 - PAD) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    x += PAD; y += PAD;
    cur[y * N + x] = u32(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? u32(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 全体のシルエットに濃い外周線を足す
  function rim() {
    const e = u32(K);
    for (let i = N + 1; i < N * N - N - 1; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) temp[i] = 1;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = e; temp[i] = 0; }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * a - 0.6 * b + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function ease(v) { v = clamp(v); return v * v * (3 - 2 * v); }
  function star(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t], c);
  }

  const art = function (f, T) {
  const MA = ["#2a0a20", "#4c1432", "#702046", "#96345a", "#bc5874"];
  const CH = ["#6a2410", "#98401a", "#c46024", "#e8883a", "#ffb060"];
  const CR = ["#b8885c", "#dcb47c", "#f6d8a4", "#fff0cc"];
  part(() => poly([[10, 57], [62, 54], [63, 58], [11, 62]], (x, y) => y < 57 ? "#a87444" : (x % 7 < 2 ? "#5a3418" : "#7c4e28")), "#2a1608");
  path([[13, 58], [58, 55]], "#d0a064");
  const sw = Math.sin(T);
  const P = [[28, 51], [6, 58], [6, 9 + sw * 2], [26 + sw * 3.5, 15 - sw * 2]];
  const at = t => {
    const m = 1 - t;
    return [0, 1].map(k => m * m * m * P[0][k] + 3 * m * m * t * P[1][k] + 3 * m * t * t * P[2][k] + t * t * t * P[3][k]);
  };
  const radius = t => t < 0.75 ? 4.5 + Math.sin(t * 2.2) * 4 : 8.5 - (t - 0.75) * 14;
  part(() => {
    for (let i = 0; i <= 26; i++) {
      const t = i / 26, p = at(t), r = radius(t);
      oval(p[0], p[1], r, r, MA[1]);
      const a = i * 2.4;
      poly([[p[0] + Math.cos(a) * r - 2, p[1] + Math.sin(a) * r], [p[0] + Math.cos(a) * (r + 2.5), p[1] + Math.sin(a) * (r + 2.5)], [p[0] + Math.cos(a) * r + 2, p[1] + Math.sin(a) * r + 1]], MA[1]);
    }
  });
  for (let i = 1; i <= 26; i++) {
    const t = i / 26, p = at(t), r = radius(t);
    const ramp = t > 0.82 ? CR : t > 0.5 ? CH : MA;
    for (let k = 0; k < 7; k++) {
      const a = hash(i, k) % 628 / 100, d = hash(k, i) % 100 / 100 * (r - 1);
      const x = p[0] + Math.cos(a) * d, y = p[1] + Math.sin(a) * d;
      const lv = Math.cos(a) + Math.sin(a) < -0.3 ? 3 : Math.cos(a) + Math.sin(a) > 0.6 ? 1 : 2;
      line(x, y, x - 1, y - 2, ramp[lv]);
      px(x + 1, y, ramp[Math.max(0, lv - 1)]);
    }
  }
  part(() => oval(37, 42, 11, 13, ball(34, 38, 15, 17, MA)), "#1c0616");
  part(() => oval(43, 42, 6, 10, ball(41, 38, 9, 13, CR)), "#70402c");
  part(() => oval(32, 48, 9, 8, ball(30, 45, 12, 11, CH)), "#3a1006");
  arc(32, 48, 6, 5, 3.4, 4.8, CH[4]);
  part(() => { oval(38, 55, 8, 2.5, CH[2]); oval(46, 54, 4, 2, CH[1]); }, "#3a1006");
  for (const x of [43, 46]) px(x, 56, "#2a0a20");
  const tw = f % 24 < 3 ? 1 : 0;
  part(() => { poly([[37, 19], [38, 6 + tw], [44, 15]], MA[2]); poly([[47, 15], [54, 7], [55, 20]], MA[3]); }, "#1c0616");
  path([[39, 14], [39, 8 + tw]], CH[2], 2); path([[52, 13], [53, 9]], CH[2], 2);
  part(() => { oval(46, 24, 11, 10, ball(43, 20, 14, 13, CH)); oval(53, 28, 7, 5, ball(51, 26, 9, 7, CR)); }, "#2a0a12");
  poly([[36, 21], [41, 14], [50, 14], [56, 20], [50, 20], [44, 23], [37, 29]], (x, y) => y < 17 ? MA[3] : MA[2]);
  oval(46, 31, 6, 3, CR[2]);
  const blink = f >= 36 && f < 39;
  if (blink) rect(46, 24, 6, 1, K);
  else {
    oval(49, 23, 4, 4, CR[2]);
    oval(49, 23, 3, 3, K); rect(47, 21, 2, 2, W); px(50, 25, "#8a5a70");
  }
  oval(59, 27, 1.8, 1.6, "#e06878"); px(58, 26, "#ffb8c0");
  path([[59, 29], [57, 31], [54, 31]], "#6a2410");
  path([[55, 29], [62, 31]], CR[3]); path([[55, 30], [61, 34]], CR[1]);
  const chew = f % 8 < 4 ? 0 : 1;
  part(() => oval(52, 37 + chew, 4.5, 4.5, ball(52, 37 + chew, 6, 6, ["#4a2408", "#8a5014", "#c4862c", "#f4c264"])), "#2a1004");
  part(() => poly([[48, 33 + chew], [56, 33 + chew], [54, 30 + chew], [50, 30 + chew]], (x, y) => (x + y) % 2 ? "#6a3c18" : "#8a5420"), "#2a1004");
  px(50, 36 + chew, "#fff0b0");
  part(() => { line(40, 37, 48, 40 + chew, CH[3], 3); oval(49, 40 + chew, 2, 2, CR[2]); }, "#3a1006");
  part(() => oval(55, 40 + chew, 2, 2, CR[1]), "#3a1006");
  px(48, 39 + chew, CR[0]);
  twinkle(f, 16, 57, 46, "#ffd27a");
  rim();
};

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return animal_indian_giant_squirrel_16bit;
},
function(){
const food_apfelstrudel_slice_16bit = (() => {
  // 煮林檎と粉砂糖のアップルシュトゥルーデル　12fps・48コマ
  const N = 72, PAD = (N - 68) / 2, K = "#251728", W = "#ffffff", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function u32(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 - PAD || y < 3 - PAD || x > N - 4 - PAD || y > N - 4 - PAD) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    x += PAD; y += PAD;
    cur[y * N + x] = u32(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? u32(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 全体のシルエットに濃い外周線を足す
  function rim() {
    const e = u32(K);
    for (let i = N + 1; i < N * N - N - 1; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) temp[i] = 1;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = e; temp[i] = 0; }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * a - 0.6 * b + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function ease(v) { v = clamp(v); return v * v * (3 - 2 * v); }
  function star(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t], c);
  }

  const art = function (f, T) {
  const CRUST = ["#7a3808", "#a85810", "#d4821c", "#f0ac34", "#ffd468", "#fff0a8"];
  part(() => oval(34, 51, 29, 11, (x, y) => y > 56 ? "#a8b8d8" : "#f4f7ff"), "#2c3460");
  arc(34, 51, 26, 9, 0, TAU, "#3c6cc8");
  arc(34, 51, 23, 7.5, 0, TAU, "#cfdaf0");
  oval(36, 52, 22, 5, "#c4ccE4");
  part(() => {
    poly([[18, 28], [26, 22], [42, 18], [52, 20], [59, 27], [61, 38], [58, 46], [48, 49], [28, 54], [20, 50]],
      (x, y) => pick(CRUST, 0.82 - (y - 20) / 46 - (x - 30) / 110 + (hash(x >> 1, y >> 1) % 5 === 0 ? -0.17 : 0), x, y, 0.7));
  }, "#4a1e04");
  for (let i = 0; i < 4; i++) {
    const x = 31 + i * 7;
    path([[x, 23 - (i > 1 ? 1 : 0) - (i < 1 ? -1 : 0)], [x + 5, 27], [x + 6, 32]], CRUST[1], 2);
    path([[x - 1, 23], [x + 3, 26]], CRUST[5]);
  }
  path([[30, 50], [44, 46], [57, 43]], CRUST[1]);
  path([[30, 48], [44, 44], [57, 41]], CRUST[4]);
  part(() => poly([[10, 34], [14, 28], [21, 25], [29, 27], [34, 33], [35, 44], [30, 52], [21, 54], [13, 50], [9, 42]], (x, y) => y < 34 ? "#f0ac34" : "#c47418"), "#4a1e04");
  part(() => oval(22, 40, 11, 11.5, (x, y) => {
    const dx = x - 22, dy = y - 40, d = Math.sqrt(dx * dx + dy * dy);
    const s = (((d - Math.atan2(dy, dx) / TAU * 3.6) % 3.6) + 3.6) % 3.6;
    if (s < 1) return "#fff0c0";
    if (s < 1.6) return "#e0a848";
    return dy < 0 ? "#c86c14" : "#a0500c";
  }), "#8a4408");
  const apple = (x, y) => {
    part(() => poly([[x - 3, y], [x, y - 2], [x + 3, y - 1], [x + 2, y + 2], [x - 2, y + 2]], (a, b) => b < y ? "#ffd870" : "#f0a428"), "#8a4408");
    px(x - 1, y - 1, "#fff6c8");
  };
  apple(18, 36); apple(26, 38); apple(20, 46); apple(27, 47); apple(22, 40);
  for (const [x, y] of [[15, 42], [23, 33], [29, 43], [23, 49]]) {
    oval(x, y, 1.6, 1.6, "#4a0c24"); px(x - 1, y - 1, "#c04468");
  }
  arc(21, 39, 12, 13, 3.5, 4.8, CRUST[5]);
  for (let i = 0; i < 70; i++) {
    const x = 20 + hash(i, 11) % 38, y = 21 + hash(i, 23) % 12 + Math.abs(x - 42) / 5;
    px(x, y, (i + Math.floor(f / 4)) % 11 === 0 ? "#fffef0" : (i % 3 ? "#ffffff" : "#ffeccc"));
  }
  for (let i = 0; i < 9; i++) px(14 + hash(i, 5) % 40, 55 + hash(i, 9) % 5, "#ffffff");
  part(() => { oval(52, 49, 6, 3.5, ball(50, 48, 8, 5, ["#d8c8b0", "#f4e8d4", "#fffaf0", "#ffffff"])); oval(52, 46, 3.5, 2.5, "#fffaf0"); poly([[50, 45], [53, 40], [55, 45]], "#ffffff"); }, "#8a7060");
  part(() => poly([[50, 43], [55, 39], [59, 41], [55, 44]], "#3c9a3c"), "#14401c");
  for (let i = 0; i < 6; i++) {
    const p = ((f + i * 8) % 48) / 48;
    const x = 18 + i * 8 + Math.sin(p * 8 + i) * 2, y = 8 + p * 16;
    px(x, y, W); if (i % 2) { px(x + 1, y, "#ffeccc"); px(x, y + 1, "#ffeccc"); }
  }
  rim();
  for (let s = 0; s < 3; s++) {
    const bx = 25 + s * 11;
    for (let k = 0; k < 13; k++) {
      if (((k - f / 2 + s * 5 + 48) % 12) > 7) continue;
      const x = Math.round(bx + Math.sin(k * 0.55 - T * 2 + s * 2) * 1.8), y = 17 - k;
      px(x, y, "#f4f6ff"); px(x + 1, y, "#c4c0dc");
    }
  }
  twinkle(f, 4, 33, 25, "#ffe66d");
  twinkle(f, 26, 50, 30, "#ffe66d");
};

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return food_apfelstrudel_slice_16bit;
},
function(){
const copper_coffee_canister_16bit = (() => {
  // 計量匙が蓋に収まる赤銅の珈琲保存缶　12fps・48コマ
  const N = 72, PAD = (N - 68) / 2, K = "#251728", W = "#ffffff", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function u32(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 - PAD || y < 3 - PAD || x > N - 4 - PAD || y > N - 4 - PAD) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    x += PAD; y += PAD;
    cur[y * N + x] = u32(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? u32(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 全体のシルエットに濃い外周線を足す
  function rim() {
    const e = u32(K);
    for (let i = N + 1; i < N * N - N - 1; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) temp[i] = 1;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = e; temp[i] = 0; }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * a - 0.6 * b + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function ease(v) { v = clamp(v); return v * v * (3 - 2 * v); }
  function star(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t], c);
  }

  const art = function (f, T) {
  const CU = ["#4e1a10", "#7e2e18", "#ae4a22", "#d86c32", "#f4985a", "#ffc890", "#fff0d8"];
  const BRASS = ["#5c3c08", "#96680e", "#cc9a20", "#f4cc48", "#fff2a8"];
  const sheen = 10 + ((f * 1.25) % 60);
  const copper = (x, y) => {
    let l = Math.cos(((x - 27) / 17 + 0.38) * 1.2) * 5.2 - 0.4;
    const cx = (x + (Math.floor(y / 5) % 2) * 3) % 6, cy = y % 5;
    if (cx < 3 && cy === 1) l += 1;
    if (cx >= 2 && cx < 5 && cy === 3) l -= 1;
    const d = x - sheen + (y - 36) * 0.18;
    if (d > -3 && d < 2) l += d > -2 && d < 1 ? 2 : 1;
    return CU[Math.max(0, Math.min(6, Math.floor(l)))];
  };
  part(() => { rect(10, 20, 35, 37, copper); oval(27, 56, 17, 5, copper); }, "#2c0c08");
  const ring = (y, h) => part(() => {
    for (let x = 10; x <= 44; x++) {
      const dip = Math.round(Math.sqrt(Math.max(0, 1 - Math.pow((x - 27) / 18, 2))) * 3);
      for (let j = 0; j < h; j++) px(x, y + dip + j, pick(BRASS, Math.cos(((x - 27) / 17 + 0.38) * 1.2) - j * 0.18, x, y, 0.4));
    }
  });
  ring(22, 3);
  ring(53, 3);
  part(() => oval(27, 40, 9, 8, ball(24, 37, 13, 12, BRASS)), "#4a2a04");
  oval(27, 40, 7, 6, "#f6e4c0");
  part(() => oval(27, 40, 3.5, 4.5, (x, y) => x < 27 ? "#8a4a22" : "#5a2c12"), "#2a1006");
  path([[28, 36], [26, 39], [28, 41], [26, 44]], "#f6e4c0");
  part(() => { rect(9, 14, 37, 6, copper); oval(27, 19, 18, 4, copper); }, "#2c0c08");
  part(() => oval(27, 14, 18, 5, (x, y) => pick(CU, 0.95 - (x - 9) / 70 - (y - 9) / 26, x, y, 0.8)), "#2c0c08");
  arc(27, 14, 13, 3, 0, TAU, CU[2]);
  arc(27, 14, 16, 4, 3.4, 4.6, CU[6]);
  part(() => oval(27, 12, 4, 2.5, BRASS[2]));
  part(() => oval(27, 8, 4.5, 3.5, ball(26, 7, 6, 5, BRASS)));
  px(25, 6, W); px(26, 6, W);
  part(() => { path([[44, 24], [51, 22], [53, 24]], BRASS[2], 2); oval(44, 24, 2, 2, BRASS[3]); });
  const a = Math.sin(T * 2) * 0.16;
  const rot = (x, y) => [52 + x * Math.cos(a) - y * Math.sin(a), 24 + x * Math.sin(a) + y * Math.cos(a)];
  part(() => {
    poly([rot(-2, 0), rot(2, 0), rot(1.5, 17), rot(-1.5, 17)], BRASS[2]);
    const t = rot(0, 1); oval(t[0], t[1], 3, 3, BRASS[2]);
    const c = rot(0, 22); oval(c[0], c[1], 7, 6, ball(c[0], c[1], 8, 7, BRASS));
  }, "#3a2204");
  const h = rot(0, 1); oval(h[0], h[1], 1, 1, "#3a2204");
  const l0 = rot(-1, 4), l1 = rot(-1, 16);
  line(l0[0], l0[1], l1[0], l1[1], BRASS[4]);
  const c = rot(0, 22);
  oval(c[0], c[1], 5, 4, "#4a2410");
  for (const [x, y] of [[-2, 0], [1, -1], [1, 2], [-1, -2], [3, 0]]) { oval(c[0] + x, c[1] + y, 1, 1, "#8a4a22"); px(c[0] + x, c[1] + y - 1, "#c4804a"); }
  const bean = (x, y, s) => {
    part(() => oval(x, y, 4, 3, ball(x, y, 5, 4, ["#2a1006", "#5a2c12", "#8a4a22", "#bc7440"])), "#1c0802");
    path([[x - 2, y + s], [x, y], [x + 2, y - s]], "#1c0802");
  };
  bean(50, 58, 1); bean(58, 56, -1); bean(55, 61, 0);
  twinkle(f, 6, 15, 28, "#ffc890");
  twinkle(f, 28, 39, 47, "#ffc890");
  rim();
};

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return copper_coffee_canister_16bit;
},
function(){
const fx_violet_rune_chains_16bit = (() => {
  // 紫の魔光鎖が交差して締まる拘束効果　12fps・48コマ
  const N = 74, PAD = (N - 68) / 2, K = "#251728", W = "#ffffff", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function u32(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 - PAD || y < 3 - PAD || x > N - 4 - PAD || y > N - 4 - PAD) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    x += PAD; y += PAD;
    cur[y * N + x] = u32(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? u32(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 全体のシルエットに濃い外周線を足す
  function rim() {
    const e = u32(K);
    for (let i = N + 1; i < N * N - N - 1; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) temp[i] = 1;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = e; temp[i] = 0; }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * a - 0.6 * b + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function ease(v) { v = clamp(v); return v * v * (3 - 2 * v); }
  function star(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t], c);
  }

  const art = function (f, T) {
  const V = ["#3a0c78", "#6418c0", "#9434f4", "#c470ff", "#e8b8ff", "#ffffff"];
  const pull = ease((Math.sin(T * 2) + 1) / 2);
  const slack = (1 - pull) * 4;
  const ringAt = (cx, cy, dx, dy, lit) => part(() => {
    for (let y = Math.floor(cy - 6); y <= cy + 6; y++) {
      for (let x = Math.floor(cx - 6); x <= cx + 6; x++) {
        const u = ((x - cx) * dx + (y - cy) * dy) / 5.3, v = ((y - cy) * dx - (x - cx) * dy) / 4;
        const d = u * u + v * v;
        if (d > 1.05 || d < 0.22) continue;
        let i = (x - cx) + (y - cy) < -2 ? 3 : (x - cx) + (y - cy) > 3 ? 1 : 2;
        if (lit) i += 2;
        px(x, y, V[Math.min(5, i)]);
      }
    }
  }, "#1c0640");
  const chain = (x0, y0, x1, y1, sign, offset) => {
    const len = Math.hypot(x1 - x0, y1 - y0), dx = (x1 - x0) / len, dy = (y1 - y0) / len;
    const n = 11;
    for (let i = 0; i <= n; i++) {
      const u = i / n, bow = Math.sin(u * TAU) * slack * sign;
      const x = x0 + (x1 - x0) * u - dy * bow, y = y0 + (y1 - y0) * u + dx * bow;
      const lit = (i + offset - Math.floor(f / 2) + 48) % 6 === 0;
      if (i % 2 === 0) ringAt(x, y, dx, dy, lit);
      else part(() => {
        line(x - dx * 3.5, y - dy * 3.5, x + dx * 3.5, y + dy * 3.5, lit ? V[5] : V[2], 3);
        line(x - dx * 3 - 1, y - dy * 3 - 1, x + dx * 3 - 1, y + dy * 3 - 1, lit ? V[5] : V[3]);
      }, "#1c0640");
    }
  };
  chain(12, 12, 56, 56, 1, 0);
  chain(56, 12, 12, 56, -1, 3);
  for (const [x, y, sx, sy] of [[12, 12, -1, -1], [56, 12, 1, -1], [12, 56, -1, 1], [56, 56, 1, 1]]) {
    part(() => poly([[x + sx * 8, y + sy * 8], [x + sx * 1, y + sy * 6], [x - sx * 2, y - sy * 2], [x + sx * 6, y + sy * 1]], (a, b) => (a - x) * sx > (b - y) * sy ? V[3] : V[1]), "#1c0640");
    px(x + sx * 4, y + sy * 4, W);
  }
  const beat = (f % 12) / 12;
  const r = 9 + Math.round(Math.max(0, 1 - beat * 2.5) * 3);
  const diamond = (s, c) => poly([[34, 34 - s * 1.25], [34 + s, 34], [34, 34 + s * 1.25], [34 - s, 34]], c);
  part(() => diamond(r, (x, y) => x < 34 ? (y < 34 ? V[4] : V[2]) : (y < 34 ? V[3] : V[1])), "#1c0640");
  diamond(r - 3, (x, y) => x + y < 68 ? "#ffffff" : V[4]);
  diamond(r - 6, V[2]);
  rect(33, 33, 3, 3, W);
  const w = 11 + beat * 14;
  for (let i = 0; i < 28; i++) {
    if (i % 7 > 3) continue;
    const a = i / 28 * TAU + T / 4;
    const x = 34 + Math.cos(a) * w, y = 34 + Math.sin(a) * w;
    px(x, y, beat < 0.5 ? V[4] : V[3]);
  }
  const RUNES = [[[0, -3], [0, 3], [2, -1], [0, 1]], [[-2, -3], [2, 0], [-2, 3], [-2, -3]], [[-2, 3], [0, -3], [2, 3], [-1, 0]], [[-2, -3], [2, 3], [2, -3], [-2, 3]]];
  [[34, 9], [59, 34], [34, 59], [9, 34]].forEach((p, i) => {
    const y = p[1] + Math.round(Math.sin(T * 2 + i * 1.6));
    part(() => path(RUNES[i].map(q => [p[0] + q[0], y + q[1]]), (f + i * 12) % 48 < 12 ? V[5] : V[3]), "#2a0860");
  });
  twinkle(f, 2, 23, 14, "#c470ff");
  twinkle(f, 26, 47, 53, "#c470ff");
  rim();
};

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_violet_rune_chains_16bit;
},
function(){
const street_solar_wifi_tree_16bit = (() => {
  // 葉型パネルが開く広場の太陽光充電樹　12fps・48コマ
  const N = 70, PAD = (N - 68) / 2, K = "#251728", W = "#ffffff", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function u32(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 - PAD || y < 3 - PAD || x > N - 4 - PAD || y > N - 4 - PAD) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    x += PAD; y += PAD;
    cur[y * N + x] = u32(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? u32(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 全体のシルエットに濃い外周線を足す
  function rim() {
    const e = u32(K);
    for (let i = N + 1; i < N * N - N - 1; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) temp[i] = 1;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = e; temp[i] = 0; }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * a - 0.6 * b + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function ease(v) { v = clamp(v); return v * v * (3 - 2 * v); }
  function star(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t], c);
  }

  const art = function (f, T) {
  const WH = ["#8a92ac", "#bcc4da", "#e4e9f6", "#ffffff"];
  const NAVY = ["#0c1440", "#16246c", "#243c9c", "#3c64cc"];
  part(() => oval(34, 59, 18, 4, (x, y) => y < 59 ? "#a8aec4" : "#6c7290"));
  part(() => oval(34, 57, 13, 3, (x, y) => y < 57 ? "#e4e9f6" : "#bcc4da"));
  part(() => poly([[31, 26], [37, 26], [38, 46], [41, 57], [27, 57], [30, 46]], tube(28, 40, WH)));
  const leaves = [[34, 25, 7, 34], [34, 24, 10, 19], [31, 25, 16, 7], [37, 25, 52, 7], [34, 24, 58, 19], [34, 25, 61, 34]];
  leaves.forEach((l, i) => {
    const [x0, y0, x1, y1] = l;
    const mx = x0 + (x1 - x0) * 0.35, my = y0 + (y1 - y0) * 0.35;
    part(() => line(x0, y0, mx, my, WH[2], 2));
    const dx = x1 - mx, dy = y1 - my, len = Math.hypot(dx, dy), nx = -dy / len * 6, ny = dx / len * 6;
    const pts = [[mx, my], [mx + dx * 0.3 + nx, my + dy * 0.3 + ny], [mx + dx * 0.75 + nx * 0.85, my + dy * 0.75 + ny * 0.85], [x1, y1],
      [mx + dx * 0.75 - nx * 0.85, my + dy * 0.75 - ny * 0.85], [mx + dx * 0.3 - nx, my + dy * 0.3 - ny]];
    const glint = (f - i * 5 + 48) % 48;
    part(() => poly(pts, (x, y) => {
      const s = ((x - mx) * dx + (y - my) * dy) / len, v = ((x - mx) * nx + (y - my) * ny) / 6;
      if (glint < 14 && Math.abs(s - glint * len / 12 + v * 0.6) < 1.7) return "#cdf0ff";
      if (Math.round(s) % 5 === 0 || Math.abs(v) < 0.5) return "#7ca4f0";
      return NAVY[(x + y < 50 ? 3 : x + y < 72 ? 2 : 1) - (v > 2 ? 1 : 0)];
    }), "#e4e9f6");
  });
  part(() => oval(34, 26, 5, 5, ball(34, 26, 6, 6, WH)));
  oval(34, 26, 2, 2, "#3c9cff"); px(33, 25, W);
  const step = Math.floor(f / 4) % 4;
  for (let i = 0; i < 3; i++) {
    const c = i < step ? "#38d4ff" : "#b4c0dc";
    part(() => arc(34, 21, 3 + i * 3.2, 3 + i * 3.2, 4.0, 5.42, c, 1), "#14305c");
  }
  const pulse = (Math.sin(T * 3) + 1) / 2;
  part(() => rect(31, 41, 7, 9, "#24365c"));
  const glow = pulse > 0.66 ? "#c4f4ff" : pulse > 0.33 ? "#48d4ff" : "#1c88dc";
  poly([[35, 42], [32, 46], [34, 46], [33, 49], [37, 44], [35, 44]], glow);
  if (pulse > 0.5) { arc(34, 45, 6 + pulse * 2, 7 + pulse * 2, 2.5, 3.8, "#48d4ff"); arc(34, 45, 6 + pulse * 2, 7 + pulse * 2, -0.65, 0.65, "#48d4ff"); }
  for (const x of [17, 49]) {
    part(() => { rect(x, 52, 3, 7, "#bcc4da"); oval(x + 1, 51, 2, 2, pulse > 0.5 ? "#c4f4ff" : "#48d4ff"); });
  }
  for (const [x, s] of [[24, 1], [44, -1]]) {
    part(() => { oval(x, 55, 3.5, 2.5, "#48a848"); oval(x + s, 53, 2, 2, "#74cc5c"); });
    px(x - 1, 53, "#c4f49c");
  }
  twinkle(f, 8, 14, 16, "#8ce0ff");
  twinkle(f, 30, 53, 15, "#8ce0ff");
  rim();
};

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return street_solar_wifi_tree_16bit;
},
function(){
const seebeck_thermocouple_fan_16bit = (() => {
  // 湯と氷の温度差で回るゼーベック実験　12fps・48コマ
  const N = 72, PAD = (N - 68) / 2, K = "#251728", W = "#ffffff", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function u32(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 - PAD || y < 3 - PAD || x > N - 4 - PAD || y > N - 4 - PAD) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    x += PAD; y += PAD;
    cur[y * N + x] = u32(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? u32(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 全体のシルエットに濃い外周線を足す
  function rim() {
    const e = u32(K);
    for (let i = N + 1; i < N * N - N - 1; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) temp[i] = 1;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = e; temp[i] = 0; }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * a - 0.6 * b + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function ease(v) { v = clamp(v); return v * v * (3 - 2 * v); }
  function star(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t], c);
  }

  const art = function (f, T) {
  const MET = ["#4c5470", "#7c86a4", "#b4bed6", "#e8eefc"];
  const COP = ["#7a3810", "#b86024", "#ec9448", "#ffcc90"];
  const cup = (x0, ramp) => {
    part(() => {
      poly([[x0, 40], [x0 + 22, 40], [x0 + 19, 60], [x0 + 16, 62], [x0 + 6, 62], [x0 + 3, 60]], tube(x0, x0 + 22, ramp));
    });
  };
  part(() => arc(8, 49, 3, 5, 1.5, 4.8, "#c42c30", 2));
  part(() => arc(60, 49, 3, 5, -1.7, 1.6, "#2454b4", 2));
  cup(7, ["#781020", "#ac1c28", "#dc3834", "#ff7054", "#ffb090"]);
  cup(39, ["#10286c", "#1c449c", "#2c6cd0", "#4c9cf0", "#a4d8ff"]);
  part(() => oval(18, 40, 11, 3.5, (x, y) => y < 40 ? "#e8704c" : "#ffa468"), K);
  part(() => oval(50, 40, 11, 3.5, (x, y) => y < 40 ? "#4ca4e4" : "#8cd4fc"), K);
  const bob = Math.round(Math.sin(T * 2));
  for (const [x, y] of [[45, 38 + bob], [56, 39 - bob]]) {
    part(() => poly([[x - 3, y - 2], [x + 2, y - 3], [x + 3, y + 1], [x - 2, y + 2]], (a, b) => a + b < x + y - 1 ? "#ffffff" : "#c4eeff"), "#3c7cb4");
  }
  for (let i = 0; i < 4; i++) {
    const p = ((f + i * 12) % 24) / 24;
    px(12 + i * 4, 41 - p * 2, "#ffe4c4");
  }
  part(() => path([[21, 40], [21, 28], [29, 26]], COP[2], 3));
  path([[20, 39], [20, 28], [28, 25]], COP[3]);
  part(() => path([[47, 40], [47, 28], [39, 26]], MET[2], 3));
  path([[46, 39], [46, 29], [39, 25]], MET[3]);
  part(() => line(34, 17, 34, 24, MET[1], 3));
  part(() => rect(27, 23, 15, 9, tube(27, 41, MET)));
  rect(29, 26, 3, 1, "#e03838"); rect(30, 25, 1, 3, "#e03838");
  rect(37, 26, 3, 1, "#2454d4");
  rect(28, 30, 13, 1, MET[0]);
  oval(34, 29, 1.5, 1.5, f % 8 < 5 ? "#8cff6c" : "#3c9c40");
  const spin = f / 48 * TAU * 2;
  arc(34, 16, 13, 12, spin + 0.8, spin + 1.5, "#8cb8f0");
  arc(34, 16, 13, 12, spin + 2.9, spin + 3.6, "#8cb8f0");
  arc(34, 16, 13, 12, spin + 5.0, spin + 5.7, "#8cb8f0");
  for (let k = 0; k < 3; k++) {
    const a = spin + k * TAU / 3;
    const p = (r, d) => [34 + Math.cos(a + d) * r, 16 + Math.sin(a + d) * r * 0.95];
    part(() => poly([p(2, -0.3), p(8, -0.34), p(12, -0.08), p(11.5, 0.2), p(8, 0.34), p(2, 0.4)], ball(34, 16, 17, 17, ["#7c86a4", "#b4bed6", "#e8eefc", "#ffffff"])), "#283050");
    const h0 = p(4, 0.15), h1 = p(10, 0.12);
    line(h0[0], h0[1], h1[0], h1[1], "#7c86a4");
  }
  part(() => oval(34, 16, 2.5, 2.5, ball(34, 16, 3, 3, ["#781020", "#e03838", "#ff9c84", "#ffffff"])));
  rect(11, 48, 3, 6, "#fff0e0"); oval(12, 55, 2.5, 2.5, "#fff0e0"); rect(12, 50, 1, 5, "#e03838"); px(12, 55, "#e03838");
  for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]]) line(56 - dx * 4, 51 - dy * 4, 56 + dx * 4, 51 + dy * 4, "#e8faff");
  px(56, 51, "#4c9cf0");
  rim();
  for (let s = 0; s < 2; s++) {
    for (let k = 0; k < 17; k++) {
      if (((k - f / 2 + s * 6 + 48) % 12) > 7) continue;
      const x = Math.round(9 + s * 6 + Math.sin(k * 0.5 - T * 2 + s * 2) * 1.8), y = 34 - k;
      px(x, y, "#fff4ec"); px(x + 1, y, "#f0a898");
    }
  }
  for (let i = 0; i < 6; i++) {
    const p = ((f + i * 8) % 48) / 48;
    const x = Math.round(52 + (i % 3) * 5 + Math.sin(p * 9 + i) * 2), y = Math.round(16 + p * 19);
    px(x, y, W);
    if (i % 2 === 0) { px(x - 1, y, "#8cd4fc"); px(x + 1, y, "#8cd4fc"); px(x, y - 1, "#8cd4fc"); px(x, y + 1, "#8cd4fc"); }
  }
};

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return seebeck_thermocouple_fan_16bit;
},
function(){
const alpine_krummholz_ridge_16bit = (() => {
  // 強風で低く這う這松の尾根岩盤　12fps・48コマ
  const N = 76, PAD = (N - 68) / 2, K = "#251728", W = "#ffffff", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function u32(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 - PAD || y < 3 - PAD || x > N - 4 - PAD || y > N - 4 - PAD) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    x += PAD; y += PAD;
    cur[y * N + x] = u32(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? u32(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 全体のシルエットに濃い外周線を足す
  function rim() {
    const e = u32(K);
    for (let i = N + 1; i < N * N - N - 1; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) temp[i] = 1;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = e; temp[i] = 0; }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * a - 0.6 * b + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function ease(v) { v = clamp(v); return v * v * (3 - 2 * v); }
  function star(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][t], c);
  }

  const art = function (f, T) {
  const ROCK = ["#34343f", "#50525f", "#737682", "#9a9da8", "#c4c6ce", "#e6e7ec"];
  const PINE = ["#0c2a20", "#15432a", "#226234", "#38843c", "#68ac48"];
  const facet = (pts, lv) => poly(pts, (x, y) => {
    const n = hash(x >> 1, y >> 1) % 11;
    return ROCK[Math.max(0, Math.min(5, lv + (n === 0 ? -1 : n === 1 ? 1 : 0)))];
  });
  part(() => facet([[4, 61], [7, 49], [14, 42], [21, 36], [30, 39], [39, 37], [48, 44], [57, 46], [63, 55], [62, 62]], 2));
  facet([[7, 49], [14, 42], [21, 36], [22, 45], [15, 50], [9, 57]], 4);
  facet([[21, 36], [30, 39], [28, 47], [22, 45]], 3);
  facet([[30, 39], [39, 37], [44, 49], [36, 55], [28, 47]], 2);
  facet([[39, 37], [48, 44], [57, 46], [52, 52], [44, 49]], 4);
  facet([[57, 46], [63, 55], [62, 61], [54, 60], [52, 52]], 1);
  facet([[15, 50], [22, 45], [28, 47], [26, 61], [17, 61]], 1);
  facet([[36, 55], [44, 49], [52, 52], [48, 61], [38, 61]], 3);
  path([[21, 36], [22, 45], [15, 50], [13, 61]], ROCK[0]);
  path([[28, 47], [36, 55], [34, 62]], ROCK[0]);
  path([[44, 49], [52, 52], [54, 60]], ROCK[0]);
  path([[8, 50], [15, 43], [20, 38]], ROCK[5]);
  path([[40, 39], [48, 45], [55, 47]], ROCK[5]);
  path([[29, 48], [35, 54]], ROCK[5]);
  part(() => {
    path([[11, 44], [15, 34], [23, 33], [30, 29], [39, 31]], "#6a4628", 4);
    path([[15, 34], [16, 24], [23, 21]], "#6a4628", 3);
    path([[23, 33], [31, 37], [41, 38]], "#54361e", 3);
  }, "#261408");
  path([[11, 42], [15, 33], [23, 32], [30, 28]], "#a8784a");
  path([[14, 30], [15, 24], [20, 22]], "#a8784a");
  const clump = (cx, cy, rx, ry, k) => {
    const sway = Math.round(1.4 + Math.sin(T * 2 - cx * 0.12 + k) * 1.4);
    part(() => {
      oval(cx, cy, rx - 2, ry - 1, ball(cx - 2, cy - 2, rx + 2, ry + 2, PINE));
      for (let i = 0; i < 9; i++) {
        const u = i / 8 * 2 - 1;
        const y = cy + u * (ry - 0.5);
        const e = Math.sqrt(Math.max(0, 1 - u * u * 0.8));
        const tip = cx + rx * e + 1 + (i % 2) * 3 + sway;
        line(cx, cy + u * ry * 0.5, tip, y - 1, PINE[u < -0.3 ? 3 : u < 0.4 ? 2 : 1], 2);
        line(cx, cy + u * ry * 0.5, cx - rx * e, y + 1, PINE[u < 0 ? 2 : 1]);
      }
    }, "#08180f");
    for (let i = 0; i < 14; i++) {
      const x = cx - rx + 2 + hash(i, k + 4) % Math.max(1, Math.floor(rx * 2 - 2));
      const y = cy - ry + 1 + hash(k + 9, i) % Math.max(1, Math.floor(ry * 1.5));
      line(x, y + 1, x + 2 + (sway > 1 ? 1 : 0), y - 1, PINE[y < cy - 1 ? 4 : 3]);
    }
  };
  clump(22, 20, 10, 6, 0);
  clump(36, 24, 11, 6, 2);
  clump(15, 30, 8, 5, 4);
  clump(48, 33, 9, 6, 1);
  clump(28, 33, 11, 6, 3);
  clump(42, 40, 10, 4, 5);
  for (const [x, y] of [[30, 30], [44, 27], [24, 17]]) {
    part(() => oval(x, y, 1.5, 2, "#a8682c"), "#3a1c08"); px(x - 1, y - 1, "#e8ac64");
  }
  for (const [x, y] of [[12, 59], [58, 58]]) { px(x, y, "#f4f8ff"); rect(x - 1, y + 1, 4, 2, "#f4f8ff"); }
  rim();
  [[11, 0, 12], [28, 25, 9], [46, 50, 13], [15, 40, 7], [52, 12, 8]].forEach(([y, off, len]) => {
    const head = (f * 1.5 + off) % 72;
    for (let i = 0; i < len; i++) {
      const x = Math.round(head - i);
      if (x < 4 || x > 63) continue;
      const yy = y + Math.round(Math.sin((x + off) * 0.2));
      px(x, yy, i < len * 0.6 ? "#ffffff" : "#c4d4ec");
      if (i > 1 && i < len - 3) px(x, yy + 1, "#a8bcdc");
    }
  });
};

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return alpine_krummholz_ridge_16bit;
}
]);
