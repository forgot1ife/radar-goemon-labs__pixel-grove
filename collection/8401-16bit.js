window.pixelBatch("8401-16bit",[
function(){
const electric_fruit_peeler_spin_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const post = [];
  const cache = {};
  let cur = main;
  const K = "#251728", W = "#fffefd";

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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = rgb(v);
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function O(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function P(p, c) {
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
  function L(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) R(x, y, 2, 2, c);
      else O(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function PA(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) L(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function AR(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    PA(p, c, w);
  }
  // 部品ごとに別の層へ描き、濃色の輪郭を付けてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 陰影はすべて左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / (rx + 0.5), v = (y - cy) / (ry + 0.5);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  function vcyl(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function hcyl(y0, y1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function grad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 輪郭を付けない光や粒
  function G(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) post.push(y * N + x, rgb(c));
  }
  function spark(x, y, r, c = "#ffe66d") {
    if (r < 1) return;
    G(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      G(x - k, y, col); G(x + k, y, col); G(x, y - k, col); G(x, y + k, col);
    }
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 2, 3, 3, 2, 2, 1][k], c);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const WH = ["#8b93b0", "#b9c2da", "#dde4f2", "#f6f8ff", "#ffffff"];
  const SV = ["#57607e", "#8791ad", "#c2cbe0", "#f2f6ff"];
  const AP = ["#6e0f24", "#a3162c", "#d42a35", "#f0503f", "#ff8a68"];
  const FL = ["#d9a65c", "#f0c97e", "#ffe4a3", "#fff3cc"];
  function art(t) {
    const spin = t / 24;
    part(() => P([[49, 12], [57, 10], [60, 13], [60, 56], [49, 56]], vcyl(49, 60, WH)));
    part(() => O(54, 10, 5, 4, ball(54, 10, 5, 4, AP)));
    part(() => { P([[10, 51], [58, 51], [62, 56], [6, 56]], grad(51, 56, ["#ffffff", "#dde4f2"])); R(6, 56, 57, 7, hcyl(54, 66, WH)); });
    R(8, 60, 53, 1, "#8b93b0");
    part(() => O(15, 59, 2, 2, t % 16 < 8 ? "#58e07a" : "#2f9c58"));
    part(() => R(45, 58, 9, 2, "#e8414a"));
    part(() => R(26, 40, 5, 13, vcyl(26, 30, SV)));
    part(() => O(28, 52, 8, 2, ball(28, 52, 8, 2, SV)));
    part(() => {
      O(28, 29, 16, 15, ball(28, 29, 16, 15, AP, 0.7));
    });
    // 剥けた果肉と回転する皮の筋
    for (let y = 14; y <= 44; y++) for (let x = 12; x <= 44; x++) {
      const u = (x - 28) / 16.3, v = (y - 29) / 15.3;
      if (u * u + v * v > 0.97) continue;
      const lon = Math.asin(u / Math.sqrt(1 - v * v + 0.001)) / Math.PI;
      const edge = 29 + 4 * u + Math.sin(lon * 9 - spin * Math.PI * 2) * 1.2;
      const band = (((lon * 3 - spin * 3 + v) % 1) + 1) % 1;
      if (y < edge) px(x, y, ball(28, 29, 16, 15, band < 0.12 ? ["#c28c48", "#d9a65c", "#f0c97e", "#ffe4a3"] : FL));
      else if (y < edge + 1) px(x, y, "#7d0f22");
      else if (band < 0.1) px(x, y, ball(28, 29, 16, 15, ["#520a1c", "#7d0f22", "#a3162c", "#d42a35"]));
      else if ((x * 7 + Math.floor(lon * 40 - spin * 31) * 5 + y * 3) % 31 === 0) px(x, y, "#ffc48a");
    }
    R(19, 20, 3, 2, W); px(18, 22, W);
    part(() => { L(28, 14, 30, 8, "#6b3a1e", 2); });
    part(() => P([[30, 11], [34, 7], [39, 7], [35, 12]], "#4fae4a"));
    L(31, 10, 36, 8, "#a5e06a");
    // 銀アームと刃
    part(() => { L(52, 36, 46, 30, vcyl(44, 54, SV), 4); });
    part(() => { P([[40, 25], [47, 27], [47, 33], [40, 35], [43, 30]], vcyl(40, 47, SV)); });
    L(41, 27, 41, 33, "#ffffff");
    part(() => O(52, 36, 2, 2, ball(52, 36, 2, 2, SV)));
    // 螺旋に垂れる皮
    const pts = [];
    for (let i = 0; i <= 44; i++) {
      const s = i / 44, a = s * 15 - t * Math.PI / 6;
      pts.push([42 + Math.sin(a) * (2 + 4 * Math.min(1, s * 2)) - s * 1, 33 + s * 24 + Math.cos(a) * 1.5, Math.cos(a)]);
    }
    for (const front of [false, true]) {
      part(() => {
        for (let i = 1; i < pts.length; i++) {
          const q = pts[i];
          if ((q[2] >= 0) !== front) continue;
          L(pts[i - 1][0], pts[i - 1][1], q[0], q[1], front ? "#e0333a" : "#ffd488", 2);
        }
      });
      if (front) for (let i = 2; i < pts.length; i += 2) if (pts[i][2] > 0.6) px(pts[i][0], pts[i][1], "#ff8a68");
    }
    twinkle(t, 6, 43, 24);
    twinkle(t, 30, 17, 19);
  }

  return function(frame = 0) {
    main.fill(0); post.length = 0; cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < post.length; i += 2) main[post[i]] = post[i + 1];
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return electric_fruit_peeler_spin_16bit;
},
function(){
const watercolor_masking_pen_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const post = [];
  const cache = {};
  let cur = main;
  const K = "#251728", W = "#fffefd";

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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = rgb(v);
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function O(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function P(p, c) {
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
  function L(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) R(x, y, 2, 2, c);
      else O(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function PA(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) L(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function AR(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    PA(p, c, w);
  }
  // 部品ごとに別の層へ描き、濃色の輪郭を付けてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 陰影はすべて左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / (rx + 0.5), v = (y - cy) / (ry + 0.5);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  function vcyl(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function hcyl(y0, y1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function grad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 輪郭を付けない光や粒
  function G(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) post.push(y * N + x, rgb(c));
  }
  function spark(x, y, r, c = "#ffe66d") {
    if (r < 1) return;
    G(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      G(x - k, y, col); G(x + k, y, col); G(x, y - k, col); G(x, y + k, col);
    }
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 2, 3, 3, 2, 2, 1][k], c);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const BODY = ["#8e97b5", "#bdc6dc", "#e3e9f5", "#fbfcff", "#ffffff"];
  const AQ = ["#10647f", "#1795b4", "#2cc4da", "#70e4ee", "#c4fbfa"];
  const SV = ["#4d5573", "#8791ad", "#c2cbe0", "#f2f6ff"];
  function axis(a, b, r, ramp) {
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy);
    let nx = -dy / d, ny = dx / d;
    if (ny < 0) { nx = -nx; ny = -ny; }
    const r0 = r[0], r1 = r[1];
    P([[a[0] - nx * r0, a[1] - ny * r0], [b[0] - nx * r1, b[1] - ny * r1], [b[0] + nx * r1, b[1] + ny * r1], [a[0] + nx * r0, a[1] + ny * r0]], (x, y) => {
      const s = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (d * d)));
      const v = ((x - a[0]) * nx + (y - a[1]) * ny) / (r0 + (r1 - r0) * s + 0.5);
      return pick(ramp, Math.max(0, Math.cos((v + 0.4) * 1.15)), x, y, 0.6);
    });
  }
  function art(t) {
    const bob = t < 8 ? 0 : Math.round(wave(t - 8, 40));
    part(() => axis([51, 13 + bob], [25, 39 + bob], [6, 6], BODY));
    part(() => axis([39, 25 + bob], [31, 33 + bob], [6.4, 6.4], ["#1795b4", "#2cc4da", "#70e4ee", "#c4fbfa", "#ffffff"]));
    part(() => { O(35, 29 + bob, 2, 2, "#1795b4"); P([[36, 25 + bob], [37, 29 + bob], [33, 27 + bob]], "#1795b4"); });
    px(34, 28 + bob, "#c4fbfa");
    part(() => axis([25, 39 + bob], [18, 46 + bob], [6, 3], AQ));
    for (let k = 0; k < 3; k++) L(22 - k * 2, 38 + k * 2 + bob, 27 - k * 2, 43 + k * 2 + bob, "#1795b4");
    part(() => axis([18, 46 + bob], [15, 49 + bob], [3, 2.2], SV));
    part(() => L(15, 49 + bob, 13, 51 + bob, "#f2f6ff"));
    part(() => axis([56, 11 + bob], [46, 21 + bob], [6, 7.2], AQ));
    part(() => axis([48, 16 + bob], [45, 19 + bob], [7.6, 7.6], SV));
    part(() => { L(57, 12 + bob, 52, 21 + bob, "#70e4ee", 2); O(52, 22 + bob, 1.5, 1.5, "#c4fbfa"); });
    L(49, 12 + bob, 52, 9 + bob, "#e8ffff");
    L(28, 31 + bob, 42, 17 + bob, "#ffffff");
    // 雫と描き線
    const tip = [13, 53 + bob];
    if (t < 8) {
      const r = t < 3 ? 1 : 2;
      part(() => { O(tip[0], tip[1] + Math.floor(t / 2), r, r, "#8fe9f2"); }, "#10647f");
      G(tip[0] - 1, tip[1] + Math.floor(t / 2) - 1, W);
    } else if (t < 12) {
      const y = 56 + (t - 8) * 2;
      part(() => { O(13, y, 2, 2, "#8fe9f2"); px(13, y - 3, "#8fe9f2"); }, "#10647f");
      G(12, y - 1, W);
    }
    const grow = t >= 12 && t < 28 ? (t - 11) / 16 : t >= 28 && t < 42 ? 1 : 0;
    const cut = t >= 42 ? (t - 41) / 7 : 0;
    const len = t >= 42 ? 1 : grow;
    if (len > 0) {
      part(() => {
        for (let i = Math.round(cut * 44); i <= len * 44; i++) {
          const x = 12 + i, y = 60 - Math.round(Math.sin(i / 7) * 2);
          R(x, y, 1, 2, "#8fe9f2");
          if (i % 9 < 4) px(x, y, "#c4fbfa");
        }
        if (cut < 0.15) O(13, 60, 2, 1.5, "#8fe9f2");
      }, "#1795b4");
      if (len < 1) spark(12 + Math.round(len * 44), 59, 2, "#c4fbfa");
    }
    if (t >= 10 && t < 14) { G(8, 58, "#70e4ee"); G(19, 58, "#70e4ee"); G(10, 56, "#c4fbfa"); }
    twinkle(t, 2, 54, 11, "#c4fbfa");
    twinkle(t, 30, 30, 30, "#c4fbfa");
    twinkle(t, 36, 46, 61, "#c4fbfa");
  }

  return function(frame = 0) {
    main.fill(0); post.length = 0; cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < post.length; i += 2) main[post[i]] = post[i + 1];
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return watercolor_masking_pen_16bit;
},
function(){
const revolving_lazy_susan_table_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const post = [];
  const cache = {};
  let cur = main;
  const K = "#251728", W = "#fffefd";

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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = rgb(v);
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function O(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function P(p, c) {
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
  function L(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) R(x, y, 2, 2, c);
      else O(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function PA(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) L(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function AR(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    PA(p, c, w);
  }
  // 部品ごとに別の層へ描き、濃色の輪郭を付けてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 陰影はすべて左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / (rx + 0.5), v = (y - cy) / (ry + 0.5);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  function vcyl(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function hcyl(y0, y1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function grad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 輪郭を付けない光や粒
  function G(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) post.push(y * N + x, rgb(c));
  }
  function spark(x, y, r, c = "#ffe66d") {
    if (r < 1) return;
    G(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      G(x - k, y, col); G(x + k, y, col); G(x, y - k, col); G(x, y + k, col);
    }
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 2, 3, 3, 2, 2, 1][k], c);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const WOOD = ["#3d0c14", "#591220", "#7a1c28", "#9c2c30", "#bd4538", "#dc6c4a"];
  const GLASS = ["#5e9fb4", "#86c4d0", "#aee0e2", "#d8f6f2"];
  const PORC = ["#8b93b0", "#c3cbe0", "#eef2fc", "#ffffff"];
  function art(t) {
    const th = t / 48 * Math.PI * 2 + 0.5;
    part(() => { P([[16, 38], [21, 40], [15, 54], [11, 63], [8, 61], [12, 50]], vcyl(8, 21, WOOD)); P([[52, 38], [47, 40], [53, 54], [57, 63], [60, 61], [56, 50]], vcyl(47, 62, WOOD)); });
    part(() => { R(28, 38, 13, 19, vcyl(28, 40, WOOD)); O(34, 46, 8, 3, ball(34, 46, 8, 3, WOOD)); });
    part(() => { P([[30, 54], [38, 54], [45, 62], [40, 63], [34, 59], [28, 63], [23, 62]], grad(52, 63, ["#bd4538", "#7a1c28", "#591220"])); });
    part(() => O(34, 33, 29, 14, vcyl(5, 63, WOOD)));
    part(() => O(34, 29, 29, 14, ball(34, 29, 34, 20, ["#591220", "#7a1c28", "#9c2c30", "#bd4538", "#dc6c4a"], 0.9)), "#4a0f18");
    AR(34, 29, 26, 12, 0, Math.PI * 2, "#dc6c4a");
    AR(34, 29, 26, 12, 0.1, 2.9, "#e8a04a");
    for (const [y, a, b] of [[20, 13, 27], [39, 12, 24], [37, 48, 59], [22, 47, 56]]) L(a, y, b, y, "#7a1c28");
    part(() => O(34, 29, 20, 10, "#4f8294"));
    part(() => O(34, 27, 20, 10, ball(34, 27, 25, 15, GLASS, 1)), "#3a6c80");
    O(34, 27, 13, 6, (x, y) => (x + y * 2) % 5 === 0 ? "#c58a86" : null);
    for (let k = 0; k < 12; k++) {
      const a = th + k * Math.PI / 6;
      px(34 + Math.cos(a) * 18, 27 + Math.sin(a) * 8.6, "#e8fffc");
      px(34 + Math.cos(a) * 18 + 1, 27 + Math.sin(a) * 8.6, "#4f8294");
    }
    AR(34, 27, 15, 7, th + 2.2, th + 3.4, "#ffffff");
    AR(34, 27, 15, 7, th - 0.7, th + 0.1, "#e8fffc");
    const items = [0, 1, 2].map(k => {
      const a = th + k * Math.PI * 2 / 3;
      return [k, 34 + Math.cos(a) * 12, 27 + Math.sin(a) * 6];
    }).sort((a, b) => a[2] - b[2]);
    for (const [k, fx, fy] of items) {
      const x = Math.round(fx), y = Math.round(fy);
      O(x + 1, y + 1, 6, 2, "#4f8294");
      if (k === 0) {
        part(() => { O(x, y - 4, 5, 4, ball(x, y - 4, 5, 4, PORC)); });
        part(() => PA([[x + 4, y - 5], [x + 7, y - 7], [x + 8, y - 8]], "#c3cbe0", 2));
        part(() => AR(x - 5, y - 4, 2, 3, 1.6, 4.7, "#c3cbe0"));
        part(() => { O(x, y - 8, 2, 1, "#2d5fb8"); px(x, y - 10, "#2d5fb8"); });
        R(x - 3, y - 3, 7, 1, "#2d5fb8");
      } else if (k === 1) {
        part(() => O(x, y - 1, 7, 3, ball(x, y - 1, 7, 3, PORC)));
        part(() => { O(x - 2, y - 3, 2, 2, ball(x - 2, y - 3, 2, 2, ["#b0611c", "#e89a30", "#ffd060"])); O(x + 3, y - 2, 2, 2, ball(x + 3, y - 2, 2, 2, ["#2c6e30", "#4fae4a", "#a5e06a"])); });
      } else {
        part(() => { P([[x - 5, y - 4], [x + 5, y - 4], [x + 3, y + 1], [x - 3, y + 1]], vcyl(x - 5, x + 5, PORC)); });
        part(() => O(x, y - 4, 5, 2, "#d9903a"));
        R(x - 4, y - 2, 9, 1, "#d04a48");
        const s = Math.round(wave(t, 16));
        G(x - 1 + s, y - 9, "#e8ecfa"); G(x - 1, y - 10, "#e8ecfa"); G(x - 1 - s, y - 11, "#e8ecfa");
      }
    }
    twinkle(t, 4, 14, 27, "#d8f6f2");
    twinkle(t, 27, 51, 33, "#d8f6f2");
  }

  return function(frame = 0) {
    main.fill(0); post.length = 0; cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < post.length; i += 2) main[post[i]] = post[i + 1];
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return revolving_lazy_susan_table_16bit;
},
function(){
const fiber_optic_splicer_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const post = [];
  const cache = {};
  let cur = main;
  const K = "#251728", W = "#fffefd";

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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = rgb(v);
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function O(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function P(p, c) {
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
  function L(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) R(x, y, 2, 2, c);
      else O(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function PA(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) L(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function AR(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    PA(p, c, w);
  }
  // 部品ごとに別の層へ描き、濃色の輪郭を付けてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 陰影はすべて左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / (rx + 0.5), v = (y - cy) / (ry + 0.5);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  function vcyl(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function hcyl(y0, y1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function grad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 輪郭を付けない光や粒
  function G(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) post.push(y * N + x, rgb(c));
  }
  function spark(x, y, r, c = "#ffe66d") {
    if (r < 1) return;
    G(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      G(x - k, y, col); G(x + k, y, col); G(x, y - k, col); G(x, y + k, col);
    }
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 2, 3, 3, 2, 2, 1][k], c);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const YL = ["#8a5a08", "#c48a0c", "#eeb512", "#ffd530", "#fff07a"];
  const BK = ["#120d18", "#221c2e", "#362f47", "#4d4762"];
  const SV = ["#4d5573", "#8791ad", "#c2cbe0", "#f2f6ff"];
  function art(t) {
    const k = t % 24;
    const zap = k >= 8 && k < 16;
    part(() => P([[13, 5], [55, 5], [58, 9], [59, 32], [9, 32], [10, 9]], grad(5, 32, ["#fff07a", "#ffd530", "#eeb512", "#c48a0c"])));
    part(() => R(13, 9, 43, 21, grad(9, 30, ["#4d4762", "#362f47", "#221c2e"])));
    part(() => R(18, 12, 33, 15, "#0d3548"));
    R(19, 13, 31, 13, "#124a60");
    for (let x = 22; x < 49; x += 6) for (let y = 15; y < 25; y += 4) px(x, y, "#2c7488");
    const gap = k < 8 ? 6 - Math.floor(k / 2) : k < 20 ? 0 : 6;
    for (const [x0, x1] of [[19, 34 - gap], [34 + gap, 49]]) {
      R(x0, 17, x1 - x0 + 1, 5, "#5fd6e8"); R(x0, 17, x1 - x0 + 1, 1, "#c8fbff"); R(x0, 19, x1 - x0 + 1, 1, "#ffffff"); R(x0, 21, x1 - x0 + 1, 1, "#2894b0");
    }
    if (zap) { O(34, 19, 3 - (k % 2), 4, "#e8ffff"); px(34, 14, "#8ff0ff"); px(34, 24, "#8ff0ff"); }
    if (k >= 16 && k < 20) R(30, 24, 9, 1, "#70f090");
    for (let i = 0; i < 6; i++) px(21 + i * 2, 14, i <= k / 4 ? "#70f090" : "#2c7488");
    part(() => { R(17, 31, 7, 3, SV[1]); R(45, 31, 7, 3, SV[1]); });
    part(() => P([[9, 34], [59, 34], [62, 52], [6, 52]], grad(34, 52, ["#ffd530", "#eeb512"])));
    part(() => R(6, 53, 57, 9, hcyl(51, 66, YL)));
    part(() => P([[12, 37], [56, 37], [58, 50], [10, 50]], grad(37, 50, ["#221c2e", "#362f47", "#4d4762"])));
    // 左右の被覆と細線
    part(() => { PA([[6, 49], [9, 45], [15, 43]], "#ff8a2a", 3); });
    part(() => { PA([[62, 49], [59, 45], [53, 43]], "#3a8cff", 3); });
    part(() => { L(16, 43, 33, 43, "#e8ffff"); L(35, 43, 52, 43, "#e8ffff"); }, "#2894b0");
    for (const x of [15, 43]) {
      part(() => R(x, 40, 11, 8, hcyl(40, 47, SV)));
      R(x + 1, 43, 9, 1, "#2a2a44"); R(x + 1, 42, 9, 1, "#8ff0ff");
      part(() => R(x + 3, 39, 5, 2, "#eeb512"));
      px(x + 2, 46, "#4d5573"); px(x + 8, 46, "#4d5573");
    }
    part(() => { P([[30, 37], [32, 40], [28, 40]], SV[2]); P([[38, 37], [40, 40], [36, 40]], SV[2]); });
    R(33, 46, 3, 2, "#c2cbe0");
    for (let i = 0; i < 4; i++) {
      part(() => O(14 + i * 7, 57, 2, 2, ball(14 + i * 7, 57, 2, 2, BK)));
      px(13 + i * 7, 56, "#8791ad");
    }
    part(() => O(49, 57, 3, 2, ball(49, 57, 3, 2, ["#8a1424", "#d42a35", "#ff7a6a"])));
    part(() => R(55, 55, 4, 4, zap ? "#58e07a" : "#2a6848"));
    for (let x = 42; x <= 58; x += 4) L(x, 53, x - 2, 54, "#221c2e");
    if (zap) {
      const r = [2, 4, 6, 5, 6, 4, 3, 2][k - 8];
      spark(34, 43, r, "#6ad8ff");
      for (let i = 0; i < 6; i++) {
        const a = i * 1.05 + k, d = 3 + (k - 8);
        G(34 + Math.cos(a) * d, 43 + Math.sin(a) * d * 0.7, i % 2 ? "#8ff0ff" : "#4a9cff");
      }
      for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) G(34 + dx, 43 + dy, "#c8fbff");
    } else {
      G(34, 43, k < 8 ? "#4a9cff" : "#ffd488");
    }
  }

  return function(frame = 0) {
    main.fill(0); post.length = 0; cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < post.length; i += 2) main[post[i]] = post[i + 1];
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fiber_optic_splicer_16bit;
},
function(){
const tactile_bronze_city_map_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const post = [];
  const cache = {};
  let cur = main;
  const K = "#251728", W = "#fffefd";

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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = rgb(v);
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function O(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function P(p, c) {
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
  function L(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) R(x, y, 2, 2, c);
      else O(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function PA(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) L(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function AR(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    PA(p, c, w);
  }
  // 部品ごとに別の層へ描き、濃色の輪郭を付けてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 陰影はすべて左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / (rx + 0.5), v = (y - cy) / (ry + 0.5);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  function vcyl(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function hcyl(y0, y1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function grad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 輪郭を付けない光や粒
  function G(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) post.push(y * N + x, rgb(c));
  }
  function spark(x, y, r, c = "#ffe66d") {
    if (r < 1) return;
    G(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      G(x - k, y, col); G(x + k, y, col); G(x, y - k, col); G(x, y + k, col);
    }
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 2, 3, 3, 2, 2, 1][k], c);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const ST = ["#4a4a60", "#6a6c80", "#8f91a0", "#b4b4bc", "#d8d6d4"];
  const BR = ["#5a3210", "#8a5214", "#b9781c", "#e0a42c", "#ffd45c"];
  function house(x, y, w, h, d, shine) {
    part(() => {
      R(x, y, w, h, shine ? "#f4bc3c" : "#c8861e");
      P([[x + w, y], [x + w + d, y - d], [x + w + d, y + h - d], [x + w, y + h - 1]], "#8a5214");
      P([[x - 1, y], [x + Math.floor(w / 2), y - 4], [x + Math.ceil(w / 2) + d, y - 4 - d + 1], [x + w + d, y - d], [x + w, y]], shine ? "#fff0a0" : "#eeb838");
    }, "#3d1f0c");
    L(x, y, x + w - 1, y, "#ffd45c");
    for (let i = 1; i < w - 1; i += 3) R(x + i, y + 2, 1, 2, "#5a3210");
  }
  function art(t) {
    part(() => P([[21, 50], [47, 50], [50, 59], [18, 59]], vcyl(18, 50, ST)));
    part(() => R(12, 59, 45, 5, hcyl(58, 66, ST)));
    part(() => P([[12, 11], [56, 11], [62, 46], [6, 46]], grad(11, 46, ["#d8d6d4", "#b4b4bc", "#8f91a0"])));
    part(() => R(6, 46, 57, 6, hcyl(45, 55, ST)));
    for (let i = 0; i < 46; i++) {
      const x = 7 + (i * 23) % 55, y = 47 + (i * 3) % 5;
      px(x, y, i % 2 ? "#6a6c80" : "#d8d6d4");
    }
    part(() => P([[14, 14], [54, 14], [60, 43], [8, 43]], grad(14, 43, ["#b9781c", "#a0661a", "#8a5214"])), "#3d1f0c");
    PA([[15, 15], [53, 15], [59, 42]], "#e0a42c");
    part(() => PA([[50, 17], [44, 22], [42, 29], [31, 33], [26, 40]], "#2f8c84", 4), "#3d1f0c");
    PA([[50, 17], [44, 22], [42, 29], [31, 33], [26, 40]], "#54b8a4");
    L(12, 32, 33, 32, "#e0a42c"); L(46, 33, 57, 33, "#e0a42c"); L(30, 15, 30, 31, "#e0a42c"); L(36, 36, 56, 41, "#e0a42c");
    for (let i = 0; i < 26; i++) px(12 + (i * 17) % 44, 17 + (i * 11) % 25, "#5a3210");
    const s = (t % 48);
    const lit = i => (s - i * 5 + 48) % 48 < 6;
    house(16, 21, 6, 5, 2, lit(0));
    // 鐘塔
    part(() => { R(24, 13, 5, 14, "#c8861e"); R(29, 13, 2, 13, "#8a5214"); P([[23, 13], [27, 6], [31, 13]], lit(1) ? "#fff0a0" : "#eeb838"); }, "#3d1f0c");
    R(25, 15, 3, 3, "#5a3210"); px(26, 16, "#ffd45c"); R(25, 21, 1, 3, "#5a3210"); px(27, 5, "#ffd45c");
    house(33, 22, 6, 4, 2, lit(2));
    house(49, 27, 5, 4, 2, lit(3));
    house(13, 37, 7, 4, 2, lit(4));
    house(22, 27, 5, 3, 1, lit(5));
    house(34, 36, 5, 4, 2, lit(6));
    house(46, 37, 7, 4, 2, lit(7));
    for (const [x, y] of [[39, 17], [15, 29], [54, 37], [44, 34], [31, 39]]) {
      part(() => O(x, y, 2, 2, ball(x, y, 2, 2, BR)), "#3d1f0c");
    }
    const sweep = t * 3 - 30;
    for (let y = 15; y < 43; y++) {
      const x = Math.round(sweep + y * 0.6);
      if (x > 9 + (43 - y) * 0.2 && x < 58 - (43 - y) * 0.2 && (y % 2 === 0)) { G(x, y, "#ffe9a0"); }
    }
    const roofs = [[19, 18], [27, 8], [36, 19], [52, 24], [17, 34], [25, 24], [37, 33], [50, 34]];
    for (let i = 0; i < 8; i++) {
      const k = (s - i * 5 + 48) % 48;
      if (k < 6) spark(roofs[i][0], roofs[i][1], [1, 2, 3, 3, 2, 1][k]);
    }
  }

  return function(frame = 0) {
    main.fill(0); post.length = 0; cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < post.length; i += 2) main[post[i]] = post[i + 1];
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tactile_bronze_city_map_16bit;
},
function(){
const photoelectric_zinc_spark_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const post = [];
  const cache = {};
  let cur = main;
  const K = "#251728", W = "#fffefd";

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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = rgb(v);
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function O(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function P(p, c) {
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
  function L(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) R(x, y, 2, 2, c);
      else O(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function PA(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) L(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function AR(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    PA(p, c, w);
  }
  // 部品ごとに別の層へ描き、濃色の輪郭を付けてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 陰影はすべて左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / (rx + 0.5), v = (y - cy) / (ry + 0.5);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  function vcyl(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function hcyl(y0, y1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function grad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 輪郭を付けない光や粒
  function G(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) post.push(y * N + x, rgb(c));
  }
  function spark(x, y, r, c = "#ffe66d") {
    if (r < 1) return;
    G(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      G(x - k, y, col); G(x + k, y, col); G(x, y - k, col); G(x, y + k, col);
    }
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 2, 3, 3, 2, 2, 1][k], c);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const ZN = ["#4a5672", "#6c7a98", "#95a3bd", "#bdc9dc", "#e2eaf6", "#ffffff"];
  const DK = ["#1a1428", "#2f2745", "#4a3f66", "#6c5f8c"];
  const WD = ["#4a2418", "#6e3a20", "#94552c", "#bd7a40"];
  const BL = ["#1546a8", "#2a7ae8", "#62c4ff", "#d8f6ff"];
  function art(t) {
    part(() => { P([[14, 55], [58, 55], [61, 59], [10, 59]], "#bd7a40"); R(10, 59, 52, 5, hcyl(57, 66, WD)); });
    part(() => { R(27, 48, 7, 8, vcyl(27, 33, DK)); R(45, 46, 7, 10, vcyl(45, 51, DK)); });
    part(() => P([[11, 46], [49, 50], [49, 54], [11, 50]], "#6c7a98"));
    part(() => P([[49, 50], [62, 36], [62, 40], [49, 54]], "#4a5672"));
    part(() => P([[11, 46], [28, 33], [62, 36], [49, 50]], (x, y) => pick(ZN, 0.95 - (x - 11) / 75 - (y - 33) / 45, x, y, 0.8)));
    for (let i = 0; i < 6; i++) L(19 + i * 7, 45 - (i % 3) * 2, 26 + i * 6, 39 - (i % 2) * 2, i % 2 ? "#ffffff" : "#bdc9dc");
    L(12, 46, 49, 50, "#ffffff");
    // 紫外線ランプと光束
    const hit = [36, 42];
    P([[11, 18], [18, 11], [hit[0] + 7, hit[1] - 2], [hit[0] - 5, hit[1] + 3]], (x, y) => ((x + y) % 2 === 0 ? "#a45cf0" : null));
    P([[13, 16], [16, 13], [hit[0] + 3, hit[1] - 1], [hit[0] - 2, hit[1] + 1]], "#b974ff");
    L(15, 15, hit[0], hit[1], "#ecd0ff", 2);
    for (let k = 0; k < 4; k++) {
      const s = ((t + k * 6) % 24) / 24;
      const x = 15 + (hit[0] - 15) * s, y = 15 + (hit[1] - 15) * s;
      G(x, y, W); G(x + 1, y + 1, W); G(x - 2, y + 3, "#ecd0ff");
    }
    part(() => P([[5, 13], [13, 5], [22, 13], [13, 22]], (x, y) => pick(DK, 1 - (x + y - 16) / 26, x, y, 0.6)));
    part(() => P([[13, 21], [21, 13], [23, 16], [16, 23]], "#a45cf0"));
    L(15, 21, 21, 15, "#ecd0ff");
    L(8, 11, 12, 7, "#8c7fb0");
    O(36, 42, 6 + (t % 4 < 2 ? 1 : 0), 2, "#ecd0ff"); O(36, 42, 3, 1, W);
    // 飛び出す電子
    const vel = [[9, 26], [19, 20], [24, 30], [14, 33], [3, 30], [26, 14]];
    for (let i = 0; i < 6; i++) {
      const s = ((t + i * 4) % 24) / 24;
      const at = u => [hit[0] + vel[i][0] * u, hit[1] - 3 - vel[i][1] * 2.1 * u * (1 - u * 0.6)];
      const p = at(s);
      for (let j = 1; j <= 3; j++) {
        const q = at(Math.max(0, s - j * 0.07));
        if (s > j * 0.07) G(q[0], q[1], j < 2 ? "#62c4ff" : "#2a7ae8");
      }
      if (s < 0.9) {
        part(() => O(p[0], p[1], 2, 2, ball(p[0], p[1], 2, 2, BL)), "#0e2a6e");
        G(p[0] - 1, p[1] - 1, W);
      } else spark(p[0], p[1], 2, "#62c4ff");
    }
  }

  return function(frame = 0) {
    main.fill(0); post.length = 0; cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < post.length; i += 2) main[post[i]] = post[i + 1];
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return photoelectric_zinc_spark_16bit;
},
function(){
const coral_microatoll_ring_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const post = [];
  const cache = {};
  let cur = main;
  const K = "#251728", W = "#fffefd";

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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = rgb(v);
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function O(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function P(p, c) {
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
  function L(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) R(x, y, 2, 2, c);
      else O(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function PA(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) L(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function AR(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    PA(p, c, w);
  }
  // 部品ごとに別の層へ描き、濃色の輪郭を付けてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 陰影はすべて左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / (rx + 0.5), v = (y - cy) / (ry + 0.5);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  function vcyl(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function hcyl(y0, y1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function grad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 輪郭を付けない光や粒
  function G(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) post.push(y * N + x, rgb(c));
  }
  function spark(x, y, r, c = "#ffe66d") {
    if (r < 1) return;
    G(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      G(x - k, y, col); G(x + k, y, col); G(x, y - k, col); G(x, y + k, col);
    }
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 2, 3, 3, 2, 2, 1][k], c);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const SEA = ["#0e8a8c", "#16ac9e", "#35c9af", "#6ee0c2", "#a8f0d6"];
  const OR = ["#8c2a14", "#c4481c", "#ee7226", "#ff9c40", "#ffd07a"];
  const PK = ["#8a1c50", "#c23470", "#ee5c92", "#ff8cb0", "#ffc8da"];
  const DEAD = ["#8a6e50", "#b0946c", "#d4bc90", "#eedfb8"];
  function art(t) {
    part(() => {
      const pts = [];
      for (let i = 0; i < 36; i++) {
        const a = i / 36 * Math.PI * 2, r = 1 + 0.035 * Math.sin(a * 7);
        pts.push([34 + Math.cos(a) * 28 * r, 37 + Math.sin(a) * 21.5 * r]);
      }
      P(pts, (x, y) => {
        const d = Math.hypot((x - 34) / 28, (y - 37) / 21.5);
        return pick(SEA, 0.25 + d * 0.7 - (y - 37) / 110, x, y, 0.9);
      });
    }, "#085a66");
    for (let k = 0; k < 9; k++) {
      const x = 10 + (k * 19) % 45, y = [19, 56, 21, 54, 30, 45, 18, 57, 37][k];
      const dx = Math.round(wave(t + k * 5, 24) * 1.5);
      L(x + dx, y, x + 3 + dx, y, "#c8fcea");
    }
    O(34, 41, 25, 16, "#0c7880");
    // 環の内側の水面と小波
    O(34, 37, 18, 10, (x, y) => pick(["#0a6e84", "#10909a", "#22b4ac", "#5cd6c0"], 0.1 + Math.hypot((x - 34) / 18, (y - 37) / 10) * 0.75, x, y, 0.7));
    const blobs = [];
    for (let i = 0; i < 26; i++) {
      const a = i / 26 * Math.PI * 2 + 0.06;
      blobs.push([34 + Math.cos(a) * 21, 36 + Math.sin(a) * 13.5, i]);
    }
    blobs.sort((a, b) => a[1] - b[1]);
    const ring = front => {
      for (const [x, y, i] of blobs) {
        if ((y > 36) !== front) continue;
        const ramp = (i * 5 + (i >> 2)) % 3 === 0 ? PK : OR;
        const ox = x + Math.cos(i / 26 * 6.283) * 2, r = 4 + (i * 7) % 3 * 0.5;
        part(() => {
          O(ox, y + 2, r, r, ball(ox, y + 2, r, r, [ramp[0], ramp[0], ramp[1], ramp[2]]));
          O(ox, y, r, r - 0.5, ball(ox, y, r, r, ramp));
        }, "#5a1a20");
        part(() => O(34 + (x - 34) * 0.88, y - 2, 3, 2, ball(34 + (x - 34) * 0.88, y - 2, 3, 2, DEAD)), "#6e4a34");
        px(ox - 1, y - 1, ramp[4]); px(ox + 2, y + 1, ramp[1]);
      }
    };
    ring(false);
    for (let k = 0; k < 3; k++) {
      const s = ((t + k * 8) % 24) / 24;
      const rx = 4 + s * 12, ry = 2 + s * 6;
      for (const [a0, a1] of [[0.2, 1.3], [1.9, 2.8], [3.5, 4.4], [5.0, 5.9]]) AR(34, 38, rx, ry, a0 + k, a1 + k - (s > 0.75 ? 0.5 : 0), s > 0.7 ? "#ffffff" : "#b8f4e0");
    }
    const fx = Math.round(34 + wave(t, 48) * 7), dir = Math.cos(t / 48 * Math.PI * 2) > 0 ? 1 : -1;
    part(() => { O(fx, 37, 3, 2, "#ffe23c"); P([[fx - 2 * dir, 37], [fx - 5 * dir, 35], [fx - 5 * dir, 39]], "#ffb020"); }, "#5a3a08");
    px(fx + 2 * dir, 36, K); L(fx - dir, 35, fx - dir, 39, "#2a7ae8");
    ring(true);
    twinkle(t, 3, 11, 28, "#c8fcea");
    twinkle(t, 19, 55, 22, "#c8fcea");
    twinkle(t, 33, 52, 56, "#c8fcea");
  }

  return function(frame = 0) {
    main.fill(0); post.length = 0; cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < post.length; i += 2) main[post[i]] = post[i + 1];
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return coral_microatoll_ring_16bit;
},
function(){
const bg_moss_overgrown_greenhouse_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const post = [];
  const cache = {};
  let cur = main;
  const K = "#251728", W = "#fffefd";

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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = rgb(v);
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function O(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function P(p, c) {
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
  function L(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) R(x, y, 2, 2, c);
      else O(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function PA(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) L(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function AR(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    PA(p, c, w);
  }
  // 部品ごとに別の層へ描き、濃色の輪郭を付けてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 陰影はすべて左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / (rx + 0.5), v = (y - cy) / (ry + 0.5);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  function vcyl(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function hcyl(y0, y1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function grad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 輪郭を付けない光や粒
  function G(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) post.push(y * N + x, rgb(c));
  }
  function spark(x, y, r, c = "#ffe66d") {
    if (r < 1) return;
    G(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      G(x - k, y, col); G(x + k, y, col); G(x, y - k, col); G(x, y + k, col);
    }
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 2, 3, 3, 2, 2, 1][k], c);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const SKY = ["#2e6a70", "#3f8c88", "#62b0a0", "#98d4b8", "#d4f2cc", "#fbffe0"];
  const IR = ["#8b93b0", "#c3cbe0", "#eef2fc", "#ffffff"];
  const LF = ["#14432c", "#1f6a34", "#35943c", "#5cbc44", "#a2e05a"];
  function inside(x, y) {
    if (y >= 30) return x >= 6 && x <= 62 && y <= 62;
    const u = (x - 34) / 28.4, v = (30 - y) / 25;
    return u * u + v * v <= 1;
  }
  function leaf(x, y, r, k) {
    O(x, y, r, r - 1, ball(x, y, r, r - 1, LF, 1));
    px(x + (k % 2 ? r : -r), y + 1, LF[2]); px(x + (k % 3) - 1, y + r, LF[1]);
  }
  function flower(x, y) {
    part(() => { R(x - 1, y, 3, 1, "#62a8ff"); R(x, y - 1, 1, 3, "#62a8ff"); }, "#173a7a");
    px(x, y, "#fff4a0"); px(x, y - 1, "#c4e4ff");
  }
  function art(t) {
    part(() => {
      for (let y = 5; y <= 62; y++) for (let x = 6; x <= 62; x++) if (inside(x, y)) px(x, y, grad(4, 58, SKY.slice().reverse()));
    });
    // 奥の緑
    for (let i = 0; i < 11; i++) {
      const x = 8 + i * 5.2, y = 46 - (i * 7) % 9;
      O(x, y, 5, 6, (a, b) => inside(a, b) ? pick(["#1f5a50", "#2f7860", "#4a9a6c"], 0.8 - (b - y + 6) / 16, a, b, 1) : null);
    }
    P([[6, 50], [62, 50], [62, 62], [6, 62]], grad(50, 63, ["#4a7a4a", "#356240", "#234838"]));
    P([[29, 49], [39, 49], [48, 62], [20, 62]], grad(49, 63, ["#d8d0b0", "#b8ac8c", "#8c8268"]));
    for (const [x, y, w] of [[29, 53, 10], [26, 57, 16], [23, 61, 22]]) { L(x, y, x + w, y, "#70684e"); L(x + w / 2, y, x + w / 2 + 1, y + 3, "#70684e"); }
    // 割れたガラス屋根
    P([[20, 9], [27, 8], [23, 16]], "#1c3c4c"); P([[45, 12], [54, 20], [47, 21], [48, 17]], "#1c3c4c"); P([[37, 35], [44, 35], [41, 41]], "#24505a");
    L(20, 9, 27, 8, "#ffffff"); L(23, 16, 27, 8, "#ffffff"); L(47, 21, 48, 17, "#ffffff"); L(10, 36, 15, 42, "#e8fff4"); L(52, 30, 57, 36, "#e8fff4");
    // 光条
    const glow = Math.round(wave(t, 48) * 2);
    for (const [x0, w] of [[24, 4], [36, 6], [48, 3]]) {
      P([[x0, 6], [x0 + w, 6], [x0 - 14 + w + glow, 58], [x0 - 20 + glow, 58]], (x, y) => (inside(x, y) && (x + y * 3) % 4 === 0) ? "#f8ffd0" : null);
    }
    // 鉄骨
    part(() => {
      for (const x of [8, 21, 46, 59]) R(x, x === 8 || x === 59 ? 28 : 15, 2, x === 8 || x === 59 ? 35 : 38, vcyl(x, x + 2, IR));
      AR(34, 30, 25, 23, Math.PI, Math.PI * 2, IR[2], 2);
      AR(34, 30, 13, 23, Math.PI, Math.PI * 2, IR[1]);
      L(34, 7, 34, 30, IR[1]);
      R(8, 30, 53, 2, hcyl(30, 32, IR));
      R(21, 39, 26, 1, IR[1]);
      AR(34, 30, 7, 7, Math.PI, Math.PI * 2, IR[2]);
    }, "#3c4468");
    // 蔦と青い小花
    part(() => {
      const vine = [[9, 58], [10, 47], [8, 38], [11, 28], [13, 19], [19, 12], [27, 9], [35, 8]];
      PA(vine, LF[1], 2);
      vine.forEach((p, i) => { leaf(p[0] + 1, p[1], 3, i); leaf(p[0] - (i % 2) * 2 + 2, Math.min(57, p[1] + 5), 2, i + 1); });
      const vine2 = [[59, 56], [58, 45], [60, 35], [56, 24], [50, 15], [44, 10]];
      PA(vine2, LF[1], 2);
      vine2.forEach((p, i) => { leaf(p[0] - 1, p[1] + 1, i < 4 ? 3 : 2, i); });
      const sw = Math.round(wave(t, 24));
      for (const [x, len] of [[24, 14], [43, 19], [31, 7]]) {
        for (let k = 0; k < len; k++) {
          const dx = Math.round(wave(k, 14) * 1 + sw * k / len);
          px(x + dx, 10 + k, LF[1]);
          if (k % 4 === 2) { R(x + dx - 2, 10 + k, 2, 2, LF[3]); }
          if (k % 4 === 0) { R(x + dx + 1, 10 + k, 2, 2, LF[2]); }
        }
      }
    }, "#0d2a22");
    part(() => {
      for (let i = 0; i < 7; i++) { leaf(9 + i * 3, 57 + (i % 2) * 2, 3, i); leaf(59 - i * 3, 58 + (i % 3), 3, i); }
    }, "#0d2a22");
    for (const [x, y] of [[10, 25], [14, 17], [22, 11], [11, 43], [58, 40], [55, 23], [47, 12], [12, 56], [20, 59], [52, 57], [44, 60], [43, 28], [25, 23], [31, 16]]) flower(x, y);
    // 舞う花びらと光粒
    for (let i = 0; i < 7; i++) {
      const s = (t + i * 7) % 48;
      const x = 15 + (i * 13) % 38 + Math.round(wave(s + i * 3, 24) * 3), y = 12 + s;
      if (i % 2) { G(x, y, "#c4e4ff"); G(x + 1, y, "#62a8ff"); G(x, y + 1, "#ffffff"); }
      else { G(x, y, "#ffffd0"); if (s % 8 < 4) { G(x - 1, y, "#fff4a0"); G(x + 1, y, "#fff4a0"); G(x, y - 1, "#fff4a0"); G(x, y + 1, "#fff4a0"); } }
    }
  }

  return function(frame = 0) {
    main.fill(0); post.length = 0; cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < post.length; i += 2) main[post[i]] = post[i + 1];
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_moss_overgrown_greenhouse_16bit;
},
function(){
const printmaker_ink_brayer_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const post = [];
  const cache = {};
  let cur = main;
  const K = "#251728", W = "#fffefd";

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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = rgb(v);
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function O(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function P(p, c) {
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
  function L(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) R(x, y, 2, 2, c);
      else O(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function PA(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) L(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function AR(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    PA(p, c, w);
  }
  // 部品ごとに別の層へ描き、濃色の輪郭を付けてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 陰影はすべて左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / (rx + 0.5), v = (y - cy) / (ry + 0.5);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  function vcyl(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function hcyl(y0, y1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function grad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 輪郭を付けない光や粒
  function G(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) post.push(y * N + x, rgb(c));
  }
  function spark(x, y, r, c = "#ffe66d") {
    if (r < 1) return;
    G(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      G(x - k, y, col); G(x + k, y, col); G(x, y - k, col); G(x, y + k, col);
    }
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 2, 3, 3, 2, 2, 1][k], c);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const RD = ["#560a18", "#8c1424", "#c4202c", "#ee4438", "#ff8a6c", "#ffd4c4"];
  const SV = ["#4d5573", "#8791ad", "#c2cbe0", "#f2f6ff"];
  const HD = ["#120d18", "#241d31", "#3b3150", "#5c5078", "#9a8cb8"];
  const WD = ["#6e3a20", "#94552c", "#bd7a40", "#dea45c", "#f6cc86"];
  function art(t) {
    const roll = wave(t, 48);
    const dx = Math.round(roll * 3);
    // 版木とインク
    part(() => { P([[13, 50], [57, 50], [62, 57], [8, 57]], grad(50, 57, ["#f6cc86", "#dea45c", "#bd7a40"])); R(8, 57, 55, 6, grad(57, 63, ["#94552c", "#6e3a20"])); });
    P([[16, 51], [53, 51], [56, 55], [13, 55]], (x, y) => (x + y) % 7 === 0 ? "#3b3150" : "#171020");
    L(17 + dx, 52, 27 + dx, 52, "#6c5f8c"); L(38, 54, 48, 54, "#5c5078");
    for (let x = 11; x < 57; x += 6) { AR(x + 2, 61, 3, 2, Math.PI, Math.PI * 2, "#dea45c"); }
    // コの字金具と持ち手
    part(() => {
      PA([[11 + dx, 41], [8 + dx, 40], [9 + dx, 30], [27 + dx, 24], [33 + dx, 22]], SV[2], 3);
      PA([[44 + dx, 41], [48 + dx, 38], [46 + dx, 28], [33 + dx, 22]], SV[1], 3);
    });
    PA([[10 + dx, 30], [27 + dx, 24]], SV[3]);
    part(() => { L(33 + dx, 22, 41 + dx, 17, SV[1], 4); });
    part(() => {
      const a = [40 + dx, 18], b = [54 + dx, 9];
      L(a[0], a[1], b[0], b[1], HD[1], 8);
      L(a[0], a[1] - 1, b[0], b[1] - 1, HD[2], 5);
      L(a[0] + 1, a[1] - 3, b[0] - 1, b[1] - 2, HD[4]);
      O(b[0], b[1], 4, 4, ball(b[0], b[1], 4, 4, HD));
    });
    part(() => L(39 + dx, 15, 43 + dx, 21, SV[2], 2));
    // ゴムローラー
    const x0 = 12 + dx, x1 = 43 + dx, cy = 41;
    part(() => {
      O(x1, cy, 4, 10, RD[1]);
      R(x0, cy - 10, x1 - x0, 21, hcyl(cy - 10, cy + 10, RD.slice(0, 5)));
    });
    part(() => O(x0, cy, 4, 10, ball(x0, cy, 4, 10, RD)));
    part(() => O(x0, cy, 2, 3, ball(x0, cy, 2, 3, SV)));
    for (let k = 0; k < 3; k++) {
      const a = (t / 16 + k / 3) * Math.PI * 2;
      const c = Math.cos(a), y = Math.round(cy + Math.sin(a) * 9);
      if (c > 0.15) {
        L(x0 + 4, y, x1 - 1, y, c > 0.7 ? "#ff8a6c" : "#a81a28");
        if (c > 0.7) L(x0 + 7 + k * 3, y, x0 + 16 + k * 3, y, "#ffd4c4");
      }
    }
    L(x0 + 5, cy - 6, x1 - 4, cy - 6, "#ffd4c4");
    R(x0 + 8, cy - 7, 8, 1, "#ffffff");
    L(x0 + 4, cy + 9, x1 - 2, cy + 9, "#2a0c1c");
    twinkle(t, 8, x0 + 24, cy - 6);
    twinkle(t, 32, 33 + dx, 22);
  }

  return function(frame = 0) {
    main.fill(0); post.length = 0; cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < post.length; i += 2) main[post[i]] = post[i + 1];
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return printmaker_ink_brayer_16bit;
},
function(){
const char_canal_lock_keeper_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const post = [];
  const cache = {};
  let cur = main;
  const K = "#251728", W = "#fffefd";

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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = rgb(v);
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function O(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function P(p, c) {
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
  function L(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) R(x, y, 2, 2, c);
      else O(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function PA(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) L(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function AR(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    PA(p, c, w);
  }
  // 部品ごとに別の層へ描き、濃色の輪郭を付けてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 陰影はすべて左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / (rx + 0.5), v = (y - cy) / (ry + 0.5);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  function vcyl(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function hcyl(y0, y1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function grad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 輪郭を付けない光や粒
  function G(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) post.push(y * N + x, rgb(c));
  }
  function spark(x, y, r, c = "#ffe66d") {
    if (r < 1) return;
    G(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      G(x - k, y, col); G(x + k, y, col); G(x, y - k, col); G(x, y + k, col);
    }
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 2, 3, 3, 2, 2, 1][k], c);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const SKIN = ["#a85a44", "#e09070", "#ffc4a0", "#ffe0c4"];
  const NV = ["#141c48", "#22306c", "#34489c", "#5670c8"];
  const IRON = ["#232338", "#3c3e58", "#60647e", "#9498b0", "#d0d4e4"];
  const WD = ["#3e2014", "#613420", "#8a502c", "#b4743c"];
  function art(t) {
    const th = t / 24 * Math.PI * 2;
    const cx = 45, cy = 33;
    const hx = Math.round(cx + Math.cos(th) * 7), hy = Math.round(cy + Math.sin(th) * 7);
    const lean = Math.round(Math.cos(th));
    // 水門と水
    part(() => R(36, 47, 27, 14, grad(47, 61, ["#b4743c", "#8a502c", "#613420"])));
    for (let x = 42; x < 62; x += 7) L(x, 48, x, 60, WD[0]);
    part(() => { R(35, 45, 29, 3, hcyl(44, 49, IRON)); R(35, 53, 29, 2, IRON[1]); });
    for (const x of [38, 45, 52, 59]) px(x, 46, IRON[4]);
    part(() => { R(42, cy, 6, 13, vcyl(42, 47, IRON)); });
    // 足
    part(() => { P([[17, 45], [25, 45], [23, 58], [17, 58]], vcyl(16, 25, NV)); P([[24, 45], [32, 45], [34, 58], [28, 58]], vcyl(24, 34, NV)); });
    part(() => { O(19, 60, 5, 2, ball(19, 60, 5, 2, WD)); O(33, 60, 5, 2, ball(33, 60, 5, 2, WD)); });
    // 胴(ボーダーシャツ)
    part(() => P([[18 + lean, 28], [30 + lean, 28], [33, 37], [32, 46], [17, 46], [16 + lean, 36]], (x, y) => {
      const stripe = (y % 4) < 2;
      const l = 1 - (x - 16) / 19;
      return stripe ? pick(["#1c2c6c", "#2c46a0", "#4a68c8"], l, x, y, 0.4) : pick(["#a8b0cc", "#dce2f2", "#ffffff"], l + 0.1, x, y, 0.4);
    }));
    part(() => R(17, 45, 16, 3, WD[1]));
    R(24, 45, 3, 3, "#ffd45c");
    // 奥の腕
    part(() => { L(29 + lean, 31, 35, 37, "#2c46a0", 4); L(35, 37, hx + 1, hy + 1, SKIN[1], 3); });
    // 鉄の歯車ハンドル
    part(() => {
      for (let k = 0; k < 10; k++) {
        const a = th / 2 * 1.6 + k * Math.PI / 5;
        const aa = t / 48 * Math.PI * 2 + k * Math.PI / 5;
        O(cx + Math.cos(aa) * 14, cy + Math.sin(aa) * 14, 2, 2, IRON[2]);
      }
      for (let y = -13; y <= 13; y++) for (let x = -13; x <= 13; x++) {
        const d = Math.hypot(x, y);
        if (d <= 13.3 && d >= 9.6) px(cx + x, cy + y, pick(IRON, 0.55 - (x + y) / 38 + (d > 11.5 ? 0.05 : -0.1), cx + x, cy + y, 0.5));
      }
    });
    part(() => { for (let k = 0; k < 4; k++) { const a = t / 48 * Math.PI * 2 + k * Math.PI / 2; L(cx, cy, cx + Math.cos(a) * 11, cy + Math.sin(a) * 11, IRON[3], 2); } });
    part(() => O(cx, cy, 3, 3, ball(cx, cy, 3, 3, ["#7a4a10", "#b9781c", "#ffd45c", "#fff4b0"])));
    part(() => L(cx, cy, hx, hy, IRON[4], 2));
    part(() => O(hx, hy, 2, 2, ball(hx, hy, 2, 2, ["#7a1020", "#d42a35", "#ff8a6c"])));
    // 頭
    const x = 24 + lean;
    part(() => O(x, 19, 9, 9, ball(x, 19, 11, 11, SKIN)));
    part(() => { R(x - 10, 16, 4, 7, "#6b3a1e"); O(x - 7, 24, 2, 2, "#6b3a1e"); });
    part(() => O(x - 6, 21, 2, 2, SKIN[2]));
    part(() => { P([[x - 9, 15], [x - 8, 9], [x - 2, 6], [x + 6, 7], [x + 9, 12], [x + 9, 15]], ball(x, 11, 11, 7, NV)); });
    part(() => { R(x - 9, 14, 18, 2, "#141c48"); R(x + 4, 15, 9, 2, "#22306c"); });
    R(x + 1, 10, 3, 3, "#ffd45c"); px(x + 2, 9, "#fff4b0");
    if (t % 48 >= 40 && t % 48 < 43) { R(x, 20, 2, 1, K); R(x + 5, 20, 2, 1, K); }
    else { R(x + 1, 18, 2, 3, K); R(x + 6, 18, 2, 3, K); px(x + 1, 18, W); px(x + 6, 18, W); }
    R(x - 2, 22, 2, 1, "#ff8a8a"); R(x + 8, 22, 1, 1, "#ff8a8a");
    R(x + 3, 24, 3, 1, "#7a2030");
    // 手前の腕と両手
    part(() => { L(19 + lean, 31, 27, 40, "#dce2f2", 4); });
    L(21, 32, 23, 35, "#2c46a0", 2); L(25, 36, 27, 38, "#2c46a0", 2);
    part(() => { L(28, 40, hx - 2, hy + 1, SKIN[2], 3); });
    part(() => O(hx - 1, hy + 1, 2, 2, ball(hx - 1, hy + 1, 2, 2, SKIN)));
    part(() => O(hx + 2, hy + 2, 2, 2, SKIN[2]));
    // 水しぶき
    part(() => {
      for (let x = 35; x <= 63; x++) {
        const h = 59 + Math.round(wave(x * 3 + t, 24) * 1);
        for (let y = h; y <= 63; y++) px(x, y, y === h ? "#d8f6ff" : y < h + 2 ? "#62c4ff" : "#2a7ae8");
      }
    }, "#123a80");
    for (let i = 0; i < 6; i++) {
      const s = ((t + i * 2) % 12) / 12;
      const bx = 40 + i * 4 + (i < 3 ? -1 : 1) * s * 3;
      const by = 59 - Math.sin(s * Math.PI) * (5 + i % 3 * 2);
      if (s > 0.08 && s < 0.92) {
        part(() => R(bx, by, 2, 2, "#a8e8ff"), "#1a5ab0");
        G(bx, by, W);
      }
    }
    twinkle(t, 20, cx - 7, cy - 9);
  }

  return function(frame = 0) {
    main.fill(0); post.length = 0; cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    for (let i = 0; i < post.length; i += 2) main[post[i]] = post[i + 1];
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return char_canal_lock_keeper_16bit;
}
]);
