window.pixelBatch("6011-hi",[
function(){
const magnetic_rail_floor_hi = (() => {
  // 磁石で吸着する鉄床　12fps・48コマ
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
  const steel = R('#33364e', '#515674', '#6a708e', '#8188a3', '#9ca2ba', '#b9bfd2', '#d6dbea', '#f4f6fd');
  const red = R('#6c0f2c', '#a51f3c', '#cc2e46', '#ea4450', '#ff7a7c', '#ffc0bc');
  const blue = R('#12265e', '#22499f', '#2e66cc', '#3f82ee', '#74acff', '#c4ddff');
  const cyan = R('#1c6cb8', '#35a9e6', '#55d0f8', '#7fe8ff', '#d8fbff');
  const K = rgb('#1c1c30');
  part(() => poly([[29, 70], [135, 70], [149, 97], [15, 97]], (x, y) => pick(steel, 0.82 - (x - 15) / 420 - (y - 70) / 240 + (grain(x >> 2, y) - 0.5) * 0.14, x, y, 1)), K, 2);
  line(31, 71, 133, 71, steel[7]);
  part(() => poly([[36, 76], [76, 76], [73, 91], [27, 91]], (x, y) => pick(red, 0.75 - (x - 27) / 140 - (y - 76) / 90, x, y, 1)), K, 1);
  part(() => poly([[88, 76], [128, 76], [137, 91], [91, 91]], (x, y) => pick(blue, 0.75 - (x - 88) / 140 - (y - 76) / 90, x, y, 1)), K, 1);
  line(38, 77, 66, 77, red[5]); line(90, 77, 118, 77, blue[5]);
  part(() => rect(15, 100, 135, 34, (x, y) => pick(steel, (y < 104 ? 0.85 : y > 125 ? 0.14 : 0.55 - (y - 104) / 90) - (x - 82) / 500 + (grain(x >> 3, y) - 0.5) * 0.1, x, y, 1)), K, 2);
  line(15, 104, 149, 104, steel[7]); line(15, 125, 149, 125, steel[0]);
  part(() => rect(29, 108, 43, 14, vgrad(108, 122, [red[4], red[3], red[2], red[1]], 1)), K, 2);
  part(() => rect(92, 108, 43, 14, vgrad(108, 122, [blue[4], blue[3], blue[2], blue[1]], 1)), K, 2);
  line(31, 109, 68, 109, red[5]); line(94, 109, 131, 109, blue[5]);
  for (const x of [21, 82, 143]) for (const y of [111, 129]) { part(() => oval(x, y, 3, 3, ball(x, y, 4, 4, steel.slice(2), 1)), K, 1); line(x - 1, y, x + 1, y, steel[1]); }
  for (let x = 26; x < 140; x += 11) { line(x, 130, x + 5, 130, steel[4]); }
  path([[44, 100], [52, 106], [50, 108]], steel[1]); path([[112, 126], [120, 131]], steel[0]);
  for (let i = 0; i < 2; i++) {
    const q = ((t + i * 12) % 24) / 24, big = Math.sin(q * Math.PI);
    const x = 41 + q * 82;
    part(() => arc(x, 83, 7 + 7 * big, 13 + 20 * big, Math.PI, Math.PI * 2, cyan[3], 3), cyan[0], 1);
    arc(x, 83, 7 + 7 * big, 13 + 20 * big, Math.PI * 1.15, Math.PI * 1.6, cyan[4]);
    arc(x, 83, 3 + 5 * big, 8 + 14 * big, Math.PI, Math.PI * 2, cyan[1]);
    oval(x, 84, 9 + 7 * big, 3, (a, b) => (a + b) % 2 ? cyan[2] : 0);
  }
  for (let i = 0; i < 22; i++) {
    const a = Math.PI * (1 + (i + (t % 8) / 8) / 22);
    const x = 82 + Math.cos(a) * 55, y = 74 + Math.sin(a) * 49;
    line(x, y, x - Math.sin(a) * 4, y + Math.cos(a) * 4, i % 2 ? cyan[3] : cyan[1], 2);
  }
  const gold = rgb('#ffe45c'), edge = rgb('#c4761c');
  star(28, 51, 11 * pulse(t % 24, 2, 5, 7, 12), gold, edge);
  star(137, 48, 11 * pulse(t % 24, 12, 15, 17, 22), gold, edge);
  star(82, 62, 8 * pulse(t, 30, 33, 35, 40), cyan[4], cyan[0]);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return magnetic_rail_floor_hi;
},
function(){
const quilted_vest_hi = (() => {
  // 中綿のキルティングベスト　12fps・48コマ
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
  const sw = Math.round(4 * wave(t, 48));
  const green = R('#0e2b26', '#153f36', '#1d5542', '#27684d', '#2f7a56', '#408f61', '#58a874', '#7cc08c');
  const brass = R('#6e4414', '#a9742a', '#d39c38', '#f2c14e', '#ffdc7a', '#fff2b0');
  const K = rgb('#08201c');
  const cloth = (x, y) => {
    const u = x + y + 6, v = x - y + 360;
    const a = u % 18, b = v % 18;
    const side = x < 52 ? 0.12 : x > 112 ? -0.2 : 0;
    if (a === 0 || b === 0) return green[1];
    if ((a === 1 || b === 1) && (u + v) % 6 < 3) return green[6];
    const dome = Math.min(a, 18 - a, b, 18 - b) / 9;
    const lean = (9 - a) * 0.014 + (9 - b) * 0.006;
    return pick(green, 0.32 + dome * 0.34 + lean + side, x, y, 1);
  };
  part(() => poly([[52, 17], [68, 17], [82, 50], [96, 17], [112, 17], [119, 25], [116, 54], [134, 70], [131 + sw, 141], [106 + sw, 148], [82 + sw / 2, 141], [58 + sw, 148], [33 + sw, 141], [30, 70], [48, 54], [45, 25]], cloth), K, 2);
  part(() => { poly([[54, 19], [68, 19], [80, 47], [67, 44]], (x, y) => pick(green, 0.34 - (y - 19) / 150, x, y, 1)); poly([[96, 19], [110, 19], [97, 44], [84, 47]], (x, y) => pick(green, 0.2 - (y - 19) / 150, x, y, 1)); }, K, 1);
  path([[57, 22], [69, 41], [77, 45]], green[5]); path([[107, 22], [95, 41], [87, 45]], green[4]);
  for (const [a, b, c] of [[[46, 54], [34, 71], 6], [[118, 54], [130, 71], 4]]) { line(a[0], a[1], b[0], b[1], green[c - 3], 7); line(a[0], a[1], b[0], b[1], green[c]); }
  const hem = p => { path(p, green[2], 8); path(p.map(q => [q[0], q[1] - 4]), green[5]); for (let i = 1; i < p.length; i++) for (let k = 0; k < 1; k += 0.14) line(p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k - 3, p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k + 2, green[1]); };
  hem([[36 + sw, 135], [58 + sw, 141], [79 + sw / 2, 135]]);
  hem([[86 + sw / 2, 135], [106 + sw, 141], [128 + sw, 135]]);
  line(82, 50, 82 + sw / 2, 139, green[2], 9);
  line(78, 52, 78 + sw / 2, 136, green[5]); line(87, 52, 87 + sw / 2, 136, green[1]);
  for (const [a, b] of [[[42, 105], [65, 113]], [[122, 105], [99, 113]]]) { line(a[0], a[1], b[0], b[1], green[0], 4); line(a[0], a[1] - 4, b[0], b[1] - 4, green[6], 2); line(a[0], a[1] + 3, b[0], b[1] + 3, green[4]); }
  for (let i = 0; i < 4; i++) {
    const y = 60 + i * 20, x = 82 + Math.round(sw * i / 8);
    oval(x + 1, y + 2, 6, 6, green[0]);
    part(() => oval(x, y, 5, 5, ball(x, y, 6, 6, brass, 1)), brass[0], 1);
    arc(x, y, 3, 3, 0, 6.3, brass[1]); px(x - 2, y - 2, rgb('#fffdf0'));
  }
  const k = Math.floor(t / 12);
  star(86, 58 + k * 20, 13 * pulse(t % 12, 0, 4, 5, 10), brass[5], brass[2]);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return quilted_vest_hi;
},
function(){
const matcha_tonic_hi = (() => {
  // 抹茶トニックの二層杯　12fps・24コマ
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
  const straw = R('#8c2236', '#c23a54', '#ff6b6b', '#ffa0a0', '#ffffff');
  const matcha = R('#2a5c1c', '#458a2c', '#58a434', '#6dbb3c', '#8acc4a', '#a9dc5c', '#d0ee92');
  const tonic = R('#5fb4c0', '#8fd4d8', '#a9e2e2', '#c4f0ea', '#dcf8f4', '#f2fffd');
  const glass = R('#7fb0c8', '#b4d8ea', '#d4ecf7', '#e9f8ff', '#ffffff');
  const K = rgb('#2b4a66');
  part(() => line(106, 16, 91, 72, straw[2], 7), straw[0], 1);
  const edge = x => 73 + Math.round(3.5 * Math.sin(x / 10 + t * Math.PI / 12));
  const inside = (x, y) => {
    const side = Math.abs(x - 82) / 38;
    if (y < 31) return pick(glass, 0.78 - side * 0.2, x, y, 1);
    if (y < 34) return matcha[6];
    const b = edge(x), deep = b + 12 + Math.round(5 * Math.sin(x / 5 - t * Math.PI / 12) + 3 * Math.sin(x / 3.3 + t * Math.PI / 6));
    const l = 0.62 - (x - 82) / 100;
    if (y < b - 5) return pick(matcha, l + (40 - y) / 220, x, y, 1);
    if (y < b) return pick(matcha, l - 0.22, x, y, 1);
    if (y < deep) {
      const q = (y - b) / (deep - b);
      return bayer(x, y) > q ? pick(matcha, l + 0.08 + q * 0.2, x, y, 1) : pick(tonic, 0.55, x, y, 1);
    }
    return pick(tonic, 0.7 - (x - 82) / 90 - Math.max(0, y - 126) / 40, x, y, 1);
  };
  part(() => poly([[43, 24], [121, 24], [111, 145], [53, 145]], inside), K, 2);
  const cube = (a, b, c, d, e, f) => {
    part(() => { poly([a, b, c, d], (x, y) => pick(tonic, 0.9 - (y - a[1]) / 50, x, y, 1)); poly([d, c, e, f], tonic[2]); }, tonic[1], 1);
    path([a, b, c, d, a], glass[4]);
    line(a[0] + 3, a[1] + 3, a[0] + 9, a[1] + 2, glass[4], 2);
  };
  cube([54, 43], [74, 39], [78, 56], [58, 60], [78, 64], [61, 67]);
  cube([82, 60], [101, 64], [97, 81], [78, 77], [95, 87], [78, 84]);
  const bx = [66, 97, 77, 102, 62, 88, 71, 94];
  for (let i = 0; i < 8; i++) {
    const y = 136 - ((t + i * 3) % 24) * 2.4, r = 1 + i % 3;
    if (y > edge(bx[i]) + 6) {
      oval(bx[i], y, r, r, glass[4]);
      if (r > 1) { oval(bx[i] + 1, y + 1, r - 1, r - 1, tonic[3]); px(bx[i] - 1, y - 1, glass[4]); }
    }
  }
  path([[50, 34], [52, 74], [58, 130]], glass[4], 3);
  path([[56, 36], [58, 70]], glass[3]);
  path([[114, 36], [108, 108]], glass[2]); path([[111, 42], [108, 78]], glass[4], 2);
  poly([[53, 134], [111, 134], [110, 145], [54, 145]], vgrad(134, 145, [glass[2], glass[1], glass[0]], 1));
  line(58, 137, 80, 137, glass[4], 2);
  for (let i = 0; i < 22; i++) { const x = 52 + (i * 31) % 62, y = 36 + (i * 47) % 92; if (x > 53 && x < 112) { px(x, y, glass[4]); if (i % 3 === 0) px(x, y + 1, glass[2]); } }
  part(() => arc(82, 24, 39, 7, 0, 6.3, glass[2], 2), K, 1);
  arc(82, 24, 39, 7, 0.4, 2.2, glass[4]);
  part(() => line(106, 16, 100, 38, straw[2], 7), straw[0], 1);
  for (let i = 0; i < 6; i++) line(103 - i * 1.6, 16 + i * 8, 110 - i * 1.6, 19 + i * 8, i < 3 ? straw[4] : straw[3], 2);
  line(104, 16, 99, 34, straw[3]);
  oval(106, 16, 3, 2, straw[0]);
  star(132, 53, 11 * pulse(t, 4, 9, 11, 16), rgb('#ffe45c'), rgb('#b9801c'));
  star(30, 106, 8 * pulse(t, 14, 18, 20, 24), glass[4], tonic[0]);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 24) + 24) % 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return matcha_tonic_hi;
},
function(){
const wooden_marionette_bird_hi = (() => {
  // 糸操りの木彫り鳥　12fps・24コマ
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
  const tilt = Math.round(7 * wave(t, 24)), f = wave(t, 12), b = Math.round(3.5 * wave(t, 24, 1.2));
  const hx = Math.round(3.5 * wave(t, 24, 2.4));
  const wood = R('#3e2012', '#5c3018', '#7d4a26', '#9a6030', '#b87a40', '#d69a58', '#f0be80');
  const blue = R('#122c5e', '#1c427e', '#2459a8', '#2f72c8', '#3f8fe0', '#62acf4', '#8cc8ff', '#c8e6ff');
  const belly = R('#b08450', '#d6ae72', '#ecc98c', '#f6dfae', '#fff2d4');
  const beak = R('#b84a0c', '#e87418', '#ff9a32', '#ffc064');
  const K = rgb('#14223e');
  const tipL = [24, 89 + b - 27 * f], tipR = [123, 106 + b - 25 * f];
  part(() => poly([[81, 90 + b], [106, 81 + b - 15 * f], tipR, [97, 108 + b]], (x, y) => pick(blue, 0.3 - (x - 81) / 200, x, y, 1)), K, 2);
  for (let i = 0; i < 3; i++) line(86, 93 + i * 5 + b, tipR[0] - 6 - i * 5, tipR[1] + i * 3 - 2, blue[3]);
  part(() => poly([[54, 95 + b], [17, 109 + b], [26, 114 + b], [16, 122 + b], [33, 123 + b], [59, 113 + b]], (x, y) => pick(blue, 0.2 + (x - 16) / 90, x, y, 1)), K, 2);
  line(20, 112 + b, 55, 104 + b, blue[5]); line(23, 120 + b, 57, 110 + b, blue[4]);
  part(() => oval(75, 103 + b, 31, 24, ball(75, 100 + b, 36, 30, blue, 1)), K, 2);
  oval(84, 112 + b, 18, 12, ball(82, 108 + b, 22, 17, belly, 1));
  for (let i = 0; i < 4; i++) arc(84, 106 + b + i * 4, 11 - i, 4, 0.7, 2.4, belly[1]);
  path([[60, 118 + b], [72, 123 + b], [86, 124 + b]], wood[3]);
  part(() => oval(106 + hx, 77 + b, 19, 19, ball(106 + hx, 77 + b, 21, 21, blue, 1)), K, 2);
  path([[97 + hx, 61 + b], [94 + hx, 53 + b], [101 + hx, 58 + b], [103 + hx, 50 + b], [108 + hx, 59 + b]], blue[4], 2);
  part(() => poly([[121 + hx, 70 + b], [148 + hx, 81 + b + hx], [121 + hx, 87 + b]], (x, y) => pick(beak, 0.85 - (y - 70 - b) / 24, x, y, 1)), rgb('#6a2c06'), 1);
  line(122 + hx, 79 + b, 144 + hx, 81 + b + hx, beak[0]);
  oval(111 + hx, 73 + b, 6, 6, rgb('#fffefd')); arc(111 + hx, 73 + b, 6, 6, 0, 6.3, blue[1]);
  oval(112 + hx, 73 + b, 3, 4, K); rect(110 + hx, 71 + b, 2, 2, rgb('#ffffff'));
  oval(104 + hx, 87 + b, 5, 3, (x, y) => (x + y) % 2 ? beak[2] : blue[4]);
  const wing = [[75, 93 + b], [58, 86 + b - 20 * f], tipL, [35, 102 + b - 14 * f], [49, 109 + b - 8 * f], [78, 113 + b]];
  part(() => poly(wing, (x, y) => pick(blue, 0.95 - Math.hypot(x - 72, y - 92 - b) / 95, x, y, 1)), K, 2);
  for (let i = 0; i < 3; i++) path([[72, 99 + b + i * 5], [51, 95 + b + i * 4 - 13 * f], [28 + i * 9, 92 + b + i * 6 - 24 * f + i * 6 * f]], blue[i ? 3 : 7], 2);
  for (let i = 0; i < 4; i++) arc(61 + i * 4, 101 + b - 5 * f, 6, 4, 0.2, 2.6, blue[2]);
  oval(70, 96 + b, 4, 4, ball(70, 96 + b, 4, 4, wood, 1)); px(70, 96 + b, wood[0]);
  const dx = Math.round(3 * f);
  for (const lx of [65, 87]) {
    part(() => { line(lx, 126 + b, lx + dx, 138 + b, beak[2], 4); line(lx + dx - 4, 142 + b, lx + dx + 9, 142 + b, beak[2], 4); line(lx + dx, 139 + b, lx + dx, 143 + b, beak[2], 4); }, rgb('#6a2c06'), 1);
    line(lx - 1, 127 + b, lx + dx - 1, 137 + b, beak[3]);
  }
  const strings = [[44, 25 - tilt, tipL[0] + 2, tipL[1]], [121, 25 + tilt, tipR[0], tipR[1]], [92, 35, 104 + hx, 58 + b], [69, 33, 67, 80 + b]];
  for (const [ax, ay, cx, cy] of strings) { line(ax, ay, cx, cy, rgb('#8c86a0')); oval(cx, cy, 2, 2, wood[2]); }
  part(() => line(82, 15, 82, 38, wood[3], 8), wood[0], 2);
  line(80, 17, 80, 36, wood[5], 2);
  part(() => line(39, 24 - tilt, 126, 24 + tilt, wood[4], 9), wood[0], 2);
  line(41, 21 - tilt, 123, 21 + tilt, wood[6]); line(43, 27 - tilt, 122, 27 + tilt, wood[2], 2);
  path([[56, 24 - tilt / 2], [70, 23], [76, 25]], wood[2]); path([[92, 24], [108, 25 + tilt / 2]], wood[2]);
  for (const [ax, ay] of [[44, 24 - tilt], [121, 24 + tilt], [82, 24]]) { part(() => oval(ax, ay, 4, 4, ball(ax, ay, 5, 5, wood, 1)), wood[0], 1); px(ax - 1, ay - 1, wood[6]); }
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 24) + 24) % 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return wooden_marionette_bird_hi;
},
function(){
const archery_compound_bow_hi = (() => {
  // 洋弓アーチェリーの的射ち　12fps・48コマ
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
  const d = t < 20 ? Math.min(1, t / 14) : 0;
  const nx = 43 - Math.round(24 * d), bend = Math.round(5 * d);
  const limbC = R('#24203a', '#36324c', '#4a4560', '#635e80', '#78718f', '#a49ec0');
  const metal = R('#63688a', '#8b90a8', '#b4b8cc', '#d6d9e8', '#ffffff');
  const wood = R('#5e3818', '#8a5628', '#a86e34', '#c98b4a', '#e8b272');
  const K = rgb('#1c1430');
  part(() => { line(125, 114, 114, 147, wood[2], 7); line(135, 114, 147, 147, wood[2], 7); }, K, 1);
  line(123, 114, 112, 145, wood[4], 2); line(137, 114, 148, 144, wood[0], 2);
  const ring = [R('#a9aec4', '#d4d8e8', '#f4f4ff', '#ffffff'), R('#181428', '#2c2840', '#423e5a', '#5c5878'), R('#1c4a9c', '#2c66cc', '#3f82ee', '#74aaff'), R('#94202e', '#c0303e', '#e84a55', '#ff8288'), R('#c08a10', '#ecb820', '#ffd83d', '#fff09a')];
  part(() => oval(132, 82, 18, 44, (x, y) => {
    const u = (x - 132) / 18, v = (y - 82) / 44, q = Math.hypot(u, v);
    const i = q > 0.82 ? 0 : q > 0.64 ? 1 : q > 0.45 ? 2 : q > 0.24 ? 3 : 4;
    return pick(ring[i], 0.62 - u * 0.25 - v * 0.3 + (grain(x >> 1, y >> 1) - 0.5) * 0.2, x, y, 1);
  }), K, 2);
  for (const q of [0.82, 0.64, 0.45, 0.24]) arc(132, 82, 18 * q, 44 * q, 0, 6.3, K);
  arc(132, 82, 16, 41, 3.4, 4.4, rgb('#ffffff'), 2);
  oval(132, 82, 2, 4, ring[4][0]);
  const limb = [[43 - bend, 25], [58, 42], [62, 62], [51, 73], [51, 91], [62, 102], [58, 123], [43 - bend, 140]];
  part(() => path(limb, limbC[2], 9), K, 2);
  path([[46 - bend, 26], [59, 42], [61, 60]], limbC[5], 2);
  path([[61, 106], [57, 121], [46 - bend, 136]], limbC[3], 2);
  path([[55, 72], [55, 92]], limbC[4]);
  part(() => rect(47, 71, 11, 23, tube(47, 58, R('#3a1c2c', '#5c2c40', '#7c3c52', '#a45a6c'), 1)), K, 1);
  for (let y = 74; y < 93; y += 4) line(47, y, 57, y + 2, rgb('#2a101e'));
  path([[42 - bend, 23], [nx, 82], [42 - bend, 142]], metal[3]);
  line(36 - bend, 23, 36 - bend, 142, metal[1]);
  for (const y of [23, 142]) {
    const a = d * 2.4 + (t > 20 && t < 26 ? wave(t, 4) : 0);
    const cx = 41 - bend;
    part(() => oval(cx, y, 10, 10, ball(cx, y, 11, 11, metal, 1)), K, 2);
    arc(cx, y, 7, 7, 0, 6.3, metal[0]);
    for (let i = 0; i < 3; i++) {
      const q = a + i * Math.PI * 2 / 3;
      oval(cx + Math.cos(q) * 4.5, y + Math.sin(q) * 4.5, 2, 2, K);
    }
    oval(cx, y, 2, 2, rgb('#e84a55')); px(cx - 1, y - 1, rgb('#ffffff'));
  }
  let tail = null;
  if (t < 20) tail = nx;
  else if (t < 24) tail = 19 + (t - 20) * 15;
  else if (t < 40) tail = 79;
  else if (t >= 42) tail = 43;
  if (tail !== null) {
    const wob = t >= 24 && t < 32 ? Math.round(5 * wave(t, 4) * (32 - t) / 8) : 0;
    part(() => line(tail, 82 + wob, tail + 52, 82, wood[3], 3), K, 1);
    line(tail, 81 + wob, tail + 52, 81, wood[4]);
    const fl = R('#8c2030', '#c2303e', '#e84a55', '#ff8a8e');
    part(() => { poly([[tail, 81 + wob], [tail - 5, 72 + wob], [tail + 9, 72 + wob], [tail + 17, 81 + wob]], (x, y) => pick(fl, 0.85 - (y - 72 - wob) / 14, x, y, 1)); poly([[tail, 84 + wob], [tail - 5, 93 + wob], [tail + 9, 93 + wob], [tail + 17, 84 + wob]], (x, y) => pick(fl, 0.2 + (y - 84 - wob) / 20, x, y, 1)); }, K, 1);
    for (let i = 0; i < 3; i++) { line(tail - 1 + i * 4, 73 + wob, tail + 5 + i * 4, 80 + wob, fl[3]); line(tail - 1 + i * 4, 92 + wob, tail + 5 + i * 4, 85 + wob, fl[1]); }
    if (t < 24 || t >= 42) { part(() => poly([[tail + 51, 76], [tail + 62, 82], [tail + 51, 89]], metal[2]), K, 1); line(tail + 52, 78, tail + 59, 82, metal[4]); }
  }
  if (t >= 21 && t < 25) for (const [x, y, c] of [[22, 68, 3], [30, 97, 2], [14, 103, 1]]) line(x, y, x + 26, y, metal[c], 2);
  star(133, 48, 11 * pulse(t, 23, 26, 28, 34), rgb('#ffe45c'), rgb('#b9701c'));
  star(108, 110, 11 * pulse(t, 25, 28, 30, 36), rgb('#ffffff'), rgb('#3f82ee'));
  star(146, 108, 8 * pulse(t, 27, 30, 32, 38), rgb('#ffb45c'), rgb('#c2303e'));
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return archery_compound_bow_hi;
},
function(){
const stained_glass_sun_hi = (() => {
  // 太陽のステンドグラス飾り　12fps・48コマ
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
  const tau = Math.PI * 2, beam = t / 48 * tau;
  const gold = R('#5c3608', '#8f5d1c', '#b87c22', '#d99a2b', '#f2bc48', '#ffe58a', '#fffbe0');
  const red = R('#a02c0c', '#c4400e', '#e85a24', '#ff7a2a', '#ff9c48');
  const orange = R('#d86408', '#f07814', '#ff8f2a', '#ffa83c', '#ffc468');
  const yellow = R('#e8a410', '#ffc022', '#ffd93b', '#ffe866', '#fff29a', '#fffcd8');
  const near = a => Math.abs(((a - beam) % tau + tau * 1.5) % tau - Math.PI);
  part(() => arc(82, 21, 8, 8, 0, tau, gold[3], 3), gold[0], 1);
  arc(82, 21, 8, 8, 3.4, 4.8, gold[5]);
  const heart = ball(82, 89, 13, 13, yellow, 1), warm = orange.concat(yellow[4]);
  part(() => oval(82, 89, 61, 61, (x, y) => {
    const dx = x - 82, dy = y - 89, r = Math.hypot(dx, dy), th = Math.atan2(dy, dx);
    const a = (th + tau + Math.PI / 2) % tau;
    const seg = a / tau * 12 + 0.5, f = seg - Math.floor(seg);
    const reach = 41 + 20 * (1 - Math.abs(f - 0.5) * 2);
    if (r > reach) return 0;
    const lit = Math.max(0, 1 - near(th) / 1.1);
    const frame = () => pick(gold, 0.55 - (dx + dy) / 190 + lit * 0.3, x, y, 1);
    if (r > 35) {
      const edge = Math.min(f, 1 - f) * r * 0.52;
      if (r > reach - 4 || r < 38 || edge < 1.6) return frame();
      const l = 0.3 + lit * 0.55 + (0.5 - f) * 0.35 + (grain(x >> 1, y >> 1) - 0.5) * 0.18 - (r - 38) / 90;
      return pick(Math.floor(seg) % 2 ? red : orange, l, x, y, 1);
    }
    if (r > 30) return frame();
    const s6 = a / tau * 6 + r / 32, g = s6 - Math.floor(s6);
    if (r < 14 && r > 10.5) return frame();
    if (r <= 10.5) return heart(x, y);
    if (g * r < 2) return frame();
    const l = 0.28 + lit * 0.6 + (1 - g) * 0.2 + (grain(x >> 1, y >> 1) - 0.5) * 0.16;
    return pick(Math.floor(s6) % 2 ? warm : yellow, l, x, y, 1);
  }), gold[0], 2);
  arc(82, 89, 27, 27, 3.3, 4.5, yellow[5], 2);
  arc(82, 89, 33, 33, 3.2, 4.7, gold[6]);
  line(74, 84, 80, 81, rgb('#ffffff'), 2);
  star(82 + Math.cos(beam) * 46, 89 + Math.sin(beam) * 46, 10, rgb('#ffffff'), gold[4]);
  star(25, 39, 11 * pulse(t, 6, 12, 14, 20), yellow[4], gold[2]);
  star(139, 139, 10 * pulse(t, 28, 34, 36, 42), yellow[4], gold[2]);
  star(141, 42, 7 * pulse(t, 18, 23, 25, 30), yellow[5], gold[2]);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stained_glass_sun_hi;
},
function(){
const kalimba_thumb_piano_hi = (() => {
  // 椰子殻の丸カリンバ　12fps・48コマ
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
  const shell = R('#1e0c08', '#33170e', '#4a2618', '#64341c', '#7a4222', '#95582c');
  const face = R('#7a4222', '#96562a', '#b9743a', '#cc8a48', '#dc9d58', '#ecb26c', '#f4c583', '#fddca6');
  const metal = R('#5c617c', '#8d93ad', '#b4b9cc', '#d8dcea', '#eef1f8', '#ffffff');
  const glow = R('#c4861c', '#ffb830', '#ffd24a', '#ffe680', '#fff0b0', '#fffce8');
  const K = rgb('#170806');
  part(() => oval(82, 86, 63, 63, (x, y) => {
    const base = ball(82, 86, 66, 66, shell, 1)(x, y);
    const n = grain(x >> 1, y >> 1), fiber = grain(x >> 3, y);
    return n < 0.06 ? shell[1] : fiber > 0.91 ? shell[5] : base;
  }), K, 2);
  arc(82, 86, 58, 58, 3.3, 4.6, shell[5], 2);
  part(() => oval(82, 84, 52, 52, (x, y) => {
    const r = Math.hypot((x - 97) * 0.8, y - 146);
    const ring = (r + 3 * Math.sin(x / 12) + grain(x >> 2, y >> 2) * 2) % 12;
    const l = 0.72 - (x - 82) / 210 - (y - 84) / 190 - (ring < 2 ? 0.26 : ring > 9 ? -0.1 : 0);
    return pick(face, l, x, y, 1);
  }), shell[2], 2);
  arc(82, 84, 49, 49, 0.3, 1.9, face[2]);
  part(() => oval(82, 119, 15, 12, vgrad(107, 131, [shell[0], shell[0], shell[2]], 1)), shell[2], 2);
  arc(82, 119, 18, 15, 0, 6.3, face[1]); arc(82, 119, 18, 15, 0.3, 2.8, face[7]);
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, x = 82 + Math.cos(a) * 21.5, y = 119 + Math.sin(a) * 18; oval(x, y, 1, 1, shell[3]); px(x, y - 2, face[7]); }
  oval(82, 66, 36, 5, (x, y) => (x + y) % 2 ? face[1] : 0);
  part(() => rect(41, 46, 83, 8, vgrad(46, 54, [metal[3], metal[2], metal[1], metal[0]], 1)), K, 1);
  const order = [4, 3, 5, 2, 6, 1, 7, 4];
  const on = order[Math.floor(t / 6)], age = t % 6;
  const len = [31, 38, 46, 53, 63, 53, 46, 38, 31];
  let tip = [82, 103];
  for (let i = 0; i < 9; i++) {
    const x = 41 + i * 9.5;
    let end = 41 + len[i];
    if (i === on) { end += age < 2 ? 4 : age < 4 ? -2 : 0; tip = [x + 3, end]; }
    const hot = i === on && age < 4;
    oval(x + 5, end + 1, 3, 3, face[1]);
    part(() => { rect(x, 38, 7, end - 41, tube(x, x + 7, hot ? glow : metal, 1)); oval(x + 3, end - 3, 3, 3, hot ? glow[3] : metal[3]); }, metal[0], 1);
    line(x + 1, 42, x + 1, end - 4, hot ? glow[5] : metal[5]);
    px(x + 3, end - 3, metal[5]);
  }
  part(() => rect(39, 60, 87, 6, vgrad(60, 66, [metal[4], metal[3], metal[1]], 1)), K, 1);
  line(41, 61, 123, 61, metal[5]);
  for (const x of [43, 121]) { oval(x, 63, 2, 2, metal[0]); px(x - 1, 62, metal[5]); }
  const r = 5 + age * 4;
  arc(tip[0], tip[1], r, r * 0.7, 0.15, 3.0, age < 3 ? glow[4] : glow[2], 2);
  if (age > 1) arc(tip[0], tip[1], r - 7, (r - 7) * 0.7, 0.3, 2.85, glow[age < 4 ? 3 : 1]);
  if (age < 4) star(tip[0], tip[1] + 6, 7 - age, rgb('#ffffff'), glow[1]);
  star(136, 29, 11 * pulse(t, 2, 6, 8, 14), glow[3], glow[0]);
  star(27, 138, 10 * pulse(t, 26, 30, 32, 38), glow[3], glow[0]);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return kalimba_thumb_piano_hi;
},
function(){
const raw_amethyst_cluster_hi = (() => {
  // 紫水晶の群晶原石　12fps・48コマ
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
  const am = R('#1e0c3e', '#31145c', '#46207c', '#5a2a98', '#6c34b4', '#8448cc', '#9a5ce0', '#b07cf0', '#c69aff', '#dcc2ff', '#f4eaff');
  const rock = R('#38283c', '#4c3a50', '#5e4d62', '#75647a', '#8d7a86', '#b7a4ac', '#d8c8cc');
  const K = rgb('#14082c');
  const k = Math.floor(t / 8), flash = pulse(t % 8, 0, 3, 4, 8);
  const gem = (bx, by, deg, len, w, id) => {
    const a = deg * Math.PI / 180, ux = Math.sin(a), uy = -Math.cos(a), nx = Math.cos(a), ny = Math.sin(a);
    const P = (l, s) => [bx + ux * l + nx * s, by + uy * l + ny * s];
    const boost = id === k ? flash * 0.18 : 0;
    const face = base => (x, y) => {
      const l = ((x - bx) * ux + (y - by) * uy) / len;
      return pick(am, base + l * 0.28 + boost, x, y, 1);
    };
    part(() => {
      poly([P(0, -w), P(len - w, -w), P(len, 0), P(0, 0)], face(0.4));
      poly([P(0, 0), P(len, 0), P(len - w, w), P(0, w)], face(0.16));
      poly([P(0, -w * 0.5), P(len - w - 4, -w * 0.5), P(len - w - 4, 0), P(0, 0)], face(0.5));
      poly([P(len - w, -w), P(len, 0), P(len - w - 5, 0)], face(0.6));
      poly([P(len - w - 5, 0), P(len, 0), P(len - w, w)], face(0.25));
    }, K, 2);
    line(...P(1, 0), ...P(len - w - 5, 0), am[8]);
    line(...P(len - w, -w), ...P(len - w - 5, 0), am[9]);
    line(...P(len - w, w), ...P(len - w - 5, 0), am[6]);
    line(...P(8, -w + 3), ...P(len - w - 7, -w + 3), am[9], 2);
    line(...P(len * 0.3, w * 0.55), ...P(len * 0.5, w * 0.55), am[6]);
    line(...P(len * 0.45, -w * 0.75), ...P(len * 0.6, -w * 0.3), am[7]);
  };
  gem(58, 119, -46, 50, 9, 1);
  gem(108, 119, 47, 48, 9, 4);
  gem(67, 117, -24, 82, 12, 3);
  gem(101, 119, 25, 75, 12, 2);
  gem(82, 121, 2, 101, 15, 0);
  gem(53, 129, -62, 31, 7, -1);
  gem(114, 129, 64, 29, 7, -1);
  part(() => poly([[24, 129], [42, 114], [64, 121], [84, 114], [106, 124], [125, 114], [143, 129], [132, 145], [101, 149], [42, 147]], (x, y) => {
    const n = grain(x >> 2, y >> 2), m = grain(x, y);
    return pick(rock, 0.78 - (y - 114) / 52 - (x - 82) / 320 + (n - 0.5) * 0.5 + (m - 0.5) * 0.2, x, y, 1);
  }), rgb('#1e1224'), 2);
  path([[42, 118], [53, 131], [44, 144]], rock[0], 2); path([[84, 118], [90, 137], [103, 147]], rock[0], 2);
  path([[125, 118], [118, 130], [132, 142]], rock[0], 2); path([[53, 131], [66, 137], [90, 137]], rock[1]);
  path([[43, 117], [62, 124]], rock[6]); path([[95, 122], [106, 127], [122, 117]], rock[5]);
  for (const [x, y] of [[60, 140], [110, 135], [75, 124]]) { poly([[x, y - 4], [x + 3, y], [x, y + 2], [x - 2, y]], am[6]); px(x - 1, y - 2, am[9]); }
  gem(72, 135, -20, 28, 7, 5);
  gem(94, 138, 28, 22, 5, -1);
  const spots = [[83, 36], [41, 83], [115, 58], [53, 58], [129, 87], [77, 83]];
  star(spots[k][0], spots[k][1], 15 * flash, rgb('#ffffff'), am[7]);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return raw_amethyst_cluster_hi;
},
function(){
const wooden_butter_dish_hi = (() => {
  // 木ぶたバターケース　12fps・48コマ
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
  const lift = Math.round(26 * pulse(t, 4, 16, 30, 44));
  const china = R('#8b90ac', '#a9aec6', '#c4c9de', '#dce0ee', '#eef0fa', '#fbfcff');
  const wood = R('#4c2810', '#6a3818', '#8a4f27', '#a26332', '#bb7a3e', '#d29450', '#e8b06a', '#f8cc90');
  const butter = R('#c08818', '#eaa928', '#ffc634', '#ffd64a', '#ffe474', '#fff0a0', '#fffad4');
  const K = rgb('#3a2a40');
  part(() => oval(82, 126, 65, 20, ball(82, 116, 76, 36, china, 1)), rgb('#55597a'), 2);
  oval(82, 122, 56, 13, vgrad(109, 135, [china[2], china[4], china[5]], 1));
  arc(82, 122, 56, 13, 3.2, 6.2, china[1]);
  oval(86, 123, 36, 6, (x, y) => (x + y) % 2 ? china[2] : 0);
  part(() => poly([[43, 87], [54, 72], [121, 72], [121, 110], [110, 125], [43, 125]], butter[3]), rgb('#8a5a10'), 2);
  poly([[43, 87], [54, 72], [121, 72], [110, 87]], (x, y) => pick(butter, 0.95 - (x - 43) / 300, x, y, 1));
  poly([[43, 87], [110, 87], [110, 125], [43, 125]], (x, y) => pick(butter, 0.66 - (y - 87) / 150 - (x - 43) / 500, x, y, 1));
  poly([[110, 87], [121, 72], [121, 110], [110, 125]], (x, y) => pick(butter, 0.22 - (y - 80) / 400, x, y, 1));
  line(44, 87, 109, 87, butter[6]); line(110, 87, 120, 73, butter[5]);
  path([[58, 79], [66, 76], [78, 79], [92, 76]], butter[4], 2);
  for (let i = 0; i < 18; i++) px(47 + (i * 23) % 60, 92 + (i * 13) % 28, butter[i % 3 ? 4 : 2]);
  const ly = -lift;
  part(() => poly([[28, 109 + ly], [31, 65 + ly], [46, 50 + ly], [119, 50 + ly], [133, 65 + ly], [136, 109 + ly]], (x, y) => {
    const v = y - ly;
    const vein = Math.sin((v + 4 * Math.sin(x / 18) + 2 * Math.sin(x / 7)) * 0.95) * 0.11 + (grain(x >> 3, y - ly) - 0.5) * 0.12;
    if (v < 64) return pick(wood, 0.84 + vein - (x - 82) / 420, x, y, 1);
    if (v > 96) return pick(wood, 0.24 + vein - (x - 82) / 420, x, y, 1);
    return pick(wood, 0.56 + vein - (x - 82) / 230, x, y, 1);
  }), wood[0], 2);
  line(32, 64 + ly, 132, 64 + ly, wood[7], 2); line(31, 66 + ly, 133, 66 + ly, wood[2]);
  line(30, 96 + ly, 134, 96 + ly, wood[1], 2); line(30, 98 + ly, 134, 98 + ly, wood[4]);
  line(30, 107 + ly, 134, 107 + ly, wood[0]);
  arc(54, 80 + ly, 9, 4, 0, 6.3, wood[2]); arc(54, 80 + ly, 4, 2, 0, 6.3, wood[1]);
  path([[47, 52 + ly], [33, 66 + ly], [30, 105 + ly]], wood[6]);
  part(() => { rect(70, 36 + ly, 26, 9, tube(70, 96, wood.slice(2), 1)); rect(74, 45 + ly, 18, 7, wood[2]); }, wood[0], 2);
  line(73, 38 + ly, 87, 38 + ly, wood[7], 2); line(75, 46 + ly, 90, 46 + ly, wood[1]);
  part(() => poly([[19, 122], [36, 128], [128, 128], [145, 122], [136, 141], [113, 149], [50, 149], [28, 141]], (x, y) => {
    const u = (x - 82) / 64;
    return pick(china, 0.82 - Math.max(0, u) * 0.55 - Math.max(0, y - 136) / 26 + (u < -0.75 ? 0.15 : 0), x, y, 1);
  }), rgb('#55597a'), 2);
  line(21, 123, 36, 129, china[5]); line(36, 129, 128, 129, china[5]); line(128, 129, 143, 123, china[3]);
  arc(82, 130, 48, 10, 0.6, 2.54, china[1]);
  path([[38, 134], [64, 137]], china[5], 2); line(70, 138, 76, 138, china[5], 2);
  if (lift > 14) star(58, 101, 13 * pulse(t, 17, 22, 25, 30), rgb('#ffffff'), butter[2]);
  star(140, 40, 11 * pulse(t, 24, 29, 31, 38), butter[5], butter[0]);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return wooden_butter_dish_hi;
},
function(){
const prism_beam_split_hi = (() => {
  // 七色に分かれるプリズム光　12fps・24コマ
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
  const bands = [R('#b82030', '#ff4a55', '#ffa8ae'), R('#c25c08', '#ff9530', '#ffd0a0'), R('#c2a00c', '#ffe13b', '#fff6ac'), R('#22903a', '#4ed35f', '#b4f4bc'), R('#1474b8', '#38b8f5', '#b0e6ff'), R('#28369c', '#4a62e8', '#acbaff'), R('#6c2ca0', '#a550e0', '#dab0fa')];
  const glass = R('#4a7ea8', '#6ea4c8', '#8cc0dc', '#a5d6ee', '#c6e8f8', '#dff6ff', '#ffffff');
  for (let i = 0; i < 7; i++) {
    const y = 22 + i * 17, c = bands[i];
    part(() => poly([[94, 72 + i * 2], [148, y], [148, y + 13], [94, 75 + i * 2]], (x, yy) => {
      const mid = 73 + i * 2 + (y + 6 - 73 - i * 2) * (x - 94) / 54;
      const e = (yy - mid) / (1 + 6 * (x - 94) / 54);
      const wavepos = (x + i * 6 - t * 2 + 96) % 24;
      if (wavepos < 4) return c[2];
      return e < -0.45 ? pick([c[1], c[2]], 0.3, x, yy, 1) : e > 0.4 ? pick([c[0], c[1]], 0.3, x, yy, 1) : c[1];
    }), c[0], 1);
  }
  part(() => line(17, 104, 66, 80, rgb('#e8f8ff'), 9), glass[1], 2);
  line(17, 104, 66, 80, rgb('#ffffff'), 3);
  for (let i = 0; i < 4; i++) {
    const q = ((t + i * 6) % 24) / 24;
    const x = 19 + q * 42, y = 103 - q * 20.6;
    line(x, y, x + 6, y - 3, glass[3], 3);
  }
  part(() => poly([[80, 31], [121, 117], [39, 117]], (x, y) => {
    const u = (x - 80) / 42, v = (y - 31) / 86;
    return pick(glass, 0.8 - u * 0.28 - v * 0.18 + 0.12 * Math.sin((x * 2 + y) / 17), x, y, 1);
  }), rgb('#1e3a5c'), 2);
  poly([[82, 42], [114, 110], [82, 94]], (x, y) => pick(glass, 0.42 + (y - 42) / 260, x, y, 1));
  poly([[114, 110], [82, 94], [46, 112]], (x, y) => pick(glass, 0.6 - (y - 94) / 80, x, y, 1));
  path([[80, 35], [82, 94], [44, 114]], glass[1], 2); line(82, 94, 118, 114, glass[1], 2);
  path([[80, 40], [47, 110]], glass[6], 2); line(48, 114, 112, 114, glass[4], 2);
  path([[73, 55], [55, 94]], glass[5]); path([[72, 50], [59, 77]], glass[6], 3);
  part(() => poly([[66, 77], [96, 72], [96, 78], [66, 84]], (x, y) => pick([glass[5], glass[6]], 0.5 + 0.4 * Math.sin((x - t) / 2), x, y, 1)), glass[3], 1);
  for (let i = 0; i < 7; i++) line(98, 73 + i * 2, 110, 68 + i * 4, bands[i][1]);
  for (let i = 0; i < 9; i++) {
    const q = ((t + i * 8) % 24) / 24;
    const x = 120 + (i * 13) % 28, y = 30 + (i * 37) % 108 + q * 4;
    if (q < 0.4) { px(x, y, rgb('#ffffff')); px(x + 1, y, bands[i % 7][2]); }
  }
  star(98, 80, 9 + 6 * pulse(t % 12, 0, 4, 6, 12), rgb('#ffffff'), glass[2]);
  star(33, 42, 10 * pulse(t, 4, 8, 10, 15), rgb('#ffe13b'), rgb('#b97c14'));
  star(64, 137, 10 * pulse(t, 14, 18, 20, 24), rgb('#ffe9f4'), rgb('#a550e0'));
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 24) + 24) % 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return prism_beam_split_hi;
}
]);
