window.pixelBatch("9741-16bit",[
function(){
const char_hero_swordsman_16bit = (() => {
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
  const HAIR = ["#14164c", "#27308c", "#3f52c8", "#5f88f0", "#a8d0ff"];
  function scene(t) {
    const b = t % 24 < 12 ? 0 : 1;
    const lift = Math.round(3 * pulse(t, 6, 12, 30, 38));
    const w1 = wave(t, 16), w2 = wave(t, 16, -1.7), w3 = wave(t, 16, -3.4);
    shape([[29, 39 + b], [43, 39 + b], [49, 53 + w1], [46, 61 + w2], [38, 58], [29, 63 + w3 * 2], [20, 58 + w2 * 2], [9, 61 + w1 * 3], [13, 51 + w2 * 2], [20, 44 + w1 * 2]], RED, 5);
    on(() => {
      line(27, 43, 16, 54 + w1 * 2, RED[1]); line(28, 44, 17, 55 + w1 * 2, RED[0]);
      line(29, 47, 25, 59 + w3, RED[1]); line(44, 45, 46, 57 + w2, RED[1]);
      line(26, 42, 18, 47 + w1, RED[3]);
    });
    limb(32, 52, 30, 61, 3, 2.8, NAVY); limb(40, 52, 42, 61, 3, 2.8, NAVY);
    shape([[26, 58], [33, 58], [34, 65], [24, 65], [24, 62]], BRN, 3);
    shape([[39, 58], [46, 58], [48, 62], [48, 65], [38, 65]], BRN, 3);
    rect(26, 59, 8, 1, GOLD[3]); rect(39, 59, 8, 1, GOLD[3]);
    shape([[28, 52], [44, 52], [47, 57], [40, 58], [36, 54], [32, 58], [25, 57]], BLUE, 3);
    shape([[28, 38 + b], [44, 38 + b], [45, 47], [43, 53], [29, 53], [27, 47]], BLUE, 4);
    on(() => { line(30, 40 + b, 36, 46, GOLD); line(42, 40 + b, 36, 46, GOLD); });
    rect(35, 44, 3, 4, GOLD[3]); px(36, 45, RED[3]); px(36, 46, RED[2]);
    shape([[28, 49], [44, 49], [44, 52], [28, 52]], BRN, 2);
    rect(34, 49, 5, 3, GOLD[3]); px(36, 50, GOLD[1]);
    limb(27, 43 + b, 22, 50 + b, 2.6, 2.4, BLUE);
    ball(21, 52 + b, 3, 3, SKIN);
    rect(19, 49 + b, 6, 2, BRN[3]);
    ball(27, 41 + b, 4, 3, STL); ball(45, 41 + b, 4, 3, STL);
    at(0, b, () => {
      shape([[23, 21], [19, 33], [24, 31], [23, 39], [30, 36], [42, 36], [50, 39], [48, 31], [54, 33], [49, 21]], HAIR, 3);
      face(36, 27, 12, 11);
      const shut = t === 40 || t === 41 ? 1 : 0;
      eye(29, 26, shut, BLUE[3]); eye(39, 26, shut, BLUE[3]);
      blush(26, 32); blush(43, 32);
      rect(34, 34, 4, 1, SKIN[0]); px(38, 33, SKIN[0]);
      shape([[23, 31], [22, 21], [17, 20], [23, 16], [20, 10], [28, 13], [31, 6], [36, 12], [43, 7], [44, 13], [52, 11], [49, 17], [55, 21], [50, 22], [49, 31], [47, 24], [44, 26], [43, 20], [38, 25], [36, 19], [31, 25], [30, 21], [26, 28]], HAIR, 5);
      on(() => { line(25, 16, 29, 14, HAIR[4]); line(32, 11, 34, 14, HAIR[4]); line(40, 12, 43, 10, HAIR[4]); line(32, 18, 35, 15, HAIR[3]); line(42, 17, 47, 19, HAIR[1]); });
      line(29, 25, 32, 25, HAIR[0]); line(40, 25, 43, 25, HAIR[0]);
    });
    limb(46, 42 + b, 53, 41 - lift, 2.6, 2.6, BLUE);
    at(0, -lift, () => {
      shape([[52, 34], [58, 36], [64, 15], [63, 8], [58, 13]], STL, 2);
      line(55, 34, 61, 12, STL[4]); line(56, 34, 62, 13, STL[1]);
      limb(50, 34, 60, 37, 1.4, 1.4, GOLD);
      limb(55, 38, 54, 44, 1.2, 1.2, BRN);
      ball(53, 46, 2, 2, GOLD);
      ball(54, 40, 3, 3, SKIN);
      line(53, 40, 56, 40, SKIN[1]);
      px(55, 36, RED[3]); px(54, 36, RED[2]);
    });
    const k = t % 24;
    if (k < 10) star(55 + 7 * k / 9, 33 - 21 * k / 9 - lift, k > 2 && k < 7 ? 2 : 1, "#9fe0ff");
    twinkle(t, 13, 63, 11 - lift, "#ffd83a");
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0); ox = 0; oy = 0; mode = 0;
    scene(t);
    finish();
    return canvas;
  };
})();
return char_hero_swordsman_16bit;
},
function(){
const char_princess_pink_16bit = (() => {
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
  const LOCK = ["#8a4a18", "#c47a20", "#f4b838", "#ffdc62", "#fff6b8"];
  const ROSE = ["#a8487a", "#e07ea6", "#ffbcd4", "#ffdbe9", "#ffffff"];
  function scene(t) {
    const s = Math.round(2 * wave(t, 24));
    const s2 = Math.round(wave(t, 24, -1.2));
    shape([[27, 16], [45, 16], [52, 28], [51 + s2, 38], [57 + s2, 50], [49 + s2, 47], [46, 53], [26, 53], [23 + s2, 47], [15 + s2, 50], [21 + s2, 38], [20, 28]], LOCK, 5);
    part(() => {
      poly([[31, 43], [41, 43], [49, 50], [55 + s, 61], [17 + s, 61], [23, 50]]);
      for (let i = 0; i < 7; i++) oval(19.5 + i * 5.5 + s, 61, 3, 3.4);
    }, PNK, 6);
    on(() => {
      line(31, 47, 24 + s, 60, PNK[1]); line(30, 47, 23 + s, 60, PNK[3]);
      line(41, 47, 49 + s, 60, PNK[1]); line(42, 47, 50 + s, 60, PNK[0]);
      line(27, 50, 18 + s, 58, PNK[1]); line(45, 50, 54 + s, 58, PNK[1]);
    });
    shape([[34, 45], [38, 45], [43 + s, 62], [36 + s, 64], [29 + s, 62]], ROSE, 3);
    for (let i = 0; i < 7; i++) rect(18 + Math.round(i * 5.5) + s, 62, 4, 1, W);
    for (let i = 0; i < 5; i++) { px(31 + i * 3 + s, 60 - (i % 2), GOLD[3]); }
    shape([[30, 37], [42, 37], [41, 45], [31, 45]], PNK, 4);
    shape([[30, 43], [42, 43], [42, 46], [30, 46]], GOLD, 2);
    shape([[36, 45], [32 + s2, 53], [35 + s2, 53], [37, 47], [38 + s2, 52], [41 + s2, 51]], GOLD, 2);
    ball(28, 40, 5, 4, ROSE); ball(44, 40, 5, 4, ROSE);
    limb(26, 43, 31, 49, 2, 1.8, SKIN); limb(46, 43, 41, 49, 2, 1.8, SKIN);
    ball(34, 49, 2.6, 2.4, SKIN); ball(38, 49, 2.6, 2.4, SKIN);
    face(36, 26, 12, 11);
    const shut = t >= 20 && t < 23 ? 2 : 0;
    eye(29, 25, shut, "#5c9af0"); eye(39, 25, shut, "#5c9af0");
    blush(26, 31); blush(43, 31);
    px(34, 32, RED[1]); rect(35, 33, 3, 1, RED[1]); px(38, 32, RED[1]);
    rect(34, 38, 5, 1, W); px(36, 39, BLUE[3]);
    shape([[23, 31], [22, 21], [27, 14], [36, 12], [45, 14], [50, 21], [49, 31], [46, 23], [43, 20], [37, 23], [39, 18], [32, 23], [26, 25]], LOCK, 4);
    limb(23, 26, 22 + s2, 42, 2.6, 1, LOCK); limb(49, 26, 50 + s2, 42, 2.6, 1, LOCK);
    shape([[28, 17], [28, 11], [32, 13], [36, 7], [40, 13], [44, 11], [44, 17], [40, 15], [32, 15]], GOLD, 2);
    rect(35, 11, 3, 3, "#ff4f8a"); px(35, 11, W); px(30, 14, BLUE[3]); px(42, 14, BLUE[3]); px(36, 7, W);
    twinkle(t, 6, 45, 10, "#ffd83a");
    twinkle(t, 30, 27, 10, "#ffd83a");
    twinkle(t, 38, 61, 40, "#ff7aaa");
    twinkle(t, 16, 11, 38, "#ff7aaa");
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0); ox = 0; oy = 0; mode = 0;
    scene(t);
    finish();
    return canvas;
  };
})();
return char_princess_pink_16bit;
},
function(){
const char_king_beard_16bit = (() => {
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
    const u = t % 24;
    const lift = Math.round(4 * pulse(u, 2, 8, 10, 13));
    const b = u >= 13 && u < 18 ? 1 : 0;
    const s = Math.round(wave(t, 24));
    shape([[27, 36], [45, 36], [53, 49], [58 + s, 63], [46, 62], [36, 64], [26, 62], [12 + s, 63], [19, 49]], RED, 6);
    on(() => { line(21, 48, 16 + s, 62, RED[1]); line(20, 48, 15 + s, 62, RED[3]); line(51, 49, 54 + s, 62, RED[1]); });
    shape([[28, 40], [44, 40], [49, 62], [23, 62]], BLUE, 5);
    on(() => { rect(34, 40, 5, 23, GOLD); rect(20, 59, 34, 2, GOLD); line(28, 57, 29, 46, BLUE[1]); line(44, 57, 43, 46, BLUE[1]); });
    ball(29, 63, 4, 2.4, BRN); ball(43, 63, 4, 2.4, BRN);
    shape([[26, 52], [46, 52], [47, 56], [25, 56]], BRN, 2);
    rect(33, 52, 7, 4, GOLD[3]); rect(35, 53, 3, 2, BRN[1]);
    shape([[21, 40], [29, 35], [43, 35], [51, 40], [49, 45], [42, 44], [36, 46], [30, 44], [23, 45]], WHT, 4);
    rect(23, 41, 1, 2, K); rect(27, 42, 1, 2, K); rect(45, 42, 1, 2, K); rect(49, 40, 1, 2, K);
    limb(23, 44, 26, 51, 3.6, 3, RED);
    ball(29, 52, 3, 3, SKIN);
    at(0, b, () => {
      ball(25, 26, 4, 5.5, WHT); ball(47, 26, 4, 5.5, WHT);
      face(36, 25, 11, 10);
      dot(30, 23, t % 48 >= 24 && t % 48 < 34 ? 0 : 2); dot(40, 23, t % 48 >= 24 && t % 48 < 34 ? 0 : 2);
      part(() => { cap(32, 21, 29, 22, 0.9, 0.6); cap(40, 21, 43, 22, 0.9, 0.6); }, WHT, 2);
      blush(27, 28); blush(43, 28);
      part(() => {
        poly([[25, 30], [31, 32], [41, 32], [47, 30], [49, 39], [45, 44], [36, 52], [27, 44], [23, 39]]);
        oval(29, 41, 5, 5); oval(43, 41, 5, 5); oval(36, 46, 5, 6);
      }, WHT, 6);
      on(() => { line(31, 38, 29, 45, WHT[1]); line(36, 39, 36, 49, WHT[1]); line(41, 38, 43, 45, WHT[1]); });
      part(() => { cap(35, 32, 28, 34, 2.4, 1); cap(37, 32, 44, 34, 2.4, 1); }, WHT, 3);
      ball(36, 29, 3, 2.4, SKIN);
      rect(35, 35, 3, 1, RED[0]);
      shape([[25, 19], [24, 7], [29, 12], [33, 6], [36, 11], [39, 6], [43, 12], [48, 7], [47, 19]], GOLD, 3);
      on(() => { rect(24, 15, 25, 1, GOLD[1]); rect(24, 18, 25, 1, GOLD[4]); });
      ball(24, 7, 1.4, 1.4, GOLD); ball(48, 7, 1.4, 1.4, GOLD);
      ball(33, 6, 1.4, 1.4, GOLD); ball(39, 6, 1.4, 1.4, GOLD);
      rect(35, 13, 3, 4, RED[2]); rect(34, 14, 5, 2, RED[2]); px(35, 14, W);
      rect(28, 15, 2, 2, BLUE[3]); rect(43, 15, 2, 2, GRN[3]);
    });
    at(0, -lift, () => {
      limb(57, 33, 57, 61, 1.3, 1.3, GOLD);
      ball(57, 62, 2, 1.6, GOLD);
      ball(57, 29, 4.5, 4.5, GOLD);
      ball(57, 29, 2.4, 2.4, RED, null);
      px(56, 28, W);
      rect(57, 21, 1, 4, GOLD[3]); rect(55, 22, 5, 1, GOLD[3]);
    });
    limb(48, 42, 54, 47 - lift, 3.8, 3, RED);
    limb(53, 45 - lift, 54, 50 - lift, 1.4, 1.4, WHT);
    ball(57, 47 - lift, 3, 3, SKIN);
    line(56, 47 - lift, 59, 47 - lift, SKIN[1]);
    if (u >= 13 && u < 16) {
      const k = u - 13;
      line(52 - k, 63 - k, 50 - k, 62 - k, GOLD[2]); line(62 + k, 63 - k, 64 + k, 62 - k, GOLD[2]);
      px(53 - k, 59 - k, GOLD[2]); px(61 + k, 59 - k, GOLD[2]);
    }
    twinkle(t, 9, 45, 10, "#ffd83a");
    twinkle(t, 30, 28, 11, "#ffd83a");
    twinkle(t, 40, 62, 25, "#ff9a6a");
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0); ox = 0; oy = 0; mode = 0;
    scene(t);
    finish();
    return canvas;
  };
})();
return char_king_beard_16bit;
},
function(){
const char_shopkeeper_apron_16bit = (() => {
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
  const GLASS = ["#3a6a9a", "#6aa6cc", "#b4e4f4", "#e0f8ff", "#ffffff"];
  function scene(t) {
    const b = Math.abs(wave(t, 24)) > 0.6 ? 1 : 0;
    const o = Math.round(2 * wave(t, 24));
    limb(30, 53, 29, 61, 3.6, 3.2, BRN); limb(42, 53, 43, 61, 3.6, 3.2, BRN);
    ball(27, 63, 5, 2.6, BLK); ball(45, 63, 5, 2.6, BLK);
    at(0, b, () => {
      shape([[27, 36], [45, 36], [48, 55], [24, 55]], BEI, 5);
      shape([[27, 36], [33, 36], [34, 55], [23, 55]], GRN, 3);
      shape([[39, 36], [45, 36], [49, 55], [38, 55]], GRN, 3);
      shape([[31, 42], [41, 42], [42, 46], [46, 48], [47, 59], [25, 59], [26, 48], [30, 46]], WHT, 4);
      on(() => {
        rect(24, 47, 25, 2, WHT[1]);
        rect(30, 51, 13, 1, WHT[1]); line(30, 52, 31, 55, WHT[1]); line(42, 52, 41, 55, WHT[1]); rect(32, 56, 9, 1, WHT[1]); line(36, 52, 36, 55, WHT[1]);
      });
      line(31, 42, 30, 37, WHT[2]); line(41, 42, 42, 37, WHT[2]);
      px(31, 43, GOLD[2]); px(41, 43, GOLD[2]);
      limb(27, 39, 19, 46, 3.4, 2.8, BEI); limb(19, 46, 25, 51, 2.6, 2.4, SKIN); ball(26, 51, 3, 3, SKIN);
      ball(23, 26, 2.6, 3, SKIN); ball(47, 26, 2.6, 3, SKIN);
      face(35, 25, 12, 11);
      const open = t >= 28 && t < 36;
      dot(29, 22, open ? 0 : 2); dot(39, 22, open ? 0 : 2);
      rect(29, 19, 4, 1, BRN[1]); rect(39, 19, 4, 1, BRN[1]);
      rect(32, 30, 7, 1, K); rect(32, 31, 7, 1, W); rect(33, 32, 5, 2, "#8c2448"); rect(34, 33, 3, 1, "#ff6f8b");
      px(31, 31, K); px(39, 31, K); px(32, 32, K); px(38, 32, K); px(32, 33, K); px(38, 33, K); rect(33, 34, 5, 1, K);
      blush(26, 28); blush(42, 28);
      part(() => { cap(34, 29, 30, 30, 1.4, 0.8); cap(36, 29, 40, 30, 1.4, 0.8); }, BRN, 2);
      ball(35, 27, 2.2, 1.8, SKIN);
      shape([[23, 26], [21, 18], [26, 13], [33, 11], [40, 11], [46, 15], [49, 20], [48, 26], [45, 20], [41, 18], [37, 19], [33, 16], [29, 19], [25, 20]], BRN, 4);
      on(() => { line(26, 16, 31, 13, BRN[4]); line(36, 13, 42, 14, BRN[4]); });
    });
    limb(45, 40 + b, 51, 49, 3.4, 2.8, BEI);
    at(o, b, () => {
      part(() => { oval(57, 42, 7.4, 7.4); rect(54, 29, 7, 8); }, GLASS, 7);
      on(() => {
        for (let x = 49; x < 66; x++) rect(x, 41 + Math.round(wave(x + t, 12)), 1, 12, RED);
      });
      const k = t % 12;
      px(55, 48 - Math.floor(k / 2), RED[4]); px(60, 47 - Math.floor(((k + 6) % 12) / 2), RED[4]); px(58, 46 - Math.floor(((k + 3) % 12) / 3), "#ffd0c0");
      rect(53, 38, 2, 3, W); px(55, 36, W);
      shape([[52, 33], [62, 33], [62, 35], [52, 35]], STL, 2);
      shape([[54, 28], [60, 28], [59, 32], [55, 32]], WOOD, 2);
      rect(56, 45, 3, 1, W); rect(57, 44, 1, 3, W);
    });
    ball(54 + o, 50 + b, 3.6, 3, SKIN);
    line(52 + o, 50 + b, 56 + o, 50 + b, SKIN[1]);
    twinkle(t, 8, 63, 27, "#ff7a8a");
    twinkle(t, 32, 49, 30, "#ffd83a");
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0); ox = 0; oy = 0; mode = 0;
    scene(t);
    finish();
    return canvas;
  };
})();
return char_shopkeeper_apron_16bit;
},
function(){
const char_wizard_elder_16bit = (() => {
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
  const ORB = ["#14307a", "#1f64c8", "#36aaf4", "#86e2ff", "#e8ffff"];
  function scene(t) {
    const sw = Math.round(1.6 * wave(t, 24));
    const sw2 = Math.round(wave(t, 24, -1.2));
    const b = t % 24 < 12 ? 0 : 1;
    const fleck = (x, y) => { px(x, y, "#fff6a6"); px(x - 1, y, GOLD[3]); px(x + 1, y, GOLD[3]); px(x, y - 1, GOLD[3]); px(x, y + 1, GOLD[3]); };
    ball(24, 63, 4.5, 2.4, BRN); ball(42, 63, 4.5, 2.4, BRN);
    shape([[25, 37], [43, 37], [47, 50], [52 + sw2, 62], [14 + sw2, 62], [21, 50]], NAVY, 6);
    on(() => {
      line(24, 48, 19 + sw2, 61, NAVY[1]); line(43, 48, 47 + sw2, 61, NAVY[1]);
      rect(10, 59, 46, 2, GOLD);
    });
    fleck(21, 55); fleck(45, 52); fleck(39, 56);
    shape([[25, 49], [43, 49], [43, 52], [25, 52]], BEI, 2);
    limb(38, 51, 39 + sw2, 58, 1.2, 1.2, BEI);
    limb(56, 21, 56, 63, 1.6, 1.4, WOOD);
    part(() => { tube([56, 24], [49, 21], [51, 11], 1.6, 0.8); tube([56, 24], [63, 21], [61, 11], 1.6, 0.8); }, WOOD, 2);
    const glow = wave(t, 16) > 0.3;
    shape([[56, 7], [60, 13], [56, 20], [52, 13]], glow ? [ORB[1], ORB[2], ORB[3], ORB[4], W] : ORB, 3);
    px(55, 11, W); px(55, 12, W);
    shape([[39, 38], [46, 37], [55, 40], [57, 48], [48, 50], [41, 45]], NAVY, 4);
    on(() => line(53, 39, 55, 49, GOLD));
    ball(57, 43, 3, 3, SKIN);
    line(55, 43, 58, 43, SKIN[1]);
    shape([[27, 38], [21, 43], [15, 53], [24, 55], [31, 45]], NAVY, 4);
    on(() => line(14, 51, 25, 54, GOLD));
    ball(19, 56, 2.8, 2.6, SKIN);
    at(0, b, () => {
      ball(23, 31, 5, 7, WHT); ball(43, 31, 5, 7, WHT);
      face(33, 27, 10, 9);
      const shut = t === 20 || t === 21;
      if (shut) { rect(27, 27, 3, 1, K); rect(37, 27, 3, 1, K); } else { rect(28, 26, 2, 3, K); rect(37, 26, 2, 3, K); px(28, 26, W); px(37, 26, W); }
      blush(25, 29); blush(39, 29);
      part(() => { poly([[24, 31], [42, 31], [44, 39], [39, 46], [36 + sw, 57], [33, 50], [29 + sw, 54], [27, 46], [22, 39]]); }, WHT, 6);
      on(() => { line(29, 37, 28 + sw, 48, WHT[1]); line(34, 37, 35 + sw, 52, WHT[1]); line(39, 37, 37, 45, WHT[1]); });
      part(() => { cap(32, 32, 25, 35, 2.2, 0.8); cap(34, 32, 41, 35, 2.2, 0.8); }, WHT, 3);
      ball(33, 30, 2.4, 2.4, SKIN);
      part(() => { cap(30, 24, 25, 25, 1.4, 0.8); cap(36, 24, 41, 25, 1.4, 0.8); }, WHT, 2);
      shape([[22, 21], [26, 13], [32, 8], [41, 7], [50, 9 + sw2], [53, 15 + sw2], [47, 12], [42, 12], [44, 21]], NAVY, 5);
      shape([[23, 17], [43, 17], [44, 20], [22, 20]], GOLD, 2);
      ball(33, 21, 19, 3, NAVY);
      on(() => line(16, 22, 50, 22, NAVY[1]));
      fleck(30, 13); fleck(39, 11);
      px(35, 15, "#fff6a6"); px(27, 16, "#fff6a6");
      ball(53, 16 + sw2, 1.8, 1.8, GOLD);
    });
    for (let k = 0; k < 3; k++) {
      const a = (t + k * 8) % 24;
      if (a < 14) star(49 + k * 7 + Math.round(wave(a, 12)), 19 - a * 0.8 - (k === 1 ? 2 : 0), a > 3 && a < 10 ? 2 : 1, "#6ad0ff");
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
return char_wizard_elder_16bit;
},
function(){
const char_student_boy_16bit = (() => {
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
  const INKHAIR = ["#0f0c1e", "#1c1a34", "#2e2c50", "#4a4a78", "#7c80b4"];
  function scene(t) {
    const sn = wave(t, 12);
    const L = Math.max(0, Math.round(3 * sn)), R = Math.max(0, Math.round(-3 * sn));
    const b = Math.abs(sn) > 0.7 ? -1 : 0;
    const wx = Math.round(3.4 * wave(t, 12, 0.5));
    at(0, b, () => {
      shape([[22, 40], [26, 36], [46, 36], [51, 40], [53, 53], [49, 56], [23, 56], [19, 53]], RED, 6);
      on(() => { line(21, 50, 27, 50, RED[1]); line(45, 50, 52, 50, RED[1]); });
    });
    limb(32, 52, 31, 61 - L, 3.4, 3, NAVY); limb(40, 52, 41, 61 - R, 3.4, 3, NAVY);
    shape([[28, 60 - L], [33, 60 - L], [34, 65 - L], [24, 65 - L], [25, 62 - L]], BLK, 3);
    shape([[39, 60 - R], [44, 60 - R], [47, 62 - R], [48, 65 - R], [38, 65 - R]], BLK, 3);
    rect(25, 64 - L, 9, 1, WHT[2]); rect(39, 64 - R, 9, 1, WHT[2]);
    at(0, b, () => {
      shape([[29, 37], [43, 37], [46, 55], [26, 55]], NAVY, 5);
      on(() => { line(36, 40, 36, 54, NAVY[0]); rect(30, 50, 4, 1, NAVY[0]); rect(39, 50, 4, 1, NAVY[0]); });
      rect(37, 42, 2, 2, GOLD[3]); rect(37, 46, 2, 2, GOLD[3]); rect(37, 50, 2, 2, GOLD[3]);
      shape([[28, 38], [31, 38], [30, 50], [27, 50]], RED, 2);
      shape([[41, 38], [44, 38], [45, 50], [42, 50]], RED, 2);
      rect(27, 45, 4, 2, GOLD[2]); rect(42, 45, 4, 2, GOLD[2]);
      const a = Math.round(2 * sn);
      limb(27, 40, 21 - a, 49, 3.2, 2.7, NAVY);
      ball(20 - a, 52, 3, 3, SKIN);
      ball(23, 27, 2.6, 3, SKIN); ball(49, 27, 2.6, 3, SKIN);
      face(36, 25, 13, 12);
      const shut = t === 30 || t === 31 ? 1 : 0;
      eye(29, 24, shut, "#8a5030"); eye(39, 24, shut, "#8a5030");
      blush(25, 30); blush(44, 30);
      rect(33, 31, 7, 1, K); rect(33, 32, 7, 2, "#8c2448"); rect(34, 32, 5, 1, W); rect(34, 34, 5, 1, "#ff6f8b");
      px(33, 34, K); px(39, 34, K); rect(34, 35, 5, 1, K);
      shape([[22, 27], [20, 17], [25, 12], [32, 9], [41, 9], [48, 13], [53, 19], [50, 27], [48, 21], [44, 23], [43, 18], [37, 22], [36, 18], [30, 23], [29, 19], [25, 22]], INKHAIR, 5);
      on(() => { line(27, 14, 33, 11, INKHAIR[4]); line(40, 12, 45, 14, INKHAIR[4]); line(33, 16, 36, 13, INKHAIR[3]); });
      part(() => tube([36, 10], [37, 5], [42 + wx * 0.4, 7], 1.6, 0.6), INKHAIR, 2);
      shape([[30, 36], [42, 36], [42, 39], [30, 39]], NAVY, 2);
      px(36, 37, W); px(36, 38, W);
      limb(44, 40, 52, 40, 3.4, 3, NAVY);
      limb(52, 40, 55 + wx * 0.7, 32, 3, 2.6, NAVY);
      limb(55 + wx * 0.7, 32, 56 + wx * 0.8, 30, 2.4, 2.4, WHT);
      part(() => {
        oval(57 + wx, 26, 3.6, 3.4);
        rect(54 + wx, 20, 2, 5); rect(57 + wx, 19, 2, 5); rect(60 + wx, 21, 2, 5);
        cap(54 + wx, 28, 52 + wx, 25, 1, 0.8);
      }, SKIN, 3);
    });
    if (wx >= 3) { line(51, 16, 53, 19, STL[1]); line(55, 13, 55, 16, STL[1]); }
    if (wx <= -3) { line(65, 25, 67, 23, STL[1]); line(65, 30, 68, 30, STL[1]); }
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0); ox = 0; oy = 0; mode = 0;
    scene(t);
    finish();
    return canvas;
  };
})();
return char_student_boy_16bit;
},
function(){
const char_student_girl_16bit = (() => {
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
  const AUBURN = ["#3a141c", "#64242a", "#94442c", "#c46a34", "#f2a456"];
  function scene(t) {
    const b = -Math.round(Math.abs(wave(t, 24)) * 1.4);
    const f = Math.round(1.8 * wave(t, 12)), g = Math.round(1.4 * wave(t, 16, -1.5));
    limb(32, 56, 32, 61, 2.4, 2.2, SKIN); limb(41, 56, 41, 61, 2.4, 2.2, SKIN);
    shape([[30, 59], [35, 59], [35, 63], [30, 63]], WHT, 2); shape([[39, 59], [44, 59], [44, 63], [39, 63]], WHT, 2);
    ball(31, 64, 4.4, 2.4, BRN); ball(43, 64, 4.4, 2.4, BRN);
    at(0, b, () => {
      shape([[25, 16], [47, 16], [52, 27], [51 + g, 38], [55 + g, 45], [46, 43], [26, 43], [17 + g, 45], [21 + g, 38], [20, 27]], AUBURN, 5);
      shape([[29, 49], [43, 49], [50 + g, 59], [22 + g, 59]], NAVY, 3);
      on(() => { for (let i = 0; i < 5; i++) { line(30 + i * 3, 50, 26 + i * 5 + g, 58, NAVY[0]); line(31 + i * 3, 50, 27 + i * 5 + g, 58, NAVY[3]); } });
      shape([[29, 37], [43, 37], [45, 51], [27, 51]], WHT, 5);
      rect(28, 49, 17, 1, NAVY[2]);
      shape([[28, 36], [33, 36], [36, 43], [39, 36], [44, 36], [43, 43], [36, 46], [29, 43]], NAVY, 3);
      line(30, 38, 31, 42, W); line(31, 42, 36, 44, W); line(42, 38, 41, 42, W); line(41, 42, 36, 44, W);
      face(36, 25, 12, 11);
      const shut = t >= 34 && t < 37 ? 2 : 0;
      eye(29, 24, shut, "#8a4a34"); eye(39, 24, shut, "#8a4a34");
      blush(26, 30); blush(43, 30);
      px(34, 31, RED[1]); rect(35, 32, 3, 1, RED[1]); px(38, 31, RED[1]);
      shape([[23, 29], [22, 19], [27, 13], [36, 11], [45, 13], [50, 19], [49, 29], [47, 22], [44, 21], [43, 23], [39, 18], [37, 22], [33, 17], [30, 23], [27, 21], [25, 27]], AUBURN, 4);
      on(() => { line(27, 16, 32, 13, AUBURN[4]); line(40, 13, 45, 16, AUBURN[4]); });
      limb(24, 24, 22 + g, 37, 2.6, 1.2, AUBURN); limb(48, 24, 50 + g, 37, 2.6, 1.2, AUBURN);
      part(() => {
        poly([[45, 15], [52, 9 + f], [54, 17 + f]]);
        poly([[45, 15], [40, 8 - f], [47, 7 - f]]);
        poly([[44, 15], [47, 23], [50, 21], [47, 15]]);
      }, RED, 3);
      ball(45, 15, 2.2, 2.2, RED);
      part(() => {
        poly([[36, 43], [30, 40 + f], [30, 46 + f]]);
        poly([[36, 43], [42, 40 - f], [42, 46 - f]]);
      }, RED, 2);
      ball(36, 43, 2, 2, RED);
      shape([[29, 46], [45, 44], [46, 59], [30, 61]], BLUE, 3);
      line(31, 59, 45, 57, W); line(31, 60, 45, 58, BEI[3]);
      line(32, 46, 33, 58, BLUE[1]);
      shape([[35, 49], [42, 48], [42, 53], [35, 54]], GOLD, 2);
      rect(38, 50, 2, 2, RED[3]);
      limb(27, 41, 25, 49, 2.8, 2.4, WHT); limb(25, 49, 28, 54, 2.4, 2, SKIN); ball(30, 55, 2.6, 2.4, SKIN);
      limb(46, 40, 49, 47, 2.8, 2.4, WHT); limb(49, 47, 46, 52, 2.4, 2, SKIN); ball(45, 52, 2.6, 2.4, SKIN);
    });
    twinkle(t, 10, 15, 16, "#ff8ab0");
    twinkle(t, 34, 60, 30, "#ffd83a");
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0); ox = 0; oy = 0; mode = 0;
    scene(t);
    finish();
    return canvas;
  };
})();
return char_student_girl_16bit;
},
function(){
const char_office_worker_16bit = (() => {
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
  const SUIT = ["#10122c", "#1c2248", "#2c366a", "#465494", "#6e80c0"];
  const DARKHAIR = ["#160e16", "#2c1c22", "#4a2e2c", "#72483a", "#a8744c"];
  function scene(t) {
    const p = t / 16 * Math.PI * 2;
    const s = Math.sin(p), c = Math.cos(p);
    const b = Math.abs(c) > 0.7 ? -1 : 0;
    const leg = (sv, cv, ramp) => {
      const fx = 36 + 9 * sv, lift = Math.max(0, cv) * 3.4;
      const kx = (36 + fx) / 2 + 1 + lift * 0.4, ky = 57 - lift * 0.5;
      part(() => { cap(36, 51, kx, ky, 3.4, 3); cap(kx, ky, fx, 62 - lift, 3, 2.6); }, ramp, 3.5);
      shape([[fx - 3, 61 - lift], [fx + 2, 60 - lift], [fx + 6, 63 - lift], [fx + 6, 65 - lift], [fx - 3, 65 - lift]], BLK, 2.5);
    };
    at(0, b, () => {
      limb(33, 41, 33 + 8 * s, 50, 3, 2.5, SUIT);
      ball(33 + 10 * s, 52, 2.8, 2.8, SKIN);
    });
    leg(-s, -c, ["#0a0b1e", "#141834", "#202850", "#2c366a", "#465494"]);
    leg(s, c, SUIT);
    at(0, b, () => {
      shape([[29, 37], [43, 36], [47, 45], [46, 55], [27, 55], [27, 45]], SUIT, 5);
      shape([[35, 36], [44, 36], [41, 47]], WHT, 2);
      shape([[39, 38], [41, 38], [43, 46], [41, 49], [38, 45]], RED, 2);
      line(34, 37, 40, 49, SUIT[4]); line(45, 38, 42, 48, SUIT[4]);
      rect(41, 51, 2, 2, GOLD[3]); line(30, 44, 34, 44, SUIT[0]); rect(31, 42, 2, 2, W);
      face(37, 25, 12, 11);
      const shut = t === 26 || t === 27 ? 1 : 0;
      eye(38, 22, shut, "#6a3a2a"); eye(45, 22, shut, "#6a3a2a");
      px(50, 27, SKIN[2]); px(50, 28, SKIN[1]);
      blush(42, 29);
      px(41, 31, RED[0]); rect(42, 32, 3, 1, RED[0]); px(45, 31, RED[0]);
      shape([[26, 31], [23, 21], [27, 14], [36, 10], [46, 12], [52, 17], [48, 17], [49, 22], [45, 19], [38, 19], [33, 21], [32, 28], [29, 32]], DARKHAIR, 5);
      on(() => { line(30, 15, 37, 12, DARKHAIR[4]); line(41, 13, 47, 15, DARKHAIR[3]); line(36, 18, 43, 15, DARKHAIR[0]); });
      ball(30, 27, 2.6, 3, SKIN); px(30, 27, SKIN[1]); px(30, 28, SKIN[1]);
      const hx = 36 - 7 * s;
      limb(33, 40, (33 + hx) / 2 - 1, 46, 3.6, 3, SUIT);
      limb((33 + hx) / 2 - 1, 46, hx, 49, 3, 2.6, SUIT);
      at(hx - 36, 0, () => {
        part(() => { line(34, 52, 34, 50); line(35, 49, 38, 49); line(39, 50, 39, 52); }, BRN, 2);
        shape([[31, 52], [43, 52], [44, 58], [30, 58]], BRN, 3.5);
        on(() => { rect(30, 54, 15, 1, BRN[1]); });
        rect(36, 53, 3, 3, GOLD[3]); px(37, 54, GOLD[1]);
      });
      ball(hx, 50, 2.8, 2.6, SKIN);
      line(hx - 2, 50, hx + 1, 50, SKIN[1]);
    });
    twinkle(t, 18, 58, 17, "#ffd83a");
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0); ox = 0; oy = 0; mode = 0;
    scene(t);
    finish();
    return canvas;
  };
})();
return char_office_worker_16bit;
},
function(){
const char_farmer_straw_16bit = (() => {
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
  const STRAW = ["#8a5a14", "#bd8624", "#e6b440", "#fad566", "#fff3b0"];
  function scene(t) {
    const sw = Math.round(2 * wave(t, 24));
    const b = Math.abs(wave(t, 24)) > 0.6 ? 1 : 0;
    const tomato = (x, y) => {
      ball(x, y, 4.4, 4, RED);
      px(x - 2, y - 2, "#ffd0c0"); px(x - 1, y - 2, "#ffd0c0");
      rect(x - 2, y - 4, 5, 1, GRN[3]); px(x, y - 3, GRN[2]); px(x, y - 5, GRN[1]); px(x + 1, y - 6, GRN[1]);
    };
    limb(31, 52, 29, 61, 4, 3.6, BLUE); limb(41, 52, 43, 61, 4, 3.6, BLUE);
    ball(27, 63, 5, 3, BRN); ball(45, 63, 5, 3, BRN);
    at(0, b, () => {
      shape([[26, 36], [46, 36], [48, 52], [24, 52]], RED, 5);
      on(() => { for (let x = 26; x < 48; x += 5) line(x, 36, x, 52, RED[1]); for (let y = 40; y < 52; y += 5) line(23, y, 49, y, RED[1]); });
      shape([[29, 42], [43, 42], [46, 57], [26, 57]], BLUE, 4);
      part(() => { cap(30, 42, 28, 37, 1.2, 1.2); cap(42, 42, 44, 37, 1.2, 1.2); }, BLUE, 2);
      rect(30, 42, 2, 2, GOLD[3]); rect(41, 42, 2, 2, GOLD[3]);
      face(36, 27, 12, 11, TAN);
      const open = t >= 30 && t < 36;
      dot(30, 26, open ? 0 : 2); dot(40, 26, open ? 0 : 2);
      blush(26, 31); blush(43, 31);
      px(36, 30, TAN[1]); px(37, 30, TAN[1]);
      rect(32, 32, 9, 1, K); rect(33, 33, 7, 1, W); rect(33, 34, 7, 1, "#8c2448"); rect(34, 35, 5, 1, "#ff6f8b"); px(32, 33, K); px(40, 33, K); px(33, 35, K); px(39, 35, K); rect(34, 36, 5, 1, K);
      part(() => { cap(24, 23, 23, 30, 2.4, 1); cap(48, 23, 49, 30, 2.4, 1); }, BRN, 3);
      ball(36, 18, 23, 4.4, STRAW);
      on(() => { for (let x = 15; x < 60; x += 4) { line(x, 16, x + 3, 21, STRAW[1]); } });
      shape([[25, 18], [26, 10], [31, 6], [41, 6], [46, 10], [47, 18], [42, 19], [30, 19]], STRAW, 6);
      on(() => { for (let y = 8; y < 14; y += 3) for (let x = 27; x < 47; x += 4) px(x + (y % 2) * 2, y, STRAW[1]); });
      shape([[25, 14], [47, 14], [47, 18], [42, 19], [30, 19], [25, 18]], RED, 2);
    });
    limb(27, 40 + b, 19 + sw, 50 + b, 3.6, 3, RED);
    limb(45, 40 + b, 53 + sw, 50 + b, 3.6, 3, RED);
    at(sw, b, () => {
      tomato(28, 46); tomato(44, 46); tomato(36, 44);
      tomato(32, 49); tomato(40, 49);
      shape([[22, 50], [50, 50], [46, 61], [26, 61]], WOOD, 4);
      on(() => {
        for (let y = 53; y < 62; y += 3) line(22, y, 50, y, WOOD[0]);
        for (let x = 25; x < 50; x += 5) { line(x, 51, x + 1, 60, WOOD[1]); line(x + 1, 51, x + 2, 60, WOOD[3]); }
      });
      shape([[20, 49], [52, 49], [52, 52], [20, 52]], WOOD, 2);
      on(() => { for (let x = 22; x < 52; x += 4) line(x, 49, x + 2, 52, WOOD[1]); });
      ball(21, 53, 3.4, 3.4, TAN); ball(51, 53, 3.4, 3.4, TAN);
      line(20, 53, 23, 53, TAN[1]); line(49, 53, 52, 53, TAN[1]);
    });
    twinkle(t, 6, 29, 9 + b, "#ffd83a");
    twinkle(t, 26, 56, 17, "#ffd83a");
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0); ox = 0; oy = 0; mode = 0;
    scene(t);
    finish();
    return canvas;
  };
})();
return char_farmer_straw_16bit;
},
function(){
const char_fisherman_rod_16bit = (() => {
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
  const OLIVE = ["#1e2a20", "#384a30", "#566c40", "#7c9254", "#aec27a"];
  const SHIRT = ["#283458", "#40587e", "#5c80a8", "#88aecc", "#bedaee"];
  function scene(t) {
    const bend = Math.min(1, pulse(t, 10, 15, 20, 26) + 0.7 * pulse(t, 28, 31, 34, 40));
    const b = t % 24 < 12 ? 0 : 1;
    limb(25, 52, 22, 61, 4, 3.4, OLIVE); limb(34, 52, 36, 61, 4, 3.4, OLIVE);
    shape([[18, 58], [25, 58], [26, 65], [15, 65], [16, 62]], GRN, 3);
    shape([[33, 58], [40, 58], [43, 62], [43, 65], [32, 65]], GRN, 3);
    at(0, b, () => {
      limb(21, 41, 25, 51, 3.4, 3, SHIRT);
      shape([[21, 37], [38, 37], [41, 55], [18, 55]], SHIRT, 5);
      shape([[21, 37], [27, 37], [28, 55], [17, 55]], BEI, 3);
      shape([[33, 37], [38, 37], [42, 55], [32, 55]], BEI, 3);
      rect(19, 47, 7, 5, BEI[1]); rect(20, 48, 5, 3, BEI[2]); rect(34, 47, 6, 5, BEI[1]); rect(35, 48, 4, 3, BEI[2]);
      px(30, 42, W); px(30, 46, W); px(30, 50, W);
      face(29, 27, 11, 10, TAN);
      ball(18, 28, 2.4, 2.8, TAN);
      const open = t >= 12 && t < 24;
      dot(27, 25, open ? 0 : 2); dot(35, 25, open ? 0 : 2);
      part(() => { cap(34, 32, 27, 34, 2, 0.8); cap(34, 32, 40, 34, 2, 0.8); }, STL, 2);
      ball(36, 29, 2.6, 2.4, TAN);
      rect(32, 35, 4, 1, RED[0]);
      blush(22, 30); blush(38, 29);
      line(19, 24, 19, 27, STL[1]); line(20, 24, 20, 26, STL[2]);
      shape([[18, 21], [20, 13], [25, 10], [34, 10], [39, 13], [41, 21]], BEI, 5);
      shape([[14, 23], [19, 19], [40, 19], [46, 23], [42, 25], [36, 22], [23, 22], [17, 25]], BEI, 3);
      on(() => line(15, 23, 45, 23, BEI[1]));
      shape([[19, 17], [40, 17], [41, 20], [18, 20]], OLIVE, 2);
      rect(24, 17, 3, 2, RED[3]); rect(27, 17, 2, 2, GOLD[3]); px(29, 18, STL[3]);
    });
    const P0 = [32, 55], P1 = [52, 20 - 4 * bend], P2 = [61 + 3 * bend, 8 + 14 * bend];
    part(() => tube(P0, P1, P2, 1.7, 0.6), ["#3a1c14", "#6a361c", "#9c5a28", "#cc8a40", "#f4c470"], 2);
    const bobX = 62 + Math.round(wave(t, 16)), bobY = 42 + Math.round(7 * bend) + Math.round(wave(t, 12));
    line(Math.round(P2[0]), Math.round(P2[1]) + 1, bobX, bobY - 5, "#5a5f8c");
    line(bobX, bobY - 5, bobX, bobY - 3, K);
    part(() => oval(bobX, bobY, 3, 3.4), WHT, 3);
    on(() => rect(bobX - 4, bobY - 5, 9, 5, RED));
    px(bobX - 1, bobY - 2, W);
    if (bend > 0.4) {
      const k = t % 4;
      part(() => { oval(bobX - 6 - k * 0.4, bobY + 3 - k, 1, 1.2); oval(bobX + 5 + k * 0.4, bobY + 2 - k, 1, 1.2); }, BLUE, 2);
    }
    part(() => oval(41, 48, 3.2, 3.2), STL, 3);
    px(41, 48, K); const hr = t / 6 * Math.PI; line(41, 48, 41 + 3 * Math.cos(hr * (bend > 0.3 ? 2 : 0)), 48 + 3 * Math.sin(hr * (bend > 0.3 ? 2 : 0)), STL[0]);
    at(0, b, () => {
      limb(22, 41, 27, 49, 3.6, 3.2, SHIRT);
      limb(27, 49, 35, 49, 3, 2.6, SHIRT);
    });
    ball(37, 48 + b, 3.2, 3.2, TAN);
    at(0, b, () => limb(37, 40, 41, 45, 3.2, 2.6, SHIRT));
    ball(42, 42, 3.2, 3.2, TAN);
    line(40, 42, 43, 41, TAN[1]);
    shape([[49, 54], [65, 54], [63, 65], [51, 65]], BLUE, 4);
    on(() => { line(49, 58, 65, 58, BLUE[1]); });
    const fl = t % 24 < 6 ? 1 : 0;
    shape([[54, 54], [55, 50], [51 - fl, 46 + fl], [57, 48], [60 + fl, 45 + fl], [59, 50], [60, 54]], ["#7a2a10", "#b84a14", "#ee7a1c", "#ffaa40", "#ffd890"], 2.5);
    shape([[48, 53], [66, 53], [66, 56], [48, 56]], STL, 2);
    twinkle(t, 17, 66, 30, "#6ad0ff");
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0); ox = 0; oy = 0; mode = 0;
    scene(t);
    finish();
    return canvas;
  };
})();
return char_fisherman_rod_16bit;
}
]);
