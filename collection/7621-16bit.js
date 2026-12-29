window.pixelBatch("7621-16bit",[
function(){
const gravy_boat_porcelain_16bit = (() => {
  // 白磁のソースポット　12fps・48コマ
  const N = 74;
  const O = 3;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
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
    x += O; y += O;
    if (!v || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, g = edge ? 1 : 0;
    for (let y = by0 - g; y <= by1 + g; y++) {
      for (let x = bx0 - g; x <= bx1 + g; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (g && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }
  function steam(x, y, h, t, ph, drift = 0) {
    for (let k = 0; k < 2; k++) {
      const a = ((t + ph + k * 24) % 48) / 48;
      const len = Math.round(Math.sin(a * Math.PI) * 9);
      if (len < 2) continue;
      part(() => {
        for (let j = 0; j < len; j++) {
          const yy = y - a * h - j + 3;
          const xx = x + Math.sin(j * 0.75 - a * 12 + ph) * 1.7 + drift * a;
          rect(Math.round(xx), Math.round(yy), j > 1 && j < len - 2 ? 2 : 1, 1, j > len / 2 ? W : "#e4e9ff");
        }
      }, "#8893b6");
    }
  }

  const WHITE = ["#8a86ac", "#b4b2ce", "#d8d8ea", "#f0eff4", "#fffefd"];
  const GOLD = ["#7a4a08", "#b47c10", "#e4ae28", "#ffdc60", "#fff6b0"];
  const SAUCE = ["#3a1408", "#5c240c", "#843a12", "#ac5a1c", "#d88a38"];
  const art = (t) => {
    part(() => oval(34, 54, 30, 8, tube(2, 66, WHITE)));
    part(() => oval(34, 53, 27, 6, (x, y) => y < 50 ? "#b4b2ce" : y < 55 ? "#d8d8ea" : "#f0eff4"), "#e4ae28");
    arc(34, 54, 29, 7, 0.2, 2.9, "#ffdc60");
    part(() => oval(35, 54, 14, 3, "#b4b2ce"), null);
    part(() => {
      arc(54, 37, 8, 9, -1.9, 1.9, "#f0eff4", 4);
    }, "#4a3a5c");
    arc(54, 37, 9, 10, -1.3, 0.9, "#ffdc60");
    part(() => poly([[24, 49], [44, 49], [47, 55], [21, 55]], tube(19, 50, WHITE)), "#4a3a5c");
    line(22, 54, 46, 54, "#e4ae28");
    part(() => poly([[3, 25], [10, 27], [19, 31], [34, 33], [46, 31], [57, 28], [56, 36], [51, 44], [43, 50], [26, 50], [18, 45], [13, 36], [6, 29]], ball(30, 36, 30, 20, WHITE)), "#4a3a5c");
    part(() => poly([[7, 26], [17, 25], [30, 25], [44, 24], [55, 27], [46, 30], [34, 32], [19, 30]], "#d8d8ea"), "#b47c10");
    part(() => poly([[13, 27], [20, 26], [34, 26], [44, 26], [51, 27], [43, 30], [32, 31], [21, 29]], (x, y) => pick(SAUCE, 0.3 + (y - 26) * 0.12 + Math.sin(x * 0.35 - t / 48 * Math.PI * 4) * 0.2, x, y, 0.5)), "#3a1408");
    const g = Math.round(wave(t, 48) * 4);
    line(22 + g, 28, 29 + g, 28, "#ffc878"); px(31 + g, 29, "#ffc878");
    path([[3, 25], [10, 27], [19, 31], [34, 33], [46, 31], [57, 28]], "#e4ae28", 2);
    path([[3, 24], [10, 26], [19, 30]], "#fff6b0");
    path([[7, 26], [17, 24], [30, 24], [44, 23], [55, 27]], "#ffdc60");
    for (const x of [24, 34, 44]) {
      px(x, 39, "#e4ae28"); px(x - 1, 40, "#e4ae28"); px(x + 1, 40, "#e4ae28"); px(x, 41, "#e4ae28"); px(x, 40, "#2c78e0");
    }
    path([[24, 40], [29, 42], [34, 40], [39, 42], [44, 40]], "#8a86ac");
    path([[14, 34], [18, 41], [23, 45]], W, 2);
    steam(21, 21, 16, t, 0, -3);
    steam(35, 20, 17, t, 11);
    steam(47, 21, 14, t, 27, 3);
    const k = (t + 12) % 48;
    if (k < 8) spark(46, 37, k < 4 ? k : 7 - k, W, "#b47c10");
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gravy_boat_porcelain_16bit;
},
function(){
const fx_rainbow_meteor_drop_16bit = (() => {
  // 七色の流星撃　12fps・48コマ
  const N = 76;
  const O = 4;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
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
    x += O; y += O;
    if (!v || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, g = edge ? 1 : 0;
    for (let y = by0 - g; y <= by1 + g; y++) {
      for (let x = bx0 - g; x <= bx1 + g; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (g && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }

  const COL = [
    ["#8c1430", "#e83440", "#ff8a70"],
    ["#a86008", "#fcb414", "#ffe878"],
    ["#0e6a40", "#2cc05c", "#a0fca0"],
    ["#14489c", "#2c90ee", "#98dcff"],
    ["#4a1c88", "#9448dc", "#d8a4ff"]
  ];
  const FROM = [[10, 22], [16, 11], [35, 9], [52, 12], [58, 24]];
  const ORDER = [0, 3, 1, 4, 2];
  function star(cx, cy, r, a, c, edge) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const b = a + i * Math.PI / 5, q = (i & 1) ? r * 0.48 : r;
      pts.push([cx + Math.cos(b) * q, cy + Math.sin(b) * q]);
    }
    part(() => poly(pts, c), edge);
  }
  const art = (t) => {
    let flash = 0;
    for (let n = 0; n < 5; n++) { const u = (t - n * 48 / 5 + 96) % 48; if (u >= 34 && u < 40) flash = 1; }
    part(() => oval(34, 52, 25, 8, "#59407c"), K);
    oval(34, 52, 22, 6, "#2c1c48");
    arc(34, 52, 17 + flash * 2, 4 + flash, 0, Math.PI * 2, flash ? "#fffefd" : "#b894f0");
    arc(34, 52, 9, 2, 0, Math.PI * 2, "#8c64c8");
    for (let n = 0; n < 5; n++) {
      const i = ORDER[n], u = (t - n * 48 / 5 + 96) % 48, c = COL[i];
      const fx = FROM[i][0], fy = FROM[i][1], tx = 34 + (i - 2) * 3, ty = 49;
      if (u < 36) {
        const k = u / 36, e = k * (0.45 + 0.55 * k);
        const x = fx + (tx - fx) * e, y = fy + (ty - fy) * e;
        const dx = tx - fx, dy = ty - fy, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
        const len = 10 + k * 13;
        part(() => {
          poly([[x - uy * 4.5, y + ux * 4.5], [x - ux * len, y - uy * len], [x + uy * 4.5, y - ux * 4.5]], c[1]);
          line(x, y, x - ux * len * 0.65, y - uy * len * 0.65, c[2]);
        }, c[0]);
        star(x, y, 6.5, u * 0.26, c[2], c[0]);
        oval(x, y, 1.5, 1.5, W);
        px(x - ux * (len + 3), y - uy * (len + 3), c[1]); px(x - ux * (len + 6), y - uy * (len + 6), c[2]);
      } else {
        const k = (u - 36) / 12, r = 5 + k * 20;
        if (k < 0.45) star(tx, ty, 11 - k * 12, -Math.PI / 2, W, c[1]);
        part(() => {
          for (let q = 0; q < 8; q++) {
            const a = q * Math.PI / 4 + i;
            const x = tx + Math.cos(a) * r, y = ty + Math.sin(a) * r * 0.45 - Math.sin(k * Math.PI) * 6;
            rect(x, y, k < 0.6 ? 2 : 1, k < 0.6 ? 2 : 1, q & 1 ? c[2] : W);
          }
        }, k < 0.7 ? c[0] : null);
        if (k < 0.7) part(() => arc(tx, ty + 1, r, r * 0.34, 0, Math.PI * 2, W), c[1]);
      }
    }
    for (const [x, y, k] of [[8, 40, 4], [59, 39, 20], [24, 20, 30], [46, 24, 42]]) {
      const g = (t + k) % 24;
      if (g < 8) spark(x, y, g < 4 ? (g >> 1) + 1 : (7 - g >> 1) + 1, W, "#59407c");
    }
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_rainbow_meteor_drop_16bit;
},
function(){
const ui_web_focus_blur_lens_16bit = (() => {
  // 焦点合わせUI　12fps・48コマ
  const N = 68;
  const O = 0;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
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
    x += O; y += O;
    if (!v || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, g = edge ? 1 : 0;
    for (let y = by0 - g; y <= by1 + g; y++) {
      for (let x = bx0 - g; x <= bx1 + g; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (g && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }

  const BLUE = ["#14348c", "#1c58d0", "#3088f4", "#70c0ff"];
  function bracket(x, y, sx, sy) {
    part(() => {
      for (let i = 0; i < 15; i++) for (let j = 0; j < 5; j++) {
        if (i < 1 && j < 1) continue;
        const c = j === 0 ? BLUE[3] : j >= 3 ? BLUE[1] : BLUE[2];
        px(x + sx * i, y + sy * j, c);
        px(x + sx * j, y + sy * i, c);
      }
    }, "#0c1844");
    px(x + sx * 2, y + sy * 2, W);
  }
  const art = (t) => {
    const s = pulse(t, 8, 18, 34, 44);
    const snap = t >= 18 && t < 34;
    const g = Math.round(s * 6);
    const blobs = [[14, 24, 7, "#e8a0b8", "#c884ac"], [53, 20, 6, "#e8d490", "#ccae7c"], [52, 48, 8, "#98c8b0", "#7ca4a0"], [16, 47, 6, "#a8b4e8", "#8c94c8"], [34, 9, 4, "#c0a8e0", "#a08cc4"], [33, 59, 4, "#a8d0e8", "#88acc8"]];
    for (const [x, y, r, a, b] of blobs) {
      for (let j = -r - 2; j <= r + 2; j++) for (let i = -r - 2; i <= r + 2; i++) {
        const d = Math.hypot(i, j);
        if (d <= r - 2) px(x + i, y + j, (d < r - 4 || ((i + j) & 1)) ? a : b);
        else if (d <= r + 1.5 && !((x + i + y + j) & 1)) px(x + i, y + j, b);
      }
    }
    part(() => oval(34, 34, 18, 18, ball(34, 34, 20, 20, ["#3a3c62", "#62668a", "#a9b0cc", "#e4eafc"])), "#140f28");
    part(() => oval(34, 34, 15, 15, "#1c1a38"), "#0c0a1c");
    for (let k = 0; k < 24; k++) {
      const a = k * Math.PI / 12 + s * 0.8;
      px(34 + Math.cos(a) * 16.5, 34 + Math.sin(a) * 16.5, "#2c2a4c");
    }
    part(() => oval(34, 34, 13, 13, (x, y) => {
      if (Math.hypot(x - 41, y - 28) < 3.2) return "#ffe45c";
      const far = 36 + Math.abs(x - 30) * 0.8 - 6, near = 40 + Math.abs(x - 40) * 0.7 - 3;
      if (y >= near) return y === Math.ceil(near) ? "#60d478" : x < 40 ? "#24a85c" : "#14784a";
      if (y >= far) return y < far + 3 && Math.abs(x - 30) < 4 ? "#fffefd" : x < 30 ? "#5a7cc0" : "#3a5494";
      return pick(["#4ea4ee", "#78c4f8", "#b0e4ff"], (y - 21) / 18, x, y, 1);
    }), "#62668a");
    if (!snap) {
      for (let y = 21; y <= 47; y++) for (let x = 21; x <= 47; x++) {
        const i = (y + O) * N + x + O;
        if ((x + y) % 2 === 0 && Math.hypot(x - 34, y - 34) < 13 && s < 0.5) main[i] = main[i - 2];
      }
    }
    arc(34, 34, 11, 11, 3.5, 4.4, W, 2);
    px(39, 44, W); px(40, 43, W);
    part(() => oval(34, 34, 3, 3, snap ? "#2ce060" : "#e4eafc"), "#0c1844");
    oval(34, 34, 1, 1, snap ? "#d0ffc0" : "#3088f4");
    if (snap) {
      part(() => arc(34, 34, 6, 6, 0, Math.PI * 2, "#60fc80"), "#0e6a30");
      const k = t - 18;
      if (k < 12) spark(34, 34, [2, 3, 5, 7, 8, 7, 6, 5, 4, 3, 2, 1][k], "#d0ffc0", "#14843c");
    }
    bracket(5 + g, 5 + g, 1, 1);
    bracket(62 - g, 5 + g, -1, 1);
    bracket(5 + g, 62 - g, 1, -1);
    bracket(62 - g, 62 - g, -1, -1);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_web_focus_blur_lens_16bit;
},
function(){
const magnetic_sand_hourglass_toy_16bit = (() => {
  // 磁気の砂鉄時計　12fps・48コマ
  const N = 68;
  const O = 0;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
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
    x += O; y += O;
    if (!v || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, g = edge ? 1 : 0;
    for (let y = by0 - g; y <= by1 + g; y++) {
      for (let x = bx0 - g; x <= bx1 + g; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (g && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  function htube(y0, y1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.2)), x, y, d);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }

  const WOOD = ["#4e2414", "#77391a", "#a35624", "#c87a32", "#e6a24e", "#f8cc7c"];
  const SAND = ["#0c0a14", "#1c1a2c", "#343248", "#5c5a78", "#a4a4c4"];
  const half = (y) => {
    if (y < 14) return 10 + (y - 9) * 1.4;
    if (y < 27) return y < 21 ? 17 : 17 - (y - 20) * 2.2;
    if (y < 33) return 3;
    if (y < 39) return 3 + (y - 32) * 2.6;
    return y < 48 ? 20 : 20 - (y - 47) * 1.5;
  };
  const art = (t) => {
    const grow = 0.5 - 0.5 * Math.cos(t / 48 * Math.PI * 2);
    part(() => rect(13, 4, 43, 5, htube(3, 10, WOOD)));
    for (const x of [13, 54]) part(() => rect(x, 9, 2, 43, tube(x - 1, x + 3, WOOD)));
    part(() => {
      for (let y = 10; y <= 50; y++) {
        const w = Math.round(half(y));
        for (let x = 34 - w; x <= 34 + w; x++) px(x, y, x < 34 - w + 2 ? "#eefaff" : x > 34 + w - 3 ? "#8cb4d8" : "#cce6f6");
      }
    }, "#3a5c8c");
    const lv = 17 + Math.round(t / 48 * 2);
    for (let y = lv; y <= 29; y++) {
      const w = Math.round(half(y)) - 2;
      for (let x = 34 - w; x <= 34 + w; x++) {
        if (y === lv && Math.abs(x - 34) < 4) continue;
        px(x, y, pick(SAND, 0.42 - (x - 34) * 0.012 + (((x * 5 + y * 3) % 7) === 0 ? 0.4 : 0), x, y, 0.4));
      }
    }
    for (let y = 30; y <= 45; y++) {
      px(34, y, "#1c1a2c");
      if ((y - t + 48) % 4 < 2) px(33, y, "#343248");
      if ((y - t * 2 + 96) % 6 === 0) px(35, y, "#5c5a78");
    }
    part(() => {
      poly([[16, 51], [20, 47], [28, 45], [34, 43], [40, 45], [48, 47], [52, 51]], tube(14, 54, SAND));
      const spikes = [[19, -1.0, 7], [23, -0.65, 10], [28, -0.32, 13], [34, 0, 15], [40, 0.32, 13], [45, 0.65, 10], [49, 1.0, 7]];
      spikes.forEach(([x, lean, len], i) => {
        const h = len * (0.45 + 0.55 * grow) + wave(t, 12, i * 1.7);
        const a = lean * 0.8 + wave(t, 24, i) * 0.12;
        const by = 48 - (15 - Math.abs(x - 34)) * 0.2;
        const tx = x + Math.sin(a) * h, ty = by - Math.cos(a) * h;
        poly([[x - 3, by + 1], [tx, ty], [x + 3, by + 1]], "#1c1a2c");
        line(x - 2, by, tx, ty, "#5c5a78");
        px(tx, ty, "#a4a4c4");
      });
    }, "#05040c");
    for (let i = 0; i < 6; i++) {
      const u = ((t + i * 8) % 48) / 48;
      px(34 + Math.sin(i * 2.3) * u * 16, 36 + u * 8, "#1c1a2c");
    }
    line(19, 15, 19, 23, W, 2); px(20, 12, W); path([[18, 40], [17, 44], [18, 47]], W);
    line(48, 39, 50, 42, W);
    part(() => rect(11, 51, 47, 4, htube(50, 57, WOOD)));
    part(() => rect(8, 55, 53, 8, tube(4, 65, WOOD)));
    line(9, 56, 59, 56, "#f8cc7c");
    part(() => rect(27, 57, 7, 4, htube(56, 62, ["#8a1430", "#c42c44", "#ee5460", "#ff9a94"])), "#3a1610");
    part(() => rect(35, 57, 7, 4, htube(56, 62, ["#4a4a68", "#8d94b4", "#d4daf0", "#fffefd"])), "#3a1610");
    for (const x of [13, 54]) rect(x, 58, 2, 2, "#ffd24a");
    const g = (t + 30) % 48;
    if (g < 8) spark(48, 14, g < 4 ? g : 7 - g, W, "#3a5c8c");
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return magnetic_sand_hourglass_toy_16bit;
},
function(){
const snowshoe_racing_pair_16bit = (() => {
  // 競技用スノーシュー　12fps・48コマ
  const N = 74;
  const O = 3;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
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
    x += O; y += O;
    if (!v || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, g = edge ? 1 : 0;
    for (let y = by0 - g; y <= by1 + g; y++) {
      for (let x = bx0 - g; x <= bx1 + g; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (g && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const ORG = ["#7a2404", "#b84408", "#ee6a0c", "#ff962c", "#ffc868"];
  const DECK = ["#140f20", "#241e34", "#38304c", "#564c6e"];
  const STEEL = ["#4a4a68", "#8d94b4", "#d4daf0", "#fffefd"];
  function shoe(cx, cy, a, t) {
    const c = Math.cos(a), s = Math.sin(a);
    const q = (u, v) => [cx + u * c - v * s, cy + u * s + v * c];
    const outline = (k, w) => [[0, -24], [6, -22], [9.5, -15], [10, -4], [8, 8], [4, 18], [0, 23], [-4, 18], [-8, 8], [-10, -4], [-9.5, -15], [-6, -22]].map(([x, y]) => q(x * k, y * w));
    for (const k of [-1, 1]) {
      for (const v of [-9, 2]) part(() => poly([q(k * 9, v - 2), q(k * 13, v + 1), q(k * 9, v + 2)], "#d4daf0"));
    }
    part(() => poly(outline(1, 1), (x, y) => {
      const u = (x - cx) * c + (y - cy) * s, v = -(x - cx) * s + (y - cy) * c;
      return pick(ORG, 0.62 - u * 0.035 - v * 0.008, x, y, 0.5);
    }), "#2a0c04");
    part(() => poly(outline(0.68, 0.82), (x, y) => {
      const u = (x - cx) * c + (y - cy) * s;
      return pick(DECK, 0.55 - u * 0.04 + (((x + y) % 4) === 0 ? 0.22 : 0), x, y, 0.3);
    }), "#7a2404");
    for (const v of [-13, 11]) {
      const l = q(-7, v), r = q(7, v);
      line(l[0], l[1], r[0], r[1], "#8d94b4");
    }
    part(() => poly([q(-5, -9), q(5, -9), q(4, 6), q(-4, 6)], "#ee6a0c"), "#140f20");
    for (const v of [-6, -1, 4]) {
      const l = q(-6, v), r = q(6, v);
      part(() => line(l[0], l[1], r[0], r[1], "#d4daf0"), "#241e34");
      const b = q(0, v);
      px(b[0], b[1], "#ffe466");
    }
    const h = q(0, 12);
    part(() => oval(h[0], h[1], 2.5, 2.5, ball(h[0], h[1], 3, 3, STEEL, 0)), "#140f20");
    const e = q(-5, -18), f = q(1, -21);
    line(e[0], e[1], f[0], f[1], "#fff0c0");
  }
  const art = (t) => {
    const w = wave(t, 24);
    for (const [cx, k] of [[18, 1], [49, -1]]) {
      const lift = Math.max(0, w * k);
      part(() => oval(cx, 56, 13 - lift * 4, 4 - lift, "#b8d4f4"), "#6a8cc0");
      oval(cx - 2, 55, 7 - lift * 3, 2, "#e4f2ff");
    }
    for (const [cx, k, a] of [[18, 1, -0.2], [49, -1, 0.2]]) {
      const lift = Math.max(0, w * k);
      shoe(cx, 32 - Math.round(lift * 5) + 1, a - k * lift * 0.08, t);
    }
    for (const [cx, k, ph] of [[18, 1, 12], [49, -1, 0]]) {
      const u = (t + ph) % 24;
      if (u < 12) {
        const f = u / 12;
        for (let i = 0; i < 7; i++) {
          const a = Math.PI + 0.1 + i * (Math.PI - 0.2) / 6;
          const d = 5 + f * (9 + (i % 3) * 2);
          const x = cx + Math.cos(a) * d, y = 56 + Math.sin(a) * d * 0.55 + f * f * 5;
          const r = (1 - f) * (i % 2 ? 2.2 : 1.4);
          part(() => oval(x, y, r, r, i % 2 ? "#fffefd" : "#dcecff"), "#6a8cc0");
        }
      }
    }
    for (const [x, ph] of [[7, 0], [33, 17], [61, 31], [25, 40]]) {
      const u = ((t + ph) % 48) / 48;
      const y = 5 + u * 14;
      px(x, y, "#dcecff"); px(x - 1, y, "#8cacd8"); px(x + 1, y, "#8cacd8"); px(x, y - 1, "#8cacd8"); px(x, y + 1, "#8cacd8");
    }
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return snowshoe_racing_pair_16bit;
},
function(){
const striped_boatneck_shirt_16bit = (() => {
  const N = 72, OX = 0, OY = 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), cache = {};
  let cur = main;

  function rgb(h) {
    if (cache[h]) return cache[h];
    const n = parseInt(h.slice(1), 16);
    return (cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + OX, Y = y + OY;
    if (X < 2 || Y < 2 || X > N - 3 || Y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[Y * N + X] = rgb(v);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]]);
    }
    return p;
  }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp; draw(); cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return (x) => pick(ramp, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15));
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    });
  }
  function twinkle(t, at, x, y, c) {
    const d = (t - at + 48) % 48;
    if (d < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][d], c);
  }

  function art(t) {
  const sway = wave(t, 48) * 2.4, flap = wave(t, 24, -1);
  const white = ["#aab6d4", "#d5ddef", "#f3f6fd", "#ffffff"], navy = ["#141c42", "#22336a", "#33508f", "#4668ad"];
  const cloth = (shade) => (x, y) => {
    const dy = Math.round(wave(t, 24, -x / 7) * Math.max(0, y - 24) / 24);
    const l = Math.max(0, Math.min(3, shade(x, y)));
    return ((y + dy + 60) % 7) < 3 && y > 19 ? navy[l] : white[l];
  };
  for (const s of [-1, 1]) {
    const m = (x) => 34 + s * x, k = s * sway * 0.6 + sway * 0.5;
    part(() => {
      poly([[m(13), 12], [m(20), 16], [m(25) + k * 0.5, 30], [m(29) + k, 47 + flap * s], [m(20) + k, 50 + flap * s], [m(16) + k * 0.5, 34], [m(11), 26]],
        cloth((x, y) => (s < 0 ? 3 : 1) - (Math.abs(x - 34) < 17 && y > 22 ? 1 : 0)));
    });
    part(() => poly([[m(29) + k, 47 + flap * s], [m(20) + k, 50 + flap * s], [m(20) + k, 54 + flap * s], [m(28) + k, 52 + flap * s]], s < 0 ? "#f3f6fd" : "#d5ddef"));
  }
  const hem = [];
  for (let i = 0; i <= 8; i++) hem.push([50 - i * 4 + sway, 57 + Math.round(wave(t, 24, i * 0.9) * 1.6)]);
  part(() => {
    poly([[21, 12], [25, 10], [27, 13], [31, 15], [37, 15], [41, 13], [43, 10], [47, 12], [47, 24], [46, 40], ...hem, [22, 40], [21, 24]],
      cloth((x, y) => x > 43 + wave(y, 30) * 2 ? 1 : x < 26 ? 3 : (y > 30 && Math.abs(x - 30 - (y - 30) * 0.35) < 1.5) ? 1 : 2));
  });
  path([[26, 11], [28, 13], [31, 15], [37, 15], [40, 13], [42, 11]], "#8e9cc4");
  path([[27, 13], [31, 16], [37, 16], [41, 13]], "#ffffff");
  path(hem.map((p) => [p[0], p[1] - 2]), "#aab6d4");
  path([[21, 22], [23, 27]], K); path([[47, 22], [45, 27]], K);
  twinkle(t, 6, 56, 10, "#8fdcff");
  twinkle(t, 30, 10, 56, "#8fdcff");
}

  return function(frame = 0) {
    main.fill(0); cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return striped_boatneck_shirt_16bit;
},
function(){
const guarana_berry_soda_16bit = (() => {
  const N = 69, OX = -4, OY = 1, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), cache = {};
  let cur = main;

  function rgb(h) {
    if (cache[h]) return cache[h];
    const n = parseInt(h.slice(1), 16);
    return (cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + OX, Y = y + OY;
    if (X < 2 || Y < 2 || X > N - 3 || Y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[Y * N + X] = rgb(v);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]]);
    }
    return p;
  }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp; draw(); cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return (x) => pick(ramp, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15));
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    });
  }
  function twinkle(t, at, x, y, c) {
    const d = (t - at + 48) % 48;
    if (d < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][d], c);
  }

  function art(t) {
  part(() => poly([[13, 16], [45, 16], [41, 61], [17, 61]], "#bfe4f2"));
  poly([[16, 22], [42, 22], [39, 56], [19, 56]], (x, y) => pick(["#9a4a0c", "#c96f10", "#eb9a18", "#ffc233", "#ffdd66"], 0.92 - (x - 16) / 40 - (y - 22) / 90));
  part(() => poly([[20, 24], [28, 22], [30, 30], [22, 32]], "#ffe59a"), "#c96f10");
  part(() => poly([[30, 32], [38, 30], [39, 38], [32, 40]], "#ffd25c"), "#b4610c");
  path([[22, 25], [26, 24]], "#ffffff"); path([[32, 33], [36, 32]], "#fff4c8");
  for (let i = 0; i < 9; i++) {
    const k = (t + i * 11) % 24, x = 20 + (i * 7) % 19 + Math.round(wave(t, 12, i)), y = 53 - k * 1.3;
    if (i % 3 === 0) { oval(x, y, 1.6, 1.6, "#fff0b0"); px(x, y, "#eb9a18"); px(x - 1, y - 1, "#ffffff"); }
    else { px(x, y, "#fff6cc"); px(x, y + 1, "#ffc233"); }
  }
  for (let x = 16; x <= 42; x++) {
    const y = 21 + Math.round(wave(t, 16, x * 0.6));
    px(x, y, "#fff8d8"); px(x, y + 1, "#ffe59a");
  }
  path([[17, 25], [20, 52]], "#ffffff", 2); path([[21, 55], [21, 57]], "#ffffff");
  rect(19, 58, 21, 2, "#8cc4dc");
  path([[13, 16], [45, 16]], "#ffffff");
  for (let i = 0; i < 5; i++) {
    const k = (t + i * 9) % 24, x = 18 + i * 5 + (i % 2), y = 14 - k * 0.45;
    if (k < 16) part(() => oval(x, y, k < 8 ? 1 : 1.6, k < 8 ? 1 : 1.6, "#ffe59a"), "#c96f10");
    else if (k < 20) { px(x - 2, y, "#eb9a18"); px(x + 2, y, "#eb9a18"); px(x, y - 2, "#eb9a18"); }
  }
  const fruit = (x, y, r) => {
    part(() => oval(x, y, r, r, ball(x, y, r, r, ["#8c1428", "#c4202c", "#ee3b2c", "#ff8055"])));
    part(() => oval(x - 0.5, y + 1, r - 2.6, r - 2.8, ball(x, y, r - 2, r - 2, ["#cfc4c0", "#efe8e0", "#ffffff"])), "#8c1428");
    oval(x - 0.5, y + 1, r - 4.4, r - 4.4, "#1c1018"); px(x - 1, y, "#ffffff");
    part(() => poly([[x - r, y], [x - r + 2, y - r + 2], [x, y - r], [x + r - 2, y - r + 2], [x + r, y], [x + 3, y - 1], [x, y - r + 4], [x - 4, y]], (xx) => xx < x - 1 ? "#ff8055" : xx < x + 3 ? "#ee3b2c" : "#c4202c"), "#8c1428");
  };
  part(() => poly([[49, 16], [55, 6], [62, 7], [58, 15]], (x, y) => y < 16 - (x - 49) * 0.7 ? "#63b846" : "#2e8236"));
  path([[50, 16], [60, 8]], "#1d5c2c"); path([[44, 17], [52, 19], [55, 30]], "#6a3c1c", 2);
  fruit(46, 20, 7); fruit(56, 29, 6);
  fruit(50, 54, 8);
  twinkle(t, 14, 57, 44);
}

  return function(frame = 0) {
    main.fill(0); cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return guarana_berry_soda_16bit;
},
function(){
const beaded_curtain_arch_16bit = (() => {
  const N = 72, OX = 2, OY = 1, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), cache = {};
  let cur = main;

  function rgb(h) {
    if (cache[h]) return cache[h];
    const n = parseInt(h.slice(1), 16);
    return (cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + OX, Y = y + OY;
    if (X < 2 || Y < 2 || X > N - 3 || Y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[Y * N + X] = rgb(v);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]]);
    }
    return p;
  }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp; draw(); cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return (x) => pick(ramp, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15));
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    });
  }
  function twinkle(t, at, x, y, c) {
    const d = (t - at + 48) % 48;
    if (d < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][d], c);
  }

  function art(t) {
  const ramps = [["#8c1430", "#d82838", "#ff6a58"], ["#a04408", "#ee7a14", "#ffb04c"], ["#a87400", "#f4c018", "#ffe870"], ["#146834", "#2ea848", "#7ce070"], ["#183c94", "#2a6ce0", "#6cb4ff"]];
  for (let i = 0; i < 9; i++) {
    const x = 10 + i * 6, d = Math.abs(i - 4);
    const count = [3, 3, 5, 7, 9][d];
    const sw = (j) => wave(t, 24, -i * 0.75 - j * 0.25) * (j / 9) * 2.4;
    const beads = [];
    for (let j = 0; j < count; j++) beads.push([Math.round(x + sw(j + 1)), 17 + j * 5]);
    path([[x, 11], ...beads], "#8a6a50");
    for (let j = 0; j < count; j++) {
      const bx = beads[j][0], by = beads[j][1], r = ramps[(i + j) % 5];
      part(() => oval(bx, by, 2, 2, ball(bx, by, 2.6, 2.6, r)));
      px(bx - 1, by - 1, "#ffffff");
    }
    const e = beads[count - 1];
    part(() => poly([[e[0], e[1] + 3], [e[0] + 2, e[1] + 6], [e[0] - 2, e[1] + 6]], "#c89058"));
  }
  part(() => rect(6, 7, 56, 6, (x, y) => y < 9 ? "#d99a55" : y < 11 ? "#a8642c" : "#73401c"));
  for (let x = 11; x < 58; x += 9) path([[x, 10], [x + 4, 10]], "#73401c");
  part(() => oval(6, 10, 3, 4, ball(6, 10, 3, 4, ["#73401c", "#b87434", "#f0bc74"])));
  part(() => oval(61, 10, 3, 4, ball(61, 10, 3, 4, ["#73401c", "#b87434", "#f0bc74"])));
  twinkle(t, 10, 15, 24, "#ffffff");
  twinkle(t, 34, 53, 32, "#ffffff");
}

  return function(frame = 0) {
    main.fill(0); cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return beaded_curtain_arch_16bit;
},
function(){
const quilt_batting_roll_16bit = (() => {
  const N = 71, OX = 0, OY = 1, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), cache = {};
  let cur = main;

  function rgb(h) {
    if (cache[h]) return cache[h];
    const n = parseInt(h.slice(1), 16);
    return (cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + OX, Y = y + OY;
    if (X < 2 || Y < 2 || X > N - 3 || Y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[Y * N + X] = rgb(v);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]]);
    }
    return p;
  }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp; draw(); cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return (x) => pick(ramp, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15));
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    });
  }
  function twinkle(t, at, x, y, c) {
    const d = (t - at + 48) % 48;
    if (d < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][d], c);
  }

  function art(t) {
  const b = wave(t, 24) * 1.1, fl = wave(t, 24, 1.6);
  const fluff = ["#98a4c4", "#bfc9e0", "#e2e8f4", "#f6f8fd", "#ffffff"];
  part(() => {
    const edge = [];
    for (let i = 0; i <= 10; i++) edge.push([61 - i * 5, 56 + Math.round(wave(t, 24, i * 1.3) * 1.2) + (i % 2)]);
    poly([[18, 38], [54, 38], [62, 52 + fl], ...edge, [8, 50 - fl]], (x, y) => pick(fluff, 0.95 - (y - 38) / 40 - (x > 50 ? 0.2 : 0)));
  }, "#4a4668");
  for (let i = 0; i < 16; i++) px(12 + (i * 13) % 45, 47 + (i * 5) % 8, i % 2 ? "#ffffff" : "#a9b4d2");
  part(() => {
    const top = [], bot = [];
    for (let i = 0; i <= 8; i++) {
      top.push([17 + i * 5, 15 - b - (i % 2) * 1.5]);
      bot.push([57 - i * 5, 45 + (i % 2) * 1.2]);
    }
    poly([...top, [62, 20 - b], [63, 30], [62, 40], ...bot], (x, y) => pick(fluff, 0.98 - (y - 12) / 37 + wave(x + y, 11) * 0.06));
  }, "#4a4668");
  for (const y of [21, 29, 37]) path(bez([24, y], [42, y + 4], [60, y - 1]), "#aab5d4");
  for (const y of [20, 28]) path(bez([26, y], [40, y + 3], [52, y]), "#ffffff");
  part(() => rect(38, 14 - b, 8, 33 + b, (x, y) => x < 40 ? "#8fe0d0" : x < 44 ? "#3cb4ac" : "#22807c"));
  rect(40, 26, 4, 8, "#fff2c8"); px(41, 29, "#e06070"); px(42, 30, "#e06070");
  part(() => oval(17, 30, 10, 15 + b, ball(17, 30, 12, 17, fluff)), "#4a4668");
  const spiral = [];
  for (let i = 0; i <= 90; i++) {
    const a = i * 0.21, r = 0.95 - i / 108;
    spiral.push([17 + Math.cos(a) * 9 * r, 30 + Math.sin(a) * (14 + b) * r]);
  }
  path(spiral, "#8f9cc0");
  path([[52, 17 - b], [57, 6]], "#9aa0b8"); px(52, 16 - b, "#e8ecf4");
  part(() => oval(58, 6, 2.5, 2.5, ball(58, 6, 2.5, 2.5, ["#a01830", "#e8384c", "#ff96a0"])));
  twinkle(t, 4, 9, 11, "#c8e8ff");
  twinkle(t, 28, 59, 61, "#c8e8ff");
}

  return function(frame = 0) {
    main.fill(0); cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return quilt_batting_roll_16bit;
},
function(){
const kokyu_bowed_lute_16bit = (() => {
  const N = 75, OX = 2, OY = 4, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), cache = {};
  let cur = main;

  function rgb(h) {
    if (cache[h]) return cache[h];
    const n = parseInt(h.slice(1), 16);
    return (cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + OX, Y = y + OY;
    if (X < 2 || Y < 2 || X > N - 3 || Y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[Y * N + X] = rgb(v);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]]);
    }
    return p;
  }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp; draw(); cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return (x) => pick(ramp, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15));
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    });
  }
  function twinkle(t, at, x, y, c) {
    const d = (t - at + 48) % 48;
    if (d < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][d], c);
  }

  function art(t) {
  const bx = Math.round(wave(t, 24) * 5);
  part(() => rect(33, 56, 3, 8, tube(33, 35, ["#6a6a80", "#aab0c4", "#eef0f8"])));
  part(() => rect(32, 6, 5, 34, (x) => x === 33 ? "#6a5064" : x < 35 ? "#3c2434" : "#1c0e1a"));
  part(() => poly([[32, 9], [31, 4], [35, 2], [40, 4], [38, 7], [37, 9]], "#3c2434"));
  path([[33, 4], [37, 4]], "#8a6a80");
  for (const [y, s] of [[10, -1], [15, 1], [20, -1]]) {
    part(() => {
      poly([[34 + s * 2, y], [34 + s * 9, y - 2], [34 + s * 9, y + 3], [34 + s * 2, y + 2]], (x, yy) => yy < y + 1 ? "#8a5838" : "#5a3020");
    });
    rect(34 + s * 10 - 1, y - 1, 2, 3, "#f0e4c8");
  }
  part(() => poly([[20, 34], [48, 34], [50, 37], [50, 56], [47, 58], [21, 58], [18, 56], [18, 37]], (x, y) => x < 22 || y < 37 ? "#b4763c" : x > 46 || y > 55 ? "#5c2c14" : "#8c4a20"));
  part(() => rect(22, 38, 25, 17, (x, y) => pick(["#d8ccb8", "#efe6d4", "#fbf6ea", "#ffffff"], 1 - (x - 22) / 40 - (y - 38) / 36)), "#4a2414");
  for (const [x, y] of [[20, 36], [47, 36], [20, 55], [47, 55]]) rect(x, y, 2, 2, "#ffcf6a");
  part(() => rect(30, 49, 9, 2, "#d8a058"));
  for (let i = -1; i <= 1; i++) {
    const v = (t + i) % 2 ? 1 : -1, amp = Math.abs(wave(t, 24, Math.PI / 2)) > 0.4 ? v : 0;
    path([[34 + i, 11], [34 + i * 2 + amp, 30], [34 + i * 2, 49], [34, 58]], i ? "#f4e0a0" : "#ffffff");
  }
  part(() => path(bez([8 + bx, 50], [32 + bx, 44], [60 + bx, 45]), "#a85828", 2));
  part(() => line(9 + bx, 53, 59 + bx, 48, "#fff8e8"));
  part(() => rect(56 + bx, 45, 4, 5, "#3c2434"));
  rect(57 + bx, 46, 2, 1, "#ffcf6a");
  part(() => path([[8 + bx, 50], [9 + bx, 53]], "#e8b850", 2));
  for (let i = 0; i < 2; i++) {
    const k = (t + i * 24) % 48;
    if (k < 30) {
      const nx = i ? 56 - k * 0.08 : 13 + Math.round(wave(k, 16) * 2), ny = 33 - k * 0.7;
      part(() => { oval(nx, ny, 2, 1.5, "#ffd23c"); line(nx + 2, ny, nx + 2, ny - 6, "#ffd23c"); line(nx + 2, ny - 6, nx + 4, ny - 4, "#ffd23c"); });
    }
  }
}

  return function(frame = 0) {
    main.fill(0); cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return kokyu_bowed_lute_16bit;
}
]);
