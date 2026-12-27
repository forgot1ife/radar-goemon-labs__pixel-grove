window.pixelBatch("6001-mono",[
function(){
const dimpled_smile_mono = (() => {
  // えくぼの笑顔　12fps・48コマ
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
  const s = pulse(t, 4, 14, 32, 44), lift = Math.round(7 * s);
  part(() => oval(78, 81, 60, 55, (x, y) => {
    const u = (x - 78) / 60, v = (y - 81) / 55, r = u * u + v * v;
    const dark = Math.max(0, r - 0.45) * 1.2 * Math.max(0, u * 0.7 + v * 0.8 + 0.25);
    return bayer(x, y) < dark ? C.K : C.W;
  }), C.K, 3);
  arc(78, 81, 52, 47, 3.5, 4.3, C.K);
  for (const cx of [38, 118]) {
    for (let i = -3; i <= 3; i++) {
      const x = cx + i * 5;
      line(x + 3, 68 - lift + Math.abs(i), x - 3, 80 - lift - Math.abs(i), C.K, i % 2 ? 1 : 2);
    }
  }
  path([[76, 47], [72, 56], [70, 62], [74, 65], [79, 63], [84, 65], [88, 61]], C.K, 2);
  line(81, 50, 82, 57, C.K);
  const top = [], bot = [];
  for (let i = 0; i <= 24; i++) {
    const u = i / 12 - 1, k = 1 - u * u;
    top.push([78 + u * 36, 82 - lift + k * 9]);
    bot.push([78 + u * 36, 82 - lift + k * (31 + 5 * s)]);
  }
  part(() => {
    poly(top.concat(bot.slice().reverse()), C.K);
    const mid = top.slice(3, 22);
    poly(mid.concat(mid.slice().reverse().map(q => [q[0], q[1] + 8])), C.W);
    oval(78, 105 - lift + 3 * s, 15, 5, (x, y) => bayer(x, y) < 0.3 ? C.K : C.W);
  }, C.K, 2);
  for (let i = 5; i <= 19; i += 3) line(top[i][0], top[i][1] + 1, top[i][0], top[i][1] + 7, C.K);
  line(78, 103 - lift + 3 * s, 78, 108 - lift + 3 * s, C.K);
  arc(78, 101, 23, 19, 1.1, 2.05, C.K, 2);
  path([[68, 126], [74, 128], [82, 128], [88, 126]], C.K);
  const r = 7 + 5 * s;
  arc(43, 85 - lift, r, r + 3, 2.25, 3.95, C.K, 3);
  arc(113, 85 - lift, r, r + 3, -0.8, 0.9, C.K, 3);
  if (s > 0.4) {
    for (let i = 0; i < 3; i++) {
      line(30 - i * 3, 80 - lift + i * 7, 33 - i * 3, 81 - lift + i * 7, C.K, 2);
      line(126 + i * 3, 80 - lift + i * 7, 123 + i * 3, 81 - lift + i * 7, C.K, 2);
    }
  }
  star(128, 32, 13 * pulse(t, 12, 17, 22, 30), C.W, C.K);
  star(27, 36, 10 * pulse(t, 22, 27, 31, 40), C.W, C.K);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return dimpled_smile_mono;
},
function(){
const dialysis_catheter_bag_mono = (() => {
  // 腹膜透析パック　12fps・48コマ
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
  const lv = t < 40 ? t / 40 : 1 - (t - 40) / 8;
  const top = 36 + Math.round(24 * lv);
  part(() => poly([[61, 13], [85, 13], [88, 24], [58, 24]], C.W), C.K, 2);
  oval(73, 18, 6, 3, C.K);
  part(() => oval(73, 58, 39, 39, C.W), C.K, 3);
  arc(73, 58, 35, 35, 0, 6.3, C.K);
  oval(73, 58, 33, 33, (x, y) => {
    const s = top + Math.round(3 * Math.sin(x / 8 + t * Math.PI / 8));
    if (y < s) return 0;
    if (y < s + 2) return C.K;
    if (y < s + 4) return C.W;
    const d = Math.hypot(x - 60, y - 48) / 66;
    return bayer(x, y) < d * 0.55 ? C.K : C.W;
  });
  arc(73, 58, 28, 28, 3.35, 4.55, C.K, 5);
  arc(73, 58, 28, 28, 3.45, 4.45, C.W, 3);
  arc(73, 58, 29, 29, 0.25, 0.85, C.W, 2);
  for (let y = 40, i = 0; y <= 76; y += 6, i++) {
    rect(i % 2 ? 96 : 92, y, i % 2 ? 6 : 10, 3, C.W);
    line(i % 2 ? 96 : 92, y + 1, 101, y + 1, C.K);
  }
  part(() => rect(64, 100, 19, 8, C.W), C.K, 2);
  for (let x = 66; x < 82; x += 3) line(x, 101, x, 106, C.K);
  part(() => path([[73, 130], [73, 138], [104, 138], [119, 128], [124, 112]], C.W, 4), C.K, 2);
  part(() => rect(62, 109, 23, 21, C.W), C.K, 2);
  oval(73, 128, 10, 1, C.K);
  rect(63, 122, 21, 7, tone(0.45)); line(63, 122, 83, 122, C.K);
  line(66, 112, 66, 119, C.K); line(68, 112, 68, 115, C.K);
  rect(72, 109, 3, 3, C.K);
  const f = t % 16;
  if (f < 10) {
    const y = 114 + Math.floor(f * f / 14);
    if (y < 123) { oval(73, y, 2, 3, C.K); line(73, y - 5, 73, y - 3, C.K); px(72, y - 1, C.W); }
  } else {
    arc(73, 122, 3 + (f - 10), 1 + (f - 10) / 4, Math.PI, Math.PI * 2, C.K);
  }
  part(() => rect(108, 111, 22, 13, tone(0.7)), C.K, 2);
  line(111, 114, 126, 114, C.W, 2);
  part(() => { rect(119, 92, 12, 15, roll(119, 131, 0, 0.6)); rect(117, 86, 16, 6, C.W); rect(122, 106, 5, 5, C.W); }, C.K, 2);
  for (let y = 95; y < 106; y += 3) line(120, y, 129, y, C.K);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return dialysis_catheter_bag_mono;
},
function(){
const electric_skillet_pan_mono = (() => {
  // ふた付き電気グリル鍋　12fps・24コマ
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
  part(() => { rect(17, 85, 16, 11, C.K); rect(123, 85, 16, 11, C.K); rect(42, 126, 15, 9, C.K); rect(99, 126, 15, 9, C.K); }, C.K, 2);
  line(19, 87, 28, 87, C.W, 2); line(127, 87, 136, 87, C.W, 2);
  part(() => oval(78, 76, 52, 45, (x, y) => y <= 77 ? C.W : 0), C.K, 3);
  const bob = i => Math.round(3.5 * wave(t, 12, i * 1.7));
  part(() => { const b = bob(0); oval(47, 68 + b, 9, 8, hatch(3, 1, 1)); oval(58, 64 + b, 9, 9, tone(0.55)); oval(55, 72 + b, 10, 7, tone(0.7)); rect(52, 72 + b, 6, 9, C.W); }, C.K, 2);
  part(() => { const b = bob(1); poly([[68, 61 + b], [83, 58 + b], [90, 63 + b], [75, 66 + b]], C.W); poly([[68, 61 + b], [75, 66 + b], [75, 80 + b], [68, 75 + b]], tone(0.25)); poly([[75, 66 + b], [90, 63 + b], [90, 77 + b], [75, 80 + b]], hatch(4, 0, 1)); }, C.K, 2);
  part(() => oval(101, 69 + bob(2), 13, 8, tone(0.4)), C.K, 2);
  arc(101, 69 + bob(2), 8, 5, 0, 6.3, C.K); arc(101, 69 + bob(2), 3, 2, 0, 6.3, C.K);
  part(() => { const b = bob(3); oval(89, 74 + b, 9, 6, (x, y) => y < 75 + b ? hatch(3, 1, -1)(x, y) : 0); rect(86, 74 + b, 6, 6, C.W); }, C.K, 2);
  for (let i = 0; i < 3; i++) {
    const h = (t + i * 8) % 24, x = 55 + i * 23, y = 62 - h * 1.3;
    part(() => path([[x, y], [x + 4, y - 4], [x, y - 8], [x + 3, y - 12]], C.W, 3), C.K, 1);
  }
  arc(78, 76, 45, 38, 3.4, 4.35, C.K, 4); arc(78, 76, 45, 38, 3.45, 4.3, C.W, 2);
  arc(78, 76, 45, 38, 5.45, 6.05, C.K, 2);
  part(() => { rect(69, 22, 19, 9, C.K); rect(73, 30, 11, 4, C.W); }, C.K, 2);
  line(72, 24, 83, 24, C.W, 2);
  part(() => poly([[30, 82], [126, 82], [121, 114], [108, 127], [48, 127], [35, 114]], (x, y) => {
    const u = (x - 78) / 48;
    return bayer(x, y) < 0.5 + 0.45 * Math.max(0, u) + (y > 114 ? 0.25 : 0) - (u > -0.82 && u < -0.6 ? 0.45 : 0) ? C.K : C.W;
  }), C.K, 3);
  part(() => rect(27, 78, 103, 7, C.W), C.K, 2);
  line(29, 82, 127, 82, tone(0.5), 2);
  arc(78, 110, 46, 12, 0.5, 2.64, C.W, 2);
  part(() => oval(78, 102, 12, 12, orb(78, 102, 12, 12, 0, 0.6)), C.K, 2);
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * (0.8 + i * 0.233);
    line(78 + Math.cos(a) * 15, 102 + Math.sin(a) * 15, 78 + Math.cos(a) * 17, 102 + Math.sin(a) * 17, C.W);
  }
  line(78, 94, 78, 102, C.K, 3);
  part(() => oval(101, 101, 4, 4, t % 12 < 8 ? C.W : C.K), C.W, 1);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 24) + 24) % 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return electric_skillet_pan_mono;
},
function(){
const hopscotch_stone_mono = (() => {
  // 石けりの平たい石　12fps・48コマ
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
  const h = t % 24, u = h / 24;
  part(() => poly([[27, 101], [129, 101], [142, 140], [14, 140]], (x, y) => grain(x, y) < 0.22 ? C.K : grain(y, x) < 0.05 ? C.K : C.W), C.K, 2);
  const chalk = pts => { path(pts, C.K, 6); path(pts, C.W, 3); };
  chalk([[33, 106], [123, 106], [132, 135], [24, 135], [33, 106]]);
  chalk([[78, 106], [78, 135]]);
  path([[49, 118], [53, 115], [53, 127]], C.K, 2);
  path([[100, 118], [103, 115], [107, 116], [108, 119], [100, 127], [109, 127]], C.K, 2);
  const x = t < 24 ? 49 + 58 * u : 107 - 58 * u;
  const y = 111 - 4 * u * (1 - u) * 66;
  oval(x, 122, 19 - 8 * Math.sin(Math.PI * u), 4, tone(0.7));
  const q = h < 3 ? 3 : 0;
  part(() => oval(x, y + q, 23 + q, 13 - q, orb(x, y + q, 24, 14, 0, 0.55)), C.K, 3);
  arc(x, y + q, 18 + q, 8 - q, 0.35, 1.9, C.K);
  line(x - 9, y + 3, x - 1, y + 6, C.K); line(x - 1, y + 6, x + 6, y + 4, C.K);
  for (const [a, b] of [[8, -3], [11, 2], [-12, 1], [3, -6], [14, -1]]) px(x + a, y + b, C.K);
  arc(x, y + q, 16, 8, 3.6, 4.7, C.W, 2);
  if (h < 10) {
    const lx = t < 24 ? 49 : 107;
    for (const k of [-1, 1]) {
      for (const [ox, oy] of [[0, 112], [4, 117], [2, 106], [7, 110], [-2, 121], [6, 123]]) rect(lx + k * Math.round(25 + ox + h * 0.4), Math.round(oy - h * 1.4), 2, 2, C.K);
      line(lx + k * 27, 103 - h, lx + k * (31 + h * 0.3), 98 - h, C.K, 2);
    }
  }
  if (h > 2 && h < 13) {
    const k = t < 24 ? -1 : 1;
    for (const o of [-6, 2, 9]) line(x + k * 27, y + o, x + k * 34, y + o + 3, C.K, 2);
  }
  star(t < 24 ? 122 : 34, 34, 11 * pulse(h, 8, 11, 13, 18), C.W, C.K);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return hopscotch_stone_mono;
},
function(){
const fountain_pen_cleaner_mono = (() => {
  // 万年筆の洗浄スポイト　12fps・24コマ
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
  const s = pulse(t, 2, 8, 12, 20);
  const rx = 28 - 2 * s, ry = 25 - 5 * s;
  part(() => oval(43, 42, rx, ry, orb(43, 42, rx, ry, 0.35, 1)), C.K, 3);
  arc(43, 42, rx - 6, ry - 6, 3.5, 4.5, C.W, 4);
  oval(52, 33, 2, 2, C.W);
  if (s > 0.4) { arc(43, 42, rx + 7, ry + 9, 3.6, 4.4, C.K, 2); arc(43, 42, rx + 7, ry + 9, 1.8, 2.6, C.K, 2); }
  part(() => line(58, 58, 77, 76, C.W, 17), C.K, 2);
  line(60, 63, 71, 74, C.K); line(65, 56, 79, 70, C.K);
  const fill = 1 + 0.9 * s;
  line(63, 62, 63 + 7 * fill, 62 + 7 * fill, tone(0.45), 5);
  part(() => line(80, 79, 99, 97, C.K, 21), C.K, 3);
  line(84, 77, 101, 93, C.W, 3); line(88, 74, 92, 78, C.W, 2);
  for (let i = 0; i < 4; i++) line(78 + i * 3, 93 + i * 3, 83 + i * 3, 88 + i * 3, C.W);
  part(() => line(74, 85, 87, 72, C.W, 7), C.K, 2);
  line(76, 85, 87, 74, hatch(3, 1, 0));
  part(() => poly([[93, 107], [107, 93], [117, 103], [128, 128], [103, 117]], (x, y) => (x - y) > 0 ? tone(0.3)(x, y) : C.W), C.K, 3);
  line(108, 108, 126, 126, C.K, 2);
  oval(106, 106, 3, 3, C.K);
  arc(105, 105, 9, 9, -0.2, 1.8, C.K);
  path([[99, 109], [106, 116], [118, 123]], C.K); path([[109, 99], [116, 106], [123, 118]], C.K);
  if (s > 0.3) {
    part(() => path([[129, 130], [132, 133 + 3 * s], [132, 139]], C.W, 3), C.K, 2);
    part(() => path([[125, 133], [123, 137 + 2 * s]], C.W, 2), C.K, 2);
  }
  if (t >= 7 && t < 22) {
    const y = 126 + ((t - 7) % 7) * 2;
    part(() => { oval(115, y, 3, 4, C.W); line(115, y - 7, 115, y - 3, C.W, 2); }, C.K, 2);
    px(114, y - 1, C.K); px(115, y + 2, C.K);
  }
  const w = 14 + 7 * pulse(t, 8, 14, 18, 24);
  part(() => oval(121, 141, w, 3, C.W), C.K, 2);
  arc(121, 141, w - 6, 1, 0, Math.PI, C.K);
  star(133, 91, 10 * pulse(t, 13, 17, 19, 23), C.W, C.K);
  star(21, 90, 8 * pulse(t, 2, 6, 8, 12), C.W, C.K);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 24) + 24) % 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fountain_pen_cleaner_mono;
},
function(){
const folding_screen_wood_mono = (() => {
  // 格子の木製パーティション　12fps・48コマ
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
  const s = Math.round(9 + 6 * wave(t, 48));
  const w = 41 - Math.round(s / 2);
  const x0 = 78 - Math.round(w * 1.5);
  for (let k = 0; k < 3; k++) {
    const xa = x0 + k * w, xb = xa + w - 1;
    const la = k === 1 ? 0 : s, lb = k === 1 ? s : 0;
    const dark = k === 1 ? 0.82 : 0.6;
    part(() => poly([[xa, 22 + la], [xb, 22 + lb], [xb, 132 - lb], [xa, 132 - la]], (x, y) => {
      const u = (x - xa) / (w - 1), top = 22 + la + (lb - la) * u, bot = 132 - la - (lb - la) * u;
      const v = (y - top) / (bot - top);
      const wood = bayer(x, y) < dark - (((x * 3 + Math.round(3 * Math.sin(y / 9))) % 11 === 0) ? -0.4 : 0) ? C.K : C.W;
      if (u < 0.11 || u > 0.89 || v < 0.055 || v > 0.945) return (u < 0.03 || (u > 0.89 && u < 0.92)) ? C.W : wood;
      if (u < 0.15 || u > 0.85 || v < 0.075 || v > 0.925) return C.K;
      const bar = (x - xa) % 9, rung = Math.floor(v * 84) % 12;
      if (bar < 3 || rung < 3) return bar === 0 || rung === 0 ? C.W : C.K;
      const g = Math.sin((x + y * 0.6) / 14 - t * Math.PI / 12);
      return g > 0.2 ? C.W : bayer(x, y) < (g > -0.6 ? 0.14 : 0.32) ? C.K : C.W;
    }), C.K, 3);
    part(() => { rect(xa + 2, 134 - la, 7, 7, C.K); rect(xb - 8, 134 - lb, 7, 7, C.K); }, C.K, 1);
  }
  for (let j = 1; j <= 2; j++) {
    const x = x0 + j * w - 4;
    part(() => { rect(x, 38 + s, 7, 12, C.W); rect(x, 101 - s, 7, 12, C.W); }, C.K, 2);
    for (const y of [38 + s, 101 - s]) { line(x + 3, y + 1, x + 3, y + 10, C.K); px(x + 1, y + 2, C.K); px(x + 5, y + 9, C.K); }
  }
  star(Math.round(x0 + w * 1.5) + 8, 14, 9 * pulse(t, 8, 14, 18, 26), C.W, C.K);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return folding_screen_wood_mono;
},
function(){
const spectrometer_flame_mono = (() => {
  // 炎光光度計の実験　12fps・48コマ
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
  const k = Math.floor(t / 12);
  const texture = [hatch(5, 1, 0, 2), (x, y) => (x % 5 < 2 && y % 5 < 2 ? C.K : C.W), hatch(5, 1, 0, 2), hatch(5, 1, 1, 2)][k];
  const f = [0, 5, 2, 7][t % 4], sway = Math.round(3 * wave(t, 12));
  part(() => path([[55, 122], [68, 134], [84, 141], [104, 138], [126, 141]], C.K, 7), C.K, 1);
  path([[58, 121], [70, 132], [85, 138], [104, 135], [125, 138]], C.W);
  part(() => oval(45, 132, 26, 9, tone(0.55)), C.K, 3);
  oval(43, 129, 19, 5, C.W); arc(43, 129, 19, 5, 0, 6.3, C.K);
  part(() => rect(37, 86, 17, 43, roll(37, 54, 0, 0.9)), C.K, 3);
  part(() => rect(33, 104, 25, 11, roll(33, 58, 0.1, 0.85)), C.K, 2);
  for (let x = 36; x < 57; x += 4) line(x, 106, x, 113, C.K);
  oval(45, 109, 3, 3, C.K);
  part(() => rect(34, 82, 23, 5, C.W), C.K, 2);
  part(() => poly([[36, 81], [28, 64], [31, 45], [39, 34], [45 + sway, 17 + f], [50, 36], [57, 44], [63, 62], [55, 81]], texture), C.K, 3);
  poly([[39, 80], [35, 65], [40, 52], [45 + sway, 38 + f], [52, 53], [56, 66], [52, 80]], C.W);
  path([[39, 80], [35, 65], [40, 52], [45 + sway, 38 + f], [52, 53], [56, 66], [52, 80]], C.K, 2);
  poly([[42, 80], [40, 70], [45 + sway, 58 + f], [51, 70], [49, 80]], k % 2 ? tone(0.7) : tone(0.3));
  part(() => { path([[88, 42], [55, 64]], C.W, 3); arc(49, 68, 7, 7, 0, 6.3, C.W, 3); }, C.K, 2);
  part(() => line(87, 43, 105, 31, C.K, 9), C.K, 2);
  line(90, 38, 102, 30, C.W, 2);
  for (let i = 0; i < 5; i++) {
    const q = ((t % 8) / 8 + i) / 5;
    part(() => rect(Math.round(62 + q * 34), Math.round(73 + q * 20), 4, 3, C.W), C.K, 2);
  }
  const marks = [C.K, hatch(4, 1, 1, 2), tone(0.5), hatch(4, 1, -1, 2), C.W];
  for (let i = 0; i < 5; i++) {
    const on = (t + 24 - i * 2) % 12 < 3;
    part(() => poly([[111, 99 + i * 2], [143, 70 + i * 14], [143, 78 + i * 14], [111, 101 + i * 2]], on ? C.W : marks[i]), C.K, 2);
  }
  part(() => poly([[81, 117], [103, 73], [125, 117]], C.W), C.K, 3);
  poly([[105, 80], [121, 113], [105, 103]], tone(0.3));
  path([[103, 76], [105, 103], [84, 115]], C.K); line(105, 103, 122, 115, C.K);
  line(99, 87, 89, 108, C.K, 2);
  star(123, 52, 9 * pulse(t % 12, 2, 5, 6, 10), C.W, C.K);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return spectrometer_flame_mono;
},
function(){
const label_printer_roll_mono = (() => {
  // ロール感熱ラベル機　12fps・24コマ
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
  part(() => poly([[29, 73], [127, 73], [137, 85], [137, 127], [128, 137], [28, 137], [19, 127], [19, 85]], (x, y) => {
    if (y > 128) return bayer(x, y) < 0.7 ? C.K : C.W;
    const u = (x - 78) / 60;
    return bayer(x, y) < Math.max(0, u - 0.45) * 1.3 + (y > 118 ? 0.3 : 0) + (y < 84 ? 0 : 0.04) ? C.K : C.W;
  }), C.K, 3);
  path([[21, 87], [30, 84], [126, 84], [135, 87]], C.K);
  line(30, 139, 44, 139, C.K, 3); line(112, 139, 126, 139, C.K, 3);
  for (let i = 0; i < 5; i++) line(125, 92 + i * 6, 134, 92 + i * 6, C.K, 2);
  part(() => rect(41, 69, 74, 9, C.K), C.K, 2);
  line(44, 76, 111, 76, C.W);
  part(() => poly([[53, 20], [60, 13], [91, 13], [104, 18], [103, 73], [53, 73]], C.W), C.K, 2);
  path([[55, 20], [70, 17], [101, 20]], C.K);
  poly([[96, 22], [103, 20], [102, 72], [96, 72]], tone(0.2));
  const bars = [[0, 2], [4, 1], [6, 3], [11, 1], [14, 2], [18, 1], [21, 3], [26, 1], [28, 2], [33, 2]];
  for (let y = 23; y < 72; y++) {
    const ph = (y + t) % 24;
    if (ph >= 3 && ph <= 16) for (const [a, w] of bars) rect(58 + a, y, w, 1, C.K);
    if (ph >= 18 && ph <= 19) for (let x = 59; x < 93; x += 4) if ((x + y) % 3) px(x, y, C.K);
    if (ph === 23) for (let x = 55; x < 102; x += 6) rect(x, y, 3, 1, C.K);
  }
  line(43, 79, 113, 79, C.K, 2);
  part(() => rect(37, 96, 52, 20, hatch(4, 1, 1)), C.K, 3);
  rect(40, 99, 46, 14, C.W);
  for (let i = 0; i < 4; i++) rect(44 + i * 10, 102, 7, 8, (t >> 2) % 4 >= i ? C.K : tone(0.25));
  part(() => oval(108, 98, 5, 5, t % 12 < 6 ? C.W : C.K), C.K, 2);
  if (t % 12 < 6) { line(108, 89, 108, 91, C.K, 2); line(116, 92, 118, 90, C.K, 2); px(106, 96, C.K); }
  part(() => oval(108, 115, 9, 6, orb(108, 115, 9, 6, 0.1, 0.8)), C.K, 2);
  line(38, 124, 70, 124, C.K); line(38, 128, 58, 128, C.K);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 24) + 24) % 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return label_printer_roll_mono;
},
function(){
const bike_repair_stand_mono = (() => {
  // 街角の自転車空気入れ柱　12fps・24コマ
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
  const press = pulse(t, 2, 10, 13, 22), push = Math.round(18 * press);
  part(() => oval(68, 134, 40, 8, tone(0.5)), C.K, 3);
  oval(66, 131, 30, 4, C.W); arc(66, 131, 30, 4, 0, 6.3, C.K);
  for (const x of [42, 92]) { oval(x, 134, 3, 2, C.K); px(x - 1, 133, C.W); }
  part(() => rect(61, 46, 19, 85, roll(61, 79, 0, 0.92)), C.K, 3);
  for (const y of [75, 119]) { part(() => rect(56, y, 29, 8, roll(56, 84, 0, 0.75)), C.K, 2); px(60, y + 3, C.K); px(79, y + 3, C.K); }
  part(() => oval(71, 34, 22, 22, roll(49, 93, 0, 0.7)), C.K, 3);
  oval(71, 34, 17, 17, C.W); arc(71, 34, 17, 17, 0, 6.3, C.K, 2);
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * (0.8 + i * 0.14);
    line(71 + Math.cos(a) * (i % 5 ? 13 : 11), 34 + Math.sin(a) * (i % 5 ? 13 : 11), 71 + Math.cos(a) * 15, 34 + Math.sin(a) * 15, C.K);
  }
  arc(71, 34, 14, 14, -0.45, 0.35, C.K, 3);
  const na = Math.PI * (1.05 + 0.95 * press + 0.05 * wave(t, 6) * press);
  line(71, 34, 71 + Math.cos(na) * 12, 34 + Math.sin(na) * 12, C.K, 2);
  oval(71, 34, 3, 3, C.K); px(70, 33, C.W);
  part(() => rect(107, 45 + push, 6, 42 - push, roll(107, 112, 0, 0.6)), C.K, 2);
  part(() => rect(95, 40 + push, 31, 8, C.K), C.K, 2);
  line(97, 42 + push, 123, 42 + push, C.W);
  for (const x of [97, 119]) for (let i = 0; i < 6; i += 2) line(x + i, 44 + push, x + i, 46 + push, C.W);
  part(() => rect(102, 85, 17, 46, roll(102, 118, 0, 0.9)), C.K, 3);
  part(() => { rect(98, 82, 25, 7, C.W); rect(94, 129, 33, 7, tone(0.6)); }, C.K, 2);
  const hose = [[116, 126], [128, 132], [137, 121], [134, 103], [126 + 2 * press, 91], [132, 76]];
  part(() => path(hose, C.K, 6), C.W, 2);
  path([[121, 128], [128, 130], [135, 119], [132, 104]], C.W);
  part(() => { rect(128, 63, 10, 13, C.W); rect(131, 57, 4, 6, C.K); }, C.K, 2);
  line(129, 67, 136, 67, C.K); line(129, 71, 136, 71, C.K);
  for (let i = 0; i <= 8; i++) {
    const q = i / 8, sw = wave(t, 24) * q * 3;
    const x = Math.round(57 - 26 * q + sw), y = Math.round(62 + 28 * q);
    part(() => { oval(x, y, i % 2 ? 3 : 2, i % 2 ? 2 : 3, C.W); }, C.K, 2);
    px(x, y, C.K);
  }
  const sw = Math.round(3 * wave(t, 24));
  part(() => { line(31 + sw, 93, 24 + sw, 115, C.W, 7); oval(23 + sw, 120, 8, 8, C.W); }, C.K, 2);
  poly([[20 + sw, 118], [27 + sw, 118], [23 + sw, 130], [17 + sw, 128]], C.K);
  line(31 + sw, 95, 25 + sw, 113, hatch(3, 0, 1));
  part(() => line(39 + sw, 95, 44 + sw, 116, C.K, 7), C.K, 2);
  line(38 + sw, 97, 42 + sw, 114, C.W);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 24) + 24) % 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bike_repair_stand_mono;
},
function(){
const tea_plantation_mist_mono = (() => {
  // 朝霧の段々茶畑　12fps・48コマ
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
  const inside = (x, y) => {
    const dx = Math.max(0, 38 - x, x - 118), dy = Math.max(0, 43 - y, y - 115);
    return dx * dx + dy * dy <= 529;
  };
  const cols = [];
  for (let x = 0; x < N; x++) {
    cols.push([
      104 + Math.round((x - 78) * 0.14 + 7 * Math.sin(x / 23 + 1)),
      80 + Math.round(11 * Math.sin(x / 20 + 2.6)),
      66 + Math.round(9 * Math.sin(x / 17)),
      Math.round(2 * Math.sin(x / 9)),
      Math.round(4 * Math.abs(Math.sin(x / 6))),
      [[75, 1, 6.5], [101, -1, 5.5]].map(([base, dir, amp]) => [
        Math.sin((x / 78 - dir * t / 48) * Math.PI * 2 + base) * amp,
        base + Math.round(3 * Math.sin((x / 60 + t / 48 * dir) * Math.PI * 2))
      ])
    ]);
  }
  const scene = (x, y) => {
    if (!inside(x, y)) return 0;
    const [near, mid, far, ripple, bump, mist] = cols[x];
    let c = y % 6 === 0 && y < 52 - (x % 13 < 5 ? 3 : 0) ? C.K : C.W;
    const d = Math.hypot(x - 104, y - 46);
    if (d < 19) c = d < 11 ? C.W : d < 13 ? C.K : C.W;
    if (d >= 13 && d < 19 && Math.floor(Math.atan2(y - 46, x - 104) * 7 + 40) % 2) c = C.K;
    if (y >= far) c = y - far < 2 ? C.K : bayer(x, y) < 0.18 ? C.K : ((x + y * 2) % 9 === 0 ? C.K : C.W);
    if (y >= mid) {
      const r = (y - mid + ripple) % 9;
      c = y - mid < 2 || r < 4 ? (grain(x, y) < 0.16 ? C.W : C.K) : (r === 5 && x % 4 < 2 ? C.K : C.W);
    }
    if (y >= near) {
      const r = (y - near + bump) % 13;
      c = y - near < 2 || r >= 7 ? (grain(x, y) < 0.1 ? C.W : C.K) : r < 2 ? C.W : (grain(x, y) < 0.3 ? C.K : C.W);
    }
    if (y >= 132) c = (x + y) % 4 < 2 ? C.K : C.W;
    if (y === 132) c = C.K;
    for (const [half, cy] of mist) {
      if (half > 1.5 && Math.abs(y - cy) <= half) c = y > cy && bayer(x, y) < 0.15 ? C.K : C.W;
      else if (half > 1.5 && Math.abs(y - cy) <= half + 1) c = C.K;
    }
    return c;
  };
  part(() => rect(15, 20, 127, 119, scene), C.K, 3);
  const by = Math.round(2 * wave(t, 48));
  path([[36, 40 + by], [41, 36 + by], [46, 40 + by], [51, 36 + by], [56, 40 + by]], C.K, 2);
  path([[56, 49 - by], [59, 47 - by], [62, 49 - by], [65, 47 - by], [68, 49 - by]], C.K);
  star(32, 57, 7 * pulse(t, 20, 26, 30, 38), C.W, C.K);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tea_plantation_mist_mono;
}
]);
