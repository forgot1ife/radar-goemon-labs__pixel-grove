window.pixelBatch("8321-16bit",[
function(){
const bg_herb_drying_loft_16bit = (() => {
  // 梁から色とりどりの薬草束が下がる景　12fps・48コマ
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
  const WALL = ["#4a2818", "#643820", "#7e4a2a", "#9a6036", "#bc8048", "#dca866"];
  const light = (x, y) => {
    const d = x + y * 0.72;
    return d > 46 && d < 68 && y > 17 ? (d > 52 && d < 62 ? 2 : 1) : 0;
  };
  part(() => poly([[5, 20], [34, 5], [63, 20], [63, 63], [5, 63]], (x, y) => {
    const seam = x % 8 === 0;
    let i = seam ? 0 : 1 + (hash(Math.floor(x / 8), 3) % 2) + (hash(x, y >> 2) % 13 === 0 ? -1 : 0);
    return WALL[Math.max(0, Math.min(5, i + light(x, y)))];
  }));
  part(() => oval(48, 24, 8, 8, (x, y) => y < 21 ? "#8cc8f4" : y < 26 ? "#bce4fc" : "#fff0c0"), "#2c1408");
  oval(45, 21, 2.5, 1.5, "#ffffff");
  part(() => { arc(48, 24, 8, 8, 0, TAU, "#c48c50", 2); rect(47, 16, 2, 17, "#a87038"); rect(40, 23, 17, 2, "#a87038"); });
  part(() => { line(5, 21, 34, 6, WALL[4], 3); line(34, 6, 63, 21, WALL[3], 3); }, "#2c1408");
  part(() => rect(5, 53, 59, 3, (x, y) => y === 53 ? WALL[5] : WALL[3]), "#2c1408");
  part(() => rect(5, 57, 59, 7, (x, y) => (x + (y > 60 ? 9 : 0)) % 17 === 0 || y === 60 ? WALL[0] : WALL[light(x, y) + 2]), "#2c1408");
  part(() => { rect(9, 45, 10, 9, (x, y) => x < 12 ? "#d8f0e8" : x < 16 ? "#a8d4c8" : "#6ca498"); rect(10, 43, 8, 2, "#c48c50"); }, "#1c3830");
  rect(11, 49, 6, 3, "#f4e8cc"); px(13, 50, "#8a5cc4"); px(14, 50, "#8a5cc4");
  part(() => poly([[44, 47], [61, 47], [58, 55], [47, 55]], (x, y) => (x + y) % 4 < 2 ? "#e0a850" : "#a8702c"), "#3c1c08");
  for (let i = 0; i < 9; i++) {
    part(() => oval(46 + i * 1.7, 45 + (i % 2) * 2, 2, 1.5, ["#8a5cc4", "#ffcc38", "#5c9c4c"][i % 3]), "#2c1408");
  }
  part(() => { oval(28, 50, 5, 4, ball(27, 49, 7, 6, ["#6c2c18", "#a44c28", "#d47440", "#f4a468"])); rect(25, 45, 7, 2, "#d47440"); }, "#2c0c04");
  part(() => rect(5, 17, 59, 6, (x, y) => y === 17 ? "#d09450" : y > 20 ? "#5c3018" : (x * 3 + y * 7) % 23 < 4 ? "#7e4a2a" : "#a46c38"), "#2c1408");
  const bundle = (x, k, len, kind) => {
    const sway = Math.sin(T + k * 1.3) * 2;
    const ex = x + sway, ty = 23 + len;
    line(x, 21, x + sway * 0.4, 27, "#f0dcae");
    const tx = x + sway * 0.4, sx = i => tx + (i - 2) * 2.3 + sway * 0.6;
    part(() => {
      for (let i = 0; i < 5; i++) line(tx, 27, sx(i), ty - (i % 2) * 3, kind === 3 ? "#c49c48" : "#5c7c3c", 1);
      for (let i = 0; i < 5; i++) {
        const bx = sx(i), by = ty - (i % 2) * 3;
        if (kind === 0) { oval(bx, by, 1.2, 3, "#8a5cc4"); px(bx - 1, by - 2, "#c8a0f4"); px(bx, by, "#c8a0f4"); px(bx + 1, by + 2, "#54308c"); }
        else if (kind === 1) { oval(bx, by, 2, 2, "#f4ac18"); px(bx - 1, by - 1, "#fff08c"); px(bx, by - 1, "#ffd838"); px(bx + 1, by + 1, "#b8700c"); }
        else if (kind === 2) { oval(bx, by - 2, 1.8, 2.5, "#5c9c5c"); oval(bx, by + 1, 1.5, 2, "#3c7444"); px(bx - 1, by - 3, "#b4dc9c"); }
        else if (kind === 3) { oval(bx, by, 1, 3, "#e8bc50"); px(bx - 1, by - 1, "#fff0a0"); px(bx + 1, by + 1, "#a87820"); line(bx, by + 3, bx + (i - 2) * 0.5, by + 5, "#fff0a0"); }
        else { oval(bx, by, 2, 2, "#c43c54"); px(bx - 1, by - 1, "#ff8c94"); px(bx, by, "#7c1c38"); px(bx + 1, by - 2, "#5c9c5c"); }
      }
    }, "#2c1408");
    part(() => rect(tx - 1.5, 26, 4, 3, "#e8d09c"), "#5c3c14");
  };
  bundle(13, 0, 17, 0);
  bundle(23, 1, 12, 1);
  bundle(33, 2, 18, 2);
  bundle(43, 3, 11, 4);
  bundle(55, 4, 16, 3);
  for (let i = 0; i < 9; i++) {
    const p = ((f + i * 16) % 48) / 48;
    const x = 52 - p * 26 + (i % 3) * 4, y = 28 + p * 24 + (i % 4) * 2 - 4;
    if (p > 0.05 && p < 0.95) px(x, y, i % 2 ? "#fff8d0" : "#ffe08c");
  }
  twinkle(f, 12, 45, 20, "#bce4fc");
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
return bg_herb_drying_loft_16bit;
},
function(){
const carnival_ring_bottle_pole_16bit = (() => {
  // 傾く瓶に輪を掛ける瓶釣り棒遊び　12fps・48コマ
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
  const GR = ["#0c3c24", "#146034", "#209048", "#48bc64", "#a4ecac"];
  const WOOD = ["#5c3410", "#8c5820", "#bc8434", "#e8b860"];
  const lift = ease((f - 24) / 8) * (1 - ease((f - 38) / 6));
  const ang = 0.24 + lift * 0.34;
  const ux = -Math.cos(ang), uy = -Math.sin(ang);
  const at = (s, w) => [57 + ux * s + uy * w, 49 + uy * s - ux * w];
  part(() => poly([[7, 53], [61, 53], [63, 56], [5, 56]], (x, y) => y < 55 ? "#fff4dc" : "#d8c49c"));
  part(() => rect(5, 56, 59, 7, (x, y) => Math.floor((x - 5) / 6) % 2 ? (y < 58 ? "#fffaf0" : "#e0d4bc") : (y < 58 ? "#ef4438" : "#b81c28")));
  part(() => rect(50, 51, 9, 4, (x, y) => y < 53 ? WOOD[3] : WOOD[1]));
  const body = [at(0, -6), at(1, -8), at(21, -8), at(27, -3.5), at(37, -3), at(37, 3), at(27, 3.5), at(21, 8), at(1, 8), at(0, 6)];
  part(() => poly(body, (x, y) => {
    const s = (x - 57) * ux + (y - 49) * uy;
    const w = (x - 57) * uy - (y - 49) * ux;
    const half = s < 21 ? 8 : s < 27 ? 8 - (s - 21) * 0.75 : 3.2;
    const v = w / half;
    return GR[v > 0.65 ? 1 : v > 0.3 ? 2 : v > -0.35 ? 2 : v > -0.7 ? 3 : 1];
  }), "#04180c");
  const g0 = at(3, -5), g1 = at(19, -5), g2 = at(29, -1.5), g3 = at(35, -1.5);
  line(g0[0], g0[1], g1[0], g1[1], GR[4], 2);
  line(g2[0], g2[1], g3[0], g3[1], GR[4]);
  part(() => poly([at(6, -8), at(17, -8), at(17, 8), at(6, 8)], (x, y) => {
    const w = (x - 57) * uy - (y - 49) * ux;
    return w > 4 ? "#c8b488" : "#f8ecc8";
  }), "#6c5430");
  const c = at(11.5, 0);
  oval(c[0], c[1], 4, 4, "#e03838");
  part(() => {
    poly([[c[0], c[1] - 3], [c[0] + 1, c[1] - 1], [c[0] + 3, c[1] - 1], [c[0] + 1, c[1] + 1], [c[0] + 2, c[1] + 3], [c[0], c[1] + 2], [c[0] - 2, c[1] + 3], [c[0] - 1, c[1] + 1], [c[0] - 3, c[1] - 1], [c[0] - 1, c[1] - 1]], "#ffe66d");
  }, null);
  part(() => poly([at(36, -4.5), at(40, -4.5), at(40, 4.5), at(36, 4.5)], (x, y) => y < at(38, 0)[1] ? "#ffe680" : "#c4901c"), "#4c2c04");
  const neck = at(31, 0);
  const swing = Math.sin(f / 16 * Math.PI * 2) * 7 * (1 - ease((f - 8) / 12));
  const home = [21 + swing, 24 + Math.abs(swing) * -0.25];
  const k = ease((f - 8) / 14) * (1 - ease((f - 40) / 8));
  const rx = home[0] + (neck[0] - home[0]) * k, ry = home[1] + (neck[1] - home[1]) * k;
  const tip = [33, 8 - lift * 2];
  part(() => line(62, 17, tip[0], tip[1], WOOD[2], 2), "#2c1404");
  line(60, 16, tip[0] + 1, tip[1], WOOD[3]);
  part(() => line(62, 17, 53, 14, "#ef4438", 4), "#4c0810");
  line(61, 15, 55, 13, "#ff9c84");
  path([[tip[0], tip[1]], [(tip[0] + rx) / 2 + (k > 0.9 ? 0 : 1), (tip[1] + ry) / 2], [rx, ry - 5]], "#5c4c74");
  part(() => oval(rx, ry - 6, 1.5, 1.5, "#ffe66d"));
  part(() => {
    arc(rx, ry, 7 - k * 2, 3 + k * 4, 0, TAU, "#ef4438", 2);
  }, "#4c0810");
  arc(rx, ry, 7 - k * 2, 3 + k * 4, 3.4, 4.6, "#ffac94");
  if (f >= 24 && f < 36) { star(15, 29, [1, 2, 3, 3, 2, 2, 3, 3, 2, 2, 1, 1][f - 24]); star(32, 27, [1, 1, 2, 2, 3, 3, 2, 2, 1, 1, 1, 1][f - 24]); }
  twinkle(f, 2, at(16, -5)[0], at(16, -5)[1], "#a4ecac");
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
return carnival_ring_bottle_pole_16bit;
},
function(){
const electric_spice_grinder_cup_16bit = (() => {
  // 透明ドームで香辛料を挽く粉砕機　12fps・48コマ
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
  const ST = ["#3c4460", "#646e8c", "#96a0bc", "#c8d0e4", "#f0f4ff", "#ffffff"];
  const jit = [0, 1, 0, -1][f % 4];
  const dome = (x, y) => {
    const d = (x - 34) / 20;
    return Math.abs(d) > 0.82 ? "#a8cce4" : Math.abs(d) > 0.66 ? "#c8e2f0" : "#e4f2fa";
  };
  part(() => { oval(34 + jit, 23, 20, 18, dome); rect(14 + jit, 23, 41, 16, dome); }, "#2c3c5c");
  part(() => oval(34 + jit, 5, 5, 2.5, (x, y) => x < 34 + jit ? "#c8e2f0" : "#8cb4d4"), "#2c3c5c");
  oval(34 + jit, 37, 18, 3, "#7c88a8");
  const a = f / 48 * TAU * 6;
  arc(34, 34, 16, 4, a, a + 1.8, "#8cc4e8");
  arc(34, 34, 16, 4, a + Math.PI, a + Math.PI + 1.8, "#8cc4e8");
  for (const s of [0, Math.PI]) {
    const bx = Math.cos(a + s) * 15, by = Math.sin(a + s) * 3;
    part(() => poly([[34, 32], [34 + bx, 33 + by], [34 + bx * 0.85, 36 + by], [34, 36]], (x, y) => y < 34 + by * 0.5 ? ST[4] : ST[2]), "#2c3450");
  }
  part(() => rect(31, 30, 7, 7, tube(31, 37, ST)));
  const anise = (cx, cy, rot) => {
    part(() => {
      for (let i = 0; i < 8; i++) {
        const q = rot + i / 8 * TAU;
        line(cx, cy, cx + Math.cos(q) * 5, cy + Math.sin(q) * 5, i % 2 ? "#8a4418" : "#b06428", 2);
      }
      oval(cx, cy, 1.5, 1.5, "#d89448");
    }, "#3a1404");
    px(cx, cy - 1, "#ffd48c");
  };
  anise(34 + Math.cos(T * 2) * 9, 19 + Math.sin(T * 2) * 6, T * 2);
  anise(34 - Math.cos(T * 2) * 8, 22 - Math.sin(T * 2) * 7, -T);
  for (let i = 0; i < 7; i++) {
    const q = T * 3 + i * TAU / 7, r = 10 + (i % 3) * 3;
    const x = 34 + Math.cos(q) * r, y = 21 + Math.sin(q) * (r * 0.75);
    part(() => oval(x, y, 2, 2, (u, v) => u + v < x + y - 1 ? "#f46c5c" : u + v > x + y + 1 ? "#8a1420" : "#d02c34"), "#4c0810");
    px(x - 1, y - 1, "#ffc4b4");
  }
  for (let i = 0; i < 30; i++) {
    const q = T * 4 + i * 2.4, r = 3 + (hash(i, 1) % 15);
    px(34 + Math.cos(q) * r, 25 + Math.sin(q) * r * 0.55 + (hash(i, 2) % 7) - 3, ["#c43c2c", "#8a4418", "#e8943c", "#5c2c14"][i % 4]);
  }
  arc(34 + jit, 23, 17, 15, 3.35, 4.4, "#ffffff", 2);
  line(17 + jit, 27, 17 + jit, 35, "#ffffff");
  arc(34 + jit, 23, 17, 15, 5.6, 6.1, "#ffffff");
  const metal = tube(12, 56, ST);
  part(() => { rect(13 + jit, 41, 43, 18, metal); oval(34 + jit, 58, 21, 4, metal); }, "#1c2038");
  part(() => { rect(12 + jit, 38, 45, 4, (x, y) => y < 40 ? metal(x, y) : ST[1]); }, "#1c2038");
  part(() => { rect(13 + jit, 58, 43, 2, ST[0]); oval(34 + jit, 60, 19, 2.5, "#2c3048"); }, "#1c2038");
  for (let x = 20; x <= 48; x += 4) px(x + jit, 45, ST[1]);
  part(() => oval(34 + jit, 51, 6, 5.5, ball(32 + jit, 49, 9, 8, ["#6c0c18", "#b41c28", "#ec4038", "#ff9484"])), "#2c3048");
  arc(34 + jit, 51, 3, 3, -0.9, 4.0, "#ffffff");
  line(34 + jit, 47, 34 + jit, 50, "#ffffff");
  oval(47 + jit, 51, 1.5, 1.5, f % 8 < 4 ? "#8cff6c" : "#34a048");
  for (const s of [-1, 1]) {
    if (f % 8 < 5) {
      arc(34, 50, 26 + (f % 4 > 1 ? 2 : 0), 14, s > 0 ? -0.35 : Math.PI - 0.35, s > 0 ? 0.35 : Math.PI + 0.35, "#ffd85c");
    }
  }
  twinkle(f, 10, 20, 12, "#8cd4fc");
  twinkle(f, 34, 51, 44, "#ffe66d");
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
return electric_spice_grinder_cup_16bit;
},
function(){
const aluminum_safety_cut_ruler_16bit = (() => {
  // 指を守る段差付きの赤いアルミ定規　12fps・48コマ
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
  const RED = ["#5c0818", "#8c1020", "#c01c28", "#e83834", "#ff6c58", "#ffb0a0"];
  const bob = Math.round(Math.sin(T));
  const a = -0.56, ux = Math.cos(a), uy = Math.sin(a);
  const at = (s, w, h = 0) => [34 + ux * s - uy * w, 37 + uy * s + ux * w - h + bob];
  const local = (x, y, h = 0) => {
    const dx = x - 34, dy = y - 37 + h - bob;
    return [dx * ux + dy * uy, -dx * uy + dy * ux];
  };
  const slab = (s0, s1, w0, w1, h) => [at(s0, w0, h), at(s1, w0, h), at(s1, w1, h), at(s0, w1, h)];
  const glint = -44 + f * 2;
  part(() => poly(slab(-30, 30, 10, 11, -3), RED[0]), "#2c0410");
  part(() => poly(slab(-30, 30, -11, 11, 0), (x, y) => {
    const [s, w] = local(x, y);
    if (Math.abs(s - glint + w * 0.5) < 2) return RED[4];
    if (w < -9) return RED[4];
    if (w < -1) return RED[3];
    return w > 4 ? RED[2] : RED[1];
  }), "#2c0410");
  poly(slab(-29, 29, 6, 10.5, 0), (x, y) => {
    const [s] = local(x, y);
    return Math.abs(s - glint) < 3 ? "#ffffff" : "#c8d0e4";
  });
  for (let s = -27; s <= 24; s += 3) {
    const long = (s + 27) % 15 === 0;
    const p = at(s, 10), q = at(s, long ? 6 : 8);
    line(p[0], p[1], q[0], q[1], "#282c48");
  }
  const wave = s => Math.sin(s * 0.33) * 1.6;
  const wall = (h, c) => {
    for (let s = -26; s <= 26; s += 0.5) {
      const p = at(s, -3 + wave(s), h);
      rect(p[0] - 1, p[1] - 1, 3, 3, typeof c === "function" ? c(s) : c);
    }
  };
  part(() => {
    for (let h = 0; h <= 6; h++) wall(h, s => h === 0 ? RED[0] : Math.cos(s * 0.33) > 0.3 ? RED[2] : Math.cos(s * 0.33) > -0.4 ? RED[1] : RED[1]);
  }, "#2c0410");
  part(() => wall(7, s => Math.abs(s - glint) < 5 ? "#ffffff" : Math.abs(s - glint) < 8 ? RED[5] : RED[4]), "#5c0818");
  for (let s = -26; s <= 26; s += 1) {
    const p = at(s, -4 + wave(s), 7);
    px(p[0], p[1], Math.abs(s - glint) < 6 ? "#ffffff" : RED[5]);
  }
  const hole = at(-26, 3);
  part(() => oval(hole[0], hole[1], 2.5, 2.5, "#c8d0e4"), "#2c0410");
  oval(hole[0], hole[1], 1.2, 1.2, "#2c0410");
  part(() => poly(slab(26, 30, -11, 11, 0), (x, y) => local(x, y)[1] < 0 ? "#4c5474" : "#2c3050"), "#14142c");
  part(() => poly(slab(12, 24, 1, 4, 0), "#f4d040"), "#5c3c04");
  for (let s = 14; s <= 22; s += 4) { const p = at(s, 2.5); oval(p[0], p[1], 1, 1, "#8c1020"); }
  const g = at(clamp((glint + 26) / 52) * 52 - 26, -3, 9);
  if (glint > -28 && glint < 28) star(g[0], g[1], 3, "#ffd0c4");
  twinkle(f, 2, 52, 48, "#ffb0a0");
  twinkle(f, 26, 14, 20, "#ffb0a0");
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
return aluminum_safety_cut_ruler_16bit;
},
function(){
const folding_canvas_camp_cot_16bit = (() => {
  // X字木脚に帆布を張った野外寝台　12fps・48コマ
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
  const WOOD = ["#4c2408", "#7c4214", "#ac6824", "#d8943c", "#f8c470"];
  const CAN = ["#8c7450", "#b49c70", "#d8c494", "#eee0b4", "#fff6d8"];
  const sag = 2.5 + Math.sin(T) * 2;
  const leg = (x0, y0, x1, y1, lv) => {
    part(() => line(x0, y0, x1, y1, WOOD[lv], 3), "#2c1004");
    line(x0 - 1, y0, x1 - 1, y1, WOOD[lv + 1]);
  };
  for (const x of [13, 33, 52]) {
    leg(x, 31, x + 11, 50, 1);
    leg(x + 11, 31, x, 50, 1);
  }
  part(() => line(12, 26, 62, 30, WOOD[2], 3), "#2c1004");
  line(12, 25, 62, 29, WOOD[4]);
  for (const x of [7, 27, 46]) {
    leg(x, 40, x + 13, 61, 2);
    leg(x + 13, 40, x, 61, 2);
    part(() => oval(x + 6.5, 50.5, 2, 2, ball(x + 6, 50, 3, 3, ["#6c4804", "#b88814", "#f4cc44", "#fff6b0"])), "#2c1004");
  }
  for (const x of [7, 20, 27, 40, 46, 59]) part(() => rect(x - 1, 60, 4, 3, "#2c2430"), K);
  const top = u => 26 + u * 4 + Math.sin(u * Math.PI) * sag * 0.5;
  const front = u => 37 + u * 3 + Math.sin(u * Math.PI) * sag;
  part(() => {
    for (let x = 6; x <= 62; x++) {
      const uf = clamp((x - 6) / 52), ub = clamp((x - 12) / 50);
      const y0 = x < 12 ? 37 - (x - 6) * 1.8 : top(ub);
      const y1 = x > 58 ? 40 - (x - 58) * 2.4 : front(uf);
      for (let y = Math.round(y0); y <= Math.round(y1); y++) {
        const v = (y - y0) / Math.max(1, y1 - y0);
        const slope = Math.cos(uf * Math.PI) * sag / 4.5;
        let l = 0.66 - slope * 0.35 + (v > 0.82 ? 0.2 : v < 0.2 ? -0.22 : 0);
        px(x, y, pick(CAN, l + ((x + y) % 2 ? 0.03 : -0.03), x, y, 0.7));
      }
    }
  }, "#4c3418");
  let prev = null;
  for (let x = 8; x <= 57; x += 1) {
    const y = front((x - 6) / 52) - 2;
    if (x % 4 < 2) px(x, y, CAN[0]);
  }
  for (let x = 16; x <= 58; x += 1) if (x % 4 < 2) px(x, top((x - 12) / 50) + 2, CAN[1]);
  path([[30, 30 + sag * 0.5], [36, 33 + sag * 0.8], [43, 34 + sag * 0.7]], CAN[1]);
  path([[31, 31 + sag * 0.5], [36, 34 + sag * 0.8]], CAN[4]);
  part(() => {
    poly([[11, 22], [15, 19], [23, 20], [24, 25], [21, 33], [12, 33], [9, 29]], (x, y) => pick(["#2c5c34", "#3c7c44", "#54a054", "#84c468"], 1 - (x - 9) / 22 - (y - 19) / 24, x, y, 0.8));
  }, "#10281c");
  arc(20, 26, 3.5, 6, 0, TAU, "#2c5c34");
  arc(20, 26, 1.5, 3, 0, TAU, "#c4e89c");
  line(14, 20, 12, 32, "#c48c44", 2);
  part(() => line(6, 38, 59, 42, WOOD[3], 3), "#2c1004");
  line(6, 37, 59, 41, WOOD[4]);
  for (let x = 12; x < 56; x += 9) line(x, 39 + (x - 6) * 0.075, x + 3, 39 + (x - 6) * 0.075, WOOD[1]);
  for (const [x, y] of [[7, 39], [32, 41], [58, 43]]) {
    part(() => rect(x - 2, y - 3, 5, 5, (u, v) => u + v < x + y - 2 ? "#fff6b0" : u + v > x + y + 1 ? "#a07808" : "#f4cc44"), "#3c2404");
    px(x, y - 1, "#6c4804");
  }
  twinkle(f, 0, 7, 37, "#ffe66d");
  twinkle(f, 16, 32, 39, "#ffe66d");
  twinkle(f, 32, 58, 41, "#ffe66d");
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
return folding_canvas_camp_cot_16bit;
},
function(){
const portable_spectrum_meter_16bit = (() => {
  // 緑の棒グラフが踊る携帯電波解析機　12fps・48コマ
  const N = 72, O = (N - 68) / 2, K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {}, later = [];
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (v) cur[y * N + x] = col(v);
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
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // 部品ごとに別の層へ描き、暗い輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return (x) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.2)));
  }
  function vtube(y0, y1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 1 + 0.4) * 1.2)));
  }
  function later_(fn) { later.push(fn); }
  function glint(x, y, r, c = "#ffe873") {
    r = Math.round(r);
    if (r < 1) return;
    later.push(() => part(() => {
      for (let i = 1; i <= r; i++) { const q = i === r ? c : W; px(x - i, y, q); px(x + i, y, q); px(x, y - i, q); px(x, y + i, q); }
      px(x, y, W);
    }));
  }
  function twinkle(t, at, x, y, c) {
    const d = (t - at + 48) % 48;
    if (d < 10) glint(x, y, [1, 1, 2, 3, 4, 4, 3, 2, 1, 1][d], c);
  }
  function rim() {
    temp.set(main);
    const e = col(K);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }

  function art(t) {
  const BODY = ["#1a2150", "#27337a", "#3a4ba6", "#5a70cc", "#8ea4ee"];
  // アンテナ
  part(() => { line(20, 20, 17, 8, "#34303f", 3); line(20, 19, 17, 8, "#6d687c"); oval(17, 6, 2, 2, ball(17, 6, 2.5, 2.5, ["#25212d", "#4a4657", "#a9a4b8"])); });
  part(() => rect(17, 17, 8, 4, tube(17, 24, ["#4b4a5a", "#8c8ea6", "#e5e8f4"])));
  part(() => { rect(46, 12, 6, 7, tube(46, 51, ["#35303f", "#57536a", "#a7a2ba"])); rect(46, 14, 6, 1, "#25212d"); });
  // 本体
  part(() => poly([[16, 18], [52, 18], [55, 21], [55, 59], [51, 63], [17, 63], [13, 59], [13, 21]], tube(13, 57, BODY)));
  part(() => { rect(11, 28, 4, 13, "#3b3550"); rect(54, 28, 4, 13, "#2a2540"); for (let y = 30; y < 40; y += 3) { rect(11, y, 3, 1, "#6a6488"); rect(55, y, 3, 1, "#4b4668"); } });
  line(16, 20, 50, 20, "#a9bcf6"); line(15, 23, 15, 57, "#6f86dc"); line(53, 23, 53, 58, "#1c2558");
  // 画面
  part(() => rect(18, 23, 32, 24, "#59628c"));
  rect(20, 25, 28, 20, "#0c1f24");
  for (let y = 29; y < 45; y += 4) for (let x = 20; x < 48; x += 2) px(x, y, "#1d4440");
  for (let i = 0; i < 7; i++) {
    const h = Math.round(9 + 4.6 * Math.sin(t / 48 * TAU * 2 - i * 0.95) + 2.6 * Math.sin(t / 48 * TAU * 3 + i * 1.9));
    const x = 21 + i * 4;
    for (let k = 0; k < h; k++) { px(x, 43 - k, k > 10 ? "#d5ff8a" : k > 5 ? "#6dff72" : "#22c95a"); px(x + 1, 43 - k, k > 10 ? "#a6ee5c" : k > 5 ? "#35dc58" : "#149a4c"); px(x + 2, 43 - k, k > 5 ? "#1fa84c" : "#0d6e3e"); }
    const peak = Math.min(16, h + 2);
    rect(x, 43 - peak, 3, 1, "#e9fff0");
  }
  rect(20, 44, 28, 1, "#2f8a6a");
  const sx = 21 + Math.floor(t / 48 * 26);
  px(sx, 26, "#8ff7ff"); px(sx + 1, 26, "#8ff7ff");
  line(21, 30, 25, 26, "#3f6470");
  // 操作部
  part(() => { oval(23, 55, 4, 4, ball(23, 55, 4.5, 4.5, ["#565a72", "#8f94ae", "#c4c9de", "#ffffff"])); });
  const a = t / 48 * TAU;
  line(23, 55, 23 + Math.cos(a) * 3, 55 + Math.sin(a) * 3, "#3a3550");
  for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) {
    part(() => rect(31 + i * 6, 51 + j * 6, 4, 3, j === 0 && i === 0 ? "#ffbf3a" : "#c9d0ea"));
    px(31 + i * 6, 51 + j * 6, W);
  }
  rect(29, 49, 1, 12, "#1c2558");
  px(50, 51, t % 24 < 14 ? "#8cff6a" : "#1f5a3a"); px(51, 51, t % 24 < 14 ? "#d8ffb8" : "#1f5a3a"); rect(50, 52, 2, 1, "#1a6a3a");
}

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); later.length = 0;
    art(t);
    rim();
    for (const fn of later) fn();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return portable_spectrum_meter_16bit;
},
function(){
const surgical_skin_marker_16bit = (() => {
  // 術前の印を描く紫の医療ペン　12fps・48コマ
  const N = 74, O = (N - 68) / 2, K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {}, later = [];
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (v) cur[y * N + x] = col(v);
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
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // 部品ごとに別の層へ描き、暗い輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return (x) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.2)));
  }
  function vtube(y0, y1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 1 + 0.4) * 1.2)));
  }
  function later_(fn) { later.push(fn); }
  function glint(x, y, r, c = "#ffe873") {
    r = Math.round(r);
    if (r < 1) return;
    later.push(() => part(() => {
      for (let i = 1; i <= r; i++) { const q = i === r ? c : W; px(x - i, y, q); px(x + i, y, q); px(x, y - i, q); px(x, y + i, q); }
      px(x, y, W);
    }));
  }
  function twinkle(t, at, x, y, c) {
    const d = (t - at + 48) % 48;
    if (d < 10) glint(x, y, [1, 1, 2, 3, 4, 4, 3, 2, 1, 1][d], c);
  }
  function rim() {
    temp.set(main);
    const e = col(K);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }

  function art(t) {
  const down = t < 34;
  const s = down ? t / 34 : 1 - (t - 34) / 14;
  const e = s * s * (3 - 2 * s);
  const tx = Math.round(10 + e * 24);
  const lift = down ? 0 : Math.round(5 * Math.sin((t - 34) / 14 * Math.PI));
  const bob = down ? Math.round(Math.sin(t / 34 * TAU * 2)) : 0;
  const ty = 43 - lift + bob;
  // 定規
  part(() => poly([[5, 52], [62, 50], [63, 59], [6, 61]], (x, y) => y < 53 ? "#fff6c8" : y > 58 ? "#c79a3c" : "#f4d674"));
  for (let i = 0; i < 18; i++) { const x = 8 + i * 3; rect(x, 52, 1, i % 4 === 0 ? 5 : 3, "#6b4a1c"); }
  // 描いた破線（戻りの間に古い方から消える）
  const end = down ? e * 24 : 24;
  const start = down ? 0 : (t - 34) / 14 * 27;
  for (let d = Math.ceil(start); d <= end; d++) {
    if (d % 6 < 4) { const x = 10 + d, y = 46 + Math.round(Math.sin(d / 24 * TAU) * 1.4); px(x, y, "#a43fe0"); px(x, y + 1, "#6c1fa0"); }
  }
  const U = [28 / 42.5, -32 / 42.5], V = [-U[1], U[0]];
  const at = (d, w) => [tx + U[0] * d + V[0] * w, ty + U[1] * d + V[1] * w];
  const seg = (d0, d1, w0, w1, c) => poly([at(d0, -w0), at(d1, -w1), at(d1, w1), at(d0, w0)], c);
  const shade = (ramp, half) => (x, y) => {
    const w = (x - tx) * V[0] + (y - ty) * V[1];
    return pick(ramp, 0.5 - w / (half * 2.1));
  };
  part(() => seg(0, 4, 0.5, 1.4, "#7a22b8"));
  part(() => seg(4, 10, 2, 4, shade(["#8d8aa8", "#c6c4dc", "#f2f1ff"], 4)));
  part(() => seg(10, 33, 4.5, 4.5, shade(["#9d9ab8", "#cfcde4", "#eeedfa", "#ffffff", "#ffffff"], 4.5)));
  part(() => seg(14, 17, 4.6, 4.6, shade(["#5a1a8c", "#9238cc", "#cf82f4"], 4.6)));
  for (let d = 20; d <= 30; d += 2) { const a = at(d, 0.5), b = at(d, d % 4 === 0 ? 3.5 : 2.2); line(a[0], a[1], b[0], b[1], "#6e6b8c"); }
  part(() => seg(33, 45, 5.6, 5.2, shade(["#4a1274", "#701ea8", "#9a34d6", "#be66ee", "#e6b4ff"], 5.6)));
  part(() => seg(33, 35.5, 6, 6, shade(["#5b1590", "#8d2cc8", "#c573f2"], 6)));
  const c0 = at(37, -6.2), c1 = at(45, -6.6);
  part(() => line(c0[0], c0[1], c1[0], c1[1], "#c07af0", 2));
  px(tx, ty, "#4a1274");
  twinkle(t, 20, Math.round(at(29, -2)[0]), Math.round(at(29, -2)[1]));
}

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); later.length = 0;
    art(t);
    rim();
    for (const fn of later) fn();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return surgical_skin_marker_16bit;
},
function(){
const marquetry_fret_saw_16bit = (() => {
  // 細かな象嵌を切る深い弓型の糸のこ　12fps・48コマ
  const N = 76, O = (N - 68) / 2, K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {}, later = [];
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (v) cur[y * N + x] = col(v);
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
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // 部品ごとに別の層へ描き、暗い輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return (x) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.2)));
  }
  function vtube(y0, y1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 1 + 0.4) * 1.2)));
  }
  function later_(fn) { later.push(fn); }
  function glint(x, y, r, c = "#ffe873") {
    r = Math.round(r);
    if (r < 1) return;
    later.push(() => part(() => {
      for (let i = 1; i <= r; i++) { const q = i === r ? c : W; px(x - i, y, q); px(x + i, y, q); px(x, y - i, q); px(x, y + i, q); }
      px(x, y, W);
    }));
  }
  function twinkle(t, at, x, y, c) {
    const d = (t - at + 48) % 48;
    if (d < 10) glint(x, y, [1, 1, 2, 3, 4, 4, 3, 2, 1, 1][d], c);
  }
  function rim() {
    temp.set(main);
    const e = col(K);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }

  function art(t) {
  const phase = Math.sin(t / 12 * TAU);
  const d = Math.round(3 * phase);
  const STEEL = ["#173a72", "#2660a8", "#3f8ad6", "#7ab8f4", "#d2ecff"];
  // 弓枠
  part(() => {
    const p = [[49, 10 + d]].concat(bez([22, 10 + d], [8, 10 + d], [8, 24 + d]), bez([8, 30 + d], [8, 43 + d], [22, 43 + d]), [[49, 43 + d]]);
    path(p, STEEL[1], 5);
    path(p.map(q => [q[0], q[1] - 1]), STEEL[2], 2);
  });
  line(18, 8 + d, 46, 8 + d, STEEL[4]); line(7, 20 + d, 7, 32 + d, STEEL[3]); line(22, 45 + d, 46, 45 + d, STEEL[0]);
  // 糸のこ刃
  part(() => rect(49, 13 + d, 1, 29, "#e8eef8"), "#4a4660");
  for (let y = 14; y < 41; y += 2) px(51, y + d, "#8f94ae");
  // 締め具
  for (const y of [10, 43]) {
    part(() => rect(46, y - 3 + d, 8, 6, tube(46, 53, ["#7a5416", "#b98a28", "#e8bc4a", "#fff0a8"])));
    part(() => { rect(54, y - 2 + d, 2, 4, "#c89a34"); oval(57, y + d - 0.5, 1.5, 3, "#e8bc4a"); });
  }
  // 木柄
  part(() => rect(46, 47 + d, 8, 3, tube(46, 53, ["#5c5e74", "#9a9eb6", "#eef0fa"])));
  part(() => { oval(49.5, 56 + d, 6, 7, ball(49.5, 56 + d, 7, 8, ["#4a200e", "#7c3c18", "#b06428", "#d99448", "#ffd08a"])); });
  arc(49.5, 56 + d, 4, 5, -0.6, 0.9, "#6a3014");
  line(45, 53 + d, 54, 53 + d, "#5a2810"); line(45, 59 + d, 54, 59 + d, "#5a2810");
  px(47, 52 + d, "#fff0c8"); px(46, 54 + d, "#ffe0a0");
  // 象嵌の板
  part(() => poly([[28, 27], [61, 27], [63, 31], [30, 31]], "#e6b472"));
  part(() => rect(30, 32, 34, 3, (x) => x % 7 === 0 ? "#6a3818" : "#a8672e"));
  poly([[38, 27], [42, 29], [38, 31], [34, 29]], "#6e2c1c"); poly([[38, 28], [40, 29], [38, 30], [36, 29]], "#f7dcae");
  line(43, 29, 48, 29, "#4a2410"); px(49, 29, K);
  rect(49, 27, 1, 3, "#dfe6f4");
  // 木屑
  for (let i = 0; i < 9; i++) {
    const a = (t * 2 + i * 11) % 24;
    const x = 49 + Math.round((i % 2 ? 1 : -1) * (2 + a * (0.18 + (i % 3) * 0.12)));
    const y = 35 + Math.round(a * 0.55 + a * a * 0.012 * (i % 3));
    if (y < 52 && (x < 44 || x > 56)) later_(() => part(() => { px(x, y, "#ffd796"); if (i % 3 === 0) px(x + 1, y, "#d99a50"); }, "#7a4a24"));
  }
}

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); later.length = 0;
    art(t);
    rim();
    for (const fn of later) fn();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return marquetry_fret_saw_16bit;
},
function(){
const char_letterpress_setter_16bit = (() => {
  // 金属活字をピンセットで組む活版職人　12fps・48コマ
  const N = 72, O = (N - 68) / 2, K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {}, later = [];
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (v) cur[y * N + x] = col(v);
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
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // 部品ごとに別の層へ描き、暗い輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return (x) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.2)));
  }
  function vtube(y0, y1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 1 + 0.4) * 1.2)));
  }
  function later_(fn) { later.push(fn); }
  function glint(x, y, r, c = "#ffe873") {
    r = Math.round(r);
    if (r < 1) return;
    later.push(() => part(() => {
      for (let i = 1; i <= r; i++) { const q = i === r ? c : W; px(x - i, y, q); px(x + i, y, q); px(x, y - i, q); px(x, y + i, q); }
      px(x, y, W);
    }));
  }
  function twinkle(t, at, x, y, c) {
    const d = (t - at + 48) % 48;
    if (d < 10) glint(x, y, [1, 1, 2, 3, 4, 4, 3, 2, 1, 1][d], c);
  }
  function rim() {
    temp.set(main);
    const e = col(K);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }

  function art(t) {
  const u = t % 24;
  const k = u < 10 ? u / 10 : u < 14 ? 1 : 1 - (u - 14) / 10;
  const m = k * k * (3 - 2 * k);
  const hx = Math.round(49 - 13 * m), hy = Math.round(36 + 8 * m - 3 * Math.sin(m * Math.PI));
  const nod = u >= 9 && u < 16 ? 1 : 0;
  const SKIN = ["#c4765a", "#e89c78", "#ffc6a0", "#ffe0c4"];
  // 胴体とエプロン
  part(() => poly([[20, 31], [42, 31], [48, 40], [49, 50], [13, 50], [14, 40]], tube(13, 50, ["#8c8aa6", "#c6c4da", "#ecebf8", "#ffffff"])));
  part(() => poly([[23, 36], [39, 36], [43, 50], [19, 50]], tube(19, 43, ["#3c2a20", "#66462e", "#8e6640", "#b88c58"])));
  line(24, 31, 25, 36, "#66462e", 2); line(38, 31, 37, 36, "#66462e", 2);
  // 頭
  const y = nod;
  part(() => oval(31, 17 + y, 13, 13, ball(31, 17 + y, 14, 14, ["#3a1c14", "#5e2e1c", "#84462a", "#ac6838"])));
  part(() => { oval(31, 21 + y, 11, 9, ball(29, 18 + y, 16, 15, SKIN)); });
  part(() => poly([[19, 18 + y], [19, 9 + y], [26, 5 + y], [37, 5 + y], [44, 10 + y], [43, 18 + y], [40, 13 + y], [35, 15 + y], [34, 12 + y], [27, 16 + y], [23, 14 + y]], ball(31, 12 + y, 15, 12, ["#3a1c14", "#5e2e1c", "#84462a", "#ac6838", "#d08c4c"])));
  path([[25, 8 + y], [30, 7 + y], [36, 8 + y]], "#d69456");
  for (const x of [26, 37]) {
    part(() => oval(x, 21 + y, 3.6, 3.4, "#d8f0ff"), "#2a2438");
    rect(x, 20 + y, 2, 3, K); px(x, 20 + y, W); px(x - 2, 19 + y, W);
  }
  rect(30, 20 + y, 3, 1, "#2a2438");
  rect(21, 25 + y, 3, 2, "#ff9c94"); rect(39, 25 + y, 3, 2, "#ff9c94");
  path([[29, 26 + y], [31, 27 + y], [33, 26 + y]], "#8c3a3a");
  // 版組トレイ
  part(() => poly([[9, 47], [57, 47], [62, 62], [5, 62]], (x, y) => y > 58 ? "#6a3818" : "#b0743a"));
  part(() => poly([[12, 49], [54, 49], [57, 57], [10, 57]], "#4c2812"), null);
  line(6, 59, 61, 59, "#d89a58"); line(23, 49, 22, 57, "#8a5428"); 
  for (let i = 0; i < 11; i++) {
    if (i === 6) continue;
    const x = 13 + i * 4 - (i < 5 ? 0 : 0);
    part(() => { rect(x, 51, 3, 2, "#eef2ff"); rect(x, 53, 3, 3, "#8c92b0"); });
    px(x + 1, 51, "#5a607e"); px(x + 2, 53, "#c2c8e0");
  }
  // 左腕（黒い袖カバー）
  part(() => line(17, 37, 14, 46, "#d8d6ea", 7));
  part(() => line(14, 44, 21, 48, "#2c2838", 7));
  line(13, 43, 20, 46, "#5c5674");
  part(() => oval(24, 49, 3.5, 3, ball(23, 48, 4, 4, SKIN)));
  // 右腕とピンセット
  const wx = hx + 5, wy = hy - 7;
  part(() => line(45, 37, 52, 36, "#d8d6ea", 7));
  part(() => line(54, 37, wx + 3, wy, "#2c2838", 7));
  line(54, 34, wx + 3, wy - 3, "#5c5674");
  part(() => { line(hx + 3, hy - 6, hx - 1, hy + 1, "#dfe4f8"); line(hx + 5, hy - 4, hx + 1, hy + 2, "#9ca2c0"); }, "#3a3450");
  part(() => oval(wx, wy, 3.5, 3, ball(wx - 1, wy - 1, 4.5, 4, SKIN)));
  part(() => { rect(hx - 2, hy + 2, 4, 2, "#f4f6ff"); rect(hx - 2, hy + 4, 4, 3, "#9aa0c0"); });
  px(hx - 1, hy + 2, "#6a708e");
  twinkle(t, 8, hx - 3, hy + 1, "#bfe8ff");
  twinkle(t, 32, 34, 51, "#bfe8ff");
}

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); later.length = 0;
    art(t);
    rim();
    for (const fn of later) fn();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return char_letterpress_setter_16bit;
},
function(){
const bat_echolocation_ear_16bit = (() => {
  // 音波を拾うコウモリの大きな耳介　12fps・48コマ
  const N = 72, O = (N - 68) / 2, K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {}, later = [];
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (v) cur[y * N + x] = col(v);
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
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // 部品ごとに別の層へ描き、暗い輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return (x) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.2)));
  }
  function vtube(y0, y1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 1 + 0.4) * 1.2)));
  }
  function later_(fn) { later.push(fn); }
  function glint(x, y, r, c = "#ffe873") {
    r = Math.round(r);
    if (r < 1) return;
    later.push(() => part(() => {
      for (let i = 1; i <= r; i++) { const q = i === r ? c : W; px(x - i, y, q); px(x + i, y, q); px(x, y - i, q); px(x, y + i, q); }
      px(x, y, W);
    }));
  }
  function twinkle(t, at, x, y, c) {
    const d = (t - at + 48) % 48;
    if (d < 10) glint(x, y, [1, 1, 2, 3, 4, 4, 3, 2, 1, 1][d], c);
  }
  function rim() {
    temp.set(main);
    const e = col(K);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }

  function art(t) {
  const u = t % 24;
  const tw = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 3, 3, 1, -1, -2, -1, 1, 0, 0, 0][u];
  const bend = (p) => p.map(([x, y]) => [x + tw * Math.max(0, (34 - y) / 28), y]);
  const outer = bend([[30, 58], [24, 48], [23, 36], [27, 24], [35, 15], [45, 9], [53, 5], [57, 8], [60, 18], [60, 31], [57, 43], [52, 52], [46, 59]]);
  part(() => poly(outer, (x, y) => pick(["#3c2222", "#5a3430", "#7a4a40", "#9c6650"], 1 - (x - 23) / 46 - (y - 6) / 130)));
  const inner = bend([[33, 54], [28, 45], [28, 36], [32, 27], [39, 19], [47, 13], [53, 10], [56, 19], [56, 31], [52, 42], [47, 50], [42, 55]]);
  part(() => poly(inner, (x, y) => pick(["#4a242c", "#7c3e44", "#a85a58", "#cc7c6c"], (x - 26) / 34 * 0.5 + (y - 8) / 50 * 0.6)), "#3a1c22");
  // 横皺
  for (let i = 0; i < 6; i++) {
    const y = 19 + i * 6;
    const p = bend(bez([i < 2 ? 46 - i * 8 : 34 - (i < 4 ? 3 : 0), y + 4], [46, y - 2], [55, y], 10));
    path(p, "#59292f"); path(p.map(q => [q[0], q[1] + 1]), "#dc947e");
  }
  path(bend([[26, 37], [30, 26], [38, 17], [48, 10], [53, 8]]), "#c08a6c");
  // 耳珠
  part(() => poly(bend([[31, 55], [33, 44], [37, 36], [42, 27], [42, 40], [44, 49], [42, 56]]), (x) => x < 36 ? "#eaae94" : x < 40 ? "#c47c68" : "#8c4a46"));
  path(bend([[36, 46], [40, 34]]), "#ffd2ba");
  // 根元の毛
  part(() => poly([[21, 58], [27, 52], [28, 56], [33, 50], [36, 55], [42, 52], [44, 56], [50, 50], [50, 56], [56, 54], [52, 61], [45, 64], [28, 63]], (x, y) => y < 56 ? "#8a5a3c" : y < 60 ? "#62382a" : "#43241e"));
  for (let x = 27; x < 50; x += 4) line(x, 61, x + 2, 57, "#b07c50");
  // 音波（外から耳へ）
  for (let i = 0; i < 3; i++) {
    const a = (t + i * 8) % 24;
    const x = 4 + a * 0.75, r = 16 - a * 0.42;
    later_(() => part(() => { arc(x + r, 33, r, r, Math.PI - 0.72, Math.PI + 0.72, a > 17 ? "#e6fbff" : "#7fd4ff", 2); }, "#1f4a86"));
  }
}

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); later.length = 0;
    art(t);
    rim();
    for (const fn of later) fn();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bat_echolocation_ear_16bit;
}
]);
