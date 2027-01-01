window.pixelBatch("9861-16bit",[
function(){
const terr_stone_ruins_16bit = (() => {
  // 古代の石柱遺跡　12fps・48コマ
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728";
  let cur = main, mask = null, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6) return;
    const i = y * N + x;
    if (mask && !mask[i]) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[i] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (!mask || mask[i]) && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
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
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.62 * v + 0.6 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.3) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.42) * 1.15)) * 0.999, x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function noise(x, y) {
    let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) % 1000 / 1000;
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function wrap(v, m) { return ((v % m) + m) % m; }
  function spark(x, y, r, c = "#fffbe8", tip = "#ffd95a") {
    x = Math.round(x); y = Math.round(y);
    px(x, y, c);
    for (let k = 1; k <= r; k++) {
      const v = k === r ? tip : c;
      px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
    }
  }

  const STONE = ["#6d6685", "#8f89a5", "#b7b2c2", "#dcd8d6", "#f3efe2", "#fffdf2"];
  const SLAB = ["#4f4a66", "#6b6682", "#8d889c", "#aca8b2", "#c9c5c4"];
  function moss(cx, cy, rx, ry) {
    oval(cx, cy, rx, ry, (x, y) => noise(x, y) < 0.25 ? "#a9d04c" : noise(x, y) < 0.7 ? "#6fa83e" : "#477f37");
  }
  function leaf(x, y, f) {
    px(x, y, "#9bd454"); px(x + f, y, "#c6ec6a");
    px(x - f, y + 1, "#4f9a3c"); px(x, y + 1, "#72bb45"); px(x + f, y + 1, "#9bd454");
    px(x, y + 2, "#33702f"); px(x - f, y + 2, "#4f9a3c"); px(x - 2 * f, y + 3, "#33702f"); px(x + 2 * f, y, "#e2f792");
  }
  function sprigs(p, s) {
    for (let i = 1; i < p.length; i++) {
      const x = (p[i - 1][0] + p[i][0]) / 2, y = (p[i - 1][1] + p[i][1]) / 2, d = i % 2 ? 1 : -1;
      px(x + d, y - 1, "#9bd454"); px(x + 2 * d + s, y - 1, "#c6ec6a"); px(x + d + s, y - 2, "#72bb45");
    }
  }
  function pillar(x0, w, top, bottom) {
    const x1 = x0 + w - 1;
    part(() => poly(top.concat([[x1, bottom], [x0, bottom]]), tube(x0, x1, STONE)));
    for (const dx of [3, 7, 10]) {
      if (dx >= w - 1) continue;
      for (let y = top[1][1] + 6; y < bottom - 1; y++) {
        px(x0 + dx, y, dx > 6 ? "#8f89a5" : "#b7b2c2");
        px(x0 + dx + 1, y, dx > 6 ? "#dcd8d6" : "#fffdf2");
      }
    }
    part(() => rect(x0 - 2, bottom, w + 4, 3, tube(x0 - 2, x1 + 2, STONE)));
    part(() => rect(x0 - 3, bottom + 3, w + 6, 3, tube(x0 - 3, x1 + 3, SLAB)));
  }
  function art(t) {
    part(() => poly([[5, 50], [14, 58], [58, 58], [66, 50], [66, 56], [58, 65], [14, 65], [5, 56]], vgrad(52, 65, ["#8d889c", "#6b6682", "#4f4a66"], 1)));
    for (const [x, y] of [[14, 59], [27, 59], [40, 59], [52, 59], [58, 59]]) line(x, y, x, 64, "#3a3552");
    line(15, 62, 57, 62, "#3a3552");
    for (let x = 16; x < 57; x += 3) if (noise(x, 3) < 0.6) rect(x, 59, 2, 1 + Math.floor(noise(x, 9) * 4), noise(x, 5) < 0.5 ? "#6fa83e" : "#477f37");
    part(() => poly([[5, 50], [17, 42], [55, 42], [66, 50], [58, 58], [14, 58]], vgrad(42, 58, ["#9490a4", "#aeaab6", "#c9c5c4", "#ddd9d0"], 1)));
    path([[11, 46], [60, 46]], "#75718a");
    path([[8, 52], [63, 52]], "#75718a");
    for (const [a, b, c, d] of [[22, 43, 20, 46], [40, 43, 41, 46], [15, 47, 12, 52], [30, 47, 29, 52], [49, 47, 51, 52], [22, 53, 20, 57], [39, 53, 40, 57], [55, 53, 54, 57]]) line(a, b, c, d, "#75718a");
    moss(10, 51, 5, 2); moss(38, 44, 5, 1); moss(61, 49, 4, 2); moss(25, 56, 6, 2); moss(50, 56, 4, 1);

    pillar(15, 13, [[15, 17], [17, 12], [20, 16], [23, 10], [25, 15], [27, 13]], 45);
    path([[18, 24], [20, 27], [19, 30], [21, 33]], "#75718a");
    line(15, 22, 27, 22, "#75718a"); line(15, 35, 27, 35, "#75718a");
    pillar(47, 11, [[47, 30], [49, 25], [52, 30], [55, 28], [57, 34]], 45);
    line(47, 38, 57, 38, "#75718a");
    path([[54, 32], [52, 35], [53, 37]], "#75718a");

    part(() => rect(29, 47, 13, 8, (x, y) => y < 49 ? "#fffdf2" : y < 51 ? "#dcd8d6" : y < 53 ? "#b7b2c2" : "#8f89a5"));
    line(34, 47, 34, 54, "#8f89a5"); line(38, 47, 37, 54, "#8f89a5");
    part(() => oval(29, 50.5, 2.6, 4, "#f3efe2"));
    oval(29, 50.5, 1.2, 2, "#aca8b2"); px(29, 50, "#6d6685");
    moss(37, 47, 4, 1);
    part(() => poly([[42, 55], [45, 52], [48, 54], [47, 56], [43, 56]], ball(45, 54, 4, 3, STONE)));
    part(() => oval(22, 54, 2, 1.4, ball(22, 54, 2.5, 2, STONE)));

    const ivyL = [[15, 47], [20, 42], [27, 38], [22, 33], [15, 30], [20, 25], [27, 20]], ivyR = [[57, 46], [52, 43], [47, 40], [52, 36], [57, 35]];
    path(ivyL, "#2f5f2c"); path(ivyR, "#2f5f2c");
    sprigs(ivyL, Math.round(wave(t, 24, 1))); sprigs(ivyR, Math.round(wave(t, 24, 3)));
    const s = Math.round(wave(t, 24)), s2 = Math.round(wave(t, 24, 2.2)), s3 = Math.round(wave(t, 24, 4.1));
    line(50, 27, 48 + s2, 34, "#2f5f2c");
    part(() => {
      leaf(17 + s, 44, 1); leaf(24 + s2, 39, -1); leaf(28 + s3, 36, 1); leaf(19 + s, 31, -1);
      leaf(13 + s2, 27, -1); leaf(22 + s3, 23, 1); leaf(27 + s, 18, 1); leaf(10 + s3, 49, 1);
      leaf(54 + s2, 43, -1); leaf(46 + s, 38, 1); leaf(54 + s3, 35, 1); leaf(59 + s, 33, 1);
      leaf(50 + s, 28, 1); leaf(48 + s2, 32, -1); leaf(32 + s2, 45, 1);
    }, "#183a22");

    for (const [x, y, ph] of [[9, 36, 0], [33, 32, 13], [40, 22, 27], [62, 30, 8], [36, 12, 36], [58, 16, 20], [9, 14, 40]]) {
      const a = wrap(t + ph, 48);
      const my = y - a / 48 * 8 + 4, mx = x + wave(a, 24, ph) * 1.6;
      if (a < 4 || a > 43) continue;
      part(() => spark(mx, my, a > 16 && a < 32 ? 1 : 0), "#c98f1e");
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return terr_stone_ruins_16bit;
},
function(){
const terr_bamboo_path_16bit = (() => {
  // 竹林の小道　12fps・48コマ
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728";
  let cur = main, mask = null, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6) return;
    const i = y * N + x;
    if (mask && !mask[i]) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[i] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (!mask || mask[i]) && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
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
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.62 * v + 0.6 * z), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function noise(x, y) {
    let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) % 1000 / 1000;
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function wrap(v, m) { return ((v % m) + m) % m; }
  function spark(x, y, r, c = "#fffbe8", tip = "#ffd95a") {
    x = Math.round(x); y = Math.round(y);
    px(x, y, c);
    for (let k = 1; k <= r; k++) {
      const v = k === r ? tip : c;
      px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
    }
  }
  function twinkle(t, at, x, y, max = 2, edge = null) {
    const d = wrap(t - at, 48);
    if (d >= 10) return;
    const r = Math.min(max, [0, 1, 1, 2, 3, 3, 2, 1, 1, 0][d]);
    if (edge) part(() => spark(x, y, r), edge);
    else spark(x, y, r);
  }

  const CANE = [["#b9e58a", "#7fc155", "#4f9140", "#2f6335"], ["#9ed077", "#63a74b", "#3c7a3b", "#265232"], ["#78ad6c", "#4b8550", "#31633f", "#214634"]];
  function blade(x, y, a, len, c1, c2) {
    const dx = Math.cos(a) * len, dy = Math.sin(a) * len, nx = -Math.sin(a) * 1.5, ny = Math.cos(a) * 1.5;
    poly([[x, y], [x + dx * 0.4 + nx, y + dy * 0.4 + ny], [x + dx, y + dy], [x + dx * 0.4 - nx * 0.6, y + dy * 0.4 - ny * 0.6]], c1);
    line(x, y, x + dx * 0.8, y + dy * 0.8, c2);
  }
  function cane(x, top, base, w, ramp, sway) {
    const at = y => x + Math.round(sway * Math.max(0, 1 - (y - top) / (base - top) * 1.8));
    part(() => {
      for (let y = top; y <= base; y++) {
        const ox = at(y);
        for (let i = 0; i < w; i++) px(ox + i, y, ramp[i === 0 ? 1 : i === 1 ? 0 : i === w - 1 ? 3 : i === w - 2 ? 2 : 1]);
      }
      for (let y = base - 7; y > top + 2; y -= 10) {
        rect(at(y), y, w, 1, ramp[3]);
        rect(at(y - 1), y - 1, w, 1, ramp[0]);
      }
    }, "#14321f");
  }
  function tuft(x, y, t, ph, n) {
    part(() => {
      const s = wave(t, 24, ph) * 0.17;
      const set = [[0.35, 8], [1.15, 7], [2.1, 7], [2.85, 8], [-0.5, 6], [3.7, 6]];
      for (let i = 0; i < n; i++) {
        const [a, len] = set[i];
        blade(x, y, a + s * (i % 2 ? 1 : -1), len, i % 2 ? "#6db548" : "#8fd157", i % 2 ? "#3f8a3b" : "#c8ee7c");
      }
    }, "#153820");
  }
  function stone(x, y, rx, ry) {
    part(() => oval(x, y, rx, ry, ball(x, y, rx + 1, ry + 1, ["#6b6980", "#8c8a9c", "#b0aeb8", "#d2d0d2", "#edecea"])), "#3b3348");
  }
  function art(t) {
    part(() => poly([[5, 55], [11, 60], [61, 60], [66, 55], [65, 61], [59, 65], [13, 65], [6, 61]], vgrad(56, 65, ["#8a5a35", "#6c4228", "#4a2c20"], 1)), "#26150f");
    for (let x = 9; x < 63; x += 4) px(x + Math.floor(noise(x, 1) * 3), 62 + Math.floor(noise(x, 2) * 2), "#b08050");
    part(() => poly([[5, 55], [10, 47], [21, 40], [51, 40], [62, 47], [66, 55], [61, 60], [11, 60]], vgrad(40, 60, ["#2f5a31", "#3f7236", "#55893b", "#6c9f41"], 1.2)), "#1b3320");
    poly([[33, 40], [39, 40], [44, 46], [43, 51], [50, 60], [22, 60], [30, 52], [28, 46]], vgrad(40, 60, ["#9a8560", "#b59c6c", "#cbb27c", "#dcc690"], 1));
    for (let y = 42; y < 60; y += 2) for (let x = 28; x < 46; x += 3) if (noise(x, y) < 0.35) px(x + (y % 3), y, noise(y, x) < 0.5 ? "#ead9aa" : "#947d5a");
    stone(36, 41.5, 2.5, 1); stone(35, 45, 4, 1.6); stone(38, 49.5, 5, 2); stone(34, 55.5, 7.5, 2.8);

    const sw = ph => wave(t, 48, ph) * 1.4;
    cane(22, 13, 43, 3, CANE[2], sw(0.8)); cane(47, 11, 43, 3, CANE[2], sw(2.6));
    tuft(23, 15, t, 1.1, 4); tuft(49, 13, t, 3.4, 4);
    cane(14, 9, 49, 4, CANE[1], sw(1.7)); cane(54, 8, 49, 4, CANE[1], sw(3.9));
    tuft(17, 27, t, 4.2, 3); tuft(54, 26, t, 0.6, 4);
    tuft(16, 11, t, 2.0, 4); tuft(55, 11, t, 5.1, 4);
    cane(7, 7, 56, 5, CANE[0], sw(0)); cane(60, 13, 56, 5, CANE[0], sw(3.1));
    tuft(12, 35, t, 5.5, 2); tuft(59, 39, t, 2.9, 4);
    tuft(11, 12, t, 0.3, 4); tuft(58, 17, t, 1.6, 4);

    for (const [x, y] of [[15, 55], [54, 55], [22, 47], [49, 47]]) {
      part(() => {
        const s = Math.round(wave(t, 24, x));
        line(x - 2, y + 2, x - 3 + s, y - 1, "#a6da55"); line(x, y + 2, x + s, y - 3, "#c4ec6a"); line(x + 2, y + 2, x + 3 + s, y - 1, "#7fc04a");
      }, "#1b3320");
    }
    for (const [x, y, ph] of [[20, 53, 0], [52, 51, 2], [46, 57, 4], [26, 45, 1], [48, 43, 3], [17, 58, 5]]) {
      const r = wave(t, 24, ph);
      if (r > 0) { rect(x, y, r > 0.7 ? 3 : 2, 1, "#c9e46a"); if (r > 0.6) px(x + 1, y - 1, "#f2ffb0"); }
    }
    twinkle(t, 0, 34, 54, 2); twinkle(t, 12, 55, 20, 2, "#8a7a1c"); twinkle(t, 23, 39, 48, 1);
    twinkle(t, 31, 18, 20, 2, "#8a7a1c"); twinkle(t, 38, 31, 31, 2, "#a97c20");
    part(() => spark(40 + wave(t, 48) * 2, 24 + wave(t, 24) * 2, 1), "#a97c20");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return terr_bamboo_path_16bit;
},
function(){
const terr_cherry_riverbank_16bit = (() => {
  // 桜の木の川岸　12fps・48コマ
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728";
  let cur = main, mask = null, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6) return;
    const i = y * N + x;
    if (mask && !mask[i]) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[i] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (!mask || mask[i]) && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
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
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.62 * v + 0.6 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.3) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.42) * 1.15)) * 0.999, x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function noise(x, y) {
    let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) % 1000 / 1000;
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function wrap(v, m) { return ((v % m) + m) % m; }
  function spark(x, y, r, c = "#fffbe8", tip = "#ffd95a") {
    x = Math.round(x); y = Math.round(y);
    px(x, y, c);
    for (let k = 1; k <= r; k++) {
      const v = k === r ? tip : c;
      px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
    }
  }
  function twinkle(t, at, x, y, max = 2, edge = null) {
    const d = wrap(t - at, 48);
    if (d >= 10) return;
    const r = Math.min(max, [0, 1, 1, 2, 3, 3, 2, 1, 1, 0][d]);
    if (edge) part(() => spark(x, y, r), edge);
    else spark(x, y, r);
  }

  const BLOOM = ["#b8457c", "#de6c9b", "#f593b4", "#ffbbd0", "#ffe2ea"];
  const TRUNK = ["#3a1c22", "#5b2d2c", "#80443a", "#a86048"];
  function canopy(blobs, dx) {
    part(() => {
      for (const [x, y, rx, ry] of blobs) {
        oval(x + dx, y, rx, ry, ball(x + dx, y, rx + 1, ry + 1, BLOOM, 0.8));
      }
    }, "#6a2350");
    for (const [x, y, rx, ry] of blobs) {
      for (let k = 0; k < 4; k++) {
        const fx = x + dx + Math.round((noise(x, k) - 0.55) * rx * 1.5), fy = y + Math.round((noise(y, k + 7) - 0.55) * ry * 1.5);
        px(fx - 1, fy, "#ffd0de"); px(fx + 1, fy, "#ffd0de"); px(fx, fy - 1, "#fff0f4"); px(fx, fy + 1, "#ff9fbd"); px(fx, fy, "#ffd45e");
      }
    }
  }
  function flow(s) { return 36 + Math.sin(s * 5) * 2.5; }
  function art(t) {
    part(() => poly([[5, 53], [10, 58], [62, 58], [66, 53], [65, 60], [60, 65], [12, 65], [7, 60]], vgrad(55, 65, ["#93603a", "#704328", "#4d2d20"], 1)), "#26150f");
    part(() => poly([[5, 53], [9, 45], [19, 39], [53, 39], [63, 45], [66, 53], [62, 58], [10, 58]], vgrad(39, 58, ["#4e8f3c", "#69aa40", "#86c247", "#a5d652"], 1.2)), "#24421f");
    for (let i = 0; i < 46; i++) {
      const x = 9 + Math.floor(noise(i, 11) * 54), y = 42 + Math.floor(noise(i, 23) * 15);
      px(x, y, "#c8ea6a"); px(x, y + 1, "#447e36");
    }
    const river = [[33, 39], [39, 39], [43, 45], [43, 50], [50, 58], [22, 58], [29, 51], [29, 45]];
    part(() => poly(river, vgrad(39, 58, ["#2358a8", "#2b74c4", "#3a93da", "#55b2ea"], 1)), "#d8c79a");
    part(() => poly([[22, 59], [50, 59], [49, 65], [23, 65]], "#3a93da"), "#1b3f74");
    for (let x = 23; x <= 49; x++) {
      for (let y = 59; y <= 65; y++) {
        const v = wrap(y - t / 2 + Math.floor(noise(x, 4) * 6), 6);
        if (v < 2) px(x, y, noise(x, 8) < 0.45 ? "#c4eefc" : "#6cc4ef");
      }
    }
    for (let x = 23; x <= 49; x += 2) px(x, 59, "#eafcff");
    for (let x = 24; x <= 48; x += 3) oval(x, 64.6 - (wave(t, 12, x) > 0 ? 1 : 0), 1, 0.7, "#eafcff");
    for (let i = 0; i < 9; i++) {
      const s = wrap(t + i * 16 / 3, 48) / 48, y = 41 + s * 16;
      const x = flow(s) + ((i % 3) - 1) * (2 + s * 4);
      rect(x - 2, y, 2 + Math.round(s * 2), 1, i % 2 ? "#a8e2fa" : "#7fcaf2");
    }
    for (let i = 0; i < 8; i++) {
      const s = wrap(t + i * 6, 48) / 48, y = 40 + s * 18;
      const x = flow(s + i * 0.4) + ((i % 3) - 1) * (1 + s * 4);
      px(x, y, "#ffd3e0"); px(x + 1, y, "#ff9fbd");
      if (s > 0.4) { px(x, y - 1, "#fff0f4"); px(x + 1, y + 1, "#e77aa2"); }
    }
    for (const [x, y] of [[27, 47], [45, 47], [25, 55], [47, 55], [31, 41], [41, 41]]) {
      part(() => oval(x, y, 2, 1.2, ball(x, y, 3, 2, ["#7a7486", "#a7a1ad", "#d3ced0", "#f1ede8"])), "#4a4252");
    }
    part(() => {
      poly([[14, 52], [15, 40], [13, 32], [16, 31], [18, 39], [19, 52]], tube(13, 20, TRUNK));
      line(16, 39, 22, 31, "#5b2d2c", 2); line(14, 35, 9, 29, "#80443a", 2);
      line(11, 53, 14, 50, "#5b2d2c", 2); line(19, 51, 22, 53, "#3a1c22", 2);
    }, "#220f16");
    part(() => {
      poly([[53, 52], [54, 40], [55, 32], [58, 31], [57, 40], [58, 52]], tube(53, 59, TRUNK));
      line(55, 38, 49, 31, "#80443a", 2); line(57, 35, 61, 28, "#5b2d2c", 2);
      line(50, 53, 53, 50, "#5b2d2c", 2); line(58, 51, 61, 53, "#3a1c22", 2);
    }, "#220f16");
    const a = Math.round(wave(t, 48) * 0.8), b = Math.round(wave(t, 48, 2.4) * 0.8);
    canopy([[14, 29, 8, 6], [23, 26, 6, 6], [12, 20, 7, 7], [21, 16, 8, 7]], a);
    canopy([[58, 28, 8, 6], [49, 25, 6, 6], [59, 19, 7, 7], [50, 15, 8, 7]], b);
    for (const [x, y, ph] of [[27, 24, 0], [30, 14, 17], [44, 27, 31], [40, 12, 8], [35, 22, 39], [10, 36, 24], [62, 37, 44]]) {
      const s = wrap(t + ph, 48) / 48;
      const fx = x + wave(wrap(t + ph, 48), 24, ph) * 2.5, fy = y + s * 16;
      part(() => { px(fx, fy, "#ffc4d6"); px(fx + 1, fy, "#ff93b5"); if (wave(t, 12, ph) > 0) px(fx, fy - 1, "#fff0f4"); else px(fx + 1, fy + 1, "#e0709a"); }, "#9a3a68");
    }
    twinkle(t, 6, 38, 45, 1); twinkle(t, 22, 31, 54, 2); twinkle(t, 37, 43, 53, 1);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return terr_cherry_riverbank_16bit;
},
function(){
const terr_camp_clearing_16bit = (() => {
  // 焚き火の野営地　12fps・48コマ
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728";
  let cur = main, mask = null, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6) return;
    const i = y * N + x;
    if (mask && !mask[i]) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[i] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (!mask || mask[i]) && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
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
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.62 * v + 0.6 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.3) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.42) * 1.15)) * 0.999, x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function noise(x, y) {
    let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) % 1000 / 1000;
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function wrap(v, m) { return ((v % m) + m) % m; }

  const BARK = ["#3b1d18", "#5d3022", "#87492a", "#b06a34", "#d38e48"];
  const ROCK = ["#4d475f", "#6e687e", "#958fa0", "#bcb7c0", "#dfdbdc"];
  function pine(cx, base, h, w, ramp) {
    part(() => rect(cx - 1, base - 4, 3, 5, tube(cx - 1, cx + 1, BARK)));
    for (let k = 2; k >= 0; k--) {
      const y = base - 4 - (2 - k) * h * 0.24, hw = w * (0.55 + k * 0.22), top = y - h * 0.42;
      part(() => poly([[cx, top], [cx + hw, y], [cx + hw * 0.4, y - 1], [cx, y + 1], [cx - hw * 0.4, y - 1], [cx - hw, y]],
        (x, yy) => x < cx - 1 ? (x + yy) % 5 === 0 ? ramp[3] : ramp[2] : x < cx + 2 ? ramp[1] : ramp[0]), "#102c25");
    }
  }
  function rock(x, y, rx, ry, glow) {
    part(() => oval(x, y, rx, ry, ball(x, y, rx + 1, ry + 1, ROCK)), "#2a2238");
    if (glow) { px(x, y - 1, "#ffb46a"); px(x + (x < 36 ? 1 : -1), y, "#e08050"); }
  }
  function log(x0, y0, x1, y1) {
    const d = Math.sign(x1 - x0);
    part(() => poly([[x0 - 2 * d, y0 + 2], [x0 + 2 * d, y0 - 3], [x1 + 3 * d, y1 - 2], [x1 - 2 * d, y1 + 3]],
      (x, y) => { const v = (y - y0) - (x - x0) * (y1 - y0) / (x1 - x0); return v < -1.5 ? BARK[4] : v < 0.5 ? BARK[3] : v < 2 ? BARK[2] : BARK[1]; }), "#220f12");
    for (const k of [0.2, 0.5]) {
      const x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k;
      line(x, y, x + 2 * d, y + 2, BARK[1]); px(x + d, y, BARK[4]);
    }
    part(() => oval(x1, y1, 3, 3, "#e9bc7c"), "#4a2418");
    oval(x1, y1, 1.6, 1.6, "#b9824a"); px(x1, y1, "#f6d59c");
  }
  function flame(pts, c, edge) { part(() => poly(pts, c), edge); }
  function art(t) {
    part(() => { oval(36, 55, 30, 10, vgrad(52, 65, ["#8a5a35", "#6c4228", "#4a2c20"], 1)); }, "#26150f");
    for (let x = 10; x < 62; x += 4) px(x + Math.floor(noise(x, 1) * 3), 62 + Math.floor(noise(x, 2) * 3) - Math.floor(Math.abs(x - 36) / 9), "#b08050");
    const f = (wave(t, 12) + wave(t, 16, 1)) * 0.5;
    part(() => oval(36, 49, 30, 11, (x, y) => {
      const d = Math.hypot((x - 36) / 1.9, y - 52) + bayer(x, y) * 2.4 - f * 0.8;
      if (d < 8) return "#d9b04e";
      if (d < 11) return "#a9ac45";
      return pick(["#3f7a38", "#56953d", "#6fae43", "#8ac44a"], (y - 38) / 23, x, y, 1.2);
    }), "#24421f");
    for (let i = 0; i < 38; i++) {
      const x = 8 + Math.floor(noise(i, 5) * 56), y = 42 + Math.floor(noise(i, 17) * 16);
      if (Math.abs(x - 36) < 15 && y > 44) continue;
      px(x, y, "#b4dc5a"); px(x, y + 1, "#37702f");
    }
    pine(15, 45, 36, 9, ["#1c4a3a", "#286048", "#3b7a4c", "#58995a"]);
    pine(57, 44, 32, 8, ["#1c4a3a", "#286048", "#3b7a4c", "#58995a"]);
    pine(25, 41, 22, 6, ["#19404a", "#20525a", "#2e6a66", "#458472"]);
    for (const [x, y, c] of [[9, 46, "#fff4f0"], [63, 48, "#ffd24a"], [22, 58, "#ff9ab0"], [50, 59, "#fff4f0"], [45, 41, "#ffd24a"]]) {
      px(x - 1, y, c); px(x + 1, y, c); px(x, y - 1, c); px(x, y, "#e87830"); px(x, y + 1, "#37702f");
    }

    for (const [x, y] of [[28, 49], [33, 47], [39, 47], [44, 49]]) rock(x, y, 2.6, 2, true);
    part(() => { line(29, 49, 42, 55, BARK[2], 2); line(42, 49, 29, 55, BARK[1], 2); line(35, 48, 36, 56, BARK[3], 2); }, "#220f12");

    const h = wave(t, 12) * 2 + wave(t, 16, 2), l = wave(t, 24, 1) * 1.6, r = wave(t, 12, 3) * 1.6;
    flame([[29, 52], [27, 45], [30, 40 + r], [31, 44], [35 + l, 31 + h], [39, 39], [42 + r * 0.5, 35 - h * 0.6], [45, 45], [43, 52], [36, 55]], "#e8452a", "#7a1c20");
    flame([[31, 52], [30, 46], [33, 42 - l * 0.5], [35 + r, 35 + h], [38, 43], [41, 41 + l], [42, 49], [36, 54]], "#ff8a22", null);
    flame([[33, 52], [33, 47], [36 + l, 40 + h], [38, 46], [40, 45 + r], [39, 52], [36, 54]], "#ffcf3a", null);
    flame([[34, 53], [35, 48], [36 + r * 0.6, 45 + h * 0.6], [38, 50], [37, 53]], "#fff6c0", null);

    for (const [x, y] of [[26, 53], [46, 53], [30, 56], [42, 56], [36, 57]]) rock(x, y, 2.8, 2.2, true);
    log(11, 48, 18, 55);
    log(61, 48, 54, 55);

    for (let i = 0; i < 8; i++) {
      const a = wrap(t + i * 3, 24) / 24;
      const x = 36 + ((i * 5) % 11) - 5 + Math.sin(a * 6 + i) * 2.5, y = 36 - a * 26;
      if (a > 0.9) continue;
      part(() => { px(x, y, a < 0.4 ? "#fff2a0" : "#ffab30"); if (a < 0.5) px(x, y + 1, "#ff7420"); }, a < 0.7 ? "#a8321c" : null);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return terr_camp_clearing_16bit;
},
function(){
const bg_blue_ocean_day_16bit = (() => {
  // 晴れた青い海　12fps・48コマ
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728";
  let cur = main, mask = null, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6) return;
    const i = y * N + x;
    if (mask && !mask[i]) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[i] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (!mask || mask[i]) && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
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
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.62 * v + 0.6 * z), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function wrap(v, m) { return ((v % m) + m) % m; }
  function spark(x, y, r, c = "#fffbe8", tip = "#ffd95a") {
    x = Math.round(x); y = Math.round(y);
    px(x, y, c);
    for (let k = 1; k <= r; k++) {
      const v = k === r ? tip : c;
      px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
    }
  }
  function twinkle(t, at, x, y, max = 2, edge = null) {
    const d = wrap(t - at, 48);
    if (d >= 10) return;
    const r = Math.min(max, [0, 1, 1, 2, 3, 3, 2, 1, 1, 0][d]);
    if (edge) part(() => spark(x, y, r), edge);
    else spark(x, y, r);
  }
  const clip = new Uint8Array(N * N);
  for (let y = 7; y <= 64; y++) {
    for (let x = 5; x <= 66; x++) {
      const dx = Math.max(0, 10 - x, x - 61), dy = Math.max(0, 12 - y, y - 59);
      if (dx * dx + dy * dy <= 27) clip[y * N + x] = 1;
    }
  }
  function panel(draw) {
    mask = clip; draw(); mask = null;
    const k = col(K), s = col("#5b4a6e");
    for (let i = N; i < N * N - N; i++) {
      if (!clip[i] && (clip[i - 1] || clip[i + 1] || clip[i - N] || clip[i + N])) main[i] = k;
    }
    for (let i = 66 * N; i < 67 * N; i++) if (!main[i] && main[i - N] === k) main[i] = s;
  }

  function cloud(x, y, k) {
    const blobs = [[0, 0, 7, 6], [-8, 3, 5, 4], [8, 3, 6, 4], [15, 5, 4, 2.5], [-13, 5, 4, 2]].map(b => [x + b[0] * k, y + b[1] * k, b[2] * k, b[3] * k]);
    part(() => {
      for (const [a, b, rx, ry] of blobs) oval(a, b, rx, ry, (u, v) => v > y + 5 * k ? "#a9d2f4" : pick(["#b9dcf6", "#d6edfc", "#f2fbff", "#ffffff"], 0.62 - (v - b) / ry * 0.5 - (u - a) / rx * 0.16, u, v, 0.7));
    }, "#7fb8ea");
  }
  function art(t) {
    panel(() => {
      rect(5, 7, 62, 30, vgrad(7, 36, ["#1c55b6", "#226bcc", "#3488e0", "#57a8ee", "#8ccaf6", "#c6ebfb"], 1.1));
      oval(55, 16, 7.4, 7.4, (x, y) => bayer(x, y) < 0.45 ? "#8fd0f8" : null);
      oval(55, 16, 5, 5, ball(55, 16, 6, 6, ["#ffd23c", "#ffe467", "#fff49c", "#fffbd8"]));
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4, r = 8 + (wave(t, 24, i * Math.PI) > 0 ? 1.4 : 0);
        line(55 + Math.cos(a) * 7, 16 + Math.sin(a) * 7, 55 + Math.cos(a) * r, 16 + Math.sin(a) * r, "#fff2a8");
      }
      cloud(23 + wave(t, 48) * 2, 24, 1);
      cloud(54 - wave(t, 48) * 1.5, 31, 0.45);
      for (let x = -2; x < 70; x += 24) {
        const cx = x + t / 2;
        oval(cx, 35, 4, 1.5, "#eaf8ff"); oval(cx + 3, 34, 2, 1.4, "#ffffff"); oval(cx + 10, 36, 3, 0.8, "#d6edfc");
      }

      rect(5, 37, 62, 28, vgrad(37, 64, ["#1553a8", "#1668b8", "#1584c4", "#17a1c8", "#25bccb", "#55d3cf"], 1.2));
      line(5, 37, 66, 37, "#9fdcf2");
      part(() => {
        poly([[5, 37], [9, 33], [13, 34], [17, 31], [22, 36], [25, 37]], "#3f9a5c");
        line(9, 34, 13, 35, "#6cc46a"); line(16, 32, 19, 35, "#6cc46a");
        line(5, 37, 25, 37, "#f2dfa4");
      }, "#1d4f66");
      const bob = Math.round(wave(t, 24));
      part(() => {
        poly([[45, 40 + bob], [57, 40 + bob], [54, 43 + bob], [47, 43 + bob]], (x, y) => y < 41 + bob ? "#f25a48" : "#a82c38");
      }, "#0f2f62");
      part(() => {
        poly([[51, 27 + bob], [51, 38 + bob], [44, 38 + bob]], (x, y) => x > 48 ? "#ffffff" : "#cfe4f8");
        poly([[53, 30 + bob], [58, 38 + bob], [53, 38 + bob]], "#ffd25e");
        line(52, 26 + bob, 52, 40 + bob, "#7a4a30");
      }, "#23487e");

      const rows = [[39, 8, 1], [41, 12, 2], [44, 12, 2], [47, 16, 3], [51, 16, 4], [55, 24, 5], [60, 24, 7]];
      rows.forEach(([y, gap, len], i) => {
        const dir = i % 2 ? 1 : -1;
        for (let x = -gap * 3; x < 72 + gap * 2; x += gap) {
          const sx = Math.round(x + dir * t * gap / 48 + i * 7);
          const wob = wave(t, 24, i * 2.1) > 0.4 ? 1 : 0;
          rect(sx, y + wob, len, 1, i < 3 ? "#5cc0e6" : "#9cf0e4");
          if (len > 2) { rect(sx + 1, y + wob - 1, len - 2, 1, "#ecfffc"); rect(sx + 2, y + wob + 1, len, 1, i > 4 ? "#1a9cb6" : "#12719f"); }
        }
      });
      for (let y = 38; y < 56; y += 2) {
        const w = 3 + (y - 38) / 3;
        for (let x = 55 - w; x < 55 + w; x += 3) if (wave(t, 16, x * 1.9 + y) > 0.55) rect(x, y, 2, 1, "#fffbd0");
      }
      for (const [x, y, at] of [[12, 46, 0], [36, 41, 7], [60, 50, 14], [24, 58, 21], [47, 55, 28], [15, 52, 34], [39, 49, 41]]) twinkle(t, at, x, y, 3);

      const gx = 36 + wave(t, 48) * 4, gy = 13 + wave(t, 24) * 1.5, flap = Math.round(wave(t, 12) * 2);
      part(() => {
        line(gx - 5, gy - flap, gx - 2, gy - 1, "#ffffff"); line(gx - 2, gy - 1, gx, gy + 1, "#ffffff");
        line(gx, gy + 1, gx + 2, gy - 1, "#ffffff"); line(gx + 2, gy - 1, gx + 5, gy - flap, "#ffffff");
        px(gx, gy + 2, "#ffb030");
      }, "#17407e");
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_blue_ocean_day_16bit;
},
function(){
const bg_sunset_hill_16bit = (() => {
  // 夕焼けの丘と木　12fps・48コマ
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728";
  let cur = main, mask = null, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6) return;
    const i = y * N + x;
    if (mask && !mask[i]) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[i] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (!mask || mask[i]) && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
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
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function noise(x, y) {
    let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) % 1000 / 1000;
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function wrap(v, m) { return ((v % m) + m) % m; }
  const clip = new Uint8Array(N * N);
  for (let y = 7; y <= 64; y++) {
    for (let x = 5; x <= 66; x++) {
      const dx = Math.max(0, 10 - x, x - 61), dy = Math.max(0, 12 - y, y - 59);
      if (dx * dx + dy * dy <= 27) clip[y * N + x] = 1;
    }
  }
  function panel(draw) {
    mask = clip; draw(); mask = null;
    const k = col(K), s = col("#5b4a6e");
    for (let i = N; i < N * N - N; i++) {
      if (!clip[i] && (clip[i - 1] || clip[i + 1] || clip[i - N] || clip[i + N])) main[i] = k;
    }
    for (let i = 66 * N; i < 67 * N; i++) if (!main[i] && main[i - N] === k) main[i] = s;
  }

  function art(t) {
    panel(() => {
      rect(5, 7, 62, 58, vgrad(7, 52, ["#43256a", "#6b2f76", "#9c3c74", "#cd4f66", "#ee6d48", "#fb9434", "#ffbd42", "#ffdf72"], 1.1));
      oval(50, 44, 14, 14, (x, y) => bayer(x, y) < 0.35 ? "#ffd868" : null);
      oval(50, 44, 9.5, 9.5, vgrad(34, 50, ["#fffbd2", "#fff09a", "#ffd95c", "#ffb63c"], 0.8));
      for (let x = -31; x < 80; x += 31) {
        const cx = x + t * 31 / 48;
        oval(cx + 4, 15, 8, 1.6, "#a8487a"); oval(cx + 8, 13, 4, 1.6, "#a8487a"); line(cx - 2, 16, cx + 11, 16, "#ff9a66");
        oval(cx + 20, 27, 9, 1.4, "#e56456"); oval(cx + 17, 26, 4, 1.4, "#e56456"); line(cx + 13, 28, cx + 27, 28, "#ffd268");
        oval(cx + 1, 37, 6, 0.8, "#ff9c48"); line(cx - 3, 38, cx + 5, 38, "#ffe38a");
      }
      poly([[5, 47], [14, 44], [25, 46], [36, 49], [48, 47], [58, 43], [66, 45], [66, 64], [5, 64]], vgrad(43, 56, ["#a63a5c", "#7e2c56", "#5e2250"], 1));
      part(() => {
        const top = [];
        for (let x = 4; x <= 67; x += 3) top.push([x, 48 + Math.pow((x - 24) / 19, 2) * 2.6]);
        poly(top.concat([[67, 66], [4, 66]]), (x, y) => y < 49 + Math.pow((x - 24) / 19, 2) * 2.6 && x > 22 ? "#e0644a" : pick(["#4a1c46", "#3a1640", "#2b1036"], (y - 46) / 19, x, y, 1));
      }, "#240b2c");

      const s = Math.round(wave(t, 24)), s2 = Math.round(wave(t, 24, 2));
      const tree = "#2a0f30";
      poly([[20, 50], [22, 41], [21, 34], [25, 34], [25, 42], [28, 50]], tree);
      line(22, 38, 15, 30, tree, 2); line(24, 36, 33, 28, tree, 2); line(23, 34, 23, 24, tree, 2);
      line(19, 51, 23, 47, tree, 2); line(29, 51, 25, 47, tree, 2);
      line(25, 40, 25, 48, "#b0485a");
      const blobs = [[14, 29, 8, 6, s], [33, 27, 9, 7, s2], [23, 20, 10, 8, s], [18, 23, 7, 6, s2], [31, 20, 7, 6, s], [24, 30, 8, 5, 0], [38, 31, 5, 4, s2], [10, 33, 4, 3, s]];
      for (const [x, y, rx, ry, d] of blobs) oval(x + d + 1, y - 1, rx, ry, "#e0654c");
      for (const [x, y, rx, ry, d] of blobs) oval(x + d, y, rx, ry, tree);
      for (const [x, y, rx, ry, d] of blobs) {
        for (let k = 0; k < 7; k++) {
          const a = noise(x, k) * 6.28, r = 0.3 + noise(y, k) * 0.6;
          const fx = x + d + Math.cos(a) * rx * r, fy = y + Math.sin(a) * ry * r;
          if (Math.cos(a) > 0.1 && Math.sin(a) < 0.3) { px(fx, fy, "#8a2f52"); px(fx + 1, fy, "#b8465a"); }
          else px(fx, fy, "#4a1a40");
        }
        for (let k = 0; k < 3; k++) {
          const a = k * 2.1 + x, fx = x + d + Math.cos(a) * (rx + 1), fy = y + Math.sin(a) * (ry + 1);
          px(fx + (wave(t, 12, a) > 0 ? 1 : 0), fy, tree);
        }
      }
      for (const [x, y] of [[17, 25], [35, 22], [28, 15]]) if (wave(t, 16, x) > 0) { px(x + s, y, "#ffb25a"); px(x + s + 1, y, "#ff8a4c"); }

      for (let x = 6; x < 66; x += 3) {
        const base = 52 + Math.floor(noise(x, 3) * 11), d = Math.round(wave(t, 24, x * 0.35));
        line(x, base, x + d, base - 3 - (x % 2), "#1c0728");
        px(x + 1, base - 1, "#1c0728");
        if (noise(x, 9) < 0.35) px(x + d, base - 4 - (x % 2), "#e0705a");
      }
      for (let i = 0; i < 6; i++) {
        const a = wrap(t + i * 8, 48) / 48;
        const x = 30 + i * 3 + a * 22 + wave(wrap(t + i * 8, 48), 16, i) * 2, y = 28 + (i % 3) * 5 + a * 24;
        px(x, y, "#ffb040"); px(x + 1, y, "#e85a30"); px(x + (wave(t, 12, i) > 0 ? 0 : 1), y + 1, "#c83c34");
      }
      [[46, 17, 0], [54, 21, 4], [49, 25, 8]].forEach(([x, y, ph]) => {
        const bx = x + wave(t, 48, ph) * 2, f = wave(t, 12, ph) > 0 ? 1 : 0;
        px(bx, y + f, "#30103a"); px(bx - 1, y - f + f * 0, "#30103a"); px(bx + 1, y, "#30103a"); px(bx - 2, y - 1 + f * 2, "#30103a"); px(bx + 2, y - 1 + f * 2, "#30103a");
      });
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_sunset_hill_16bit;
},
function(){
const bg_bright_full_moon_16bit = (() => {
  // 輝く満月の夜　12fps・48コマ
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728";
  let cur = main, mask = null, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6) return;
    const i = y * N + x;
    if (mask && !mask[i]) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[i] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.62 * v + 0.6 * z), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  const clip = new Uint8Array(N * N);
  for (let y = 7; y <= 64; y++) {
    for (let x = 5; x <= 66; x++) {
      const dx = Math.max(0, 10 - x, x - 61), dy = Math.max(0, 12 - y, y - 59);
      if (dx * dx + dy * dy <= 27) clip[y * N + x] = 1;
    }
  }
  function panel(draw) {
    mask = clip; draw(); mask = null;
    const k = col(K), s = col("#5b4a6e");
    for (let i = N; i < N * N - N; i++) {
      if (!clip[i] && (clip[i - 1] || clip[i + 1] || clip[i - N] || clip[i + N])) main[i] = k;
    }
    for (let i = 66 * N; i < 67 * N; i++) if (!main[i] && main[i - N] === k) main[i] = s;
  }

  function wisp(x, y, w) {
    oval(x, y, w, 1.6, "#5b6cae");
    oval(x - w * 0.3, y - 1.4, w * 0.45, 1.4, "#5b6cae");
    oval(x + w * 0.35, y - 0.8, w * 0.35, 1.2, "#7184c4");
    line(x - w * 0.8, y - 2, x - w * 0.1, y - 3, "#9fb0e4");
    line(x - w + 2, y + 2, x + w - 3, y + 2, "#3d4b86");
  }
  function art(t) {
    panel(() => {
      rect(5, 7, 62, 58, vgrad(7, 56, ["#090d2e", "#0e1540", "#152056", "#1f2d6e", "#2c3e84"], 1.1));
      const glow = wave(t, 24) > 0 ? 1 : 0;
      oval(36, 28, 22 + glow, 22 + glow, (x, y) => bayer(x, y) < 0.3 ? "#2d418a" : null);
      oval(36, 28, 18 + glow, 18 + glow, (x, y) => bayer(x, y) < 0.6 ? "#3b529c" : "#2d418a");
      oval(36, 28, 15, 15, (x, y) => bayer(x, y) < 0.4 ? "#a89a6a" : "#5a6aa4");
      oval(36, 28, 13, 13, ball(36, 28, 15, 15, ["#d08a28", "#eaa932", "#fcca46", "#ffe06a", "#ffee96", "#fff9cc"], 0.9));
      for (const [x, y, rx, ry] of [[31, 25, 3, 2.5], [40, 22, 2, 1.6], [42, 32, 3, 2.6], [33, 35, 2.2, 1.6], [37, 29, 1, 1]]) {
        oval(x, y, rx, ry, "#eab23c");
        line(x - rx + 1, y - ry, x + rx - 1, y - ry, "#c98a28");
        line(x - rx + 1, y + ry, x + rx, y + ry - 1, "#fff2a8");
      }
      const stars = [[10, 12, 2], [19, 9, 1], [27, 11, 0], [48, 10, 1], [58, 13, 2], [63, 23, 0], [55, 27, 1], [12, 25, 0], [8, 36, 1], [19, 34, 0], [60, 38, 2], [52, 44, 0], [16, 44, 1], [45, 47, 0], [25, 46, 0], [64, 10, 0], [7, 20, 0], [55, 19, 0], [17, 17, 0], [65, 33, 1]];
      stars.forEach(([x, y, k], i) => {
        const v = wave(t, i % 2 ? 24 : 48, i * 2.3);
        px(x, y, v > -0.4 ? "#f4f6ff" : "#7c8cc8");
        if (k && v > 0.35) { for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) px(x + a, y + b, "#a9bcf2"); }
        if (k === 2 && v > 0.85) { px(x - 2, y, "#6f84c8"); px(x + 2, y, "#6f84c8"); px(x, y - 2, "#6f84c8"); px(x, y + 2, "#6f84c8"); }
      });
      if (t >= 30 && t < 40) {
        const k = t - 30;
        for (let i = 0; i < 7; i++) px(66 - k * 2.4 + i * 1.4, 8 + k * 1.1 - i * 0.65, i < 2 ? "#ffffff" : i < 4 ? "#b4c6ff" : "#5568b0");
      }
      for (let x = -93; x < 100; x += 62) {
        wisp(x + t * 62 / 48, 34, 11);
        wisp(x + 30 + t * 62 / 48, 19, 7);
      }

      poly([[5, 54], [15, 44], [22, 50], [33, 42], [45, 52], [54, 45], [66, 53], [66, 64], [5, 64]], "#1a2460");
      line(15, 44, 20, 48, "#3a4c94"); line(33, 42, 40, 47, "#3a4c94"); line(54, 45, 60, 49, "#3a4c94");
      poly([[5, 57], [20, 53], [36, 57], [52, 53], [66, 56], [66, 64], [5, 64]], "#0f1642");
      for (const [x, b, h] of [[8, 62, 16], [15, 63, 11], [21, 61, 8], [58, 62, 12], [64, 63, 17], [51, 63, 8]]) {
        for (let k = 0; k < h; k++) {
          const w = Math.floor((k % 4) * 0.8 + k * 0.22);
          line(x - w, b - h + k, x + w, b - h + k, "#070a24");
          if (k % 4 === 1 && x < 36) px(x + w, b - h + k, "#2c3a7c");
          if (k % 4 === 1 && x > 36) px(x - w, b - h + k, "#2c3a7c");
        }
        line(x, b - 1, x, 64, "#070a24");
      }
      rect(5, 61, 62, 4, "#070a24");
      poly([[30, 58], [36, 53], [42, 58]], "#070a24"); rect(32, 58, 9, 5, "#070a24");
      const lit = wave(t, 16) > -0.6 ? "#ffd45a" : "#e8a83c";
      rect(34, 59, 2, 2, lit); rect(38, 59, 2, 2, lit); rect(39, 53, 2, 3, "#070a24");
      for (let x = 27; x < 47; x += 2) px(x, 63, "#1c2458");
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_bright_full_moon_16bit;
},
function(){
const bg_rainy_forest_16bit = (() => {
  // 雨の降る緑の森　12fps・48コマ
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728";
  let cur = main, mask = null, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6) return;
    const i = y * N + x;
    if (mask && !mask[i]) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[i] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (!mask || mask[i]) && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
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
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.62 * v + 0.6 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.3) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.42) * 1.15)) * 0.999, x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function noise(x, y) {
    let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) % 1000 / 1000;
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function wrap(v, m) { return ((v % m) + m) % m; }
  const clip = new Uint8Array(N * N);
  for (let y = 7; y <= 64; y++) {
    for (let x = 5; x <= 66; x++) {
      const dx = Math.max(0, 10 - x, x - 61), dy = Math.max(0, 12 - y, y - 59);
      if (dx * dx + dy * dy <= 27) clip[y * N + x] = 1;
    }
  }
  function panel(draw) {
    mask = clip; draw(); mask = null;
    const k = col(K), s = col("#5b4a6e");
    for (let i = N; i < N * N - N; i++) {
      if (!clip[i] && (clip[i - 1] || clip[i + 1] || clip[i - N] || clip[i + N])) main[i] = k;
    }
    for (let i = 66 * N; i < 67 * N; i++) if (!main[i] && main[i - N] === k) main[i] = s;
  }

  function clump(x, y, rx, ry, ramp) {
    part(() => {
      oval(x, y, rx, ry, ball(x, y, rx + 1, ry + 1, ramp, 0.9));
      oval(x - rx * 0.7, y + ry * 0.4, rx * 0.6, ry * 0.6, ball(x - rx * 0.7, y + ry * 0.4, rx * 0.7, ry * 0.7, ramp, 0.9));
      oval(x + rx * 0.7, y + ry * 0.35, rx * 0.55, ry * 0.65, ball(x + rx * 0.7, y + ry * 0.35, rx * 0.7, ry * 0.75, ramp, 0.9));
    }, "#0e2a24");
    for (let k = 0; k < 7; k++) {
      const fx = x + (noise(x, k) - 0.5) * rx * 1.6, fy = y + (noise(y, k) - 0.5) * ry * 1.5;
      px(fx, fy, ramp[ramp.length - 1]); px(fx + 1, fy + 1, ramp[1]);
    }
  }
  function fir(x, base, h, w, c1, c2) {
    for (let k = 0; k < h; k++) {
      const half = Math.floor(k / h * w + (k % 5) * 0.6);
      line(x - half, base - h + k, x + half, base - h + k, c1);
      if (k % 5 === 4) line(x - half, base - h + k, x, base - h + k - 2, c2);
    }
  }
  function art(t) {
    panel(() => {
      rect(5, 7, 62, 58, vgrad(7, 46, ["#48706e", "#5a8880", "#72a294", "#90baa6", "#aecdb6"], 1.1));
      for (let x = 6; x < 70; x += 8) fir(x + (x % 3), 45 + Math.floor(noise(x, 1) * 4), 22 + Math.floor(noise(x, 2) * 12), 6, "#57877a", "#6d9d8c");
      for (let x = 10; x < 70; x += 13) fir(x, 51, 24 + Math.floor(noise(x, 5) * 10), 7, "#376256", "#487a68");
      rect(5, 49, 62, 16, vgrad(49, 64, ["#2c5a44", "#234a38", "#1a382e", "#132a26"], 1.1));
      for (let i = 0; i < 34; i++) {
        const x = 6 + Math.floor(noise(i, 3) * 60), y = 51 + Math.floor(noise(i, 13) * 13);
        px(x, y, "#5e9a54"); px(x + 1, y - 1, "#84b962");
      }
      const trunk = ["#231a1c", "#3b2b27", "#56402f", "#6f5539"];
      part(() => {
        poly([[10, 58], [11, 12], [17, 12], [18, 55], [21, 60], [16, 59], [13, 61], [7, 60]], tube(10, 19, trunk));
      }, "#120d14");
      part(() => {
        poly([[55, 55], [56, 10], [61, 10], [62, 55], [66, 59], [60, 57], [52, 59]], tube(55, 63, trunk));
      }, "#120d14");
      part(() => poly([[45, 51], [46, 20], [49, 20], [50, 51]], tube(45, 51, trunk)), "#16201e");
      for (const [x, y, n] of [[11, 34, 12], [56, 28, 14], [46, 40, 7]]) {
        for (let k = 0; k < n; k++) { px(x + Math.floor(noise(x, k) * 2), y + k, "#5e9a4a"); if (k % 3 === 0) px(x + 1, y + k + 1, "#8cbf5a"); }
      }
      line(14, 22, 14, 50, "#231a1c"); line(59, 20, 59, 48, "#231a1c");

      const leafy = ["#1b4434", "#28603f", "#3a7e47", "#55994c", "#7db955"];
      const a = Math.round(wave(t, 24)), b = Math.round(wave(t, 16, 2)), c = Math.round(wave(t, 24, 4) * 0.8);
      clump(11, 12 + a, 10, 6, leafy); clump(28, 9 + b, 10, 5, leafy); clump(46, 11 + c, 9, 6, leafy);
      clump(61, 12 + a, 9, 7, leafy); clump(8, 22 + c, 6, 4, leafy); clump(63, 25 + b, 6, 4, leafy);
      clump(46, 22 + a, 6, 4, ["#214f40", "#327054", "#468a5c", "#62a566"]);

      part(() => {
        for (const [x, y, d] of [[9, 60, -1], [13, 61, 1], [62, 61, 1], [57, 62, -1]]) {
          const s = Math.round(wave(t, 12, x));
          for (const [ex, ey] of [[-7, -5], [-3, -9], [3, -8], [7, -4]]) {
            const tx = x + ex, ty = y + ey + s;
            line(x, y, (x + tx) / 2, ty - 1, "#3f8a48"); line((x + tx) / 2, ty - 1, tx, ty + 2, "#3f8a48");
            px((x + tx) / 2, ty, "#8fd05a"); px((x + tx) / 2 + d, ty + 1, "#63ad4c"); px((x + tx) / 2 - d, ty - 2, "#8fd05a");
          }
        }
      }, "#0e2a24");

      for (const [x, y, w] of [[31, 57, 10], [46, 61, 7], [24, 63, 5]]) {
        oval(x, y, w, 2.2, "#6ea79c"); oval(x, y - 0.6, w - 2, 1.2, "#9cccbc");
        line(x - w + 3, y + 1, x + w - 5, y + 1, "#4b8078");
      }
      for (const [x, y, ph] of [[27, 57, 0], [37, 58, 5], [46, 61, 9], [33, 55, 13], [23, 63, 3]]) {
        const a = wrap(t + ph, 16);
        if (a > 10) continue;
        const rx = 1 + a * 0.4, ry = 0.4 + a * 0.13;
        for (let i = 0; i < 16; i++) px(x + Math.cos(i * Math.PI / 8) * rx, y + Math.sin(i * Math.PI / 8) * ry, a < 6 ? "#e4fbf2" : "#b4ddd0");
        if (a < 3) { px(x, y - 2 - a, "#f2fffb"); }
      }
      for (let i = 0; i < 44; i++) {
        const y = wrap(noise(i, 31) * 60 + t * 3.75, 60) + 4;
        const x = wrap(noise(i, 47) * 66 - y * 0.34 + i * 1.5, 66) + 5;
        const c1 = i % 3 ? "#eefcff" : "#ffffff";
        px(x, y, "#a8d2d2"); px(x, y + 1, "#c9e8e8"); px(x - 1, y + 2, c1); px(x - 1, y + 3, c1);
        if (i % 2) px(x - 2, y + 4, c1);
      }
      for (const [x, y, ph] of [[20, 18, 0], [40, 14, 21], [55, 22, 10]]) {
        const a = wrap(t + ph, 24);
        if (a < 8) { px(x, y, "#e8fbff"); px(x, y - 1, "#a8e0ee"); }
        else if (a < 16) { px(x, y + (a - 8) * 3, "#e8fbff"); px(x, y + (a - 8) * 3 - 1, "#a8e0ee"); }
      }
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_rainy_forest_16bit;
},
function(){
const bg_spring_flowers_16bit = (() => {
  // 春の花畑と青空　12fps・48コマ
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728";
  let cur = main, mask = null, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6) return;
    const i = y * N + x;
    if (mask && !mask[i]) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[i] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (!mask || mask[i]) && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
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
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function noise(x, y) {
    let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) % 1000 / 1000;
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function wrap(v, m) { return ((v % m) + m) % m; }
  function spark(x, y, r, c = "#fffbe8", tip = "#ffd95a") {
    x = Math.round(x); y = Math.round(y);
    px(x, y, c);
    for (let k = 1; k <= r; k++) {
      const v = k === r ? tip : c;
      px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
    }
  }
  function twinkle(t, at, x, y, max = 2, edge = null) {
    const d = wrap(t - at, 48);
    if (d >= 10) return;
    const r = Math.min(max, [0, 1, 1, 2, 3, 3, 2, 1, 1, 0][d]);
    if (edge) part(() => spark(x, y, r), edge);
    else spark(x, y, r);
  }
  const clip = new Uint8Array(N * N);
  for (let y = 7; y <= 64; y++) {
    for (let x = 5; x <= 66; x++) {
      const dx = Math.max(0, 10 - x, x - 61), dy = Math.max(0, 12 - y, y - 59);
      if (dx * dx + dy * dy <= 27) clip[y * N + x] = 1;
    }
  }
  function panel(draw) {
    mask = clip; draw(); mask = null;
    const k = col(K), s = col("#5b4a6e");
    for (let i = N; i < N * N - N; i++) {
      if (!clip[i] && (clip[i - 1] || clip[i + 1] || clip[i - N] || clip[i + N])) main[i] = k;
    }
    for (let i = 66 * N; i < 67 * N; i++) if (!main[i] && main[i - N] === k) main[i] = s;
  }

  const TULIP = [["#a30f34", "#dc2442", "#ff5c58", "#ffb0a4"], ["#c07800", "#eda800", "#ffd522", "#fff68a"], ["#b5306e", "#ea579c", "#ff8abd", "#ffd0e4"]];
  function cloud(x, y, k) {
    part(() => {
      for (const [a, b, r] of [[0, 0, 6], [-7, 2, 4], [7, 2, 4.5], [12, 4, 3]]) oval(x + a * k, y + b * k, r * k, r * 0.8 * k, (u, v) => v > y + 3 * k ? "#bfe0f8" : v > y + k ? "#e4f4fe" : "#ffffff");
    }, "#86c0ee");
  }
  function tulip(x, y, c, s) {
    const [d, m, l, h] = TULIP[c];
    line(x, y + 12, x + s, y + 5, "#2f7d34");
    line(x + 1, y + 12, x + 1 + s, y + 5, "#52a83e");
    poly([[x, y + 11], [x - 4, y + 6], [x - 3, y + 10], [x, y + 13]], "#6fc04a");
    poly([[x + 1, y + 12], [x + 5, y + 7], [x + 4, y + 11], [x + 1, y + 13]], "#3f9038");
    const cx = x + s;
    part(() => {
      poly([[cx - 3, y - 1], [cx - 1, y + 1], [cx, y - 2], [cx + 2, y + 1], [cx + 4, y - 1], [cx + 4, y + 3], [cx + 2, y + 5], [cx - 1, y + 5], [cx - 3, y + 3]], (u) => u < cx - 1 ? l : u < cx + 2 ? m : d);
      px(cx - 2, y + 1, h); px(cx - 2, y + 2, h); px(cx, y - 1, l);
    }, "#3a1430");
  }
  function art(t) {
    panel(() => {
      rect(5, 7, 62, 30, vgrad(7, 36, ["#3183e0", "#4a9bea", "#6cb4f2", "#98d0f8", "#cdeefc"], 1.1));
      cloud(20 + wave(t, 48) * 2, 16, 1);
      cloud(53 - wave(t, 48) * 2, 21, 0.75);
      poly([[5, 33], [16, 27], [27, 33], [40, 29], [52, 34], [61, 28], [66, 31], [66, 44], [5, 44]], vgrad(27, 40, ["#a4d88a", "#86c878", "#6cb468"], 1));
      poly([[5, 38], [18, 34], [32, 38], [46, 35], [66, 39], [66, 46], [5, 46]], vgrad(34, 44, ["#6cbc52", "#55a446", "#47903e"], 1));
      rect(5, 40, 62, 25, vgrad(40, 64, ["#5fae44", "#4c9a3c", "#3a8236", "#2c6a30"], 1.2));
      for (let row = 0; row < 3; row++) {
        const y = 40 + row * 3;
        for (let x = 6 + (row % 2) * 2; x < 66; x += 4) {
          const c = (Math.floor((x + row * 9) / 13)) % 3, s = wave(t, 24, x * 0.2 + row) > 0.35 ? 1 : 0;
          const jy = noise(x, row) < 0.5 ? 0 : 1;
          const [d, m, l] = TULIP[c];
          px(x + s, y + jy, l);
          if (row) { px(x + s - 1, y + jy - 1, l); px(x + s + 1, y + jy - 1, m); px(x + s - 1, y + jy, m); px(x + s + 1, y + jy, d); px(x + s, y + jy + 1, d); }
          else px(x + s, y + jy + 1, d);
          px(x, y + jy + 2, "#2f7d34"); px(x - 1, y + jy + 3, "#86c650");
        }
      }
      for (let x = 9, i = 0; x < 68; x += 10, i++) tulip(x, 49 + (i % 2), (i + 2) % 3, Math.round(wave(t, 24, x * 0.11)));
      for (let x = 14, i = 0; x < 68; x += 11, i++) tulip(x, 55 + (i % 2) * 2, i % 3, Math.round(wave(t, 24, x * 0.11 + 0.6)));

      const bx = 42 + wave(t, 48) * 10, by = 30 + wave(t, 24) * 3, open = wave(t, 8, 1.2) > -0.2;
      part(() => {
        const w = open ? 0.75 : 0.4;
        for (const d of [-1, 1]) {
          poly([[bx + d, by], [bx + d * 2, by - 4], [bx + d * (1 + 6 * w), by - 4], [bx + d * (1 + 5 * w), by]], "#ff8a1e");
          poly([[bx + d, by + 1], [bx + d * (1 + 4 * w), by + 1], [bx + d * (1 + 3 * w), by + 4], [bx + d, by + 3]], "#ffb62e");
          px(bx + d * (1 + 3 * w), by - 2, "#fff2b0"); px(bx + d * (1 + 2 * w), by + 2, "#fff2b0");
        }
        line(bx, by - 2, bx, by + 3, "#3a2030");
      }, "#4a1c20");
      px(bx - 1, by - 4, "#3a2030"); px(bx + 1, by - 4, "#3a2030");
      for (const [x, y, ph] of [[12, 30, 0], [58, 40, 16], [30, 24, 32]]) {
        const fx = wrap(x + t * 1.5, 72), fy = y + wave(t, 24, ph) * 3;
        px(fx, fy, "#ffd3e4"); px(fx + 1, fy, "#ff8fbb");
      }
      twinkle(t, 4, 60, 11, 2); twinkle(t, 27, 38, 12, 1);
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_spring_flowers_16bit;
},
function(){
const bg_japanese_shrine_16bit = (() => {
  // 夕暮れの神社参道　12fps・48コマ
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728";
  let cur = main, mask = null, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6) return;
    const i = y * N + x;
    if (mask && !mask[i]) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[i] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (!mask || mask[i]) && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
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
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.62 * v + 0.6 * z), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function noise(x, y) {
    let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) % 1000 / 1000;
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function wrap(v, m) { return ((v % m) + m) % m; }
  const clip = new Uint8Array(N * N);
  for (let y = 7; y <= 64; y++) {
    for (let x = 5; x <= 66; x++) {
      const dx = Math.max(0, 10 - x, x - 61), dy = Math.max(0, 12 - y, y - 59);
      if (dx * dx + dy * dy <= 27) clip[y * N + x] = 1;
    }
  }
  function panel(draw) {
    mask = clip; draw(); mask = null;
    const k = col(K), s = col("#5b4a6e");
    for (let i = N; i < N * N - N; i++) {
      if (!clip[i] && (clip[i - 1] || clip[i + 1] || clip[i - N] || clip[i + N])) main[i] = k;
    }
    for (let i = 66 * N; i < 67 * N; i++) if (!main[i] && main[i - N] === k) main[i] = s;
  }

  function torii(cx, top, bottom, half, w) {
    part(() => {
      const red = (x, y) => noise(x, y) < 0.06 ? "#ff8a5c" : "#d83a2c";
      for (const x of [cx - half, cx + half - w + 1]) {
        rect(x, top + w, w, bottom - top - w, (u) => u === x ? "#ff7046" : u === x + w - 1 ? "#8e1c2a" : "#d83a2c");
        rect(x - 1, bottom - w - 1, w + 2, w + 1, "#3a2436");
      }
      poly([[cx - half - w - 2, top - 1], [cx - half + 1, top + 1], [cx + half - 1, top + 1], [cx + half + w + 2, top - 1], [cx + half + w, top + w - 1], [cx - half - w, top + w - 1]], red);
      line(cx - half - w - 2, top - 1, cx - half + 1, top + 1, "#4a2a48"); line(cx - half + 1, top + 1, cx + half - 1, top + 1, "#4a2a48"); line(cx + half - 1, top + 1, cx + half + w + 2, top - 1, "#4a2a48");
      rect(cx - half - 2, top + w * 2 + 2, half * 2 + 5, Math.max(1, w - 1), red);
      if (w > 2) { rect(cx - 2, top + w, 5, w + 3, "#3a2436"); rect(cx - 1, top + w + 1, 3, w + 1, "#ffcf5a"); rect(cx, top + w + 2, 1, w - 1, "#8e5a1c"); }
    }, "#3a1024");
  }
  function lantern(x, base, s, t, ph) {
    const f = wave(t, 12, ph) + wave(t, 16, ph * 2);
    const lit = f > 0.5 ? "#fff6b0" : f > -0.8 ? "#ffd45c" : "#ffaa34";
    const h = Math.round(6 * s), hw = Math.round(3 * s);
    const top = base - Math.round(14 * s);
    oval(x, top + 4 * s, 6 * s, 5.5 * s, (u, v) => bayer(u, v) < (f > 0 ? 0.42 : 0.28) ? "#e8903c" : null);
    part(() => {
      const stoneC = (u) => u < x - 1 ? "#cfc6c4" : u <= x ? "#a89ea8" : "#716684";
      poly([[x - hw - 2, top + 2 * s], [x - 1, top - s], [x + 1, top - s], [x + hw + 2, top + 2 * s]], stoneC);
      rect(x - hw, top + Math.round(2 * s), hw * 2 + 1, h, stoneC);
      rect(x - hw + 1, top + Math.round(3 * s), hw * 2 - 1, h - Math.round(2 * s), lit);
      rect(x - hw - 1, top + Math.round(2 * s) + h, hw * 2 + 3, Math.max(1, Math.round(1.5 * s)), stoneC);
      rect(x - Math.max(0, hw - 2), top + Math.round(3.5 * s) + h, Math.max(0, hw - 2) * 2 + 1, Math.round(5 * s), stoneC);
      rect(x - hw, base - Math.max(1, Math.round(s)), hw * 2 + 1, Math.max(2, Math.round(2 * s)), stoneC);
    }, "#241830");
    if (s > 0.7) { line(x, top + Math.round(3 * s), x, top + Math.round(2 * s) + h - 1, "#8a4a34"); }
    px(x - 1, top + Math.round(4 * s), "#ffffff");
  }
  function art(t) {
    panel(() => {
      rect(5, 7, 62, 38, vgrad(7, 42, ["#332a68", "#553778", "#86447c", "#bc566e", "#ec7c58", "#ffb066", "#ffd490"], 1.1));
      for (const [x, y] of [[23, 10], [46, 9], [36, 8]]) if (wave(t, 24, x) > 0) px(x, y, "#fff0d0");
      poly([[5, 34], [16, 30], [28, 39], [36, 37], [44, 39], [56, 29], [66, 33], [66, 48], [5, 48]], "#5a3262");
      rect(5, 41, 62, 24, vgrad(41, 64, ["#473050", "#38273e", "#2a1e30", "#1e1626"], 1));
      const path0 = [[31, 40], [41, 40], [56, 65], [16, 65]];
      poly(path0, vgrad(40, 64, ["#d48a78", "#a87a80", "#877084", "#6c6078"], 1));
      for (const y of [42, 45, 49, 54, 60]) {
        const k = (y - 40) / 25;
        line(31 - 15 * k, y, 41 + 15 * k, y, "#4e3e58");
        line(32 - 15 * k, y + 1, 40 + 15 * k, y + 1, "#b49098");
      }
      line(36, 40, 33, 49, "#4e3e58"); line(38, 45, 42, 54, "#4e3e58"); line(29, 54, 27, 65, "#4e3e58"); line(43, 60, 45, 65, "#4e3e58");

      const s = Math.round(wave(t, 24)), s2 = Math.round(wave(t, 24, 2.5));
      const leaves = [[8, 25, 8, 9, s], [17, 35, 6, 6, s2], [7, 39, 7, 8, 0], [64, 24, 8, 9, s2], [55, 35, 6, 6, s], [65, 38, 7, 8, 0], [24, 38, 4, 4, s], [48, 38, 4, 4, s2]];
      for (const [x, y, rx, ry, d] of leaves) {
        part(() => oval(x + d, y, rx, ry, ball(x + d, y, rx + 1, ry + 1, ["#1e1c3a", "#29294a", "#3a3a58", "#5c4a5e"], 0.9)), "#181230");
        for (let k = 0; k < 5; k++) {
          const fx = x + d + (noise(x, k) - 0.3) * rx, fy = y + (noise(y, k) - 0.8) * ry;
          px(fx, fy, "#a8605e"); px(fx + 1, fy, "#7c4a62");
        }
      }

      torii(36, 29, 42, 5, 2);
      lantern(28, 45, 0.5, t, 4); lantern(44, 45, 0.5, t, 5);
      torii(36, 22, 48, 11, 2);
      lantern(22, 53, 0.75, t, 2); lantern(50, 53, 0.75, t, 3);
      torii(36, 13, 57, 20, 3);
      lantern(11, 62, 1.1, t, 0); lantern(61, 62, 1.1, t, 1);

      for (let i = 0; i < 6; i++) {
        const a = wrap(t + i * 8, 48) / 48;
        const x = 10 + i * 10 + wave(wrap(t + i * 8, 48), 24, i) * 3, y = 24 + a * 38;
        px(x, y, "#ffa838"); px(x + 1, y, "#e0503a");
        if (wave(t, 12, i) > 0) px(x, y - 1, "#ffd060"); else px(x + 1, y + 1, "#b83040");
      }
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_japanese_shrine_16bit;
}
]);
