window.pixelBatch("9751-16bit",[
function(){
const char_delivery_cyclist_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const buf = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const lv = new Uint8Array(N * N);
  const hgt = new Float32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#ffffff";
  let mode = 0, ox = 0, oy = 0, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  const SKIN = ["#8e3f48", "#e2906c", "#ffc49c", "#ffd9b8", "#fff0dc"];
  const TAN = ["#7a3530", "#bd6a45", "#e99c6c", "#ffc08e", "#ffdcb5"];
  const RED = ["#5e0f2c", "#961a30", "#d2303a", "#f4604c", "#ffa488"];
  const BLUE = ["#1a2058", "#28429a", "#3a6fd4", "#62a6f4", "#b4e2ff"];
  const NAVY = ["#141336", "#20265a", "#303c82", "#4b5cab", "#7c90d6"];
  const GOLD = ["#7e3c12", "#b96d16", "#efab22", "#ffd844", "#fff6a6"];
  const YEL = ["#a8620a", "#e09a0a", "#ffd11c", "#ffe950", "#fffcc0"];
  const BRN = ["#35161c", "#5c2a1e", "#874526", "#b46732", "#e09a52"];
  const WOOD = ["#4a2418", "#74401f", "#a4642c", "#cd8c40", "#f0bc6c"];
  const STL = ["#3b3c62", "#666d96", "#98a3c4", "#cdd8ee", "#ffffff"];
  const WHT = ["#77719a", "#aeadcb", "#e3e5f3", "#fafbff", "#ffffff"];
  const GRN = ["#10382f", "#1b603c", "#309046", "#62c052", "#b2e874"];
  const PNK = ["#84265a", "#c2457a", "#f272a0", "#ffa6c4", "#ffd9e8"];
  const PUR = ["#261046", "#46207a", "#6c34b0", "#9856da", "#cc98ff"];
  const BEI = ["#63422f", "#96704a", "#c89d66", "#e6c28a", "#fbe4b4"];
  const STN = ["#2e2b42", "#4b4862", "#74728c", "#9f9fb4", "#ccced8"];
  const BLK = ["#0f0a16", "#1c1426", "#2e2440", "#473a5e", "#6d5f86"];
  const BONE = ["#6e5f6e", "#a89a92", "#ddd2bc", "#f6eeda", "#fffdf2"];

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (mode === 1) {
      mask[i] = 1;
      if (x < bx0) bx0 = x;
      if (x > bx1) bx1 = x;
      if (y < by0) by0 = y;
      if (y > by1) by1 = y;
      return;
    }
    if (mode === 2 && !mask[i]) return;
    buf[i] = rgb(typeof c === "string" ? c : c[mode === 2 ? lv[i] : 2]);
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
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.25;
        if (ex * ex + ey * ey <= w * w) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function bez(a, b, c, u) {
    const v = 1 - u;
    return [v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]];
  }
  function tube(a, b, c, r0, r1) {
    let q = a;
    for (let i = 1; i <= 10; i++) {
      const p = bez(a, b, c, i / 10);
      cap(q[0], q[1], p[0], p[1], r0 + (r1 - r0) * (i - 1) / 10, r0 + (r1 - r0) * i / 10);
      q = p;
    }
  }
  function part(fn, ramp, r = 4, edge = K) {
    mask.fill(0);
    mode = 1; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    mode = 0;
    if (bx1 < 0) return;
    hgt.fill(0);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (mask[i]) hgt[i] = Math.min(hgt[i - 1] + 1, hgt[i - N] + 1, hgt[i - N - 1] + 1.4, hgt[i - N + 1] + 1.4);
      }
    }
    for (let y = by1; y >= by0; y--) {
      for (let x = bx1; x >= bx0; x--) {
        const i = y * N + x;
        if (mask[i]) hgt[i] = Math.min(hgt[i], hgt[i + 1] + 1, hgt[i + N] + 1, hgt[i + N + 1] + 1.4, hgt[i + N - 1] + 1.4);
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!mask[i]) continue;
        const m = Math.min(hgt[i], r);
        hgt[i] = Math.sqrt(m * (2 * r - m));
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!mask[i]) continue;
        const gx = (hgt[i + 1] - hgt[i - 1]) / 2, gy = (hgt[i + N] - hgt[i - N]) / 2;
        const l = (0.5 * gx + 0.65 * gy + 0.57) / Math.sqrt(gx * gx + gy * gy + 1);
        const k = l < 0.04 ? 0 : l < 0.38 ? 1 : l < 0.7 ? 2 : l < 0.94 ? 3 : 4;
        lv[i] = k;
        buf[i] = rgb(ramp[k]);
      }
    }
    if (!edge) return;
    const e = rgb(edge);
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (!mask[i] && (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N])) buf[i] = e;
      }
    }
  }
  function shape(p, ramp, r, edge) { part(() => poly(p), ramp, r, edge); }
  function ball(x, y, rx, ry, ramp, edge) { part(() => oval(x, y, rx, ry), ramp, Math.max(2, Math.min(rx, ry)), edge); }
  function limb(x0, y0, x1, y1, r0, r1, ramp, edge) { part(() => cap(x0, y0, x1, y1, r0, r1), ramp, Math.max(r0, r1) + 0.5, edge); }
  function face(x, y, rx, ry, ramp = SKIN) { part(() => oval(x, y, rx, ry), ramp, 4); }
  function on(fn) { mode = 2; fn(); mode = 0; }
  function at(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = "#ffd83a") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
    px(x, y, W);
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
  }
  function twinkle(t, start, x, y, c) {
    const a = (t - start + 48) % 48;
    if (a < 8) star(x, y, [1, 2, 3, 3, 2, 2, 1, 1][a], c);
  }
  function eye(x, y, shut, iris) {
    if (shut === 2) { px(x, y + 3, K); rect(x + 1, y + 2, 2, 1, K); px(x + 3, y + 3, K); return; }
    if (shut) { rect(x, y + 3, 4, 1, K); return; }
    rect(x, y + 1, 4, 3, K); rect(x + 1, y, 2, 5, K);
    rect(x + 1, y + 3, 2, 1, iris);
    rect(x + 1, y + 1, 1, 2, W);
  }
  function dot(x, y, shut) {
    if (shut === 2) { px(x - 1, y + 2, K); rect(x, y + 1, 3, 1, K); px(x + 3, y + 2, K); return; }
    if (shut) { rect(x, y + 2, 3, 1, K); return; }
    rect(x, y, 3, 4, K); px(x, y + 1, W);
  }
  function blush(x, y) { rect(x, y, 3, 2, "#ff8a8c"); }
  function finish() {
    const ink = rgb(K);
    screen.fill(0);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        let v = buf[i];
        if (!v) {
          const a = buf[i - 1], b = buf[i + 1], c = buf[i - N], d = buf[i + N];
          if ((a && a !== ink) || (b && b !== ink) || (c && c !== ink) || (d && d !== ink)) v = ink;
        }
        screen[i] = v;
      }
    }
    ctx.putImageData(image, 0, 0);
  }
  const CARD = ["#5e3620", "#8a5630", "#b98048", "#d9a868", "#f2cc90"];
  const CREW = ["#122a5c", "#1c4a94", "#2672d0", "#48a2f0", "#a4dcff"];
  function scene(t) {
    const s = wave(t, 12);
    const L = Math.max(0, Math.round(4 * s)), R = Math.max(0, Math.round(-4 * s));
    const b = Math.abs(s) > 0.7 ? -1 : 0;
    limb(32, 53, 29, 61 - L, 3.8, 3.2, NAVY); limb(40, 53, 43, 61 - R, 3.8, 3.2, NAVY);
    shape([[26, 60 - L], [32, 60 - L], [33, 65 - L], [22, 65 - L], [23, 62 - L]], WHT, 3);
    shape([[40, 60 - R], [46, 60 - R], [49, 62 - R], [50, 65 - R], [39, 65 - R]], WHT, 3);
    rect(23, 64 - L, 10, 1, CREW[2]); rect(40, 64 - R, 10, 1, CREW[2]);
    at(0, b, () => {
      shape([[25, 33], [47, 33], [49, 55], [23, 55]], CREW, 5);
      ball(23, 25, 2.6, 3, SKIN); ball(49, 25, 2.6, 3, SKIN);
      face(36, 24, 13, 11);
      const shut = t >= 38 && t < 41 ? 2 : 0;
      eye(29, 22, shut, "#6a3a2a"); eye(39, 22, shut, "#6a3a2a");
      blush(25, 28); blush(44, 28);
      rect(33, 29, 7, 1, K); rect(33, 30, 7, 1, W); rect(34, 31, 5, 2, "#8c2448"); rect(35, 32, 3, 1, "#ff6f8b"); px(33, 31, K); px(39, 31, K); rect(34, 33, 5, 1, K);
      part(() => { poly([[23, 20], [28, 19], [25, 27]]); poly([[49, 20], [44, 19], [47, 27]]); }, ["#1e0e14", "#3a1c1c", "#64301e", "#8c4c2a", "#c07c40"], 2);
      shape([[22, 19], [23, 13], [28, 9], [44, 9], [49, 13], [50, 19]], CREW, 6);
      shape([[30, 10], [42, 10], [44, 18], [28, 18]], WHT, 3);
      shape([[36, 11], [37, 13], [40, 13], [38, 15], [39, 17], [36, 16], [33, 17], [34, 15], [32, 13], [35, 13]], GOLD, 2, null);
      shape([[22, 18], [50, 18], [47, 21], [25, 21]], NAVY, 2);
      rect(34, 8, 4, 1, CREW[3]);
      limb(26, 38, 18, 47, 3.6, 3, CREW); limb(46, 38, 54, 47, 3.6, 3, CREW);
      shape([[23, 36], [49, 36], [54, 41], [18, 41]], ["#8a5630", "#b98048", "#e6bc7c", "#f2cc90", "#fde6b8"], 2);
      shape([[18, 41], [54, 41], [53, 57], [19, 57]], CARD, 3);
      shape([[33, 36], [39, 36], [39, 47], [33, 47]], ["#8a7048", "#b09468", "#e8d4a0", "#f8e8bc", "#fffae0"], 2, null);
      line(33, 41, 38, 41, BEI[1]);
      rect(40, 46, 11, 8, W); rect(42, 48, 7, 1, STL[1]); rect(42, 50, 5, 1, STL[1]); for (let x = 42; x < 49; x += 2) rect(x, 52, 1, 1, K);
      rect(24, 46, 1, 7, RED[2]); rect(28, 46, 1, 7, RED[2]);
      px(23, 47, RED[2]); px(25, 47, RED[2]); px(22, 48, RED[2]); px(26, 48, RED[2]);
      px(27, 47, RED[2]); px(29, 47, RED[2]); px(30, 48, RED[2]);
      rect(22, 54, 9, 1, RED[2]);
      ball(18, 49, 3.6, 3.6, SKIN); ball(54, 49, 3.6, 3.6, SKIN);
      line(18, 48, 21, 48, SKIN[1]); line(18, 51, 21, 51, SKIN[1]);
      line(51, 48, 54, 48, SKIN[1]); line(51, 51, 54, 51, SKIN[1]);
    });
    const dust = (x, k) => { part(() => { oval(x - k, 63, 2.4 - k * 0.4, 2 - k * 0.3); oval(x - 3 - k * 2, 64, 1, 1); }, WHT, 2); };
    const u = t % 12;
    if (u >= 6 && u < 9) dust(17, u - 6);
    if (u < 3) part(() => { oval(55 + u, 63, 2.4 - u * 0.4, 2 - u * 0.3); oval(59 + u * 2, 64, 1, 1); }, WHT, 2);
    twinkle(t, 14, 58, 14, "#ffd83a");
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0); ox = 0; oy = 0; mode = 0;
    scene(t);
    finish();
    return canvas;
  };
})();
return char_delivery_cyclist_16bit;
},
function(){
const char_singer_idol_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const buf = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const lv = new Uint8Array(N * N);
  const hgt = new Float32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#ffffff";
  let mode = 0, ox = 0, oy = 0, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  const SKIN = ["#8e3f48", "#e2906c", "#ffc49c", "#ffd9b8", "#fff0dc"];
  const TAN = ["#7a3530", "#bd6a45", "#e99c6c", "#ffc08e", "#ffdcb5"];
  const RED = ["#5e0f2c", "#961a30", "#d2303a", "#f4604c", "#ffa488"];
  const BLUE = ["#1a2058", "#28429a", "#3a6fd4", "#62a6f4", "#b4e2ff"];
  const NAVY = ["#141336", "#20265a", "#303c82", "#4b5cab", "#7c90d6"];
  const GOLD = ["#7e3c12", "#b96d16", "#efab22", "#ffd844", "#fff6a6"];
  const YEL = ["#a8620a", "#e09a0a", "#ffd11c", "#ffe950", "#fffcc0"];
  const BRN = ["#35161c", "#5c2a1e", "#874526", "#b46732", "#e09a52"];
  const WOOD = ["#4a2418", "#74401f", "#a4642c", "#cd8c40", "#f0bc6c"];
  const STL = ["#3b3c62", "#666d96", "#98a3c4", "#cdd8ee", "#ffffff"];
  const WHT = ["#77719a", "#aeadcb", "#e3e5f3", "#fafbff", "#ffffff"];
  const GRN = ["#10382f", "#1b603c", "#309046", "#62c052", "#b2e874"];
  const PNK = ["#84265a", "#c2457a", "#f272a0", "#ffa6c4", "#ffd9e8"];
  const PUR = ["#261046", "#46207a", "#6c34b0", "#9856da", "#cc98ff"];
  const BEI = ["#63422f", "#96704a", "#c89d66", "#e6c28a", "#fbe4b4"];
  const STN = ["#2e2b42", "#4b4862", "#74728c", "#9f9fb4", "#ccced8"];
  const BLK = ["#0f0a16", "#1c1426", "#2e2440", "#473a5e", "#6d5f86"];
  const BONE = ["#6e5f6e", "#a89a92", "#ddd2bc", "#f6eeda", "#fffdf2"];

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (mode === 1) {
      mask[i] = 1;
      if (x < bx0) bx0 = x;
      if (x > bx1) bx1 = x;
      if (y < by0) by0 = y;
      if (y > by1) by1 = y;
      return;
    }
    if (mode === 2 && !mask[i]) return;
    buf[i] = rgb(typeof c === "string" ? c : c[mode === 2 ? lv[i] : 2]);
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
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.25;
        if (ex * ex + ey * ey <= w * w) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function bez(a, b, c, u) {
    const v = 1 - u;
    return [v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]];
  }
  function tube(a, b, c, r0, r1) {
    let q = a;
    for (let i = 1; i <= 10; i++) {
      const p = bez(a, b, c, i / 10);
      cap(q[0], q[1], p[0], p[1], r0 + (r1 - r0) * (i - 1) / 10, r0 + (r1 - r0) * i / 10);
      q = p;
    }
  }
  function part(fn, ramp, r = 4, edge = K) {
    mask.fill(0);
    mode = 1; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    mode = 0;
    if (bx1 < 0) return;
    hgt.fill(0);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (mask[i]) hgt[i] = Math.min(hgt[i - 1] + 1, hgt[i - N] + 1, hgt[i - N - 1] + 1.4, hgt[i - N + 1] + 1.4);
      }
    }
    for (let y = by1; y >= by0; y--) {
      for (let x = bx1; x >= bx0; x--) {
        const i = y * N + x;
        if (mask[i]) hgt[i] = Math.min(hgt[i], hgt[i + 1] + 1, hgt[i + N] + 1, hgt[i + N + 1] + 1.4, hgt[i + N - 1] + 1.4);
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!mask[i]) continue;
        const m = Math.min(hgt[i], r);
        hgt[i] = Math.sqrt(m * (2 * r - m));
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!mask[i]) continue;
        const gx = (hgt[i + 1] - hgt[i - 1]) / 2, gy = (hgt[i + N] - hgt[i - N]) / 2;
        const l = (0.5 * gx + 0.65 * gy + 0.57) / Math.sqrt(gx * gx + gy * gy + 1);
        const k = l < 0.04 ? 0 : l < 0.38 ? 1 : l < 0.7 ? 2 : l < 0.94 ? 3 : 4;
        lv[i] = k;
        buf[i] = rgb(ramp[k]);
      }
    }
    if (!edge) return;
    const e = rgb(edge);
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (!mask[i] && (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N])) buf[i] = e;
      }
    }
  }
  function shape(p, ramp, r, edge) { part(() => poly(p), ramp, r, edge); }
  function ball(x, y, rx, ry, ramp, edge) { part(() => oval(x, y, rx, ry), ramp, Math.max(2, Math.min(rx, ry)), edge); }
  function limb(x0, y0, x1, y1, r0, r1, ramp, edge) { part(() => cap(x0, y0, x1, y1, r0, r1), ramp, Math.max(r0, r1) + 0.5, edge); }
  function face(x, y, rx, ry, ramp = SKIN) { part(() => oval(x, y, rx, ry), ramp, 4); }
  function on(fn) { mode = 2; fn(); mode = 0; }
  function at(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = "#ffd83a") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
    px(x, y, W);
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
  }
  function twinkle(t, start, x, y, c) {
    const a = (t - start + 48) % 48;
    if (a < 8) star(x, y, [1, 2, 3, 3, 2, 2, 1, 1][a], c);
  }
  function eye(x, y, shut, iris) {
    if (shut === 2) { px(x, y + 3, K); rect(x + 1, y + 2, 2, 1, K); px(x + 3, y + 3, K); return; }
    if (shut) { rect(x, y + 3, 4, 1, K); return; }
    rect(x, y + 1, 4, 3, K); rect(x + 1, y, 2, 5, K);
    rect(x + 1, y + 3, 2, 1, iris);
    rect(x + 1, y + 1, 1, 2, W);
  }
  function dot(x, y, shut) {
    if (shut === 2) { px(x - 1, y + 2, K); rect(x, y + 1, 3, 1, K); px(x + 3, y + 2, K); return; }
    if (shut) { rect(x, y + 2, 3, 1, K); return; }
    rect(x, y, 3, 4, K); px(x, y + 1, W);
  }
  function blush(x, y) { rect(x, y, 3, 2, "#ff8a8c"); }
  function finish() {
    const ink = rgb(K);
    screen.fill(0);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        let v = buf[i];
        if (!v) {
          const a = buf[i - 1], b = buf[i + 1], c = buf[i - N], d = buf[i + N];
          if ((a && a !== ink) || (b && b !== ink) || (c && c !== ink) || (d && d !== ink)) v = ink;
        }
        screen[i] = v;
      }
    }
    ctx.putImageData(image, 0, 0);
  }
  const ROSEHAIR = ["#6a124c", "#a41e70", "#e03a90", "#ff76b4", "#ffc4de"];
  function scene(t) {
    const sw = Math.round(2 * wave(t, 16));
    const b = Math.abs(wave(t, 16)) > 0.7 ? -1 : 0;
    const open = [1, 2, 3, 2, 1, 2, 3, 3][Math.floor(t / 3) % 8];
    const note = (x, y, ramp) => {
      part(() => { oval(x, y, 2.4, 1.8); rect(x + 1, y - 8, 2, 8); poly([[x + 2, y - 8], [x + 6, y - 5], [x + 6, y - 2], [x + 3, y - 5]]); }, ramp, 2);
    };
    limb(32, 53, 30, 60, 2.6, 2.2, SKIN); limb(40, 53, 42, 60, 2.6, 2.2, SKIN);
    shape([[27, 57], [33, 57], [33, 65], [25, 65], [26, 62]], WHT, 3);
    shape([[39, 57], [45, 57], [46, 62], [47, 65], [39, 65]], WHT, 3);
    rect(27, 58, 7, 1, GOLD[3]); rect(39, 58, 7, 1, GOLD[3]);
    at(0, b, () => {
      part(() => { cap(25, 18, 17 + sw, 29, 5, 5.4); cap(17 + sw, 29, 19 + sw * 2, 45, 5.4, 1); }, ROSEHAIR, 5);
      part(() => { cap(47, 18, 55 + sw, 29, 5, 5.4); cap(55 + sw, 29, 53 + sw * 2, 45, 5.4, 1); }, ROSEHAIR, 5);
      part(() => { for (let i = 0; i < 7; i++) oval(21 + i * 5 + sw * 0.5, 57, 3, 2.4); }, WHT, 3);
      part(() => { poly([[30, 45], [42, 45], [52 + sw * 0.5, 55], [20 + sw * 0.5, 55]]); for (let i = 0; i < 6; i++) oval(23 + i * 5.3 + sw * 0.5, 54, 3, 2.6); }, PUR, 4);
      on(() => { line(32, 47, 27 + sw * 0.5, 55, PUR[1]); line(40, 47, 45 + sw * 0.5, 55, PUR[1]); line(36, 47, 36 + sw * 0.5, 56, PUR[3]); });
      limb(30, 40, 20, 45, 2.6, 2.2, SKIN); limb(20, 45, 13, 39, 2.2, 2, SKIN);
      ball(12, 37, 3, 3, SKIN);
      line(9, 33, 10, 36, SKIN[2]); px(14, 34, SKIN[2]); px(14, 33, SKIN[2]);
      shape([[30, 37], [42, 37], [41, 47], [31, 47]], PUR, 4);
      shape([[30, 45], [42, 45], [42, 48], [30, 48]], GOLD, 2);
      ball(29, 39, 3.6, 3, PNK); ball(43, 39, 3.6, 3, PNK);
      shape([[36, 37], [37, 40], [40, 40], [38, 42], [39, 45], [36, 43], [33, 45], [34, 42], [32, 40], [35, 40]], GOLD, 2);
      face(36, 26, 12, 11);
      const wink = t >= 30 && t < 38;
      eye(29, 24, 0, "#b83a90"); eye(39, 24, wink ? 2 : 0, "#b83a90");
      blush(26, 30); blush(43, 30);
      part(() => oval(35.5, 33, 2.4, 0.6 + open * 0.6), ["#8c2448", "#8c2448", "#8c2448", "#a82c54", "#c03c60"], 2);
      if (open > 1) px(35, 34, "#ff6f8b"), px(36, 34, "#ff6f8b");
      shape([[23, 29], [22, 20], [26, 14], [35, 11], [45, 13], [50, 20], [49, 29], [46, 22], [43, 24], [41, 18], [36, 23], [34, 18], [29, 23], [28, 20], [25, 27]], ROSEHAIR, 4);
      on(() => { line(27, 17, 32, 13, ROSEHAIR[4]); line(40, 13, 45, 16, ROSEHAIR[4]); });
      for (const x of [24, 48]) {
        shape([[x, 12], [x + 1.4, 15], [x + 5, 16], [x + 2, 18], [x + 3, 22], [x, 20], [x - 3, 22], [x - 2, 18], [x - 5, 16], [x - 1.4, 15]], GOLD, 2);
        px(x, 17, W);
      }
      limb(43, 40, 50, 46, 2.6, 2.3, SKIN);
      limb(50, 46, 46, 44, 2.3, 2.1, SKIN);
      limb(46, 45, 43, 38, 1.6, 1.8, ["#22243c", "#40466a", "#6a729c", "#a8b2d4", "#e8eeff"]);
      ball(42, 36, 3.6, 3.6, STL);
      px(41, 35, W); px(43, 36, STL[1]); px(41, 37, STL[1]); px(43, 38, STL[1]); line(40, 39, 44, 39, GOLD[2]);
      ball(46, 43, 3, 2.8, SKIN);
      line(44, 42, 46, 42, SKIN[1]);
      for (const [x, y, p] of [[28, 52, 0], [44, 50, 5], [34, 41, 10], [38, 54, 14]]) if ((t + p) % 16 < 6) px(x + (p ? 0 : sw), y, W);
    });
    const a = t % 24, c = (t + 12) % 24;
    note(59 + Math.round(wave(a, 12) * 1.4), 58 - Math.round(a * 0.5), ["#0c4a6a", "#12789c", "#1cb0d0", "#62e0ee", "#d0fcff"]);
    note(9 + Math.round(wave(c, 12) * 1.4), 62 - Math.round(c * 0.55), ["#8a4612", "#d98a12", "#ffc21f", "#ffe050", "#fff8b0"]);
    if (a < 18) note(59 - Math.round(wave(a, 24) * 2), 20 - Math.round(a * 0.4), PNK);
    twinkle(t, 4, 12, 14, "#ff7ac0");
    twinkle(t, 22, 63, 34, "#ffd83a");
    twinkle(t, 36, 24, 8, "#6ad0ff");
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0); ox = 0; oy = 0; mode = 0;
    scene(t);
    finish();
    return canvas;
  };
})();
return char_singer_idol_16bit;
},
function(){
const mon_yellow_slime_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const buf = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const lv = new Uint8Array(N * N);
  const hgt = new Float32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#ffffff";
  let mode = 0, ox = 0, oy = 0, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  const SKIN = ["#8e3f48", "#e2906c", "#ffc49c", "#ffd9b8", "#fff0dc"];
  const TAN = ["#7a3530", "#bd6a45", "#e99c6c", "#ffc08e", "#ffdcb5"];
  const RED = ["#5e0f2c", "#961a30", "#d2303a", "#f4604c", "#ffa488"];
  const BLUE = ["#1a2058", "#28429a", "#3a6fd4", "#62a6f4", "#b4e2ff"];
  const NAVY = ["#141336", "#20265a", "#303c82", "#4b5cab", "#7c90d6"];
  const GOLD = ["#7e3c12", "#b96d16", "#efab22", "#ffd844", "#fff6a6"];
  const YEL = ["#a8620a", "#e09a0a", "#ffd11c", "#ffe950", "#fffcc0"];
  const BRN = ["#35161c", "#5c2a1e", "#874526", "#b46732", "#e09a52"];
  const WOOD = ["#4a2418", "#74401f", "#a4642c", "#cd8c40", "#f0bc6c"];
  const STL = ["#3b3c62", "#666d96", "#98a3c4", "#cdd8ee", "#ffffff"];
  const WHT = ["#77719a", "#aeadcb", "#e3e5f3", "#fafbff", "#ffffff"];
  const GRN = ["#10382f", "#1b603c", "#309046", "#62c052", "#b2e874"];
  const PNK = ["#84265a", "#c2457a", "#f272a0", "#ffa6c4", "#ffd9e8"];
  const PUR = ["#261046", "#46207a", "#6c34b0", "#9856da", "#cc98ff"];
  const BEI = ["#63422f", "#96704a", "#c89d66", "#e6c28a", "#fbe4b4"];
  const STN = ["#2e2b42", "#4b4862", "#74728c", "#9f9fb4", "#ccced8"];
  const BLK = ["#0f0a16", "#1c1426", "#2e2440", "#473a5e", "#6d5f86"];
  const BONE = ["#6e5f6e", "#a89a92", "#ddd2bc", "#f6eeda", "#fffdf2"];

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (mode === 1) {
      mask[i] = 1;
      if (x < bx0) bx0 = x;
      if (x > bx1) bx1 = x;
      if (y < by0) by0 = y;
      if (y > by1) by1 = y;
      return;
    }
    if (mode === 2 && !mask[i]) return;
    buf[i] = rgb(typeof c === "string" ? c : c[mode === 2 ? lv[i] : 2]);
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
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.25;
        if (ex * ex + ey * ey <= w * w) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function bez(a, b, c, u) {
    const v = 1 - u;
    return [v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]];
  }
  function tube(a, b, c, r0, r1) {
    let q = a;
    for (let i = 1; i <= 10; i++) {
      const p = bez(a, b, c, i / 10);
      cap(q[0], q[1], p[0], p[1], r0 + (r1 - r0) * (i - 1) / 10, r0 + (r1 - r0) * i / 10);
      q = p;
    }
  }
  function part(fn, ramp, r = 4, edge = K) {
    mask.fill(0);
    mode = 1; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    mode = 0;
    if (bx1 < 0) return;
    hgt.fill(0);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (mask[i]) hgt[i] = Math.min(hgt[i - 1] + 1, hgt[i - N] + 1, hgt[i - N - 1] + 1.4, hgt[i - N + 1] + 1.4);
      }
    }
    for (let y = by1; y >= by0; y--) {
      for (let x = bx1; x >= bx0; x--) {
        const i = y * N + x;
        if (mask[i]) hgt[i] = Math.min(hgt[i], hgt[i + 1] + 1, hgt[i + N] + 1, hgt[i + N + 1] + 1.4, hgt[i + N - 1] + 1.4);
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!mask[i]) continue;
        const m = Math.min(hgt[i], r);
        hgt[i] = Math.sqrt(m * (2 * r - m));
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!mask[i]) continue;
        const gx = (hgt[i + 1] - hgt[i - 1]) / 2, gy = (hgt[i + N] - hgt[i - N]) / 2;
        const l = (0.5 * gx + 0.65 * gy + 0.57) / Math.sqrt(gx * gx + gy * gy + 1);
        const k = l < 0.04 ? 0 : l < 0.38 ? 1 : l < 0.7 ? 2 : l < 0.94 ? 3 : 4;
        lv[i] = k;
        buf[i] = rgb(ramp[k]);
      }
    }
    if (!edge) return;
    const e = rgb(edge);
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (!mask[i] && (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N])) buf[i] = e;
      }
    }
  }
  function shape(p, ramp, r, edge) { part(() => poly(p), ramp, r, edge); }
  function ball(x, y, rx, ry, ramp, edge) { part(() => oval(x, y, rx, ry), ramp, Math.max(2, Math.min(rx, ry)), edge); }
  function limb(x0, y0, x1, y1, r0, r1, ramp, edge) { part(() => cap(x0, y0, x1, y1, r0, r1), ramp, Math.max(r0, r1) + 0.5, edge); }
  function face(x, y, rx, ry, ramp = SKIN) { part(() => oval(x, y, rx, ry), ramp, 4); }
  function on(fn) { mode = 2; fn(); mode = 0; }
  function at(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = "#ffd83a") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
    px(x, y, W);
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
  }
  function twinkle(t, start, x, y, c) {
    const a = (t - start + 48) % 48;
    if (a < 8) star(x, y, [1, 2, 3, 3, 2, 2, 1, 1][a], c);
  }
  function eye(x, y, shut, iris) {
    if (shut === 2) { px(x, y + 3, K); rect(x + 1, y + 2, 2, 1, K); px(x + 3, y + 3, K); return; }
    if (shut) { rect(x, y + 3, 4, 1, K); return; }
    rect(x, y + 1, 4, 3, K); rect(x + 1, y, 2, 5, K);
    rect(x + 1, y + 3, 2, 1, iris);
    rect(x + 1, y + 1, 1, 2, W);
  }
  function dot(x, y, shut) {
    if (shut === 2) { px(x - 1, y + 2, K); rect(x, y + 1, 3, 1, K); px(x + 3, y + 2, K); return; }
    if (shut) { rect(x, y + 2, 3, 1, K); return; }
    rect(x, y, 3, 4, K); px(x, y + 1, W);
  }
  function blush(x, y) { rect(x, y, 3, 2, "#ff8a8c"); }
  function finish() {
    const ink = rgb(K);
    screen.fill(0);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        let v = buf[i];
        if (!v) {
          const a = buf[i - 1], b = buf[i + 1], c = buf[i - N], d = buf[i + N];
          if ((a && a !== ink) || (b && b !== ink) || (c && c !== ink) || (d && d !== ink)) v = ink;
        }
        screen[i] = v;
      }
    }
    ctx.putImageData(image, 0, 0);
  }
  const JELLY = ["#b0620a", "#eea40c", "#ffd820", "#ffee5c", "#fffdd0"];
  const VOLT = ["#8a3208", "#c25408", "#f07e0c", "#ffa11c", "#ffc850"];
  function scene(t) {
    const s = wave(t, 24);
    const hop = Math.round(Math.max(0, s) * 5);
    const rx = 25 - 3 * s, ry = 22 + 3.4 * s;
    const bottom = 64 - hop, cy = Math.round(bottom - ry * 0.58);
    const top = Math.round(cy - ry);
    const sway = Math.round(2 * wave(t, 12));
    shape([[33, top + 4], [39 + sway, top - 10], [38, top - 3], [45 + sway, top - 5], [37, top + 6]], JELLY, 3);
    const pts = [];
    for (let i = 0; i < 48; i++) {
      const a = i / 48 * Math.PI * 2, co = Math.cos(a), si = Math.sin(a);
      if (si <= 0) pts.push([36 + rx * co, cy + ry * si]);
      else pts.push([36 + (rx + 3 * si) * Math.sign(co) * Math.pow(Math.abs(co), 0.65), cy + (bottom - cy) * Math.pow(si, 0.7)]);
    }
    shape(pts, JELLY, 17);
    const lx = Math.round(36 - rx * 0.76), qx = Math.round(36 + rx * 0.74);
    for (const [bx, byy] of [[lx + 1, cy], [qx, cy - 3]]) {
      shape([[bx + 2, byy - 7], [bx - 3, byy + 1], [bx, byy + 1], [bx - 2, byy + 8], [bx + 4, byy - 1], [bx + 1, byy - 1], [bx + 5, byy - 7]], VOLT, 2, "#7a2c08");
    }
    const gx = Math.round(36 - rx * 0.42), gy = Math.round(cy - ry * 0.66);
    part(() => { oval(gx, gy, 4, 2.2); oval(gx - 5, gy + 5, 1.2, 1.4); }, [W, W, W, W, W], 2, null);
    const fy = Math.round(cy - ry * 0.2);
    const blink = t === 33 || t === 34;
    for (const x of [27, 41]) {
      if (blink) { rect(x, fy + 4, 5, 2, K); continue; }
      rect(x, fy + 1, 5, 6, K); rect(x + 1, fy, 3, 8, K);
      rect(x + 1, fy + 1, 2, 3, W); px(x + 3, fy + 6, "#ffcc30"); px(x + 2, fy + 6, "#ffcc30");
    }
    blush(22, fy + 8); rect(47, fy + 8, 4, 2, "#ff8a5c"); rect(21, fy + 8, 4, 2, "#ff8a5c");
    const my = fy + 9;
    rect(33, my, 7, 1, K);
    rect(33, my + 1, 7, 2, "#8c2448"); rect(34, my + 3, 5, 1, "#8c2448"); rect(35, my + 2, 3, 2, "#ff6f8b");
    px(32, my, K); px(40, my, K); px(32, my + 1, K); px(40, my + 1, K); px(32, my + 2, K); px(40, my + 2, K); px(33, my + 3, K); px(39, my + 3, K); rect(34, my + 4, 5, 1, K);
    const spark = (x, y, d) => {
      part(() => poly([[x, y], [x + 5 * d, y + 3], [x + 2 * d, y + 4], [x + 7 * d, y + 9], [x - 1 * d, y + 5], [x + 2 * d, y + 4]]), ["#1668c8", "#229cea", "#4cd0ff", "#a8f0ff", W], 2);
    };
    const u = t % 24;
    if (u >= 3 && u < 9) { spark(7 + (u % 2), 20, 1); spark(65 - (u % 2), 26, -1); }
    if (u >= 15 && u < 21) { spark(13, 13 + (u % 2), 1); spark(59, 14 - (u % 2), -1); }
    twinkle(t, 10, 62, 18, "#4cd0ff");
    twinkle(t, 34, 10, 30, "#4cd0ff");
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0); ox = 0; oy = 0; mode = 0;
    scene(t);
    finish();
    return canvas;
  };
})();
return mon_yellow_slime_16bit;
},
function(){
const mon_goblin_warrior_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const buf = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const lv = new Uint8Array(N * N);
  const hgt = new Float32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#ffffff";
  let mode = 0, ox = 0, oy = 0, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  const SKIN = ["#8e3f48", "#e2906c", "#ffc49c", "#ffd9b8", "#fff0dc"];
  const TAN = ["#7a3530", "#bd6a45", "#e99c6c", "#ffc08e", "#ffdcb5"];
  const RED = ["#5e0f2c", "#961a30", "#d2303a", "#f4604c", "#ffa488"];
  const BLUE = ["#1a2058", "#28429a", "#3a6fd4", "#62a6f4", "#b4e2ff"];
  const NAVY = ["#141336", "#20265a", "#303c82", "#4b5cab", "#7c90d6"];
  const GOLD = ["#7e3c12", "#b96d16", "#efab22", "#ffd844", "#fff6a6"];
  const YEL = ["#a8620a", "#e09a0a", "#ffd11c", "#ffe950", "#fffcc0"];
  const BRN = ["#35161c", "#5c2a1e", "#874526", "#b46732", "#e09a52"];
  const WOOD = ["#4a2418", "#74401f", "#a4642c", "#cd8c40", "#f0bc6c"];
  const STL = ["#3b3c62", "#666d96", "#98a3c4", "#cdd8ee", "#ffffff"];
  const WHT = ["#77719a", "#aeadcb", "#e3e5f3", "#fafbff", "#ffffff"];
  const GRN = ["#10382f", "#1b603c", "#309046", "#62c052", "#b2e874"];
  const PNK = ["#84265a", "#c2457a", "#f272a0", "#ffa6c4", "#ffd9e8"];
  const PUR = ["#261046", "#46207a", "#6c34b0", "#9856da", "#cc98ff"];
  const BEI = ["#63422f", "#96704a", "#c89d66", "#e6c28a", "#fbe4b4"];
  const STN = ["#2e2b42", "#4b4862", "#74728c", "#9f9fb4", "#ccced8"];
  const BLK = ["#0f0a16", "#1c1426", "#2e2440", "#473a5e", "#6d5f86"];
  const BONE = ["#6e5f6e", "#a89a92", "#ddd2bc", "#f6eeda", "#fffdf2"];

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (mode === 1) {
      mask[i] = 1;
      if (x < bx0) bx0 = x;
      if (x > bx1) bx1 = x;
      if (y < by0) by0 = y;
      if (y > by1) by1 = y;
      return;
    }
    if (mode === 2 && !mask[i]) return;
    buf[i] = rgb(typeof c === "string" ? c : c[mode === 2 ? lv[i] : 2]);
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
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.25;
        if (ex * ex + ey * ey <= w * w) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function bez(a, b, c, u) {
    const v = 1 - u;
    return [v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]];
  }
  function tube(a, b, c, r0, r1) {
    let q = a;
    for (let i = 1; i <= 10; i++) {
      const p = bez(a, b, c, i / 10);
      cap(q[0], q[1], p[0], p[1], r0 + (r1 - r0) * (i - 1) / 10, r0 + (r1 - r0) * i / 10);
      q = p;
    }
  }
  function part(fn, ramp, r = 4, edge = K) {
    mask.fill(0);
    mode = 1; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    mode = 0;
    if (bx1 < 0) return;
    hgt.fill(0);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (mask[i]) hgt[i] = Math.min(hgt[i - 1] + 1, hgt[i - N] + 1, hgt[i - N - 1] + 1.4, hgt[i - N + 1] + 1.4);
      }
    }
    for (let y = by1; y >= by0; y--) {
      for (let x = bx1; x >= bx0; x--) {
        const i = y * N + x;
        if (mask[i]) hgt[i] = Math.min(hgt[i], hgt[i + 1] + 1, hgt[i + N] + 1, hgt[i + N + 1] + 1.4, hgt[i + N - 1] + 1.4);
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!mask[i]) continue;
        const m = Math.min(hgt[i], r);
        hgt[i] = Math.sqrt(m * (2 * r - m));
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!mask[i]) continue;
        const gx = (hgt[i + 1] - hgt[i - 1]) / 2, gy = (hgt[i + N] - hgt[i - N]) / 2;
        const l = (0.5 * gx + 0.65 * gy + 0.57) / Math.sqrt(gx * gx + gy * gy + 1);
        const k = l < 0.04 ? 0 : l < 0.38 ? 1 : l < 0.7 ? 2 : l < 0.94 ? 3 : 4;
        lv[i] = k;
        buf[i] = rgb(ramp[k]);
      }
    }
    if (!edge) return;
    const e = rgb(edge);
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (!mask[i] && (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N])) buf[i] = e;
      }
    }
  }
  function shape(p, ramp, r, edge) { part(() => poly(p), ramp, r, edge); }
  function ball(x, y, rx, ry, ramp, edge) { part(() => oval(x, y, rx, ry), ramp, Math.max(2, Math.min(rx, ry)), edge); }
  function limb(x0, y0, x1, y1, r0, r1, ramp, edge) { part(() => cap(x0, y0, x1, y1, r0, r1), ramp, Math.max(r0, r1) + 0.5, edge); }
  function face(x, y, rx, ry, ramp = SKIN) { part(() => oval(x, y, rx, ry), ramp, 4); }
  function on(fn) { mode = 2; fn(); mode = 0; }
  function at(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = "#ffd83a") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
    px(x, y, W);
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
  }
  function twinkle(t, start, x, y, c) {
    const a = (t - start + 48) % 48;
    if (a < 8) star(x, y, [1, 2, 3, 3, 2, 2, 1, 1][a], c);
  }
  function eye(x, y, shut, iris) {
    if (shut === 2) { px(x, y + 3, K); rect(x + 1, y + 2, 2, 1, K); px(x + 3, y + 3, K); return; }
    if (shut) { rect(x, y + 3, 4, 1, K); return; }
    rect(x, y + 1, 4, 3, K); rect(x + 1, y, 2, 5, K);
    rect(x + 1, y + 3, 2, 1, iris);
    rect(x + 1, y + 1, 1, 2, W);
  }
  function dot(x, y, shut) {
    if (shut === 2) { px(x - 1, y + 2, K); rect(x, y + 1, 3, 1, K); px(x + 3, y + 2, K); return; }
    if (shut) { rect(x, y + 2, 3, 1, K); return; }
    rect(x, y, 3, 4, K); px(x, y + 1, W);
  }
  function blush(x, y) { rect(x, y, 3, 2, "#ff8a8c"); }
  function finish() {
    const ink = rgb(K);
    screen.fill(0);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        let v = buf[i];
        if (!v) {
          const a = buf[i - 1], b = buf[i + 1], c = buf[i - N], d = buf[i + N];
          if ((a && a !== ink) || (b && b !== ink) || (c && c !== ink) || (d && d !== ink)) v = ink;
        }
        screen[i] = v;
      }
    }
    ctx.putImageData(image, 0, 0);
  }
  const GOB = ["#17381f", "#2e6a2a", "#4e9c34", "#7ecc44", "#c4f07c"];
  const RUST = ["#3c2024", "#6e3a26", "#96664e", "#bea48c", "#eadcc4"];
  function scene(t) {
    const s = wave(t, 12);
    const L = Math.max(0, Math.round(2.6 * s)), R = Math.max(0, Math.round(-2.6 * s));
    const b = Math.abs(s) > 0.7 ? 1 : 0;
    const swing = pulse(t % 24, 4, 11, 13, 17);
    limb(31, 52, 28, 61 - L, 3.6, 3, GOB); limb(41, 52, 44, 61 - R, 3.6, 3, GOB);
    shape([[24, 60 - L], [31, 60 - L], [32, 65 - L], [20, 65 - L], [21, 62 - L]], GOB, 3);
    shape([[41, 60 - R], [48, 60 - R], [51, 62 - R], [52, 65 - R], [40, 65 - R]], GOB, 3);
    px(23, 64 - L, BONE[3]); px(26, 64 - L, BONE[3]); px(46, 64 - R, BONE[3]); px(49, 64 - R, BONE[3]);
    limb(28, 57 - L, 30, 57 - L, 3, 3, BRN); limb(42, 57 - R, 44, 57 - R, 3, 3, BRN);
    at(0, b, () => {
      const flap = Math.round(wave(t, 24));
      shape([[26, 23], [7, 14 + flap], [10, 23], [15, 24], [16, 30], [26, 33]], GOB, 4);
      shape([[46, 23], [65, 14 + flap], [62, 23], [57, 24], [56, 30], [46, 33]], GOB, 4);
      shape([[23, 25], [12, 19 + flap], [15, 23], [18, 24], [19, 28], [24, 30]], ["#4a2030", "#7a3c3c", "#b06450", "#d08c68", "#e8b088"], 2, null);
      shape([[49, 25], [60, 19 + flap], [57, 23], [54, 24], [53, 28], [48, 30]], ["#4a2030", "#7a3c3c", "#b06450", "#d08c68", "#e8b088"], 2, null);
      px(12, 27, GOLD[3]); px(12, 28, GOLD[2]); px(13, 29, GOLD[3]);
      shape([[28, 38], [44, 38], [47, 54], [25, 54]], GOB, 5);
      shape([[28, 38], [33, 38], [35, 52], [25, 53]], BRN, 3);
      shape([[39, 38], [44, 38], [47, 53], [37, 52]], BRN, 3);
      shape([[26, 50], [46, 50], [46, 53], [26, 53]], BRN, 2);
      rect(34, 49, 5, 4, BONE[2]); rect(35, 50, 3, 2, BRN[1]);
      shape([[28, 53], [45, 53], [44, 60], [40, 57], [36, 61], [32, 57], [28, 60]], RED, 3);
      face(36, 28, 13, 11.4, GOB);
      shape([[31, 18], [32, 9], [35, 14], [39, 8], [39, 13], [43, 11], [40, 18]], BLK, 3);
      const blink = t === 40 || t === 41;
      for (const x of [27, 39]) {
        if (blink) { rect(x, 27, 7, 1, K); continue; }
        part(() => oval(x + 3, 26.5, 2.8, 2.4), YEL, 2);
        rect(x + 3, 25, 2, 4, K); px(x + 2, 25, W);
      }
      part(() => { cap(26, 21, 33, 24, 1.6, 1); cap(46, 21, 39, 24, 1.6, 1); }, ["#122a18", "#1c4420", "#2e6a2a", "#3c8030", "#4e9c34"], 2);
      shape([[35, 27], [38, 27], [40, 32], [37, 34], [33, 32]], GOB, 3, GOB[1]);
      rect(29, 35, 15, 1, K); rect(30, 36, 13, 2, "#6a1c30"); rect(33, 38, 7, 1, "#6a1c30"); px(28, 34, K); px(44, 34, K);
      px(29, 36, K); px(43, 36, K); rect(30, 38, 3, 1, K); rect(40, 38, 3, 1, K); rect(33, 39, 7, 1, K);
      rect(31, 36, 2, 2, W); rect(40, 36, 2, 2, W); rect(34, 37, 5, 2, "#d8607a");
    });
    at(0, b, () => {
      limb(27, 42, 20, 47, 3.2, 2.8, GOB);
      const wy = 47 - Math.round(wave(t, 12));
      ball(19, wy, 11, 11, STL);
      ball(19, wy, 8.4, 8.4, WOOD);
      on(() => { for (const x of [14, 19, 24]) line(x, wy - 9, x, wy + 9, WOOD[1]); line(12, wy + 1, 26, wy + 1, WOOD[0]); });
      ball(19, wy, 3, 3, STL);
      px(18, wy - 1, W);
      for (const [x, y] of [[19, -10], [19, 10], [9, 0], [29, 0]]) px(x, wy + y, GOLD[3]);
    });
    const hx = 54 - Math.round(swing), hy = 47 - Math.round(3 * swing) + b;
    const ang = -0.2 + 0.95 * swing;
    const dx = Math.sin(ang), dy = -Math.cos(ang);
    const q = (l, w) => [hx + dx * l - dy * w, hy + dy * l + dx * w];
    limb(45, 41 + b, hx, hy, 3.2, 2.8, GOB);
    shape([q(3, -2.4), q(3, 2.4), q(8, 1.8), q(10, 3), q(13, 2.6), q(18, 0), q(13, -2.8), q(9, -2.2)], RUST, 2.5);
    line(q(4, 0)[0], q(4, 0)[1], q(14, 0)[0], q(14, 0)[1], RUST[4]);
    px(q(7, 1)[0], q(7, 1)[1], "#b84a18"); px(q(12, -1)[0], q(12, -1)[1], "#b84a18"); px(q(13, -1)[0], q(13, -1)[1], "#8a3010");
    limb(q(-4, 0)[0], q(-4, 0)[1], q(2, 0)[0], q(2, 0)[1], 1.2, 1.2, BRN);
    limb(q(3, -4)[0], q(3, -4)[1], q(3, 4)[0], q(3, 4)[1], 1.2, 1.2, BRN);
    ball(hx, hy, 3.4, 3.4, GOB);
    line(hx - 2, hy, hx + 1, hy, GOB[1]);
    const u = t % 24;
    if (u >= 8 && u < 12) { line(66, 34, 67, 40, STL[1]); line(62, 30, 65, 33, STL[1]); }
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0); ox = 0; oy = 0; mode = 0;
    scene(t);
    finish();
    return canvas;
  };
})();
return mon_goblin_warrior_16bit;
},
function(){
const mon_bat_purple_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const buf = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const lv = new Uint8Array(N * N);
  const hgt = new Float32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#ffffff";
  let mode = 0, ox = 0, oy = 0, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  const SKIN = ["#8e3f48", "#e2906c", "#ffc49c", "#ffd9b8", "#fff0dc"];
  const TAN = ["#7a3530", "#bd6a45", "#e99c6c", "#ffc08e", "#ffdcb5"];
  const RED = ["#5e0f2c", "#961a30", "#d2303a", "#f4604c", "#ffa488"];
  const BLUE = ["#1a2058", "#28429a", "#3a6fd4", "#62a6f4", "#b4e2ff"];
  const NAVY = ["#141336", "#20265a", "#303c82", "#4b5cab", "#7c90d6"];
  const GOLD = ["#7e3c12", "#b96d16", "#efab22", "#ffd844", "#fff6a6"];
  const YEL = ["#a8620a", "#e09a0a", "#ffd11c", "#ffe950", "#fffcc0"];
  const BRN = ["#35161c", "#5c2a1e", "#874526", "#b46732", "#e09a52"];
  const WOOD = ["#4a2418", "#74401f", "#a4642c", "#cd8c40", "#f0bc6c"];
  const STL = ["#3b3c62", "#666d96", "#98a3c4", "#cdd8ee", "#ffffff"];
  const WHT = ["#77719a", "#aeadcb", "#e3e5f3", "#fafbff", "#ffffff"];
  const GRN = ["#10382f", "#1b603c", "#309046", "#62c052", "#b2e874"];
  const PNK = ["#84265a", "#c2457a", "#f272a0", "#ffa6c4", "#ffd9e8"];
  const PUR = ["#261046", "#46207a", "#6c34b0", "#9856da", "#cc98ff"];
  const BEI = ["#63422f", "#96704a", "#c89d66", "#e6c28a", "#fbe4b4"];
  const STN = ["#2e2b42", "#4b4862", "#74728c", "#9f9fb4", "#ccced8"];
  const BLK = ["#0f0a16", "#1c1426", "#2e2440", "#473a5e", "#6d5f86"];
  const BONE = ["#6e5f6e", "#a89a92", "#ddd2bc", "#f6eeda", "#fffdf2"];

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (mode === 1) {
      mask[i] = 1;
      if (x < bx0) bx0 = x;
      if (x > bx1) bx1 = x;
      if (y < by0) by0 = y;
      if (y > by1) by1 = y;
      return;
    }
    if (mode === 2 && !mask[i]) return;
    buf[i] = rgb(typeof c === "string" ? c : c[mode === 2 ? lv[i] : 2]);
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
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.25;
        if (ex * ex + ey * ey <= w * w) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function bez(a, b, c, u) {
    const v = 1 - u;
    return [v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]];
  }
  function tube(a, b, c, r0, r1) {
    let q = a;
    for (let i = 1; i <= 10; i++) {
      const p = bez(a, b, c, i / 10);
      cap(q[0], q[1], p[0], p[1], r0 + (r1 - r0) * (i - 1) / 10, r0 + (r1 - r0) * i / 10);
      q = p;
    }
  }
  function part(fn, ramp, r = 4, edge = K) {
    mask.fill(0);
    mode = 1; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    mode = 0;
    if (bx1 < 0) return;
    hgt.fill(0);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (mask[i]) hgt[i] = Math.min(hgt[i - 1] + 1, hgt[i - N] + 1, hgt[i - N - 1] + 1.4, hgt[i - N + 1] + 1.4);
      }
    }
    for (let y = by1; y >= by0; y--) {
      for (let x = bx1; x >= bx0; x--) {
        const i = y * N + x;
        if (mask[i]) hgt[i] = Math.min(hgt[i], hgt[i + 1] + 1, hgt[i + N] + 1, hgt[i + N + 1] + 1.4, hgt[i + N - 1] + 1.4);
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!mask[i]) continue;
        const m = Math.min(hgt[i], r);
        hgt[i] = Math.sqrt(m * (2 * r - m));
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!mask[i]) continue;
        const gx = (hgt[i + 1] - hgt[i - 1]) / 2, gy = (hgt[i + N] - hgt[i - N]) / 2;
        const l = (0.5 * gx + 0.65 * gy + 0.57) / Math.sqrt(gx * gx + gy * gy + 1);
        const k = l < 0.04 ? 0 : l < 0.38 ? 1 : l < 0.7 ? 2 : l < 0.94 ? 3 : 4;
        lv[i] = k;
        buf[i] = rgb(ramp[k]);
      }
    }
    if (!edge) return;
    const e = rgb(edge);
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (!mask[i] && (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N])) buf[i] = e;
      }
    }
  }
  function shape(p, ramp, r, edge) { part(() => poly(p), ramp, r, edge); }
  function ball(x, y, rx, ry, ramp, edge) { part(() => oval(x, y, rx, ry), ramp, Math.max(2, Math.min(rx, ry)), edge); }
  function limb(x0, y0, x1, y1, r0, r1, ramp, edge) { part(() => cap(x0, y0, x1, y1, r0, r1), ramp, Math.max(r0, r1) + 0.5, edge); }
  function face(x, y, rx, ry, ramp = SKIN) { part(() => oval(x, y, rx, ry), ramp, 4); }
  function on(fn) { mode = 2; fn(); mode = 0; }
  function at(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = "#ffd83a") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
    px(x, y, W);
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
  }
  function twinkle(t, start, x, y, c) {
    const a = (t - start + 48) % 48;
    if (a < 8) star(x, y, [1, 2, 3, 3, 2, 2, 1, 1][a], c);
  }
  function eye(x, y, shut, iris) {
    if (shut === 2) { px(x, y + 3, K); rect(x + 1, y + 2, 2, 1, K); px(x + 3, y + 3, K); return; }
    if (shut) { rect(x, y + 3, 4, 1, K); return; }
    rect(x, y + 1, 4, 3, K); rect(x + 1, y, 2, 5, K);
    rect(x + 1, y + 3, 2, 1, iris);
    rect(x + 1, y + 1, 1, 2, W);
  }
  function dot(x, y, shut) {
    if (shut === 2) { px(x - 1, y + 2, K); rect(x, y + 1, 3, 1, K); px(x + 3, y + 2, K); return; }
    if (shut) { rect(x, y + 2, 3, 1, K); return; }
    rect(x, y, 3, 4, K); px(x, y + 1, W);
  }
  function blush(x, y) { rect(x, y, 3, 2, "#ff8a8c"); }
  function finish() {
    const ink = rgb(K);
    screen.fill(0);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        let v = buf[i];
        if (!v) {
          const a = buf[i - 1], b = buf[i + 1], c = buf[i - N], d = buf[i + N];
          if ((a && a !== ink) || (b && b !== ink) || (c && c !== ink) || (d && d !== ink)) v = ink;
        }
        screen[i] = v;
      }
    }
    ctx.putImageData(image, 0, 0);
  }
  const WINGS = ["#1a0a34", "#32145e", "#4e2490", "#7038bc", "#a66ce8"];
  function scene(t) {
    const f = wave(t, 12);
    const dy = Math.round(3 * f);
    const lift = f * 10;
    for (const d of [-1, 1]) {
      const pt = (x, y) => [36 + d * x, y + dy];
      const root = pt(10, 33), elbow = pt(19, 24 - lift * 0.8), tip = pt(30, 27 - lift * 1.6);
      const p1 = pt(27, 34 - lift), p2 = pt(23, 33 - lift * 0.6), p3 = pt(21, 43 - lift * 0.8), p4 = pt(17, 40 - lift * 0.3), p5 = pt(13, 47 - lift * 0.2);
      shape([root, elbow, tip, p1, p2, p3, p4, p5, pt(10, 42)], WINGS, 3);
      on(() => {
        line(root[0], root[1], elbow[0], elbow[1], WINGS[4]);
        line(elbow[0], elbow[1], tip[0], tip[1], WINGS[4]);
        line(elbow[0], elbow[1], p3[0], p3[1], WINGS[3]);
        line(elbow[0], elbow[1], p5[0], p5[1], WINGS[3]);
      });
      px(elbow[0], elbow[1], BONE[3]); px(elbow[0], elbow[1] - 1, BONE[3]);
    }
    at(0, dy, () => {
      shape([[24, 31], [22, 12], [35, 24]], PUR, 4);
      shape([[48, 31], [50, 12], [37, 24]], PUR, 4);
      shape([[26, 27], [25, 17], [31, 24]], PNK, 2, null);
      shape([[46, 27], [47, 17], [41, 24]], PNK, 2, null);
      ball(31, 51, 2.6, 2.4, PUR); ball(41, 51, 2.6, 2.4, PUR);
      px(30, 54, BONE[3]); px(32, 54, BONE[3]); px(40, 54, BONE[3]); px(42, 54, BONE[3]);
      part(() => oval(36, 36, 15, 14), PUR, 12);
      part(() => { poly([[21, 37], [17, 41], [23, 42]]); poly([[51, 37], [55, 41], [49, 42]]); }, PUR, 2, null);
      part(() => { oval(36, 44, 7, 4); poly([[30, 45], [33, 49], [34, 46], [36, 50], [38, 46], [39, 49], [42, 45]]); }, ["#46207a", "#7a44bc", "#a870de", "#c696ee", "#e8ccff"], 4, null);
      const blink = t === 30 || t === 31;
      for (const x of [26, 39]) {
        if (blink) { rect(x, 34, 8, 2, K); continue; }
        part(() => oval(x + 3.5, 32.5, 3.4, 4), YEL, 3);
        rect(x + 3, 30, 2, 6, K); px(x + 2, 30, W); px(x + 2, 31, W);
      }
      line(25, 25, 32, 28, K); line(47, 25, 40, 28, K);
      blush(23, 38); blush(47, 38);
      rect(31, 39, 11, 1, K); rect(32, 40, 9, 2, "#6a1438"); rect(34, 42, 5, 1, K); px(31, 40, K); px(41, 40, K); px(32, 41, K); px(40, 41, K); rect(34, 41, 5, 1, "#ff6f8b");
      rect(33, 40, 2, 2, W); px(33, 42, W); rect(38, 40, 2, 2, W); px(39, 42, W);
    });
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0); ox = 0; oy = 0; mode = 0;
    scene(t);
    finish();
    return canvas;
  };
})();
return mon_bat_purple_16bit;
},
function(){
const mon_ghost_cute_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const buf = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const lv = new Uint8Array(N * N);
  const hgt = new Float32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#ffffff";
  let mode = 0, ox = 0, oy = 0, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  const SKIN = ["#8e3f48", "#e2906c", "#ffc49c", "#ffd9b8", "#fff0dc"];
  const TAN = ["#7a3530", "#bd6a45", "#e99c6c", "#ffc08e", "#ffdcb5"];
  const RED = ["#5e0f2c", "#961a30", "#d2303a", "#f4604c", "#ffa488"];
  const BLUE = ["#1a2058", "#28429a", "#3a6fd4", "#62a6f4", "#b4e2ff"];
  const NAVY = ["#141336", "#20265a", "#303c82", "#4b5cab", "#7c90d6"];
  const GOLD = ["#7e3c12", "#b96d16", "#efab22", "#ffd844", "#fff6a6"];
  const YEL = ["#a8620a", "#e09a0a", "#ffd11c", "#ffe950", "#fffcc0"];
  const BRN = ["#35161c", "#5c2a1e", "#874526", "#b46732", "#e09a52"];
  const WOOD = ["#4a2418", "#74401f", "#a4642c", "#cd8c40", "#f0bc6c"];
  const STL = ["#3b3c62", "#666d96", "#98a3c4", "#cdd8ee", "#ffffff"];
  const WHT = ["#77719a", "#aeadcb", "#e3e5f3", "#fafbff", "#ffffff"];
  const GRN = ["#10382f", "#1b603c", "#309046", "#62c052", "#b2e874"];
  const PNK = ["#84265a", "#c2457a", "#f272a0", "#ffa6c4", "#ffd9e8"];
  const PUR = ["#261046", "#46207a", "#6c34b0", "#9856da", "#cc98ff"];
  const BEI = ["#63422f", "#96704a", "#c89d66", "#e6c28a", "#fbe4b4"];
  const STN = ["#2e2b42", "#4b4862", "#74728c", "#9f9fb4", "#ccced8"];
  const BLK = ["#0f0a16", "#1c1426", "#2e2440", "#473a5e", "#6d5f86"];
  const BONE = ["#6e5f6e", "#a89a92", "#ddd2bc", "#f6eeda", "#fffdf2"];

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (mode === 1) {
      mask[i] = 1;
      if (x < bx0) bx0 = x;
      if (x > bx1) bx1 = x;
      if (y < by0) by0 = y;
      if (y > by1) by1 = y;
      return;
    }
    if (mode === 2 && !mask[i]) return;
    buf[i] = rgb(typeof c === "string" ? c : c[mode === 2 ? lv[i] : 2]);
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
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.25;
        if (ex * ex + ey * ey <= w * w) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function bez(a, b, c, u) {
    const v = 1 - u;
    return [v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]];
  }
  function tube(a, b, c, r0, r1) {
    let q = a;
    for (let i = 1; i <= 10; i++) {
      const p = bez(a, b, c, i / 10);
      cap(q[0], q[1], p[0], p[1], r0 + (r1 - r0) * (i - 1) / 10, r0 + (r1 - r0) * i / 10);
      q = p;
    }
  }
  function part(fn, ramp, r = 4, edge = K) {
    mask.fill(0);
    mode = 1; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    mode = 0;
    if (bx1 < 0) return;
    hgt.fill(0);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (mask[i]) hgt[i] = Math.min(hgt[i - 1] + 1, hgt[i - N] + 1, hgt[i - N - 1] + 1.4, hgt[i - N + 1] + 1.4);
      }
    }
    for (let y = by1; y >= by0; y--) {
      for (let x = bx1; x >= bx0; x--) {
        const i = y * N + x;
        if (mask[i]) hgt[i] = Math.min(hgt[i], hgt[i + 1] + 1, hgt[i + N] + 1, hgt[i + N + 1] + 1.4, hgt[i + N - 1] + 1.4);
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!mask[i]) continue;
        const m = Math.min(hgt[i], r);
        hgt[i] = Math.sqrt(m * (2 * r - m));
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!mask[i]) continue;
        const gx = (hgt[i + 1] - hgt[i - 1]) / 2, gy = (hgt[i + N] - hgt[i - N]) / 2;
        const l = (0.5 * gx + 0.65 * gy + 0.57) / Math.sqrt(gx * gx + gy * gy + 1);
        const k = l < 0.04 ? 0 : l < 0.38 ? 1 : l < 0.7 ? 2 : l < 0.94 ? 3 : 4;
        lv[i] = k;
        buf[i] = rgb(ramp[k]);
      }
    }
    if (!edge) return;
    const e = rgb(edge);
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (!mask[i] && (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N])) buf[i] = e;
      }
    }
  }
  function shape(p, ramp, r, edge) { part(() => poly(p), ramp, r, edge); }
  function ball(x, y, rx, ry, ramp, edge) { part(() => oval(x, y, rx, ry), ramp, Math.max(2, Math.min(rx, ry)), edge); }
  function limb(x0, y0, x1, y1, r0, r1, ramp, edge) { part(() => cap(x0, y0, x1, y1, r0, r1), ramp, Math.max(r0, r1) + 0.5, edge); }
  function face(x, y, rx, ry, ramp = SKIN) { part(() => oval(x, y, rx, ry), ramp, 4); }
  function on(fn) { mode = 2; fn(); mode = 0; }
  function at(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = "#ffd83a") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
    px(x, y, W);
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
  }
  function twinkle(t, start, x, y, c) {
    const a = (t - start + 48) % 48;
    if (a < 8) star(x, y, [1, 2, 3, 3, 2, 2, 1, 1][a], c);
  }
  function eye(x, y, shut, iris) {
    if (shut === 2) { px(x, y + 3, K); rect(x + 1, y + 2, 2, 1, K); px(x + 3, y + 3, K); return; }
    if (shut) { rect(x, y + 3, 4, 1, K); return; }
    rect(x, y + 1, 4, 3, K); rect(x + 1, y, 2, 5, K);
    rect(x + 1, y + 3, 2, 1, iris);
    rect(x + 1, y + 1, 1, 2, W);
  }
  function dot(x, y, shut) {
    if (shut === 2) { px(x - 1, y + 2, K); rect(x, y + 1, 3, 1, K); px(x + 3, y + 2, K); return; }
    if (shut) { rect(x, y + 2, 3, 1, K); return; }
    rect(x, y, 3, 4, K); px(x, y + 1, W);
  }
  function blush(x, y) { rect(x, y, 3, 2, "#ff8a8c"); }
  function finish() {
    const ink = rgb(K);
    screen.fill(0);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        let v = buf[i];
        if (!v) {
          const a = buf[i - 1], b = buf[i + 1], c = buf[i - N], d = buf[i + N];
          if ((a && a !== ink) || (b && b !== ink) || (c && c !== ink) || (d && d !== ink)) v = ink;
        }
        screen[i] = v;
      }
    }
    ctx.putImageData(image, 0, 0);
  }
  const SHEET = ["#686096", "#a2a6d6", "#dbe3fb", "#f6f9ff", "#ffffff"];
  function scene(t) {
    const fy = Math.round(3 * wave(t, 24));
    const ph = t / 24 * Math.PI * 4;
    const hand = Math.round(4 * wave(t, 12));
    at(0, fy, () => {
      const pts = [];
      for (let i = 0; i <= 20; i++) {
        const a = Math.PI + i / 20 * Math.PI;
        pts.push([35 + 19 * Math.cos(a), 29 + 20 * Math.sin(a)]);
      }
      pts.push([54, 40], [57, 50]);
      for (let x = 57; x >= 14; x -= 1) pts.push([x, 55 + 3.6 * Math.sin(x * 0.6 + ph) + (x > 50 ? (x - 50) * 0.4 : 0)]);
      pts.push([15, 48], [16, 38]);
      part(() => { poly(pts); tube([50, 50], [62, 58], [65 + Math.round(wave(t, 24, 1)), 49], 4, 0.8); }, SHEET, 12);
      on(() => {
        line(24, 47, 22 + Math.round(wave(t, 24)), 55, SHEET[1]); line(35, 49, 35, 57, SHEET[1]); line(46, 46, 48 - Math.round(wave(t, 24)), 55, SHEET[1]);
      });
      const blink = t === 34 || t === 35;
      for (const x of [25, 39]) {
        if (blink) { rect(x, 30, 6, 2, K); continue; }
        part(() => oval(x + 2.5, 30, 2.6, 4.6), ["#140c22", "#1c1230", "#251728", "#3a2a50", "#5a4880"], 3, null);
        rect(x + 1, 27, 2, 3, W); px(x + 4, 33, "#8ab0ff");
      }
      blush(20, 37); blush(47, 37); rect(21, 39, 3, 1, "#ffb4b8"); rect(46, 39, 3, 1, "#ffb4b8");
      const om = t >= 12 && t < 24 ? 1 : 0;
      part(() => oval(35, 39 + om * 0.5, 3, 2.4 + om), ["#3a1030", "#5a1840", "#7a2050", "#8c2858", "#a83c68"], 2);
      rect(34, 40 + om, 3, 2, "#ff6f8b");
      limb(20, 43, 13, 45 - Math.round(wave(t, 24)), 4.2, 3.2, SHEET);
      limb(50, 42, 59, 37 - hand, 4.2, 3.2, SHEET);
      part(() => { oval(60, 35 - hand, 4, 3.8); oval(63, 33 - hand, 1.4, 1.4); }, SHEET, 4);
    });
    star(11, 20 - Math.round(2 * wave(t, 24, 2)), [1, 2, 3, 2][Math.floor(t / 6) % 4], "#6ad0ff");
    star(61, 13 + Math.round(2 * wave(t, 24)), [3, 2, 1, 2][Math.floor(t / 6) % 4], "#b49cff");
    twinkle(t, 20, 13, 58, "#6ad0ff");
    twinkle(t, 44, 54, 62, "#6ad0ff");
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0); ox = 0; oy = 0; mode = 0;
    scene(t);
    finish();
    return canvas;
  };
})();
return mon_ghost_cute_16bit;
},
function(){
const mon_stone_golem_moss_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const buf = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const lv = new Uint8Array(N * N);
  const hgt = new Float32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#ffffff";
  let mode = 0, ox = 0, oy = 0, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  const SKIN = ["#8e3f48", "#e2906c", "#ffc49c", "#ffd9b8", "#fff0dc"];
  const TAN = ["#7a3530", "#bd6a45", "#e99c6c", "#ffc08e", "#ffdcb5"];
  const RED = ["#5e0f2c", "#961a30", "#d2303a", "#f4604c", "#ffa488"];
  const BLUE = ["#1a2058", "#28429a", "#3a6fd4", "#62a6f4", "#b4e2ff"];
  const NAVY = ["#141336", "#20265a", "#303c82", "#4b5cab", "#7c90d6"];
  const GOLD = ["#7e3c12", "#b96d16", "#efab22", "#ffd844", "#fff6a6"];
  const YEL = ["#a8620a", "#e09a0a", "#ffd11c", "#ffe950", "#fffcc0"];
  const BRN = ["#35161c", "#5c2a1e", "#874526", "#b46732", "#e09a52"];
  const WOOD = ["#4a2418", "#74401f", "#a4642c", "#cd8c40", "#f0bc6c"];
  const STL = ["#3b3c62", "#666d96", "#98a3c4", "#cdd8ee", "#ffffff"];
  const WHT = ["#77719a", "#aeadcb", "#e3e5f3", "#fafbff", "#ffffff"];
  const GRN = ["#10382f", "#1b603c", "#309046", "#62c052", "#b2e874"];
  const PNK = ["#84265a", "#c2457a", "#f272a0", "#ffa6c4", "#ffd9e8"];
  const PUR = ["#261046", "#46207a", "#6c34b0", "#9856da", "#cc98ff"];
  const BEI = ["#63422f", "#96704a", "#c89d66", "#e6c28a", "#fbe4b4"];
  const STN = ["#2e2b42", "#4b4862", "#74728c", "#9f9fb4", "#ccced8"];
  const BLK = ["#0f0a16", "#1c1426", "#2e2440", "#473a5e", "#6d5f86"];
  const BONE = ["#6e5f6e", "#a89a92", "#ddd2bc", "#f6eeda", "#fffdf2"];

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (mode === 1) {
      mask[i] = 1;
      if (x < bx0) bx0 = x;
      if (x > bx1) bx1 = x;
      if (y < by0) by0 = y;
      if (y > by1) by1 = y;
      return;
    }
    if (mode === 2 && !mask[i]) return;
    buf[i] = rgb(typeof c === "string" ? c : c[mode === 2 ? lv[i] : 2]);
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
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.25;
        if (ex * ex + ey * ey <= w * w) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function bez(a, b, c, u) {
    const v = 1 - u;
    return [v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]];
  }
  function tube(a, b, c, r0, r1) {
    let q = a;
    for (let i = 1; i <= 10; i++) {
      const p = bez(a, b, c, i / 10);
      cap(q[0], q[1], p[0], p[1], r0 + (r1 - r0) * (i - 1) / 10, r0 + (r1 - r0) * i / 10);
      q = p;
    }
  }
  function part(fn, ramp, r = 4, edge = K) {
    mask.fill(0);
    mode = 1; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    mode = 0;
    if (bx1 < 0) return;
    hgt.fill(0);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (mask[i]) hgt[i] = Math.min(hgt[i - 1] + 1, hgt[i - N] + 1, hgt[i - N - 1] + 1.4, hgt[i - N + 1] + 1.4);
      }
    }
    for (let y = by1; y >= by0; y--) {
      for (let x = bx1; x >= bx0; x--) {
        const i = y * N + x;
        if (mask[i]) hgt[i] = Math.min(hgt[i], hgt[i + 1] + 1, hgt[i + N] + 1, hgt[i + N + 1] + 1.4, hgt[i + N - 1] + 1.4);
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!mask[i]) continue;
        const m = Math.min(hgt[i], r);
        hgt[i] = Math.sqrt(m * (2 * r - m));
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!mask[i]) continue;
        const gx = (hgt[i + 1] - hgt[i - 1]) / 2, gy = (hgt[i + N] - hgt[i - N]) / 2;
        const l = (0.5 * gx + 0.65 * gy + 0.57) / Math.sqrt(gx * gx + gy * gy + 1);
        const k = l < 0.04 ? 0 : l < 0.38 ? 1 : l < 0.7 ? 2 : l < 0.94 ? 3 : 4;
        lv[i] = k;
        buf[i] = rgb(ramp[k]);
      }
    }
    if (!edge) return;
    const e = rgb(edge);
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (!mask[i] && (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N])) buf[i] = e;
      }
    }
  }
  function shape(p, ramp, r, edge) { part(() => poly(p), ramp, r, edge); }
  function ball(x, y, rx, ry, ramp, edge) { part(() => oval(x, y, rx, ry), ramp, Math.max(2, Math.min(rx, ry)), edge); }
  function limb(x0, y0, x1, y1, r0, r1, ramp, edge) { part(() => cap(x0, y0, x1, y1, r0, r1), ramp, Math.max(r0, r1) + 0.5, edge); }
  function face(x, y, rx, ry, ramp = SKIN) { part(() => oval(x, y, rx, ry), ramp, 4); }
  function on(fn) { mode = 2; fn(); mode = 0; }
  function at(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = "#ffd83a") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
    px(x, y, W);
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
  }
  function twinkle(t, start, x, y, c) {
    const a = (t - start + 48) % 48;
    if (a < 8) star(x, y, [1, 2, 3, 3, 2, 2, 1, 1][a], c);
  }
  function eye(x, y, shut, iris) {
    if (shut === 2) { px(x, y + 3, K); rect(x + 1, y + 2, 2, 1, K); px(x + 3, y + 3, K); return; }
    if (shut) { rect(x, y + 3, 4, 1, K); return; }
    rect(x, y + 1, 4, 3, K); rect(x + 1, y, 2, 5, K);
    rect(x + 1, y + 3, 2, 1, iris);
    rect(x + 1, y + 1, 1, 2, W);
  }
  function dot(x, y, shut) {
    if (shut === 2) { px(x - 1, y + 2, K); rect(x, y + 1, 3, 1, K); px(x + 3, y + 2, K); return; }
    if (shut) { rect(x, y + 2, 3, 1, K); return; }
    rect(x, y, 3, 4, K); px(x, y + 1, W);
  }
  function blush(x, y) { rect(x, y, 3, 2, "#ff8a8c"); }
  function finish() {
    const ink = rgb(K);
    screen.fill(0);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        let v = buf[i];
        if (!v) {
          const a = buf[i - 1], b = buf[i + 1], c = buf[i - N], d = buf[i + N];
          if ((a && a !== ink) || (b && b !== ink) || (c && c !== ink) || (d && d !== ink)) v = ink;
        }
        screen[i] = v;
      }
    }
    ctx.putImageData(image, 0, 0);
  }
  const MOSS = ["#163c24", "#286430", "#429238", "#74c044", "#bce86c"];
  function scene(t) {
    const u = t % 24;
    const lift = Math.round(9 * pulse(u, 2, 12, 16, 19));
    const b = u >= 19 && u < 22 ? 1 : (lift > 5 ? -1 : 0);
    const glow = wave(t, 24) > 0;
    const rock = (p, r) => shape(p, STN, r || 3.5);
    const crack = (p) => { for (let i = 1; i < p.length; i++) { line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], STN[0]); line(p[i - 1][0] + 1, p[i - 1][1], p[i][0] + 1, p[i][1], STN[3]); } };
    const moss = (x, y, w) => {
      part(() => { oval(x, y, w, 2.4); oval(x - w * 0.5, y - 1, w * 0.5, 2); oval(x + w * 0.4, y - 1, w * 0.45, 2); rect(x - w + 1, y, 2, 5); rect(x + 1, y, 2, 4); rect(x + w - 2, y, 2, 3); }, MOSS, 2.5);
      px(x - 2, y - 2, MOSS[4]); px(x + 3, y - 1, MOSS[4]); px(x, y + 1, MOSS[0]);
    };
    rock([[23, 49], [33, 49], [33, 56], [30, 59], [23, 58], [21, 53]]);
    rock([[39, 49], [49, 49], [51, 53], [49, 58], [42, 59], [39, 56]]);
    rock([[20, 57], [31, 57], [35, 62], [34, 66], [17, 66], [17, 61]]);
    rock([[41, 57], [52, 57], [55, 61], [55, 66], [38, 66], [37, 62]]);
    at(0, b, () => {
      rock([[26, 45], [46, 45], [44, 54], [37, 52], [29, 54]]);
      rock([[19, 28], [29, 22], [43, 22], [53, 28], [51, 42], [44, 49], [28, 49], [21, 42]], 7);
      crack([[25, 30], [29, 35], [27, 40], [30, 46]]);
      crack([[47, 29], [43, 34], [45, 39]]);
      crack([[36, 44], [38, 48]]);
      shape([[36, 31], [41, 37], [36, 43], [31, 37]], glow ? ["#8a5208", "#e09a0a", "#ffd11c", "#fff06a", "#ffffd0"] : ["#5e3008", "#a86208", "#e09a0a", "#ffc820", "#ffe870"], 3, STN[0]);
      px(35, 35, W); px(35, 36, W);
      rock([[27, 12], [34, 8], [43, 9], [48, 15], [46, 25], [39, 28], [30, 27], [25, 20]], 6);
      rock([[25, 14], [47, 14], [48, 18], [41, 18], [36, 17], [31, 18], [24, 18]], 2);
      const eyeColor = glow ? "#fff06a" : "#ffc820";
      for (const x of [29, 39]) {
        rect(x - 1, 19, 6, 4, K);
        rect(x, 20, 4, 2, eyeColor); px(x + 1, 20, W);
      }
      line(32, 25, 35, 24, STN[0]); line(35, 24, 38, 25, STN[0]); line(38, 25, 41, 24, STN[0]);
      crack([[43, 10], [41, 13]]);
      moss(32, 10, 6);
      px(30, 6, W); px(29, 7, W); px(31, 7, W); px(30, 8, W); px(30, 7, GOLD[3]);
    });
    for (const d of [-1, 1]) {
      const m = (p) => p.map(q => [36 + d * q[0], q[1]]);
      at(0, b - Math.round(lift * 0.35), () => {
        rock(m([[14, 27], [21, 21], [28, 24], [30, 32], [23, 38], [14, 35]]), 6);
        crack(m([[25, 27], [21, 31], [22, 35]]));
      });
      at(0, b - lift, () => {
        rock(m([[20, 36], [27, 35], [28, 43], [21, 45]]), 3);
        rock(m([[18, 42], [26, 41], [30, 47], [29, 57], [22, 60], [16, 55], [15, 47]]), 6);
        crack(m([[17, 52], [21, 51], [23, 55]]));
        for (let i = 0; i < 3; i++) line(36 + d * (18 + i * 4), 56, 36 + d * (18 + i * 4), 59, STN[0]);
      });
      at(0, b - Math.round(lift * 0.35), () => moss(36 + d * 21, 23, 5));
    }
    if (u >= 19 && u < 23) {
      const k = u - 19;
      part(() => {
        for (const [x, d] of [[10, -1], [28, 1], [44, -1], [62, 1]]) oval(x + d * k, 64 - k * 0.7, 2.8 - k * 0.5, 2.4 - k * 0.4);
      }, ["#8c7c74", "#b4a49a", "#d8ccc0", "#eee6dc", "#ffffff"], 2);
    }
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0); ox = 0; oy = 0; mode = 0;
    scene(t);
    finish();
    return canvas;
  };
})();
return mon_stone_golem_moss_16bit;
},
function(){
const mon_red_imp_wing_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const buf = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const lv = new Uint8Array(N * N);
  const hgt = new Float32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#ffffff";
  let mode = 0, ox = 0, oy = 0, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  const SKIN = ["#8e3f48", "#e2906c", "#ffc49c", "#ffd9b8", "#fff0dc"];
  const TAN = ["#7a3530", "#bd6a45", "#e99c6c", "#ffc08e", "#ffdcb5"];
  const RED = ["#5e0f2c", "#961a30", "#d2303a", "#f4604c", "#ffa488"];
  const BLUE = ["#1a2058", "#28429a", "#3a6fd4", "#62a6f4", "#b4e2ff"];
  const NAVY = ["#141336", "#20265a", "#303c82", "#4b5cab", "#7c90d6"];
  const GOLD = ["#7e3c12", "#b96d16", "#efab22", "#ffd844", "#fff6a6"];
  const YEL = ["#a8620a", "#e09a0a", "#ffd11c", "#ffe950", "#fffcc0"];
  const BRN = ["#35161c", "#5c2a1e", "#874526", "#b46732", "#e09a52"];
  const WOOD = ["#4a2418", "#74401f", "#a4642c", "#cd8c40", "#f0bc6c"];
  const STL = ["#3b3c62", "#666d96", "#98a3c4", "#cdd8ee", "#ffffff"];
  const WHT = ["#77719a", "#aeadcb", "#e3e5f3", "#fafbff", "#ffffff"];
  const GRN = ["#10382f", "#1b603c", "#309046", "#62c052", "#b2e874"];
  const PNK = ["#84265a", "#c2457a", "#f272a0", "#ffa6c4", "#ffd9e8"];
  const PUR = ["#261046", "#46207a", "#6c34b0", "#9856da", "#cc98ff"];
  const BEI = ["#63422f", "#96704a", "#c89d66", "#e6c28a", "#fbe4b4"];
  const STN = ["#2e2b42", "#4b4862", "#74728c", "#9f9fb4", "#ccced8"];
  const BLK = ["#0f0a16", "#1c1426", "#2e2440", "#473a5e", "#6d5f86"];
  const BONE = ["#6e5f6e", "#a89a92", "#ddd2bc", "#f6eeda", "#fffdf2"];

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (mode === 1) {
      mask[i] = 1;
      if (x < bx0) bx0 = x;
      if (x > bx1) bx1 = x;
      if (y < by0) by0 = y;
      if (y > by1) by1 = y;
      return;
    }
    if (mode === 2 && !mask[i]) return;
    buf[i] = rgb(typeof c === "string" ? c : c[mode === 2 ? lv[i] : 2]);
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
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.25;
        if (ex * ex + ey * ey <= w * w) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function bez(a, b, c, u) {
    const v = 1 - u;
    return [v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]];
  }
  function tube(a, b, c, r0, r1) {
    let q = a;
    for (let i = 1; i <= 10; i++) {
      const p = bez(a, b, c, i / 10);
      cap(q[0], q[1], p[0], p[1], r0 + (r1 - r0) * (i - 1) / 10, r0 + (r1 - r0) * i / 10);
      q = p;
    }
  }
  function part(fn, ramp, r = 4, edge = K) {
    mask.fill(0);
    mode = 1; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    mode = 0;
    if (bx1 < 0) return;
    hgt.fill(0);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (mask[i]) hgt[i] = Math.min(hgt[i - 1] + 1, hgt[i - N] + 1, hgt[i - N - 1] + 1.4, hgt[i - N + 1] + 1.4);
      }
    }
    for (let y = by1; y >= by0; y--) {
      for (let x = bx1; x >= bx0; x--) {
        const i = y * N + x;
        if (mask[i]) hgt[i] = Math.min(hgt[i], hgt[i + 1] + 1, hgt[i + N] + 1, hgt[i + N + 1] + 1.4, hgt[i + N - 1] + 1.4);
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!mask[i]) continue;
        const m = Math.min(hgt[i], r);
        hgt[i] = Math.sqrt(m * (2 * r - m));
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!mask[i]) continue;
        const gx = (hgt[i + 1] - hgt[i - 1]) / 2, gy = (hgt[i + N] - hgt[i - N]) / 2;
        const l = (0.5 * gx + 0.65 * gy + 0.57) / Math.sqrt(gx * gx + gy * gy + 1);
        const k = l < 0.04 ? 0 : l < 0.38 ? 1 : l < 0.7 ? 2 : l < 0.94 ? 3 : 4;
        lv[i] = k;
        buf[i] = rgb(ramp[k]);
      }
    }
    if (!edge) return;
    const e = rgb(edge);
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (!mask[i] && (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N])) buf[i] = e;
      }
    }
  }
  function shape(p, ramp, r, edge) { part(() => poly(p), ramp, r, edge); }
  function ball(x, y, rx, ry, ramp, edge) { part(() => oval(x, y, rx, ry), ramp, Math.max(2, Math.min(rx, ry)), edge); }
  function limb(x0, y0, x1, y1, r0, r1, ramp, edge) { part(() => cap(x0, y0, x1, y1, r0, r1), ramp, Math.max(r0, r1) + 0.5, edge); }
  function face(x, y, rx, ry, ramp = SKIN) { part(() => oval(x, y, rx, ry), ramp, 4); }
  function on(fn) { mode = 2; fn(); mode = 0; }
  function at(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = "#ffd83a") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
    px(x, y, W);
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
  }
  function twinkle(t, start, x, y, c) {
    const a = (t - start + 48) % 48;
    if (a < 8) star(x, y, [1, 2, 3, 3, 2, 2, 1, 1][a], c);
  }
  function eye(x, y, shut, iris) {
    if (shut === 2) { px(x, y + 3, K); rect(x + 1, y + 2, 2, 1, K); px(x + 3, y + 3, K); return; }
    if (shut) { rect(x, y + 3, 4, 1, K); return; }
    rect(x, y + 1, 4, 3, K); rect(x + 1, y, 2, 5, K);
    rect(x + 1, y + 3, 2, 1, iris);
    rect(x + 1, y + 1, 1, 2, W);
  }
  function dot(x, y, shut) {
    if (shut === 2) { px(x - 1, y + 2, K); rect(x, y + 1, 3, 1, K); px(x + 3, y + 2, K); return; }
    if (shut) { rect(x, y + 2, 3, 1, K); return; }
    rect(x, y, 3, 4, K); px(x, y + 1, W);
  }
  function blush(x, y) { rect(x, y, 3, 2, "#ff8a8c"); }
  function finish() {
    const ink = rgb(K);
    screen.fill(0);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        let v = buf[i];
        if (!v) {
          const a = buf[i - 1], b = buf[i + 1], c = buf[i - N], d = buf[i + N];
          if ((a && a !== ink) || (b && b !== ink) || (c && c !== ink) || (d && d !== ink)) v = ink;
        }
        screen[i] = v;
      }
    }
    ctx.putImageData(image, 0, 0);
  }
  const DEVIL = ["#520c2c", "#8c1430", "#d02838", "#f4524a", "#ff9a7c"];
  const NIGHT = ["#0e0818", "#1e1230", "#36244c", "#553a6c", "#80609c"];
  function scene(t) {
    const fy = Math.round(2.4 * wave(t, 24));
    const f = wave(t, 12);
    const lift = f * 8;
    const tail = Math.round(4 * wave(t, 24, 1));
    at(0, fy, () => {
      for (const d of [-1, 1]) {
        const pt = (x, y) => [36 + d * x, y];
        const root = pt(6, 39), elbow = pt(18, 27 - lift), tip = pt(30, 23 - lift * 1.5);
        shape([root, elbow, tip, pt(28, 35 - lift), pt(24, 34 - lift * 0.7), pt(23, 44 - lift * 0.7), pt(18, 41 - lift * 0.3), pt(14, 49 - lift * 0.2), pt(7, 46)], NIGHT, 3);
        on(() => {
          line(root[0], root[1], elbow[0], elbow[1], NIGHT[4]); line(elbow[0], elbow[1], tip[0], tip[1], NIGHT[4]);
          line(elbow[0], elbow[1], 36 + d * 23, 44 - lift * 0.7, NIGHT[3]);
          line(elbow[0], elbow[1], 36 + d * 14, 49 - lift * 0.2, NIGHT[3]);
        });
        px(elbow[0], elbow[1] - 1, BONE[3]); px(elbow[0], elbow[1] - 2, BONE[3]);
      }
      part(() => tube([41, 53], [58, 66], [59 + tail, 49], 2, 1.2), DEVIL, 2.5);
      shape([[59 + tail, 40], [65 + tail, 49], [61 + tail, 48], [59 + tail, 52], [57 + tail, 48], [53 + tail, 49]], DEVIL, 3);
      limb(32, 52, 29, 58, 3.2, 2.4, DEVIL); limb(40, 52, 43, 58, 3.2, 2.4, DEVIL);
      shape([[26, 57], [31, 57], [32, 62], [24, 62]], NIGHT, 2.5);
      shape([[41, 57], [46, 57], [48, 62], [40, 62]], NIGHT, 2.5);
      ball(36, 47, 9, 9, DEVIL);
      part(() => oval(36, 49, 5, 5.4), ["#a83c28", "#d86438", "#ff9a54", "#ffbc74", "#ffdca0"], 4, null);
      on(() => { line(32, 48, 40, 48, "#d86438"); line(33, 51, 39, 51, "#d86438"); });
      const poke = Math.round(wave(t, 16));
      limb(29, 44, 21, 50, 2.8, 2.2, DEVIL); ball(20, 51 , 3, 2.8, DEVIL);
      limb(43, 44, 50, 46 - poke, 2.8, 2.2, DEVIL); ball(52, 45 - poke, 3, 2.8, DEVIL);
      limb(52, 44 - poke, 53, 40 - poke, 1, 1, DEVIL);
      shape([[26, 24], [11, 19], [16, 27], [25, 33]], DEVIL, 3);
      shape([[46, 24], [61, 19], [56, 27], [47, 33]], DEVIL, 3);
      part(() => { poly([[23, 26], [15, 22], [19, 27], [24, 30]]); poly([[49, 26], [57, 22], [53, 27], [48, 30]]); }, PNK, 2, null);
      face(36, 28, 14, 12, DEVIL);
      shape([[25, 22], [21, 16], [21, 9], [25, 14], [31, 17], [30, 20]], BONE, 3);
      shape([[47, 22], [51, 16], [51, 9], [47, 14], [41, 17], [42, 20]], BONE, 3);
      on(() => { line(43, 17, 45, 21, BONE[1]); line(46, 15, 48, 18, BONE[1]); });
      line(24, 19, 26, 16, BONE[1]); line(27, 20, 29, 17, BONE[1]);
      const blink = t === 26 || t === 27;
      for (const x of [27, 39]) {
        if (blink) { rect(x, 29, 7, 1, K); continue; }
        part(() => poly(x < 36 ? [[x, 25], [x + 6, 28], [x + 5, 31], [x + 1, 30]] : [[x, 28], [x + 6, 25], [x + 5, 30], [x + 1, 31]]), YEL, 2);
        rect(x + 3, 27, 1, 4, K); px(x + 2, 28, W);
      }
      line(26, 23, 33, 26, K); line(46, 23, 39, 26, K);
      px(35, 32, DEVIL[0]); px(37, 32, DEVIL[0]);
      rect(29, 33, 15, 1, K); rect(30, 34, 13, 2, "#4a0c24"); rect(32, 36, 9, 1, "#4a0c24"); px(28, 32, K); px(44, 32, K);
      px(29, 34, K); px(43, 34, K); px(30, 36, K); px(31, 36, K); px(41, 36, K); px(42, 36, K); rect(32, 37, 9, 1, K);
      rect(31, 34, 2, 2, W); px(31, 36, W); rect(40, 34, 2, 2, W); px(41, 36, W); rect(34, 35, 5, 2, "#ff6f8b");
    });
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0); ox = 0; oy = 0; mode = 0;
    scene(t);
    finish();
    return canvas;
  };
})();
return mon_red_imp_wing_16bit;
},
function(){
const mon_skeleton_archer_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const buf = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const lv = new Uint8Array(N * N);
  const hgt = new Float32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#ffffff";
  let mode = 0, ox = 0, oy = 0, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  const SKIN = ["#8e3f48", "#e2906c", "#ffc49c", "#ffd9b8", "#fff0dc"];
  const TAN = ["#7a3530", "#bd6a45", "#e99c6c", "#ffc08e", "#ffdcb5"];
  const RED = ["#5e0f2c", "#961a30", "#d2303a", "#f4604c", "#ffa488"];
  const BLUE = ["#1a2058", "#28429a", "#3a6fd4", "#62a6f4", "#b4e2ff"];
  const NAVY = ["#141336", "#20265a", "#303c82", "#4b5cab", "#7c90d6"];
  const GOLD = ["#7e3c12", "#b96d16", "#efab22", "#ffd844", "#fff6a6"];
  const YEL = ["#a8620a", "#e09a0a", "#ffd11c", "#ffe950", "#fffcc0"];
  const BRN = ["#35161c", "#5c2a1e", "#874526", "#b46732", "#e09a52"];
  const WOOD = ["#4a2418", "#74401f", "#a4642c", "#cd8c40", "#f0bc6c"];
  const STL = ["#3b3c62", "#666d96", "#98a3c4", "#cdd8ee", "#ffffff"];
  const WHT = ["#77719a", "#aeadcb", "#e3e5f3", "#fafbff", "#ffffff"];
  const GRN = ["#10382f", "#1b603c", "#309046", "#62c052", "#b2e874"];
  const PNK = ["#84265a", "#c2457a", "#f272a0", "#ffa6c4", "#ffd9e8"];
  const PUR = ["#261046", "#46207a", "#6c34b0", "#9856da", "#cc98ff"];
  const BEI = ["#63422f", "#96704a", "#c89d66", "#e6c28a", "#fbe4b4"];
  const STN = ["#2e2b42", "#4b4862", "#74728c", "#9f9fb4", "#ccced8"];
  const BLK = ["#0f0a16", "#1c1426", "#2e2440", "#473a5e", "#6d5f86"];
  const BONE = ["#6e5f6e", "#a89a92", "#ddd2bc", "#f6eeda", "#fffdf2"];

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (mode === 1) {
      mask[i] = 1;
      if (x < bx0) bx0 = x;
      if (x > bx1) bx1 = x;
      if (y < by0) by0 = y;
      if (y > by1) by1 = y;
      return;
    }
    if (mode === 2 && !mask[i]) return;
    buf[i] = rgb(typeof c === "string" ? c : c[mode === 2 ? lv[i] : 2]);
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
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.25;
        if (ex * ex + ey * ey <= w * w) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function bez(a, b, c, u) {
    const v = 1 - u;
    return [v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]];
  }
  function tube(a, b, c, r0, r1) {
    let q = a;
    for (let i = 1; i <= 10; i++) {
      const p = bez(a, b, c, i / 10);
      cap(q[0], q[1], p[0], p[1], r0 + (r1 - r0) * (i - 1) / 10, r0 + (r1 - r0) * i / 10);
      q = p;
    }
  }
  function part(fn, ramp, r = 4, edge = K) {
    mask.fill(0);
    mode = 1; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    mode = 0;
    if (bx1 < 0) return;
    hgt.fill(0);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (mask[i]) hgt[i] = Math.min(hgt[i - 1] + 1, hgt[i - N] + 1, hgt[i - N - 1] + 1.4, hgt[i - N + 1] + 1.4);
      }
    }
    for (let y = by1; y >= by0; y--) {
      for (let x = bx1; x >= bx0; x--) {
        const i = y * N + x;
        if (mask[i]) hgt[i] = Math.min(hgt[i], hgt[i + 1] + 1, hgt[i + N] + 1, hgt[i + N + 1] + 1.4, hgt[i + N - 1] + 1.4);
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!mask[i]) continue;
        const m = Math.min(hgt[i], r);
        hgt[i] = Math.sqrt(m * (2 * r - m));
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!mask[i]) continue;
        const gx = (hgt[i + 1] - hgt[i - 1]) / 2, gy = (hgt[i + N] - hgt[i - N]) / 2;
        const l = (0.5 * gx + 0.65 * gy + 0.57) / Math.sqrt(gx * gx + gy * gy + 1);
        const k = l < 0.04 ? 0 : l < 0.38 ? 1 : l < 0.7 ? 2 : l < 0.94 ? 3 : 4;
        lv[i] = k;
        buf[i] = rgb(ramp[k]);
      }
    }
    if (!edge) return;
    const e = rgb(edge);
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (!mask[i] && (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N])) buf[i] = e;
      }
    }
  }
  function shape(p, ramp, r, edge) { part(() => poly(p), ramp, r, edge); }
  function ball(x, y, rx, ry, ramp, edge) { part(() => oval(x, y, rx, ry), ramp, Math.max(2, Math.min(rx, ry)), edge); }
  function limb(x0, y0, x1, y1, r0, r1, ramp, edge) { part(() => cap(x0, y0, x1, y1, r0, r1), ramp, Math.max(r0, r1) + 0.5, edge); }
  function face(x, y, rx, ry, ramp = SKIN) { part(() => oval(x, y, rx, ry), ramp, 4); }
  function on(fn) { mode = 2; fn(); mode = 0; }
  function at(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = "#ffd83a") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
    px(x, y, W);
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
  }
  function twinkle(t, start, x, y, c) {
    const a = (t - start + 48) % 48;
    if (a < 8) star(x, y, [1, 2, 3, 3, 2, 2, 1, 1][a], c);
  }
  function eye(x, y, shut, iris) {
    if (shut === 2) { px(x, y + 3, K); rect(x + 1, y + 2, 2, 1, K); px(x + 3, y + 3, K); return; }
    if (shut) { rect(x, y + 3, 4, 1, K); return; }
    rect(x, y + 1, 4, 3, K); rect(x + 1, y, 2, 5, K);
    rect(x + 1, y + 3, 2, 1, iris);
    rect(x + 1, y + 1, 1, 2, W);
  }
  function dot(x, y, shut) {
    if (shut === 2) { px(x - 1, y + 2, K); rect(x, y + 1, 3, 1, K); px(x + 3, y + 2, K); return; }
    if (shut) { rect(x, y + 2, 3, 1, K); return; }
    rect(x, y, 3, 4, K); px(x, y + 1, W);
  }
  function blush(x, y) { rect(x, y, 3, 2, "#ff8a8c"); }
  function finish() {
    const ink = rgb(K);
    screen.fill(0);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        let v = buf[i];
        if (!v) {
          const a = buf[i - 1], b = buf[i + 1], c = buf[i - N], d = buf[i + N];
          if ((a && a !== ink) || (b && b !== ink) || (c && c !== ink) || (d && d !== ink)) v = ink;
        }
        screen[i] = v;
      }
    }
    ctx.putImageData(image, 0, 0);
  }
  function scene(t) {
    const d = 0.3 + 0.7 * pulse(t, 4, 18, 36, 44);
    const rattle = t >= 18 && t < 36 && t % 4 < 2 ? 1 : 0;
    const b = t % 16 < 8 ? 0 : 1;
    const flap = Math.round(1.5 * wave(t, 16));
    const bone = (x0, y0, x1, y1, r) => {
      part(() => { cap(x0, y0, x1, y1, r, r); oval(x0, y0, r + 0.7, r + 0.7); oval(x1, y1, r + 0.7, r + 0.7); }, BONE, 2.5);
    };
    at(0, b, () => {
      for (const [x, y, c] of [[9, 23, RED], [13, 21, BEI], [17, 23, RED]]) {
        line(x + 3, y + 10, x, y, WOOD[1]);
        shape([[x - 2, y - 4], [x + 1, y - 2], [x + 2, y + 3], [x - 1, y + 2]], c, 2);
      }
      shape([[10, 30], [19, 27], [25, 46], [17, 50]], BRN, 3.5);
      on(() => { line(11, 33, 21, 30, GOLD[2]); line(15, 45, 24, 42, GOLD[2]); });
    });
    bone(25, 50, 22, 56, 1.4); bone(22, 57, 21, 63, 1.3);
    bone(33, 50, 37, 56, 1.4); bone(37, 57, 38, 63, 1.3);
    shape([[19, 62], [24, 62], [28, 64], [28, 66], [17, 66]], BONE, 2);
    shape([[35, 62], [40, 62], [44, 64], [44, 66], [33, 66]], BONE, 2);
    at(0, b, () => {
      part(() => poly([[21, 33], [38, 33], [37, 43], [33, 45], [25, 45], [22, 43]]), BLK, 3);
      line(29, 34, 29, 48, BONE[1]); line(30, 34, 30, 48, BONE[2]);
      for (let k = 0; k < 3; k++) {
        const y = 35 + k * 4, w = 8 - k;
        line(29, y, 29 - w, y + 1, BONE[3]); line(29 - w, y + 1, 29 - w, y + 2, BONE[2]); line(29 - w, y + 2, 30 - w, y + 3, BONE[1]);
        line(30, y, 30 + w, y + 1, BONE[3]); line(30 + w, y + 1, 30 + w, y + 2, BONE[2]); line(30 + w, y + 2, 29 + w, y + 3, BONE[1]);
      }
      shape([[22, 46], [37, 46], [36, 50], [33, 53], [30, 50], [29, 50], [26, 53], [23, 50]], BONE, 2.5);
      px(26, 49, BONE[0]); px(33, 49, BONE[0]);
      shape([[20, 30], [39, 30], [38, 34], [30, 35], [21, 34]], PUR, 2.5);
      shape([[21, 32], [25, 33], [20 - flap, 41], [20 - flap, 38], [16 - flap, 40]], PUR, 2.5);
    });
    at(rattle, b, () => {
      part(() => oval(30, 20, 12, 10.5), BONE, 6);
      shape([[24, 27], [39, 27], [38, 32], [34, 33], [27, 33], [25, 31]], BONE, 3);
      const hot = t >= 18 && t < 36;
      for (const x of [26, 36]) {
        part(() => oval(x, 21, 2.8, 3.4), ["#140a1c", "#1c1026", "#251728", "#251728", "#3a2440"], 2);
        rect(x, 21, 2, 2, hot ? "#ff5a3a" : "#c8282c"); px(x, 21, hot ? "#ffd880" : "#ff8a5a");
      }
      px(31, 24, K); px(30, 25, K); px(31, 25, K); px(32, 25, K);
      rect(26, 28, 13, 1, K); for (let x = 27; x < 39; x += 3) { rect(x, 29, 2, 2, W); px(x - 1, 29, BONE[0]); px(x - 1, 30, BONE[0]); }
      line(24, 12, 27, 15, BONE[0]); line(27, 15, 26, 17, BONE[0]); px(28, 15, BONE[0]);
    });
    const nx = Math.round(45 - 17 * d), ny = 39;
    const tip = 49 - Math.round(4 * d);
    bone(35, 35, 44, 40, 1.4); bone(45, 40, 52, 39, 1.3);
    part(() => { tube([tip, 14], [61, 19], [55, 39], 1, 2); tube([55, 39], [61, 59], [tip, 64], 2, 1); cap(tip, 14, tip - 2, 11, 1, 0.6); cap(tip, 64, tip - 2, 66, 1, 0.6); }, WOOD, 2.5);
    part(() => cap(55, 36, 55, 42, 1.8, 1.8), RED, 2.5);
    line(tip - 1, 13, nx, ny, "#6c6890"); line(nx, ny, tip - 1, 65, "#6c6890");
    part(() => rect(nx, ny - 1, 26, 2), BONE, 2);
    shape([[nx + 25, ny - 4], [nx + 31, ny], [nx + 25, ny + 3], [nx + 27, ny]], STL, 2);
    part(() => { poly([[nx - 2, ny - 4], [nx + 3, ny - 4], [nx + 6, ny - 1], [nx + 1, ny - 1]]); poly([[nx - 2, ny + 3], [nx + 3, ny + 3], [nx + 6, ny], [nx + 1, ny]]); }, RED, 2);
    ball(53, 39, 2.8, 3, BONE);
    line(52, 38, 55, 38, BONE[1]); line(52, 41, 55, 41, BONE[1]);
    const ex = Math.round(20 - 6 * d), ey = Math.round(46 + 1 * d);
    at(0, rattle, () => {
      bone(22, 35, ex, ey, 1.4);
      bone(ex, ey, nx - 2, ny + 2, 1.3);
    });
    ball(nx, ny + 1 + rattle, 2.8, 2.6, BONE);
    line(nx - 1, ny + 1 + rattle, nx + 2, ny + 1 + rattle, BONE[1]);
    twinkle(t, 18, 61, 34, "#9fe0ff");
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0); ox = 0; oy = 0; mode = 0;
    scene(t);
    finish();
    return canvas;
  };
})();
return mon_skeleton_archer_16bit;
},
function(){
const mon_mummy_bandage_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const buf = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const lv = new Uint8Array(N * N);
  const hgt = new Float32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#ffffff";
  let mode = 0, ox = 0, oy = 0, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  const SKIN = ["#8e3f48", "#e2906c", "#ffc49c", "#ffd9b8", "#fff0dc"];
  const TAN = ["#7a3530", "#bd6a45", "#e99c6c", "#ffc08e", "#ffdcb5"];
  const RED = ["#5e0f2c", "#961a30", "#d2303a", "#f4604c", "#ffa488"];
  const BLUE = ["#1a2058", "#28429a", "#3a6fd4", "#62a6f4", "#b4e2ff"];
  const NAVY = ["#141336", "#20265a", "#303c82", "#4b5cab", "#7c90d6"];
  const GOLD = ["#7e3c12", "#b96d16", "#efab22", "#ffd844", "#fff6a6"];
  const YEL = ["#a8620a", "#e09a0a", "#ffd11c", "#ffe950", "#fffcc0"];
  const BRN = ["#35161c", "#5c2a1e", "#874526", "#b46732", "#e09a52"];
  const WOOD = ["#4a2418", "#74401f", "#a4642c", "#cd8c40", "#f0bc6c"];
  const STL = ["#3b3c62", "#666d96", "#98a3c4", "#cdd8ee", "#ffffff"];
  const WHT = ["#77719a", "#aeadcb", "#e3e5f3", "#fafbff", "#ffffff"];
  const GRN = ["#10382f", "#1b603c", "#309046", "#62c052", "#b2e874"];
  const PNK = ["#84265a", "#c2457a", "#f272a0", "#ffa6c4", "#ffd9e8"];
  const PUR = ["#261046", "#46207a", "#6c34b0", "#9856da", "#cc98ff"];
  const BEI = ["#63422f", "#96704a", "#c89d66", "#e6c28a", "#fbe4b4"];
  const STN = ["#2e2b42", "#4b4862", "#74728c", "#9f9fb4", "#ccced8"];
  const BLK = ["#0f0a16", "#1c1426", "#2e2440", "#473a5e", "#6d5f86"];
  const BONE = ["#6e5f6e", "#a89a92", "#ddd2bc", "#f6eeda", "#fffdf2"];

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (mode === 1) {
      mask[i] = 1;
      if (x < bx0) bx0 = x;
      if (x > bx1) bx1 = x;
      if (y < by0) by0 = y;
      if (y > by1) by1 = y;
      return;
    }
    if (mode === 2 && !mask[i]) return;
    buf[i] = rgb(typeof c === "string" ? c : c[mode === 2 ? lv[i] : 2]);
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
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.25;
        if (ex * ex + ey * ey <= w * w) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function bez(a, b, c, u) {
    const v = 1 - u;
    return [v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]];
  }
  function tube(a, b, c, r0, r1) {
    let q = a;
    for (let i = 1; i <= 10; i++) {
      const p = bez(a, b, c, i / 10);
      cap(q[0], q[1], p[0], p[1], r0 + (r1 - r0) * (i - 1) / 10, r0 + (r1 - r0) * i / 10);
      q = p;
    }
  }
  function part(fn, ramp, r = 4, edge = K) {
    mask.fill(0);
    mode = 1; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    mode = 0;
    if (bx1 < 0) return;
    hgt.fill(0);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (mask[i]) hgt[i] = Math.min(hgt[i - 1] + 1, hgt[i - N] + 1, hgt[i - N - 1] + 1.4, hgt[i - N + 1] + 1.4);
      }
    }
    for (let y = by1; y >= by0; y--) {
      for (let x = bx1; x >= bx0; x--) {
        const i = y * N + x;
        if (mask[i]) hgt[i] = Math.min(hgt[i], hgt[i + 1] + 1, hgt[i + N] + 1, hgt[i + N + 1] + 1.4, hgt[i + N - 1] + 1.4);
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!mask[i]) continue;
        const m = Math.min(hgt[i], r);
        hgt[i] = Math.sqrt(m * (2 * r - m));
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!mask[i]) continue;
        const gx = (hgt[i + 1] - hgt[i - 1]) / 2, gy = (hgt[i + N] - hgt[i - N]) / 2;
        const l = (0.5 * gx + 0.65 * gy + 0.57) / Math.sqrt(gx * gx + gy * gy + 1);
        const k = l < 0.04 ? 0 : l < 0.38 ? 1 : l < 0.7 ? 2 : l < 0.94 ? 3 : 4;
        lv[i] = k;
        buf[i] = rgb(ramp[k]);
      }
    }
    if (!edge) return;
    const e = rgb(edge);
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (!mask[i] && (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N])) buf[i] = e;
      }
    }
  }
  function shape(p, ramp, r, edge) { part(() => poly(p), ramp, r, edge); }
  function ball(x, y, rx, ry, ramp, edge) { part(() => oval(x, y, rx, ry), ramp, Math.max(2, Math.min(rx, ry)), edge); }
  function limb(x0, y0, x1, y1, r0, r1, ramp, edge) { part(() => cap(x0, y0, x1, y1, r0, r1), ramp, Math.max(r0, r1) + 0.5, edge); }
  function face(x, y, rx, ry, ramp = SKIN) { part(() => oval(x, y, rx, ry), ramp, 4); }
  function on(fn) { mode = 2; fn(); mode = 0; }
  function at(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = "#ffd83a") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
    px(x, y, W);
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
  }
  function twinkle(t, start, x, y, c) {
    const a = (t - start + 48) % 48;
    if (a < 8) star(x, y, [1, 2, 3, 3, 2, 2, 1, 1][a], c);
  }
  function eye(x, y, shut, iris) {
    if (shut === 2) { px(x, y + 3, K); rect(x + 1, y + 2, 2, 1, K); px(x + 3, y + 3, K); return; }
    if (shut) { rect(x, y + 3, 4, 1, K); return; }
    rect(x, y + 1, 4, 3, K); rect(x + 1, y, 2, 5, K);
    rect(x + 1, y + 3, 2, 1, iris);
    rect(x + 1, y + 1, 1, 2, W);
  }
  function dot(x, y, shut) {
    if (shut === 2) { px(x - 1, y + 2, K); rect(x, y + 1, 3, 1, K); px(x + 3, y + 2, K); return; }
    if (shut) { rect(x, y + 2, 3, 1, K); return; }
    rect(x, y, 3, 4, K); px(x, y + 1, W);
  }
  function blush(x, y) { rect(x, y, 3, 2, "#ff8a8c"); }
  function finish() {
    const ink = rgb(K);
    screen.fill(0);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        let v = buf[i];
        if (!v) {
          const a = buf[i - 1], b = buf[i + 1], c = buf[i - N], d = buf[i + N];
          if ((a && a !== ink) || (b && b !== ink) || (c && c !== ink) || (d && d !== ink)) v = ink;
        }
        screen[i] = v;
      }
    }
    ctx.putImageData(image, 0, 0);
  }
  const LINEN = ["#5c4440", "#9a8062", "#d6c498", "#f0e2bc", "#fffae4"];
  const SEAM = ["#48303a", "#74584a", "#a68c68", "#c4ac80", "#dcc89c"];
  function scene(t) {
    const s = wave(t, 24);
    const sway = Math.round(1.6 * s);
    const L = Math.max(0, Math.round(3.4 * s)), R = Math.max(0, Math.round(-3.4 * s));
    const b = Math.abs(s) > 0.75 ? -1 : 0;
    const wraps = (list) => on(() => { for (const [x0, y0, x1, y1] of list) { line(x0, y0, x1, y1, SEAM); line(x0, y0 - 1, x1, y1 - 1, LINEN); } });
    const strip = (x, y, len, phase) => {
      part(() => {
        for (let i = 0; i < len; i++) {
          const dx = Math.round(Math.sin(i * 0.45 - t / 24 * Math.PI * 4 + phase) * Math.min(1, i / 6) * 2.2);
          rect(x + dx, y + i, i > len - 3 ? 2 : 3, 1);
        }
      }, LINEN, 2);
    };
    limb(31, 50, 29, 61 - L, 4.4, 3.6, LINEN);
    wraps([[23, 55 - L, 36, 57 - L], [23, 60 - L, 36, 58 - L]]);
    limb(41, 50, 43, 61 - R, 4.4, 3.6, LINEN);
    wraps([[37, 57 - R, 50, 54 - R], [37, 58 - R, 50, 61 - R]]);
    shape([[25, 60 - L], [33, 60 - L], [34, 65 - L], [22, 65 - L], [23, 62 - L]], LINEN, 3);
    wraps([[22, 63 - L, 34, 62 - L]]);
    shape([[39, 60 - R], [47, 60 - R], [49, 62 - R], [50, 65 - R], [38, 65 - R]], LINEN, 3);
    wraps([[38, 62 - R, 50, 63 - R]]);
    at(sway, b, () => {
      shape([[27, 33], [45, 33], [48, 41], [46, 54], [36, 55], [26, 54], [24, 41]], LINEN, 6);
      wraps([[23, 39, 49, 43], [23, 47, 49, 42], [23, 49, 49, 52], [23, 55, 49, 49]]);
      part(() => poly([[30, 43], [35, 45], [31, 47]]), BLK, 2, SEAM[0]);
      strip(42, 52, 11, 1.5);
      strip(12, 43, 14, 0);
      strip(57, 43, 14, 2.6);
      for (const d of [-1, 1]) {
        const hy = 40 + Math.round(2 * wave(t, 24, d < 0 ? 0 : Math.PI));
        limb(36 + d * 9, 37, 36 + d * 17, 41, 4.2, 3.6, LINEN);
        wraps([[36 + d * 12, 33, 36 + d * 9, 44], [36 + d * 17, 35, 36 + d * 14, 46]]);
        limb(36 + d * 17, 41, 36 + d * 23, hy, 3.6, 3.2, LINEN);
        wraps([[36 + d * 21, hy - 6, 36 + d * 19, 47]]);
        part(() => {
          oval(36 + d * 25, hy + 2, 3.6, 3.6);
          for (let i = 0; i < 3; i++) rect(36 + d * 25 + (i - 1) * 3 - 1, hy + 3, 2, i === 1 ? 6 : 5);
        }, LINEN, 3);
        wraps([[36 + d * 21, hy + 1, 36 + d * 29, hy]]);
      }
      part(() => oval(36, 22, 13.4, 13), LINEN, 7);
      wraps([[22, 13, 50, 17], [22, 17, 50, 12], [22, 31, 50, 28], [22, 29, 50, 35], [31, 8, 43, 12]]);
      shape([[23, 19], [34, 18], [49, 17], [49, 26], [38, 25], [24, 27]], BLK, 3);
      const hot = wave(t, 16) > 0;
      const blink = t === 44 || t === 45;
      for (const x of [27, 40]) {
        if (blink) { rect(x, 22, 5, 1, "#c89010"); continue; }
        rect(x, 20, 5, 5, "#e8a010"); rect(x + 1, 19, 3, 7, "#e8a010");
        rect(x + 1, 20, 3, 4, hot ? "#fff070" : "#ffd820"); rect(x + 1, 21, 2, 2, W);
      }
      part(() => tube([45, 27], [39, 26], [31, 29], 1.6, 1.2), LINEN, 2);
      part(() => cap(33, 17, 38, 28, 1.5, 1.5), LINEN, 2.5);
      part(() => cap(23, 26, 28, 28, 1.2, 1.2), LINEN, 2);
      part(() => cap(45, 18, 50, 20, 1, 1), LINEN, 2);
      part(() => tube([46, 12], [53, 6 + Math.round(wave(t, 12))], [58, 11 + Math.round(2 * wave(t, 24))], 1.8, 0.8), LINEN, 2);
      strip(20, 26, 10, 3.5);
    });
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0); ox = 0; oy = 0; mode = 0;
    scene(t);
    finish();
    return canvas;
  };
})();
return mon_mummy_bandage_16bit;
}
]);
