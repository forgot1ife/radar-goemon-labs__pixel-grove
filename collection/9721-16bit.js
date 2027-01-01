window.pixelBatch("9721-16bit",[
function(){
const drink_blue_hawaii_soda_16bit = (() => {
  const OX = 3, OY = 2;
  const N = 74, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    x += OX; y += OY;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    cur[y * N + x] = typeof v === "string" ? rgb(v) : v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、暗い輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rim() {
    const e = rgb(K);
    temp.set(main);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    temp.fill(0);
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
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.6));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.25) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.25) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.38) * 1.2)), x, y, d);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const v = Math.abs(i) === r ? c : "#ffffff";
        px(x + i, y, v); px(x, y + i, v);
      }
      if (r >= 3) rect(x - 1, y - 1, 3, 3, "#ffffff");
    });
  }

  // 青いクリームソーダ　12fps・48コマ
  const SEA = ["#0a2f8c", "#0d4cb8", "#1270dc", "#1f98f0", "#45c3fa", "#8ae6ff"];
  const ICE = ["#b4a3cc", "#dccfe2", "#f6ecdf", "#fffaf0", "#ffffff"];
  const CHERRY = ["#6e0a22", "#a8102c", "#dd1f38", "#ff4a52", "#ff9a90"];

  function art(t) {
    const bob = Math.round(wave(t, 24));
    // ストロー
    part(() => line(52, 7, 41, 32, (x, y) => ((y + (x >> 1)) % 6 < 3 ? "#fff6ee" : "#ef3b50"), 3));
    // 脚と台座
    part(() => oval(34, 62, 13, 2, tube(21, 47, ["#5d86b8", "#8fb8dc", "#c4e4f6", "#ffffff"])));
    part(() => poly([[31, 53], [37, 53], [36, 58], [39, 61], [29, 61], [32, 58]], tube(29, 39, ["#5d86b8", "#8fb8dc", "#d8f2ff", "#ffffff"])));
    // グラスと青いソーダ
    part(() => poly([[16, 27], [52, 27], [50, 37], [46, 48], [40, 54], [28, 54], [22, 48], [18, 37]], (x, y) => {
      const u = (x - 34) / 18;
      return pick(SEA, 0.95 - (y - 27) / 34 - Math.max(0, u) * 0.3 - (u < -0.8 ? 0.2 : 0), x, y, 0.7);
    }));
    // 中の氷
    for (const [ix, iy, a] of [[26, 37, 0.35], [40, 40, -0.4], [32, 47, 0.15]]) {
      const y = iy + Math.round(wave(t, 48, ix));
      poly([[ix - 4, y - 3 + a * 4], [ix + 3, y - 4 - a * 3], [ix + 4, y + 3 - a * 4], [ix - 3, y + 4 + a * 3]], "#6fd2fa");
      line(ix - 3, y - 3 + a * 3, ix + 2, y - 4 - a * 3, "#d6f8ff");
      line(ix - 4, y - 2 + a * 4, ix - 3, y + 3 + a * 3, "#b2ecff");
    }
    // 炭酸の泡
    for (const [bx, off, big] of [[24, 0, 1], [30, 13, 0], [36, 5, 1], [43, 18, 0], [28, 8, 0], [39, 21, 0], [45, 10, 0], [33, 16, 0]]) {
      const p = (t + off) % 24, y = 52 - p, x = bx + Math.round(wave(t, 8, off) * 0.7);
      if (y < 31) continue;
      px(x, y, "#e8fdff");
      if (big) { px(x + 1, y, "#8ae6ff"); px(x, y + 1, "#8ae6ff"); }
    }
    // グラスの反射
    line(20, 31, 22, 39, "#e9fbff", 2);
    line(23, 43, 26, 49, "#bfeeff");
    line(49, 31, 47, 39, "#8ae6ff");
    rect(17, 27, 35, 2, "#cdf3ff");
    // バニラアイス
    part(() => {
      const c = ball(33, 20, 15, 13, ICE);
      oval(33, 20, 13, 10, c);
      for (const [x, y, r] of [[22, 26, 3], [28, 28, 3], [35, 27, 4], [42, 28, 3], [46, 25, 2]]) oval(x, y, r, r - 1, c);
      const drip = 2 + Math.round(2 * pulse(t, 0, 20, 30, 48));
      rect(20, 27, 3, drip + 1, "#f6ecdf");
      oval(21, 28 + drip, 1, 1, "#fffaf0");
    });
    arc(33, 21, 9, 6, 3.5, 4.5, "#ffffff");
    arc(33, 19, 11, 8, 0.5, 1.5, "#dccfe2");
    arc(29, 23, 4, 2, 0.3, 2.2, "#dccfe2");
    // さくらんぼ
    part(() => oval(40, 11 + bob, 5, 5, ball(40, 11 + bob, 6, 6, CHERRY)));
    part(() => path([[41, 7 + bob], [43, 5], [47, 4 + bob]], "#4f8a34"), null);
    rect(37, 9 + bob, 2, 2, "#ffd6d0");
    px(39, 8 + bob, "#ffffff");
    rim();
    spark(11, 19, 4 * pulse(t, 4, 9, 13, 20), "#8ae6ff");
    spark(56, 37, 3 * pulse(t, 26, 31, 35, 42), "#ffe45c");
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return drink_blue_hawaii_soda_16bit;
},
function(){
const drink_milk_bottle_white_16bit = (() => {
  const N = 70, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    cur[y * N + x] = typeof v === "string" ? rgb(v) : v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、暗い輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rim() {
    const e = rgb(K);
    temp.set(main);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    temp.fill(0);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.25) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.25) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.38) * 1.2)), x, y, d);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const v = Math.abs(i) === r ? c : "#ffffff";
        px(x + i, y, v); px(x, y + i, v);
      }
      if (r >= 3) rect(x - 1, y - 1, 3, 3, "#ffffff");
    });
  }

  // 瓶入り牛乳　12fps・48コマ
  const MILK = ["#b3abca", "#d6d1e2", "#efebec", "#fffcf4", "#ffffff"];
  const BAND = ["#152f74", "#1f4aa8", "#2f6cd4", "#4f98f4", "#9accff"];
  const CAP = ["#7c0d20", "#b4162a", "#e62c38", "#ff5c58", "#ffa498"];

  function drop(x, y) {
    px(x, y, "#e8f8ff");
    rect(x - 1, y + 1, 3, 2, "#9fcdea");
    px(x - 1, y + 1, "#ffffff");
    px(x, y + 3, "#5f8fbc");
  }
  function art(t) {
    const slosh = wave(t, 24);
    // ガラス瓶
    const shape = [[28, 13], [42, 13], [42, 19], [48, 25], [52, 31], [52, 60], [48, 64], [22, 64], [18, 60], [18, 31], [22, 25], [28, 19]];
    part(() => poly(shape, tube(18, 52, ["#6f93b8", "#9cc3dd", "#c9e8f6", "#eefaff"])));
    // 牛乳
    const milk = tube(20, 50, MILK, 0.4);
    poly([[29, 20], [41, 20], [47, 26], [50, 32], [50, 59], [47, 62], [23, 62], [20, 59], [20, 32], [23, 26]], (x, y) => (y >= 21 + Math.round(slosh * (x - 35) / 6) ? milk(x, y) : null));
    for (let x = 29; x <= 41; x++) px(x, 21 + Math.round(slosh * (x - 35) / 6), "#ffffff");
    // 青い帯
    const bend = x => Math.round(3 * (1 - ((x - 35) / 17) ** 2));
    const band = tube(18, 52, BAND);
    for (let x = 18; x <= 52; x++) {
      const d = bend(x);
      rect(x, 36 + d, 1, 14, band);
      px(x, 36 + d, "#0f1f54");
      px(x, 38 + d, "#e8f4ff");
      px(x, 47 + d, "#e8f4ff");
      px(x, 49 + d, "#0f1f54");
    }
    // 帯のしずくマーク
    part(() => {
      poly([[35, 41], [40, 47], [30, 47]], "#ffffff");
      oval(35, 47, 5, 4, "#ffffff");
    }, "#152f74");
    rect(32, 47, 2, 2, "#9accff");
    oval(25, 46, 1, 1, "#ffffff");
    oval(45, 46, 1, 1, "#9accff");
    // 紙キャップ
    part(() => poly([[27, 8], [43, 8], [44, 14], [26, 14]], tube(26, 44, CAP)));
    part(() => oval(35, 8, 8, 2, ball(35, 8, 10, 4, CAP)));
    for (let x = 28; x <= 43; x += 3) rect(x, 11, 1, 3, "#8e0f24");
    rect(29, 7, 6, 1, "#ffb6ac");
    rect(27, 15, 17, 2, "#d8f0fb");
    rect(28, 17, 2, 2, "#ffffff");
    // ガラスの艶
    rect(21, 32, 2, 18, "#ffffff");
    rect(21, 53, 2, 4, "#ffffff");
    line(23, 28, 27, 24, "#ffffff");
    rect(48, 54, 1, 5, "#9cc3dd");
    // 水滴
    const s = (t % 48) / 48;
    drop(26, 27 + Math.floor(s * 7));
    drop(45, 52 + Math.floor(((t + 24) % 48) / 8));
    drop(27, 55);
    drop(44, 28);
    rim();
    spark(14, 22, 4 * pulse(t, 2, 8, 12, 19));
    spark(56, 40, 3 * pulse(t, 18, 23, 27, 34), "#8ae6ff");
    spark(52, 16, 3 * pulse(t, 32, 37, 40, 46));
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return drink_milk_bottle_white_16bit;
},
function(){
const drink_coffee_milk_bottle_16bit = (() => {
  const N = 70, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    cur[y * N + x] = typeof v === "string" ? rgb(v) : v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、暗い輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rim() {
    const e = rgb(K);
    temp.set(main);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    temp.fill(0);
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
  function ell(cx, cy, rx, ry, ang, c) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry) + 1, a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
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
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.6));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.25) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.25) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.38) * 1.2)), x, y, d);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const v = Math.abs(i) === r ? c : "#ffffff";
        px(x + i, y, v); px(x, y + i, v);
      }
      if (r >= 3) rect(x - 1, y - 1, 3, 3, "#ffffff");
    });
  }

  // 瓶入りコーヒー牛乳　12fps・48コマ
  const BREW = ["#5e3018", "#834822", "#a86430", "#c78446", "#e0a868", "#f4cc92"];
  const CAP = ["#9a6208", "#d08c0c", "#f5b814", "#ffda3c", "#fff19a"];

  function drop(x, y) {
    px(x, y, "#f6e2c4");
    rect(x - 1, y + 1, 3, 2, "#e4bb8c");
    px(x - 1, y + 1, "#ffffff");
    px(x, y + 3, "#6e3a1c");
  }
  function art(t) {
    // 瓶全体がゆっくり揺れる
    const sway = wave(t, 48) * 1.6;
    const dx = y => Math.round(sway * (62 - y) / 52);
    const skew = pts => pts.map(([x, y]) => [x + dx(y), y]);
    part(() => poly(skew([[26, 14], [44, 14], [43, 19], [46, 23], [52, 30], [53, 36], [53, 58], [50, 63], [20, 63], [17, 58], [17, 36], [18, 30], [24, 23], [27, 19]]), tube(17, 53, ["#7590ac", "#a6c4d8", "#d2e9f4", "#f2fbff"])));
    const slosh = wave(t, 24) * 2;
    const top = x => 22 + Math.round(slosh * (x - 35) / 13);
    const brew = tube(19, 51, BREW, 0.4);
    poly(skew([[28, 19], [42, 19], [45, 24], [50, 31], [51, 37], [51, 57], [48, 61], [22, 61], [19, 57], [19, 37], [20, 31], [25, 24]]), (x, y) => (y >= top(x) ? brew(x, y) : null));
    for (let x = 24; x <= 46; x++) {
      px(x + dx(22), top(x), "#f4cc92");
      if (x % 5 < 3) px(x + dx(22), top(x) + 1, "#fff0d0");
    }
    // 中央のコーヒー豆ラベル
    const ox = dx(41);
    part(() => oval(35 + ox, 42, 11, 10, ball(35 + ox, 42, 15, 14, ["#e8c78c", "#f7e2b4", "#fff3d6", "#fffcf0"])), "#6e3a1c");
    arc(35 + ox, 42, 9, 8, 0, Math.PI * 2, (x, y) => ((x + y) % 4 < 2 ? "#e2a526" : null));
    part(() => ell(35 + ox, 42, 4, 6, 0.55, ball(35 + ox, 42, 6, 8, ["#3c1c10", "#5e2e18", "#8a4a26", "#b9763f"])));
    path([[38 + ox, 37], [35 + ox, 40], [35 + ox, 44], [32 + ox, 47]], "#2a120a");
    // 底の段々
    for (const y of [55, 58]) {
      rect(19 + dx(y), y, 33, 1, tube(19, 51, ["#6e3a1c", "#96572a", "#e0a868", "#f4cc92"]));
    }
    // 黄色の紙キャップ
    const cx = 35 + dx(10);
    part(() => poly([[cx - 10, 9], [cx + 10, 9], [cx + 11, 15], [cx - 11, 15]], tube(cx - 11, cx + 11, CAP)));
    part(() => oval(cx, 9, 10, 2, ball(cx, 9, 12, 4, CAP)));
    for (let i = -8; i <= 8; i += 3) rect(cx + i, 12, 1, 3, "#c07c08");
    rect(cx - 7, 8, 7, 1, "#fff8c8");
    rect(cx - 8, 16, 17, 1, "#e6f6ff");
    // 艶と水滴
    line(20 + dx(33), 33, 20 + dx(52), 52, "#fbf6ee", 2);
    line(22 + dx(27), 27, 26 + dx(23), 23, "#ffffff");
    rect(49 + dx(40), 36, 1, 8, "#e0a868");
    drop(25 + dx(28), 28 + Math.floor(t / 7));
    drop(46 + dx(46), 45 + Math.floor(((t + 24) % 48) / 7));
    drop(44 + dx(28), 29);
    drop(24 + dx(48), 49);
    rim();
    spark(11, 26, 3 * pulse(t, 6, 11, 15, 22), "#ffda3c");
    spark(58, 20, 4 * pulse(t, 28, 34, 38, 45), "#8ae6ff");
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return drink_coffee_milk_bottle_16bit;
},
function(){
const drink_calpis_glass_16bit = (() => {
  const OX = 3, OY = 3;
  const N = 74, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    x += OX; y += OY;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    cur[y * N + x] = typeof v === "string" ? rgb(v) : v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、暗い輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rim() {
    const e = rgb(K);
    temp.set(main);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    temp.fill(0);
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
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.6));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.25) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.25) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.38) * 1.2)), x, y, d);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const v = Math.abs(i) === r ? c : "#ffffff";
        px(x + i, y, v); px(x, y + i, v);
      }
      if (r >= 3) rect(x - 1, y - 1, 3, 3, "#ffffff");
    });
  }

  // 白い乳酸菌ドリンク　12fps・48コマ
  const WHITE = ["#aab6d6", "#cdd8ec", "#ecf1f9", "#ffffff"];
  const DOT = ["#173f96", "#2361c4", "#3484e6", "#6cb4ff"];

  function cube(x, y, a, s) {
    const c = Math.cos(a) * s, d = Math.sin(a) * s;
    const p = [[x - c + d, y - d - c], [x + c + d, y + d - c], [x + c - d, y + d + c], [x - c - d, y - d + c]];
    part(() => poly(p, (i, j) => pick(["#7fc0e6", "#a9daf4", "#d3f0fd", "#f4fdff"], 0.9 - ((i - x) + (j - y)) / (s * 3) - 0.3, i, j, 0.5)), "#3a6ea8");
    line(p[0][0] + 1, p[0][1] + 1, p[1][0] - 1, p[1][1] + 1, "#ffffff");
    line(p[0][0] + 1, p[0][1] + 1, p[3][0] + 1, p[3][1] - 1, "#ffffff");
  }
  function art(t) {
    const b1 = Math.round(1.6 * wave(t, 24)), b2 = Math.round(1.6 * wave(t, 24, 2.1));
    // コースター
    part(() => oval(34, 61, 22, 4, ball(34, 58, 28, 10, ["#7a4420", "#a4642e", "#c98a46", "#e8b26a"])));
    arc(34, 61, 18, 2, 0, Math.PI * 2, "#8d5226");
    // ストロー
    part(() => line(51, 7, 39, 30, (x, y) => ((x - y + 90) % 8 < 4 ? "#2f7be0" : "#ffffff"), 3));
    // グラスの口
    part(() => oval(33, 21, 18, 4, "#c6e9fa"));
    oval(33, 22, 16, 2, "#e4f6ff");
    // 浮かぶ氷
    cube(25, 19 + b1, 0.3 + 0.12 * wave(t, 48), 5);
    cube(40, 20 + b2, -0.35 + 0.12 * wave(t, 48, 1), 5);
    // グラス本体と飲み物
    const body = tube(15, 51, WHITE, 0.4);
    part(() => {
      poly([[15, 23], [51, 23], [47, 56], [43, 60], [23, 60], [19, 56]], body);
      oval(33, 25, 17, 3, body);
    });
    arc(33, 22, 18, 4, 0.05, Math.PI - 0.05, "#ffffff");
    arc(33, 23, 17, 4, 0.1, Math.PI - 0.1, "#9fcdea");
    cube(33, 25 + Math.round(wave(t, 24, 4)), 0.1 * wave(t, 24), 4);
    // 水玉模様
    const dots = [[20, 33, 2, 3], [31, 34, 3, 3], [43, 33, 3, 3], [25, 43, 3, 3], [38, 43, 3, 3], [48, 42, 1, 3], [21, 52, 2, 3], [31, 52, 3, 3], [43, 52, 2, 3]];
    for (const [x, y, rx, ry] of dots) {
      oval(x, y, rx, ry, tube(15, 51, DOT));
      px(x - 1, y - 2, "#bfe2ff");
    }
    // ガラスの厚い底と艶
    rect(23, 57, 21, 2, "#bfe2f6");
    rect(25, 58, 8, 1, "#ffffff");
    line(17, 28, 20, 50, "#ffffff", 2);
    rect(47, 29, 1, 9, "#d6ecfb");
    // 水滴
    for (const [x, y0, off, run] of [[28, 27, 0, 12], [45, 37, 20, 10], [36, 48, 34, 6]]) {
      const y = y0 + Math.floor(((t + off) % 48) / 48 * run);
      line(x, y0, x, y - 1, "#cfe6fb");
      px(x, y, "#ffffff");
      rect(x - 1, y + 1, 3, 2, "#8fc4ec");
      px(x - 1, y + 1, "#ffffff");
      px(x, y + 3, "#4a86bc");
    }
    rim();
    spark(10, 14, 4 * pulse(t, 3, 9, 13, 20), "#8ae6ff");
    spark(58, 30, 3 * pulse(t, 22, 27, 31, 38), "#8ae6ff");
    spark(33, 8, 3 * pulse(t, 34, 39, 42, 47));
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return drink_calpis_glass_16bit;
},
function(){
const drink_canned_soda_red_16bit = (() => {
  const OX = 2, OY = 2;
  const N = 74, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    x += OX; y += OY;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    cur[y * N + x] = typeof v === "string" ? rgb(v) : v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、暗い輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rim() {
    const e = rgb(K);
    temp.set(main);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    temp.fill(0);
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
  function ell(cx, cy, rx, ry, ang, c) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry) + 1, a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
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
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.6));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.25) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.25) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.38) * 1.2)), x, y, d);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const v = Math.abs(i) === r ? c : "#ffffff";
        px(x + i, y, v); px(x, y + i, v);
      }
      if (r >= 3) rect(x - 1, y - 1, 3, 3, "#ffffff");
    });
  }

  // 赤い炭酸缶　12fps・48コマ
  const RED = ["#54061c", "#800a22", "#a80e2a", "#cc142c", "#e62030", "#f8383c"];
  const TIN = ["#5a5a7c", "#8a8cac", "#bcc0d6", "#e4e8f4", "#ffffff"];
  const FOAM = ["#a9c0e4", "#d2e4f8", "#f2f9ff", "#ffffff"];

  function art(t) {
    const q = t % 24;
    const dx = q < 6 ? [0, 1, -1, 1, -1, 0][q] : 0;
    const cx = 34 + dx;
    // 缶の胴
    const red = tube(cx - 15, cx + 15, RED, 0.35);
    part(() => {
      poly([[cx - 13, 29], [cx + 13, 29], [cx + 15, 33], [cx + 15, 59], [cx - 15, 59], [cx - 15, 33]], red);
      oval(cx, 59, 15, 4, red);
    });
    // 白い波のライン
    for (let x = cx - 15; x <= cx + 15; x++) {
      const y = 44 + Math.round(5 * Math.sin((x - cx) / 30 * Math.PI * 2 + 0.3));
      rect(x, y, 1, 6, tube(cx - 15, cx + 15, ["#b9a9c4", "#e4d8e2", "#fff6f0", "#ffffff"]));
      rect(x, y + 8, 1, 2, tube(cx - 15, cx + 15, ["#b0600c", "#e09418", "#ffd23c", "#fff19a"]));
    }
    for (const [x, y, r] of [[-7, 37, 2], [-1, 40, 1], [7, 58, 2], [1, 59, 0], [9, 36, 1]]) {
      oval(cx + x, y, r, r, "#ff8a7a");
      px(cx + x - (r > 0 ? 1 : 0), y - (r > 0 ? 1 : 0), "#ffe6de");
    }
    line(cx - 10, 34, cx - 10, 56, "#ff8476", 2);
    rect(cx - 9, 36, 1, 7, "#ffd8d0");
    rect(cx + 12, 34, 1, 21, "#e62030");
    arc(cx, 59, 15, 4, 0.15, Math.PI - 0.15, "#bcc0d6");
    arc(cx, 60, 14, 4, 0.3, Math.PI - 0.3, "#8a8cac");
    // 上ぶた
    part(() => oval(cx, 29, 13, 5, tube(cx - 13, cx + 13, TIN)));
    oval(cx, 29, 10, 3, "#8a8cac");
    oval(cx, 30, 9, 2, "#bcc0d6");
    oval(cx - 4, 29, 4, 2, "#251728");
    // 噴き出す泡
    const g = 1 + 0.14 * wave(t, 12);
    part(() => {
      const puff = (x, y, r) => oval(cx + x, y, r, r, ball(cx + x, y, r + 1, r + 1, FOAM));
      puff(-5, 26, 3);
      puff(-7, 22 - (g - 1) * 8, 4 * g);
      puff(-11, 17 - (g - 1) * 12, 4.5 * (2 - g));
      puff(-5, 14 - (g - 1) * 18, 5 * g);
      puff(-1, 19 - (g - 1) * 8, 3 * (2 - g));
      puff(-9, 25, 2.5);
    }, "#3a6ea8");
    // 起き上がったプルタブ
    part(() => {
      ell(cx + 9, 21, 7, 4, -0.75, tube(cx + 1, cx + 17, ["#6a6c90", "#9a9cbc", "#c8ccde", "#eef0fa"]));
      line(cx + 2, 29, cx + 6, 24, "#bcc0d6", 2);
    });
    ell(cx + 10, 20, 3, 1.5, -0.75, "#251728");
    line(cx + 3, 27, cx + 6, 24, "#ffffff");
    // はじけるしぶき
    for (const [vx, vy, off] of [[-1.5, 1.7, 0], [1.3, 1.9, 6], [-0.5, 2.3, 12], [2.1, 1.3, 18], [-2.0, 1.1, 9], [0.6, 2.4, 3]]) {
      const p = (t + off) % 24, x = cx - 4 + vx * p * 0.62, y = 19 - vy * p * 0.85 + p * p * 0.082;
      if (p < 3 || p > 19 || y > 40) continue;
      part(() => {
        oval(x, y, p < 14 ? 1.2 : 0.6, p < 14 ? 1.2 : 0.6, "#dff3ff");
        px(x, y - 1, "#ffffff");
      }, "#3a6ea8");
    }
    // 缶の水滴
    for (const [x, y] of [[-6, 52], [9, 41], [-12, 40]]) {
      const yy = y + Math.floor(((t + y) % 48) / 12);
      px(cx + x, yy, "#ffffff"); px(cx + x, yy + 1, "#ffb0a0"); px(cx + x, yy + 2, "#5e0820");
    }
    rim();
    spark(56, 17, 4 * pulse(t, 6, 10, 14, 20));
    spark(12, 46, 3 * pulse(t, 28, 33, 37, 44));
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return drink_canned_soda_red_16bit;
},
function(){
const ani_shiba_puppy_16bit = (() => {
  const N = 70, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    cur[y * N + x] = typeof v === "string" ? rgb(v) : v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、暗い輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rim() {
    const e = rgb(K);
    temp.set(main);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    temp.fill(0);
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
  function inE(x, y, cx, cy, rx, ry) {
    const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
    return u * u + v * v <= 1;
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
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.6));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.25) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.25) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.38) * 1.2)), x, y, d);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function eye(x, y, w, h, shut, iris) {
    if (shut) {
      const m = y + Math.floor(h / 2);
      px(x, m, K); rect(x + 1, m + 1, w - 2, 1, K); px(x + w - 1, m, K);
      return;
    }
    rect(x + 1, y, w - 2, h, K);
    rect(x, y + 1, w, h - 2, K);
    if (iris) {
      rect(x + 1, y + 2, w - 2, h - 3, iris);
      rect(x + Math.floor(w / 2) - 1, y + 1, 2, h - 3, K);
    }
    if (w > 4) {
      rect(x + 1, y + 1, 2, 2, "#ffffff");
      px(x + w - 2, y + h - 2, "#ffffff");
    } else {
      px(x + 1, y + 1, "#ffffff");
    }
  }

  // 豆柴の子犬　12fps・48コマ
  const FUR = ["#8e3f16", "#b4561e", "#d8772a", "#f09842", "#ffbd6e"];
  const CREAM = ["#d2ad8e", "#ecd2b0", "#fceacd", "#fff9ea"];

  function paw(x, y) {
    part(() => {
      poly([[x - 3, 50], [x + 3, 50], [x + 3, y - 2], [x - 3, y - 2]], tube(x - 5, x + 4, FUR));
      oval(x, y - 2, 4, 3, ball(x, y - 2, 5, 4, CREAM));
    });
    px(x - 1, y, "#a98468"); px(x + 2, y, "#a98468");
  }
  function art(t) {
    const bob = Math.round(Math.abs(wave(t, 12)));
    const wag = Math.round(3 * wave(t, 8));
    const q = t % 12;
    const liftL = [0, 2, 3, 3, 2, 0, 0, 0, 0, 0, 0, 0][q];
    const liftR = [0, 0, 0, 0, 0, 0, 0, 2, 3, 3, 2, 0][q];
    // くるんと巻いた尻尾
    const tx = 52 + wag, ty = 40 - Math.abs(wag >> 1);
    part(() => oval(tx, ty, 9, 9, ball(tx, ty, 10, 10, FUR)));
    arc(tx, ty, 6, 6, -2.6, 1.8, "#fceacd");
    arc(tx, ty, 5, 5, -2.6, 1.8, "#fff9ea");
    arc(tx, ty, 4, 4, -2.4, 1.6, "#ecd2b0");
    arc(tx, ty, 2, 2, -1.5, 3.2, "#8e3f16");
    // 後ろ足
    for (const [x, s] of [[21, -1], [49, 1]]) {
      part(() => oval(x, 54, 6, 7, ball(x, 54, 8, 9, FUR)));
      part(() => oval(x + s, 60, 5, 3, ball(x + s, 60, 6, 4, CREAM)));
    }
    // 胴
    const by = 48 - bob;
    const fur = ball(35, by, 18, 16, FUR);
    const chest = ball(35, by + 2, 12, 12, CREAM);
    part(() => oval(35, by, 15, 12, (x, y) => (inE(x, y, 35, by + 3, 8, 11) ? chest(x, y) : fur(x, y))));
    paw(29, 63 - liftL);
    paw(41, 63 - liftR);
    // 耳
    const hy = 28 - bob;
    const tw = t >= 36 && t < 42 ? 1 : 0;
    part(() => poly([[17, hy - 4], [18, hy - 21], [32, hy - 13]], tube(15, 33, FUR)));
    part(() => poly([[53, hy - 4], [52 + tw, hy - 21 + tw], [38, hy - 13]], tube(37, 57, FUR)));
    poly([[20, hy - 8], [20, hy - 17], [28, hy - 13]], "#8a3b30");
    poly([[21, hy - 9], [21, hy - 15], [26, hy - 12]], "#f2a58c");
    poly([[50, hy - 8], [50 + tw, hy - 17 + tw], [42, hy - 13]], "#8a3b30");
    poly([[49, hy - 9], [49 + tw, hy - 15 + tw], [44, hy - 12]], "#f2a58c");
    // 頭
    const head = ball(35, hy, 23, 20, FUR);
    const mask = ball(35, hy + 6, 21, 15, CREAM);
    const face = (x, y) => (inE(x, y, 35, hy + 12, 14, 7) || inE(x, y, 35, hy + 7, 8, 6) || inE(x, y, 23, hy + 9, 7, 5) || inE(x, y, 47, hy + 9, 7, 5) ? mask(x, y) : head(x, y));
    part(() => {
      oval(35, hy, 19, 15, face);
      poly([[18, hy + 2], [13, hy + 9], [18, hy + 9], [16, hy + 13], [26, hy + 13]], face);
      poly([[52, hy + 2], [57, hy + 9], [52, hy + 9], [54, hy + 13], [44, hy + 13]], face);
    });
    // 麻呂眉
    oval(27, hy - 8, 3, 2, "#fceacd");
    oval(43, hy - 8, 3, 2, "#fceacd");
    px(26, hy - 9, "#fff9ea"); px(42, hy - 9, "#fff9ea");
    const blink = t >= 28 && t < 31;
    eye(24, hy - 4, 5, 7, blink);
    eye(42, hy - 4, 5, 7, blink);
    rect(19, hy + 4, 5, 2, "#ff8f7c");
    rect(47, hy + 4, 5, 2, "#ff8f7c");
    // 鼻と口
    oval(35, hy + 4, 3, 2, "#2e1a2a");
    rect(33, hy + 3, 2, 1, "#9a7894");
    line(35, hy + 7, 35, hy + 8, K);
    path([[31, hy + 8], [33, hy + 10], [35, hy + 9], [37, hy + 10], [39, hy + 8]], K);
    if (t % 24 < 14) {
      part(() => oval(35, hy + 12, 2, 2, "#ff6f8c"), "#8c2448");
      px(35, hy + 11, "#b83860");
    }
    rim();
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ani_shiba_puppy_16bit;
},
function(){
const ani_calico_kitten_16bit = (() => {
  const N = 70, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    cur[y * N + x] = typeof v === "string" ? rgb(v) : v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、暗い輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rim() {
    const e = rgb(K);
    temp.set(main);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    temp.fill(0);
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
  function inE(x, y, cx, cy, rx, ry) {
    const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
    return u * u + v * v <= 1;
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
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.6));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
  }
  function bez(p0, p1, p2, p3, r0, r1, c) {
    for (let i = 0; i <= 40; i++) {
      const u = i / 40, v = 1 - u, r = r0 + (r1 - r0) * u;
      const a = v * v * v, b = 3 * v * v * u, d = 3 * v * u * u, e = u * u * u;
      oval(a * p0[0] + b * p1[0] + d * p2[0] + e * p3[0], a * p0[1] + b * p1[1] + d * p2[1] + e * p3[1], r, r, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.25) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.25) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.38) * 1.2)), x, y, d);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function eye(x, y, w, h, shut, iris) {
    if (shut) {
      const m = y + Math.floor(h / 2);
      px(x, m, K); rect(x + 1, m + 1, w - 2, 1, K); px(x + w - 1, m, K);
      return;
    }
    rect(x + 1, y, w - 2, h, K);
    rect(x, y + 1, w, h - 2, K);
    if (iris) {
      rect(x + 1, y + 2, w - 2, h - 3, iris);
      rect(x + Math.floor(w / 2) - 1, y + 1, 2, h - 3, K);
    }
    if (w > 4) {
      rect(x + 1, y + 1, 2, 2, "#ffffff");
      px(x + w - 2, y + h - 2, "#ffffff");
    } else {
      px(x + 1, y + 1, "#ffffff");
    }
  }

  // 子三毛猫　12fps・48コマ
  const SNOW = ["#c2b2cc", "#e0d6e4", "#f8f1ee", "#ffffff"];
  const GINGER = ["#984818", "#c4641f", "#e8872e", "#ffac52"];
  const SOOT = ["#1f1622", "#32273a", "#4a3b52", "#6c5a74"];

  function art(t) {
    const bob = Math.round(wave(t, 24));
    const sway = wave(t, 24, -0.6) * 5;
    // ぴょこぴょこ揺れる尻尾
    const tail = (x, y) => {
      const band = y > 47 ? GINGER : y > 38 ? SOOT : GINGER;
      return pick(band, 0.85 - (x - 46) / 26, x, y, 0.3);
    };
    part(() => bez([43, 57], [60, 61], [61, 47], [56 + sway, 34 + Math.abs(sway) / 2], 4, 3, tail));
    // 胴(おすわり)
    const bs = ball(35, 48, 16, 17, SNOW), bg = ball(35, 48, 16, 17, GINGER), bk = ball(35, 48, 16, 17, SOOT);
    part(() => poly([[26, 36], [44, 36], [49, 46], [50, 56], [46, 61], [24, 61], [20, 56], [21, 46]], (x, y) => {
      if (inE(x, y, 49, 52, 9, 10)) return bk(x, y);
      if (inE(x, y, 45, 39, 8, 6)) return bg(x, y);
      return bs(x, y);
    }));
    arc(46, 54, 7, 8, 2.0, 4.2, "#1f1622");
    // 後ろ足の先
    for (const x of [23, 46]) part(() => oval(x, 60, 5, 3, ball(x, 59, 7, 5, SNOW)));
    // 踏ん張る前足
    part(() => {
      poly([[35, 46], [42, 46], [41, 60], [36, 60]], tube(33, 44, SNOW));
      oval(38, 60, 4, 3, ball(38, 59, 6, 5, SNOW));
    });
    line(37, 61, 37, 62, "#a796b4"); line(40, 61, 40, 62, "#a796b4");
    // 頭と耳
    const hx = 34, hy = 27 + Math.round(bob / 2);
    part(() => poly([[18, hy - 4], [19, hy - 21], [32, hy - 12]], tube(16, 34, SOOT)));
    part(() => poly([[50, hy - 4], [50, hy - 21], [37, hy - 12]], tube(36, 54, GINGER)));
    poly([[21, hy - 9], [21, hy - 17], [28, hy - 12]], "#ff9fae");
    poly([[47, hy - 9], [47, hy - 17], [40, hy - 12]], "#ff9fae");
    const hs = ball(hx, hy, 21, 18, SNOW), hg = ball(hx, hy, 21, 18, GINGER), hk = ball(hx, hy, 21, 18, SOOT);
    part(() => {
      const coat = (x, y) => {
        if (inE(x, y, hx + 12, hy - 8, 11, 11) && x >= hx + 3 + (y > hy - 6 ? 2 : 0)) return hg(x, y);
        if (inE(x, y, hx - 13, hy - 9, 10, 9)) return hk(x, y);
        return hs(x, y);
      };
      oval(hx, hy, 17, 14, coat);
      poly([[hx - 15, hy + 4], [hx - 20, hy + 9], [hx - 11, hy + 11]], coat);
      poly([[hx + 15, hy + 4], [hx + 20, hy + 9], [hx + 11, hy + 11]], coat);
    });
    // 顔
    const blink = t >= 30 && t < 33;
    eye(hx - 11, hy - 3, 7, 8, blink, "#8fc83c");
    eye(hx + 5, hy - 3, 7, 8, blink, "#8fc83c");
    rect(hx - 14, hy + 6, 4, 2, "#ffa0b0");
    rect(hx + 11, hy + 6, 4, 2, "#ffa0b0");
    rect(hx - 1, hy + 5, 3, 1, "#e85c7c"); px(hx, hy + 6, "#e85c7c");
    path([[hx - 3, hy + 8], [hx - 2, hy + 9], [hx, hy + 8], [hx + 2, hy + 9], [hx + 3, hy + 8]], "#6a3450");
    for (const s of [-1, 1]) {
      line(hx + s * 12, hy + 6, hx + s * 22, hy + 4, "#8c7c9c");
      line(hx + s * 12, hy + 9, hx + s * 21, hy + 11, "#8c7c9c");
    }
    // ちょこんと上げた前足
    const lift = Math.round(2 * wave(t, 16));
    part(() => bez([28, 50], [23, 50], [19, 48], [17, 43 + lift], 3.4, 3.4, ball(20, 46, 12, 12, SNOW)));
    part(() => oval(17, 42 + lift, 5, 5, ball(17, 42 + lift, 7, 7, SNOW)));
    oval(17, 44 + lift, 2, 1, "#ff8fa4");
    for (const [dx, dy] of [[-3, -2], [0, -3], [3, -2]]) px(17 + dx, 42 + lift + dy, "#ff8fa4");
    rim();
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ani_calico_kitten_16bit;
},
function(){
const ani_persian_cat_16bit = (() => {
  const N = 70, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    cur[y * N + x] = typeof v === "string" ? rgb(v) : v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、暗い輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rim() {
    const e = rgb(K);
    temp.set(main);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    temp.fill(0);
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
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.6));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
  }
  function bez(p0, p1, p2, p3, r0, r1, c) {
    for (let i = 0; i <= 40; i++) {
      const u = i / 40, v = 1 - u, r = r0 + (r1 - r0) * u;
      const a = v * v * v, b = 3 * v * v * u, d = 3 * v * u * u, e = u * u * u;
      oval(a * p0[0] + b * p1[0] + d * p2[0] + e * p3[0], a * p0[1] + b * p1[1] + d * p2[1] + e * p3[1], r, r, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.25) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.25) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.38) * 1.2)), x, y, d);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function eye(x, y, w, h, shut, iris) {
    if (shut) {
      const m = y + Math.floor(h / 2);
      px(x, m, K); rect(x + 1, m + 1, w - 2, 1, K); px(x + w - 1, m, K);
      return;
    }
    rect(x + 1, y, w - 2, h, K);
    rect(x, y + 1, w, h - 2, K);
    if (iris) {
      rect(x + 1, y + 2, w - 2, h - 3, iris);
      rect(x + Math.floor(w / 2) - 1, y + 1, 2, h - 3, K);
    }
    if (w > 4) {
      rect(x + 1, y + 1, 2, 2, "#ffffff");
      px(x + w - 2, y + h - 2, "#ffffff");
    } else {
      px(x + 1, y + 1, "#ffffff");
    }
  }

  // ペルシャ猫　12fps・48コマ
  const SILK = ["#a294bc", "#c3b8d6", "#e2dcea", "#f7f4f6", "#ffffff"];
  const BLUE = "#2e8ee6";

  // 毛先がとがったふわふわの塊
  function fluff(cx, cy, rx, ry, n, len, c) {
    oval(cx, cy, rx, ry, c);
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2 + 0.2;
      const at = (b, k) => [cx + Math.cos(b) * rx * k, cy + Math.sin(b) * ry * k];
      const tip = at(a + 0.16, 1);
      poly([at(a - 0.25, 0.9), [tip[0] + Math.cos(a) * len, tip[1] + Math.sin(a) * len + len * 0.5], at(a + 0.25, 0.92)], c);
    }
  }
  function art(t) {
    const sway = wave(t, 48) * 3;
    const breath = Math.round(0.5 + 0.5 * wave(t, 24));
    // ふさふさの尻尾
    const plume = ball(55, 41, 16, 24, SILK, 0.5);
    part(() => {
      bez([42, 57], [62, 61], [63, 46], [56 + sway, 30], 4, 6, plume);
      fluff(56 + sway, 30, 5, 7, 8, 3, plume);
      fluff(58 + sway / 3, 45, 4, 6, 6, 3, plume);
    }, "#3c2a50");
    arc(55 + sway / 2, 40, 4, 9, 2.0, 4.0, "#a294bc");
    arc(58 + sway, 30, 3, 5, 2.2, 4.3, "#c3b8d6");
    // 胴
    part(() => fluff(32, 49, 16, 11, 16, 3, ball(32, 46, 21, 18, SILK, 0.5)), "#3c2a50");
    // 前足
    for (const x of [25, 39]) {
      part(() => oval(x, 60, 5, 3, ball(x, 58, 7, 6, SILK)));
      line(x - 2, 61, x - 2, 62, "#8d7ea8"); line(x + 1, 61, x + 1, 62, "#8d7ea8");
    }
    // 胸の飾り毛
    part(() => fluff(32, 42 + breath, 11, 7, 11, 3, ball(29, 41, 17, 14, SILK, 0.4)), "#8d7ea8");
    // 耳
    const hy = 27;
    part(() => poly([[17, hy - 6], [17, hy - 18], [28, hy - 12]], tube(14, 30, SILK)));
    part(() => poly([[47, hy - 6], [47, hy - 18], [36, hy - 12]], tube(34, 52, SILK)));
    poly([[20, hy - 9], [20, hy - 14], [25, hy - 11]], "#f7a9ba");
    poly([[44, hy - 9], [44, hy - 14], [39, hy - 11]], "#f7a9ba");
    // 丸い顔
    const head = ball(32, hy - 1, 23, 19, SILK, 0.4);
    part(() => fluff(32, hy, 17, 13, 18, 2.5, head), "#3c2a50");
    // 耳毛と額の毛流れ
    line(21, hy - 11, 24, hy - 9, "#ffffff"); line(43, hy - 11, 40, hy - 9, "#ffffff");
    path([[29, hy - 11], [31, hy - 8]], "#c3b8d6"); path([[35, hy - 11], [33, hy - 8]], "#c3b8d6");
    // 目(ゆっくり瞬き)
    const k = t >= 24 && t < 28 ? 2 : (t >= 20 && t < 32 ? 1 : 0);
    for (const x of [21, 36]) {
      eye(x, hy - 4, 8, 8, k === 2, BLUE);
      if (k !== 2) {
        rect(x + 2, hy + 1, 1, 1, "#7ccaff"); rect(x + 5, hy + 1, 1, 1, "#7ccaff");
      }
      if (k === 1) {
        rect(x, hy - 4, 8, 4, head);
        rect(x, hy, 8, 1, K);
      }
    }
    // 低い鼻と口元
    oval(28, hy + 7, 4, 3, "#ffffff");
    oval(36, hy + 7, 4, 3, "#ffffff");
    rect(30, hy + 4, 5, 1, "#e86c8c"); rect(31, hy + 5, 3, 1, "#e86c8c"); px(32, hy + 6, "#9a3c60");
    path([[29, hy + 9], [31, hy + 8], [32, hy + 7], [33, hy + 8], [35, hy + 9]], "#6a4670");
    rect(17, hy + 4, 4, 2, "#f9bccb"); rect(44, hy + 4, 4, 2, "#f9bccb");
    for (const s of [-1, 1]) {
      line(32 + s * 9, hy + 7, 32 + s * 20, hy + 5, "#8d7ea8");
      line(32 + s * 9, hy + 9, 32 + s * 19, hy + 11, "#8d7ea8");
    }
    rim();
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ani_persian_cat_16bit;
},
function(){
const ani_border_collie_16bit = (() => {
  const OX = 1, OY = 2;
  const N = 72, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    x += OX; y += OY;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    cur[y * N + x] = typeof v === "string" ? rgb(v) : v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、暗い輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rim() {
    const e = rgb(K);
    temp.set(main);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    temp.fill(0);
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
  function ell(cx, cy, rx, ry, ang, c) {
    const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(rx, ry) + 1, a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function inE(x, y, cx, cy, rx, ry) {
    const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
    return u * u + v * v <= 1;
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
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.6));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
  }
  function bez(p0, p1, p2, p3, r0, r1, c) {
    for (let i = 0; i <= 40; i++) {
      const u = i / 40, v = 1 - u, r = r0 + (r1 - r0) * u;
      const a = v * v * v, b = 3 * v * v * u, d = 3 * v * u * u, e = u * u * u;
      oval(a * p0[0] + b * p1[0] + d * p2[0] + e * p3[0], a * p0[1] + b * p1[1] + d * p2[1] + e * p3[1], r, r, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.25) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.25) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.38) * 1.2)), x, y, d);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function eye(x, y, w, h, shut, iris) {
    if (shut) {
      const m = y + Math.floor(h / 2);
      px(x, m, K); rect(x + 1, m + 1, w - 2, 1, K); px(x + w - 1, m, K);
      return;
    }
    rect(x + 1, y, w - 2, h, K);
    rect(x, y + 1, w, h - 2, K);
    if (iris) {
      rect(x + 1, y + 2, w - 2, h - 3, iris);
      rect(x + Math.floor(w / 2) - 1, y + 1, 2, h - 3, K);
    }
    if (w > 4) {
      rect(x + 1, y + 1, 2, 2, "#ffffff");
      px(x + w - 2, y + h - 2, "#ffffff");
    } else {
      px(x + 1, y + 1, "#ffffff");
    }
  }

  // ボーダーコリー　12fps・48コマ
  const BLACK = ["#17101f", "#251c30", "#392d48", "#544666", "#786a8c"];
  const WHITE = ["#bdb1ca", "#ded7e4", "#f7f2ef", "#ffffff"];

  function leg(x, top, foot, dark) {
    const sh = ball(x, top + 3, 7, 14, BLACK);
    const wh = tube(x - 4, x + 4, dark ? ["#8d83a4", "#b0a6c0", "#d2cadb", "#e6e0ea"] : WHITE);
    part(() => {
      poly([[x - 3, top], [x + 3, top], [x + 2, foot - 2], [x - 2, foot - 2]], (i, j) => (j > foot - 10 ? wh(i, j) : sh(i, j)));
      oval(x - 1, foot - 1, 4, 2, wh);
    });
    px(x - 3, foot, "#8d83a4"); px(x - 1, foot, "#8d83a4");
  }
  function art(t) {
    const hop = Math.round(3 * Math.abs(wave(t, 24)));
    const wag = wave(t, 12);
    const y = -hop;
    // ふさふさの尻尾(先は白)
    const tipx = 58 + wag * 4, tipy = 21 + y + Math.abs(wag) * 3;
    part(() => {
      bez([51, 39 + y], [62, 40 + y], [63, 31 + y], [tipx, tipy], 4, 5, ball(57, 30 + y, 14, 16, BLACK));
      oval(tipx, tipy, 4, 4, ball(tipx, tipy, 6, 6, WHITE));
    });
    // 奥の脚
    leg(34, 44 + y, 61, true);
    leg(56, 43 + y, 61, true);
    // 胴
    const coat = ball(40, 40 + y, 23, 17, BLACK), ruff = ball(30, 42 + y, 16, 16, WHITE);
    part(() => {
      ell(41, 42 + y, 16, 11, -0.05, (i, j) => (inE(i, j, 28, 47 + y, 12, 10) ? ruff(i, j) : coat(i, j)));
      oval(50, 43 + y, 9, 11, coat);
    });
    arc(50, 44 + y, 7, 9, 2.4, 4.4, "#544666");
    // 手前の脚
    leg(27, 45 + y, 63, false);
    leg(49, 47 + y, 63, false);
    // 胸の白い飾り毛
    part(() => {
      oval(27, 40 + y, 9, 9, ruff);
      for (const [ax, ay] of [[21, 47], [26, 49], [32, 47]]) poly([[ax - 3, ay - 3 + y], [ax - 1, ay + 3 + y], [ax + 3, ay - 3 + y]], ruff);
    }, "#6a5c80");
    // 耳(ピンと立つ)
    const hy = 26 + y;
    const flick = t >= 34 && t < 38 ? 2 : 0;
    part(() => poly([[11, hy - 5], [10, hy - 18], [15, hy - 18], [23, hy - 9]], ball(15, hy - 12, 10, 10, BLACK)));
    part(() => poly([[39, hy - 5], [40 + flick, hy - 18 + flick], [35 + flick, hy - 18 + flick], [27, hy - 9]], ball(34, hy - 12, 10, 10, BLACK)));
    poly([[14, hy - 8], [13, hy - 15], [19, hy - 9]], "#c9788c");
    poly([[36, hy - 8], [37 + flick, hy - 15 + flick], [31, hy - 9]], "#c9788c");
    // 頭
    const dome = ball(25, hy, 18, 16, BLACK), blaze = ball(23, hy + 2, 18, 18, WHITE);
    part(() => oval(25, hy, 14, 12, (i, j) => {
      const w = j < hy - 2 ? 2 : 2 + (j - hy + 2) * 0.9;
      return Math.abs(i - 25) <= w ? blaze(i, j) : dome(i, j);
    }));
    // 口吻
    part(() => oval(25, hy + 7, 8, 6, blaze), "#6a5c80");
    // 目
    const blink = t >= 18 && t < 21;
    eye(15, hy - 4, 6, 7, blink, "#c8761f");
    eye(30, hy - 4, 6, 7, blink, "#c8761f");
    rect(16, hy - 7, 3, 1, "#786a8c"); rect(32, hy - 7, 3, 1, "#786a8c");
    // 鼻と舌
    oval(25, hy + 4, 3, 2, "#20121f");
    rect(23, hy + 3, 2, 1, "#8e7a98");
    line(25, hy + 7, 25, hy + 8, K);
    path([[21, hy + 8], [23, hy + 10], [25, hy + 9], [27, hy + 10], [29, hy + 8]], K);
    const pant = t % 8 < 4 ? 0 : 1;
    part(() => {
      rect(23, hy + 11, 5, 2 + pant, "#ff7290");
      rect(24, hy + 13 + pant, 3, 1, "#ff7290");
    }, "#8c2448");
    line(25, hy + 11, 25, hy + 12, "#c23c62");
    rim();
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ani_border_collie_16bit;
},
function(){
const ani_french_poodle_16bit = (() => {
  const OX = 2, OY = 5;
  const N = 76, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    x += OX; y += OY;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    cur[y * N + x] = typeof v === "string" ? rgb(v) : v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、暗い輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rim() {
    const e = rgb(K);
    temp.set(main);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    temp.fill(0);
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
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.6));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.25) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.25) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.38) * 1.2)), x, y, d);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function eye(x, y, w, h, shut, iris) {
    if (shut) {
      const m = y + Math.floor(h / 2);
      px(x, m, K); rect(x + 1, m + 1, w - 2, 1, K); px(x + w - 1, m, K);
      return;
    }
    rect(x + 1, y, w - 2, h, K);
    rect(x, y + 1, w, h - 2, K);
    if (iris) {
      rect(x + 1, y + 2, w - 2, h - 3, iris);
      rect(x + Math.floor(w / 2) - 1, y + 1, 2, h - 3, K);
    }
    if (w > 4) {
      rect(x + 1, y + 1, 2, 2, "#ffffff");
      px(x + w - 2, y + h - 2, "#ffffff");
    } else {
      px(x + 1, y + 1, "#ffffff");
    }
  }

  // 白いプードル　12fps・48コマ
  const CURL = ["#b7a6c6", "#d6cbe0", "#efe9f0", "#fffbf8", "#ffffff"];
  const SKIN = ["#c4b0c8", "#e2d4e0", "#f6eef0", "#ffffff"];
  const RIBBON = ["#86102a", "#bc1c36", "#ea3444", "#ff6c6c"];

  // 巻き毛のもこもこ
  function puff(cx, cy, rx, ry, n, curls) {
    const c = ball(cx, cy, rx + 3, ry + 3, CURL, 0.4);
    part(() => {
      oval(cx, cy, rx, ry, c);
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2;
        oval(cx + Math.cos(a) * rx * 0.85, cy + Math.sin(a) * ry * 0.85, 2.6, 2.6, c);
      }
    }, "#4a3660");
    for (const [dx, dy, r] of curls) {
      arc(cx + dx, cy + dy, r, r, 0.1, 2.5, "#b7a6c6");
      px(cx + dx + r - 1, cy + dy - 1, "#b7a6c6");
      px(cx + dx - 1, cy + dy - 1, "#ffffff");
    }
  }
  function leg(x, lift, far) {
    const foot = (far ? 60 : 62) - lift;
    part(() => line(x, 42, x, foot - 4, tube(x - 2, x + 3, SKIN), 3), "#4a3660");
    puff(x, foot - 4, 3, 3, 7, far ? [] : [[0, 0, 2]]);
    part(() => oval(x - 2, foot, 3, 2, tube(x - 6, x + 3, SKIN)), "#4a3660");
  }
  function art(t) {
    const step = Math.floor(t / 6) % 2;
    const up = [0, 1, 3, 3, 1, 0][t % 6];
    const bob = t % 6 >= 2 && t % 6 < 4 ? -1 : 0;
    const wig = Math.round(3 * wave(t, 8));
    // 尻尾のポンポン
    part(() => line(50, 37 + bob, 56 + wig / 2, 26 + bob, tube(46, 60, SKIN), 3), "#4a3660");
    puff(57 + wig, 22 + bob, 6, 6, 10, [[-2, -1, 2], [2, 2, 2]]);
    leg(36, step ? up : 0, true);
    leg(52, step ? 0 : up, true);
    leg(30, step ? 0 : up, false);
    leg(46, step ? up : 0, false);
    // 胴と胸
    puff(43, 40 + bob, 12, 7, 16, [[-6, -1, 3], [1, -3, 3], [6, 1, 3], [-1, 2, 3]]);
    puff(31, 38 + bob, 9, 9, 13, [[-3, -2, 3], [2, 2, 3], [-2, 5, 2]]);
    // 顔と口元
    const hy = 24 + bob;
    const face = ball(24, hy, 13, 12, SKIN);
    part(() => {
      oval(24, hy, 9, 9, face);
      oval(15, hy + 3, 7, 4, face);
      poly([[24, hy + 4], [32, hy + 8], [26, hy + 12], [20, hy + 6]], face);
    }, "#4a3660");
    oval(10, hy + 1, 2, 2, "#24141f");
    px(9, hy, "#9a86a4");
    path([[11, hy + 5], [15, hy + 6], [19, hy + 4]], "#6a3c58");
    if (t % 24 < 12) rect(14, hy + 7, 3, 2, "#ff7894");
    const blink = t >= 40 && t < 43;
    eye(19, hy - 4, 5, 6, blink);
    rect(22, hy + 3, 4, 2, "#ffa8ba");
    // 頭のポンポン
    puff(27, hy - 13, 9, 8, 13, [[-3, -1, 3], [3, -3, 2], [2, 3, 3]]);
    // 長い耳
    const flap = Math.round(wave(t, 12, -1));
    puff(34 + flap, hy + 2, 5, 9, 12, [[-1, -4, 2], [1, 1, 2], [-1, 5, 2]]);
    // 赤いリボン
    const rx = 35, ry = hy - 8;
    part(() => {
      poly([[rx, ry], [rx - 7, ry - 4], [rx - 6, ry + 4]], tube(rx - 9, rx + 2, RIBBON));
      poly([[rx, ry], [rx + 7, ry - 5 + flap], [rx + 7, ry + 3 + flap]], tube(rx - 2, rx + 10, RIBBON));
      poly([[rx - 2, ry + 1], [rx + 1, ry + 8 + flap], [rx + 4, ry + 7 + flap], [rx + 2, ry]], "#bc1c36");
    });
    part(() => rect(rx - 1, ry - 2, 4, 4, "#ea3444"));
    px(rx, ry - 1, "#ffb0a8");
    px(rx - 5, ry - 2, "#ff9c94"); px(rx + 4, ry - 3 + flap, "#ff9c94");
    rim();
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ani_french_poodle_16bit;
}
]);
