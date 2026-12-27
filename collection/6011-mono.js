window.pixelBatch("6011-mono",[
function(){
const magnetic_rail_floor_mono = (() => {
  // 磁石で吸着する鉄床　12fps・48コマ
  const N = 158;
  const PAL = {"K":"#10101a","W":"#fffffb"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = C.W, edge = C.K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }
  // 白黒の網点とかけ線
  function tone(n) { return (x, y) => bayer(x, y) < n ? C.K : C.W; }
  function hatch(gap, dx, dy, w = 1) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? C.K : C.W);
  }
  function orb(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, -0.5 * u - 0.6 * v + 0.62 * z));
      return bayer(x, y) < hi - (hi - lo) * l * 1.25 ? C.K : C.W;
    };
  }
  function roll(x0, x1, lo, hi) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return bayer(x, y) < lo + (hi - lo) * Math.min(1, Math.abs(u + 0.4) * 0.8) ? C.K : C.W;
    };
  }
  function grain(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const art = (t) => {
  part(() => poly([[27, 66], [129, 66], [142, 92], [14, 92]], (x, y) => ((y % 4 === 0 && grain(x >> 3, y) < 0.5) ? C.K : C.W)), C.K, 3);
  part(() => poly([[34, 72], [72, 72], [69, 86], [25, 86]], tone(0.75)), C.K, 2);
  part(() => poly([[84, 72], [122, 72], [131, 86], [87, 86]], hatch(5, 1, 1, 2)), C.K, 2);
  line(36, 74, 62, 74, C.W, 2); line(86, 74, 112, 74, C.W, 2);
  part(() => rect(14, 95, 129, 33, (x, y) => (y < 99 ? C.W : y > 119 ? tone(0.85)(x, y) : bayer(x, y) < 0.3 + (x - 14) / 400 ? C.K : C.W)), C.K, 3);
  line(14, 99, 142, 99, C.K); line(14, 119, 142, 119, C.K);
  part(() => rect(28, 103, 41, 13, tone(0.82)), C.W, 2);
  part(() => rect(88, 103, 41, 13, hatch(5, 1, -1, 2)), C.W, 2);
  oval(48, 109, 4, 4, C.W); oval(108, 109, 4, 4, C.W); arc(108, 109, 4, 4, 0, 6.3, C.K, 2); px(48, 109, C.K);
  for (const x of [20, 78, 137]) for (const y of [106, 123]) { part(() => oval(x, y, 3, 3, C.W), C.K, 1); px(x + 1, y + 1, C.K); px(x, y, C.K); }
  for (let x = 24; x < 134; x += 12) line(x, 124, x + 5, 124, C.W);
  for (let i = 0; i < 2; i++) {
    const q = ((t + i * 12) % 24) / 24, big = Math.sin(q * Math.PI);
    const x = 39 + q * 78;
    part(() => arc(x, 79, 7 + 7 * big, 12 + 19 * big, Math.PI, Math.PI * 2, C.W, 4), C.K, 2);
    arc(x, 79, 3 + 5 * big, 7 + 13 * big, Math.PI, Math.PI * 2, C.K);
  }
  for (let i = 0; i < 18; i++) {
    const a = Math.PI * (1 + (i + (t % 8) / 8) / 18);
    const x = 78 + Math.cos(a) * 52, y = 70 + Math.sin(a) * 46;
    line(x, y, x - Math.sin(a) * 4, y + Math.cos(a) * 4, C.K, 2);
  }
  star(27, 49, 11 * pulse(t % 24, 2, 5, 7, 12), C.W, C.K);
  star(130, 46, 11 * pulse(t % 24, 12, 15, 17, 22), C.W, C.K);
  star(78, 60, 8 * pulse(t, 30, 33, 35, 40), C.W, C.K);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return magnetic_rail_floor_mono;
},
function(){
const quilted_vest_mono = (() => {
  // 中綿のキルティングベスト　12fps・48コマ
  const N = 158;
  const PAL = {"K":"#10101a","W":"#fffffb"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = C.W, edge = C.K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }
  // 白黒の網点とかけ線
  function tone(n) { return (x, y) => bayer(x, y) < n ? C.K : C.W; }
  function hatch(gap, dx, dy, w = 1) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? C.K : C.W);
  }
  function orb(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, -0.5 * u - 0.6 * v + 0.62 * z));
      return bayer(x, y) < hi - (hi - lo) * l * 1.25 ? C.K : C.W;
    };
  }
  function roll(x0, x1, lo, hi) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return bayer(x, y) < lo + (hi - lo) * Math.min(1, Math.abs(u + 0.4) * 0.8) ? C.K : C.W;
    };
  }
  function grain(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const art = (t) => {
  const sw = Math.round(4 * wave(t, 48));
  const cloth = (x, y) => {
    const a = (x + y) % 18, b = (x - y + 360) % 18;
    if (a === 0 || b === 0) return C.K;
    if (a === 1 || b === 1) return C.W;
    const puff = Math.min(a, 18 - a, b, 18 - b);
    const side = x < 50 ? 0.25 : x > 108 ? 0.75 : 0.5;
    return bayer(x, y) < side + (puff < 4 ? 0.22 : puff > 6 ? -0.18 : 0) ? C.K : C.W;
  };
  part(() => poly([[50, 16], [65, 16], [78, 48], [91, 16], [106, 16], [113, 24], [110, 51], [127, 66], [124 + sw, 134], [101 + sw, 141], [78 + sw / 2, 134], [55 + sw, 141], [32 + sw, 134], [29, 66], [46, 51], [43, 24]], cloth), C.K, 3);
  part(() => { poly([[52, 18], [65, 18], [76, 45], [64, 42]], tone(0.85)); poly([[91, 18], [104, 18], [92, 42], [80, 45]], tone(0.85)); }, C.K, 2);
  path([[55, 22], [66, 39], [73, 42]], C.W); path([[101, 22], [90, 39], [83, 42]], C.W);
  for (const [a, b] of [[[44, 51], [33, 67]], [[112, 51], [123, 67]]]) { line(a[0], a[1], b[0], b[1], C.K, 7); line(a[0], a[1], b[0], b[1], C.W, 2); }
  const hem = (pts) => { path(pts, C.K, 8); path(pts.map(q => [q[0], q[1] - 3]), C.W); path(pts.map(q => [q[0], q[1] + 3]), C.W); };
  hem([[35 + sw, 128], [55 + sw, 134], [75 + sw / 2, 128]]);
  hem([[82 + sw / 2, 128], [101 + sw, 134], [121 + sw, 128]]);
  line(78, 48, 78 + sw / 2, 132, C.K, 9);
  line(75, 52, 75 + sw / 2, 128, C.W); line(82, 52, 82 + sw / 2, 128, C.W);
  for (const [a, b] of [[[41, 100], [62, 108]], [[115, 100], [94, 108]]]) { line(a[0], a[1], b[0], b[1], C.K, 5); line(a[0], a[1] - 4, b[0], b[1] - 4, C.W, 2); }
  for (let i = 0; i < 4; i++) {
    const y = 57 + i * 19, x = 78 + Math.round(sw * i / 8);
    part(() => oval(x, y, 5, 5, C.W), C.K, 2);
    arc(x, y, 3, 3, -0.3, 2.0, C.K, 2);
  }
  const k = Math.floor(t / 12);
  star(82, 55 + k * 19, 13 * pulse(t % 12, 0, 4, 5, 10), C.W, C.K);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return quilted_vest_mono;
},
function(){
const matcha_tonic_mono = (() => {
  // 抹茶トニックの二層杯　12fps・24コマ
  const N = 158;
  const PAL = {"K":"#10101a","W":"#fffffb"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = C.W, edge = C.K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }
  // 白黒の網点とかけ線
  function tone(n) { return (x, y) => bayer(x, y) < n ? C.K : C.W; }
  function hatch(gap, dx, dy, w = 1) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? C.K : C.W);
  }
  function orb(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, -0.5 * u - 0.6 * v + 0.62 * z));
      return bayer(x, y) < hi - (hi - lo) * l * 1.25 ? C.K : C.W;
    };
  }
  function roll(x0, x1, lo, hi) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return bayer(x, y) < lo + (hi - lo) * Math.min(1, Math.abs(u + 0.4) * 0.8) ? C.K : C.W;
    };
  }
  function grain(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const art = (t) => {
  part(() => line(101, 15, 87, 69, C.W, 7), C.K, 2);
  const edge = x => 69 + Math.round(3.5 * Math.sin(x / 10 + t * Math.PI / 12));
  const inside = (x, y) => {
    const b = edge(x);
    if (y < 30) return C.W;
    if (y < 37) return bayer(x, y) < 0.3 ? C.K : C.W;
    if (y < b - 6) return bayer(x, y) < (x > 92 ? 0.82 : 0.62) ? C.K : C.W;
    if (y < b) return bayer(x, y) < 0.5 ? C.K : C.W;
    if (y < b + 9 + 4 * Math.sin(x / 5 - t * Math.PI / 12)) return bayer(x, y) < 0.22 ? C.K : C.W;
    return bayer(x, y) < (x > 90 ? 0.2 : 0.04) + (y > 125 ? 0.2 : 0) ? C.K : C.W;
  };
  part(() => poly([[41, 23], [115, 23], [105, 137], [51, 137]], inside), C.K, 3);
  const cube = (a, b, c, d, e, f) => {
    part(() => { poly([a, b, c, d], C.W); poly([d, c, e, f], tone(0.2)); }, C.K, 2);
    line(a[0] + 3, a[1] + 3, b[0] - 4, b[1] + 3, tone(0.4));
  };
  cube([52, 41], [71, 37], [75, 53], [56, 57], [75, 61], [59, 64]);
  cube([78, 57], [96, 61], [92, 77], [74, 73], [90, 83], [74, 80]);
  const bx = [63, 92, 74, 97, 59, 84];
  for (let i = 0; i < 6; i++) {
    const y = 128 - ((t + i * 4) % 24) * 2.2, r = 2 + i % 3;
    if (y > edge(bx[i]) + 6) {
      part(() => oval(bx[i], y, r, r, C.W), C.K, 1);
      px(bx[i] + r - 1, y + 1, C.K);
    }
  }
  path([[48, 33], [50, 70], [55, 122]], C.W, 4);
  path([[108, 35], [103, 100]], C.K); path([[105, 40], [102, 74]], C.W, 2);
  path([[54, 126], [103, 126]], C.K); rect(56, 131, 45, 3, tone(0.6));
  part(() => arc(78, 23, 37, 6, 0, 6.3, C.W, 2), C.K, 2);
  part(() => line(101, 15, 95, 36, C.W, 7), C.K, 2);
  for (let i = 0; i < 6; i++) line(98 - i * 1.6, 15 + i * 7.5, 105 - i * 1.6, 18 + i * 7.5, C.K, 2);
  star(126, 50, 11 * pulse(t, 4, 9, 11, 16), C.W, C.K);
  star(29, 100, 8 * pulse(t, 14, 18, 20, 24), C.W, C.K);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 24) + 24) % 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return matcha_tonic_mono;
},
function(){
const wooden_marionette_bird_mono = (() => {
  // 糸操りの木彫り鳥　12fps・24コマ
  const N = 158;
  const PAL = {"K":"#10101a","W":"#fffffb"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = C.W, edge = C.K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }
  // 白黒の網点とかけ線
  function tone(n) { return (x, y) => bayer(x, y) < n ? C.K : C.W; }
  function hatch(gap, dx, dy, w = 1) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? C.K : C.W);
  }
  function orb(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, -0.5 * u - 0.6 * v + 0.62 * z));
      return bayer(x, y) < hi - (hi - lo) * l * 1.25 ? C.K : C.W;
    };
  }
  function roll(x0, x1, lo, hi) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return bayer(x, y) < lo + (hi - lo) * Math.min(1, Math.abs(u + 0.4) * 0.8) ? C.K : C.W;
    };
  }
  function grain(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const art = (t) => {
  const tilt = Math.round(7 * wave(t, 24)), f = wave(t, 12), b = Math.round(3.5 * wave(t, 24, 1.2));
  const hx = Math.round(3.5 * wave(t, 24, 2.4));
  const tipL = [23, 84 + b - 26 * f], tipR = [117, 101 + b - 24 * f];
  part(() => poly([[77, 86 + b], [101, 77 + b - 14 * f], tipR, [92, 103 + b]], tone(0.75)), C.K, 3);
  line(83, 91 + b, tipR[0] - 6, tipR[1] - 2, C.W); line(85, 97 + b, 103, 98 + b - 14 * f, C.W);
  part(() => poly([[51, 90 + b], [16, 104 + b], [24, 109 + b], [15, 116 + b], [31, 117 + b], [56, 108 + b]], tone(0.6)), C.K, 3);
  line(19, 107 + b, 52, 99 + b, C.W); line(22, 115 + b, 54, 105 + b, C.W);
  part(() => oval(71, 98 + b, 30, 23, orb(71, 98 + b, 30, 23, 0.1, 0.9)), C.K, 3);
  oval(80, 107 + b, 17, 11, (x, y) => y % 5 === 0 ? C.K : C.W);
  arc(80, 107 + b, 18, 12, 3.3, 5.6, C.K);
  part(() => oval(101 + hx, 73 + b, 18, 18, orb(101 + hx, 73 + b, 18, 18, 0.05, 0.85)), C.K, 3);
  part(() => poly([[116 + hx, 66 + b], [141 + hx, 77 + b + hx], [116 + hx, 83 + b]], C.W), C.K, 2);
  line(117 + hx, 75 + b, 137 + hx, 77 + b + hx, C.K, 2);
  poly([[118 + hx, 77 + b], [132 + hx, 79 + b], [118 + hx, 82 + b]], tone(0.4));
  oval(106 + hx, 69 + b, 6, 6, C.W); arc(106 + hx, 69 + b, 6, 6, 0, 6.3, C.K, 2);
  oval(107 + hx, 69 + b, 3, 3, C.K); px(106 + hx, 68 + b, C.W);
  oval(100 + hx, 83 + b, 5, 3, hatch(3, 1, 1));
  path([[94 + hx, 57 + b], [91 + hx, 50 + b], [98 + hx, 55 + b], [99 + hx, 47 + b], [103 + hx, 55 + b]], C.K, 2);
  const wing = [[71, 89 + b], [55, 82 + b - 19 * f], tipL, [33, 97 + b - 13 * f], [46, 104 + b - 8 * f], [74, 108 + b]];
  part(() => poly(wing, C.W), C.K, 3);
  for (let i = 0; i < 3; i++) path([[68, 95 + b + i * 5], [48, 91 + b + i * 4 - 12 * f], [27 + i * 9, 87 + b + i * 6 - 23 * f + i * 6 * f]], C.K, i ? 1 : 2);
  for (let i = 0; i < 4; i++) arc(58 + i * 4, 97 + b - 5 * f, 6, 4, 0.2, 2.6, C.K);
  const dx = Math.round(3 * f);
  for (const lx of [62, 83]) {
    part(() => { line(lx, 120 + b, lx + dx, 132 + b, C.W, 4); line(lx + dx - 4, 136 + b, lx + dx + 8, 136 + b, C.W, 4); line(lx + dx, 133 + b, lx + dx, 137 + b, C.W, 4); }, C.K, 2);
  }
  const strings = [[42, 24 - tilt, tipL[0] + 2, tipL[1]], [115, 24 + tilt, tipR[0], tipR[1]], [88, 33, 99 + hx, 55 + b], [66, 31, 64, 76 + b]];
  for (const [ax, ay, cx, cy] of strings) { line(ax, ay, cx, cy, C.K); oval(cx, cy, 2, 2, C.K); }
  part(() => line(78, 14, 78, 36, C.W, 8), C.K, 2);
  line(77, 16, 77, 34, hatch(5, 0, 1));
  part(() => line(37, 23 - tilt, 120, 23 + tilt, C.W, 9), C.K, 3);
  line(40, 22 - tilt, 116, 22 + tilt, C.K); line(48, 26 - tilt, 100, 25 + tilt, tone(0.5), 2);
  for (const [ax, ay] of [[42, 23 - tilt], [115, 23 + tilt], [78, 23]]) { part(() => oval(ax, ay, 4, 4, C.K), C.W, 1); px(ax - 1, ay - 1, C.W); }
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 24) + 24) % 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return wooden_marionette_bird_mono;
},
function(){
const archery_compound_bow_mono = (() => {
  // 洋弓アーチェリーの的射ち　12fps・48コマ
  const N = 158;
  const PAL = {"K":"#10101a","W":"#fffffb"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = C.W, edge = C.K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }
  // 白黒の網点とかけ線
  function tone(n) { return (x, y) => bayer(x, y) < n ? C.K : C.W; }
  function hatch(gap, dx, dy, w = 1) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? C.K : C.W);
  }
  function orb(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, -0.5 * u - 0.6 * v + 0.62 * z));
      return bayer(x, y) < hi - (hi - lo) * l * 1.25 ? C.K : C.W;
    };
  }
  function roll(x0, x1, lo, hi) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return bayer(x, y) < lo + (hi - lo) * Math.min(1, Math.abs(u + 0.4) * 0.8) ? C.K : C.W;
    };
  }
  function grain(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const art = (t) => {
  const d = t < 20 ? Math.min(1, t / 14) : 0;
  const nx = 41 - Math.round(23 * d), bend = Math.round(5 * d);
  part(() => { line(119, 108, 108, 140, C.W, 7); line(129, 108, 140, 140, C.W, 7); }, C.K, 2);
  line(118, 110, 108, 137, hatch(5, 0, 1)); line(130, 110, 139, 137, hatch(5, 0, 1));
  part(() => oval(124, 78, 18, 42, (x, y) => {
    const q = Math.hypot((x - 124) / 18, (y - 78) / 42);
    if (q > 0.82) return C.W;
    if (q > 0.64) return C.K;
    if (q > 0.45) return (x + y) % 5 < 2 ? C.K : C.W;
    if (q > 0.24) return bayer(x, y) < 0.7 ? C.K : C.W;
    return C.W;
  }), C.K, 3);
  for (const q of [0.82, 0.45, 0.24]) arc(124, 78, 18 * q, 42 * q, 0, 6.3, C.K);
  oval(124, 78, 2, 3, C.K);
  const limb = [[41 - bend, 23], [55, 39], [58, 59], [48, 70], [48, 86], [58, 97], [55, 117], [41 - bend, 133]];
  part(() => path(limb, C.K, 9), C.K, 2);
  path([[43 - bend, 25], [55, 40], [57, 58]], C.W, 2);
  path([[57, 100], [54, 116], [43 - bend, 130]], C.W);
  part(() => rect(44, 68, 11, 21, hatch(4, 1, 1, 2)), C.K, 2);
  path([[40 - bend, 21], [nx, 78], [40 - bend, 135]], C.K);
  line(34 - bend, 21, 34 - bend, 135, C.K);
  for (const y of [21, 135]) {
    const a = d * 2.4 + (t > 20 && t < 26 ? wave(t, 4) : 0);
    const cx = 39 - bend;
    part(() => oval(cx, y, 10, 10, C.W), C.K, 3);
    for (let i = 0; i < 3; i++) {
      const q = a + i * Math.PI * 2 / 3;
      line(cx, y, cx + Math.cos(q) * 8, y + Math.sin(q) * 8, C.K, 2);
    }
    oval(cx, y, 3, 3, C.K); px(cx - 1, y - 1, C.W);
  }
  let tail = null;
  if (t < 20) tail = nx;
  else if (t < 24) tail = 18 + (t - 20) * 14;
  else if (t < 40) tail = 74;
  else if (t >= 42) tail = 41;
  if (tail !== null) {
    const wob = t >= 24 && t < 32 ? Math.round(5 * wave(t, 4) * (32 - t) / 8) : 0;
    part(() => line(tail, 78 + wob, tail + 49, 78, C.W, 3), C.K, 2);
    part(() => { poly([[tail, 77 + wob], [tail - 5, 68 + wob], [tail + 8, 68 + wob], [tail + 16, 77 + wob]], C.W); poly([[tail, 79 + wob], [tail - 5, 88 + wob], [tail + 8, 88 + wob], [tail + 16, 79 + wob]], C.W); }, C.K, 2);
    for (let i = 0; i < 3; i++) {
      line(tail - 1 + i * 4, 69 + wob, tail + 5 + i * 4, 76 + wob, C.K);
      line(tail - 1 + i * 4, 87 + wob, tail + 5 + i * 4, 80 + wob, C.K);
    }
    if (t < 24 || t >= 42) part(() => poly([[tail + 49, 73], [tail + 59, 78], [tail + 49, 83]], C.K), C.W, 1);
  }
  if (t >= 21 && t < 25) for (const [x, y] of [[20, 65], [28, 92], [12, 98]]) line(x, y, x + 24, y, C.K, 2);
  star(125, 46, 11 * pulse(t, 23, 26, 28, 34), C.W, C.K);
  star(103, 105, 11 * pulse(t, 25, 28, 30, 36), C.W, C.K);
  star(136, 101, 8 * pulse(t, 27, 30, 32, 38), C.W, C.K);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return archery_compound_bow_mono;
},
function(){
const stained_glass_sun_mono = (() => {
  // 太陽のステンドグラス飾り　12fps・48コマ
  const N = 158;
  const PAL = {"K":"#10101a","W":"#fffffb"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = C.W, edge = C.K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }
  // 白黒の網点とかけ線
  function tone(n) { return (x, y) => bayer(x, y) < n ? C.K : C.W; }
  function hatch(gap, dx, dy, w = 1) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? C.K : C.W);
  }
  function orb(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, -0.5 * u - 0.6 * v + 0.62 * z));
      return bayer(x, y) < hi - (hi - lo) * l * 1.25 ? C.K : C.W;
    };
  }
  function roll(x0, x1, lo, hi) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return bayer(x, y) < lo + (hi - lo) * Math.min(1, Math.abs(u + 0.4) * 0.8) ? C.K : C.W;
    };
  }
  function grain(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const art = (t) => {
  const tau = Math.PI * 2, beam = t / 48 * tau;
  const near = a => Math.abs(((a - beam) % tau + tau * 1.5) % tau - Math.PI);
  part(() => arc(78, 20, 7, 7, 0, tau, C.W, 4), C.K, 2);
  part(() => oval(78, 85, 58, 58, (x, y) => {
    const dx = x - 78, dy = y - 85, r = Math.hypot(dx, dy), th = Math.atan2(dy, dx);
    const a = (th + tau + Math.PI / 2) % tau;
    const seg = a / tau * 12 + 0.5, f = seg - Math.floor(seg);
    const reach = 39 + 19 * (1 - Math.abs(f - 0.5) * 2);
    if (r > reach) return 0;
    const lit = near(th) < 0.6;
    if (r > 33) {
      if (r > reach - 3.5 || r < 36) return C.K;
      if (f * r * 0.52 < 2.4 || (1 - f) * r * 0.52 < 1.2) return C.K;
      if (Math.floor(seg) % 2) return lit ? (bayer(x, y) < 0.2 ? C.K : C.W) : bayer(x, y) < 0.68 ? C.K : C.W;
      return lit ? C.W : (x + y) % 5 < 2 ? C.K : C.W;
    }
    if (r > 28) return r > 31 || r < 30 ? C.K : C.W;
    const s6 = a / tau * 6 + r / 30, g = s6 - Math.floor(s6);
    if (r < 13 && r > 10) return C.K;
    if (r <= 10) return !lit && dx + dy > 4 && bayer(x, y) < 0.4 ? C.K : C.W;
    if (g * r < 2.4) return C.K;
    if (lit) return C.W;
    return Math.floor(s6) % 2 ? (x % 4 < 2 && y % 4 < 2 ? C.K : C.W) : bayer(x, y) < 0.25 ? C.K : C.W;
  }), C.K, 3);
  arc(78, 85, 25, 25, 3.3, 4.5, C.W, 3);
  line(70, 80, 76, 77, C.K);
  star(78 + Math.cos(beam) * 44, 85 + Math.sin(beam) * 44, 10, C.W, C.K);
  star(24, 37, 11 * pulse(t, 6, 12, 14, 20), C.W, C.K);
  star(133, 133, 10 * pulse(t, 28, 34, 36, 42), C.W, C.K);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stained_glass_sun_mono;
},
function(){
const kalimba_thumb_piano_mono = (() => {
  // 椰子殻の丸カリンバ　12fps・48コマ
  const N = 158;
  const PAL = {"K":"#10101a","W":"#fffffb"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = C.W, edge = C.K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }
  // 白黒の網点とかけ線
  function tone(n) { return (x, y) => bayer(x, y) < n ? C.K : C.W; }
  function hatch(gap, dx, dy, w = 1) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? C.K : C.W);
  }
  function orb(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, -0.5 * u - 0.6 * v + 0.62 * z));
      return bayer(x, y) < hi - (hi - lo) * l * 1.25 ? C.K : C.W;
    };
  }
  function roll(x0, x1, lo, hi) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return bayer(x, y) < lo + (hi - lo) * Math.min(1, Math.abs(u + 0.4) * 0.8) ? C.K : C.W;
    };
  }
  function grain(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const art = (t) => {
  part(() => oval(78, 82, 60, 60, (x, y) => {
    const n = grain(x, y);
    const base = orb(78, 82, 63, 63, 0.55, 1)(x, y);
    return n < 0.06 ? C.W : n > 0.9 ? C.K : base;
  }), C.K, 3);
  part(() => oval(78, 80, 50, 50, (x, y) => {
    const r = Math.hypot((x - 92) * 0.8, y - 138);
    const ring = (r + 3 * Math.sin(x / 11)) % 11 < 1.6;
    return ring ? C.K : bayer(x, y) < Math.max(0, (x - 82) / 130 + (y - 90) / 150) ? C.K : C.W;
  }), C.K, 2);
  part(() => oval(78, 113, 14, 11, C.K), C.K, 2);
  arc(78, 113, 17, 14, 0, 6.3, C.K);
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; oval(78 + Math.cos(a) * 20, 113 + Math.sin(a) * 16.5, 1, 1, C.K); }
  part(() => rect(39, 44, 79, 7, tone(0.7)), C.K, 2);
  line(40, 45, 116, 45, C.W);
  const order = [4, 3, 5, 2, 6, 1, 7, 4];
  const on = order[Math.floor(t / 6)], age = t % 6;
  const len = [30, 37, 44, 51, 60, 51, 44, 37, 30];
  let tip = [78, 98];
  for (let i = 0; i < 9; i++) {
    const x = 39 + i * 9;
    let end = 39 + len[i];
    if (i === on) { end += age < 2 ? 4 : age < 4 ? -2 : 0; tip = [x + 3, end]; }
    part(() => { rect(x, 36, 7, end - 39, C.W); oval(x + 3, end - 3, 3, 3, C.W); }, C.K, 2);
    line(x + 5, 40, x + 5, end - 3, i === on && age < 4 ? C.W : tone(0.55), 2);
    line(x + 2, 40, x + 2, 43, C.K);
  }
  part(() => rect(37, 57, 83, 6, C.W), C.K, 2);
  line(39, 61, 117, 61, tone(0.5), 2);
  for (const x of [41, 115]) { oval(x, 59, 2, 2, C.K); px(x - 1, 58, C.W); }
  const r = 5 + age * 4;
  part(() => arc(tip[0], tip[1], r, r * 0.7, 0.15, 3.0, C.W, 2), C.K, 1);
  if (age > 2) part(() => arc(tip[0], tip[1], r - 10, (r - 10) * 0.7, 0.3, 2.85, C.W), C.K, 1);
  if (age < 4) star(tip[0], tip[1] + 6, 7 - age, C.W, C.K);
  star(129, 27, 11 * pulse(t, 2, 6, 8, 14), C.W, C.K);
  star(25, 129, 10 * pulse(t, 26, 30, 32, 38), C.W, C.K);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return kalimba_thumb_piano_mono;
},
function(){
const raw_amethyst_cluster_mono = (() => {
  // 紫水晶の群晶原石　12fps・48コマ
  const N = 158;
  const PAL = {"K":"#10101a","W":"#fffffb"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = C.W, edge = C.K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }
  // 白黒の網点とかけ線
  function tone(n) { return (x, y) => bayer(x, y) < n ? C.K : C.W; }
  function hatch(gap, dx, dy, w = 1) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? C.K : C.W);
  }
  function orb(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, -0.5 * u - 0.6 * v + 0.62 * z));
      return bayer(x, y) < hi - (hi - lo) * l * 1.25 ? C.K : C.W;
    };
  }
  function roll(x0, x1, lo, hi) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return bayer(x, y) < lo + (hi - lo) * Math.min(1, Math.abs(u + 0.4) * 0.8) ? C.K : C.W;
    };
  }
  function grain(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const art = (t) => {
  const gem = (bx, by, deg, len, w) => {
    const a = deg * Math.PI / 180, ux = Math.sin(a), uy = -Math.cos(a), nx = Math.cos(a), ny = Math.sin(a);
    const P = (l, s) => [bx + ux * l + nx * s, by + uy * l + ny * s];
    part(() => {
      poly([P(0, -w), P(len - w, -w), P(len, 0), P(0, 0)], tone(0.45));
      poly([P(0, 0), P(len, 0), P(len - w, w), P(0, w)], tone(0.85));
      poly([P(0, -w * 0.45), P(len - w - 3, -w * 0.45), P(len - w - 3, 0), P(0, 0)], hatch(4, 1, 0));
      poly([P(len - w, -w), P(len, 0), P(len - w - 4, 0)], C.W);
      poly([P(len - w - 4, 0), P(len, 0), P(len - w, w)], tone(0.6));
    }, C.K, 3);
    line(...P(1, 0), ...P(len - w - 4, 0), C.W, 2);
    line(...P(len - w, -w), ...P(len - w - 4, 0), C.K);
    line(...P(len - w, w), ...P(len - w - 4, 0), C.W);
    line(...P(8, -w + 3), ...P(len - w - 6, -w + 3), C.W);
  };
  gem(55, 113, -46, 48, 9);
  gem(103, 113, 47, 46, 9);
  gem(64, 111, -24, 78, 11);
  gem(96, 113, 25, 71, 11);
  gem(78, 115, 2, 96, 14);
  gem(50, 122, -62, 30, 7);
  gem(108, 122, 64, 28, 7);
  part(() => poly([[22, 122], [39, 108], [61, 115], [80, 108], [101, 118], [119, 108], [136, 122], [126, 138], [96, 142], [39, 140]], (x, y) => {
    const n = grain(x >> 1, y >> 1);
    return n < 0.28 + (y - 108) / 70 ? C.K : n > 0.93 ? C.K : C.W;
  }), C.K, 3);
  path([[39, 111], [50, 125], [41, 137]], C.K, 2); path([[80, 111], [86, 130], [98, 140]], C.K, 2);
  path([[119, 111], [112, 124], [125, 135]], C.K, 2); path([[50, 125], [63, 130], [86, 130]], C.K);
  path([[40, 112], [58, 118]], C.W, 2); path([[90, 116], [101, 121], [115, 113]], C.W, 2);
  gem(68, 128, -20, 26, 7);
  gem(89, 131, 28, 21, 5);
  const spots = [[79, 34], [39, 79], [110, 56], [50, 56], [122, 83], [73, 79]];
  const k = Math.floor(t / 8);
  star(spots[k][0], spots[k][1], 15 * pulse(t % 8, 0, 3, 4, 8), C.W, C.K);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return raw_amethyst_cluster_mono;
},
function(){
const wooden_butter_dish_mono = (() => {
  // 木ぶたバターケース　12fps・48コマ
  const N = 158;
  const PAL = {"K":"#10101a","W":"#fffffb"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = C.W, edge = C.K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }
  // 白黒の網点とかけ線
  function tone(n) { return (x, y) => bayer(x, y) < n ? C.K : C.W; }
  function hatch(gap, dx, dy, w = 1) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? C.K : C.W);
  }
  function orb(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, -0.5 * u - 0.6 * v + 0.62 * z));
      return bayer(x, y) < hi - (hi - lo) * l * 1.25 ? C.K : C.W;
    };
  }
  function roll(x0, x1, lo, hi) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return bayer(x, y) < lo + (hi - lo) * Math.min(1, Math.abs(u + 0.4) * 0.8) ? C.K : C.W;
    };
  }
  function grain(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const art = (t) => {
  const lift = Math.round(25 * pulse(t, 4, 16, 30, 44));
  part(() => oval(78, 119, 63, 19, orb(78, 112, 70, 30, 0, 0.6)), C.K, 3);
  oval(78, 115, 55, 13, C.W); arc(78, 115, 55, 13, 0, 6.3, C.K);
  part(() => poly([[41, 83], [51, 69], [115, 69], [115, 104], [105, 118], [41, 118]], C.W), C.K, 3);
  poly([[105, 83], [115, 69], [115, 104], [105, 118]], hatch(5, 1, 1));
  line(41, 83, 105, 83, C.K, 2); line(105, 83, 105, 118, C.K, 2); line(105, 83, 115, 69, C.K, 2);
  for (let i = 0; i < 26; i++) px(44 + (i * 23) % 58, 87 + (i * 13) % 28, C.K);
  path([[55, 76], [72, 74], [94, 77]], tone(0.5));
  const ly = -lift;
  part(() => poly([[27, 103 + ly], [30, 62 + ly], [44, 48 + ly], [113, 48 + ly], [126, 62 + ly], [129, 103 + ly]], (x, y) => {
    if (y < 61 + ly) return bayer(x, y) < 0.14 ? C.K : (y + Math.round(2 * Math.sin(x / 13))) % 5 === 0 ? C.K : C.W;
    const g = (y - ly + Math.round(4 * Math.sin(x / 17) + 2 * Math.sin(x / 6))) % 9;
    return g === 0 ? C.K : bayer(x, y) < (y > 92 + ly ? 0.85 : 0.5 + (x - 78) / 260) ? C.K : C.W;
  }), C.K, 3);
  line(31, 61 + ly, 125, 61 + ly, C.K, 2); line(32, 63 + ly, 124, 63 + ly, C.W, 2);
  line(30, 92 + ly, 126, 92 + ly, C.K, 2);
  arc(51, 76 + ly, 9, 4, 0, 6.3, C.K); arc(51, 76 + ly, 4, 1.5, 0, 6.3, C.K);
  part(() => { rect(66, 34 + ly, 25, 9, C.W); rect(70, 43 + ly, 17, 7, tone(0.7)); }, C.K, 2);
  line(69, 36 + ly, 82, 36 + ly, tone(0.3), 2); line(67, 41 + ly, 89, 41 + ly, tone(0.6), 2);
  part(() => poly([[18, 115], [34, 121], [122, 121], [138, 115], [129, 134], [108, 141], [48, 141], [27, 134]], (x, y) => {
    return bayer(x, y) < (y > 133 ? 0.55 : y > 128 ? 0.25 : 0) + Math.max(0, (x - 100) / 80) ? C.K : C.W;
  }), C.K, 3);
  arc(78, 122, 46, 9, 0.6, 2.54, C.K);
  path([[37, 126], [62, 129]], tone(0.3));
  if (lift > 14) star(56, 96, 13 * pulse(t, 17, 22, 25, 30), C.W, C.K);
  star(133, 37, 11 * pulse(t, 24, 29, 31, 38), C.W, C.K);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return wooden_butter_dish_mono;
},
function(){
const prism_beam_split_mono = (() => {
  // 七色に分かれるプリズム光　12fps・24コマ
  const N = 158;
  const PAL = {"K":"#10101a","W":"#fffffb"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = C.W, edge = C.K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }
  // 白黒の網点とかけ線
  function tone(n) { return (x, y) => bayer(x, y) < n ? C.K : C.W; }
  function hatch(gap, dx, dy, w = 1) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? C.K : C.W);
  }
  function orb(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, -0.5 * u - 0.6 * v + 0.62 * z));
      return bayer(x, y) < hi - (hi - lo) * l * 1.25 ? C.K : C.W;
    };
  }
  function roll(x0, x1, lo, hi) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return bayer(x, y) < lo + (hi - lo) * Math.min(1, Math.abs(u + 0.4) * 0.8) ? C.K : C.W;
    };
  }
  function grain(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const art = (t) => {
  const marks = [C.K, tone(0.2), hatch(5, 1, 1, 2), C.W, tone(0.55), hatch(4, 0, 1, 2), tone(0.82)];
  for (let i = 0; i < 7; i++) {
    const y = 21 + i * 16;
    part(() => poly([[90, 69 + i * 2], [141, y], [141, y + 11], [90, 72 + i * 2]], (x, yy) => {
      const q = (x + i * 6 - t * 2 + 96) % 24;
      return q < 4 ? C.W : q === 4 ? C.K : typeof marks[i] === "function" ? marks[i](x, yy) : marks[i];
    }), C.K, 2);
  }
  part(() => line(17, 99, 63, 76, C.W, 9), C.K, 2);
  for (let i = 0; i < 4; i++) {
    const q = ((t + i * 6) % 24) / 24;
    const x = 19 + q * 40, y = 98 - q * 20;
    line(x, y, x + 4, y - 2, C.K, 3);
  }
  part(() => poly([[76, 30], [115, 111], [38, 111]], (x, y) => bayer(x, y) < Math.max(0, (y - 92) / 80) ? C.K : C.W), C.K, 3);
  poly([[78, 40], [108, 104], [78, 89]], tone(0.22));
  poly([[108, 104], [78, 89], [45, 106]], hatch(4, 1, -1));
  path([[76, 34], [78, 89], [43, 108]], C.K, 2); line(78, 89, 112, 108, C.K, 2);
  path([[76, 39], [46, 104]], C.K);
  path([[70, 53], [52, 92]], C.K); path([[68, 49], [56, 75]], C.W, 3);
  part(() => line(63, 76, 92, 73, C.W, 6), C.K, 1);
  line(64, 82, 94, 79, tone(0.5), 2);
  star(94, 76, 9 + 6 * pulse(t % 12, 0, 4, 6, 12), C.W, C.K);
  star(32, 40, 10 * pulse(t, 4, 8, 10, 15), C.W, C.K);
  star(62, 130, 10 * pulse(t, 14, 18, 20, 24), C.W, C.K);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 24) + 24) % 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return prism_beam_split_mono;
}
]);
