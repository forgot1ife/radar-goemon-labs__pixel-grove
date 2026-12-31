window.pixelBatch("8661-16bit",[
function(){
const inst_greek_aulos_double_16bit = (() => {
  const N = 72, K = "#251728";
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
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = rgb(v);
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? rgb(edge) : 0, e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function mod(a, m) { return ((a % m) + m) % m; }
  function star(x, y, r, c = "#fffef2", edge = null) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  // 周期内の指定コマで一度だけ光る十字
  function twinkle(t, at, x, y, c, edge) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, seed) {
    for (let j = 0; j < 3; j++) {
      const k = mod(t / 48 * 2 + j / 3 + seed, 1);
      const len = 3 + Math.round(3 * Math.sin(k * Math.PI));
      if (k > 0.92) continue;
      const by = y - k * h;
      part(() => {
        for (let i = 0; i < len; i++) {
          const sx = x + Math.sin(i * 0.8 + k * 9 + seed * 6) * 1.6;
          rect(sx, by - i, k < 0.6 ? 2 : 1, 1, i > len - 3 ? "#ffffff" : "#e8edf8");
        }
      }, "#9d93b4");
    }
  }

  const art = function (t) {
  const WD = ["#4a2012", "#7a3a1a", "#a85a24", "#d0833a", "#eeb064", "#ffd898"];
  const SV = ["#565a7a", "#9aa2bc", "#d6def0", "#ffffff"];
  const pipe = (s) => {
    const x0 = 36 + s * 4, y0 = 58, x1 = 36 + s * 18, y1 = 25;
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
    const nx = -uy, ny = ux;
    const P = (d, w) => [x0 + ux * d + nx * w, y0 + uy * d + ny * w];
    const shade = (x, y) => {
      const w = (x - x0) * nx + (y - y0) * ny;
      return pick(WD, 0.55 - w / 8, x, y, 0.3);
    };
    part(() => poly([P(0, -2.6), P(L - 6, -3.2), P(L, -5.5), P(L, 5.5), P(L - 6, 3.2), P(0, 2.6)], shade));
    part(() => oval(x1, y1, 5, 2.4, WD[4]));
    oval(x1, y1, 3, 1.2, "#3a140e");
    for (const d of [3, L - 8, L - 4]) {
      part(() => poly([P(d, -3.8), P(d + 2.4, -3.8), P(d + 2.4, 3.8), P(d, 3.8)], (x, y) => pick(SV, 0.55 - ((x - x0) * nx + (y - y0) * ny) / 9, x, y, 0.3)), "#3c3a58");
    }
    for (let i = 0; i < 4; i++) {
      const [x, y] = P(9 + i * 4.6, -0.2 * s);
      oval(x, y, 1, 1, "#2a0e0a"); px(x + 1, y + 1, WD[4]);
    }
    part(() => poly([P(-1, -1.4), P(-7, -0.6), P(-7, 0.6), P(-1, 1.4)], "#e0c070"), "#5a3a14");
  };
  pipe(-1); pipe(1);
  part(() => { path([[30, 47], [36, 50], [42, 47]], "#c82838", 2); });
  px(36, 50, "#ff8a7a");
  part(() => path([[36, 52], [34 + Math.round(wave(t, 24)), 58], [35 + Math.round(wave(t, 24, 1) * 1.5), 63]], "#c82838", 2));
  for (const s of [-1, 1]) {
    for (let j = 0; j < 2; j++) {
      const k = mod(t / 24 + (s > 0 ? 0.5 : 0) + j * 0.5, 1);
      const cx = 36 + s * (18 + k * 3), cy = 24 - k * 4;
      const r = 4 + k * 9;
      if (k > 0.9) continue;
      const col = k < 0.35 ? "#2e8fd8" : k < 0.65 ? "#48b4ea" : "#86d4f6";
      part(() => arc(cx, cy, r, r * 0.8, -Math.PI / 2 - 0.75, -Math.PI / 2 + 0.75, col, k < 0.6 ? 2 : 1), k < 0.55 ? "#2a3a78" : null);
    }
  }
  const note = (x, y, c) => {
    part(() => { oval(x, y, 2, 1.6, c); line(x + 2, y, x + 2, y - 7, c); line(x + 2, y - 7, x + 5, y - 4, c); }, "#3a2450");
  };
  note(33, 17 + Math.round(wave(t, 24) * 2), "#ffcf3c");
};

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return inst_greek_aulos_double_16bit;
},
function(){
const bld_icelandic_turf_church_16bit = (() => {
  const N = 72, K = "#251728";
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
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = rgb(v);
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? rgb(edge) : 0, e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function mod(a, m) { return ((a % m) + m) % m; }
  function star(x, y, r, c = "#fffef2", edge = null) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  // 周期内の指定コマで一度だけ光る十字
  function twinkle(t, at, x, y, c, edge) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, seed) {
    for (let j = 0; j < 3; j++) {
      const k = mod(t / 48 * 2 + j / 3 + seed, 1);
      const len = 3 + Math.round(3 * Math.sin(k * Math.PI));
      if (k > 0.92) continue;
      const by = y - k * h;
      part(() => {
        for (let i = 0; i < len; i++) {
          const sx = x + Math.sin(i * 0.8 + k * 9 + seed * 6) * 1.6;
          rect(sx, by - i, k < 0.6 ? 2 : 1, 1, i > len - 3 ? "#ffffff" : "#e8edf8");
        }
      }, "#9d93b4");
    }
  }

  const art = function (t) {
  const TF = ["#24502c", "#38743a", "#56993e", "#84bc48", "#b8dc62"];
  const WW = ["#a9b0cc", "#ced5e8", "#eef2fa", "#ffffff"];
  part(() => poly([[5, 60], [12, 56], [60, 56], [67, 60], [64, 64], [8, 64]], vgrad(56, 64, ["#8cc050", "#5a9a3e", "#3a743a", "#2c5838"])));
  part(() => poly([[36, 13], [44, 16], [57, 34], [66, 60], [50, 61], [22, 61], [6, 60], [15, 34], [28, 16]], (x, y) => {
    const l = 0.75 - (x - 6) / 110 - (y - 13) / 130;
    return pick(TF, l, x, y, 0.9);
  }));
  for (let i = 0; i < 40; i++) {
    const y = 24 + (i * 13) % 34, half = 8 + (y - 16) * 0.55;
    const x = 36 + (i % 2 ? 1 : -1) * (half - 1 - (i * 7) % 9);
    line(x, y, x + 1, y - 2, i % 3 ? TF[4] : TF[1]);
  }
  part(() => poly([[36, 19], [53, 37], [53, 61], [19, 61], [19, 37]], (x) => x > 45 ? WW[1] : WW[2]));
  for (let x = 22; x < 53; x += 4) line(x, 36 - Math.max(0, 13 - Math.abs(x - 36)), x, 60, WW[1]);
  line(20, 37, 20, 60, WW[3]);
  part(() => { path([[16, 39], [36, 18], [56, 39]], "#3a2a34", 3); });
  path([[17, 38], [36, 18], [55, 38]], "#7a5660");
  part(() => rect(19, 59, 35, 3, "#8a8698"));
  for (let x = 21; x < 53; x += 7) line(x, 59, x, 61, "#57536c");
  part(() => { rect(30, 45, 13, 15, "#d0342c"); oval(36, 45, 6, 4, "#d0342c"); }, "#4a1420");
  line(36, 42, 36, 59, "#7a1420");
  rect(34, 47, 5, 2, "#ffffff"); rect(35, 44, 2, 10, "#ffffff"); line(31, 45, 31, 58, "#ff7a5a");
  px(34, 54, "#ffd23c"); px(39, 54, "#ffd23c");
  const glow = wave(t, 48) > 0 ? "#ffe27a" : "#ffd05a";
  for (const x of [23, 46]) {
    part(() => { rect(x, 45, 4, 8, "#4a78b8"); oval(x + 1.5, 45, 1.5, 1.5, "#4a78b8"); }, "#2c2c50");
    rect(x, 45, 4, 8, glow); line(x + 2, 44, x + 2, 52, "#8a5a20"); rect(x, 48, 4, 1, "#8a5a20");
    rect(x - 1, 54, 6, 1, "#8a8698");
  }
  part(() => oval(36, 33, 4, 4, "#d0342c"), "#4a1420");
  oval(36, 33, 2, 2, "#9ad4f4"); px(35, 32, "#ffffff");
  part(() => { rect(30, 10, 13, 12, WW[2]); rect(39, 10, 4, 12, WW[1]); });
  part(() => { rect(33, 13, 7, 8, "#2e2440"); oval(36, 13, 3, 2, "#2e2440"); }, null);
  const sw = Math.round(wave(t, 24) * 1.6);
  part(() => { poly([[34, 15], [38, 15], [39 + sw, 19], [33 + sw, 19]], "#e8b23a"); px(35, 16, "#fff09a"); px(36 + sw, 20, "#8a5a14"); }, "#5a3810");
  part(() => poly([[28, 10], [36, 5], [45, 10], [43, 11], [30, 11]], "#b8322c"), "#40141c");
  line(30, 9, 36, 6, "#ff7a5a");
  part(() => { rect(36, 3, 1, 4, "#f4f2e8"); rect(35, 4, 3, 1, "#f4f2e8"); });
  for (let i = 0; i < 13; i++) {
    const s = i < 7 ? -1 : 1, k = i < 7 ? i : i - 7;
    const y = 22 + k * 6, x = 36 + s * (8 + k * 3.2);
    const w = Math.round(wave(t, 24, i * 0.8) * 1.6);
    part(() => { line(x, y + 2, x - 1 + w, y - 2, TF[3]); line(x + 1, y + 2, x + 2 + w, y - 1, TF[4]); }, "#1e3c2c");
  }
  for (const [x, c] of [[11, "#ffffff"], [16, "#ffe45c"], [58, "#c89af0"], [62, "#ffffff"]]) {
    rect(x, 61, 3, 1, c); rect(x + 1, 60, 1, 3, c); px(x + 1, 61, "#ff9a2a");
  }
};

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bld_icelandic_turf_church_16bit;
},
function(){
const eq_amber_fossil_hammer_16bit = (() => {
  const N = 72, K = "#251728";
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
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = rgb(v);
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? rgb(edge) : 0, e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function mod(a, m) { return ((a % m) + m) % m; }
  function star(x, y, r, c = "#fffef2", edge = null) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  // 周期内の指定コマで一度だけ光る十字
  function twinkle(t, at, x, y, c, edge) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, seed) {
    for (let j = 0; j < 3; j++) {
      const k = mod(t / 48 * 2 + j / 3 + seed, 1);
      const len = 3 + Math.round(3 * Math.sin(k * Math.PI));
      if (k > 0.92) continue;
      const by = y - k * h;
      part(() => {
        for (let i = 0; i < len; i++) {
          const sx = x + Math.sin(i * 0.8 + k * 9 + seed * 6) * 1.6;
          rect(sx, by - i, k < 0.6 ? 2 : 1, 1, i > len - 3 ? "#ffffff" : "#e8edf8");
        }
      }, "#9d93b4");
    }
  }

  const art = function (t) {
  const b = Math.round(wave(t, 48) * 1.2);
  const AM = ["#6a2408", "#a8470a", "#dc7a0e", "#f8a81c", "#ffcc40", "#ffec8a"];
  const IR = ["#22202e", "#3c3a50", "#5c5c78", "#8a8ea8", "#c2c8da", "#f4f8ff"];
  part(() => rect(32, 38 + b, 8, 24, tube(32, 40, ["#3a1a14", "#6a341c", "#985428", "#c47c3c", "#e8a85c"])));
  for (let y = 45; y < 58; y += 4) { line(32, y + 3 + b, 39, y + b, "#3a1a14"); line(32, y + 2 + b, 39, y - 1 + b, "#e8a85c"); }
  part(() => oval(36, 61 + b, 6, 3, tube(30, 42, IR)));
  oval(36, 61 + b, 1.6, 1.2, "#ffb020");
  part(() => { poly([[29, 36 + b], [43, 36 + b], [40, 43 + b], [32, 43 + b]], tube(29, 43, IR)); });
  part(() => {
    poly([[17, 9 + b], [24, 5 + b], [48, 5 + b], [55, 9 + b], [58, 21 + b], [54, 33 + b], [46, 37 + b], [25, 37 + b], [17, 33 + b], [14, 21 + b]], (x, y) => {
      const d = Math.hypot((x - 36) / 22, (y - 24 - b) / 16);
      const g = 0.95 - d * 0.55 + wave(t, 48) * 0.08;
      return pick(AM, g, x, y, 0.8);
    });
  });
  line(19, 11 + b, 25, 7 + b, "#fff6c8"); line(25, 7 + b, 40, 7 + b, "#fff6c8"); line(18, 13 + b, 17, 20 + b, "#ffec8a");
  path([[48, 8 + b], [53, 20 + b], [50, 31 + b]], "#ffcc40");
  path([[29, 32 + b], [33, 26 + b], [37, 19 + b], [42, 13 + b]], "#6a3a10", 2);
  for (let i = 0; i < 5; i++) {
    const x = 31 + i * 2.4, y = 29 - i * 3.5 + b, l = 7 - i;
    path([[x, y], [x - l * 0.7, y - l * 0.35], [x - l, y - l * 0.1]], "#5c5a14", 2);
    path([[x + 1, y], [x + l * 0.4 + 1, y + l * 0.55], [x + l * 0.6 + 2, y + l * 0.9]], "#76701c", 2);
    px(x - l * 0.6, y - l * 0.45, "#a8a22c");
  }
  for (const [x, y] of [[47, 27], [24, 15], [45, 17], [26, 29]]) { px(x, y + b, "#fff6c8"); px(x + 1, y + 1 + b, "#a8470a"); }
  const claw = (s) => {
    const X = (d) => 36 + s * d;
    part(() => {
      poly([[X(23), 11 + b], [X(18), 4 + b], [X(8), 4 + b], [X(10), 8 + b], [X(17), 8 + b]], tube(14, 58, IR));
      poly([[X(24), 29 + b], [X(22), 37 + b], [X(9), 41 + b], [X(6), 34 + b], [X(16), 33 + b]], tube(14, 58, IR));
      rect(Math.min(X(23), X(19)), 9 + b, 5, 24, tube(Math.min(X(23), X(19)), Math.max(X(23), X(19)) + 1, IR));
    });
    part(() => oval(X(21), 21 + b, 2.4, 2.4, ball(X(21), 21 + b, 3, 3, ["#8a5a14", "#d99a20", "#ffd23c", "#fff6a8"])), "#3a2410");
    line(X(17), 4 + b, X(9), 4 + b, IR[4]);
  };
  claw(-1); claw(1);
  part(() => rect(27, 36 + b, 19, 4, vgrad(36 + b, 39 + b, [IR[5], IR[3], IR[2], IR[1]])));
  for (const x of [30, 36, 42]) px(x, 38 + b, "#ffd23c");
  const gx = mod(t, 48) * 1.6 + 4;
  for (const [x, y] of [[13, 11], [14, 12], [15, 13], [14, 26], [15, 27], [16, 28]]) if (Math.abs(gx - x - 8) < 7) px(x, y + b, "#ffffff");
  for (let y = 9; y < 33; y++) {
    const x = Math.round(gx - (y - 9) * 0.5);
    if (x > 20 && x < 52) { px(x, y + b, "#fff6c8"); px(x + 1, y + b, "#ffec8a"); }
  }
  twinkle(t, 8, 46, 11 + b, "#ffffff", "#dc7a0e");
  twinkle(t, 30, 13, 33 + b, "#ffffff", "#5c5c78");
};

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return eq_amber_fossil_hammer_16bit;
},
function(){
const nat_skeleton_flower_diphylleia_16bit = (() => {
  const N = 72, K = "#251728";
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
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = rgb(v);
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? rgb(edge) : 0, e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function mod(a, m) { return ((a % m) + m) % m; }
  function star(x, y, r, c = "#fffef2", edge = null) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  // 周期内の指定コマで一度だけ光る十字
  function twinkle(t, at, x, y, c, edge) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, seed) {
    for (let j = 0; j < 3; j++) {
      const k = mod(t / 48 * 2 + j / 3 + seed, 1);
      const len = 3 + Math.round(3 * Math.sin(k * Math.PI));
      if (k > 0.92) continue;
      const by = y - k * h;
      part(() => {
        for (let i = 0; i < len; i++) {
          const sx = x + Math.sin(i * 0.8 + k * 9 + seed * 6) * 1.6;
          rect(sx, by - i, k < 0.6 ? 2 : 1, 1, i > len - 3 ? "#ffffff" : "#e8edf8");
        }
      }, "#9d93b4");
    }
  }

  const art = function (t) {
  const LF = ["#143c28", "#1f5a32", "#2f7c3a", "#4a9e40", "#76bc4a"];
  part(() => path([[36, 46], [35, 56], [38, 63]], "#6a9a3c", 3));
  part(() => poly([[35, 30], [26, 24], [17, 27], [20, 31], [9, 34], [13, 39], [5, 46], [13, 49], [12, 56], [21, 54], [27, 60], [32, 52], [37, 50]], (x, y) => pick(LF, 0.85 - (y - 24) / 55 - (x - 5) / 120, x, y, 0.6)));
  part(() => poly([[37, 30], [46, 24], [55, 27], [52, 31], [63, 34], [59, 39], [67, 46], [59, 49], [60, 56], [51, 54], [45, 60], [40, 52], [35, 50]], (x, y) => pick(LF, 0.7 - (y - 24) / 60 - (x - 37) / 130, x, y, 0.6)));
  for (const s of [-1, 1]) {
    path([[36, 49], [36 + s * 10, 44], [36 + s * 27, 45]], LF[4]);
    path([[36, 49], [36 + s * 9, 50], [36 + s * 21, 54]], LF[3]);
    path([[36, 45], [36 + s * 11, 36], [36 + s * 24, 35]], LF[4]);
    path([[36, 42], [36 + s * 6, 32], [36 + s * 12, 28]], LF[3]);
  }
  line(36, 30, 36, 49, "#0f3022");
  const flower = (cx, cy, R, phase) => {
    const k = mod(t + phase, 48);
    const glass = pulse(k, 8, 20, 32, 44);
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3 - Math.PI / 2 + 0.25;
      const ex = cx + Math.cos(a) * R * 0.62, ey = cy + Math.sin(a) * R * 0.55;
      const r = R * 0.44;
      const clear = glass * 6 > mod(i * 5, 6) + 0.5;
      if (!clear) {
        part(() => oval(ex, ey, r, r * 0.92, ball(ex, ey, r + 1.5, r + 1.5, ["#b8bcd8", "#dde0f0", "#f6f7ff", "#ffffff"], 0.4)), "#5c6088");
        line(cx, cy, ex, ey, "#d4d8ee");
      } else {
        part(() => oval(ex, ey, r, r * 0.92, (x, y) => (x + y) % 2 ? "#cdf2f4" : (y > ey ? "#4fa878" : "#86cca8")), "#e8ffff");
        line(cx, cy, ex, ey, "#f4ffff");
        px(ex - r * 0.45, ey - r * 0.45, "#ffffff"); px(ex - r * 0.45 + 1, ey - r * 0.45, "#ffffff");
      }
    }
    part(() => oval(cx, cy, R * 0.22, R * 0.2, "#9cc83c"), "#4a6420");
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3 + 0.25;
      const x = cx + Math.cos(a) * R * 0.34, y = cy + Math.sin(a) * R * 0.3;
      rect(x, y, 2, 2, "#ffd020"); px(x, y, "#fff6a0");
    }
  };
  path([[36, 46], [25, 30]], "#8ab450", 2); path([[36, 46], [50, 27]], "#8ab450", 2); path([[36, 46], [37, 20]], "#8ab450", 2);
  flower(19, 26, 11, 16);
  flower(53, 23, 11, 32);
  flower(36, 27, 17, 0);
  for (let i = 0; i < 4; i++) {
    const xs = [36, 53, 19, 61], land = [21, 17, 20, 40];
    const k = mod(t + [-2, 30, 14, 22][i], 48);
    const x = xs[i] + (i === 0 ? 3 : 0);
    if (k < 9) {
      const y = 8 + (land[i] - 8) * (k / 9) * (k / 9);
      part(() => { oval(x, y, 1.6, 2, "#7cc8f4"); px(x, y - 3, "#7cc8f4"); px(x - 1, y - 1, "#ffffff"); }, "#2a548c");
    } else if (k < 15) {
      const d = k - 8;
      for (const [ux, uy] of [[-1, -0.6], [1, -0.6], [-0.5, -1], [0.5, -1]]) {
        rect(x + ux * d, land[i] + uy * d + d * d * 0.08, 2, 2, "#4a9ce0");
      }
    }
  }
  for (const [x, y] of [[16, 44], [55, 46], [28, 55]]) { oval(x, y, 2, 1.6, "#9adcf0"); px(x - 1, y - 1, "#ffffff"); px(x + 1, y + 2, "#143c28"); }
};

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return nat_skeleton_flower_diphylleia_16bit;
},
function(){
const mon_honeycomb_golem_16bit = (() => {
  const N = 72, K = "#251728";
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
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = rgb(v);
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? rgb(edge) : 0, e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function mod(a, m) { return ((a % m) + m) % m; }
  function star(x, y, r, c = "#fffef2", edge = null) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  // 周期内の指定コマで一度だけ光る十字
  function twinkle(t, at, x, y, c, edge) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, seed) {
    for (let j = 0; j < 3; j++) {
      const k = mod(t / 48 * 2 + j / 3 + seed, 1);
      const len = 3 + Math.round(3 * Math.sin(k * Math.PI));
      if (k > 0.92) continue;
      const by = y - k * h;
      part(() => {
        for (let i = 0; i < len; i++) {
          const sx = x + Math.sin(i * 0.8 + k * 9 + seed * 6) * 1.6;
          rect(sx, by - i, k < 0.6 ? 2 : 1, 1, i > len - 3 ? "#ffffff" : "#e8edf8");
        }
      }, "#9d93b4");
    }
  }

  const art = function (t) {
  const HN = ["#7a3a08", "#b46408", "#e0920c", "#ffb81c", "#ffd848", "#fff29a"];
  const s = wave(t, 24);
  const sq = Math.round(s * 2);
  const cy = 38 + sq, rx = 21 + sq, ry = 22 - sq;
  part(() => { poly([[20, 56], [31, 56], [33, 61], [29, 66], [19, 66], [16, 61]], vgrad(56, 66, [HN[3], HN[2], HN[1]])); });
  part(() => { poly([[41, 56], [52, 56], [56, 61], [53, 66], [43, 66], [39, 61]], vgrad(56, 66, [HN[3], HN[2], HN[1]])); });
  const hand = (d) => {
    const x = 36 + d * (rx + 2), y = 43 + sq - Math.round(s * d * 2);
    part(() => poly([[x - 5, y], [x - 3, y - 5], [x + 3, y - 5], [x + 5, y], [x + 3, y + 5], [x - 3, y + 5]], ball(x - 1, y - 1, 9, 9, HN, 0.4)));
    part(() => oval(x, y, 2, 2, HN[1]), null); px(x + 1, y + 1, HN[4]);
  };
  hand(-1); hand(1);
  const body = ball(33, cy - 4, rx * 1.25, ry * 1.3, HN, 0.3);
  part(() => oval(36, cy, rx, ry, body));
  // 六角の巣房。中心2つへの距離差が小さい画素を仕切りにする
  const cells = [];
  for (let r = -3; r <= 3; r++) for (let c = -3; c <= 3; c++) cells.push([36 + c * 11 + (r & 1) * 5.5, cy + 3 + r * 9.5]);
  const comb = (x, y) => {
    let a = 999, b = 999, n = null;
    for (const [hx, hy] of cells) {
      const d = Math.hypot(x - hx, y - hy);
      if (d < a) { b = a; a = d; n = [hx, hy]; } else if (d < b) b = d;
    }
    return { edge: b - a < 1.5, dx: x - n[0], dy: y - n[1] };
  };
  const face = (x, y) => ((x - 36) / 15) ** 2 + ((y - cy - 2) / 8.5) ** 2 < 1;
  for (let y = cy - ry; y <= cy + ry; y++) {
    for (let x = 36 - rx; x <= 36 + rx; x++) {
      if (((x - 36) / (rx - 0.5)) ** 2 + ((y - cy) / (ry - 0.5)) ** 2 > 1 || face(x, y)) continue;
      const h = comb(x, y);
      const l = (x - 36) / rx + (y - cy) / ry;
      if (h.edge) px(x, y, l > 0.5 ? "#4a1e04" : "#8a4806");
      else if (h.dy < -2 && h.dx < 2) px(x, y, l > 0.5 ? HN[2] : HN[5]);
      else if (h.dy > 2) px(x, y, l > 0.5 ? HN[1] : HN[2]);
    }
  }
  oval(36, cy + 2, 14, 8, ball(33, cy - 1, 19, 13, [HN[3], HN[4], HN[5]], 0.4));
  const blink = t >= 22 && t <= 26;
  for (const d of [-1, 1]) {
    const x = 36 + d * 8, y = cy;
    if (blink) { path([[x - 3, y + 1], [x, y - 1], [x + 3, y + 1]], "#3a1a14", 2); }
    else { oval(x, y, 2.6, 3.4, "#3a1a14"); rect(x - 1, y - 2, 2, 2, "#ffffff"); px(x + 1, y + 2, "#c47820"); }
    oval(36 + d * 13, cy + 5, 2.4, 1.3, "#ff7a5a");
  }
  path([[31, cy + 6], [33, cy + 8], [36, cy + 9], [39, cy + 8], [41, cy + 6]], "#3a1a14");
  rect(34, cy + 7, 5, 1, "#e8485a");
  const top = cy - ry;
  const drip = Math.round(2 + 2 * wave(t, 48));
  part(() => {
    poly([[21, top + 4], [26, top - 1], [36, top - 3], [46, top - 1], [51, top + 4], [47, top + 6], [45, top + 5], [44, top + 10 + drip], [41, top + 10 + drip], [40, top + 5], [33, top + 5], [31, top + 8], [28, top + 13 - drip], [25, top + 13 - drip], [25, top + 6]], vgrad(top - 3, top + 14, ["#ffe25a", "#ffc21c", "#f09a08", "#c87404"]));
    oval(26.5, top + 13 - drip, 2, 2, "#f09a08");
    oval(42.5, top + 10 + drip, 2, 2, "#f09a08");
  }, "#6a2c06");
  line(27, top + 1, 36, top - 1, "#fff9c8"); px(25, top + 3, "#ffffff"); px(42, top + 9 + drip, "#fff29a");
  part(() => { path([[36, top - 3], [35, top - 7], [38, top - 8]], "#ffc21c", 2); }, "#6a2c06");
  const k = mod(t, 48) / 48;
  if (k > 0.5) {
    const y = top + 14 + (k - 0.5) * 30;
    part(() => { oval(60, y, 1.6, 2, "#ffc21c"); px(60, y - 3, "#ffc21c"); px(59, y - 1, "#fff29a"); }, "#6a2c06");
  }
  twinkle(t, 3, 17, 18, "#ffffff", "#e0920c");
  twinkle(t, 27, 55, 16, "#fff29a", "#b46408");
};

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mon_honeycomb_golem_16bit;
},
function(){
const char_umbrella_craftsman_16bit = (() => {
  const N = 72, K = "#251728";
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
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = rgb(v);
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? rgb(edge) : 0, e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function mod(a, m) { return ((a % m) + m) % m; }
  function star(x, y, r, c = "#fffef2", edge = null) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  // 周期内の指定コマで一度だけ光る十字
  function twinkle(t, at, x, y, c, edge) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, seed) {
    for (let j = 0; j < 3; j++) {
      const k = mod(t / 48 * 2 + j / 3 + seed, 1);
      const len = 3 + Math.round(3 * Math.sin(k * Math.PI));
      if (k > 0.92) continue;
      const by = y - k * h;
      part(() => {
        for (let i = 0; i < len; i++) {
          const sx = x + Math.sin(i * 0.8 + k * 9 + seed * 6) * 1.6;
          rect(sx, by - i, k < 0.6 ? 2 : 1, 1, i > len - 3 ? "#ffffff" : "#e8edf8");
        }
      }, "#9d93b4");
    }
  }

  const art = function (t) {
  const rot = wave(t, 48) * 0.2;
  const ux = 43, uy = 29, R = 23;
  const RD = ["#6e0e22", "#a8182a", "#d82c30", "#f4503c", "#ff8660"];
  part(() => line(ux - 2, uy + 2, 57, 62, "#c89050", 2), "#4a2418");
  const pts = [];
  for (let i = 0; i < 16; i++) { const a = rot + i * Math.PI / 8; pts.push([ux + Math.cos(a) * R, uy + Math.sin(a) * R]); }
  part(() => poly(pts, (x, y) => {
    const a = mod(Math.atan2(y - uy, x - ux) - rot, Math.PI / 4) / (Math.PI / 4);
    const l = 0.62 - ((x - ux) + (y - uy)) / 80 + (a < 0.5 ? 0.12 : -0.1);
    return pick(RD, l, x, y, 0.4);
  }));
  for (let i = 0; i < 16; i++) line(ux, uy, pts[i][0], pts[i][1], i % 2 ? "#8a1224" : "#ffb088");
  for (let i = 0; i < 64; i++) {
    const a = rot + i * Math.PI / 32;
    px(ux + Math.cos(a) * 15, uy + Math.sin(a) * 15, "#fff0d8"); px(ux + Math.cos(a) * 16, uy + Math.sin(a) * 16, "#fff0d8");
  }
  for (let i = 0; i < 16; i++) oval(pts[i][0], pts[i][1], 0.6, 0.6, "#3a1a20");
  part(() => oval(ux, uy, 4, 4, ball(ux, uy, 5, 5, ["#2a1420", "#4a2a34", "#7a5058"])));
  px(ux - 1, uy - 1, "#ffd23c"); px(ux, uy - 1, "#ffd23c");
  const NV = ["#141a40", "#222e62", "#33448a", "#4c62ac", "#7088cc"];
  part(() => poly([[7, 66], [9, 57], [16, 53], [34, 54], [42, 60], [43, 66]], vgrad(53, 66, [NV[3], NV[2], NV[1], NV[0]])));
  line(10, 60, 24, 63, NV[0]); line(24, 63, 40, 60, NV[0]);
  part(() => poly([[13, 39], [20, 36], [28, 37], [33, 44], [34, 57], [12, 58], [10, 47]], (x, y) => pick(NV, 0.75 - (x - 10) / 45 - (y - 36) / 70, x, y, 0.3)));
  path([[18, 38], [24, 45], [30, 38]], "#e8ecf8", 2);
  path([[24, 46], [23, 52]], NV[0]);
  part(() => rect(12, 51, 22, 4, "#8a7a5a"), "#2c2420");
  line(13, 52, 33, 52, "#c8b888");
  for (const [x, y] of [[15, 43], [30, 48], [17, 59], [33, 62]]) { px(x, y, NV[4]); px(x + 1, y + 1, NV[4]); px(x - 1, y + 1, NV[4]); }
  part(() => oval(22, 27, 10, 10, ball(20, 25, 15, 14, ["#d88a6a", "#f4b090", "#ffd0b0", "#ffe4cc"], 0.3)));
  part(() => {
    poly([[11, 26], [12, 19], [17, 15], [26, 15], [32, 19], [33, 27], [30, 24], [27, 21], [20, 22], [15, 24], [13, 31]], ball(19, 17, 14, 12, ["#241820", "#40303a", "#5e4850", "#887078"], 0.4));
    oval(20, 13, 4, 3, "#40303a");
  });
  line(18, 17, 24, 16, "#a89098");
  for (const x of [19, 28]) {
    part(() => oval(x, 28, 3, 3, "#d8f0ff"), "#3a2c38");
    rect(x, 27, 2, 3, K); px(x - 1, 26, "#ffffff");
  }
  line(23, 27, 24, 27, "#3a2c38");
  line(17, 23, 20, 23, "#5a3a34"); line(27, 23, 30, 23, "#5a3a34");
  oval(16, 32, 1.6, 1, "#ff8a80"); oval(30, 33, 1.4, 1, "#ff8a80");
  path([[22, 33], [24, 34], [26, 33]], "#8a3a34");
  part(() => oval(12, 29, 1.6, 2.4, "#ffd0b0"), "#7a4a44");
  const dx = Math.round(wave(t, 16) * 2), dy = Math.round(wave(t, 16, 1.6) * 1.4);
  const hx = 37 + dx, hy = 45 + dy;
  part(() => poly([[28, 39], [34, 42], [hx - 1, hy - 2], [hx - 3, hy + 5], [30, 50], [26, 45]], (x, y) => y < 45 ? NV[3] : NV[2]));
  part(() => line(hx - 2, hy + 3, hx + 8, hy - 8, "#d8a860", 2), "#3a2014");
  part(() => poly([[hx + 7, hy - 8], [hx + 12, hy - 13], [hx + 11, hy - 8], [hx + 9, hy - 6]], "#f8f0e0"), "#3a2014");
  px(hx + 11, hy - 12, "#c8d8f0");
  part(() => oval(hx, hy, 3, 3, ball(hx - 1, hy - 1, 4, 4, ["#d88a6a", "#ffc4a0", "#ffe0c8"])), "#5a2c28");
  part(() => oval(16, 55, 3, 2.6, "#ffc4a0"), "#5a2c28");
  part(() => { poly([[46, 56], [58, 56], [56, 64], [48, 64]], tube(46, 58, ["#4a4a6c", "#7c82a0", "#b4bcd4", "#e8eefc"])); });
  oval(52, 56, 6, 2, "#4a4a6c"); oval(52, 56, 4, 1, "#fdf6e0");
  twinkle(t, 12, 31, 14, "#ffffff", "#d82c30");
  twinkle(t, 34, 55, 18, "#ffffff", "#a8182a");
};

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return char_umbrella_craftsman_16bit;
},
function(){
const daily_glass_cruet_vinegar_spray_16bit = (() => {
  const N = 72, K = "#251728";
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
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = rgb(v);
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? rgb(edge) : 0, e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function mod(a, m) { return ((a % m) + m) % m; }
  function star(x, y, r, c = "#fffef2", edge = null) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  // 周期内の指定コマで一度だけ光る十字
  function twinkle(t, at, x, y, c, edge) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, seed) {
    for (let j = 0; j < 3; j++) {
      const k = mod(t / 48 * 2 + j / 3 + seed, 1);
      const len = 3 + Math.round(3 * Math.sin(k * Math.PI));
      if (k > 0.92) continue;
      const by = y - k * h;
      part(() => {
        for (let i = 0; i < len; i++) {
          const sx = x + Math.sin(i * 0.8 + k * 9 + seed * 6) * 1.6;
          rect(sx, by - i, k < 0.6 ? 2 : 1, 1, i > len - 3 ? "#ffffff" : "#e8edf8");
        }
      }, "#9d93b4");
    }
  }

  const art = function (t) {
  const k = mod(t, 24);
  const press = k < 3 ? k : k < 9 ? 3 : k < 12 ? 11 - k : 0;
  const P = Math.max(0, press);
  const SV = ["#46486a", "#70769a", "#a4abc6", "#d8e0f0", "#ffffff"];
  const GL = ["#6a9ab0", "#9cc8d8", "#ccecf2", "#f4ffff"];
  const OL = ["#8a6408", "#bc900a", "#e4bc14", "#f8da34", "#ffee84"];
  part(() => {
    rect(14, 30, 24, 33, tube(14, 38, GL));
    oval(26, 63, 12, 2.6, tube(14, 38, GL));
    poly([[14, 30], [21, 23], [31, 23], [38, 30]], tube(14, 38, GL));
  }, "#2c4a68");
  const surf = (x) => 34 + Math.round(wave(t, 24, x * 0.35) * (k < 14 ? 1.2 : 0.5));
  for (let x = 16; x <= 35; x++) {
    for (let y = surf(x); y <= 61; y++) px(x, y, tube(14, 38, OL));
    px(x, surf(x), "#fff6b0");
  }
  rect(16, 62, 20, 2, OL[1]);
  line(26, 24, 26, 57, "#c8d8c8"); line(27, 24, 27, 57, "#8a8a50");
  for (let i = 0; i < 4; i++) {
    const u = mod(t + i * 12, 48) / 48;
    px(20 + i * 4 + Math.round(Math.sin(u * 12)), 59 - u * 22, "#fff6b0");
  }
  line(17, 32, 17, 58, "#ffffff"); line(18, 32, 18, 50, "#f4ffff"); line(34, 36, 34, 58, "#ffee84");
  part(() => { rect(19, 46, 15, 11, "#fbf4e0"); rect(19, 46, 15, 2, "#6a9a3c"); rect(19, 55, 15, 2, "#6a9a3c"); }, "#7a6030");
  path([[22, 53], [30, 50]], "#4a7a2c");
  for (const [x, y] of [[24, 50], [27, 53], [28, 49]]) { oval(x, y, 1.6, 1, "#6a9a3c"); px(x, y, "#a8cc5c"); }
  part(() => rect(19, 18, 15, 6, tube(19, 34, SV)));
  for (let x = 21; x < 33; x += 2) line(x, 20, x, 23, SV[1]);
  part(() => rect(24, 12 + P, 5, 7, tube(24, 29, SV)));
  part(() => {
    poly([[18, 6 + P], [24, 4 + P], [33, 5 + P], [39, 7 + P], [39, 11 + P], [32, 13 + P], [21, 13 + P], [18, 11 + P]], tube(18, 40, SV));
  });
  line(20, 7 + P, 30, 5 + P, "#ffffff");
  rect(39, 8 + P, 2, 3, "#2a2a40");
  const m = k - 2;
  if (m >= 0 && m < 18) {
    const reach = Math.min(1, m / 7);
    const fade = m > 9 ? (m - 9) / 9 : 0;
    for (let i = 0; i < 46; i++) {
      const u = mod(i * 0.618, 1), v = mod(i * 0.377, 1) - 0.5;
      if (mod(i * 0.291, 1) < fade) continue;
      const d = (3 + u * 24) * reach;
      const x = 43 + d + fade * 2, y = 11 + P + v * d * 0.62 + u * u * 4 + fade * 5;
      const big = i % 4 === 0 && m < 13;
      part(() => rect(x, y, big ? 2 : 1, big ? 2 : 1, i % 5 === 0 ? "#fff9c8" : "#ffd21c"), "#a87408");
    }
  }
  part(() => path([[42, 64], [50, 55], [58, 45]], "#6a5a28", 2));
  const leaf = (x, y, dx, dy) => {
    part(() => poly([[x, y], [x + dx * 0.5 - dy * 0.28, y + dy * 0.5 + dx * 0.28], [x + dx, y + dy], [x + dx * 0.5 + dy * 0.28, y + dy * 0.5 - dx * 0.28]], "#6a9a3c"), "#1e3c20");
    line(x, y, x + dx * 0.8, y + dy * 0.8, "#b4d46c");
  };
  leaf(46, 59, 14, 2); leaf(50, 55, -7, -10); leaf(54, 50, 12, -4); leaf(57, 46, -2, -11);
  for (const [x, y] of [[47, 61], [56, 57]]) {
    part(() => oval(x, y, 3.4, 4, ball(x, y, 4, 4.6, ["#1c2a14", "#34481c", "#5a7028", "#8ca040"])), "#140f20");
    px(x - 1, y - 2, "#e0ecb0");
  }
  twinkle(t, 18, 34, 27, "#ffffff", "#6a9ab0");
};

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return daily_glass_cruet_vinegar_spray_16bit;
},
function(){
const fx_firefly_lantern_spiral_16bit = (() => {
  const N = 72, K = "#251728";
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
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = rgb(v);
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? rgb(edge) : 0, e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function mod(a, m) { return ((a % m) + m) % m; }
  function star(x, y, r, c = "#fffef2", edge = null) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  // 周期内の指定コマで一度だけ光る十字
  function twinkle(t, at, x, y, c, edge) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, seed) {
    for (let j = 0; j < 3; j++) {
      const k = mod(t / 48 * 2 + j / 3 + seed, 1);
      const len = 3 + Math.round(3 * Math.sin(k * Math.PI));
      if (k > 0.92) continue;
      const by = y - k * h;
      part(() => {
        for (let i = 0; i < len; i++) {
          const sx = x + Math.sin(i * 0.8 + k * 9 + seed * 6) * 1.6;
          rect(sx, by - i, k < 0.6 ? 2 : 1, 1, i > len - 3 ? "#ffffff" : "#e8edf8");
        }
      }, "#9d93b4");
    }
  }

  const art = function (t) {
  const cx = 36, cy = 36;
  const beat = wave(t, 24);
  for (let i = 0; i < 60; i++) {
    const a = i * Math.PI / 30 + t / 48 * Math.PI / 5;
    const r = 15 + beat * 1.5;
    if (i % 6 < 3) px(cx + Math.cos(a) * r, cy + Math.sin(a) * r, "#8cc840");
  }
  const R = 10 + beat;
  part(() => oval(cx, cy, R, R, (x, y) => {
    const d = Math.hypot(x - cx + 1, y - cy + 1) / R;
    return pick(["#fffef0", "#fbffc0", "#e8ff70", "#c0ec38", "#88c428", "#5c9c28"], d * 0.95, x, y, 0.7);
  }), "#2c5c2c");
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4 + 0.39;
    const l = 3 + ((i % 2) ? beat : -beat) * 1.6;
    line(cx + Math.cos(a) * (R + 3), cy + Math.sin(a) * (R + 3), cx + Math.cos(a) * (R + 3 + l), cy + Math.sin(a) * (R + 3 + l), "#a8dc3c");
  }
  star(cx, cy, 4 + Math.round(beat * 1.5), "#ffffff");
  const flies = [];
  for (let i = 0; i < 13; i++) flies.push({ i, u: mod(i * 0.381966 + t / 48, 1) });
  flies.sort((a, b) => b.u - a.u);
  for (const { i, u } of flies) {
    const at = (v) => {
      const a = i * 2.39996 + v * 2.8;
      const r = 29 - v * 19;
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
    };
    for (let j = 7; j >= 1; j--) {
      const v = u - j * 0.02;
      if (v < 0) continue;
      const [x, y] = at(v);
      if (j < 4) rect(x, y, 2, 2, "#98d030"); else px(x, y, "#5c9c30");
    }
    const [x, y] = at(u);
    const r = u < 0.08 ? 1 : u > 0.88 ? 1.2 : 2.2;
    part(() => oval(x, y, r, r, ball(x, y, r + 1, r + 1, ["#a8dc28", "#dcff48", "#faffb0", "#ffffff"], 0.3)), "#2c5428");
    if (r > 2) {
      const flap = mod(t + i, 4) < 2 ? 0 : 1;
      part(() => { px(x - 3, y - 2 - flap, "#e8f8ff"); px(x + 3, y - 2 - flap, "#e8f8ff"); }, "#4a7898");
    }
  }
  twinkle(t, 6, 13, 14, "#fbffc0", "#5c9c28");
  twinkle(t, 30, 60, 58, "#fbffc0", "#5c9c28");
};

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_firefly_lantern_spiral_16bit;
},
function(){
const gui_crop_growth_stage_16bit = (() => {
  const N = 72, K = "#251728";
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
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = rgb(v);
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? rgb(edge) : 0, e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function mod(a, m) { return ((a % m) + m) % m; }
  function star(x, y, r, c = "#fffef2", edge = null) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  // 周期内の指定コマで一度だけ光る十字
  function twinkle(t, at, x, y, c, edge) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, seed) {
    for (let j = 0; j < 3; j++) {
      const k = mod(t / 48 * 2 + j / 3 + seed, 1);
      const len = 3 + Math.round(3 * Math.sin(k * Math.PI));
      if (k > 0.92) continue;
      const by = y - k * h;
      part(() => {
        for (let i = 0; i < len; i++) {
          const sx = x + Math.sin(i * 0.8 + k * 9 + seed * 6) * 1.6;
          rect(sx, by - i, k < 0.6 ? 2 : 1, 1, i > len - 3 ? "#ffffff" : "#e8edf8");
        }
      }, "#9d93b4");
    }
  }

  const art = function (t) {
  const WD = ["#4e2810", "#7a4218", "#a86224", "#d08a38", "#f0b860"];
  part(() => { rect(7, 17, 58, 40, WD[2]); rect(5, 19, 62, 36, WD[2]); });
  rect(7, 18, 58, 2, WD[4]); rect(6, 20, 2, 33, WD[3]); rect(7, 53, 58, 3, WD[1]); rect(64, 21, 2, 32, WD[1]);
  part(() => rect(9, 22, 54, 29, "#f4dca4"), WD[0]);
  rect(9, 22, 54, 2, "#d8b474"); rect(9, 22, 2, 29, "#d8b474"); rect(10, 49, 53, 2, "#fff2c8");
  for (let x = 12; x < 62; x += 7) { px(x, 19, WD[1]); line(x, 54, x + 3, 54, WD[0]); }
  for (const [x, y] of [[8, 20], [63, 20], [8, 52], [63, 52]]) { oval(x, y, 1.4, 1.4, "#ffd23c"); px(x - 1, y - 1, "#ffffff"); }
  const tt = mod(t + 36, 48);
  const step = Math.floor(tt / 12);
  const xs = [18, 36, 54], cy = 34;
  const lit = (i) => step === 3 || i <= step;
  for (let i = 0; i < 3; i++) {
    const on = lit(i), x = xs[i];
    const fresh = (step === i && tt % 12 < 4);
    part(() => oval(x, cy, 8, 8, on ? (fresh ? "#c8ff6a" : "#62c838") : "#a87a44"), WD[0]);
    part(() => oval(x, cy, 6, 6, vgrad(cy - 6, cy + 6, on ? ["#ffffff", "#e8f8ff", "#c8ecfa"] : ["#e4dccc", "#d4c8b4", "#c4b49c"])), on ? "#2c7a2c" : "#6a4a28");
    part(() => oval(x, 46, 2.4, 2.4, on ? "#7ce038" : "#8a7460"), "#3a2a18");
    px(x - 1, 45, on ? "#f0ffc0" : "#c8b498");
  }
  const sway = Math.round(wave(t, 24));
  oval(18, 39, 4, 1, "#8a5226");
  path([[18, 38], [18, 34]], "#3c8c2c", 2);
  part(() => { oval(15 + sway * 0.5, 32, 3, 2, "#7cd040"); oval(22 + sway * 0.5, 31, 3, 2, "#58b030"); }, "#1e4c20");
  px(14, 31, "#d8ff90"); px(21, 30, "#c0f070");
  oval(36, 39, 4, 1, "#8a5226");
  path([[36, 38], [36 + sway, 30]], "#3c8c2c", 2);
  part(() => { oval(33, 36, 2.4, 1.4, "#58b030"); oval(40, 35, 2.4, 1.4, "#7cd040"); }, "#1e4c20");
  part(() => { oval(36 + sway, 30, 2.4, 3, "#ffa8c0"); px(36 + sway, 26, "#ffa8c0"); }, "#7a2448");
  px(35 + sway, 29, "#ffffff"); line(35 + sway, 32, 38 + sway, 32, "#3c8c2c");
  oval(54, 39, 4, 1, "#8a5226");
  part(() => oval(54, 35, 4.4, 4, ball(52, 33, 7, 6, ["#8a0c20", "#c81c28", "#f0382c", "#ff7a50"], 0.3)), "#48101c");
  rect(52, 33, 2, 1, "#ffffff");
  part(() => { line(51, 30, 57, 30, "#4ca030"); line(54, 28, 54, 31, "#4ca030"); px(52, 31, "#4ca030"); px(56, 31, "#4ca030"); }, "#1e4c20");
  for (let i = 0; i < 2; i++) {
    const x = i ? 45 : 27;
    const on = step === 3 || step > i;
    const c = on ? "#3cac24" : "#a89070";
    part(() => { rect(x - 1, cy - 1, 2, 3, c); poly([[x, cy - 3], [x + 3, cy], [x, cy + 3]], c); }, on ? "#14501c" : "#6a5030");
  }
  const leaf = (x, y, d) => {
    part(() => poly([[x, y], [x + d * 5, y - 5 + sway], [x + d * 11, y - 3 + sway], [x + d * 6, y + 1]], "#62bc34"), "#1e4c20");
    line(x + d * 2, y - 1, x + d * 8, y - 3 + sway, "#b8ec6c");
  };
  leaf(10, 17, 1); leaf(62, 17, -1);
  if (step < 3) twinkle(tt, step * 12 + 1, xs[step] + 6, cy - 7, "#ffffff", "#2c7a2c");
  else { twinkle(tt, 36, 61, 27, "#ffffff", "#2c7a2c"); twinkle(tt, 39, 24, 27, "#ffffff", "#2c7a2c"); twinkle(tt, 37, 43, 41, "#ffffff", "#2c7a2c"); }
};

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_crop_growth_stage_16bit;
},
function(){
const veh_london_black_cab_16bit = (() => {
  const N = 72, K = "#251728";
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
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = rgb(v);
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? rgb(edge) : 0, e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function mod(a, m) { return ((a % m) + m) % m; }
  function star(x, y, r, c = "#fffef2", edge = null) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  // 周期内の指定コマで一度だけ光る十字
  function twinkle(t, at, x, y, c, edge) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, seed) {
    for (let j = 0; j < 3; j++) {
      const k = mod(t / 48 * 2 + j / 3 + seed, 1);
      const len = 3 + Math.round(3 * Math.sin(k * Math.PI));
      if (k > 0.92) continue;
      const by = y - k * h;
      part(() => {
        for (let i = 0; i < len; i++) {
          const sx = x + Math.sin(i * 0.8 + k * 9 + seed * 6) * 1.6;
          rect(sx, by - i, k < 0.6 ? 2 : 1, 1, i > len - 3 ? "#ffffff" : "#e8edf8");
        }
      }, "#9d93b4");
    }
  }

  const art = function (t) {
  const b = Math.round(Math.abs(wave(t, 24)) * 1.6);
  const BK = ["#0e0c18", "#1c1a2c", "#2e2c44", "#4a4868", "#787aa0", "#c0c6e4"];
  const y0 = -b;
  oval(36, 58, 29, 3, "#9aa0b8");
  part(() => {
    poly([[6, 40], [10, 36], [14, 22], [20, 17], [40, 17], [47, 22], [53, 34], [62, 37], [66, 41], [66, 50], [62, 52], [8, 52], [6, 49]].map(p => [p[0], p[1] + y0]), vgrad(17 + y0, 52 + y0, [BK[3], BK[2], BK[2], BK[1], BK[1], BK[0]]));
  });
  path([[15, 22 + y0], [20, 18 + y0], [39, 18 + y0], [46, 22 + y0]], BK[4]);
  line(21, 19 + y0, 34, 19 + y0, BK[5]);
  path([[8, 39 + y0], [14, 37 + y0], [52, 36 + y0], [62, 39 + y0]], BK[4]);
  line(54, 36 + y0, 60, 38 + y0, BK[5]);
  const glass = (pts) => part(() => poly(pts.map(p => [p[0], p[1] + y0]), (x, y) => {
    const d = mod(x + (y - y0), 26);
    return d < 4 ? "#e0f8ff" : y - y0 < 27 ? "#8cc8f0" : "#5894d0";
  }), "#c0c6e4");
  glass([[18, 23], [21, 21], [27, 21], [27, 33], [14, 33]]);
  glass([[30, 21], [39, 21], [39, 33], [30, 33]]);
  glass([[42, 21], [45, 23], [50, 33], [42, 33]]);
  oval(45, 29 + y0, 2, 2, "#ffd0b0"); rect(43, 26 + y0, 5, 2, "#5a3a30"); rect(43, 31 + y0, 6, 2, "#3a4a7a");
  for (const x of [28, 41]) line(x, 22 + y0, x, 49 + y0, BK[0]);
  line(29, 37 + y0, 29, 48 + y0, BK[3]); line(42, 37 + y0, 42, 46 + y0, BK[3]);
  for (const x of [31, 44]) { rect(x, 39 + y0, 4, 2, "#d8e0f0"); px(x + 3, 40 + y0, "#787aa0"); }
  const on = wave(t, 16) > -0.2;
  part(() => { rect(25, 10 + y0, 13, 6, on ? "#ffa818" : "#c87410"); rect(27, 9 + y0, 9, 1, on ? "#ffa818" : "#c87410"); }, "#3a1c08");
  rect(27, 11 + y0, 9, 2, on ? "#fff6a0" : "#f0a030");
  for (let x = 28; x < 36; x += 2) px(x, 14 + y0, "#7a3c08");
  if (on) {
    for (const [ax, ay, bx, by] of [[22, 11, 18, 10], [22, 15, 19, 16], [41, 11, 45, 10], [41, 15, 44, 16], [31, 6, 31, 4]]) line(ax, ay + y0, bx, by + y0, "#ffb81c");
  }
  part(() => rect(61, 42 + y0, 5, 8, tube(61, 66, ["#70769a", "#a4abc6", "#e8eefc", "#ffffff"])));
  for (let y = 43; y < 50; y += 2) line(61, y + y0, 65, y + y0, "#46486a");
  part(() => oval(56, 42 + y0, 3, 3, ball(55, 41 + y0, 4, 4, ["#8a90b0", "#d0d8ee", "#ffffff"])), "#787aa0");
  px(55, 41 + y0, "#fff6b0");
  rect(7, 41 + y0, 2, 5, "#e8343c"); px(7, 41 + y0, "#ff9a80");
  part(() => { rect(5, 49 + y0, 7, 3, "#c4cce0"); rect(60, 50 + y0, 7, 3, "#c4cce0"); }, "#2a2a44");
  line(24, 50 + y0, 44, 50 + y0, "#a4abc6");
  for (const x of [18, 52]) {
    part(() => arc(x, 52 + y0, 10, 10, Math.PI, Math.PI * 2, BK[3], 3), BK[0]);
    part(() => oval(x, 54, 8, 8, "#1c1a28"), "#06040c");
    arc(x, 54, 6, 6, 3.4, 4.8, "#5a586c");
    oval(x, 54, 4, 4, "#d8e0f0"); oval(x, 54, 2, 2, "#8a90b0");
    for (let i = 0; i < 4; i++) {
      const a = t / 48 * Math.PI * 4 + i * Math.PI / 2;
      px(x + Math.cos(a) * 3, 54 + Math.sin(a) * 3, "#46486a");
    }
    px(x, 54, "#ffffff");
  }
  for (let i = 0; i < 3; i++) {
    const k = mod(t / 16 + i / 3, 1);
    if (k < 0.75) part(() => oval(8 - k * 4, 57 - k * 6, 2.4 - k * 1.6, 2 - k * 1.4, "#e8ecf6"), "#8a90b0");
  }
  twinkle(t, 20, 16, 40 + y0, "#ffffff", "#4a4868");
};

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return veh_london_black_cab_16bit;
}
]);
