window.pixelBatch("9881-16bit",[
function(){
const furn_curtain_blue_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(s) { return s.split(" ").map(rgb); }
  const K = rgb("#251728"), W = rgb("#ffffff");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    for (let i = 0; i < N * N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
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
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function pick(r, l, x, y) {
    const i = Math.floor(l * r.length + ((x + y) & 1 ? 0.14 : -0.14));
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, r) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.14 + 0.86 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y);
    };
  }
  function wave(t, period, phase = 0) { return Math.sin(t / period * Math.PI * 2 + phase); }
  function star(x, y, r, c) {
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) < r ? W : c); px(x, y + i, Math.abs(i) < r ? W : c); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  function twinkle(t, at, x, y, c = rgb("#ffe35a")) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c);
  }
  const BL = ramp("#35598e #4b7fba #72abdb #9dd0ef #caecff");
  const ROD = ramp("#8d8fb4 #bfc4dc #e6eaf7 #ffffff");
  const GOLD = ramp("#9a5a14 #dc9a24 #ffcf45 #fff0a0");
  function drape(t, side) {
    const wind = wave(t, 48, side < 0 ? 0 : 1.7);
    for (let y = 15; y <= 62; y++) {
      const k = y < 41 ? (y - 15) / 26 : Math.min(1, (y - 41) / 19);
      const inner = y < 41 ? 17.5 * Math.pow(k, 1.8) : 17.5 - 8 * Math.sin(k * 1.57);
      const outer = y < 41 ? 25 - 2 * k : 23 + 2.5 * k;
      const dx = y < 43 ? 0 : Math.round(1.7 * wind * k);
      const a = Math.round(33.5 - outer), b = Math.round(33.5 - inner);
      for (let x = a; x <= b; x++) {
        const u = (x - a) / Math.max(1, b - a);
        if (y > 59 + Math.round(1.8 * wave(t, 24, -u * 7 + (side < 0 ? 0 : 2)))) continue;
        let l = 0.55 + 0.38 * Math.cos(u * 15.5 + 0.6 + (y > 41 ? k * wind : 0)) - 0.1 * u;
        if (y < 23) l -= 0.2;
        if (Math.abs(y - 44) < 2) l -= 0.22;
        px((side < 0 ? x : 67 - x) + dx, y, pick(BL, l, x, y));
      }
    }
  }
  function tie(side) {
    const m = (x) => side < 0 ? x : 66 - x;
    part(() => path([[m(9), 39], [m(13), 41], [m(17), 39]], (x, y) => y < 41 ? GOLD[3] : GOLD[2], 2));
    part(() => {
      oval(m(10) + 0.5, 43, 1.5, 1.5, GOLD[2]);
      for (let i = -1; i <= 2; i++) rect(m(10) + i, 45, 1, i === 0 || i === 1 ? 5 : 4, i < 1 ? GOLD[2] : GOLD[1]);
    });
  }
  function art(t) {
    part(() => drape(t, -1));
    part(() => drape(t, 1));
    tie(-1); tie(1);
    part(() => {
      for (let x = 9; x <= 58; x++) {
        const f = ((x - 9) / 10) % 1;
        const bottom = 18 + Math.round(3.4 * Math.sin(Math.PI * f));
        for (let y = 13; y <= bottom; y++) {
          const l = 0.55 + 0.34 * Math.cos((x - 9) * 1.256 + 3.14) + (y === 13 ? 0.2 : 0);
          px(x, y, y === bottom - 1 ? ROD[3] : pick(BL, y === bottom ? l - 0.3 : l, x, y));
        }
      }
    });
    part(() => rect(9, 9, 50, 3, (x, y) => ROD[3 - (y - 9)]));
    for (let x = 14; x < 55; x += 10) part(() => rect(x, 8, 2, 6, (i, j) => j < 11 ? GOLD[3] : GOLD[1]));
    part(() => oval(9, 10, 3, 3, ball(9, 10, 3.6, 3.6, ROD)));
    part(() => oval(58, 10, 3, 3, ball(58, 10, 3.6, 3.6, ROD)));
    twinkle(t, 6, 33, 34);
    twinkle(t, 22, 30, 51, BL[3]);
    twinkle(t, 34, 38, 45, BL[3]);
  }
  function flush() {
    screen.set(main);
    for (let i = N; i < N * N - N; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) screen[i] = K;
    }
    ctx.putImageData(image, 0, 0);
  }
  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return furn_curtain_blue_16bit;
},
function(){
const furn_wall_mirror_round_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(s) { return s.split(" ").map(rgb); }
  const K = rgb("#251728"), W = rgb("#ffffff");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    for (let i = 0; i < N * N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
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
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function pick(r, l, x, y) {
    const i = Math.floor(l * r.length + ((x + y) & 1 ? 0.14 : -0.14));
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, r) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.14 + 0.86 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y);
    };
  }
  function star(x, y, r, c) {
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) < r ? W : c); px(x, y + i, Math.abs(i) < r ? W : c); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  function twinkle(t, at, x, y, c = rgb("#ffe35a")) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c);
  }
  const GOLD = ramp("#7a4612 #b3741a #e6a82a #ffd552 #fff3ae");
  const GLASS = ramp("#7ba4cc #9ac2e2 #bbdbf1 #d9f0fb #f3fcff");
  const ROD = ramp("#6d7196 #a9aecb #e1e6f5 #ffffff");
  const cx = 34, cy = 39;
  function art(t) {
    part(() => { path([[19, 27], [34, 9]], GOLD[3], 1); path([[34, 9], [49, 27]], GOLD[1], 1); }, GOLD[0]);
    part(() => oval(34, 9, 2, 2, ball(34, 9, 2.6, 2.6, ROD)));
    part(() => oval(cx, cy, 23, 23, (x, y) => {
      const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy) || 1;
      const lit = -(dx * 0.6 + dy * 0.8) / d;
      const bevel = d > 21.4 ? lit * 0.38 : d < 20 ? -lit * 0.38 : 0.14 + lit * 0.22;
      return pick(GOLD, 0.55 + bevel, x, y);
    }));
    for (let i = 0; i < 16; i++) {
      const a = i * Math.PI / 8 + 0.2, x = Math.round(cx + Math.cos(a) * 20.8), y = Math.round(cy + Math.sin(a) * 20.8);
      px(x, y, GOLD[4]); px(x + 1, y + 1, GOLD[0]);
    }
    const p = t * 3.4 - 40;
    part(() => oval(cx, cy, 18, 18, (x, y) => {
      const dx = x - cx, dy = y - cy, s = dx + dy;
      if (Math.abs(s - p) <= 3 || Math.abs(s - p - 8) <= 1) return W;
      if (Math.abs(s - p) <= 4.5) return GLASS[4];
      if (Math.hypot(dx - 2, dy - 2) > 17.6) return GLASS[0];
      if (dx + dy < -14 && dx + dy > -17 && dx < -2 && dy < -2) return W;
      if (s > 13 && s < 15 && dx > 2 && dy > 2) return GLASS[4];
      return pick(GLASS, 0.6 - s / 70 + (dx - dy > 9 ? -0.12 : 0), x, y);
    }), GOLD[0]);
    part(() => { oval(34, 17, 4, 2, GOLD[3]); oval(34, 14, 2, 2, GOLD[3]); oval(29, 18, 1.5, 1.5, GOLD[2]); oval(39, 18, 1.5, 1.5, GOLD[2]); });
    rect(33, 16, 3, 2, rgb("#ff6f9c")); px(33, 16, W);
    part(() => oval(34, 60, 3, 2, ball(34, 60, 4, 3, GOLD)));
    twinkle(t, 20, 51, 23, GOLD[3]);
    twinkle(t, 38, 16, 54, GOLD[3]);
  }
  function flush() {
    screen.set(main);
    for (let i = N; i < N * N - N; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) screen[i] = K;
    }
    ctx.putImageData(image, 0, 0);
  }
  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return furn_wall_mirror_round_16bit;
},
function(){
const app_fridge_white_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(s) { return s.split(" ").map(rgb); }
  const K = rgb("#251728"), W = rgb("#ffffff");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    for (let i = 0; i < N * N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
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
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const e = Math.min(j, h - 1 - j), d = r - e - 0.5;
      const cut = e < r ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      rect(x + cut, y + j, w - 2 * cut, 1, c);
    }
  }
  function pick(r, l, x, y) {
    const i = Math.floor(l * r.length + ((x + y) & 1 ? 0.14 : -0.14));
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, r) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.14 + 0.86 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y);
    };
  }
  function bitmap(x, y, rows, map) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (map[row[i]]) px(x + i, y + j, map[row[i]]);
    });
  }
  function wave(t, period, phase = 0) { return Math.sin(t / period * Math.PI * 2 + phase); }
  function star(x, y, r, c) {
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) < r ? W : c); px(x, y + i, Math.abs(i) < r ? W : c); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  function twinkle(t, at, x, y, c = rgb("#ffe35a")) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c);
  }
  const FR = ramp("#a9aecd #c8d0e8 #e2e8f6 #f4f7fe #ffffff");
  const SD = ramp("#73769c #9298ba #b0b7d4 #cbd2e8");
  const SV = ramp("#555a7c #868fb2 #bcc5e0 #eef3ff");
  const GL = rgb("#d6f2ff");
  function art(t) {
    part(() => poly([[45, 10], [53, 6], [53, 55], [45, 60]], (x, y) => pick(SD, 0.95 - (y - 4) / 100 - (x - 45) / 24, x, y)));
    part(() => poly([[15, 10], [23, 6], [53, 6], [45, 10]], (x, y) => y < 8 ? FR[4] : FR[2]));
    const p = t * 4.4 - 20;
    part(() => rr(15, 10, 31, 51, 3, (x, y) => {
      const s = (x - 15) + (y - 8) * 0.55 - p;
      if (s >= 0 && s < 4) return W;
      if ((s >= -2 && s < 0) || (s >= 7 && s < 9)) return GL;
      if (x === 16) return FR[4];
      if (x >= 44) return FR[1];
      return pick(FR, 0.58 - (x - 15) / 130 - (y - 8) / 300, x, y);
    }));
    for (const y of [35, 47]) { rect(16, y, 29, 1, SD[0]); rect(16, y + 1, 29, 1, W); line(46, y, 52, y - 3, SD[0]); }
    rect(16, 58, 29, 1, SD[2]);
    part(() => rr(39, 15, 4, 17, 2, (x) => x < 41 ? SV[3] : SV[1]));
    for (const y of [39, 50]) part(() => rr(21, y, 19, 4, 2, (x, j) => j < y + 2 ? SV[3] : SV[1]));
    const f = Math.round(wave(t, 24));
    part(() => poly([[19, 15], [29, 15], [29 + f, 27], [19 + f, 26]], (x, y) => y > 24 ? rgb("#ffd94a") : rgb("#ffef8f")), rgb("#8a6a2a"));
    rect(21, 19, 6, 1, rgb("#b48a3c")); rect(21, 21, 7, 1, rgb("#b48a3c")); rect(21 + f, 23, 5, 1, rgb("#b48a3c"));
    part(() => oval(24, 15, 2, 2, ball(24, 15, 2.6, 2.6, ramp("#8e1330 #d42a3e #ff5c66 #ffb0b0"))));
    part(() => bitmap(30, 22, [".PP.PP.", "PWPPPPP", "PPPPPPP", ".PPPPD.", "..PPD..", "...D..."], { P: rgb("#ff6c9e"), D: rgb("#c93d75"), W }));
    part(() => {
      poly([[22, 29], [28, 29], [27, 32], [25, 34], [23, 32]], rgb("#f0384a"));
      rect(23, 28, 5, 1, rgb("#3fae55")); px(25, 27, rgb("#3fae55"));
    });
    px(23, 30, W); px(26, 30, rgb("#ffe066")); px(24, 31, rgb("#ffe066")); px(25, 33, rgb("#ffe066"));
    part(() => { rect(17, 61, 6, 2, SV[0]); rect(38, 61, 6, 2, SV[0]); rect(48, 58, 4, 2, SV[0]); });
    twinkle(t, 24, 48, 13);
    twinkle(t, 36, 14, 44);
  }
  function flush() {
    screen.set(main);
    for (let i = N; i < N * N - N; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) screen[i] = K;
    }
    ctx.putImageData(image, 0, 0);
  }
  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return app_fridge_white_16bit;
},
function(){
const app_washer_top_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(s) { return s.split(" ").map(rgb); }
  const K = rgb("#251728"), W = rgb("#ffffff");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    for (let i = 0; i < N * N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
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
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const e = Math.min(j, h - 1 - j), d = r - e - 0.5;
      const cut = e < r ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      rect(x + cut, y + j, w - 2 * cut, 1, c);
    }
  }
  function pick(r, l, x, y) {
    const i = Math.floor(l * r.length + ((x + y) & 1 ? 0.14 : -0.14));
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, r) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.14 + 0.86 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y);
    };
  }
  function bubble(x, y, r) {
    part(() => {
      oval(x, y, r, r, (i, j) => (i - x) + (j - y) > r * 0.6 ? rgb("#8fd2f6") : rgb("#d5f3ff"));
      px(x - r * 0.45, y - r * 0.45, W);
      if (r >= 3) { px(x - r * 0.45 + 1, y - r * 0.45, W); px(x - r * 0.45, y - r * 0.45 + 1, W); }
    }, rgb("#2c5b93"));
  }
  const WH = ramp("#969bc0 #bfc7e2 #dee5f5 #f2f5fe #ffffff");
  const SEA = ramp("#1c4a96 #2873c8 #43a3e8 #8ad6fb");
  function foamPop(t, off, x, y) {
    const k = (t + off) % 16;
    if (k < 11) bubble(x, y - Math.floor(k / 4), k < 3 ? 1 : k < 7 ? 2 : 3);
    else if (k < 14) {
      const d = k - 9;
      part(() => { px(x - d, y - 2, W); px(x + d, y - 2, W); px(x, y - 2 - d, W); px(x, y - 2 + d, W); }, SEA[1]);
    }
  }
  function art(t) {
    part(() => path([[54, 47], [59, 49], [59, 59], [57, 61]], rgb("#7f85a8"), 2));
    part(() => rr(16, 9, 35, 11, 3, (x, y) => y < 11 ? W : pick(WH, 0.75 - (y - 8) / 28, x, y)));
    part(() => rect(20, 12, 13, 5, rgb("#1e3252")));
    const n = 1 + Math.floor(t / 12);
    for (let i = 0; i < 4; i++) rect(21 + i * 3, 14, 2, 2, i < n ? rgb("#62f0d0") : rgb("#3a5a78"));
    part(() => oval(37, 14, 1.5, 1.5, rgb("#ff7fa0")));
    part(() => oval(42, 14, 1.5, 1.5, rgb("#58b8ff")));
    part(() => oval(47, 14, 1.5, 1.5, rgb("#ffd54a")));
    part(() => poly([[16, 19], [51, 19], [56, 41], [11, 41]], (x, y) => pick(WH, 0.86 - (y - 19) / 90 - (x - 11) / 150, x, y)));
    part(() => rr(11, 41, 46, 20, 3, (x, y) => y === 41 ? W : pick(WH, 0.72 - (x - 11) / 100 - (y - 41) / 100, x, y)));
    rect(12, 45, 44, 2, rgb("#62b4f0")); rect(12, 47, 44, 1, rgb("#b8e2ff"));
    part(() => oval(34, 53, 6, 3, ball(34, 53, 7, 4, ramp("#3a62b0 #5b93dc #8cc4f6 #d4efff"))), WH[0]);
    for (let x = 16; x <= 22; x += 3) rect(x, 55, 1, 4, WH[0]);
    part(() => { rect(14, 61, 6, 2, WH[0]); rect(48, 61, 6, 2, WH[0]); });
    part(() => oval(33.5, 29, 20, 10, (x, y) => y < 26 ? rgb("#d2efff") : y < 33 ? rgb("#9ed4f6") : rgb("#6fb0e2")));
    const ph = t / 16 * Math.PI * 2;
    part(() => oval(33.5, 29, 16.5, 7.5, (x, y) => {
      const u = (x - 33.5) / 16.5, v = (y - 29) / 7.5, r = Math.hypot(u, v);
      const s = Math.sin(2 * Math.atan2(v, u) + r * 7 - ph);
      if (r < 0.16) return SEA[0];
      if (s > 0.7) return W;
      if (s > 0.3) return SEA[3];
      return pick(SEA, 0.52 + 0.3 * s - (v < -0.55 ? 0.3 : 0), x, y);
    }), rgb("#21518f"));
    path([[21, 27], [24, 24], [28, 23]], W); px(20, 29, W); path([[43, 35], [46, 34]], rgb("#d2efff"));
    part(() => rr(28, 38, 12, 3, 1, (x, y) => y < 39 ? rgb("#e8f8ff") : rgb("#8cc4ee")));
    foamPop(t, 0, 10, 27);
    foamPop(t, 6, 57, 22);
    foamPop(t, 11, 56, 13);
    foamPop(t, 3, 10, 15);
  }
  function flush() {
    screen.set(main);
    for (let i = N; i < N * N - N; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) screen[i] = K;
    }
    ctx.putImageData(image, 0, 0);
  }
  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return app_washer_top_16bit;
},
function(){
const app_microwave_black_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(s) { return s.split(" ").map(rgb); }
  const K = rgb("#251728"), W = rgb("#ffffff");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    for (let i = 0; i < N * N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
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
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const e = Math.min(j, h - 1 - j), d = r - e - 0.5;
      const cut = e < r ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      rect(x + cut, y + j, w - 2 * cut, 1, c);
    }
  }
  function pick(r, l, x, y) {
    const i = Math.floor(l * r.length + ((x + y) & 1 ? 0.14 : -0.14));
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, r) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.14 + 0.86 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y);
    };
  }
  function wave(t, period, phase = 0) { return Math.sin(t / period * Math.PI * 2 + phase); }
  function star(x, y, r, c) {
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) < r ? W : c); px(x, y + i, Math.abs(i) < r ? W : c); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  function twinkle(t, at, x, y, c = rgb("#ffe35a")) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c);
  }
  const BK = ramp("#1f1d2a #312e3f #454157 #605b76 #908aa8");
  const GLOW = ramp("#963609 #cc5a0c #f5861c #ffb442 #ffdd84 #fff4c4");
  const SV = ramp("#555a7c #868fb2 #bcc5e0 #eef3ff");
  function art(t) {
    const hot = wave(t, 24);
    part(() => poly([[6, 23], [11, 17], [61, 17], [56, 23]], (x, y) => y < 19 ? BK[4] : BK[3]));
    part(() => poly([[56, 23], [61, 17], [61, 49], [56, 55]], (x) => x < 59 ? BK[1] : BK[0]));
    part(() => rr(6, 23, 51, 33, 2, (x, y) => y === 23 ? BK[4] : pick(BK, 0.55 - (y - 23) / 100 - (x - 6) / 220, x, y)));
    part(() => rr(9, 26, 35, 27, 3, BK[1]));
    part(() => rr(12, 29, 27, 21, 2, (x, y) => {
      const d = Math.hypot((x - 25) / 15, (y - 38) / 13);
      return pick(GLOW, 0.93 - d * 0.62 + 0.09 * hot, x, y);
    }), BK[4]);
    rect(22, 29, 7, 1, GLOW[5]);
    const a = t / 24 * Math.PI * 2;
    part(() => oval(25.5, 45, 11.5, 3.2, (x, y) => y > 45 ? rgb("#e9d3ae") : rgb("#fff6e2")), rgb("#9a420b"));
    for (let i = 0; i < 6; i++) {
      const q = a + i * Math.PI / 3;
      rect(Math.round(25 + 10 * Math.cos(q)), Math.round(45 + 2.4 * Math.sin(q)), 2, 1, rgb("#e0913a"));
    }
    const side = (dir, draw) => draw(25.5 + dir * 7 * Math.cos(a), 42 + dir * 2.2 * Math.sin(a));
    const broccoli = (x, y) => part(() => {
      rect(x - 1, y, 2, 3, rgb("#a8d46a"));
      oval(x - 1.5, y - 1, 1.8, 1.8, rgb("#2f8f3c")); oval(x + 1.5, y - 1, 1.8, 1.8, rgb("#2f8f3c")); oval(x, y - 2.5, 1.8, 1.8, rgb("#55bb4c"));
    }, rgb("#1e4a22"));
    const carrot = (x, y) => part(() => { oval(x, y + 0.5, 3, 2, rgb("#f7701c")); rect(x - 2, y - 1, 3, 1, rgb("#ffb04a")); }, rgb("#8a2f08"));
    const front = Math.sin(a) >= 0;
    side(front ? -1 : 1, front ? carrot : broccoli);
    part(() => oval(25.5, 41.5, 5.5, 3, ball(25.5, 41.5, 6.5, 4, ramp("#4a1c0c #74300f #9c4a18 #c06a28"))), rgb("#3a1608"));
    part(() => oval(25 + Math.round(Math.cos(a)), 39, 3.5, 1.8, W), rgb("#a8601c"));
    rect(Math.round(24 + Math.cos(a)), 38, 2, 2, rgb("#ffc81e"));
    side(front ? 1 : -1, front ? broccoli : carrot);
    line(14, 35, 19, 30, GLOW[5]); line(14, 38, 15, 37, GLOW[5]);
    part(() => rr(40, 29, 3, 21, 1, (x) => x < 41 ? SV[3] : SV[1]));
    part(() => rect(46, 27, 8, 6, rgb("#0f2a2c")), BK[4]);
    const lit = rgb("#6dffc0");
    rect(47, 29, 2, 2, lit); rect(51, 29, 2, 2, lit);
    if (t % 12 < 7) { px(50, 29, lit); px(50, 31, lit); }
    part(() => oval(50, 39, 4, 4, ball(50, 39, 4.6, 4.6, SV)));
    const k = -1.6 + wave(t, 48) * 0.9;
    line(50, 39, 50 + Math.cos(k) * 3, 39 + Math.sin(k) * 3, K);
    part(() => rr(46, 47, 9, 4, 2, (x, y) => y < 49 ? BK[4] : BK[2]));
    part(() => { rect(9, 56, 7, 2, BK[1]); rect(47, 56, 7, 2, BK[1]); });
    twinkle(t, 4, 11, 13);
    twinkle(t, 20, 35, 11, GLOW[3]);
    twinkle(t, 34, 57, 11);
  }
  function flush() {
    screen.set(main);
    for (let i = N; i < N * N - N; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) screen[i] = K;
    }
    ctx.putImageData(image, 0, 0);
  }
  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return app_microwave_black_16bit;
},
function(){
const app_coffee_drip_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const mist = new Uint32Array(N * N);
  let cur = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(s) { return s.split(" ").map(rgb); }
  const K = rgb("#251728"), W = rgb("#ffffff");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    for (let i = 0; i < N * N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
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
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const e = Math.min(j, h - 1 - j), d = r - e - 0.5;
      const cut = e < r ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      rect(x + cut, y + j, w - 2 * cut, 1, c);
    }
  }
  function pick(r, l, x, y) {
    const i = Math.floor(l * r.length + ((x + y) & 1 ? 0.14 : -0.14));
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function tube(x0, x1, r) {
    return (x, y) => pick(r, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y);
  }
  function wave(t, period, phase = 0) { return Math.sin(t / period * Math.PI * 2 + phase); }
  function star(x, y, r, c) {
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) < r ? W : c); px(x, y + i, Math.abs(i) < r ? W : c); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  function twinkle(t, at, x, y, c = rgb("#ffe35a")) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c);
  }
  function puff(cx, cy, r, c) { cur = mist; oval(cx, cy, r, r, c); cur = main; }
  const RD = ramp("#6d0e22 #a2162d #d22d39 #f25856 #ff9a86");
  const CF = ramp("#2b1008 #49200f #6c3217 #98561f");
  const SV = ramp("#555a7c #868fb2 #bcc5e0 #eef3ff");
  const GLS = ramp("#9cc8de #c4e4f2 #e4f6fd");
  const SOFT = rgb("#8f7fae");
  function art(t) {
    part(() => rr(43, 20, 14, 35, 3, tube(43, 57, RD)));
    const wl = 33 + Math.round(wave(t, 48));
    part(() => rr(47, 28, 6, 19, 2, (x, y) => y < wl ? rgb("#e8f8ff") : y === wl ? W : x < 49 ? rgb("#a6ddfa") : rgb("#5fb4e8")), RD[0]);
    for (let y = 31; y <= 43; y += 4) rect(51, y, 2, 1, SV[1]);
    part(() => rr(13, 52, 46, 10, 4, (x, y) => y < 54 ? RD[3] : pick(RD, 0.78 - (y - 52) / 18 - (x - 13) / 150, x, y)));
    part(() => oval(31, 52.5, 14, 2, (x, y) => y < 53 ? SV[3] : SV[1]));
    rect(17, 58, 22, 1, SV[3]); rect(17, 59, 22, 1, SV[1]);
    part(() => oval(51, 58, 2, 2, t % 24 < 14 ? rgb("#ffe866") : rgb("#ff9a1e")), RD[0]);
    px(50, 57, W);
    part(() => rr(25, 8, 20, 5, 2, (x, y) => y < 10 ? SV[3] : SV[2]));
    part(() => rr(31, 6, 8, 3, 1, RD[2]));
    part(() => rr(15, 11, 43, 15, 5, (x, y) => y < 13 ? RD[3] : pick(RD, 0.66 - (x - 15) / 110 - (y - 13) / 55, x, y)));
    rect(16, 21, 41, 1, SV[3]); rect(16, 22, 41, 1, SV[1]);
    rect(19, 14, 2, 5, RD[4]); px(19, 14, W);
    part(() => oval(47, 17, 4, 4, rgb("#fff3d6")), SV[1]);
    for (let i = 0; i < 5; i++) px(47 + Math.cos(Math.PI + i * 0.785) * 3.5, 17 + Math.sin(Math.PI + i * 0.785) * 3.5, SV[0]);
    const na = -1.9 + wave(t, 24) * 0.35;
    line(47, 17, 47 + Math.cos(na) * 3, 17 + Math.sin(na) * 3, RD[1]);
    part(() => poly([[21, 26], [41, 26], [37, 30], [25, 30]], (x) => x < 27 ? rgb("#5c5872") : rgb("#3a3648")));
    part(() => rect(29, 30, 4, 2, SV[1]));
    part(() => path([[20, 38], [13, 39], [13, 46], [20, 49]], (x, y) => y < 41 ? RD[3] : RD[1], 3));
    const lv = 43, k = t % 12;
    part(() => rr(19, 36, 25, 17, 6, (x, y) => {
      if (x >= 22 && x <= 23 && y > 38 && y < 49) return W;
      if (y < lv) return pick(GLS, 0.9 - (x - 19) / 40, x, y);
      if (y === lv) return rgb("#c98c4c");
      return pick(CF, 0.95 - (x - 19) / 28 - (y - lv) / 40, x, y);
    }));
    rect(39, 45, 2, 5, CF[3]);
    part(() => rr(21, 33, 21, 4, 1, (x, y) => y < 35 ? SV[3] : SV[1]));
    part(() => poly([[21, 33], [17, 32], [21, 37]], SV[2]));
    if (k < 7) {
      const y = 37 + k;
      part(() => { px(31, y - 2, CF[2]); rect(30, y - 1, 3, 2, CF[2]); }, CF[0]);
      px(30, y - 1, CF[3]);
    } else {
      const d = (k - 6) * 2;
      rect(31 - d - 1, lv - 1, 2, 1, rgb("#e8b878")); rect(31 + d, lv - 1, 2, 1, rgb("#e8b878"));
      if (k < 9) rect(31, lv - 2, 1, 2, CF[3]);
    }
    for (let i = 0; i < 2; i++) {
      for (let j = 0; j < 22 - i * 5; j++) {
        if ((j - Math.floor(t / 2) + 48 + i * 6) % 12 >= 8) continue;
        const x = 7 + i * 4 + Math.round(1.4 * Math.sin(j * 0.5 - t * Math.PI / 12 + i * 2));
        puff(x, 31 - j - i * 2, 0.4, W);
        if (j > 1 && j < 17) puff(x + 1, 31 - j - i * 2, 0.4, rgb("#e8e4f6"));
      }
    }
    twinkle(t, 14, 60, 12);
  }
  function flush() {
    screen.set(main);
    for (let i = N; i < N * N - N; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) screen[i] = K;
    }
    for (let i = N; i < N * N - N; i++) {
      if (!screen[i] && !mist[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) screen[i] = SOFT;
    }
    for (let i = 0; i < N * N; i++) if (mist[i]) screen[i] = mist[i];
    mist.fill(0);
    ctx.putImageData(image, 0, 0);
  }
  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return app_coffee_drip_16bit;
},
function(){
const app_rice_cooker_red_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const mist = new Uint32Array(N * N);
  let cur = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(s) { return s.split(" ").map(rgb); }
  const K = rgb("#251728"), W = rgb("#ffffff");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    for (let i = 0; i < N * N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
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
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const e = Math.min(j, h - 1 - j), d = r - e - 0.5;
      const cut = e < r ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      rect(x + cut, y + j, w - 2 * cut, 1, c);
    }
  }
  function pick(r, l, x, y) {
    const i = Math.floor(l * r.length + ((x + y) & 1 ? 0.14 : -0.14));
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function star(x, y, r, c) {
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) < r ? W : c); px(x, y + i, Math.abs(i) < r ? W : c); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  function twinkle(t, at, x, y, c = rgb("#ffe35a")) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c);
  }
  function puff(cx, cy, r, c) { cur = mist; oval(cx, cy, r, r, c); cur = main; }
  const RD = ramp("#5c071c #931128 #cf2034 #f24a54 #ff958f");
  const SV = ramp("#555a7c #868fb2 #bcc5e0 #eef3ff");
  const CR = ramp("#c9a98a #ead4b4 #fff1d8 #fffaf0");
  const SOFT = rgb("#8f86b4");
  function art(t) {
    part(() => { rr(14, 57, 9, 5, 2, rgb("#332c42")); rr(45, 57, 9, 5, 2, rgb("#332c42")); });
    part(() => {
      for (let y = 36; y <= 59; y++) {
        const v = (y - 36) / 23.5, half = 24 * Math.pow(1 - Math.pow(v, 3.4), 0.4);
        for (let x = Math.round(33.5 - half); x <= Math.round(33.5 + half) - 1; x++) {
          const u = (x - 33.5) / 24;
          px(x, y, pick(RD, Math.cos((u + 0.4) * 1.2) * 0.72 - v * 0.22 + 0.06, x, y));
        }
      }
    });
    part(() => {
      for (let y = 19; y <= 35; y++) {
        const v = (35 - y) / 16.5, half = 23.5 * Math.sqrt(Math.max(0, 1 - v * v * v * v * 0.9 - v * v * 0.1));
        for (let x = Math.round(33.5 - half); x <= Math.round(33.5 + half) - 1; x++) {
          const u = (x - 33.5) / 24;
          px(x, y, pick(RD, Math.cos((u + 0.4) * 1.2) * 0.62 + v * 0.22, x, y));
        }
      }
    });
    path([[14, 30], [15, 27], [18, 24], [22, 22], [26, 22]], RD[4], 2);
    px(15, 27, W); px(16, 26, W); px(17, 25, W); rect(13, 40, 2, 7, RD[4]); px(13, 40, W);
    part(() => rr(9, 34, 50, 4, 2, (x, y) => y < 36 ? (x < 40 ? SV[3] : SV[2]) : (x < 40 ? SV[2] : SV[1])));
    part(() => rr(37, 15, 13, 6, 3, (x, y) => y < 17 ? rgb("#6a6084") : rgb("#3b3450")));
    rect(40, 17, 7, 1, rgb("#17101e"));
    part(() => rr(26, 31, 15, 6, 2, (x, y) => y < 33 ? SV[3] : SV[1]));
    rect(30, 34, 7, 1, SV[0]);
    part(() => oval(33.5, 48, 13.5, 7.5, (x, y) => pick(CR, 0.92 - (y - 40) / 22 - (x - 20) / 90, x, y)), RD[0]);
    part(() => rect(27, 43, 14, 5, rgb("#b8f0c8")), SV[0]);
    const ink = rgb("#1f6a4c");
    for (let i = 0; i <= Math.floor(t / 12); i++) rect(29 + i * 3, 45, 2, 2, ink);
    const on = t % 12 < 7;
    if (on) { rect(24, 50, 6, 4, rgb("#ffb4a0")); rect(25, 49, 4, 6, rgb("#ffb4a0")); }
    part(() => oval(26.5, 51.5, 1.5, 1.5, on ? rgb("#ff2a2a") : rgb("#8a2436")), RD[0]);
    if (on) px(26, 51, W);
    part(() => oval(34, 52, 1.5, 1.2, SV[2]), SV[0]);
    part(() => oval(41, 51.5, 1.5, 1.2, SV[2]), SV[0]);
    for (let i = 0; i < 4; i++) {
      const p = (t + i * 6) % 24;
      const x = 43 + Math.sin(p * 0.35 + i * 1.7) * 2.5 + p * 0.22;
      puff(Math.round(x), Math.round(13 - p * 0.28), p < 4 ? 1.2 : p < 10 ? 2.2 : p < 19 ? 3 : 1.5, rgb("#ffffff"));
    }
    twinkle(t, 10, 11, 17);
    twinkle(t, 32, 58, 24);
  }
  function flush() {
    screen.set(main);
    for (let i = N; i < N * N - N; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) screen[i] = K;
    }
    for (let i = N; i < N * N - N; i++) {
      if (!screen[i] && !mist[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) screen[i] = SOFT;
    }
    for (let i = 0; i < N * N; i++) if (mist[i]) screen[i] = mist[i];
    mist.fill(0);
    ctx.putImageData(image, 0, 0);
  }
  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return app_rice_cooker_red_16bit;
},
function(){
const app_curling_iron_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const mist = new Uint32Array(N * N);
  let cur = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(s) { return s.split(" ").map(rgb); }
  const K = rgb("#251728"), W = rgb("#ffffff");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    for (let i = 0; i < N * N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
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
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function pick(r, l, x, y) {
    const i = Math.floor(l * r.length + ((x + y) & 1 ? 0.14 : -0.14));
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > w * w + 0.3) continue;
        px(x, y, Array.isArray(c) ? pick(c, 0.55 + (-0.55 * ex - 0.83 * ey) / (w * 1.7 || 1), x, y) : c);
      }
    }
  }
  function wave(t, period, phase = 0) { return Math.sin(t / period * Math.PI * 2 + phase); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c) {
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) < r ? W : c); px(x, y + i, Math.abs(i) < r ? W : c); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  function twinkle(t, at, x, y, c = rgb("#ffe35a")) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c);
  }
  function puff(cx, cy, r, c) { cur = mist; oval(cx, cy, r, r, c); cur = main; }
  const PK = ramp("#8c2a58 #bf4781 #ea76a9 #ffa9cc #ffdfee");
  const SV = ramp("#4f5370 #848bab #b8c0da #e6ecfc #ffffff");
  const SOFT = rgb("#d85a1c");
  function art(t) {
    const o = pulse(t, 6, 12, 17, 23) + pulse(t, 27, 32, 35, 41);
    const s = Math.round(wave(t, 24));
    part(() => path([[13, 54], [8, 56], [7, 58], [11, 60], [17, 59 - s], [23, 57 + s], [29, 58], [35, 59 - s]], rgb("#6d6590"), 2));
    part(() => oval(36, 59 - s, 2, 2, SV[2]));
    part(() => cap(45 - 4 * o, 13 - 3 * o, 29, 29, 1.6, 2, SV));
    part(() => cap(34, 34, 49, 19, 4.5, 4.5, SV));
    line(37, 34, 50, 21, rgb("#ffc49a"), 2);
    line(33, 31, 47, 17, W);
    for (let i = 0; i < 3; i++) { const q = 38 + i * 4; line(q - 1, 71 - q - 5, q + 3, 71 - q - 1, SV[1]); }
    part(() => cap(50, 18, 54, 14, 4, 3, PK));
    part(() => cap(14, 53, 29, 38, 5, 6, PK));
    part(() => cap(31, 37, 33, 35, 6, 6, SV));
    line(29, 33, 36, 40, SV[0]);
    part(() => cap(13, 54, 14, 53, 4, 4, ramp("#3a3452 #575078 #7a72a0")));
    line(16, 48, 25, 39, PK[4]); px(16, 48, W); px(25, 39, W);
    part(() => cap(26 - o, 29 - o, 30, 31, 2, 2, PK));
    part(() => oval(22, 48, 1.5, 1.5, W), PK[0]);
    part(() => oval(26, 44, 1.5, 1.5, t % 16 < 9 ? rgb("#6dffd0") : rgb("#2a9a8a")), PK[0]);
    const glow = [[51, 35], [44, 41], [24, 23], [33, 14]];
    glow.forEach(([x, y], i) => {
      const rise = Math.floor(((t + i * 4) % 12) / 3);
      for (let j = 0; j < 6; j++) {
        puff(x + Math.round(1.3 * Math.sin(j * 1.15 - t * Math.PI / 6 + i)), y - j - rise, 0.5, j < 3 ? rgb("#ffa32e") : rgb("#ffe35a"));
      }
    });
    twinkle(t, 2, 57, 39);
    twinkle(t, 26, 16, 31);
  }
  function flush() {
    screen.set(main);
    for (let i = N; i < N * N - N; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) screen[i] = K;
    }
    for (let i = N; i < N * N - N; i++) {
      if (!screen[i] && !mist[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) screen[i] = SOFT;
    }
    for (let i = 0; i < N * N; i++) if (mist[i]) screen[i] = mist[i];
    mist.fill(0);
    ctx.putImageData(image, 0, 0);
  }
  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return app_curling_iron_16bit;
},
function(){
const app_electric_blanket_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const mist = new Uint32Array(N * N);
  let cur = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(s) { return s.split(" ").map(rgb); }
  const K = rgb("#251728"), W = rgb("#ffffff");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    for (let i = 0; i < N * N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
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
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const e = Math.min(j, h - 1 - j), d = r - e - 0.5;
      const cut = e < r ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      rect(x + cut, y + j, w - 2 * cut, 1, c);
    }
  }
  function pick(r, l, x, y) {
    const i = Math.floor(l * r.length + ((x + y) & 1 ? 0.14 : -0.14));
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, r) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.14 + 0.86 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y);
    };
  }
  function wave(t, period, phase = 0) { return Math.sin(t / period * Math.PI * 2 + phase); }
  function star(x, y, r, c) {
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) < r ? W : c); px(x, y + i, Math.abs(i) < r ? W : c); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  function twinkle(t, at, x, y, c = rgb("#ffe35a")) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c);
  }
  function puff(cx, cy, r, c) { cur = mist; oval(cx, cy, r, r, c); cur = main; }
  const CREAM = ramp("#d5b285 #eed5a6 #ffedc8 #fffae8");
  const TAN = ramp("#9c633c #b87f50 #d29b68 #ebb985");
  const BRN = ramp("#57291a #743c24 #914f30 #ac6842");
  const SOFT = rgb("#d4561e");
  function art(t) {
    const ph = t / 48 * Math.PI * 4;
    part(() => {
      const band = (t % 24) / 24 * 2.6 - 0.3;
      for (let y = 14; y <= 53; y++) {
        for (let x = 4; x <= 63; x++) {
          let v = Math.max(0, Math.min(1, (y - 21) / 24));
          let u = (x - (14 - 8 * v)) / (41 + 14 * v);
          v = (y - 20 - 2 * u - Math.sin(u * 6 - ph) * 1.3) / 25;
          u = (x - (14 - 8 * v)) / (41 + 14 * v);
          if (u < 0 || u > 1 || v < 0 || v > 1.15) continue;
          if ((x - 42) * 15 - (y - 20) * 17 > 0) continue;
          if (v > 1) { px(x, y, v > 1.07 ? BRN[0] : BRN[2]); continue; }
          const cu = u * 6, cv = v * 4.5;
          const su = Math.floor(cu) % 2 === 1, sv = Math.floor(cv) % 2 === 1;
          const thin = (!su && Math.abs(cu % 1 - 0.5) < 0.09) || (!sv && Math.abs(cv % 1 - 0.5) < 0.1);
          let l = 0.76 - v * 0.2 - u * 0.18 + Math.cos(u * 6 - ph) * 0.14;
          if (Math.abs(u + v * 0.5 - band) < 0.1) l += 0.3;
          px(x, y, pick(su && sv ? BRN : su || sv ? TAN : thin ? TAN : CREAM, l, x, y));
        }
      }
    });
    part(() => poly([[42, 20], [59, 35], [46, 34]], (x, y) => pick(CREAM, 0.8 - (y - 20) / 40, x, y)));
    path([[45, 26], [54, 33]], TAN[2]); path([[44, 29], [49, 33]], TAN[2]);
    part(() => path([[33, 49], [33, 55], [37, 58], [41, 55], [45, 55]], rgb("#8a5636"), 2));
    part(() => rr(44, 49, 18, 13, 4, (x, y) => y < 51 ? rgb("#ffffff") : pick(ramp("#a59aa8 #cfc6cc #ece6e4 #fbf8f2"), 0.85 - (y - 49) / 22 - (x - 44) / 60, x, y)));
    part(() => oval(50, 55.5, 3.5, 3.5, ball(50, 55.5, 4, 4, TAN)));
    const a = -1.57 + wave(t, 48) * 0.9;
    line(50, 55.5, 50 + Math.cos(a) * 3, 55.5 + Math.sin(a) * 3, W);
    part(() => oval(57.5, 53, 1.5, 1.5, t % 16 < 10 ? rgb("#ff8a1e") : rgb("#a8481c")));
    if (t % 16 < 10) px(57, 52, rgb("#fff0a0"));
    part(() => rect(55, 57, 5, 2, rgb("#6b6478")));
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 11; j++) {
        if ((j - Math.floor(t / 4) + 48 + i * 4) % 12 >= 8) continue;
        puff([17, 30, 43][i] + Math.round(1.7 * Math.sin(j * 0.75 - t * Math.PI / 6 + i * 2)), 16 - j + i, 0.5, j > 6 ? rgb("#ffe88a") : rgb("#ffb340"));
      }
    }
    twinkle(t, 4, 9, 13);
    twinkle(t, 20, 53, 14);
    twinkle(t, 36, 11, 55);
  }
  function flush() {
    screen.set(main);
    for (let i = N; i < N * N - N; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) screen[i] = K;
    }
    for (let i = N; i < N * N - N; i++) {
      if (!screen[i] && !mist[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) screen[i] = SOFT;
    }
    for (let i = 0; i < N * N; i++) if (mist[i]) screen[i] = mist[i];
    mist.fill(0);
    ctx.putImageData(image, 0, 0);
  }
  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return app_electric_blanket_16bit;
},
function(){
const app_robot_mop_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const mist = new Uint32Array(N * N);
  let cur = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(s) { return s.split(" ").map(rgb); }
  const K = rgb("#251728"), W = rgb("#ffffff");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    for (let i = 0; i < N * N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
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
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      if (w <= 1) px(x, y, c); else rect(Math.round(x), Math.round(y), w, w, c);
    }
  }
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const e = Math.min(j, h - 1 - j), d = r - e - 0.5;
      const cut = e < r ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      rect(x + cut, y + j, w - 2 * cut, 1, c);
    }
  }
  function pick(r, l, x, y) {
    const i = Math.floor(l * r.length + ((x + y) & 1 ? 0.14 : -0.14));
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function wave(t, period, phase = 0) { return Math.sin(t / period * Math.PI * 2 + phase); }
  function star(x, y, r, c) {
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) < r ? W : c); px(x, y + i, Math.abs(i) < r ? W : c); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  function twinkle(t, at, x, y, c = rgb("#ffe35a")) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c);
  }
  function puff(cx, cy, r, c) { cur = mist; oval(cx, cy, r, r, c); cur = main; }
  const WH = ramp("#8a90b8 #b6bfdc #dae2f3 #f2f6ff #ffffff");
  const FL = ramp("#4aa8e0 #8fd8fa #d6f6ff");
  const SOFT = rgb("#2f78b4");
  function art(t) {
    const dx = Math.round(2 * wave(t, 24)), cx = 38 + dx;
    part(() => {
      oval(cx, 45, 19, 10, (x, y) => (x - cx + 40) % 4 < 2 ? rgb("#8fc4ee") : rgb("#5f98d0"));
      for (let i = -16; i <= 16; i += 4) rect(cx + i, 54, 2, Math.abs(i) < 10 ? 3 : 1, rgb("#8fc4ee"));
    });
    const side = (x, y) => y > 49 ? WH[0] : pick(WH, Math.cos(((x - cx) / 21 + 0.45) * 1.2) * 0.62, x, y);
    part(() => { oval(cx, 40, 21.5, 12, side); rect(cx - 21, 32, 43, 9, side); });
    arc(cx, 37, 21, 12, 0.18, Math.PI - 0.18, rgb("#6d74a0"), 2);
    arc(cx, 36, 21, 12, 0.3, Math.PI - 0.3, W, 1);
    part(() => rr(cx - 11, 47, 8, 4, 2, rgb("#2e2a48")));
    part(() => rr(cx + 4, 47, 8, 4, 2, rgb("#2e2a48")));
    const eye = t % 48 > 39 && t % 48 < 43 ? rgb("#2e2a48") : rgb("#6ff0ff");
    rect(cx - 9, 48, 3, 2, eye); rect(cx + 6, 48, 3, 2, eye);
    part(() => oval(cx, 31, 21.5, 12, (x, y) => pick(WH, 0.98 - (x - cx + 21) / 110 - (y - 19) / 55, x, y)));
    arc(cx, 31, 15.5, 8.5, 0, Math.PI * 2, WH[1]);
    arc(cx, 32, 15.5, 8.5, 0.4, Math.PI - 0.4, W);
    arc(cx, 31, 18, 10, 3.5, 4.35, W, 2);
    const beat = (wave(t, 16) + 1) / 2;
    const glow = rgb(beat > 0.66 ? "#aef6ff" : beat > 0.33 ? "#6fe6ff" : "#3cc4ec");
    if (beat > 0.5) { arc(cx, 30, 10, 6, 0, Math.PI * 2, rgb("#a8ecff")); }
    part(() => oval(cx, 30, 7, 4, (x, y) => y > 31 ? rgb("#1f8fc4") : glow), rgb("#245a84"));
    rect(cx - 4, 28, 4, 1, W); px(cx - 4, 29, W);
    part(() => oval(cx - 5, 22, 1.5, 1, WH[1]));
    part(() => oval(cx + 5, 22, 1.5, 1, rgb("#ffd45a")));
    [[44, 12, 17], [51, 7, 18], [58, 5, 28]].forEach(([y, from, to], i) => {
      for (let x = from; x <= to + dx; x++) {
        const k = (x + t + i * 5) % 12;
        if (k >= 8 || main[y * N + x] || main[y * N + x + 2]) continue;
        puff(x, y, 0.4, k < 3 ? W : FL[2]);
        if (k > 1 && k < 6) puff(x, y + 1, 0.4, FL[1]);
      }
    });
    twinkle(t, 0, 10, 35, FL[1]);
    twinkle(t, 14, 15, 27, FL[1]);
    twinkle(t, 27, 8, 47, FL[1]);
    twinkle(t, 38, 58, 14, FL[1]);
  }
  function flush() {
    screen.set(main);
    for (let i = N; i < N * N - N; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) screen[i] = K;
    }
    for (let i = N; i < N * N - N; i++) {
      if (!screen[i] && !mist[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) screen[i] = SOFT;
    }
    for (let i = 0; i < N * N; i++) if (mist[i]) screen[i] = mist[i];
    mist.fill(0);
    ctx.putImageData(image, 0, 0);
  }
  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return app_robot_mop_16bit;
}
]);
