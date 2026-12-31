window.pixelBatch("8761-16bit",[
function(){
const bg_aurora_icebreaker_sea_16bit = (() => {
  // オーロラの砕氷船　12fps・48コマ
  const N = 72, PAD = 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let cur = main;

  const cache = {};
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
    const v = typeof c === "function" ? c(x, y) : c;
    x += PAD; y += PAD;
    if (v && x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) cur[y * N + x] = col(v);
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
  const pool = [];
  let depth = 0;
  function part(draw, edge = K, t = 1) {
    const prev = cur;
    const layer = pool[depth] || (pool[depth] = new Uint32Array(N * N));
    layer.fill(0);
    depth++; cur = layer; draw(); cur = prev; depth--;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) { prev[i] = layer[i]; continue; }
        if (!e) continue;
        for (let k = 1; k <= t; k++) {
          if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) { prev[i] = e; break; }
        }
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function htube(y0, y1, ramp, d) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function grad(ax, ay, bx, by, ramp, d = 0.8) {
    const dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - ax) * dx + (y - ay) * dy) / len, x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const SKY = ["#080a20", "#0e1434", "#162048", "#20305c"];
  const SEA = ["#162c50", "#10203c", "#0a142c"];
  const ICE = ["#7c94c4", "#a8c4e4", "#d8ecfc", "#ffffff"];
  function floe(pts) {
    part(() => poly(pts.map(([x, y]) => [x, y + 2]), "#5874a8"), "#0a142c");
    poly(pts, grad(pts[0][0], pts[0][1] - 3, pts[0][0] + 8, pts[0][1] + 8, ICE.slice().reverse()));
  }
  function art(t) {
    const frame = [[8, 8], [59, 8], [63, 12], [63, 55], [59, 59], [8, 59], [4, 55], [4, 12]];
    part(() => poly(frame, grad(30, 8, 30, 38, SKY)), "#c8d4f0", 1);
    // 星
    for (const [x, y, k] of [[9, 12, 0], [18, 30, 7], [27, 11, 14], [48, 13, 3], [57, 27, 20], [40, 33, 11], [59, 15, 17], [12, 24, 9]]) {
      const s = (t + k * 2) % 24;
      px(x, y, s < 16 ? "#ffffff" : "#6878b0");
      if (s < 4) { px(x + 1, y, "#8898d0"); px(x - 1, y, "#8898d0"); px(x, y + 1, "#8898d0"); px(x, y - 1, "#8898d0"); }
    }
    // オーロラ
    for (let x = 5; x <= 62; x++) {
      const top = Math.round(15 + 4 * wave(x, 34, t / 48 * Math.PI * 2) + 2 * wave(x, 15, -t / 24 * Math.PI * 2));
      const len = Math.round(10 + 3 * wave(x, 11, t / 24 * Math.PI * 2));
      const ray = (x * 7 + Math.floor(t / 4) * 3) % 11 < 3;
      for (let j = 0; j < len; j++) {
        const q = j / len;
        const c = q < 0.12 ? "#d8a0f0" : q < 0.3 ? "#3cc890" : q < 0.55 ? "#8cf8a8" : q < 0.75 ? "#34c884" : q < 0.9 ? "#1c8468" : "#145058";
        if (q > 0.7 && (x + j) % 2) continue;
        px(x, top - 3 + j, ray && q < 0.75 && q > 0.12 ? "#c8ffc8" : c);
      }
    }
    // 遠い氷山と海
    poly([[5, 38], [11, 32], [15, 36], [19, 34], [25, 38]], "#5c78b0");
    poly([[8, 35], [11, 32], [14, 35]], "#c8dcf8");
    poly([[48, 38], [55, 31], [62, 37], [62, 38]], "#5c78b0");
    poly([[52, 34], [55, 31], [58, 34]], "#c8dcf8");
    poly([[5, 38], [62, 38], [62, 55], [59, 58], [8, 58], [5, 55]], grad(30, 38, 30, 58, SEA));
    path([[5, 38], [62, 38]], "#8cb0e0");
    for (let y = 40; y < 56; y += 3) {
      const x = 8 + (y * 13) % 30 + Math.round(2 * wave(t, 24, y));
      path([[x, y], [x + 4, y]], "#2cae8c"); path([[x + 22, y + 1], [x + 24, y + 1]], "#346c90");
    }
    // 流氷(奥)
    floe([[6, 40], [13, 39], [17, 41], [11, 43], [6, 43]]);
    floe([[51, 41], [58, 40], [61, 42], [61, 44], [53, 44]]);
    // サーチライト
    const sl = Math.round(3 * wave(t, 48));
    for (let x = 4; x <= 24; x++) {
      const k = (24 - x) / 20;
      const mid = 33 + (sl + 1) * k;
      const hw = 0.6 + 5 * k;
      for (let y = Math.ceil(mid - hw); y <= mid + hw; y++) {
        if (x > 5 && ((x + y) % 2 === 0 || Math.abs(y - mid) < hw * 0.35)) px(x, y, Math.abs(y - mid) < hw * 0.35 && (x + y) % 2 ? "#fff8c0" : "#c8b868");
      }
    }
    // 砕氷船
    const bob = t % 24 < 12 ? 0 : 1;
    part(() => {
      poly([[18, 39 + bob], [54, 39 + bob], [52, 47 + bob], [50, 50], [27, 50], [22, 45 + bob]], htube(36, 54, ["#6c0c18", "#a81420", "#e02c30", "#ff6850"]));
    }, "#14060c");
    path([[19, 40 + bob], [53, 40 + bob]], "#ff9078");
    path([[23, 46 + bob], [51, 46 + bob]], "#ffffff");
    path([[25, 48], [51, 48]], "#400810");
    part(() => {
      rect(31, 32 + bob, 18, 7, "#eef2fc"); rect(36, 26 + bob, 11, 6, "#eef2fc");
      rect(45, 32 + bob, 4, 7, "#a8b4d4");
    }, "#14182c");
    part(() => { rect(40, 20 + bob, 5, 6, "#f08818"); rect(40, 20 + bob, 5, 2, "#202438"); }, "#14182c");
    line(28, 39 + bob, 28, 27 + bob, "#d8dcf0"); line(28, 29 + bob, 33, 32 + bob, "#8890b0");
    part(() => rect(24, 32 + bob, 3, 3, "#fffce0"), "#8c6c10");
    line(26, 35 + bob, 28, 38 + bob, "#8890b0");
    px(28, 26 + bob, t % 16 < 8 ? "#ff4050" : "#601018");
    for (let x = 33; x <= 45; x += 4) rect(x, 34 + bob, 2, 2, (x + Math.floor(t / 8)) % 7 === 0 ? "#ffe080" : "#ffb830");
    for (let x = 37; x <= 43; x += 3) rect(x, 28 + bob, 2, 2, "#ffd858");
    for (let x = 29; x <= 49; x += 5) px(x, 43 + bob, "#ffd858");
    for (let k = 0; k < 4; k++) {
      const q = ((t + k * 12) % 48) / 48;
      oval(44 + q * 14, 19 - q * 6 + bob, 1 + q * 1.5, 1 + q, q < 0.5 ? "#8890b4" : "#545c84");
    }
    // 船首の波
    for (let k = 0; k < 3; k++) {
      const q = ((t + k * 8) % 24) / 24;
      path([[23 - q * 4, 47 + q * 2], [19 - q * 11, 50 + q * 6]], q < 0.6 ? "#ffffff" : "#8cb8e8");
      path([[25 + q * 3, 51 + q * 3], [34 + q * 16, 52 + q * 4]], q < 0.6 ? "#d8f0ff" : "#5c88c0");
    }
    oval(23, 49, 4, 1.5, "#ffffff"); px(20, 46 - (t % 8 < 4 ? 1 : 0), "#ffffff"); px(18, 48 - (t % 6 < 3 ? 1 : 0), "#d8f0ff");
    floe([[7, 50], [13, 48], [17, 52], [12, 55], [7, 54]]);
    floe([[52, 50], [59, 49], [61, 53], [56, 55], [50, 53]]);
    floe([[30, 55], [38, 54], [43, 56], [33, 57]]);
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_aurora_icebreaker_sea_16bit;
},
function(){
const sport_kyudo_yugake_glove_16bit = (() => {
  // 弓道の三つ弽　12fps・48コマ
  const N = 68, PAD = 0, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let cur = main;

  const cache = {};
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
    const v = typeof c === "function" ? c(x, y) : c;
    x += PAD; y += PAD;
    if (v && x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) cur[y * N + x] = col(v);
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
  const pool = [];
  let depth = 0;
  function part(draw, edge = K, t = 1) {
    const prev = cur;
    const layer = pool[depth] || (pool[depth] = new Uint32Array(N * N));
    layer.fill(0);
    depth++; cur = layer; draw(); cur = prev; depth--;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) { prev[i] = layer[i]; continue; }
        if (!e) continue;
        for (let k = 1; k <= t; k++) {
          if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) { prev[i] = e; break; }
        }
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
        const ex = x - x0 - k * dx, ey = y - y0 - k * dy, w = r0 + (r1 - r0) * k;
        if (ex * ex + ey * ey > w * w + 0.3) continue;
        if (typeof ramp === "string") px(x, y, ramp);
        else px(x, y, pick(ramp, ((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2, x, y));
      }
    }
  }
  function spark(x, y, r, c = "#fff3a0", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    }, edge);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const HIDE = ["#5c2c14", "#844420", "#ac6430", "#cc8444", "#e4a860", "#f6cc8c"];
  const PURPLE = ["#34106c", "#54209c", "#7c38cc", "#ac68ec", "#d8a8ff"];
  function art(t) {
    const sw = wave(t, 48);
    // 手首の控え(腕側)
    part(() => poly([[20, 42], [44, 42], [49, 62], [17, 62]], tube(16, 52, HIDE, 0.6)), "#2a1208");
    path([[19, 59], [47, 59]], HIDE[1]); for (let x = 20; x < 47; x += 3) px(x, 60, "#fbe4b4");
    // 中指と人差し指
    part(() => cap(36, 30, 38, 10, 4.6, 3.6, HIDE), "#2a1208");
    part(() => cap(27, 31, 26, 8, 4.8, 3.8, HIDE), "#2a1208");
    path([[25, 17], [29, 17]], "#844420"); path([[36, 19], [40, 19]], "#844420");
    path([[25, 25], [30, 25]], "#844420"); path([[35, 26], [40, 26]], "#844420");
    // 手の甲
    part(() => poly([[21, 29], [26, 26], [33, 27], [40, 26], [43, 31], [44, 45], [20, 45], [19, 36]], ball(30, 33, 19, 20, HIDE, 0.6)), "#2a1208");
    for (let y = 28; y < 40; y += 3) px(32, y, "#fbe4b4");
    // 親指(堅帽子)
    part(() => {
      cap(40, 41, 49, 34, 6.2, 5, HIDE);
      cap(49, 34, 53, 23, 5, 3.8, HIDE);
    }, "#2a1208");
    path([[45, 34], [53, 37]], "#5c2c14"); path([[46, 33], [53, 36]], "#f6cc8c");
    for (let k = 0; k < 4; k++) px(41 + k * 2, 45 - k, "#fbe4b4");
    path([[52, 24], [50, 30]], "#f6cc8c");
    // 艶
    const g = t % 24;
    const gy = 12 + g * 2;
    if (gy < 40) { px(24, gy, "#fff0c8"); px(24, gy + 1, "#fff0c8"); px(25, gy - 1, "#fff0c8"); }
    // 紫の組み紐
    for (let k = 0; k < 3; k++) {
      const y = 43 + k * 4;
      part(() => path([[19 - k, y], [31, y + 3], [45 + k, y]], PURPLE[2], 3), "#1c0838");
      for (let x = 20 - k; x < 45 + k; x += 3) {
        const yy = Math.round(y + 3 - Math.abs(x - 31) * 3 / (x < 31 ? 12 + k : 14 + k));
        px(x, yy, PURPLE[3]); px(x + 1, yy + 1, PURPLE[1]);
      }
    }
    const ax = Math.round(sw * 4), bx = Math.round(wave(t, 48, -1.2) * 4);
    part(() => path([[19, 49], [12, 50], [9 + ax * 0.5, 55], [8 + ax, 60]], PURPLE[2], 2), "#1c0838");
    part(() => path([[19, 49], [15, 53], [15 + bx * 0.5, 57], [14 + bx, 61]], PURPLE[1], 2), "#1c0838");
    part(() => { oval(8 + ax, 61, 1.8, 1.4, PURPLE[3]); oval(14 + bx, 61, 1.8, 1.4, PURPLE[2]); }, "#1c0838");
    part(() => oval(19, 49, 3.2, 3.2, ball(19, 49, 4, 4, PURPLE)), "#1c0838");
    if (g > 8 && g < 16) spark(56, 17, [1, 2, 3, 3, 2, 1, 1][g - 9]);
    if (g < 7) spark(13, 18, [1, 2, 3, 2, 2, 1, 1][g]);
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sport_kyudo_yugake_glove_16bit;
},
function(){
const cloth_medieval_turnshoe_poulaine_16bit = (() => {
  // 深緑の長とがり靴　12fps・48コマ
  const N = 72, PAD = 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let cur = main;

  const cache = {};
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
    const v = typeof c === "function" ? c(x, y) : c;
    x += PAD; y += PAD;
    if (v && x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) cur[y * N + x] = col(v);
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
  const pool = [];
  let depth = 0;
  function part(draw, edge = K, t = 1) {
    const prev = cur;
    const layer = pool[depth] || (pool[depth] = new Uint32Array(N * N));
    layer.fill(0);
    depth++; cur = layer; draw(); cur = prev; depth--;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) { prev[i] = layer[i]; continue; }
        if (!e) continue;
        for (let k = 1; k <= t; k++) {
          if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) { prev[i] = e; break; }
        }
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function spark(x, y, r, c = "#fff3a0", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    }, edge);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const GREEN = ["#0c3020", "#14482c", "#1e6438", "#2c8448", "#48a860", "#7cd088"];
  const GOLD = ["#8c5808", "#c48c10", "#f4c428", "#fff080"];
  function shoe(dx, dy, ramp) {
    const P = a => a.map(([x, y]) => [x + dx, y + dy]);
    // 革底
    part(() => poly(P([[9, 28], [12, 36], [18, 41], [28, 43], [52, 43], [55, 41], [55, 45], [52, 47], [27, 47], [17, 45], [10, 39]]), "#8c5c2c"), "#24100c");
    part(() => {
      poly(P([[8, 22], [12, 24], [13, 31], [18, 36], [25, 35], [33, 31], [40, 26], [43, 29], [47, 29], [51, 23], [55, 26], [57, 34], [56, 42], [52, 44], [28, 44], [18, 42], [11, 36], [8, 29]]), ball(38 + dx, 30 + dy, 34, 20, ramp, 0.6));
      poly(P([[8, 22], [11, 19], [15, 20], [16, 23], [14, 22], [12, 24]]), ramp[3]);
    }, "#08180c");
    part(() => oval(47.5 + dx, 27 + dy, 5.5, 2.4, "#06140c"), ramp[4]);
    path(P([[14, 33], [19, 37], [26, 37], [34, 33], [40, 29]]), ramp[5]);
    path(P([[9, 25], [10, 30], [13, 34]]), ramp[5]);
    path(P([[17, 41], [28, 42], [52, 42]]), ramp[0]);
    for (let x = 20; x < 53; x += 4) px(x + dx, 45 + dy, "#e0b070");
    // 甲の留め帯
    part(() => path(P([[36, 30], [40, 36], [46, 42]]), "#6c3c1c", 2), "#24100c");
    part(() => rect(38 + dx, 33 + dy, 5, 5, GOLD[2]), "#4c2c04");
    rect(39 + dx, 34 + dy, 3, 3, "#4c2c04"); px(38 + dx, 33 + dy, GOLD[3]); path(P([[40, 35], [43, 35]]), GOLD[3]);
    for (const [x, y] of [[53, 30], [53, 34], [52, 38]]) { px(x + dx, y + dy, "#d8b070"); px(x - 1 + dx, y + 2 + dy, ramp[0]); }
  }
  function art(t) {
    const lift = t % 48 < 24 ? 0 : -1;
    shoe(6, -5 + lift, GREEN.slice(0, 5).map((c, i) => GREEN[Math.max(0, i - 1)]).concat([GREEN[3]]));
    shoe(0, 14, GREEN);
    const sw = wave(t, 24);
    for (const [x, y, k, ph] of [[14, 14, 1, 0], [9, 35, 0, 2]]) {
      const bx = x + Math.round(sw * 2 * (k ? 1 : -1)), by = y + 6 + (k ? 0 : 1);
      line(x, y + 1, bx, by - 3, "#c48c10");
      part(() => {
        oval(bx, by, 3.6, 3.6, ball(bx, by, 4.5, 4.5, GOLD));
        rect(Math.round(bx) - 1, Math.round(by) - 5, 2, 2, GOLD[2]);
      }, "#3c2004");
      path([[bx - 3, by + 1], [bx + 3, by + 1]], "#8c5808");
      px(bx, by + 3, "#3c2004"); px(bx, by + 2, "#3c2004"); px(bx - 2, by - 2, "#ffffff"); px(bx - 1, by - 2, "#ffffff");
      const s = (t + ph * 4) % 12;
      if (s < 6) {
        const r = 6 + s / 2;
        arc(bx, by, r, r, 2.6, 3.5, "#d49c10");
        if (k) arc(bx, by, r, r, -0.5, 0.3, "#d49c10");
      }
    }
    const g = t % 24;
    if (g < 7) spark(24, 49, [1, 2, 3, 3, 2, 1, 1][g]);
    if (g > 11 && g < 19) spark(32, 13, [1, 2, 3, 2, 2, 1, 1][g - 12]);
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cloth_medieval_turnshoe_poulaine_16bit;
},
function(){
const drink_french_diabolo_menthe_16bit = (() => {
  // ディアボロ・マント　12fps・48コマ
  const N = 72, PAD = 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let cur = main;

  const cache = {};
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
    const v = typeof c === "function" ? c(x, y) : c;
    x += PAD; y += PAD;
    if (v && x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) cur[y * N + x] = col(v);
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
  const pool = [];
  let depth = 0;
  function part(draw, edge = K, t = 1) {
    const prev = cur;
    const layer = pool[depth] || (pool[depth] = new Uint32Array(N * N));
    layer.fill(0);
    depth++; cur = layer; draw(); cur = prev; depth--;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) { prev[i] = layer[i]; continue; }
        if (!e) continue;
        for (let k = 1; k <= t; k++) {
          if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) { prev[i] = e; break; }
        }
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function tube(x0, x1, ramp, d) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function grad(ax, ay, bx, by, ramp, d = 0.8) {
    const dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - ax) * dx + (y - ay) * dy) / len, x, y, d);
  }
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
        const ex = x - x0 - k * dx, ey = y - y0 - k * dy, w = r0 + (r1 - r0) * k;
        if (ex * ex + ey * ey > w * w + 0.3) continue;
        if (typeof ramp === "string") px(x, y, ramp);
        else px(x, y, pick(ramp, ((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2, x, y));
      }
    }
  }
  function spark(x, y, r, c = "#fff3a0", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    }, edge);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function turn(pts, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]);
  }

  const SYRUP = ["#02543c", "#047c4c", "#0ca45c", "#24c870", "#58e088", "#94f0ac", "#c8fcd4", "#e8fcf8"];
  function art(t) {
    // ストロー
    part(() => cap(38, 30, 49, 5, 1.8, 1.8, ["#c4c8e0", "#ffffff"]), "#3c1420");
    for (let k = 0; k < 5; k++) { const y = 8 + k * 6, x = 49 - (y - 5) * 0.44; path([[x - 1, y], [x + 1, y + 1]], "#e8283c", 2); }
    // グラスと液体
    const liquid = (x, y) => {
      const edge = x < 20 ? -1 : x > 43 ? -1 : x < 25 ? 1 : 0;
      const w = y + wave(x, 14, t / 24 * Math.PI) * 1.6;
      const l = (w - 24) / 34;
      let i = SYRUP.length - 1 - Math.floor(l * 8 + ((x + y) % 2) * 0.5);
      i = Math.max(0, Math.min(SYRUP.length - 1, i + edge));
      return SYRUP[i];
    };
    part(() => poly([[15, 14], [49, 14], [47, 58], [45, 61], [41, 63], [23, 63], [19, 61], [17, 58]], "#d8f4f8"), "#1c3454");
    poly([[17, 22], [47, 22], [45, 56], [42, 58], [22, 58], [19, 56]], liquid);
    path([[17, 21], [47, 21]], "#ffffff");
    path([[18, 22], [46, 22]], "#c8fcd4");
    // 氷
    for (const [x, y, a, ph] of [[26, 27, 0.25, 0], [39, 30, -0.35, 2.2]]) {
      const yy = y + Math.round(wave(t, 48, ph));
      const q = turn([[x - 5, yy - 5], [x + 5, yy - 5], [x + 5, yy + 5], [x - 5, yy + 5]], x, yy, a);
      part(() => poly(q, grad(x - 4, yy - 5, x + 5, yy + 6, ["#ffffff", "#d4fcf0", "#a4f0d0", "#c8fce4"])), "#2c9c70");
      path([q[0], q[1]], "#ffffff"); path([q[0], q[3]], "#ffffff"); px(x - 1, yy - 1, "#ffffff");
    }
    // 炭酸の泡
    const B = [[22, 0, 1], [28, 13, 0], [33, 27, 1], [39, 6, 0], [42, 33, 0], [25, 39, 0], [36, 19, 1], [31, 44, 0], [40, 24, 1], [23, 29, 0]];
    for (const [x, ph, big] of B) {
      const q = ((t + ph) % 48) / 48;
      const y = Math.round(56 - q * 33), xx = x + Math.round(wave(t + ph, 16));
      if (big) { rect(xx - 1, y - 1, 3, 3, "#e8fff4"); px(xx, y, "#24c870"); px(xx - 1, y - 1, "#ffffff"); px(xx + 1, y + 1, "#58e088"); }
      else { px(xx, y, "#f0fff8"); px(xx, y + 1, "#94f0ac"); }
    }
    // 反射
    path([[20, 18], [22, 52]], "#ffffff"); path([[21, 18], [23, 40]], "#ffffff");
    path([[44, 18], [42, 50]], "#e8fcff");
    path([[21, 60], [43, 60]], "#a8dce8"); path([[23, 61], [41, 61]], "#ffffff");
    path([[19, 59], [45, 59]], "#1c3454");
    part(() => rect(14, 13, 37, 2, tube(14, 51, ["#8cc8dc", "#d8f4f8", "#ffffff"])), "#1c3454");
    // ミントの葉
    const s = Math.round(wave(t, 48));
    for (const [x1, y1, x2, y2] of [[18, 12, 8, 7 + s], [18, 12, 18, 4 - s], [18, 12, 7, 16 + s]]) {
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = (x2 - x1) / 2, dy = (y2 - y1) / 2;
      const n = Math.hypot(dx, dy) || 1;
      part(() => poly([[x1, y1], [mx - dy / n * 3.8, my + dx / n * 3.8], [x2, y2], [mx + dy / n * 3.8, my - dx / n * 3.8]], grad(x1, y1 - 5, x2, y2 + 5, ["#84e45c", "#44bc3c", "#1c8430"])), "#083c18");
      line(x1, y1, mx + dx * 0.5, my + dy * 0.5, "#c0f890");
    }
    const g = t % 24;
    if (g < 8) spark(53, 27, [1, 2, 3, 3, 2, 2, 1, 1][g], "#c8fcd4");
    if (g > 11 && g < 19) spark(11, 40, [1, 2, 3, 3, 2, 1, 1][g - 12], "#ffffff");
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return drink_french_diabolo_menthe_16bit;
},
function(){
const toy_felt_finger_theater_box_16bit = (() => {
  // フェルト指人形の小さな劇場　12fps・48コマ
  const N = 68, PAD = 0, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let cur = main;

  const cache = {};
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
    const v = typeof c === "function" ? c(x, y) : c;
    x += PAD; y += PAD;
    if (v && x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) cur[y * N + x] = col(v);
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
  const pool = [];
  let depth = 0;
  function part(draw, edge = K, t = 1) {
    const prev = cur;
    const layer = pool[depth] || (pool[depth] = new Uint32Array(N * N));
    layer.fill(0);
    depth++; cur = layer; draw(); cur = prev; depth--;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) { prev[i] = layer[i]; continue; }
        if (!e) continue;
        for (let k = 1; k <= t; k++) {
          if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) { prev[i] = e; break; }
        }
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function htube(y0, y1, ramp, d) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function grad(ax, ay, bx, by, ramp, d = 0.8) {
    const dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - ax) * dx + (y - ay) * dy) / len, x, y, d);
  }
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
        const ex = x - x0 - k * dx, ey = y - y0 - k * dy, w = r0 + (r1 - r0) * k;
        if (ex * ex + ey * ey > w * w + 0.3) continue;
        if (typeof ramp === "string") px(x, y, ramp);
        else px(x, y, pick(ramp, ((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2, x, y));
      }
    }
  }
  function spark(x, y, r, c = "#fff3a0", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    }, edge);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const WOODT = ["#5c3014", "#84481c", "#ac6428", "#d0883c", "#ecac5c"];
  const CURTAIN = ["#6c0818", "#9c1024", "#d01c30", "#f4444c", "#ff8078"];
  const BEAR = ["#6c3814", "#96541c", "#c07830", "#e0a050"];
  const RABBIT = ["#a89cb8", "#d4cce0", "#f4f0fa", "#ffffff"];
  function face(x, y, shut) {
    for (const s of [-1, 1]) {
      if (shut) path([[x + s * 3 - 1, y], [x + s * 3 + 1, y]], "#1c0c14");
      else { rect(x + s * 3 - (s > 0 ? 1 : 0), y - 1, 2, 3, "#1c0c14"); px(x + s * 3 - (s > 0 ? 1 : 0), y - 1, "#ffffff"); }
      rect(x + s * 6 - 1, y + 3, 2, 1, "#ff8ca0");
    }
  }
  function bear(x, y, t) {
    part(() => {
      poly([[x - 6, y + 7], [x + 6, y + 7], [x + 7, 55], [x - 7, 55]], tube(x - 8, x + 8, BEAR));
      oval(x - 7, y - 7, 3.4, 3.4, BEAR[2]); oval(x + 7, y - 7, 3.4, 3.4, BEAR[1]);
    }, "#2c1408");
    oval(x - 7, y - 7, 1.4, 1.4, "#f4b49c"); oval(x + 7, y - 7, 1.4, 1.4, "#f4b49c");
    part(() => oval(x, y, 9, 8, ball(x, y, 11, 10, BEAR, 0.4)), "#2c1408");
    oval(x, y + 4, 4, 2.8, "#f8dcac");
    rect(x - 1, y + 2, 3, 2, "#2c1408"); px(x, y + 5, "#2c1408"); px(x - 1, y + 6, "#2c1408"); px(x + 1, y + 6, "#2c1408");
    face(x, y - 1, t % 48 > 44);
    const h = t % 8 < 4 ? 0 : 1;
    part(() => oval(x + 8, y + 9 - h * 2, 2.6, 2.6, BEAR[2]), "#2c1408");
    for (let i = -4; i <= 4; i += 2) px(x + i, y + 10, "#f8dcac");
  }
  function rabbit(x, y, t) {
    part(() => {
      poly([[x - 5, y + 7], [x + 5, y + 7], [x + 7, 55], [x - 7, 55]], tube(x - 8, x + 8, ["#3c74c0", "#5c9ce0", "#8cc4f4", "#c0e4ff"]));
      cap(x - 4, y - 6, x - 6, y - 17, 2.8, 2.6, RABBIT); cap(x + 4, y - 6, x + 6 + Math.round(wave(t, 16)), y - 16, 2.8, 2.6, RABBIT);
    }, "#3c2c4c");
    line(x - 4, y - 8, x - 6, y - 16, "#ffa4b8"); line(x + 4, y - 8, x + 6 + Math.round(wave(t, 16)), y - 15, "#ffa4b8");
    part(() => oval(x, y, 8.5, 7.5, ball(x, y, 11, 10, RABBIT, 0.4)), "#3c2c4c");
    rect(x - 1, y + 2, 3, 1, "#f0607c"); px(x, y + 3, "#f0607c"); px(x - 1, y + 4, "#3c2c4c"); px(x + 1, y + 4, "#3c2c4c");
    face(x, y - 1, (t + 20) % 48 > 44);
    const h = t % 8 < 4 ? 1 : 0;
    part(() => oval(x - 7, y + 9 - h * 2, 2.4, 2.4, RABBIT[2]), "#3c2c4c");
  }
  function art(t) {
    // 舞台の奥
    part(() => rect(10, 16, 48, 36, grad(34, 16, 34, 52, ["#100820", "#1c1038", "#2c1c50"])), "#1c0c08");
    for (const [x, y, k] of [[24, 24, 0], [45, 22, 8], [34, 27, 16], [28, 36, 4], [42, 37, 12]]) {
      if ((t + k) % 24 < 14) px(x, y, "#ffe878");
    }
    const up = k => Math.round(8 * Math.max(0, wave(t, 24, k)));
    bear(22, 43 - up(0), t);
    rabbit(45, 43 - up(Math.PI), t);
    // 舞台の台
    part(() => poly([[7, 50], [60, 50], [62, 53], [5, 53]], WOODT[4]), "#2c1408");
    part(() => poly([[5, 54], [62, 54], [62, 62], [5, 62]], htube(52, 66, WOODT)), "#2c1408");
    path([[6, 58], [20, 58], [24, 59]], "#84481c"); path([[44, 57], [60, 57]], "#84481c");
    part(() => poly([[34, 55], [36, 57], [39, 57], [37, 59], [38, 61], [34, 60], [30, 61], [31, 59], [29, 57], [32, 57]], "#ffd840"), "#6c3804");
    // 柱
    part(() => { rect(5, 14, 5, 36, tube(4, 11, WOODT)); rect(58, 14, 5, 36, tube(57, 64, WOODT)); }, "#2c1408");
    // 赤いカーテン
    const sway = wave(t, 48);
    for (const s of [-1, 1]) {
      const X = x => (s < 0 ? x : 67 - x);
      const tie = 13 + sway * 0.8;
      part(() => poly([[X(10), 17], [X(19), 17], [X(17), 29], [X(tie), 38], [X(15), 45], [X(16), 49], [X(10), 49]], (x, y) => {
        const u = s < 0 ? x : 67 - x;
        return CURTAIN[[1, 2, 3, 2, 1, 0][(u + Math.floor(y / 14)) % 6]];
      }), "#2c0408");
      part(() => path([[X(10), 38], [X(tie), 38]], "#f4c428", 2), "#4c2c04");
    }
    // 上の幕
    part(() => {
      rect(6, 10, 56, 6, (x, y) => CURTAIN[[2, 3, 3, 2, 1, 1][x % 6]]);
      for (let x = 10; x < 62; x += 9) oval(x, 16, 4.3, 3.6, (a, b) => CURTAIN[[2, 3, 3, 2, 1, 1][a % 6]]);
    }, "#2c0408");
    for (let x = 10; x < 62; x += 9) { arc(x, 16, 3.4, 2.8, 0.3, 2.8, "#f4c428"); }
    // 屋根
    part(() => poly([[5, 9], [13, 5], [54, 5], [62, 9]], grad(34, 4, 34, 10, WOODT.slice().reverse())), "#2c1408");
    part(() => oval(34, 7, 3, 3, ball(34, 7, 4, 4, ["#8c5808", "#d49c10", "#ffd838", "#fff8b0"])), "#3c2004");
    const g = t % 24;
    if (g < 7) spark(52, 24, [1, 2, 2, 3, 2, 1, 1][g]);
    if (g > 11 && g < 18) spark(16, 23, [1, 2, 3, 2, 1, 1][g - 12]);
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return toy_felt_finger_theater_box_16bit;
},
function(){
const deco_portuguese_rooster_statue_16bit = (() => {
  // ポルトガルの幸運の雄鶏　12fps・48コマ
  const N = 68, PAD = 0, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let cur = main;

  const cache = {};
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
    const v = typeof c === "function" ? c(x, y) : c;
    x += PAD; y += PAD;
    if (v && x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) cur[y * N + x] = col(v);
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
  const pool = [];
  let depth = 0;
  function part(draw, edge = K, t = 1) {
    const prev = cur;
    const layer = pool[depth] || (pool[depth] = new Uint32Array(N * N));
    layer.fill(0);
    depth++; cur = layer; draw(); cur = prev; depth--;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) { prev[i] = layer[i]; continue; }
        if (!e) continue;
        for (let k = 1; k <= t; k++) {
          if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) { prev[i] = e; break; }
        }
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function grad(ax, ay, bx, by, ramp, d = 0.8) {
    const dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - ax) * dx + (y - ay) * dy) / len, x, y, d);
  }
  function spark(x, y, r, c = "#fff3a0", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    }, edge);
  }

  const BLK = ["#08060f", "#0f0d1c", "#19172c", "#282644", "#4a4a7c", "#9094c8"];
  const RD = ["#800c18", "#b8141c", "#ec2c28", "#ff7058"];
  function heart(x, y, c) {
    rect(x - 2, y - 1, 2, 2, c); rect(x + 1, y - 1, 2, 2, c); rect(x - 2, y + 1, 5, 1, c);
    rect(x - 1, y + 2, 3, 1, c); px(x, y + 3, c); px(x, y, c); px(x - 2, y - 1, "#ffffff");
  }
  function flower(x, y, c, core) {
    for (const [a, b] of [[0, -2], [2, 0], [0, 2], [-2, 0]]) rect(x + a - (a ? 0 : 0), y + b, 2, 2, c);
    rect(x, y, 2, 2, core);
  }
  function art(t) {
    // 尾羽
    const feathers = [[[39, 36], [41, 17], [49, 7], [56, 9], [50, 14], [47, 34]], [[42, 37], [50, 19], [58, 15], [63, 22], [56, 23], [49, 39]], [[43, 40], [54, 28], [61, 29], [63, 37], [57, 34], [49, 43]]];
    for (const f of feathers) part(() => poly(f, ball(50, 24, 20, 22, BLK, 0.5)), "#04020c");
    path([[43, 28], [45, 17], [50, 11]], "#2c60d8", 2);
    path([[47, 33], [53, 22], [59, 20]], "#ec2c28", 2);
    path([[49, 39], [55, 32], [60, 32]], "#f4c428", 2);
    path([[44, 25], [46, 18], [50, 13]], "#80b0ff");
    // 脚
    part(() => { path([[29, 48], [28, 55]], "#f4a818", 2); path([[38, 48], [39, 55]], "#f4a818", 2); path([[24, 55], [31, 55]], "#f4a818", 2); path([[36, 55], [43, 55]], "#f4a818", 2); }, "#4c2404");
    // 胴と首
    part(() => {
      poly([[17, 20], [22, 17], [27, 19], [29, 29], [36, 32], [44, 30], [49, 34], [49, 40], [44, 47], [36, 51], [27, 50], [20, 44], [18, 36], [20, 28]], ball(32, 35, 22, 24, BLK, 0.5));
      oval(22, 22, 6.5, 6.5, ball(24, 24, 11, 11, BLK, 0.4));
    }, "#04020c");
    // とさか
    part(() => {
      oval(19, 12, 2.6, 4, ball(18, 11, 4, 5, RD)); oval(23, 10, 2.8, 5, ball(22, 9, 4, 6, RD));
      oval(27, 13, 2.6, 4, ball(26, 12, 4, 5, RD)); rect(18, 14, 11, 3, RD[2]);
    }, "#3c0408");
    // くちばしと肉垂
    part(() => poly([[16, 20], [8, 23], [16, 26]], grad(8, 20, 16, 27, ["#fff080", "#f4c020", "#c47c08"])), "#4c2404");
    path([[10, 23], [16, 23]], "#8c4c04");
    part(() => { oval(18, 29, 2.4, 4, ball(17, 28, 4, 5, RD)); }, "#3c0408");
    // 目
    oval(21, 21, 2.5, 2.5, "#f4c428"); rect(20, 20, 2, 3, "#0c0814"); px(20, 20, "#ffffff");
    // 首の模様
    for (const [x, y, c] of [[25, 27, "#f4c428"], [24, 31, "#ffffff"], [26, 35, "#2c78e8"], [22, 34, "#ec2c28"], [28, 31, "#ec2c28"]]) { rect(x, y, 2, 2, c); }
    // 翼の絵付け
    part(() => poly([[29, 36], [36, 35], [46, 36], [44, 42], [38, 45], [31, 43]], BLK[2]), "#f4c428");
    heart(33, 39, "#ec2c28"); heart(40, 39, "#2c78e8");
    flower(44, 33, "#ffffff", "#f4c428"); flower(27, 45, "#f4c428", "#ec2c28");
    heart(36, 47, "#ffffff"); heart(45, 43, "#f4c428");
    for (const [x, y] of [[32, 34], [37, 33], [23, 41], [42, 46], [31, 48], [47, 38]]) px(x, y, "#f8f8ff");
    // 台座
    part(() => { poly([[20, 56], [47, 56], [51, 60], [50, 63], [17, 63], [16, 60]], tube(14, 53, ["#1c5c34", "#2c8c48", "#48b864", "#90e498"])); }, "#062814");
    path([[18, 59], [49, 59]], "#ffffff");
    for (let x = 20; x < 48; x += 5) { rect(x, 61, 2, 1, "#f4c428"); px(x + 3, 61, "#ec2c28"); }
    // きらめき
    const q = (t % 24) * 3;
    for (let i = 0; i < 4; i++) { const x = 8 + q - i, y = 16 + i * 1 + Math.round(q / 3); if (x > 26 && x < 46 && y > 30 && y < 48) px(x, y + 2, "#c8d0ff"); }
    const g = t % 24;
    if (g < 8) spark(30, 8, [1, 2, 3, 3, 2, 2, 1, 1][g]);
    if (g > 7 && g < 15) spark(11, 45, [1, 2, 3, 3, 2, 1, 1][g - 8], "#ffffff");
    if (g > 15) spark(58, 50, [1, 2, 3, 3, 2, 2, 1, 1][g - 16]);
    if (g % 12 < 6) { px(22, 8, "#ffc0a0"); px(19, 10, "#ffc0a0"); }
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return deco_portuguese_rooster_statue_16bit;
},
function(){
const mat_raw_copper_foil_tape_16bit = (() => {
  // 銅箔テープの巻　12fps・48コマ
  const N = 68, PAD = 0, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let cur = main;

  const cache = {};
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
    const v = typeof c === "function" ? c(x, y) : c;
    x += PAD; y += PAD;
    if (v && x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) cur[y * N + x] = col(v);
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
  const pool = [];
  let depth = 0;
  function part(draw, edge = K, t = 1) {
    const prev = cur;
    const layer = pool[depth] || (pool[depth] = new Uint32Array(N * N));
    layer.fill(0);
    depth++; cur = layer; draw(); cur = prev; depth--;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) { prev[i] = layer[i]; continue; }
        if (!e) continue;
        for (let k = 1; k <= t; k++) {
          if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) { prev[i] = e; break; }
        }
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function htube(y0, y1, ramp, d) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function grad(ax, ay, bx, by, ramp, d = 0.8) {
    const dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - ax) * dx + (y - ay) * dy) / len, x, y, d);
  }
  function spark(x, y, r, c = "#fff3a0", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    }, edge);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const CU = ["#54180c", "#843018", "#b45028", "#dc7840", "#f8a468", "#ffd4a4", "#fff4e0"];
  function art(t) {
    const cx = 28, cy = 32;
    const spin = t / 48 * Math.PI * 2 / 3;
    // 引き出されたテープ(先端がくるりとめくれる)
    const curl = Math.round(wave(t, 48) * 1.5);
    part(() => {
      poly([[28, 49], [52, 49], [57, 47 + curl], [60, 43 + curl], [63, 44 + curl], [62, 50 + curl], [57, 55], [50, 57], [28, 57]], htube(46, 60, CU.slice(0, 5), 0.6));
    }, "#2c0a04");
    part(() => {
      poly([[53, 45 + curl], [56, 41 + curl], [61, 40 + curl], [63, 44 + curl], [60, 43 + curl], [58, 47 + curl], [54, 49]], grad(53, 40, 62, 49, ["#ffd4a4", "#f8a468", "#b45028"]));
    }, "#2c0a04");
    path([[30, 52], [51, 52], [57, 50 + curl]], "#f8a468");
    path([[30, 56], [50, 56], [57, 53]], "#843018");
    // 巻きの厚み
    for (let k = 9; k >= 1; k--) {
      part(() => oval(cx + k, cy - Math.round(k * 0.5), 23, 23, ball(cx + k, cy - k * 0.5, 25, 25, CU.slice(0, 5))), k === 9 ? "#2c0a04" : null);
    }
    arc(cx + 8, cy - 4, 23, 23, -2.1, -0.9, "#ffd4a4");
    // 正面の銅箔
    part(() => oval(cx, cy, 23, 23, (x, y) => {
      const a = Math.atan2(y - cy, x - cx) - spin * 3;
      const sheen = Math.cos(a * 2);
      const d = Math.hypot(x - cx, y - cy);
      return pick(CU, 0.42 + sheen * 0.34 + (Math.floor(d / 2) % 2 ? 0.08 : -0.04), x, y, 0.7);
    }), "#2c0a04");
    for (const r of [14, 17, 20]) {
      arc(cx, cy, r, r, spin * 3 + r, spin * 3 + r + 1.3, CU[1]);
      arc(cx, cy, r + 1, r + 1, spin * 3 + r + 3.1, spin * 3 + r + 4.2, CU[5]);
    }
    // 紙の芯
    part(() => oval(cx, cy, 11, 11, ball(cx, cy, 13, 13, ["#b4a488", "#dcd0b4", "#f8f0dc", "#ffffff"])), "#54180c");
    part(() => oval(cx, cy, 6.5, 6.5, grad(cx - 5, cy - 6, cx + 5, cy + 6, ["#3c2418", "#6c4c34", "#a48c6c"])), "#8c7458");
    oval(cx + 2, cy - 1, 3.5, 4, "#2a1410");
    for (let k = 0; k < 3; k++) {
      const a = spin + k * Math.PI * 2 / 3;
      path([[cx + Math.cos(a) * 8, cy + Math.sin(a) * 8], [cx + Math.cos(a + 0.35) * 9, cy + Math.sin(a + 0.35) * 9]], "#b45028", 2);
    }
    // 走る輝き
    const g = -26 + (t % 24) * 3.4;
    for (let y = cy - 22; y <= cy + 22; y++) {
      for (let w = 0; w < 3; w++) {
        const x = Math.round(cx + g - (y - cy) * 0.5) + w;
        const d = Math.hypot(x - cx, y - cy);
        if (d < 22 && d > 12.5) px(x, y, w === 1 ? "#ffffff" : "#ffe4c4");
      }
    }
    const s = t % 24;
    if (s < 7) spark(12, 16, [1, 2, 3, 4, 3, 2, 1][s], "#ffd4a4");
    if (s > 11 && s < 19) spark(58, 42 + curl, [1, 2, 3, 3, 2, 1, 1][s - 12]);
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mat_raw_copper_foil_tape_16bit;
},
function(){
const inst_orchestra_wind_machine_16bit = (() => {
  // 劇場の風音発生器　12fps・48コマ
  const N = 74, PAD = 3, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let cur = main;

  const cache = {};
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
    const v = typeof c === "function" ? c(x, y) : c;
    x += PAD; y += PAD;
    if (v && x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) cur[y * N + x] = col(v);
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
  const pool = [];
  let depth = 0;
  function part(draw, edge = K, t = 1) {
    const prev = cur;
    const layer = pool[depth] || (pool[depth] = new Uint32Array(N * N));
    layer.fill(0);
    depth++; cur = layer; draw(); cur = prev; depth--;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) { prev[i] = layer[i]; continue; }
        if (!e) continue;
        for (let k = 1; k <= t; k++) {
          if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) { prev[i] = e; break; }
        }
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function htube(y0, y1, ramp, d) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function grad(ax, ay, bx, by, ramp, d = 0.8) {
    const dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - ax) * dx + (y - ay) * dy) / len, x, y, d);
  }
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
        const ex = x - x0 - k * dx, ey = y - y0 - k * dy, w = r0 + (r1 - r0) * k;
        if (ex * ex + ey * ey > w * w + 0.3) continue;
        if (typeof ramp === "string") px(x, y, ramp);
        else px(x, y, pick(ramp, ((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2, x, y));
      }
    }
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const OAK = ["#3c1c0c", "#602e12", "#88481c", "#b0682c", "#d48c44", "#f0b468"];
  const CANVAS = ["#9c8864", "#c4b08c", "#e4d4b0", "#f8eccc", "#fffae8"];
  function art(t) {
    const a = t / 48 * Math.PI * 4;
    const tr = k => Math.round(0.8 * wave(t, 8, k));
    // 架台の奥脚
    part(() => { path([[20, 36], [13, 57]], OAK[1], 3); path([[44, 36], [51, 57]], OAK[1], 3); });
    // 木の羽根車
    part(() => poly([[12, 23], [46, 23], [46, 51], [12, 51]], htube(23, 51, OAK)), "#1c0c04");
    const roll = (t / 48 * 4) % 1;
    for (let k = 0; k < 7; k++) {
      const th = (k + roll) / 7 * Math.PI - Math.PI / 2;
      const y = Math.round(37 + Math.sin(th) * 13.5);
      path([[12, y], [46, y]], "#2c1408");
      path([[12, y + 1], [46, y + 1]], Math.sin(th) < 0 ? OAK[5] : OAK[3]);
    }
    // 端の円板とスポーク
    part(() => oval(46, 37, 9, 15, ball(46, 37, 12, 18, OAK)), "#1c0c04");
    oval(46, 37, 7, 12, OAK[1]);
    for (let k = 0; k < 6; k++) {
      const th = a + k * Math.PI / 3;
      line(46, 37, 46 + Math.cos(th) * 7, 37 + Math.sin(th) * 12, OAK[4]);
    }
    part(() => oval(46, 37, 2.5, 3, ball(46, 37, 4, 4, ["#5c3c08", "#b48414", "#f4c838", "#fff4a0"])), "#1c0c04");
    // 帆布
    part(() => {
      poly([[10, 26], [13, 19], [21, 15], [32, 14], [41, 17], [44, 23], [39, 24], [37, 33], [38 + tr(0), 43], [32 + tr(1), 40], [26 + tr(2), 46], [20 + tr(3), 42], [13 + tr(4), 47], [13, 36]], grad(12, 13, 36, 46, CANVAS.slice().reverse()));
    }, "#4c3820");
    path([[13, 24], [22, 19], [33, 18], [42, 22]], "#ffffff");
    for (const [x, k] of [[17, 0], [25, 2], [33, 4]]) {
      path([[x + 1, 21], [x - 1 + tr(k), 31], [x + tr(k + 1), 40]], CANVAS[1]);
      path([[x + 2, 21], [x + tr(k), 31], [x + 1 + tr(k + 1), 40]], CANVAS[4]);
    }
    for (let x = 16; x < 40; x += 4) px(x, 17 + (x > 30 ? 1 : 0), CANVAS[0]);
    // ハンドル
    const hx = 46 + Math.cos(a) * 11, hy = 37 + Math.sin(a) * 11;
    part(() => path([[46, 37], [hx, hy]], "#8c94a8", 2), "#1c1c2c");
    part(() => cap(hx, hy, hx + 7, hy, 2.4, 2.4, ["#5c0c10", "#a41c20", "#e0403c", "#ff8c78"]), "#1c0c04");
    oval(46, 37, 1, 1, "#e8ecf8");
    // 手前の架台
    part(() => { path([[24, 45], [16, 61]], OAK[3], 3); path([[42, 45], [50, 61]], OAK[3], 3); path([[19, 54], [47, 54]], OAK[2], 3); });
    part(() => { rect(9, 59, 13, 4, htube(58, 64, OAK)); rect(44, 59, 13, 4, htube(58, 64, OAK)); }, "#1c0c04");
    path([[20, 54], [46, 54]], OAK[5]);
    // 風の線
    for (const [y, x, len, k] of [[8, 10, 16, 0], [13, 38, 14, 16], [51, 3, 8, 32]]) {
      const q = ((t + k) % 48) / 48;
      if (q > 0.85) continue;
      const sx = x + Math.round(q * 9);
      part(() => {
        const L = Math.round(len * Math.min(1, q * 2.5));
        for (let i = 0; i < L; i++) px(sx + i, y + Math.round(Math.sin(i * 0.45) * 1.3), i > L - 5 ? "#ffffff" : "#d8ecff");
        if (q > 0.3) arc(sx + L - 1, y - 2, 2, 2, -1.8, 1.6, "#ffffff");
      }, "#6c8cc0");
    }
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return inst_orchestra_wind_machine_16bit;
},
function(){
const daily_enamel_compost_caddy_16bit = (() => {
  // ミント色のホーロー生ごみ缶　12fps・48コマ
  const N = 72, PAD = 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let cur = main;

  const cache = {};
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
    const v = typeof c === "function" ? c(x, y) : c;
    x += PAD; y += PAD;
    if (v && x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) cur[y * N + x] = col(v);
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
  const pool = [];
  let depth = 0;
  function part(draw, edge = K, t = 1) {
    const prev = cur;
    const layer = pool[depth] || (pool[depth] = new Uint32Array(N * N));
    layer.fill(0);
    depth++; cur = layer; draw(); cur = prev; depth--;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) { prev[i] = layer[i]; continue; }
        if (!e) continue;
        for (let k = 1; k <= t; k++) {
          if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) { prev[i] = e; break; }
        }
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function grad(ax, ay, bx, by, ramp, d = 0.8) {
    const dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - ax) * dx + (y - ay) * dy) / len, x, y, d);
  }
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
        const ex = x - x0 - k * dx, ey = y - y0 - k * dy, w = r0 + (r1 - r0) * k;
        if (ex * ex + ey * ey > w * w + 0.3) continue;
        if (typeof ramp === "string") px(x, y, ramp);
        else px(x, y, pick(ramp, ((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2, x, y));
      }
    }
  }
  function spark(x, y, r, c = "#fff3a0", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    }, edge);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function turn(pts, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]);
  }

  const MINT = ["#1c6458", "#2c8c78", "#48b498", "#74d4b4", "#a4ecd0", "#d8fcec"];
  const CREAM = ["#8c7858", "#c4b490", "#ece0c0", "#fffae8"];
  function art(t) {
    const open = Math.round(4 * Math.max(pulse(t, 6, 10, 13, 17), pulse(t, 18, 21, 23, 27) * 0.6));
    // 持ち手(奥の吊り)
    part(() => {
      path([[11, 33], [12, 20], [18, 10], [27, 6], [41, 6], [50, 10], [56, 20], [57, 33]], "#a4acc4", 2);
    }, "#1c1c30");
    path([[13, 20], [19, 11], [27, 7]], "#ffffff");
    // 本体
    part(() => {
      poly([[13, 27], [55, 27], [54, 57], [51, 61], [44, 63], [24, 63], [17, 61], [14, 57]], tube(11, 57, MINT, 0.6));
      oval(34, 27, 21, 5, "#2c8c78");
    }, "#08302c");
    oval(34, 27, 18, 3.6, "#0c3830");
    if (open > 1) { oval(30, 28, 3, 1.4, "#e08830"); oval(38, 28, 3, 1.2, "#8cc840"); px(34, 27, "#f4e060"); }
    path([[14, 33], [22, 34], [34, 35], [46, 34], [54, 33]], "#08483c");
    path([[14, 34], [22, 35], [34, 36], [46, 35], [54, 34]], "#d8fcec");
    path([[16, 57], [24, 59], [44, 59], [52, 57]], "#1c6458");
    // ラベル(葉のマーク)
    part(() => oval(34, 47, 9, 8, ball(34, 47, 12, 11, CREAM)), "#1c6458");
    part(() => poly([[29, 51], [29, 45], [34, 42], [40, 42], [39, 48], [35, 52]], grad(29, 42, 40, 52, ["#94e060", "#4cb438", "#207c28"])), "#0c4018");
    path([[29, 52], [33, 48], [37, 45]], "#d8fca8");
    // つや
    path([[19, 37], [19, 53]], "#ffffff", 2); path([[19, 56], [19, 57]], "#ffffff", 2);
    path([[50, 38], [49, 54]], "#48b498");
    // ふた
    const ly = 24 - open;
    const tilt = open * 0.035;
    const R = p => turn(p, 55, ly + 2, tilt);
    const lid = R([[12, ly + 2], [15, ly - 4], [22, ly - 8], [34, ly - 9], [46, ly - 8], [53, ly - 4], [56, ly + 2], [50, ly + 5], [34, ly + 6], [18, ly + 5]]);
    const c = R([[31, ly - 3]])[0];
    part(() => poly(lid, ball(c[0], c[1], 27, 14, MINT, 0.6)), "#08302c");
    path(R([[13, ly + 2], [20, ly + 3], [34, ly + 4], [48, ly + 3], [55, ly + 2]]), "#e8fff4");
    path(R([[17, ly - 2], [22, ly - 6], [30, ly - 7]]), "#ffffff", 2);
    // 通気穴
    for (const [x, y] of [[26, -2], [32, -3], [38, -3], [44, -2], [29, 0], [35, 0], [41, 0]]) {
      const p = R([[x, ly + y]])[0];
      rect(Math.round(p[0]), Math.round(p[1]), 2, 2, "#08302c");
      px(p[0], p[1] + 2, "#a4ecd0");
    }
    const k = R([[34, ly - 12]])[0];
    part(() => { rect(Math.round(k[0]) - 2, Math.round(k[1]) + 1, 5, 3, CREAM[1]); oval(k[0], k[1], 4.5, 2.5, ball(k[0], k[1], 6, 4, CREAM)); }, "#4c3820");
    // 持ち手の木グリップと金具
    part(() => cap(27, 6, 41, 6, 2.6, 2.6, ["#5c3014", "#8c501c", "#c07c34", "#eeb468"]), "#24100a");
    for (const x of [12, 56]) part(() => oval(x, 34, 2.6, 2.6, ball(x, 34, 3.5, 3.5, ["#4c5474", "#8c94b4", "#ccd4e8", "#ffffff"])), "#08302c");
    const g = t % 24;
    if (g < 8) spark(52, 46, [1, 2, 3, 4, 3, 2, 1, 1][g], "#d8fcec");
    if (g > 11 && g < 18) spark(10, 47, [1, 2, 3, 2, 1, 1][g - 12]);
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return daily_enamel_compost_caddy_16bit;
},
function(){
const fx_golden_wheat_wind_16bit = (() => {
  // 黄金の稲穂の風　12fps・48コマ
  const N = 74, PAD = 3, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let cur = main;

  const cache = {};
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
    const v = typeof c === "function" ? c(x, y) : c;
    x += PAD; y += PAD;
    if (v && x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) cur[y * N + x] = col(v);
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
  const pool = [];
  let depth = 0;
  function part(draw, edge = K, t = 1) {
    const prev = cur;
    const layer = pool[depth] || (pool[depth] = new Uint32Array(N * N));
    layer.fill(0);
    depth++; cur = layer; draw(); cur = prev; depth--;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) { prev[i] = layer[i]; continue; }
        if (!e) continue;
        for (let k = 1; k <= t; k++) {
          if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) { prev[i] = e; break; }
        }
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function grad(ax, ay, bx, by, ramp, d = 0.8) {
    const dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - ax) * dx + (y - ay) * dy) / len, x, y, d);
  }
  function spark(x, y, r, c = "#fff3a0", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    }, edge);
  }

  const GOLDW = ["#8c4c08", "#c47c0c", "#eca818", "#ffd030", "#ffe870", "#fffbd0"];
  function ribbonY(x, t) {
    return 35 + 13 * Math.sin((x - 4) / 56 * Math.PI * 2 - t / 48 * Math.PI * 2);
  }
  function ribbon(t, off, width, x0, x1, ramp) {
    part(() => {
      for (let x = x0; x <= x1; x++) {
        const k = (x - x0) / (x1 - x0);
        const w = width * Math.pow(Math.sin(Math.min(0.98, k * 0.9 + 0.06) * Math.PI), 0.7);
        const y = ribbonY(x, t) + off + Math.sin(x * 0.17 - t / 24 * Math.PI * 2) * 1.5;
        const top = Math.round(y - w / 2), bot = Math.round(y + w / 2);
        for (let j = top; j <= bot; j++) {
          const v = bot === top ? 0.5 : (j - top) / (bot - top);
          const flow = Math.sin(x * 0.42 - t / 8 * Math.PI + v * 3) * 0.12;
          px(x, j, pick(ramp, 1 - Math.abs(v - 0.32) * 1.25 + flow, x, j, 0.7));
        }
      }
    }, "#6c3404");
  }
  function grain(x, y, a) {
    const c = Math.cos(a), s = Math.sin(a);
    const P = (u, v) => [x + (u * c - v * s) * 1.1, y + (u * s + v * c) * 1.1];
    part(() => {
      poly([P(-4.5, 0), P(-1.5, -2.6), P(2.5, -2), P(4.5, 0), P(2.5, 2), P(-1.5, 2.6)], grad(x - 2, y - 4, x + 2, y + 4, ["#fffbd0", "#ffd030", "#c47c0c"]));
    }, "#5c2c04");
    path([P(-3, 0), P(3, 0)], "#c47c0c");
    path([P(5, 0), P(8, -1.5)], "#eca818"); path([P(4, -1), P(6, -3.5)], "#eca818");
    px(P(-1, -1)[0], P(-1, -1)[1], "#ffffff");
  }
  function art(t) {
    ribbon(t, -9, 3, 10, 50, GOLDW.slice(3));
    ribbon(t, 0, 7, 5, 62, GOLDW.slice(1));
    ribbon(t, 9, 3, 18, 58, GOLDW.slice(1, 5));
    for (let i = 0; i < 7; i++) {
      const k = ((t + i * 48 / 7) % 48) / 48;
      const x = 10 + k * 46;
      const side = [-16, 16, -15, 15, -16, 17, -15][i];
      const y = Math.max(8, Math.min(60, ribbonY(x, t) + side + Math.sin(k * Math.PI * 4 + i) * 2));
      if (k < 0.04 || k > 0.96) { spark(x, y, 2); continue; }
      grain(x, y, Math.sin(k * Math.PI * 4 + i * 2) * 0.9 - 0.2);
    }
    for (const [x, y, k] of [[10, 14, 0], [31, 9, 9], [55, 56, 5], [20, 58, 15], [58, 18, 19], [42, 46, 12]]) {
      const s = (t + k) % 24;
      if (s < 10) spark(x, y, [1, 1, 2, 3, 4, 3, 2, 2, 1, 1][s], "#ffe870", "#8c4c08");
    }
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_golden_wheat_wind_16bit;
}
]);
