window.pixelBatch("7921-16bit",[
function(){
const mesh_produce_bag_16bit = (() => {
  // 果物の見える網袋　12fps・48コマ
  const N = 68;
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
  const K = rgb("#251728"), W = rgb("#fffefd");
  function R(s) { return s.split(" ").map(rgb); }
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.min(j, h - 1 - j);
      const cut = d < r ? Math.round(r - Math.sqrt(r * r - (r - d - 0.5) * (r - d - 0.5))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
    }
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
      else if (w === 2) { const a = Math.round(x), b = Math.round(y); px(a, b, c); px(a + 1, b, c); px(a, b + 1, c); px(a + 1, b + 1, c); }
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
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
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  function hash(a, b) {
    let n = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  const art = (t) => {
    const net = R("#8a6c48 #b89a6c #e2cc9c #fff0cc");
    const sway = wave(t, 48) * 4;
    const stretch = Math.round(wave(t, 24));
    const dx = (y) => Math.round(sway * (y - 8) / 52);
    // 持ち手
    for (const s of [-1, 1]) {
      part(() => { path([[34 + s * 2, 8], [34 + s * 7 + dx(12), 11], [34 + s * 11 + dx(20), 20], [34 + s * 14 + dx(27), 28]], net[s < 0 ? 2 : 1], 3); }, net[0]);
    }
    // 袋の形
    const half = (y) => { const u = (y - 26) / (34 + stretch); if (u < 0 || u > 1) return -1; return u < 0.55 ? 15 + 11 * Math.sin(u / 0.55 * Math.PI / 2) : 26 * Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.55) / 0.47, 2))); };
    part(() => { for (let y = 26; y <= 60 + stretch; y++) { const w = Math.round(half(y)); if (w < 0) continue; for (let x = 34 - w; x <= 34 + w; x++) px(x + dx(y), y, rgb("#f4e6c4")); } }, net[0]);
    // 果物
    function fruit(x, y, r, ramp, apple) {
      const X = x + dx(y);
      part(() => { oval(X, y, r, r - (apple ? 0 : 0.5), ball(X - 2, y - 2, r * 1.4, r * 1.4, ramp)); }, ramp[0]);
      rect(X - 4, y - 4, 3, 2, W);
      if (apple) { line(X, y - r + 2, X + 1, y - r - 3, rgb("#6a3418"), 2); part(() => { oval(X + 5, y - r - 1, 3, 1.5, rgb("#58b83c")); }); }
      else { px(X + 2, y - r + 3, rgb("#3c7a2c")); px(X + 3, y - r + 3, rgb("#7ac048")); for (let k = 0; k < 7; k++) px(X - 4 + hash(k, x) * 9, y - 2 + hash(k, y) * 7, ramp[4]); }
    }
    const org = R("#8a2c0c #d05810 #ff8a1c #ffb23c #ffdc80");
    const red = R("#5c0c28 #a0142c #e02c38 #ff6458 #ffb0a0");
    fruit(23, 40, 9, org, false);
    fruit(43, 38, 10, red, true);
    fruit(21, 50, 8, red, true);
    fruit(46, 49, 9, org, false);
    fruit(33, 50 + stretch, 9, org, false);
    // 網目
    for (let y = 27; y <= 59 + stretch; y++) {
      const w = Math.round(half(y)) - 1;
      for (let i = -w; i <= w; i++) {
        const v = y - 27 - stretch * (y - 27) / 34;
        const a = ((Math.round(i + v) % 8) + 8) % 8, b = ((Math.round(i - v) % 8) + 8) % 8;
        if (a === 0 || b === 0) {
          const x = 34 + i + dx(y);
          px(x, y, a === 0 && b === 0 ? net[0] : (i < 6 ? net[3] : net[2]));
          if (a === 0 && b === 0) px(x, y - 1, W);
        }
      }
    }
    // 口の縁と留め
    part(() => { for (let y = 25; y <= 29; y++) rect(18 + dx(y), y, 33, 1, pick([net[3], net[2], net[1]], (y - 25) / 5, 0, 0, 0)); }, net[0]);
    for (let x = 20; x < 50; x += 3) px(x + dx(27), 27, net[0]);
    part(() => { rr(30, 5, 9, 6, 2, tube(30, 39, R("#5a3020 #8a5030 #c48850 #ecbc80"))); });
    star(57, 20, 3 * pulse(t, 6, 10, 14, 20), rgb("#ffe45c"));
    star(10, 24, 3 * pulse(t, 28, 33, 37, 44), rgb("#ffe45c"));
  };

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mesh_produce_bag_16bit;
},
function(){
const foot_arch_tendon_16bit = (() => {
  // 土踏まずのアーチと腱　12fps・48コマ
  const N = 68;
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
  const K = rgb("#251728"), W = rgb("#fffefd");
  function R(s) { return s.split(" ").map(rgb); }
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.min(j, h - 1 - j);
      const cut = d < r ? Math.round(r - Math.sqrt(r * r - (r - d - 0.5) * (r - d - 0.5))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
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
      else if (w === 2) { const a = Math.round(x), b = Math.round(y); px(a, b, c); px(a + 1, b, c); px(a, b + 1, c); px(a + 1, b + 1, c); }
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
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
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }

  const art = (t) => {
    const skin = R("#a85c50 #d88a6e #f2b496 #ffd8c0 #ffeee0");
    const bone = R("#9c7c5c #cfb288 #f2dcae #fff2d4 #fffefd");
    const red = R("#6a0c28 #a81834 #e83848 #ff847c");
    let d = 0;
    if (t >= 4 && t < 18) { const u = (t - 4) / 14; d = u * u * (3 - 2 * u); }
    else if (t >= 18 && t < 26) d = 1;
    else if (t >= 26 && t < 46) { const u = (t - 26) / 20; d = Math.exp(-4.5 * u) * Math.cos(u * 11); }
    const k = 6 * d;
    // 足の輪郭
    part(() => {
      poly([[13, 22 + k], [29, 22 + k], [31, 31 + k], [38, 37 + k], [48, 42 + k * 0.6], [56, 46 + k * 0.2], [62, 50], [62, 55], [58, 58], [47, 58], [41, 55], [34, 53 + k], [26, 53 + k], [20, 58], [11, 58], [7, 52], [8, 44], [13, 36 + k]], ball(24, 32 + k, 44, 36, skin.slice(1)));
    }, skin[0]);
    path([[53, 52], [57, 51], [60, 52]], skin[1]); px(60, 49, W); px(59, 49, skin[4]);
    // 足首の骨
    part(() => { rr(16, 22 + Math.round(k), 10, 13, 3, tube(16, 26, bone)); });
    // アーチの骨
    function knob(x, y, rx, ry) { part(() => { oval(x, y, rx, ry, ball(x - 1, y - 2, rx * 1.4, ry * 1.4, bone)); }, bone[0]); px(x - 2, y - 2, W); }
    part(() => { line(39, 40 + k * 0.85, 50, 50 + k * 0.15, bone[2], 4); }, bone[0]);
    line(39, 39 + k * 0.85, 49, 48 + k * 0.15, bone[4]);
    knob(14, 50, 6, 5);
    knob(22, 40 + k * 0.95, 6, 5);
    knob(32, 39 + k, 5, 5);
    knob(39, 41 + k * 0.85, 4, 4);
    knob(51, 52, 3.5, 3);
    knob(57, 53, 2.5, 2);
    // バネのような腱
    const ty = (x) => 55 - (6 - k * 0.8) * Math.sin((x - 14) / 37 * Math.PI) - 1;
    const pts = [];
    for (let x = 14; x <= 51; x++) pts.push([x, ty(x)]);
    part(() => { path(pts, red[2], 3); }, red[0]);
    for (let x = 16; x < 50; x += 4) line(x, ty(x) + 1, x + 2, ty(x + 2) - 1, k > 3 ? W : red[3]);
    path(pts.map(q => [q[0], q[1] + 1]), red[1]);
    part(() => { oval(14, 54, 2.5, 2.5, red[2]); oval(51, 54, 2.5, 2.5, red[2]); }, red[0]);
    // 荷重の矢印
    const ay = 6 + Math.round(Math.max(0, d) * 5);
    const col = R("#1c3a90 #2c6cdc #5ca8ff #b4e0ff");
    part(() => { rect(18, ay, 7, 7, tube(18, 24, col)); poly([[13, ay + 7], [29, ay + 7], [21, ay + 14]], col[1]); });
    line(15, ay + 8, 27, ay + 8, col[2]); rect(19, ay + 1, 2, 6, col[3]);
    // 床と反発
    part(() => { rect(6, 61, 57, 2, rgb("#8c92b8")); }, rgb("#3c4268"));
    if (d > 0.7) for (const s of [[9, 34, -1], [35, 27, 1]]) { line(s[0], s[1], s[0] + s[2] * 3, s[1] - 2, col[1], 2); line(s[0], s[1] + 5, s[0] + s[2] * 4, s[1] + 5, col[1], 2); }
    if (t >= 28 && t < 38) for (const x of [30, 36, 42]) line(x + 9, 32 - (t - 28) * 0.6, x + 9, 27 - (t - 28) * 0.6, rgb("#ffb02c"), 2);
    star(52, 24, 5 * pulse(t, 27, 30, 33, 40), rgb("#ffe45c"));
  };

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return foot_arch_tendon_16bit;
},
function(){
const rehab_pedal_exerciser_16bit = (() => {
  // リハビリ用ペダル機　12fps・48コマ
  const N = 68;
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
  const K = rgb("#251728"), W = rgb("#fffefd");
  function R(s) { return s.split(" ").map(rgb); }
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.min(j, h - 1 - j);
      const cut = d < r ? Math.round(r - Math.sqrt(r * r - (r - d - 0.5) * (r - d - 0.5))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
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
      else if (w === 2) { const a = Math.round(x), b = Math.round(y); px(a, b, c); px(a + 1, b, c); px(a, b + 1, c); px(a + 1, b + 1, c); }
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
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
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const art = (t) => {
    const blue = R("#122c6c #1c4cac #2c78dc #54a8f4 #a8dcff");
    const gray = R("#3c4260 #6a7290 #a0a8c4 #d4daec #fffefd");
    const bk = R("#120e1e #28243a #46425e #6c6888");
    const a = t / 24 * Math.PI * 2;
    const cx = 34, cy = 34;
    function pedal(ang, back) {
      const x = Math.round(cx + Math.cos(ang) * 19 + (back ? 2 : -2)), y = Math.round(cy + Math.sin(ang) * 16);
      part(() => { line(cx, cy, x, y + 2, back ? gray[1] : gray[3], 3); });
      if (!back) line(cx, cy - 1, x, y + 1, gray[4]);
      // 黒い固定帯
      part(() => { arc(x, y, 5, 7, Math.PI, Math.PI * 2, back ? bk[1] : bk[2], 3); });
      if (!back) { arc(x, y, 5, 7, 3.6, 4.6, bk[3]); rect(x - 2, y - 8, 5, 3, bk[1]); rect(x - 1, y - 8, 3, 1, gray[2]); }
      // 踏み板
      part(() => { rr(x - 8, y, 17, 6, 2, vgrad(y, y + 6, back ? [gray[1], gray[1], gray[0]] : [gray[4], gray[3], gray[2], gray[1]])); });
      for (let i = -5; i <= 4; i += 3) rect(x + i, y + 3, 2, 1, back ? bk[2] : gray[0]);
    }
    pedal(a + Math.PI, true);
    // 脚
    part(() => { line(27, 45, 13, 57, blue[1], 5); line(41, 45, 55, 57, blue[1], 5); });
    line(25, 45, 13, 55, blue[3]); line(42, 44, 55, 55, blue[3]);
    part(() => { rr(5, 56, 19, 6, 3, vgrad(56, 62, [bk[3], bk[2], bk[1]])); rr(45, 56, 19, 6, 3, vgrad(56, 62, [bk[3], bk[2], bk[1]])); });
    // 本体
    part(() => { rr(23, 22, 23, 28, 9, ball(29, 29, 22, 26, blue)); });
    arc(34, 36, 11, 11, 3.5, 4.4, blue[4], 2);
    part(() => { rr(26, 17, 17, 8, 2, gray[2]); });
    part(() => { rr(28, 18, 13, 5, 1, rgb("#1c3c44")); }, gray[0]);
    for (let i = 0; i < 5; i++) { const h = 1 + ((i * 2 + (t / 4 | 0)) % 3); rect(29 + i * 2.4 | 0, 22 - h, 1, h, rgb("#6ff0b0")); }
    // 軸
    part(() => { oval(cx, cy, 8, 8, ball(cx - 2, cy - 2, 10, 10, gray)); });
    oval(cx, cy, 5, 5, gray[1]); oval(cx, cy, 4, 4, gray[2]);
    for (let i = 0; i < 3; i++) { const b = a + i * Math.PI * 2 / 3; line(cx, cy, cx + Math.cos(b) * 5, cy + Math.sin(b) * 5, gray[0]); }
    part(() => { oval(cx, cy, 2, 2, gray[3]); });
    part(() => { oval(34, 45, 2.5, 2, t % 24 < 12 ? rgb("#ffcf4c") : rgb("#ff8a3d")); });
    pedal(a, false);
    // 回転の目印
    const c = rgb("#54c8ff");
    arc(34, 34, 27, 26, -2.55 + wave(t, 48) * 0.12, -2.1 + wave(t, 48) * 0.12, c, 2);
    const e = -2.1 + wave(t, 48) * 0.12;
    part(() => { poly([[34 + Math.cos(e) * 30, 34 + Math.sin(e) * 29], [34 + Math.cos(e) * 24, 34 + Math.sin(e) * 23], [34 + Math.cos(e + 0.2) * 27, 34 + Math.sin(e + 0.2) * 26]], c); });
  };

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return rehab_pedal_exerciser_16bit;
},
function(){
const fx_electric_arc_coil_16bit = (() => {
  // 紫電の放電アーク　12fps・48コマ
  const N = 68;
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
  const K = rgb("#251728"), W = rgb("#fffefd");
  function R(s) { return s.split(" ").map(rgb); }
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.min(j, h - 1 - j);
      const cut = d < r ? Math.round(r - Math.sqrt(r * r - (r - d - 0.5) * (r - d - 0.5))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
    }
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
      else if (w === 2) { const a = Math.round(x), b = Math.round(y); px(a, b, c); px(a + 1, b, c); px(a, b + 1, c); px(a + 1, b + 1, c); }
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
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
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function hash(a, b) {
    let n = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  const art = (t) => {
    const cop = R("#4a1c14 #84381c #c0642c #ee9c48 #ffd488");
    const bk = R("#181430 #2c2854 #4a4680 #7874b0");
    const pur = R("#3c127c #7428d0 #a860ff #d8b0ff");
    const flick = hash(t, 3) > 0.5 ? 1 : 0;
    for (const s of [-1, 1]) {
      const x = 34 + s * 19;
      part(() => { rr(x - 8, 54, 17, 8, 2, vgrad(54, 62, [bk[3], bk[2], bk[1], bk[0]])); });
      part(() => { rect(x - 3, 37, 7, 17, tube(x - 4, x + 4, bk)); });
      for (let y = 39; y < 54; y += 4) { part(() => { rr(x - 6, y, 13, 3, 1, tube(x - 6, x + 6, cop)); }); rect(x - 4, y, 5, 1, cop[4]); }
      part(() => { rr(x - 5, 35, 11, 3, 1, tube(x - 5, x + 5, bk)); });
      rect(x - 2, 57, 4, 2, flick ? rgb("#8cf0ff") : rgb("#2a8cc8"));
    }
    function bolt(x0, y0, x1, y1, seed, amp, n) {
      const q = [];
      for (let i = 0; i <= n; i++) {
        const u = i / n, m = i === 0 || i === n ? 0 : (hash(seed, i) - 0.5) * 2 * amp;
        q.push([x0 + (x1 - x0) * u + (i && i < n ? (hash(seed + 7, i) - 0.5) * 3 : 0), y0 + (y1 - y0) * u + m]);
      }
      return q;
    }
    const main1 = bolt(20, 27, 48, 27, t * 13 + 1, 10, 7);
    const main2 = bolt(20, 27, 48, 27, t * 29 + 5, 12, 6);
    // 枝分かれ
    for (let k = 0; k < 4; k++) {
      const p = main1[1 + ((k + t) % 6)], up = (k % 2 ? 1 : -1);
      const br = bolt(p[0], p[1], p[0] + (hash(t, k + 20) - 0.5) * 16, p[1] + up * (9 + hash(t, k + 30) * 10), t * 7 + k, 4, 3);
      part(() => { path(br, pur[2], 2); }, pur[0]);
      path(br, pur[3]);
    }
    part(() => { path(main2, pur[1], 2); }, pur[0]);
    path(main2, pur[2]);
    part(() => { path(main1, pur[2], 4); }, pur[0]);
    path(main1, pur[3], 2);
    path(main1, W);
    // 光核
    for (const s of [-1, 1]) {
      const x = 34 + s * 19, r = 8 + (hash(t, s + 5) > 0.5 ? 1 : 0);
      part(() => { oval(x, 27, r - 1, r - 1, ball(x - 1, 26, r + 1, r + 1, R("#3c5cc8 #5c94f0 #8cd0ff #c8f4ff #e8fdff"))); }, pur[0]);
      oval(x - 1, 26, 3, 3, W);
      for (let k = 0; k < 4; k++) {
        const a = hash(t * 3 + s, k) * Math.PI * 2;
        line(x + Math.cos(a) * r, 27 + Math.sin(a) * r, x + Math.cos(a) * (r + 2), 27 + Math.sin(a) * (r + 2), pur[2]);
      }
    }
    // 火花
    for (let k = 0; k < 7; k++) {
      const x = 16 + hash(t, k + 50) * 36, y = 6 + hash(t, k + 60) * 44;
      px(x, y, k % 2 ? W : pur[3]); px(x + 1, y, pur[2]); if (k < 3) { px(x, y + 1, pur[2]); px(x, y - 1, pur[2]); }
    }
  };

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_electric_arc_coil_16bit;
},
function(){
const ui_game_auto_sort_bag_16bit = (() => {
  // 持ち物の自動整頓ボタン　12fps・48コマ
  const N = 68;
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
  const K = rgb("#251728"), W = rgb("#fffefd");
  function R(s) { return s.split(" ").map(rgb); }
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.min(j, h - 1 - j);
      const cut = d < r ? Math.round(r - Math.sqrt(r * r - (r - d - 0.5) * (r - d - 0.5))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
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
      else if (w === 2) { const a = Math.round(x), b = Math.round(y); px(a, b, c); px(a + 1, b, c); px(a, b + 1, c); px(a + 1, b + 1, c); }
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
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }

  const art = (t) => {
    const lea = R("#3c1c14 #6a3420 #985028 #c47234 #e49c50 #ffc878");
    const green = R("#0c4c28 #148c3c #2cc44c #7cec5c #d4ffa0");
    // 丸いボタン台
    let turn = 0;
    if (t < 30) { const u = t / 30; turn = u * u * (3 - 2 * u) * Math.PI; }
    const pop = t >= 28 && t < 40 ? Math.sin((t - 28) / 12 * Math.PI) : 0;
    const sq = t >= 24 && t < 29 ? 2 : 0;
    // 袋
    const w = Math.round(pop * 2 - 0 + sq), h = Math.round(pop * 2 - sq);
    part(() => {
      poly([[29, 27 - h], [39, 27 - h], [43, 31 - h], [48 + w, 39], [48 + w, 45], [44 + w, 50], [24 - w, 50], [20 - w, 45], [20 - w, 39], [25, 31 - h]], ball(29, 36, 23, 20, lea));
    }, lea[0]);
    part(() => { poly([[28, 27 - h], [24, 19 - h], [29, 21 - h], [34, 18 - h], [39, 21 - h], [44, 19 - h], [40, 27 - h]], vgrad(18, 27, [lea[4], lea[3], lea[2]])); }, lea[0]);
    part(() => { rr(26, 26 - h, 17, 4, 2, rgb("#ffd04c")); }, lea[0]);
    rect(28, 26 - h, 12, 1, rgb("#fff0a0"));
    part(() => { path([[38, 29 - h], [42, 33 - h], [41, 37 - h]], rgb("#ffd04c"), 2); oval(41.5, 38 - h, 2, 2, rgb("#ffb02c")); }, lea[0]);
    // 当て布と縫い目
    part(() => { rr(27, 36, 14, 11, 3, ball(31, 39, 13, 11, lea.slice(1, 5))); }, lea[1]);
    for (let x = 29; x < 40; x += 3) { rect(x, 38, 2, 1, lea[5]); rect(x, 44, 2, 1, lea[5]); }
    for (let k = 0; k < 3; k++) rect(30 + k * 3, 40, 2, 3, pop > 0.3 ? rgb("#ffe45c") : lea[0]);
    path([[23, 39], [25, 34], [28, 32]], lea[5], 2);
    // 回転する二本の矢印
    for (let k = 0; k < 2; k++) {
      const a0 = -2.75 + turn + k * Math.PI, a1 = a0 + 2.1;
      part(() => {
        arc(34, 34, 23, 23, a0, a1, green[2], 5);
        const p = (a, r) => [34 + Math.cos(a) * r, 34 + Math.sin(a) * r];
        poly([p(a1 - 0.06, 28.5), p(a1 + 0.48, 22.5), p(a1 - 0.06, 17)], green[2]);
      }, green[0]);
      arc(34, 34, 24.5, 24.5, a0 + 0.1, a1, green[3]);
      arc(34, 34, 21.5, 21.5, a0 + 0.1, a1, green[1]);
      arc(34, 34, 24, 24, a0 + 0.3, a0 + 1.1, green[4]);
    }
    // 整った合図のきらめき
    star(11, 12, 5 * pulse(t, 29, 33, 37, 45), rgb("#ffe45c"));
    star(57, 55, 4 * pulse(t, 33, 37, 40, 47), rgb("#ffe45c"));
    star(56, 12, 3 * pulse(t, 31, 35, 38, 44), W);
    star(12, 55, 3 * pulse(t, 35, 38, 41, 47), W);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_game_auto_sort_bag_16bit;
},
function(){
const hydrobike_water_cycle_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};
  const TAU = Math.PI * 2;

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  function scene(f) {
    const a = f * TAU / 24;
    const bob = Math.round(Math.sin(f * TAU / 48));
    const CY = ["#0b5f86", "#1586b0", "#22b4d4", "#52dce8", "#b6f7f6"];
    const RD = ["#76101f", "#ae1e2c", "#e0362f", "#ff6a4d", "#ffb08a"];
    const MT = ["#4a5270", "#7a86a8", "#b8c4dc", "#eef4ff"];
    oy = bob;
    part(() => {
      cap(16, 43, 52, 43, 4, 4, ["#084a6c", "#0e6890", "#1586b0", "#22a0c4"]);
      poly([[51, 39], [63, 41], [52, 47]], "#1586b0");
    });
    part(() => { cap(23, 38, 25, 49, 1.2, 1.2, MT); cap(46, 38, 47, 49, 1.2, 1.2, MT); });
    oy = bob - 4;
    part(() => {
      cap(34, 40, 22, 24, 1.6, 1.6, RD);
      cap(34, 40, 47, 24, 1.6, 1.6, RD);
      cap(23, 27, 46, 26, 1.4, 1.4, RD);
      cap(34, 40, 17, 46, 1.4, 1.4, RD);
      cap(23, 27, 16, 46, 1.2, 1.2, RD);
      cap(47, 24, 51, 45, 1.6, 1.6, RD);
    });
    part(() => { cap(47, 24, 46, 17, 1.1, 1.1, MT); cap(46, 17, 40, 16, 1.4, 1.4, ["#251728", "#3d2b45", "#6a5274"]); cap(46, 17, 50, 19, 1.2, 1.2, MT); });
    part(() => { cap(22, 24, 21, 21, 1, 1, MT); cap(17, 20, 26, 20, 2, 1.4, ["#3a1c14", "#6b3420", "#9c5430", "#cc8450"]); });
    part(() => { cap(34, 40, 34 - Math.cos(a) * 9, 40 - Math.sin(a) * 9, 1, 1, MT); cap(31 - Math.cos(a) * 9, 40 - Math.sin(a) * 9, 36 - Math.cos(a) * 9, 40 - Math.sin(a) * 9, 1.4, 1.4, ["#3d2b45", "#6a5274", "#9a82a0"]); });
    part(() => {
      ell(34, 40, 7, 7, ["#9a5a10", "#d8901c", "#ffc83a", "#ffe98c"]);
      ell(34, 40, 4, 4, "#5a3418");
      for (let k = 0; k < 4; k++) seg(34, 40, 34 + Math.cos(a + k * TAU / 4) * 5, 40 + Math.sin(a + k * TAU / 4) * 5, "#ffd858");
      ell(34, 40, 1.5, 1.5, MT);
    });
    part(() => { cap(34, 40, 34 + Math.cos(a) * 9, 40 + Math.sin(a) * 9, 1.1, 1.1, MT); cap(31 + Math.cos(a) * 9, 40 + Math.sin(a) * 9, 37 + Math.cos(a) * 9, 40 + Math.sin(a) * 9, 1.6, 1.6, ["#2a1c34", "#4a3654", "#7a6284"]); });
    oy = bob;
    part(() => {
      const h = Math.round(Math.abs(Math.cos(a * 2)) * 4);
      cap(11, 50, 16, 50, 1.2, 1.2, MT);
      ell(10, 50 - h / 2 - 1, 2, 1 + h / 2, ["#9a5a10", "#d8901c", "#ffc83a", "#ffe98c"]);
      ell(10, 51 + h / 2, 2, 1 + h / 2, ["#8a4a10", "#b87418", "#e8a82c"]);
    });
    part(() => {
      cap(18, 51, 51, 51, 5.5, 5.5, CY);
      poly([[50, 46], [63, 49], [61, 52], [51, 57]], ["#0e6890", "#22b4d4", "#6ce4ee"]);
      rect(19, 53, 34, 2, "#ffffff"); rect(19, 55, 33, 1, "#d8324a");
      for (const x of [25, 45]) rect(x, 46, 4, 3, "#0b5f86");
      seg(19, 47, 40, 47, "#d8fdfd");
    });
    oy = 0;
    for (let k = 0; k < 5; k++) {
      const t = (f + k * 9.6) % 48 / 48;
      const x = 17 - t * 13, y = 58 - Math.sin(t * Math.PI) * 6 + (k % 2) * 2;
      part(() => ell(x, y, 2.4 - t * 1.4, 2 - t * 1.1, ["#a8dcf4", "#e4f8ff", "#ffffff"]), null);
    }
    for (let x = 16; x < 62; x += 8) {
      const s = Math.round(Math.sin(f * TAU / 24 + x));
      rect(x + s, 60, 4, 1, "#52c4ec"); rect(x + 2 + s, 61, 4, 1, "#2c8cc4");
    }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return hydrobike_water_cycle_16bit;
},
function(){
const mountain_funicular_shed_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};
  const TAU = Math.PI * 2;

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  function scene(f) {
    const a = f * TAU / 48;
    const ST = ["#4a4458", "#6c6678", "#948e9c", "#bcb6ba"];
    const WD = ["#3e1e14", "#6a3620", "#96552c", "#c07c40"];
    part(() => {
      poly([[5, 61], [5, 57], [24, 49], [44, 42], [62, 35], [62, 61]], ["#35503a", "#4c6c40", "#6a8c48", "#8cac54"]);
      poly([[24, 56], [40, 52], [62, 46], [62, 61], [18, 61]], ["#4a3440", "#6c4c48", "#8c6858"]);
      for (const [x, y] of [[10, 59], [31, 58], [50, 54], [57, 58], [43, 59]]) ell(x, y, 3, 2, ST);
    });
    seg(5, 55, 22, 47, "#d8d4e0"); seg(5, 58, 22, 50, "#8a84a0");
    for (let x = 7; x < 22; x += 4) { const y = 55 - (x - 5) * 0.47; seg(x, y, x + 1, y + 3, "#6a3620"); }
    part(() => {
      poly([[17, 42], [57, 42], [57, 41], [57, 39], [45, 45], [17, 55]], ST);
      for (let y = 44; y < 55; y += 4) {
        seg(17, y, 17 + Math.max(0, (54 - y) * 3.6), y, "#4a4458");
        for (let x = 20 + (y % 8); x < 46; x += 8) if (y < 55 - (x - 17) * 0.36) seg(x, y + 1, x, y + 3, "#4a4458");
      }
    });
    part(() => {
      rect(17, 21, 40, 22, "#f2dfb8");
      rect(17, 21, 40, 3, "#c8aa84");
      rect(17, 21, 3, 22, WD[2]); rect(54, 21, 3, 22, WD[1]); rect(17, 40, 40, 3, WD[1]);
      seg(17, 21, 17, 42, WD[3]); seg(17, 40, 56, 40, WD[3]);
      seg(21, 39, 23, 25, WD[1]); seg(22, 39, 24, 25, WD[1]); seg(51, 25, 53, 39, WD[1]); seg(50, 25, 52, 39, WD[1]);
    });
    part(() => {
      ell(37, 31, 13, 11, WD);
      rect(24, 31, 27, 10, WD[2]);
    });
    part(() => { ell(37, 31, 11, 10, "#2c2448"); rect(26, 31, 23, 9, "#2c2448"); });
    ell(37, 32, 9, 9, "#7a1020"); ell(37, 32, 8, 8, "#e03630"); ell(37, 32, 6, 6, "#2c2448");
    for (let k = 0; k < 6; k++) {
      const t = a + k * TAU / 6;
      seg(37, 32, 37 + Math.cos(t) * 7, 32 + Math.sin(t) * 7, "#f4503c");
      px(37 + Math.cos(t + 0.5) * 7.4, 32 + Math.sin(t + 0.5) * 7.4, "#ffa080");
    }
    ell(37 + Math.cos(a) * 7, 32 + Math.sin(a) * 7, 1.4, 1.4, "#ffe070");
    ell(37, 32, 2.5, 2.5, ["#9a5a10", "#d8901c", "#ffc83a", "#ffe98c"]);
    seg(28, 39, 36, 40, "#8a84a0"); seg(28, 38, 5, 54, "#3a3450");
    seg(28, 27, 31, 24, "#6a7cb0"); px(33, 23, "#6a7cb0");
    part(() => {
      poly([[12, 24], [24, 8], [50, 8], [61, 24]], ["#3a2850", "#584070", "#785890", "#9c78ac"]);
      for (let y = 12; y < 23; y += 4) for (let x = 14 + (y % 8) / 2; x < 62; x += 5) {
        if (x > 24 - (y - 8) * 0.8 && x < 50 + (y - 8) * 0.8) { seg(x, y, x + 2, y, "#3a2850"); px(x + 3, y - 1, "#b494c0"); }
      }
      seg(13, 23, 60, 23, "#d8a860");
    });
    part(() => { rect(23, 6, 29, 3, WD[2]); rect(23, 6, 29, 1, WD[3]); });
    part(() => { rect(55, 41, 2, 4, WD[1]); ell(56, 40, 2.5, 2.5, (f % 24) < 12 ? ["#e8a020", "#ffd84a", "#fff6b0"] : ["#c07818", "#f0b830", "#ffe070"]); });
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return mountain_funicular_shed_16bit;
},
function(){
const frost_crystal_rapier_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};
  const TAU = Math.PI * 2;

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  function scene(f) {
    const SV = ["#565c80", "#8a94b8", "#bcc8e4", "#e8f0ff", "#ffffff"];
    const ICE = ["#1c5c9c", "#2e8cc8", "#5cc4ec", "#a8ecff", "#eefcff"];
    part(() => {
      poly([[22, 40], [61, 5], [62, 6], [28, 46]], ICE);
      seg(25, 41, 58, 9, "#eefcff");
      seg(27, 44, 55, 16, "#2e8cc8");
      for (let k = 0; k < 4; k++) seg(30 + k * 7, 37 - k * 6, 32 + k * 7, 37 - k * 6, "#a8ecff");
      const s = (f % 24) / 24;
      const x = 25 + s * 34, y = 42 - s * 33;
      seg(x, y, x + 2, y - 2, "#ffffff"); seg(x + 1, y, x + 3, y - 2, "#ffffff");
    }, "#143058");
    part(() => { cap(20, 49, 11, 58, 2.6, 2.6, ["#142a5c", "#24488c", "#3a70b8", "#6ca4dc"]); for (let k = 0; k < 4; k++) seg(16 - k * 2, 49 + k * 2 + 1, 20 - k * 2, 53 + k * 2 - 1, "#dce8ff"); });
    part(() => { ell(9, 60, 3.6, 3.6, SV); ell(9, 60, 1.6, 1.6, ["#2e8cc8", "#a8ecff"]); });
    part(() => {
      for (let i = 0; i <= 40; i++) {
        const t = -0.55 + i / 40 * 4.3;
        const x = 22 + Math.cos(t) * 12, y = 46 + Math.sin(t) * 12;
        if (t > 0.1) cap(x, y, x, y, 1.4, 1.4, SV);
      }
      cap(23, 58, 11, 57, 1.2, 1.2, SV);
    });
    part(() => {
      for (let k = 0; k < 6; k++) {
        const t = k * TAU / 6 - 0.78, c = Math.cos(t), s = Math.sin(t);
        const x = 22 + c * 11, y = 46 + s * 11;
        cap(22, 46, x, y, 1.5, 0.8, SV);
        const mx = 22 + c * 7, my = 46 + s * 7;
        seg(mx, my, mx + Math.cos(t + 0.9) * 4, my + Math.sin(t + 0.9) * 4, "#e8f0ff");
        seg(mx, my, mx + Math.cos(t - 0.9) * 4, my + Math.sin(t - 0.9) * 4, "#bcc8e4");
      }
      ell(22, 46, 5, 5, SV);
      poly([[22, 42], [26, 46], [22, 50], [18, 46]], ["#1c5c9c", "#5cc4ec", "#eefcff"]);
      px(21, 44, W); px(20, 45, W);
    });
    for (let k = 0; k < 7; k++) {
      const t = (f + k * 48 / 7) % 48 / 48;
      const x = 60 - t * (6 + k % 3 * 6) - (k % 2) * 3 + Math.sin(t * 9 + k) * 2;
      const y = 8 + t * (28 + k % 4 * 6);
      if (k % 3 === 0 && t < 0.7) { glint(x, y, W); glint(x - 1, y, "#a8ecff"); glint(x + 1, y, "#a8ecff"); glint(x, y - 1, "#a8ecff"); glint(x, y + 1, "#a8ecff"); }
      else { glint(x, y, W); glint(x + 1, y, "#5cc4ec"); }
    }
    twinkle(f, 4, 58, 9, "#a8ecff");
    twinkle(f, 28, 41, 25, "#a8ecff");
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return frost_crystal_rapier_16bit;
},
function(){
const fire_rainbow_horizon_arc_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};
  const TAU = Math.PI * 2;

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  function scene(f) {
    const a = f * TAU / 48;
    const CL = ["#9cacd0", "#c4d0ea", "#e4ecfa", "#ffffff"];
    const bands = [["#c01c48", "#f03c3c", "#ff7a5c"], ["#e86018", "#ff8c1c", "#ffb84c"], ["#e8b010", "#ffdc28", "#fff690"], ["#1c9c50", "#3cd060", "#a0f488"], ["#1c64c8", "#2c9cec", "#80dcff"], ["#4434a0", "#6c54cc", "#a890f4"]];
    part(() => {
      for (let x = 5; x <= 62; x++) {
        const u = (x - 33.5) / 29;
        const top = 29 + u * u * 8 + Math.sin(x * 0.27 + a) * 1.3;
        const flick = Math.sin(x * 0.9 + a * 2) * 2.5 + Math.sin(x * 0.43 - a * 3) * 2;
        const len = 23 - Math.abs(u) * 8 + flick;
        for (let j = 0; j < len; j++) {
          const i = Math.min(5, Math.floor((j + Math.sin(x * 0.55 + j * 0.3 - a * 2) * 1.4) / 3.6));
          const wave = Math.sin(x * 0.7 - j * 0.45 + a * 3);
          const b = bands[Math.max(0, i)];
          px(x, top + j, b[wave > 0.65 ? 2 : wave < -0.55 ? 0 : 1]);
        }
      }
    });
    part(() => {
      const d = Math.sin(a) * 1.5;
      ell(18 + d, 23, 12, 7, CL);
      ell(29, 17 - d * 0.5, 13, 10, CL);
      ell(43 - d, 20, 12, 8, CL);
      ell(52, 26 + d * 0.3, 10, 5, CL);
      ell(35, 26, 15, 6, CL);
      ell(10, 28, 5, 3, CL);
      for (const [x, y, w] of [[10, 24, 9], [24, 19, 11], [38, 25, 14], [44, 16, 7], [18, 29, 10]]) seg(x + d, y, x + w + d, y - 2, "#ffffff");
      for (const [x, y, w] of [[14, 27, 8], [30, 29, 12], [46, 27, 8]]) seg(x - d, y, x + w - d, y - 1, "#aebce0");
    }, "#5c5c8c");
    part(() => { seg(48, 10, 58, 7, "#ffffff"); seg(50, 12, 60, 10, "#dce6fa"); seg(7, 14, 15, 11, "#ffffff"); }, "#5c5c8c");
    twinkle(f, 6, 14, 47);
    twinkle(f, 22, 50, 45);
    twinkle(f, 37, 32, 56);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return fire_rainbow_horizon_arc_16bit;
},
function(){
const sailmaker_palm_thimble_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};
  const TAU = Math.PI * 2;

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  function scene(f) {
    const flex = Math.round(Math.sin(f * TAU / 24) * 1.5);
    const LT = ["#5a2a12", "#84401a", "#b06226", "#d48a3a", "#f0b464"];
    const IN = ["#361a14", "#52281a", "#6e3820"];
    const BR = ["#7a4a10", "#b07818", "#e4ac2c", "#ffd858", "#fff4b0"];
    part(() => {
      poly([[10, 30], [13 + flex, 15], [25 + flex, 7], [42 + flex, 8], [54 + flex, 17], [58, 32], [50, 34], [46 + flex, 22], [38 + flex, 17], [27 + flex, 17], [20 + flex, 23], [18, 34]], LT);
      path([[14, 29], [16 + flex, 18], [26 + flex, 11], [41 + flex, 11], [51 + flex, 19], [54, 31]], "#5a2a12");
      for (let i = 0; i < 5; i++) { px(20 + i * 7 + flex, 13 - (i > 0 && i < 4 ? 1 : 0), "#ffe4a0"); }
    });
    part(() => {
      poly([[6, 30], [17, 26], [32, 29], [48, 26], [62, 31], [60, 46], [52, 57], [38, 62], [24, 60], [12, 53], [7, 44]], LT);
      ell(15, 39, 4.6, 6.5, IN, -0.35);
    });
    ell(15, 39, 3.2, 5, "#251728", -0.35);
    seg(13, 45, 18, 43, "#d48a3a");
    for (let k = 0; k < 9; k++) {
      seg(10 + k * 6, 30 + (k < 3 ? -k * 0.8 + 1 : 0), 12 + k * 6, 30 + (k < 3 ? -k * 0.8 + 1 : 0), "#ffe4a0");
    }
    for (const [x, y] of [[9, 36], [9, 43], [13, 50], [19, 55], [26, 57], [33, 58], [40, 58], [47, 55], [53, 51], [57, 45], [58, 39]]) rect(x, y, 2, 1, "#ffe4a0");
    path([[23, 31], [20, 44], [27, 55]], "#5a2a12");
    part(() => { ell(39, 43, 14, 13, ["#3a1a0c", "#5a2a12", "#84401a"]); });
    part(() => {
      ell(39, 43, 11.5, 10.5, BR);
      ell(39, 43, 9, 8, ["#b07818", "#d89c24", "#f4c23c"]);
      for (let r = -2; r <= 2; r++) for (let c = -2; c <= 2; c++) {
        const x = 39 + c * 4 + (r & 1 ? 2 : 0) - 1, y = 43 + r * 3;
        if ((x - 39) * (x - 39) / 64 + (y - 43) * (y - 43) / 49 <= 1) { rect(x, y, 2, 1, "#6e4208"); rect(x, y + 1, 2, 1, "#ffe884"); }
      }
      const s = f % 48;
      if (s < 20) {
        const x = 26 + s * 1.5;
        for (let j = -10; j <= 10; j++) {
          const xx = x - j * 0.5, yy = 43 + j;
          if ((xx - 39) * (xx - 39) / 130 + (yy - 43) * (yy - 43) / 110 <= 1) { px(xx, yy, "#fff8c8"); px(xx + 1, yy, "#ffffff"); px(xx + 2, yy, "#fff0a0"); }
        }
      }
    });
    for (const [x, y] of [[27, 36], [51, 36], [27, 51], [51, 51]]) { ell(x, y, 1.6, 1.6, BR); px(x - 1, y - 1, "#fff4b0"); }
    twinkle(f, 16, 46, 36);
    twinkle(f, 38, 31, 49);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return sailmaker_palm_thimble_16bit;
}
]);
