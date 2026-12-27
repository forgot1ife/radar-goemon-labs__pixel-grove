window.pixelBatch("6001-hi",[
function(){
const dimpled_smile_hi = (() => {
  // えくぼの笑顔　12fps・48コマ
  const N = 164;
  const PAL = {"K":"#251728","W":"#fffefd"};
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
  // 多階調の色帯と粒状ノイズ
  function R(...h) { return h.map(rgb); }
  function grain(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const art = (t) => {
  const s = pulse(t, 4, 14, 32, 44), lift = Math.round(7 * s);
  const skin = R('#d97c72', '#ee9d88', '#f8b9a0', '#ffd0b8', '#ffdfcc', '#ffece0');
  const lip = R('#8c2b45', '#b93f5c', '#e0617a', '#f58a98');
  const cheek = R('#ff829c', '#ff99ad', '#ffb0bb');
  part(() => oval(82, 85, 62, 58, ball(82, 82, 68, 66, skin, 1)), rgb('#8a3f48'), 2);
  for (const cx of [42, 122]) {
    oval(cx, 77 - lift, 15, 10, (x, y) => {
      const q = Math.hypot((x - cx) / 15, (y - 77 + lift) / 10);
      return q < 0.55 ? cheek[0] : bayer(x, y) > (q - 0.55) * 2.2 ? cheek[1] : 0;
    });
    oval(cx - 4, 73 - lift, 4, 2, rgb('#ffd3da'));
  }
  path([[79, 49], [76, 60], [73, 66], [77, 70]], skin[1], 2);
  arc(83, 66, 9, 7, 0.4, 2.6, skin[1], 3);
  oval(85, 62, 2, 4, skin[5]);
  px(75, 70, lip[1]); px(91, 70, lip[1]); rect(76, 70, 3, 2, skin[0]); rect(88, 70, 3, 2, skin[0]);
  const top = [], bot = [];
  for (let i = 0; i <= 32; i++) {
    const u = i / 16 - 1, k = 1 - u * u;
    top.push([82 + u * 38, 86 - lift + k * 9 - Math.max(0, 0.16 - Math.abs(Math.abs(u) - 0.22)) * 18]);
    bot.push([82 + u * 38, 86 - lift + k * (32 + 5 * s)]);
  }
  part(() => poly(top.concat(bot.slice().reverse()), vgrad(86 - lift, 122, R('#4a0f2a', '#6e1a3a', '#8c2448'), 1)), lip[0], 3);
  const inner = top.slice(4, 29);
  poly(inner.concat(inner.slice().reverse().map(q => [q[0], q[1] + 9])), (x, y) => y - (top[16][1]) > 6 ? rgb('#dcd8ea') : rgb('#fffefd'));
  for (let i = 7; i <= 25; i += 3) line(top[i][0], top[i][1] + 2, top[i][0], top[i][1] + 8, rgb('#d5cfe0'));
  const ty = 110 - lift + 3 * s;
  oval(82, ty, 17, 6, ball(82, ty, 20, 9, R('#c23a5e', '#e8567a', '#ff6f8b', '#ff96a8'), 1));
  line(82, ty - 4, 82, ty + 3, rgb('#d24468'));
  path(bot.slice(3, 30).map(q => [q[0], q[1] + 3]), lip[2], 3);
  path(bot.slice(10, 23).map(q => [q[0], q[1] + 3]), lip[3], 1);
  arc(82, 108 - lift, 22, 22 + 3 * s, 1.15, 1.95, skin[1], 2);
  const r = 7 + 5 * s;
  for (const [cx, a0, a1, k] of [[45, 2.2, 4.0, 1], [119, -0.85, 0.95, -1]]) {
    arc(cx, 89 - lift, r, r + 3, a0, a1, skin[1], 4);
    arc(cx + k, 89 - lift, r - 1, r + 2, a0 + 0.2, a1 - 0.2, lip[2], 2);
    if (s > 0.4) arc(cx - k * 4, 89 - lift, r, r + 3, a0 + 0.35, a1 - 0.35, skin[5], 2);
  }
  const gold = rgb('#ffe45c'), edge = rgb('#b9701c');
  star(135, 35, 13 * pulse(t, 12, 17, 22, 30), gold, edge);
  star(28, 39, 10 * pulse(t, 22, 27, 31, 40), gold, edge);
  star(145, 52, 5 * pulse(t, 16, 21, 24, 32), rgb('#fff7c2'), edge);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return dimpled_smile_hi;
},
function(){
const dialysis_catheter_bag_hi = (() => {
  // 腹膜透析パック　12fps・48コマ
  const N = 164;
  const PAL = {"K":"#251728","W":"#fffefd"};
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
  // 多階調の色帯と粒状ノイズ
  function R(...h) { return h.map(rgb); }
  function grain(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const art = (t) => {
  const lv = t < 40 ? t / 40 : 1 - (t - 40) / 8;
  const top = 38 + Math.round(26 * lv);
  const film = R('#b7d3e6', '#cfe4f1', '#e2f1f9', '#f1f9fd');
  const water = R('#3f8fca', '#5aa9d9', '#74bfe8', '#8fd0f2', '#b2e2f9');
  const metal = R('#6f7490', '#8d92a8', '#aeb3c6', '#c7cbd9', '#e8eaf2');
  const line0 = rgb('#3d5a7c');
  part(() => poly([[64, 14], [90, 14], [93, 27], [61, 27]], film[1]), line0, 2);
  oval(77, 19, 7, 3, line0); oval(77, 19, 5, 1, film[0]);
  part(() => oval(77, 61, 41, 41, ball(77, 58, 50, 50, film, 1)), line0, 2);
  arc(77, 61, 37, 37, 0, 6.3, film[0], 1);
  oval(77, 61, 35, 35, (x, y) => {
    const s = top + Math.round(3 * Math.sin(x / 8 + t * Math.PI / 8));
    if (y < s) return 0;
    if (y < s + 2) return rgb('#eefaff');
    if (y < s + 4) return water[4];
    return ball(70, 56, 46, 46, water, 1)(x, y);
  });
  for (let i = 0; i < 6; i++) {
    const bx = 56 + (i * 17) % 44, by = 92 - ((t + i * 8) % 48) * 0.5;
    if (by > top + 8 && Math.hypot(bx - 77, by - 61) < 30) { oval(bx, by, 2, 2, water[4]); px(bx - 1, by - 1, rgb('#ffffff')); }
  }
  arc(77, 61, 32, 32, 3.35, 4.5, rgb('#ffffff'), 4);
  arc(77, 61, 32, 32, 4.65, 4.85, rgb('#ffffff'), 3);
  arc(77, 61, 33, 33, 0.3, 0.9, film[3], 2);
  for (let y = 42, i = 0; y <= 80; y += 5, i++) line(i % 2 ? 101 : 97, y, 105, y, line0);
  part(() => rect(68, 104, 19, 8, tube(68, 87, metal, 1)), line0, 2);
  for (let x = 71; x < 85; x += 4) line(x, 105, x, 110, metal[1]);
  part(() => path([[77, 136], [77, 144], [109, 144], [125, 134], [130, 118]], metal[3], 4), line0, 1);
  path([[76, 137], [76, 143], [108, 143], [123, 133], [128, 119]], metal[4], 1);
  part(() => rect(65, 114, 25, 23, film[2]), line0, 2);
  rect(65, 112, 25, 3, metal[2]); rect(65, 136, 25, 3, metal[2]);
  rect(66, 128, 23, 8, tube(66, 89, water, 1)); line(66, 128, 88, 128, film[3]);
  rect(68, 116, 3, 11, rgb('#ffffff')); rect(85, 118, 2, 8, film[3]);
  rect(76, 114, 3, 4, metal[1]);
  const f = t % 16, drop = rgb('#3f7fd0');
  if (f < 10) {
    const y = 120 + Math.floor(f * f / 14);
    if (y < 129) { oval(77, y, 2, 3, drop); line(77, y - 4, 77, y - 3, drop); px(76, y - 1, film[3]); }
  } else {
    arc(77, 128, 3 + (f - 10) * 1.2, 1 + (f - 10) / 4, Math.PI, Math.PI * 2, water[4]);
  }
  part(() => rect(114, 117, 22, 13, tube(114, 136, R('#1f4f94', '#2f66b8', '#3f7fd0', '#6fa6ea', '#a9cdf8'), 1)), rgb('#1a2f5c'), 2);
  line(117, 120, 132, 120, rgb('#a9cdf8')); line(124, 117, 124, 129, rgb('#1f4f94'));
  part(() => {
    rect(125, 99, 12, 15, tube(125, 137, metal, 1));
    rect(123, 92, 16, 7, tube(123, 139, metal, 1));
    rect(128, 113, 5, 5, metal[2]);
  }, line0, 2);
  for (let y = 102; y < 112; y += 3) line(126, y, 135, y, metal[1]);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return dialysis_catheter_bag_hi;
},
function(){
const electric_skillet_pan_hi = (() => {
  // ふた付き電気グリル鍋　12fps・24コマ
  const N = 164;
  const PAL = {"K":"#251728","W":"#fffefd"};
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
  // 多階調の色帯と粒状ノイズ
  function R(...h) { return h.map(rgb); }
  function grain(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const art = (t) => {
  const red = R('#5e0f24', '#871828', '#a91f2f', '#cc2e36', '#e5403c', '#f76050', '#ff8a70');
  const dark = R('#201a2c', '#332b41', '#453c55', '#615775', '#8a809c');
  const metal = R('#6f7490', '#8d92a8', '#b9bdd0', '#d9dce8', '#ffffff');
  const glass = R('#b5dbe4', '#c9e8ee', '#dff2f6', '#f0fafc');
  const K = rgb('#2a1224');
  part(() => { rect(18, 90, 17, 12, tube(18, 35, dark, 1)); rect(129, 90, 17, 12, tube(129, 146, dark, 1)); }, K, 2);
  part(() => { rect(44, 133, 16, 9, dark[2]); rect(104, 133, 16, 9, dark[2]); }, K, 2);
  line(46, 135, 57, 135, dark[4]); line(106, 135, 117, 135, dark[4]);
  part(() => oval(82, 80, 55, 47, (x, y) => y <= 81 ? vgrad(34, 80, glass, 1)(x, y) : 0), rgb('#4d7f92'), 2);
  const bob = i => Math.round(3.5 * wave(t, 12, i * 1.7));
  const green = R('#2f6a2c', '#438a36', '#63b84c', '#8fd468', '#bdeb8e');
  part(() => { const b = bob(0); for (const [x, y, r] of [[47, 72, 9], [57, 66, 10], [63, 74, 8], [53, 75, 8]]) oval(x, y + b, r, r - 1, ball(x, y + b, r, r, green, 1)); rect(53, 76 + b, 7, 10, green[3]); }, rgb('#1f4a22'), 1);
  for (let i = 0; i < 14; i++) px(45 + (i * 7) % 24, 65 + bob(0) + (i * 5) % 14, green[i % 2 ? 4 : 1]);
  part(() => { const b = bob(1); poly([[71, 64 + b], [87, 60 + b], [95, 66 + b], [79, 70 + b]], rgb('#fffaea')); poly([[71, 64 + b], [79, 70 + b], [79, 85 + b], [71, 79 + b]], rgb('#fff1cf')); poly([[79, 70 + b], [95, 66 + b], [95, 81 + b], [79, 85 + b]], rgb('#e6cf9c')); }, rgb('#9a7a48'), 1);
  const carrot = R('#c25a12', '#e87820', '#ff9a32', '#ffbe5c');
  part(() => oval(106, 73 + bob(2), 13, 8, ball(106, 73 + bob(2), 14, 9, carrot, 1)), rgb('#8a3a0c'), 1);
  arc(106, 73 + bob(2), 8, 5, 0, 6.3, carrot[1]); oval(106, 73 + bob(2), 2, 1, carrot[3]);
  const cap = R('#4e2a1c', '#6a3a26', '#8a5134', '#ad704a', '#cf9a70');
  part(() => { const b = bob(3); rect(91, 79 + b, 7, 6, rgb('#f1ddbc')); oval(94, 79 + b, 10, 7, (x, y) => y < 80 + b ? ball(94, 79 + b, 11, 8, cap, 1)(x, y) : 0); }, rgb('#3a1e16'), 1);
  for (let i = 0; i < 4; i++) {
    const h = (t + i * 6) % 24, x = 54 + i * 18, y = 66 - h * 1.15;
    path([[x, y], [x + 4, y - 4], [x + 1, y - 8], [x + 3, y - 11]], h < 14 ? rgb('#ffffff') : glass[0], h < 18 ? 3 : 2);
  }
  arc(82, 80, 48, 40, 3.4, 4.35, rgb('#ffffff'), 3);
  arc(82, 80, 43, 36, 3.55, 3.95, rgb('#ffffff'), 1);
  arc(82, 80, 48, 40, 5.45, 6.05, glass[0], 2);
  for (let i = 0; i < 16; i++) { const x = 40 + (i * 29) % 84, y = 50 + (i * 17) % 24; if (Math.hypot((x - 82) / 52, (y - 80) / 44) < 0.9) oval(x, y, 1, 1, glass[0]); }
  part(() => { rect(73, 24, 19, 10, tube(73, 92, dark, 1)); rect(77, 33, 11, 4, metal[2]); }, K, 2);
  line(76, 26, 84, 26, dark[4], 2);
  part(() => poly([[32, 86], [132, 86], [127, 120], [113, 134], [51, 134], [37, 120]], (x, y) => {
    const u = (x - 82) / 50;
    let l = Math.cos((u + 0.45) * 1.25) - Math.max(0, (y - 116) / 34);
    if (u > -0.78 && u < -0.62) l += 0.35;
    return pick(red, Math.max(0, l * 0.82), x, y, 1);
  }), K, 2);
  arc(82, 118, 47, 12, 0.5, 2.64, red[5], 2);
  part(() => rect(29, 82, 107, 8, tube(29, 136, metal, 1)), K, 2);
  line(31, 83, 133, 83, metal[4]); line(31, 88, 133, 88, metal[1]);
  part(() => oval(82, 108, 13, 13, ball(82, 108, 13, 13, metal, 1)), K, 2);
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * (0.8 + i * 0.233);
    line(82 + Math.cos(a) * 16, 108 + Math.sin(a) * 16, 82 + Math.cos(a) * 18, 108 + Math.sin(a) * 18, rgb('#ffd9c8'));
  }
  line(82, 99, 82, 108, dark[1], 3);
  const lamp = t % 12 < 8;
  part(() => oval(108, 106, 4, 4, lamp ? rgb('#ffb03a') : dark[2]), K, 2);
  if (lamp) { px(107, 105, rgb('#fff2b0')); arc(108, 106, 7, 7, 0, 6.3, (x, y) => (x + y) % 2 ? rgb('#ffb03a') : 0); }
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 24) + 24) % 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return electric_skillet_pan_hi;
},
function(){
const hopscotch_stone_hi = (() => {
  // 石けりの平たい石　12fps・48コマ
  const N = 164;
  const PAL = {"K":"#251728","W":"#fffefd"};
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
  // 多階調の色帯と粒状ノイズ
  function R(...h) { return h.map(rgb); }
  function grain(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const art = (t) => {
  const h = t % 24, u = h / 24;
  const road = R('#56536b', '#66637c', '#7d7a92', '#8d8aa2');
  const stone = R('#767a90', '#9ea1b4', '#bdc0cf', '#d9dbe4', '#eef0f5', '#ffffff');
  const K = rgb('#2c2840');
  part(() => poly([[30, 106], [134, 106], [147, 146], [17, 146]], (x, y) => {
    const n = grain(x, y);
    return n < 0.1 ? road[0] : n > 0.9 ? road[3] : vgrad(106, 146, [road[1], road[2], road[2]], 1)(x, y);
  }), K, 2);
  const chalk = (x, y) => grain(x, y) < 0.14 ? rgb('#b9bbcc') : rgb('#f4f6ff');
  for (const p of [[[36, 111], [128, 111]], [[128, 111], [137, 141]], [[137, 141], [27, 141]], [[27, 141], [36, 111]], [[82, 111], [82, 141]]]) path(p, chalk, 3);
  path([[53, 123], [57, 120], [57, 132]], chalk, 2);
  path([[104, 123], [107, 120], [111, 121], [112, 124], [104, 132], [113, 132]], chalk, 2);
  const x = t < 24 ? 52 + 62 * u : 114 - 62 * u;
  const y = 116 - 4 * u * (1 - u) * 70;
  oval(x, 128, 21 - 9 * Math.sin(Math.PI * u), 4, (a, b) => (a + b) % 2 || u * (1 - u) < 0.12 ? road[0] : 0);
  const q = h < 3 ? 3 : 0;
  part(() => oval(x, y + q, 24 + q, 14 - q, (a, b) => {
    const base = ball(x, y + q, 27, 17, stone, 1)(a, b);
    const n = grain(a - Math.round(x), b - Math.round(y));
    return n < 0.07 ? stone[1] : n > 0.95 ? stone[5] : base;
  }), K, 2);
  arc(x, y + q, 20 + q, 10 - q, 0.3, 2.0, stone[1], 2);
  path([[x - 10, y + 2], [x - 3, y + 6], [x + 2, y + 5], [x + 7, y + 8]], stone[0]);
  path([[x + 12, y - 6], [x + 15, y - 2]], stone[1]);
  arc(x, y + q, 17, 9, 3.6, 4.7, stone[5], 2);
  if (h < 10) {
    const lx = t < 24 ? 52 : 114;
    const dust = R('#b99d78', '#d9bf96', '#efddba');
    for (const k of [-1, 1]) {
      const dx = lx + k * Math.round(29 + h * 0.3);
      for (const [ox, oy, r] of [[2, 118, 6], [6, 127, 4], [-2, 108, 3]]) {
        const cx = dx + k * ox, cy = oy - h * 1.5, rr = r - h / 4;
        oval(cx, cy, rr, rr, (a, b) => bayer(a, b) < 1.05 - Math.hypot(a - cx, b - cy) / (rr + 2) - h / 20 ? dust[1 + (a + b) % 2] : 0);
      }
    }
  }
  if (h > 2 && h < 13) {
    const k = t < 24 ? -1 : 1;
    for (const [o, len] of [[-7, 7], [1, 11], [9, 6]]) line(x + k * 28, y + o, x + k * (28 + len), y + o + 3, stone[4], 2);
  }
  star(t < 24 ? 128 : 36, 36, 11 * pulse(h, 8, 11, 13, 18), rgb('#ffe45c'), rgb('#b9701c'));
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return hopscotch_stone_hi;
},
function(){
const fountain_pen_cleaner_hi = (() => {
  // 万年筆の洗浄スポイト　12fps・24コマ
  const N = 164;
  const PAL = {"K":"#251728","W":"#fffefd"};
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
  // 多階調の色帯と粒状ノイズ
  function R(...h) { return h.map(rgb); }
  function grain(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const art = (t) => {
  const s = pulse(t, 2, 8, 12, 20);
  const rx = 29 - 2 * s, ry = 26 - 5 * s;
  const rubber = R('#12306e', '#1d428c', '#2457b0', '#3170d0', '#3d8ee8', '#66aef8', '#a5d6ff');
  const glass = R('#9cc3da', '#bcdcee', '#d8eefb', '#f2fbff');
  const barrel = R('#181430', '#272145', '#3c3660', '#59548a', '#8884b8');
  const gold = R('#80501c', '#b87f2b', '#d9a13c', '#f2c14e', '#ffdf85', '#fff4c4');
  const ink = R('#1f7fc0', '#4fb0ea', '#8fdcff', '#d4f4ff');
  const metal = R('#777c96', '#a9aec2', '#d8dbe8', '#ffffff');
  part(() => oval(45, 45, rx, ry, ball(45, 45, rx + 2, ry + 2, rubber, 1)), rgb('#0c1a44'), 2);
  arc(45, 45, rx - 6, ry - 6, 3.5, 4.45, rubber[6], 3);
  oval(53, 36, 3, 2, rgb('#ffffff'));
  arc(45, 45, rx - 4, ry - 4, 0.4, 1.3, rubber[3], 2);
  if (s > 0.4) { arc(45, 45, rx + 7, ry + 9, 3.6, 4.4, rubber[5], 2); arc(45, 45, rx + 7, ry + 9, 1.8, 2.6, rubber[5], 2); }
  part(() => line(61, 61, 81, 80, glass[1], 17), rgb('#44708c'), 2);
  line(64, 58, 82, 75, glass[3], 3);
  const fill = 0.55 + 0.45 * s;
  line(65, 66, 65 + 14 * fill, 66 + 13 * fill, (x, y) => pick(ink, 0.45 + 0.2 * Math.sin((x + y) / 5), x, y, 1), 6);
  part(() => line(83, 82, 104, 102, barrel[2], 21), rgb('#0e0b20'), 2);
  line(87, 79, 107, 98, barrel[4], 2); line(79, 89, 98, 107, barrel[1], 6); line(91, 76, 95, 80, rgb('#ffffff'), 2);
  for (let i = 0; i < 4; i++) line(82 + i * 3.5, 97 + i * 3.5, 87 + i * 3.5, 92 + i * 3.5, barrel[3]);
  part(() => line(77, 89, 91, 75, metal[2], 7), rgb('#3a3d58'), 1);
  line(77, 87, 89, 75, metal[3]); line(80, 91, 92, 79, metal[0]);
  part(() => poly([[97, 112], [112, 97], [123, 108], [135, 135], [108, 123]], (x, y) => {
    const d = (x - y) / 26;
    return pick(gold, d > 0 ? 0.7 - d * 0.55 : 0.55 - d * 0.6, x, y, 1);
  }), rgb('#5a3410'), 2);
  line(113, 113, 133, 133, gold[0], 2);
  oval(111, 111, 3, 3, rgb('#402408')); px(110, 110, gold[5]);
  arc(110, 110, 9, 9, -0.2, 1.8, gold[1]);
  path([[104, 114], [110, 120], [125, 130]], gold[1]); path([[114, 104], [120, 110], [130, 125]], gold[5]);
  line(114, 101, 121, 108, gold[5], 2);
  if (s > 0.3) {
    part(() => path([[136, 137], [138, 140 + 3 * s], [138, 146]], ink[2], 3), ink[0], 1);
    part(() => path([[132, 140], [130, 143 + 2 * s]], ink[2], 2), ink[0], 1);
    px(137, 139, ink[3]);
  }
  if (t >= 7 && t < 22) {
    const y = 133 + ((t - 7) % 7) * 2;
    part(() => { oval(122, y, 3, 4, ball(122, y, 4, 5, ink, 1)); line(122, y - 7, 122, y - 3, ink[2], 2); }, ink[0], 1);
    px(121, y - 1, rgb('#ffffff'));
  }
  const w = 14 + 7 * pulse(t, 8, 14, 18, 24);
  part(() => oval(127, 148, w, 4, ball(127, 148, w, 5, ink, 1)), ink[0], 1);
  arc(127, 148, w - 5, 2, 0, Math.PI, ink[3]);
  arc(127, 148, w - 10, 1, Math.PI, Math.PI * 2, ink[1]);
  star(140, 96, 10 * pulse(t, 13, 17, 19, 23), rgb('#ffffff'), ink[1]);
  star(22, 94, 8 * pulse(t, 2, 6, 8, 12), ink[3], ink[0]);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 24) + 24) % 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fountain_pen_cleaner_hi;
},
function(){
const folding_screen_wood_hi = (() => {
  // 格子の木製パーティション　12fps・48コマ
  const N = 164;
  const PAL = {"K":"#251728","W":"#fffefd"};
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
  // 多階調の色帯と粒状ノイズ
  function R(...h) { return h.map(rgb); }
  function grain(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const art = (t) => {
  const s = Math.round(10 + 6 * wave(t, 48));
  const w = 43 - Math.round(s / 2);
  const x0 = 82 - Math.round(w * 1.5);
  const lit = R('#7c441f', '#8f5126', '#a9672f', '#bd7c3c', '#d69852', '#ecb870');
  const dim = R('#4a260f', '#5c3014', '#6e3a18', '#7f461e', '#935524', '#a9682e');
  const glow = R('#c98a3a', '#eeb35a', '#ffd97e', '#ffe9a6', '#fff5cc', '#fffdf0');
  const K = rgb('#35180c');
  for (let k = 0; k < 3; k++) {
    const xa = x0 + k * w, xb = xa + w - 1;
    const la = k === 1 ? 0 : s, lb = k === 1 ? s : 0;
    const wood = k === 1 ? dim : lit;
    part(() => poly([[xa, 24 + la], [xb, 24 + lb], [xb, 140 - lb], [xa, 140 - la]], (x, y) => {
      const u = (x - xa) / (w - 1), top = 24 + la + (lb - la) * u, bot = 140 - la - (lb - la) * u;
      const v = (y - top) / (bot - top);
      const vein = Math.sin((x - xa) * 1.7 + Math.sin(y / 11 + k * 2) * 2.2) * 0.13 + (grain(x, y >> 3) - 0.5) * 0.18;
      if (u < 0.11 || u > 0.89 || v < 0.055 || v > 0.945) {
        const bevel = u < 0.035 || v < 0.018 ? 0.35 : u > 0.965 || v > 0.982 ? -0.3 : 0;
        return pick(wood, 0.55 + vein + bevel, x, y, 1);
      }
      if (u < 0.14 || v < 0.07) return wood[0];
      if (u > 0.86 || v > 0.93) return wood[4];
      const bar = (x - xa) % 9, rung = Math.floor(v * 90) % 13;
      if (bar < 3 || rung < 3) return bar === 0 || rung === 0 ? wood[4] : bar === 2 || rung === 2 ? wood[1] : wood[3];
      const g = 0.55 + 0.34 * Math.sin((x + y * 0.6) / 14 - t * Math.PI / 12) - Math.abs(u - 0.5) * 0.3 - (k === 1 ? 0.14 : 0);
      return pick(glow, g, x, y, 1);
    }), K, 2);
    part(() => { rect(xa + 2, 141 - la, 7, 7, dim[2]); rect(xb - 8, 141 - lb, 7, 7, dim[2]); }, K, 1);
    line(xa + 2, 141 - la, xa + 8, 141 - la, dim[4]); line(xb - 8, 141 - lb, xb - 2, 141 - lb, dim[4]);
  }
  const brass = R('#8a5c14', '#c08a24', '#f2c14e', '#ffe38c', '#fff7cf');
  for (let j = 1; j <= 2; j++) {
    const x = x0 + j * w - 4;
    part(() => { rect(x, 40 + s, 7, 13, tube(x, x + 7, brass, 1)); rect(x, 108 - s, 7, 13, tube(x, x + 7, brass, 1)); }, K, 1);
    for (const y of [40 + s, 108 - s]) { line(x + 3, y + 1, x + 3, y + 11, brass[0]); px(x + 1, y + 2, brass[4]); px(x + 5, y + 10, brass[0]); }
  }
  for (let i = 0; i < 7; i++) {
    const q = ((t + i * 7) % 48) / 48;
    const mx = x0 + 12 + (i * 29) % (w * 3 - 24), my = 120 - q * 70;
    if (q > 0.15 && q < 0.8) { px(mx, my, glow[5]); px(mx + 1, my, glow[4]); }
  }
  star(Math.round(x0 + w * 1.5) + 8, 15, 9 * pulse(t, 8, 14, 18, 26), glow[4], brass[1]);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return folding_screen_wood_hi;
},
function(){
const spectrometer_flame_hi = (() => {
  // 炎光光度計の実験　12fps・48コマ
  const N = 164;
  const PAL = {"K":"#251728","W":"#fffefd"};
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
  // 多階調の色帯と粒状ノイズ
  function R(...h) { return h.map(rgb); }
  function grain(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const art = (t) => {
  const k = Math.floor(t / 12);
  const blue = R('#1c3694', '#2b52c9', '#3a70ee', '#4f8dff', '#8cbcff', '#bfe4ff', '#f0fbff');
  const green = R('#0f6e3c', '#1f9a52', '#2fbc5c', '#46d46a', '#8ae890', '#d3ffc9', '#f6fff2');
  const pink = R('#6c1466', '#9a2384', '#c43498', '#e04aa8', '#f586ca', '#ffc4ee', '#fff0fb');
  const fire = [blue, green, blue, pink][k];
  const metal = R('#363350', '#4d4a66', '#6a6884', '#8489a3', '#aab0c6', '#c9cddc', '#f2f4fa');
  const hose = R('#5a3218', '#80502a', '#a96b3a', '#c98d58');
  const K = rgb('#1c1830');
  const f = [0, 5, 2, 7][t % 4], sway = Math.round(3 * wave(t, 12));
  part(() => path([[58, 128], [72, 140], [88, 148], [108, 145], [132, 148]], hose[2], 7), rgb('#3a200e'), 1);
  path([[60, 126], [73, 138], [89, 146], [108, 143], [131, 146]], hose[3], 1);
  part(() => oval(47, 139, 27, 9, ball(47, 134, 32, 16, metal.slice(1), 1)), K, 2);
  oval(46, 135, 19, 5, metal[4]); arc(46, 135, 19, 5, 3.3, 6.1, metal[6]);
  part(() => rect(39, 90, 17, 46, tube(39, 56, metal, 1)), K, 2);
  part(() => rect(35, 110, 25, 12, tube(35, 60, metal, 1)), K, 2);
  for (let x = 38; x < 59; x += 3) line(x, 112, x, 119, metal[2]);
  oval(47, 115, 3, 3, K); px(46, 114, metal[2]);
  part(() => rect(36, 86, 23, 5, tube(36, 59, metal, 1)), K, 1);
  part(() => poly([[38, 85], [30, 68], [33, 48], [41, 36], [47 + sway, 18 + f], [52, 38], [59, 46], [66, 66], [57, 85]], (x, y) => {
    const d = Math.abs(x - 47 - sway * (85 - y) / 60) / 19;
    return pick(fire, 0.72 - d * 0.55 - Math.max(0, (50 - y) / 90), x, y, 1);
  }), fire[0], 1);
  poly([[41, 84], [37, 69], [42, 55], [47 + sway, 40 + f], [54, 56], [58, 70], [54, 84]], (x, y) => pick(fire, 0.55 + (y - 40) / 120, x, y, 1));
  poly([[44, 84], [42, 73], [47 + sway, 60 + f], [53, 73], [51, 84]], (x, y) => pick(fire, 0.75 + (y - 62) / 80, x, y, 1));
  for (let i = 0; i < 6; i++) {
    const q = ((t + i * 4) % 12) / 12;
    if (q < 0.8) rect(Math.round(34 + (i * 19) % 30 + sway * q), Math.round(58 - q * 36 - (i % 3) * 5), 2, 2, fire[4]);
  }
  part(() => { path([[93, 44], [58, 67]], metal[5], 2); arc(52, 71, 7, 7, 0, 6.3, metal[5], 2); }, K, 1);
  arc(52, 71, 7, 7, 0.3, 2.6, fire[5], 2);
  part(() => line(92, 45, 111, 32, rgb('#4d4a66'), 9), K, 2);
  line(95, 40, 108, 31, metal[4], 2); line(93, 46, 96, 50, metal[5], 3);
  for (let i = 0; i < 6; i++) {
    const q = ((t % 8) / 8 + i) / 6;
    const x = 66 + q * 36, y = 77 + q * 21;
    rect(Math.round(x), Math.round(y), 3, 3, fire[3]); px(x + 1, y + 1, fire[6]);
  }
  const rain = R('#ff4d55', '#ff9a32', '#ffe14d', '#46d46a', '#38a8ff', '#7a62e8');
  const rainHi = R('#ffb0b4', '#ffd29c', '#fff7b4', '#bdf5c6', '#b2e0ff', '#c9bdfa');
  for (let i = 0; i < 6; i++) {
    part(() => poly([[116, 103 + i * 1.5], [149, 72 + i * 12], [149, 79 + i * 12], [116, 105 + i * 1.5]], (x, y) => (x - t * 3 + i * 8 + 144) % 36 < 6 ? rainHi[i] : rain[i]), rgb('#4a2858'), 1);
  }
  const prism = R('#6ea4c8', '#a3cfe2', '#c6e6f3', '#dff3fb', '#f6fdff');
  part(() => poly([[85, 122], [108, 77], [131, 122]], (x, y) => pick(prism, 0.95 - (x - 85) / 60 - (y - 77) / 220, x, y, 1)), rgb('#27506e'), 2);
  poly([[110, 84], [127, 118], [110, 108]], prism[1]);
  path([[108, 80], [110, 108], [88, 120]], prism[0]); line(110, 108, 128, 120, prism[0]);
  line(104, 90, 93, 113, prism[4], 2); line(108, 92, 103, 102, prism[4]);
  for (let i = 0; i < 6; i++) line(112 + i, 92 + i * 4, 120 + i, 106 + i * 2, rain[i]);
  star(129, 55, 9 * pulse(t % 12, 2, 5, 6, 10), rgb('#ffffff'), fire[2]);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return spectrometer_flame_hi;
},
function(){
const label_printer_roll_hi = (() => {
  // ロール感熱ラベル機　12fps・24コマ
  const N = 164;
  const PAL = {"K":"#251728","W":"#fffefd"};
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
  // 多階調の色帯と粒状ノイズ
  function R(...h) { return h.map(rgb); }
  function grain(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const art = (t) => {
  const shell = R('#7d829c', '#9298b0', '#b0b6cc', '#c8cddd', '#dde1ed', '#eef0f7', '#fbfcff');
  const dark = R('#24203a', '#36324f', '#4a4664', '#6c688a');
  const paper = R('#c3c7de', '#d4d8ea', '#e8eaf6', '#f8f9ff', '#ffffff');
  const K = rgb('#2b2848');
  part(() => poly([[31, 77], [133, 77], [144, 90], [144, 133], [135, 144], [29, 144], [20, 133], [20, 90]], (x, y) => {
    const u = (x - 82) / 64;
    if (y > 135) return pick([shell[0], shell[1], shell[2]], 0.6 - u * 0.4, x, y, 1);
    if (y < 90) return pick(shell, 0.92 - u * 0.12, x, y, 1);
    return pick(shell, 0.78 - Math.max(0, u - 0.55) * 1.3 - (y - 90) / 190 + (u < -0.86 ? 0.2 : 0), x, y, 1);
  }), K, 2);
  line(22, 90, 142, 90, shell[6]); line(23, 135, 141, 135, shell[0]);
  line(32, 145, 46, 145, dark[2], 4); line(118, 145, 132, 145, dark[2], 4);
  for (let i = 0; i < 6; i++) { line(132, 98 + i * 5, 140, 98 + i * 5, shell[0]); line(132, 99 + i * 5, 140, 99 + i * 5, shell[6]); }
  part(() => rect(43, 73, 78, 9, tube(43, 121, dark, 1)), K, 2);
  line(46, 80, 118, 80, dark[3]);
  part(() => poly([[55, 22], [63, 14], [95, 14], [110, 20], [109, 77], [55, 77]], (x, y) => {
    const u = (x - 55) / 55;
    return pick(paper, y < 24 ? 0.5 + u * 0.3 : 0.95 - Math.max(0, u - 0.7) * 2 - Math.max(0, (y - 68) / 22), x, y, 1);
  }), rgb('#6a6890'), 1);
  path([[57, 22], [73, 18], [107, 21]], paper[1]); path([[57, 24], [73, 20], [107, 23]], paper[0]);
  const bars = [[0, 2], [3, 1], [6, 3], [11, 1], [14, 2], [17, 1], [20, 3], [25, 1], [28, 2], [31, 1], [34, 2]];
  for (let y = 25; y < 76; y++) {
    const ph = (y + t) % 24;
    if (ph >= 3 && ph <= 16) for (const [a, w] of bars) rect(60 + a, y, w, 1, rgb('#2a2440'));
    if (ph >= 18 && ph <= 19) for (let x = 62; x < 94; x += 3) if (grain(x, ph) < 0.55) px(x, y, dark[2]);
    if (ph === 23) for (let x = 57; x < 108; x += 5) rect(x, y, 3, 1, paper[0]);
  }
  line(45, 83, 119, 83, K, 2);
  part(() => rect(39, 101, 54, 22, dark[2]), K, 2);
  const lcd = R('#2f7f96', '#4ea6b8', '#78c8d8', '#a8e2ec', '#dcf8fc');
  rect(42, 104, 48, 16, (x, y) => pick(lcd, 0.75 - (x - 42 + y - 104) / 120, x, y, 1));
  line(44, 106, 60, 106, lcd[4], 2);
  for (let i = 0; i < 4; i++) rect(46 + i * 10, 111, 7, 7, (t >> 2) % 4 >= i ? rgb('#1d4a5c') : lcd[1]);
  const on = t % 12 < 6;
  part(() => oval(114, 103, 5, 5, ball(114, 103, 5, 5, on ? R('#2b8a4a', '#52d86a', '#a8ffb4') : R('#1d4a30', '#2b8a4a', '#48a866'), 1)), K, 1);
  if (on) arc(114, 103, 8, 8, 0, 6.3, (x, y) => (x + y) % 2 ? rgb('#7ae890') : 0);
  part(() => oval(114, 121, 9, 7, ball(114, 121, 10, 8, R('#c4581c', '#ee7a32', '#ff9a52', '#ffc08c'), 1)), K, 1);
  line(108, 120, 119, 120, rgb('#ffd9b8'));
  line(40, 129, 74, 129, shell[1]); line(40, 130, 74, 130, shell[6]);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 24) + 24) % 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return label_printer_roll_hi;
},
function(){
const bike_repair_stand_hi = (() => {
  // 街角の自転車空気入れ柱　12fps・24コマ
  const N = 164;
  const PAL = {"K":"#251728","W":"#fffefd"};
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
  // 多階調の色帯と粒状ノイズ
  function R(...h) { return h.map(rgb); }
  function grain(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const art = (t) => {
  const press = pulse(t, 2, 10, 13, 22), push = Math.round(19 * press);
  const blue = R('#10305c', '#1d4f9e', '#2668c4', '#2f7fe0', '#56a0f8', '#86c2ff', '#d2eaff');
  const metal = R('#4c506a', '#6c718c', '#8a90a8', '#acb1c6', '#d2d6e4', '#f6f8ff');
  const red = R('#8c1a30', '#c22c3c', '#f0474e', '#ff8a86');
  const K = rgb('#1c1a2e');
  part(() => oval(71, 141, 42, 9, ball(71, 134, 50, 20, metal, 1)), K, 2);
  oval(70, 138, 30, 4, metal[3]); arc(70, 138, 30, 4, 3.3, 6.1, metal[5]);
  for (const x of [44, 97]) { oval(x, 141, 3, 2, metal[1]); px(x - 1, 140, metal[5]); }
  part(() => rect(64, 48, 19, 90, tube(64, 83, blue, 1)), K, 2);
  line(68, 52, 68, 134, blue[6]);
  for (const y of [78, 125]) { part(() => rect(59, y, 29, 9, tube(59, 88, metal, 1)), K, 1); for (const x of [62, 83]) { oval(x, y + 4, 1, 1, metal[0]); px(x - 1, y + 3, metal[5]); } }
  part(() => oval(74, 36, 23, 23, ball(74, 36, 24, 24, metal, 1)), K, 2);
  oval(74, 36, 18, 18, (x, y) => (x - 74) + (y - 36) > 12 ? rgb('#e4e6f0') : rgb('#fffdf8'));
  arc(74, 36, 18, 18, 0, 6.3, metal[1]);
  for (let i = 0; i <= 14; i++) {
    const a = Math.PI * (0.8 + i * 0.1);
    line(74 + Math.cos(a) * (i % 7 ? 14 : 12), 36 + Math.sin(a) * (i % 7 ? 14 : 12), 74 + Math.cos(a) * 16, 36 + Math.sin(a) * 16, i > 10 ? red[2] : K);
  }
  const na = Math.PI * (1.05 + 0.95 * press + 0.05 * wave(t, 6) * press);
  line(74, 36, 74 + Math.cos(na) * 13, 36 + Math.sin(na) * 13, red[2], 2);
  oval(74, 36, 3, 3, K); px(73, 35, metal[5]);
  line(63, 27, 70, 21, rgb('#ffffff'), 2);
  part(() => rect(113, 47 + push, 6, 45 - push, tube(113, 119, metal, 1)), K, 1);
  part(() => rect(100, 41 + push, 32, 9, tube(100, 132, R('#14121f', '#2f2b45', '#4a4664', '#6f6a90'), 1)), K, 2);
  line(103, 43 + push, 129, 43 + push, rgb('#8c88b0'));
  for (const x of [103, 123]) for (let i = 0; i < 7; i += 2) line(x + i, 45 + push, x + i, 48 + push, rgb('#14121f'));
  part(() => rect(108, 90, 17, 48, tube(108, 125, metal, 1)), K, 2);
  line(112, 95, 112, 132, metal[5]);
  part(() => { rect(104, 86, 25, 8, tube(104, 129, blue, 1)); rect(100, 136, 33, 8, tube(100, 133, blue, 1)); }, K, 1);
  const hose = [[122, 132], [134, 139], [144, 128], [141, 110], [132 + 2 * press, 97], [138, 82]];
  part(() => path(hose, rgb('#2f2b45'), 6), rgb('#0c0a16'), 1);
  path([[128, 134], [134, 136], [142, 126], [139, 112]], rgb('#6f6a90'));
  part(() => { rect(134, 68, 10, 14, tube(134, 144, R('#a86a10', '#e0a020', '#ffd24a', '#fff0a8'), 1)); rect(137, 62, 4, 6, metal[2]); }, K, 1);
  line(135, 72, 142, 72, rgb('#a86a10')); line(135, 77, 142, 77, rgb('#a86a10'));
  for (let i = 0; i <= 9; i++) {
    const q = i / 9, sw = wave(t, 24) * q * 3;
    const x = Math.round(60 - 28 * q + sw), y = Math.round(65 + 29 * q);
    part(() => oval(x, y, i % 2 ? 3 : 2, i % 2 ? 2 : 3, ball(x, y, 4, 4, metal, 1)), K, 1);
    px(x, y, metal[0]);
  }
  const sw = Math.round(3 * wave(t, 24));
  part(() => { line(32 + sw, 97, 25 + sw, 120, metal[3], 7); oval(24 + sw, 125, 8, 8, ball(24 + sw, 125, 9, 9, metal, 1)); }, K, 2);
  line(30 + sw, 98, 24 + sw, 118, metal[5], 2);
  poly([[21 + sw, 123], [28 + sw, 123], [24 + sw, 134], [18 + sw, 133]], metal[0]);
  part(() => line(41 + sw, 99, 46 + sw, 122, red[2], 7), K, 1);
  line(39 + sw, 100, 43 + sw, 119, red[3]); line(43 + sw, 101, 48 + sw, 120, red[1]);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 24) + 24) % 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bike_repair_stand_hi;
},
function(){
const tea_plantation_mist_hi = (() => {
  // 朝霧の段々茶畑　12fps・48コマ
  const N = 164;
  const PAL = {"K":"#251728","W":"#fffefd"};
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
  // 多階調の色帯と粒状ノイズ
  function R(...h) { return h.map(rgb); }
  function grain(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const art = (t) => {
  const sky = R('#e87f9e', '#ef8fa8', '#f7a2ac', '#ffb4a8', '#ffc6ac', '#ffd9b4', '#ffe8c4');
  const sun = R('#ff5f72', '#ff7c78', '#ffa07a', '#ffc08c');
  const far = R('#5c8f74', '#6ea37c', '#7db285', '#8fbf8a', '#a8d09c');
  const mid = R('#164a34', '#22723f', '#32893f', '#4cae4e', '#74c254');
  const near = R('#1c5a30', '#2f8f3a', '#48a83e', '#66bf44', '#8fd854', '#b8e86c');
  const mistC = R('#d3e6ee', '#e6f0f6', '#f8fbff');
  const soil = R('#5a3824', '#74482e', '#8a5a3a', '#a4724c');
  const inside = (x, y) => {
    const dx = Math.max(0, 40 - x, x - 124), dy = Math.max(0, 45 - y, y - 121);
    return dx * dx + dy * dy <= 576;
  };
  const cols = [];
  for (let x = 0; x < N; x++) {
    cols.push([
      108 + Math.round((x - 82) * 0.14 + 7 * Math.sin(x / 24 + 1)),
      84 + Math.round(12 * Math.sin(x / 21 + 2.6)),
      69 + Math.round(10 * Math.sin(x / 18)),
      Math.round(2 * Math.sin(x / 9)),
      Math.round(4 * Math.abs(Math.sin(x / 6))),
      [[79, 1, 7], [105, -1, 6]].map(([base, dir, amp]) => [
        Math.sin((x / 82 - dir * t / 48) * Math.PI * 2 + base) * amp,
        base + Math.round(3 * Math.sin((x / 63 + t / 48 * dir) * Math.PI * 2))
      ])
    ]);
  }
  const scene = (x, y) => {
    if (!inside(x, y)) return 0;
    const [ny, my, fy, ripple, bump, mist] = cols[x];
    let c;
    if (y >= 139) c = pick(soil, 0.7 - (y - 139) / 14 + (grain(x, y) - 0.5) * 0.5, x, y, 1);
    else if (y >= ny) {
      const r = (y - ny + bump) % 13;
      c = r < 2 ? near[5] : pick(near, 0.82 - r / 15 + (grain(x >> 1, y >> 1) - 0.5) * 0.35, x, y, 1);
    } else if (y >= my) {
      const r = (y - my + ripple) % 9;
      c = r < 1 ? mid[4] : pick(mid, 0.78 - r / 11 + (grain(x >> 1, y >> 1) - 0.5) * 0.3, x, y, 1);
    } else if (y >= fy) {
      c = y === fy ? far[4] : pick(far, 0.62 + ((y - fy + ripple) % 6 === 0 ? -0.4 : 0) - (y - fy) / 90, x, y, 1);
    } else {
      const d = Math.hypot(x - 108, y - 48);
      c = d < 19 ? pick(sun, d < 11 ? 0.1 : d / 22, x, y, 1) : pick(sky, (y - 20) / 56 + (d < 28 ? 0.14 : 0), x, y, 1);
    }
    for (const [half, cy] of mist) {
      const e = Math.abs(y - cy);
      if (half > 1.5 && e <= half) c = y < cy ? mistC[2] : mistC[1];
      else if (half > 0.5 && e <= half + 2 && bayer(x, y) < 0.5) c = mistC[0];
    }
    return c;
  };
  part(() => rect(16, 21, 133, 125, scene), rgb('#3a2038'), 2);
  const by = Math.round(2 * wave(t, 48));
  path([[38, 42 + by], [43, 38 + by], [48, 42 + by], [53, 38 + by], [58, 42 + by]], rgb('#fffefd'), 2);
  path([[58, 52 - by], [61, 50 - by], [64, 52 - by], [67, 50 - by], [70, 52 - by]], rgb('#fff0e8'));
  star(33, 60, 7 * pulse(t, 20, 26, 30, 38), rgb('#fff0a8'), rgb('#e07088'));
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tea_plantation_mist_hi;
}
]);
