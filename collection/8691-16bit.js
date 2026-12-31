window.pixelBatch("8691-16bit",[
function(){
const inst_welsh_crwth_bowed_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  let cur = main;
  function rgb(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x++; y++; // 余白を1px足して中央へ寄せる
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (c) cur[y * N + x] = rgb(c);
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
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let qx = cx + Math.cos(a0) * rx, qy = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      line(qx, qy, x, y, c, w);
      qx = x; qy = y;
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    temp.fill(0);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function tube(x0, x1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)));
  }
  function grad(x0, y0, x1, y1, ramp) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L + (((x + y) & 1) ? 0.04 : -0.04));
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function star(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    });
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 9) star(x, y, [1, 1, 2, 3, 3, 3, 2, 1, 1][k], c);
  }

  const art = (function () {
  const WD = ["#4e1f10", "#7a3416", "#a85220", "#d07a30", "#f2ac58"];
  const EB = ["#160c10", "#2e1a1e", "#4a2c2a"];
  return function (t) {
    // 胴と腕木の枠
    part(() => poly([[20, 4], [48, 4], [53, 9], [54, 56], [49, 63], [19, 63], [14, 56], [15, 9]], grad(14, 4, 54, 64, [WD[4], WD[3], WD[3], WD[2], WD[1]])));
    path([[17, 10], [21, 6], [46, 6]], WD[4]);
    path([[16, 12], [16, 55], [20, 61]], WD[4]);
    path([[52, 12], [52, 55], [48, 61]], WD[1]);
    line(19, 35, 49, 35, WD[2]);
    // 二つの指穴
    for (const x0 of [20, 38]) {
      part(() => poly([[x0 + 2, 10], [x0 + 8, 10], [x0 + 10, 12], [x0 + 10, 29], [x0 + 8, 31], [x0 + 2, 31], [x0, 29], [x0, 12]], "#2a1018"));
      line(x0 + 1, 13, x0 + 1, 28, WD[1]); line(x0 + 3, 30, x0 + 8, 30, WD[2]);
    }
    // 指板
    part(() => poly([[31, 9], [37, 9], [38, 40], [30, 40]], tube(30, 38, [EB[0], EB[1], EB[2]])));
    // 響き孔
    for (const x of [22, 46]) {
      part(() => oval(x, 45, 3.5, 3.5, EB[0]), WD[4]);
      arc(x, 45, 5, 5, 0.2, 2.9, WD[1]);
    }
    // 緒止め板と駒
    part(() => poly([[29, 51], [39, 51], [36, 60], [32, 60]], tube(29, 39, [EB[0], EB[1], EB[2]])));
    part(() => poly([[25, 47], [43, 46], [42, 49], [26, 50]], "#f4d8a0"), "#5a2a14");
    // 糸巻き
    for (let i = 0; i < 6; i++) {
      const x = 26 + i * 3.2;
      rect(x, 6, 2, 2, "#fff0c4"); px(x + 1, 8, WD[0]);
    }
    const bow = Math.round(6 * wave(t, 24));
    const moving = Math.abs(wave(t, 24, Math.PI / 2)) > 0.35;
    // 弦六本
    for (let i = 0; i < 6; i++) {
      const xt = 27 + i * 2.8, xb = 29 + i * 2;
      for (let y = 9; y <= 53; y++) {
        const u = (y - 9) / 44;
        let x = xt + (xb - xt) * u;
        if (moving && y > 24 && y < 47) x += Math.round(Math.sin(y * 0.8 + t * 2.4 + i * 1.7) * 0.6);
        px(x, y, i % 2 ? "#fff6c8" : "#d8c890");
      }
    }
    // 弓
    part(() => {
      path([[11 + bow, 37], [16 + bow, 33], [34 + bow, 32], [52 + bow, 34], [53 + bow, 38]], "#8a2c1e", 2);
    });
    line(11 + bow, 34, 34 + bow, 32, "#e8805a");
    part(() => line(12 + bow, 39, 52 + bow, 39, "#f8f4ea"), "#6a5a70");
    part(() => rect(50 + bow, 36, 4, 5, EB[1]));
    px(51 + bow, 37, "#f2c040");
    // 響きの音符
    for (let i = 0; i < 2; i++) {
      const u = ((t + i * 24) % 48) / 48;
      if (u > 0.85) continue;
      const x = i ? 59 - u * 2 : 9 + u * 2, y = 29 - u * 20 + wave(t, 16, i) * 1.5;
      part(() => { oval(x - 1, y + 4, 2, 1.5, "#ffd84a"); line(x, y - 1, x, y + 4, "#ffd84a"); line(x, y - 1, x + 2, y + 1, "#ffd84a"); });
    }
    twinkle(t, 15, 19, 55, "#ffe0a0");
  };
})();

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return inst_welsh_crwth_bowed_16bit;
},
function(){
const tool_shoe_stretcher_wood_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  let cur = main;
  function rgb(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x++; y++; // 余白を1px足して中央へ寄せる
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (c) cur[y * N + x] = rgb(c);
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
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let qx = cx + Math.cos(a0) * rx, qy = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      line(qx, qy, x, y, c, w);
      qx = x; qy = y;
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    temp.fill(0);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)));
  }
  function grad(x0, y0, x1, y1, ramp) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L + (((x + y) & 1) ? 0.04 : -0.04));
  }
  function star(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    });
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 9) star(x, y, [1, 1, 2, 3, 3, 3, 2, 1, 1][k], c);
  }

  const art = (function () {
  const WD = ["#a8743e", "#cf9c5e", "#eac084", "#fbdca8", "#fff2d4"];
  const SV = ["#4a4a6a", "#7c7e9e", "#b4b8d0", "#e8ebf8", "#ffffff"];
  return function (t) {
    const g = Math.round(4 + 3 * (0.5 - 0.5 * Math.cos(t * TAU / 48)));
    // ねじ棒
    part(() => rect(31, 18, 7, 36, tube(31, 37, SV)));
    for (let y = 19 + Math.floor(t / 2) % 3; y < 52; y += 3) { line(31, y + 1, 37, y - 1, SV[1]); }
    part(() => { rect(24, 25, 21, 3, tube(24, 44, SV)); rect(26, 39, 17, 3, tube(26, 42, SV)); });
    // 左右の木型
    function half(side) {
      const c = 34 + side * g;
      const pts = [[0, 4], [6, 5], [12, 9], [15, 15], [16, 22], [14, 28], [11, 33], [11, 37], [13, 42], [12, 47], [8, 50], [0, 51]];
      part(() => poly(pts.map(([x, y]) => [c + side * x, y]), grad(c + side * 8 - 9, 6, c + side * 8 + 9, 52, side < 0 ? [WD[4], WD[3], WD[2], WD[2]] : [WD[3], WD[2], WD[1], WD[0]])));
      path(pts.slice(1, 11).map(([x, y]) => [c + side * (x - 2), y + (y < 20 ? 1 : 0)]), side < 0 ? WD[4] : WD[0]);
      path([[c + side * 5, 9], [c + side * 8, 16], [c + side * 8, 24], [c + side * 4, 33], [c + side * 5, 43]], WD[1]);
      path([[c + side * 9, 13], [c + side * 12, 20], [c + side * 10, 28]], WD[side < 0 ? 2 : 1]);
      line(c, 7, c, 22, WD[0]); line(c, 30, c, 36, WD[0]); line(c, 44, c, 48, WD[0]);
      for (const [x, y] of [[9, 19], [8, 45]]) {
        part(() => oval(c + side * x, y, 2, 2, SV[1]), "#6a4020");
        px(c + side * x - 1, y - 1, SV[4]);
      }
    }
    half(-1); half(1);
    // 丸ハンドル
    part(() => rect(32, 49, 5, 5, tube(32, 36, SV)));
    const a = t * TAU / 24;
    part(() => {
      for (let k = 0; k < 4; k++) {
        const c = Math.cos(a + k * Math.PI / 2), s = Math.sin(a + k * Math.PI / 2);
        line(34, 56, 34 + c * 11, 56 + s * 5, SV[2], 2);
      }
    });
    part(() => { arc(34, 56, 11, 5.5, 0, TAU, SV[2], 2); });
    arc(34, 56, 11, 5.5, 3.3, 5.4, SV[4]);
    part(() => oval(34, 56, 3.5, 2.5, ball(34, 56, 4, 3, SV)));
    part(() => oval(34 + Math.cos(a) * 11, 56 + Math.sin(a) * 5, 2.5, 2.5, ball(34 + Math.cos(a) * 11, 56 + Math.sin(a) * 5, 3, 3, ["#8a3416", "#d8642a", "#ffaa5a", "#ffe0b0"])));
    // 木の艶
    const s = -4 + t * 1.6;
    for (let y = 10; y < 46; y++) {
      const x = 34 - g - 11 + Math.round((y - 10) * 0.12);
      if (Math.abs(y - s - 6) < 4) { px(x, y, W); px(x + 1, y, WD[4]); }
    }
    twinkle(t, 10, 55, 12);
    twinkle(t, 34, 13, 40);
  };
})();

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tool_shoe_stretcher_wood_16bit;
},
function(){
const bld_portuguese_windmill_sails_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  let cur = main;
  function rgb(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x++; y++; // 余白を1px足して中央へ寄せる
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (c) cur[y * N + x] = rgb(c);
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
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let qx = cx + Math.cos(a0) * rx, qy = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      line(qx, qy, x, y, c, w);
      qx = x; qy = y;
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    temp.fill(0);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)));
  }
  function grad(x0, y0, x1, y1, ramp) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L + (((x + y) & 1) ? 0.04 : -0.04));
  }
  function star(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    });
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 9) star(x, y, [1, 1, 2, 3, 3, 3, 2, 1, 1][k], c);
  }

  const art = (function () {
  const WL = ["#9a98b8", "#c4c4da", "#e8e8f2", "#fffefa"];
  const RF = ["#7a1c24", "#ac2e2c", "#dc4a36", "#ff7c52"];
  const cx = 34, cy = 37;
  return function (t) {
    // 丘
    part(() => { oval(34, 61, 25, 3, grad(20, 56, 44, 66, ["#9ed864", "#5cae48", "#347a3c"])); });
    // 白い円塔
    part(() => poly([[25, 26], [43, 26], [47, 61], [41, 63], [27, 63], [21, 61]], tube(21, 47, WL)));
    rect(22, 57, 25, 2, "#3f7ec8"); rect(22, 57, 8, 2, "#6cb0ee");
    // 扉と小さな明かり取り
    part(() => { rect(30, 52, 8, 11, "#2e6ab0"); oval(33.5, 52, 3.5, 3, "#2e6ab0"); });
    line(33, 51, 33, 62, "#1d467e"); px(36, 57, "#ffe06a");
    part(() => rect(31, 43, 5, 5, "#ffd66a"), "#2e6ab0");
    line(33, 43, 33, 47, "#2e6ab0");
    // 円錐屋根
    part(() => poly([[34, 7], [46, 26], [44, 29], [24, 29], [22, 26]], tube(22, 46, RF)));
    for (const y of [17, 23]) arc(34, y - 3, (y - 7) * 0.58, 4, 0.35, 2.8, RF[0]);
    part(() => oval(34, 6, 1.6, 1.6, "#ffd23f"));
    // 八本の腕と三角帆
    const base = t * TAU / 4 / 48;
    for (let i = 0; i < 8; i++) {
      const a = base + i * TAU / 8;
      const c = Math.cos(a), s = Math.sin(a);
      const at = (r, o) => [cx + c * r - s * o, cy + s * r + c * o];
      part(() => {
        poly([at(8, 0), at(21, 0), at(12, 7)], i % 2 ? "#f2d8a0" : "#fff0c4");
        line(...at(12, 6), ...at(19, 1), i % 2 ? "#c8a468" : "#e0bc80");
      }, "#6a3a2a");
      line(...at(2, 0), ...at(22, 0), "#8a5428");
      px(...at(22, 0), "#e8b060");
    }
    part(() => oval(cx, cy, 3.5, 3.5, ball(cx, cy, 4, 4, ["#6a3a1c", "#a86a30", "#e8b060", "#ffe0a0"])));
    px(cx, cy, K);
    twinkle(t, 18, 56, 10, "#ffe9a0");
  };
})();

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bld_portuguese_windmill_sails_16bit;
},
function(){
const eq_sea_glass_buckler_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  let cur = main;
  function rgb(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x++; y++; // 余白を1px足して中央へ寄せる
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (c) cur[y * N + x] = rgb(c);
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let qx = cx + Math.cos(a0) * rx, qy = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      line(qx, qy, x, y, c, w);
      qx = x; qy = y;
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    temp.fill(0);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function grad(x0, y0, x1, y1, ramp) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L + (((x + y) & 1) ? 0.04 : -0.04));
  }
  function star(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    });
  }

  const art = (function () {
  const GL = [
    ["#0e6a62", "#1c9a88", "#3cc8ac", "#8cf0d4"],
    ["#1a5c9c", "#2a8ac8", "#56bce8", "#b4ecff"],
    ["#8ab4bc", "#b8dcdc", "#e0f4f0", "#ffffff"],
    ["#26743c", "#3ea452", "#72cc6c", "#c0f2a8"]
  ];
  const SV = ["#4c5470", "#747e98", "#a6b0c4", "#d4dce8", "#fbfdff"];
  const seeds = [[34, 17, 2], [45, 20, 1], [52, 29, 0], [53, 40, 3], [46, 49, 2], [35, 53, 1], [23, 50, 0], [16, 42, 2], [15, 30, 1], [23, 20, 3], [34, 24, 0], [44, 32, 2], [43, 43, 1], [32, 45, 3], [23, 37, 0], [26, 28, 2]];
  const cell = new Int8Array(68 * 68).fill(-1);
  for (let y = 10; y < 60; y++) {
    for (let x = 9; x < 60; x++) {
      if (Math.hypot(x - 34, y - 35) > 22.5) continue;
      let d1 = 1e9, d2 = 1e9, best = 0;
      seeds.forEach(([sx, sy], i) => {
        const d = Math.hypot(x - sx, y - sy);
        if (d < d1) { d2 = d1; d1 = d; best = i; } else if (d < d2) d2 = d;
      });
      cell[y * 68 + x] = d2 - d1 < 1.25 ? -2 : best;
    }
  }
  return function (t) {
    part(() => oval(34, 35, 28.5, 28.5, grad(14, 12, 54, 58, [SV[4], SV[3], SV[2], SV[1], SV[0]])));
    part(() => oval(34, 35, 23, 23, "#3a4060"));
    // 流木の木目
    for (const [r, a0, a1] of [[26, 2.6, 4.4], [27, 4.8, 5.8], [25, 0.2, 1.3], [27, 1.5, 2.4], [25, 5.6, 6.4]]) {
      arc(34, 35, r, r, a0, a1, SV[1]);
      arc(34, 35, r + 1, r + 1, a0 + 0.15, a1 - 0.2, SV[4]);
    }
    const sweep = t * 16 / 48;
    for (let y = 10; y < 60; y++) {
      for (let x = 9; x < 60; x++) {
        const id = cell[y * 68 + x];
        if (id === -1) continue;
        if (id === -2) { px(x, y, "#4a5478"); continue; }
        const [sx, sy, ci] = seeds[id];
        const R = GL[ci];
        const u = (x - sx) + (y - sy);
        let k = u < -5 ? 3 : u < 2 ? 2 : u < 6 ? 1 : 0;
        const order = id < 10 ? id : (id - 10) * 10 / 6;
        const lag = (sweep * 10 / 16 - order + 10) % 10;
        if (lag < 1.6) k = Math.min(3, k + 1);
        let c = R[k];
        if ((x * 5 + y * 9) % 23 === 0) c = R[Math.min(3, k + 1)];
        if (cell[(y - 1) * 68 + x] === -2 && x <= sx) c = R[3];
        px(x, y, c);
      }
    }
    // きらめく一片
    const hot = Math.floor(sweep * 10 / 16) % 10;
    star(seeds[hot][0] - 1, seeds[hot][1] - 1, [2, 3, 3, 2, 1][t % 5] || 1, "#d8fff6");
    // 中央の金具
    part(() => oval(34, 35, 7.5, 7.5, ball(34, 35, 8, 8, SV)));
    arc(34, 35, 5, 5, 0, TAU, SV[1]);
    part(() => oval(34, 35, 3, 3, ball(34, 35, 3.5, 3.5, GL[1])), SV[0]);
    px(33, 34, W);
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + TAU / 16;
      const x = 34 + Math.cos(a) * 25.5, y = 35 + Math.sin(a) * 25.5;
      part(() => oval(x, y, 1.6, 1.6, SV[3]), SV[0]);
      px(x - 1, y - 1, W);
    }
  };
})();

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return eq_sea_glass_buckler_16bit;
},
function(){
const nat_prayer_plant_calathea_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  let cur = main;
  function rgb(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x++; y++; // 余白を1px足して中央へ寄せる
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (c) cur[y * N + x] = rgb(c);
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    temp.fill(0);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function tube(x0, x1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)));
  }
  function ease(t, a, b) {
    const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return u * u * (3 - 2 * u);
  }
  function star(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    });
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 9) star(x, y, [1, 1, 2, 3, 3, 3, 2, 1, 1][k], c);
  }

  const art = (function () {
  const LF = ["#0c3a2a", "#15563a", "#1f7446", "#36985a"];
  function leaf(bx, by, ang, len, wid, flip) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const sx = bx + c * 6, sy = by + s * 6;
    part(() => line(bx, by, sx, sy, "#4a8a3c", 2), "#0c2a1c");
    part(() => {
      for (let y = Math.floor(sy - len); y <= sy + len; y++) {
        for (let x = Math.floor(sx - len); x <= sx + len; x++) {
          const u = ((x - sx) * c + (y - sy) * s) / len;
          if (u < 0 || u > 1) continue;
          const v = (-(x - sx) * s + (y - sy) * c) * flip;
          const half = wid * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.8)), 0.7) + 0.3;
          if (Math.abs(v) > half) continue;
          const q = v / half;
          let col = q < -0.3 ? LF[2] : q < 0.4 ? LF[1] : LF[0];
          if (q < -0.8) col = LF[3];
          const vein = ((u * len - Math.abs(v) * 0.85) % 6 + 6) % 6;
          if (Math.abs(q) < 0.76 && u > 0.1 && u < 0.88 && vein < 1.7) col = q < 0.1 ? "#ff7cae" : "#e0508c";
          if (Math.abs(v) < 0.8 && u < 0.92) col = "#ffc0d8";
          if (Math.abs(q) > 0.52 && Math.abs(q) < 0.68 && u > 0.2 && u < 0.8 && vein > 3.2 && vein < 4.5) col = "#8ed068";
          px(x, y, col);
        }
      }
    }, "#08201a");
  }
  return function (t) {
    const k = ease(t, 6, 22) - ease(t, 30, 46);
    const mix = (a, b) => (a + (b - a) * k) * Math.PI / 180;
    // 奥の二枚
    leaf(32, 49, mix(-133, -104), 26, 9.5, 1);
    leaf(36, 49, mix(-47, -76), 26, 9.5, -1);
    // 手前の二枚
    leaf(30, 50, mix(-181, -127), 20, 9, 1);
    leaf(38, 50, mix(1, -53), 20, 9, -1);
    // 新芽
    part(() => { line(34, 50, 34, 41, "#c8487c", 2); oval(34.5, 40, 1.5, 3, "#ff8cb8"); });
    // 鉢
    part(() => poly([[22, 51], [46, 51], [42, 63], [26, 63]], tube(20, 48, ["#8a3420", "#b8502c", "#e07844", "#ffa86a"])));
    part(() => rect(20, 48, 29, 5, tube(18, 50, ["#a84228", "#d06434", "#f4925a", "#ffc08a"])));
    line(23, 49, 34, 49, "#ffd8b0");
    path([[27, 56], [30, 59], [33, 56], [36, 59], [39, 56], [41, 58]], "#fbe4c0");
    twinkle(t, 24, 10, 16, "#ffc8dc");
    twinkle(t, 30, 58, 20, "#ffc8dc");
  };
})();

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return nat_prayer_plant_calathea_16bit;
},
function(){
const mon_pocket_watch_owl_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  let cur = main;
  function rgb(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x++; y++; // 余白を1px足して中央へ寄せる
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (c) cur[y * N + x] = rgb(c);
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
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let qx = cx + Math.cos(a0) * rx, qy = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      line(qx, qy, x, y, c, w);
      qx = x; qy = y;
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    temp.fill(0);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)));
  }
  function grad(x0, y0, x1, y1, ramp) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L + (((x + y) & 1) ? 0.04 : -0.04));
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function star(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    });
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 9) star(x, y, [1, 1, 2, 3, 3, 3, 2, 1, 1][k], c);
  }

  const art = (function () {
  const BR = ["#6a3c10", "#a2681c", "#d69c30", "#f8ca58", "#fff0b0"];
  function wing(side, flap) {
    const X = v => 34 + side * v;
    part(() => {
      poly([[X(19), 32], [X(26), 30 - flap], [X(30), 33 - flap * 1.6], [X(28), 38 - flap], [X(30), 41 - flap], [X(26), 44 - flap * 0.6], [X(27), 48 - flap * 0.4], [X(19), 46]], grad(X(18), 30, X(28), 48, side < 0 ? [BR[4], BR[3], BR[2], BR[1]] : [BR[3], BR[2], BR[1], BR[0]]));
    });
    line(X(22), 37, X(28), 34 - flap * 1.4, BR[1]);
    line(X(22), 41, X(27), 41 - flap, BR[1]);
    line(X(21), 44, X(25), 45 - flap * 0.6, BR[0]);
  }
  return function (t) {
    const flap = Math.round(5 * wave(t, 12));
    const bob = Math.round(wave(t, 24));
    // 足
    part(() => {
      for (const x of [27, 41]) {
        rect(x - 1, 58, 3, 3, "#d87820");
        line(x, 60, x - 3, 63, "#ffaa38", 2); line(x, 60, x, 63, "#ffaa38", 2); line(x, 60, x + 3, 63, "#d87820", 2);
      }
    });
    wing(-1, flap); wing(1, flap);
    // 竜頭と吊り輪
    part(() => arc(34, 9 + bob, 5, 4, 0, TAU, BR[3], 2));
    px(31, 6 + bob, BR[4]);
    part(() => rect(31, 12 + bob, 7, 5, tube(31, 37, [BR[1], BR[2], BR[3], BR[4]])));
    for (const x of [32, 34, 36]) line(x, 13 + bob, x, 15 + bob, BR[0]);
    // 羽角
    for (const s of [-1, 1]) {
      part(() => poly([[34 + s * 9, 19 + bob], [34 + s * 21, 8 + bob - (flap > 2 ? 1 : 0)], [34 + s * 19, 26 + bob]], s < 0 ? BR[3] : BR[2]));
      line(34 + s * 13, 20 + bob, 34 + s * 19, 11 + bob, BR[1]);
    }
    // 丸い真鍮の胴
    part(() => oval(34, 37 + bob, 23, 23, ball(34, 37 + bob, 24, 24, BR)));
    arc(34, 37 + bob, 20.5, 20.5, 2.6, 4.4, BR[4]);
    arc(34, 37 + bob, 20.5, 20.5, 5.9, 7.6, BR[1]);
    // 目
    const blink = t >= 38 && t < 41;
    for (const x of [25, 43]) {
      part(() => oval(x, 25 + bob, 6, 6, "#fff6d8"), BR[0]);
      if (blink) { line(x - 4, 25 + bob, x + 4, 25 + bob, K); line(x - 3, 26 + bob, x + 3, 26 + bob, BR[2]); }
      else {
        oval(x + (x < 34 ? 1 : -1), 25 + bob, 3, 3.5, K);
        rect(x + (x < 34 ? 0 : -2), 23 + bob, 2, 2, W);
      }
    }
    // くちばし
    part(() => poly([[31, 27 + bob], [37, 27 + bob], [34, 32 + bob]], "#ff9c2c"), "#6a2c08");
    line(32, 28 + bob, 34, 28 + bob, "#ffd070");
    // お腹の文字盤
    part(() => oval(34, 45 + bob, 12.5, 12.5, BR[2]), BR[0]);
    part(() => oval(34, 45 + bob, 10.5, 10.5, ball(34, 45 + bob, 16, 16, ["#c8c4d8", "#e4e2ee", "#f8f7fc", "#ffffff"])), BR[0]);
    for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12;
      px(34 + Math.cos(a) * 8.6, 45 + bob + Math.sin(a) * 8.6, i % 3 ? "#8a84a8" : K);
      if (i % 3 === 0) px(34 + Math.cos(a) * 7.6, 45 + bob + Math.sin(a) * 7.6, K);
    }
    const step = Math.floor(t / 4);
    const m = -Math.PI / 2 + step * TAU / 12, h = -Math.PI * 0.85 + step * TAU / 144;
    line(34, 45 + bob, 34 + Math.cos(h) * 5, 45 + bob + Math.sin(h) * 5, K, 2);
    line(34, 45 + bob, 34 + Math.cos(m) * 8, 45 + bob + Math.sin(m) * 8, "#d0303c");
    part(() => oval(34, 45 + bob, 1.4, 1.4, BR[3]), K);
    twinkle(t, 6, 16, 46);
    twinkle(t, 28, 52, 30);
  };
})();

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mon_pocket_watch_owl_16bit;
},
function(){
const char_truffle_forager_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  let cur = main;
  function rgb(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x++; y++; // 余白を1px足して中央へ寄せる
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (c) cur[y * N + x] = rgb(c);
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
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let qx = cx + Math.cos(a0) * rx, qy = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      line(qx, qy, x, y, c, w);
      qx = x; qy = y;
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    temp.fill(0);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)));
  }
  function grad(x0, y0, x1, y1, ramp) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L + (((x + y) & 1) ? 0.04 : -0.04));
  }
  function ease(t, a, b) {
    const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return u * u * (3 - 2 * u);
  }

  const art = (function () {
  const SK = ["#d8906a", "#f4b88e", "#ffd8b4"];
  const GR = ["#163c26", "#24603a", "#388a4a", "#64b45c"];
  const BN = ["#3c1e10", "#633418", "#8c5024", "#b87438"];
  return function (t) {
    const bob = t % 24 >= 12 ? 1 : 0;
    const dig = ease(t, 10, 16) - ease(t, 18, 26) + ease(t, 30, 35) - ease(t, 37, 44);
    // 地面
    part(() => oval(34, 61, 27, 3, grad(14, 58, 40, 68, ["#a87c48", "#7c5430", "#583820"])));
    for (const x of [9, 19, 45, 57]) {
      part(() => { line(x, 61, x - 2, 58, "#5cae48"); line(x + 1, 61, x + 1, 57, "#8ad060"); line(x + 2, 61, x + 4, 59, "#38803c"); }, "#163c26");
    }
    // 脚と靴
    part(() => { rect(24, 50, 7, 9, tube(24, 30, ["#4a3a34", "#6e584a", "#8e745e"])); rect(35, 50, 7, 9, tube(35, 41, ["#4a3a34", "#6e584a", "#8e745e"])); });
    part(() => { poly([[23, 57], [31, 57], [31, 62], [20, 62], [20, 60]], BN[1]); poly([[35, 57], [43, 57], [46, 60], [46, 62], [35, 62]], BN[1]); });
    line(23, 58, 27, 58, BN[3]); line(37, 58, 41, 58, BN[3]);
    // 胴: シャツとベスト
    part(() => poly([[24, 35 + bob], [42, 35 + bob], [45, 52], [21, 52]], tube(19, 47, ["#b8a480", "#e0cca4", "#fff0cc"])));
    part(() => { poly([[23, 35 + bob], [31, 36 + bob], [30, 52], [20, 52]], tube(17, 34, BN)); poly([[35, 36 + bob], [43, 35 + bob], [46, 52], [36, 52]], tube(32, 49, BN)); });
    rect(22, 48, 23, 2, BN[0]); rect(31, 47, 5, 4, "#f2bc34"); px(32, 48, W);
    px(29, 40 + bob, "#ffe06a"); px(29, 44 + bob, "#ffe06a");
    // 頭
    part(() => oval(33, 25 + bob, 13, 11.5, ball(33, 24 + bob, 17, 16, [SK[0], SK[1], SK[2], SK[2]])));
    part(() => { oval(21, 27 + bob, 3, 6, BN[2]); oval(45, 27 + bob, 3, 6, BN[2]); });
    const blink = t >= 40 && t < 43;
    for (const x of [29, 39]) {
      if (blink) line(x - 1, 27 + bob, x + 1, 27 + bob, K);
      else { rect(x - 1, 25 + bob, 3, 4, K); px(x - 1, 25 + bob, W); }
    }
    rect(24, 30 + bob, 3, 2, "#f48a80"); rect(41, 30 + bob, 3, 2, "#f48a80");
    path([[32, 31 + bob], [33, 32 + bob], [35, 32 + bob], [36, 31 + bob]], "#8c2448");
    px(34, 29 + bob, SK[0]);
    // 緑の帽子と羽根
    part(() => poly([[22, 19 + bob], [23, 11 + bob], [29, 6 + bob], [39, 6 + bob], [44, 11 + bob], [45, 19 + bob]], ball(30, 11 + bob, 18, 14, GR)));
    part(() => oval(33, 19 + bob, 18, 3.5, grad(18, 15 + bob, 44, 25 + bob, [GR[3], GR[2], GR[1]])));
    rect(23, 14 + bob, 22, 2, "#e8a030"); rect(23, 14 + bob, 8, 2, "#ffd060");
    part(() => poly([[41, 14 + bob], [46, 6], [50, 5], [49, 10], [44, 15 + bob]], "#e84c3c"));
    line(42, 13 + bob, 48, 6, "#ffc0a0");
    // 籠を持つ腕と籠
    part(() => line(23, 38 + bob, 14, 43 + bob, "#e0cca4", 4));
    part(() => arc(13, 45 + bob, 8, 8, Math.PI, TAU, "#c88c3c", 2));
    part(() => { oval(9, 45 + bob, 3.5, 3, ball(9, 44 + bob, 4, 4, ["#1c1210", "#3a2a22", "#665040", "#94785c"])); oval(16, 44 + bob, 4, 3.5, ball(15, 43 + bob, 5, 4.5, ["#1c1210", "#3a2a22", "#665040", "#94785c"])); });
    part(() => poly([[4, 46 + bob], [23, 46 + bob], [20, 56 + bob], [7, 56 + bob]], tube(3, 24, ["#8a5418", "#b87c2c", "#e0a848", "#ffd27a"])));
    for (let x = 6; x <= 21; x += 3) line(x, 48 + bob, x + 1, 55 + bob, "#8a5418");
    line(6, 51 + bob, 21, 51 + bob, "#8a5418");
    part(() => rect(3, 46 + bob, 22, 2, "#f2c060"));
    part(() => oval(14, 39 + bob, 2.5, 2.5, SK[1]));
    // 香りの粒
    for (let i = 0; i < 3; i++) {
      const u = ((t + i * 16) % 48) / 48;
      if (u > 0.8) continue;
      const x = 8 + i * 3 + Math.sin(u * 9 + i) * 2, y = 38 - u * 22;
      part(() => { px(x, y, "#ffe89a"); px(x + 1, y, "#ffe89a"); px(x, y - 1, "#fff8d0"); }, "#a86820");
    }
    // 小さな鍬を持つ腕
    const a = -0.5 + 0.85 * dig;
    const hx = 49, hy = 42 + bob + Math.round(3 * dig);
    part(() => line(43, 38 + bob, hx - 1, hy, "#e0cca4", 4));
    const tx = hx + Math.cos(a) * 10, ty = hy + Math.sin(a) * 10;
    part(() => line(hx - Math.cos(a) * 3, hy - Math.sin(a) * 3, tx, ty, "#b87438", 2));
    part(() => {
      const nx = -Math.sin(a), ny = Math.cos(a);
      poly([[tx - nx * 2, ty - ny * 2], [tx + Math.cos(a) * 3, ty + Math.sin(a) * 3], [tx + nx * 7 + Math.cos(a), ty + ny * 7 + Math.sin(a)], [tx + nx * 2 - Math.cos(a) * 2, ty + ny * 2 - Math.sin(a) * 2]], "#a9adc8");
    });
    line(tx, ty, tx - Math.sin(a) * 4, ty + Math.cos(a) * 4, "#eef0fa");
    part(() => oval(hx, hy, 2.5, 2.5, SK[1]));
    if (dig > 0.75) {
      for (const [x, y] of [[52, 59], [58, 55], [62, 59]]) part(() => rect(x, y - (t % 3), 2, 2, "#b87c48"), "#3c1e10");
    }
  };
})();

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return char_truffle_forager_16bit;
},
function(){
const daily_silicone_lid_flower_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  let cur = main;
  function rgb(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x++; y++; // 余白を1px足して中央へ寄せる
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (c) cur[y * N + x] = rgb(c);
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let qx = cx + Math.cos(a0) * rx, qy = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      line(qx, qy, x, y, c, w);
      qx = x; qy = y;
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    temp.fill(0);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)));
  }
  function grad(x0, y0, x1, y1, ramp) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L + (((x + y) & 1) ? 0.04 : -0.04));
  }
  function star(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    });
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 9) star(x, y, [1, 1, 2, 3, 3, 3, 2, 1, 1][k], c);
  }

  const art = (function () {
  const VM = ["#8a1410", "#c02a14", "#ec4a1e", "#ff7838", "#ffb27a"];
  const ST = ["#4c5070", "#7a7e9c", "#aeb3cc", "#e0e4f2", "#ffffff"];
  return function (t) {
    // 鍋の取っ手
    part(() => { arc(11, 45, 6, 5, Math.PI * 0.5, Math.PI * 1.5, "#3a3450", 3); arc(57, 45, 6, 5, -Math.PI * 0.5, Math.PI * 0.5, "#3a3450", 3); });
    // 鍋の胴
    part(() => { rect(11, 36, 47, 18, tube(11, 57, ST)); oval(34, 53, 23, 8, tube(11, 57, ST)); });
    arc(34, 49, 23, 8, 0.25, 2.9, ST[1]);
    arc(34, 53, 22, 7, 0.4, 2.7, ST[3]);
    line(16, 43, 16, 54, ST[4]); line(19, 45, 19, 51, ST[3]);
    part(() => oval(34, 37, 25.5, 11, tube(9, 59, ST)));
    // 落し蓋
    const puff = t % 12 < 3 ? 1 : 0;
    part(() => oval(34, 34 - puff, 27, 13, VM[1]), "#4a0a10");
    part(() => oval(34, 32.5 - puff, 26.5, 12, grad(14, 18, 52, 48, [VM[4], VM[3], VM[2], VM[2], VM[1]])), VM[0]);
    arc(34, 32 - puff, 22, 9, 0, TAU, VM[1]);
    arc(34, 33 - puff, 22, 9, 3.4, 5.2, VM[4]);
    arc(34, 33 - puff, 22, 9, 0.4, 2.4, VM[3]);
    // 蒸気抜き穴
    for (const [x, y] of [[16, 33], [22, 39], [34, 42], [46, 39], [52, 33], [45, 26], [23, 26]]) {
      oval(x, y - puff, 2, 1.3, "#5a0a10");
      line(x - 1, y + 2 - puff, x + 1, y + 2 - puff, VM[4]);
    }
    // 花形のつまみ
    oval(34, 35 - puff, 13, 5, VM[0]);
    const petals = [[34, 25, 5, 4], [25, 29, 5.5, 4], [43, 29, 5.5, 4], [28, 34, 5.5, 4], [40, 34, 5.5, 4]];
    for (const [x, y, rx, ry] of petals) {
      part(() => oval(x, y - puff, rx, ry, ball(x, y - 1 - puff, rx + 1, ry + 1.5, ["#f06038", "#ff8a58", "#ffb080", "#ffd8b4"])), VM[0]);
      px(x - 2, y - 2 - puff, "#ffe0c8");
    }
    part(() => oval(34, 29.5 - puff, 4, 3, ball(34, 29 - puff, 4.5, 3.5, ["#d8701a", "#ffac2c", "#ffd85a", "#fff4ac"])), VM[0]);
    px(32, 28 - puff, W);
    // ぽこぽこ抜ける湯気
    for (const [x, y, ph] of [[18, 26, 0], [50, 27, 8], [34, 18, 16]]) {
      for (let j = 0; j < 2; j++) {
        const u = ((t + ph + j * 12) % 24) / 24;
        const r = u < 0.6 ? 1.2 + u * 3 : 3 - (u - 0.6) * 5;
        const qx = x + Math.sin(u * 6 + ph) * 2.5, qy = y - u * 14 * (ph === 16 ? 0.8 : 1);
        part(() => { oval(qx, qy, r, r * 0.8, "#f8f9ff"); oval(qx - r * 0.8, qy + 1, r * 0.7, r * 0.6, "#e6e8f8"); oval(qx + r * 0.8, qy + 1, r * 0.6, r * 0.5, "#e6e8f8"); }, "#a29ec0");
        px(qx - 1, qy - 1, W);
      }
    }
    twinkle(t, 14, 13, 30);
  };
})();

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return daily_silicone_lid_flower_16bit;
},
function(){
const fx_crimson_petal_shield_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  let cur = main;
  function rgb(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x++; y++; // 余白を1px足して中央へ寄せる
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (c) cur[y * N + x] = rgb(c);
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
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let qx = cx + Math.cos(a0) * rx, qy = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      line(qx, qy, x, y, c, w);
      qx = x; qy = y;
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    temp.fill(0);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function star(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    });
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 9) star(x, y, [1, 1, 2, 3, 3, 3, 2, 1, 1][k], c);
  }

  const art = (function () {
  const PT = ["#6e0626", "#a80c34", "#dc1c44", "#ff4c64", "#ff9aa4"];
  function petal(x, y, ang, s, front) {
    const c = Math.cos(ang), n = Math.sin(ang);
    const at = (a, b) => [x + (c * a - n * b) * s, y + (n * a + c * b) * s];
    part(() => {
      poly([at(-6, 0), at(-2, -3.5), at(3, -4.5), at(6, -2), at(5, 0), at(6, 2), at(3, 4.5), at(-2, 3.5)], front ? PT[2] : PT[1]);
      poly([at(-4, 0), at(0, -2.5), at(4, -3), at(4, -0.5), at(0, 0)], front ? PT[3] : PT[2]);
      line(...at(-4, 1), ...at(3, 2), PT[0]);
      if (front) line(...at(1, -3), ...at(4, -2), PT[4]);
    }, "#3a0418");
  }
  return function (t) {
    const beat = 0.5 + 0.5 * wave(t, 24);
    const R = 21 + Math.round(beat * 2);
    const items = [];
    const rings = [[0, 6, 27, 9, -0.25, 1], [1, 5, 25, 14, 0.85, -1], [2, 5, 24, 12, -1.15, 1]];
    for (const [id, count, a, b, tilt, dir] of rings) {
      for (let i = 0; i < count; i++) {
        const th = dir * t * TAU / 48 + i * TAU / count + id;
        const ex = Math.cos(th) * a, ey = Math.sin(th) * b;
        const x = 34 + ex * Math.cos(tilt) - ey * Math.sin(tilt);
        const y = 34 + ex * Math.sin(tilt) + ey * Math.cos(tilt);
        const depth = Math.sin(th);
        const dx = -Math.sin(th) * a * dir, dy = Math.cos(th) * b * dir;
        const ang = Math.atan2(dx * Math.sin(tilt) + dy * Math.cos(tilt), dx * Math.cos(tilt) - dy * Math.sin(tilt));
        items.push({ x, y, ang, s: 0.78 + depth * 0.2, depth });
      }
    }
    items.sort((p, q) => p.depth - q.depth);
    for (const p of items) if (p.depth < 0) petal(p.x, p.y, p.ang, p.s, false);
    // 淡い光球（網点で透けを表現）
    for (let y = 34 - R; y <= 34 + R; y++) {
      for (let x = 34 - R; x <= 34 + R; x++) {
        const d = Math.hypot(x - 34, y - 34) / R;
        if (d > 1) continue;
        if (d > 0.93) px(x, y, x + y < 68 ? "#ffd8e4" : "#ff7ca0");
        else if (d > 0.82) px(x, y, (x + y) % 2 ? (x + y < 68 ? "#ffc4d8" : "#f890b4") : (x + y < 68 ? "#ffe8f0" : "#ffb8d0"));
        else if (d > 0.68 && (x + y) % 2 === 0 && x % 2 === 0) px(x, y, "#ffaac8");
      }
    }
    arc(34, 34, R - 3, R - 3, 3.5, 4.5, W, 2);
    arc(34, 34, R - 3, R - 3, 4.75, 4.95, W);
    arc(34, 34, R - 3, R - 3, 0.5, 1.1, "#ffe8f0");
    // 中心に咲く薔薇
    part(() => oval(34, 34, 8 + beat, 8 + beat, ball(34, 34, 10, 10, [PT[1], PT[2], PT[3], PT[4]])), PT[0]);
    const rot = t * TAU / 48;
    arc(34, 34, 6, 6, rot, rot + 3.6, PT[0]);
    arc(34, 34, 4, 4, rot + 2.4, rot + 6, PT[0]);
    arc(34, 34, 2, 2, rot + 4.8, rot + 8.6, PT[0]);
    arc(34, 34, 5, 5, rot + 4, rot + 5.4, PT[4]);
    for (const p of items) if (p.depth >= 0) petal(p.x, p.y, p.ang, p.s, true);
    twinkle(t, 2, 18, 17, "#ffc8dc");
    twinkle(t, 18, 51, 49, "#ffc8dc");
    twinkle(t, 34, 52, 15, "#ffc8dc");
  };
})();

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_crimson_petal_shield_16bit;
},
function(){
const gui_talent_branch_node_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  let cur = main;
  function rgb(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x++; y++; // 余白を1px足して中央へ寄せる
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (c) cur[y * N + x] = rgb(c);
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
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let qx = cx + Math.cos(a0) * rx, qy = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      line(qx, qy, x, y, c, w);
      qx = x; qy = y;
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    temp.fill(0);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function grad(x0, y0, x1, y1, ramp) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L + (((x + y) & 1) ? 0.04 : -0.04));
  }
  function ease(t, a, b) {
    const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return u * u * (3 - 2 * u);
  }
  function star(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    });
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 9) star(x, y, [1, 1, 2, 3, 3, 3, 2, 1, 1][k], c);
  }

  const art = (function () {
  const NV = ["#0c1030", "#141c48", "#1e2a64", "#2c3e86"];
  const GD = ["#7a480c", "#b87c18", "#f0b830", "#ffe066", "#fff8c8"];
  return function (t) {
    const travel = ease(t, 8, 20);
    const lit = t >= 20 && t < 42;
    const fade = t >= 42;
    part(() => oval(34, 34, 29.5, 29.5, grad(12, 10, 56, 58, [GD[4], GD[3], GD[2], GD[1], GD[0]])));
    part(() => oval(34, 34, 25.5, 25.5, ball(34, 34, 40, 40, NV)), GD[0]);
    arc(34, 34, 27.5, 27.5, 0.3, 1.3, GD[1]);
    arc(34, 34, 23, 23, 0, TAU, NV[3]);
    // 背景の星屑と未解放の枝
    for (const [x, y] of [[22, 18], [46, 17], [17, 45], [52, 46], [28, 52], [42, 50], [40, 23], [24, 29]]) px(x, y, (t + x) % 24 < 8 ? "#cfe0ff" : "#5a70b8");
    for (const [x, y] of [[34, 15], [34, 53]]) {
      line(34, 34, x, y, "#46548c", 2);
      part(() => oval(x, y, 3, 3, ball(x, y, 3.5, 3.5, ["#2a3260", "#46548c", "#6c7cb4"])), NV[0]);
    }
    // 黄金の光線
    for (const s of [-1, 1]) {
      part(() => {
        rect(s < 0 ? 17 : 34, 31, 18, 7, GD[1]);
      }, NV[0]);
      rect(s < 0 ? 17 : 34, 32, 18, 5, GD[2]);
      rect(s < 0 ? 17 : 34, 33, 18, 3, GD[3]);
      rect(s < 0 ? 17 : 34, 34, 18, 1, GD[4]);
      for (let k = 0; k < 18; k++) if ((k - Math.floor(t / 2) + 48) % 6 === 0) rect(34 + s * k, 33, 1, 3, W);
    }
    // 左右の菱形ノード
    for (const s of [-1, 1]) {
      const x = 34 + s * 19;
      const pop = t >= 20 && t < 25 ? 1 : 0;
      const r = 6 + pop;
      part(() => poly([[x, 34 - r - 1], [x + r, 34], [x, 34 + r + 1], [x - r, 34]], lit ? "#8ae8ff" : "#8a96c0"), NV[0]);
      const R = lit ? ["#1650b4", "#2486e8", "#4cc4ff", "#c0f4ff"] : fade ? ["#1a3478", "#2650a0", "#3a74c0", "#7ab0dc"] : ["#1c2456", "#2c3874", "#425296", "#6a7ab8"];
      poly([[x, 34 - r + 1], [x, 34], [x - r + 2, 34]], R[3]);
      poly([[x, 34 - r + 1], [x + r - 2, 34], [x, 34]], R[2]);
      poly([[x - r + 2, 34], [x, 34], [x, 34 + r - 1]], R[1]);
      poly([[x, 34], [x + r - 2, 34], [x, 34 + r - 1]], R[0]);
      rect(x - 2, 31, 2, 2, lit ? W : R[3]);
      if (lit) {
        const w = (t - 20) % 11;
        const q = r + 2 + Math.floor(w / 3);
        if (w < 8) for (const [a, b] of [[0, -1], [0, 1], [s, 0]]) rect(x + a * q, 34 + b * (q + 1), 2, 2, "#a8f0ff");
      }
    }
    // 走る光点
    if (t >= 8 && t < 21) {
      for (const s of [-1, 1]) {
        const x = 34 + s * Math.round(8 + 9 * travel);
        part(() => oval(x, 34, 3, 3, "#fff8c8"), GD[2]);
        rect(x - 1, 33, 3, 3, W);
        line(x - s * 4, 34, x - s * 7, 34, W);
      }
    }
    // 中央の金星
    const pulse = t < 8 ? Math.sin(t / 8 * Math.PI) : 0;
    const Ro = 9 + pulse * 1.5;
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? Ro * 0.48 : Ro;
      pts.push([34 + Math.cos(a) * r, 34 + Math.sin(a) * r]);
    }
    part(() => poly(pts, grad(26, 24, 42, 44, [GD[4], GD[3], GD[3], GD[2], GD[1]])), "#4a2806");
    for (let i = 0; i < 10; i += 2) line(34, 34, pts[i][0], pts[i][1], i < 5 ? GD[2] : GD[4]);
    part(() => oval(34, 34, 2.5, 2.5, pulse > 0.5 ? W : GD[4]), GD[1]);
    for (const a of [0.8, 2.35, 3.95, 5.5]) {
      const x = 34 + Math.cos(a) * 27.5, y = 34 + Math.sin(a) * 27.5;
      part(() => oval(x, y, 1.5, 1.5, "#5ad0ff"), GD[0]);
    }
    twinkle(t, 2, 28, 26);
    twinkle(t, 24, 46, 19, "#8ae8ff");
  };
})();

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_talent_branch_node_16bit;
}
]);
