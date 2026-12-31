window.pixelBatch("8261-16bit",[
function(){
const electric_twin_pie_maker_16bit = (() => {
  // 二つの丸パイを焼く電気パイ焼き器　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  const cache = {}, later = [];
  let cur = main, skew = null;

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
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (skew) x += Math.round(skew(y));
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    cur[y * N + x] = rgb(c);
  }
  function erase(x, y) { cur[Math.round(y) * N + Math.round(x)] = 0; }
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
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 太さが r0 から r1 へ変わる筆線
  function taper(p, r0, r1, c) {
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
      for (let k = 0; k <= n; k++) {
        const u = (i - 1 + k / n) / (p.length - 1), r = r0 + (r1 - r0) * u;
        const x = a[0] + (b[0] - a[0]) * k / n, y = a[1] + (b[1] - a[1]) * k / n;
        if (r < 0.6) px(x, y, c); else oval(x, y, r, r, c);
      }
    }
  }
  function bez(a, b, c, n = 14) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      out.push([v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]]);
    }
    return out;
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
  function spin(p, cx, cy, a) {
    const s = Math.sin(a), k = Math.cos(a);
    return p.map(q => [cx + (q[0] - cx) * k - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * k]);
  }
  function starPts(cx, cy, R, r, n = 5, a0 = -Math.PI / 2) {
    const out = [];
    for (let i = 0; i < n * 2; i++) {
      const a = a0 + i * Math.PI / n, d = i % 2 ? r : R;
      out.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]);
    }
    return out;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    const layer = prev === temp ? new Uint32Array(N * N) : temp;
    cur = layer;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = 0; i < N * N; i++) {
      if (layer[i]) continue;
      if (e && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) prev[i] = e;
    }
    for (let i = 0; i < N * N; i++) if (layer[i]) prev[i] = layer[i];
    layer.fill(0);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const n = d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(l * ramp.length + n);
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
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function mod(a, b) { return ((a % b) + b) % b; }
  function fx(f) { later.push(f); }
  function spark(x, y, r, c = "#ffe45c") {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    fx(() => part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) === r ? c : W); px(x, y + i, Math.abs(i) === r ? c : W); }
      if (r >= 3) rect(x - 1, y - 1, 3, 3, W);
    }, K));
  }
  function twinkle(t, at, x, y, r = 3, c = "#ffe45c") {
    const k = mod(t - at, 48);
    if (k < 10) spark(x, y, [1, 1, 2, r, r, r, 2, 2, 1, 1][k], c);
  }
  function steam(x, y, h, t, seed = 0) {
    fx(() => part(() => {
      for (let k = 0; k < h; k++) {
        if (mod(k - Math.floor(t / 2) + seed * 5, 12) >= 8) continue;
        const sx = x + Math.sin(k * 0.45 - t * TAU / 24 + seed) * 1.8;
        px(sx, y - k, W);
        if (k < h - 4) px(sx + 1, y - k, "#e4e8fb");
      }
    }, "#968db3"));
  }
  function rim() {
    const k = rgb(K), src = main.slice();
    for (let i = N; i < N * N - N; i++) {
      if (!src[i] && (src[i - 1] || src[i + 1] || src[i - N] || src[i + N])) main[i] = k;
    }
  }

  const CR = ["#a8845c", "#d4b484", "#f0d8a8", "#fcebc4", "#fffae4"];
  const CRUST = ["#7a3808", "#b4640e", "#dc9422", "#f4bc44", "#ffe07c"];
  function art(t) {
    part(() => poly([[10, 31], [11, 16], [15, 10], [22, 8], [46, 8], [53, 10], [57, 16], [58, 31]], ball(28, 16, 34, 24, CR)));
    for (const x of [22, 46]) {
      part(() => oval(x, 21, 9, 9, ball(x + 3, 25, 12, 12, ["#3c3c54", "#5a5c78", "#868aa6", "#b4b8d0"])), "#8a6a48");
      arc(x, 21, 6, 6, 0, TAU, "#5a5c78");
      arc(x, 21, 7, 7, 3.4, 4.6, "#d8dcf0");
    }
    part(() => { rect(17, 31, 8, 3, "#8c94ac"); rect(43, 31, 8, 3, "#8c94ac"); });
    part(() => poly([[10, 34], [58, 34], [61, 44], [7, 44]], vgrad(34, 44, [CR[4], CR[3], CR[3]])));
    part(() => poly([[7, 44], [61, 44], [60, 52], [55, 57], [13, 57], [8, 52]], (x, y) => pick(CR, 0.72 - Math.abs(x - 26) / 80 - (y - 44) / 30, x, y, 0.6)));
    for (const x of [21, 47]) {
      part(() => oval(x, 38, 11, 5, "#5a5c78"), "#8a6a48");
      part(() => oval(x, 37, 9, 4, ball(x, 39, 11, 8, CRUST.slice(0, 3))));
      part(() => oval(x, 36, 9, 4, ball(x - 1, 36, 11, 7, CRUST)), CRUST[0]);
      for (let i = -1; i <= 1; i++) { line(x + i * 4 - 2, 34, x + i * 4 + 2, 37, CRUST[1]); line(x + i * 4 + 2, 34, x + i * 4 - 2, 37, CRUST[4]); }
      for (let i = 0; i < 12; i++) {
        const a = i * TAU / 12;
        px(x + Math.cos(a) * 9, 36 + Math.sin(a) * 4, i % 2 ? CRUST[4] : CRUST[1]);
      }
    }
    const lit = mod(t, 24) < 16;
    part(() => oval(34, 50, 3, 3, lit ? ball(34, 50, 3, 3, ["#c41c1c", "#ff4030", "#ff9a70"]) : "#8c1c20"), "#7a5438");
    if (lit) { px(33, 49, W); px(29, 50, "#ff8a50"); px(39, 50, "#ff8a50"); px(34, 45, "#ff8a50"); }
    part(() => { rect(14, 49, 9, 3, "#8c94ac"); rect(16, 49, 2, 3, "#d2dcea"); });
    part(() => { oval(49, 50, 2, 2, "#d2dcea"); px(49, 49, "#4a4a62"); });
    part(() => { rect(13, 58, 6, 3, "#4a4a62"); rect(49, 58, 6, 3, "#4a4a62"); });
    steam(19, 31, 17, t, 0);
    steam(46, 31, 17, t, 2);
    twinkle(t, 14, 54, 36, 2);
  }

  return function(frame = 0) {
    main.fill(0);
    later.length = 0;
    skew = null;
    art(mod(Math.floor(frame), 48));
    skew = null;
    rim();
    for (const f of later) f();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return electric_twin_pie_maker_16bit;
},
function(){
const pocket_brass_watercolor_tin_16bit = (() => {
  // 手帳に挟む極小の真鍮絵の具箱　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  const cache = {}, later = [];
  let cur = main, skew = null;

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
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (skew) x += Math.round(skew(y));
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    cur[y * N + x] = rgb(c);
  }
  function erase(x, y) { cur[Math.round(y) * N + Math.round(x)] = 0; }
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
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 太さが r0 から r1 へ変わる筆線
  function taper(p, r0, r1, c) {
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
      for (let k = 0; k <= n; k++) {
        const u = (i - 1 + k / n) / (p.length - 1), r = r0 + (r1 - r0) * u;
        const x = a[0] + (b[0] - a[0]) * k / n, y = a[1] + (b[1] - a[1]) * k / n;
        if (r < 0.6) px(x, y, c); else oval(x, y, r, r, c);
      }
    }
  }
  function bez(a, b, c, n = 14) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      out.push([v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]]);
    }
    return out;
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
  function spin(p, cx, cy, a) {
    const s = Math.sin(a), k = Math.cos(a);
    return p.map(q => [cx + (q[0] - cx) * k - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * k]);
  }
  function starPts(cx, cy, R, r, n = 5, a0 = -Math.PI / 2) {
    const out = [];
    for (let i = 0; i < n * 2; i++) {
      const a = a0 + i * Math.PI / n, d = i % 2 ? r : R;
      out.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]);
    }
    return out;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    const layer = prev === temp ? new Uint32Array(N * N) : temp;
    cur = layer;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = 0; i < N * N; i++) {
      if (layer[i]) continue;
      if (e && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) prev[i] = e;
    }
    for (let i = 0; i < N * N; i++) if (layer[i]) prev[i] = layer[i];
    layer.fill(0);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const n = d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(l * ramp.length + n);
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
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function mod(a, b) { return ((a % b) + b) % b; }
  function fx(f) { later.push(f); }
  function spark(x, y, r, c = "#ffe45c") {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    fx(() => part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) === r ? c : W); px(x, y + i, Math.abs(i) === r ? c : W); }
      if (r >= 3) rect(x - 1, y - 1, 3, 3, W);
    }, K));
  }
  function twinkle(t, at, x, y, r = 3, c = "#ffe45c") {
    const k = mod(t - at, 48);
    if (k < 10) spark(x, y, [1, 1, 2, r, r, r, 2, 2, 1, 1][k], c);
  }
  function steam(x, y, h, t, seed = 0) {
    fx(() => part(() => {
      for (let k = 0; k < h; k++) {
        if (mod(k - Math.floor(t / 2) + seed * 5, 12) >= 8) continue;
        const sx = x + Math.sin(k * 0.45 - t * TAU / 24 + seed) * 1.8;
        px(sx, y - k, W);
        if (k < h - 4) px(sx + 1, y - k, "#e4e8fb");
      }
    }, "#968db3"));
  }
  function rim() {
    const k = rgb(K), src = main.slice();
    for (let i = N; i < N * N - N; i++) {
      if (!src[i] && (src[i - 1] || src[i + 1] || src[i - N] || src[i + N])) main[i] = k;
    }
  }

  const BR = ["#5c3408", "#94600c", "#c89018", "#f0bc34", "#ffdc68", "#fff6b8"];
  const PAINT = [
    ["#a01430", "#e43444", "#ff8c80"], ["#c05408", "#f88a18", "#ffc468"], ["#c89808", "#ffd420", "#fff288"], ["#16703c", "#2cb054", "#84e478"],
    ["#10707c", "#1cb4bc", "#80ecdc"], ["#1c3c9c", "#3468e0", "#80b0ff"], ["#541c88", "#8c3cc4", "#c890f0"], ["#5c2c18", "#96522c", "#cc8a54"]
  ];
  function art(t) {
    part(() => poly([[13, 9], [55, 9], [57, 11], [59, 30], [9, 30], [11, 11]], vgrad(9, 30, [BR[4], BR[3], BR[3], BR[2]])));
    part(() => poly([[15, 13], [53, 13], [55, 27], [13, 27]], (x, y) => pick(BR, 0.34 + (y - 13) / 60 + (x - 34) / 160, x, y, 0.8)), BR[1]);
    const gx = mod(t * 2, 96) - 22;
    for (let y = 13; y <= 27; y++) {
      for (let k = 0; k < 6; k++) {
        const x = gx + k + (27 - y) * 0.7;
        if (x > 15 + (27 - y) * 0.14 && x < 53 - (27 - y) * 0.14) px(x, y, k < 3 ? BR[5] : BR[4]);
      }
    }
    arc(34, 20, 4, 4, 0, TAU, BR[1]); poly(starPts(34, 20, 3, 1.3), BR[4]);
    line(13, 10, 54, 10, BR[5]);
    for (const x of [16, 46]) part(() => rect(x, 29, 7, 4, tube(x, x + 7, BR)));
    part(() => poly([[9, 33], [59, 33], [61, 54], [7, 54]], vgrad(33, 54, [BR[4], BR[3], BR[3]])));
    part(() => poly([[7, 54], [61, 54], [59, 59], [9, 59]], vgrad(54, 59, [BR[2], BR[1]])));
    line(9, 55, 58, 55, BR[4]);
    const lit = Math.floor(t / 6);
    for (let i = 0; i < 8; i++) {
      const c = i % 4, r = Math.floor(i / 4);
      const x = 12 + c * 11.5 - r, y = 35 + r * 9, w = 9;
      part(() => rect(x, y, w, 7, BR[1]), BR[0]);
      const p = PAINT[i];
      rect(x + 1, y + 1, w - 2, 5, p[1]);
      rect(x + 1, y + 5, w - 2, 1, p[0]); rect(x + w - 2, y + 2, 1, 4, p[0]);
      rect(x + 2, y + 2, 3, 1, p[2]); px(x + 2, y + 3, p[2]);
      if (lit === i) { px(x + 2, y + 2, W); px(x + 3, y + 2, W); spark(x + 3, y + 2, 2 + (mod(t, 6) > 1 && mod(t, 6) < 4 ? 1 : 0), p[2]); }
    }
    part(() => rect(30, 57, 8, 4, tube(30, 38, BR)));
    twinkle(t, 12, 52, 12, 4);
    twinkle(t, 36, 14, 26, 3);
  }

  return function(frame = 0) {
    main.fill(0);
    later.length = 0;
    skew = null;
    art(mod(Math.floor(frame), 48));
    skew = null;
    rim();
    for (const f of later) f();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return pocket_brass_watercolor_tin_16bit;
},
function(){
const antique_map_flat_file_16bit = (() => {
  // 大地図を平らに収める幅広浅引出し棚　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  const cache = {}, later = [];
  let cur = main, skew = null;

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
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (skew) x += Math.round(skew(y));
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    cur[y * N + x] = rgb(c);
  }
  function erase(x, y) { cur[Math.round(y) * N + Math.round(x)] = 0; }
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
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 太さが r0 から r1 へ変わる筆線
  function taper(p, r0, r1, c) {
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
      for (let k = 0; k <= n; k++) {
        const u = (i - 1 + k / n) / (p.length - 1), r = r0 + (r1 - r0) * u;
        const x = a[0] + (b[0] - a[0]) * k / n, y = a[1] + (b[1] - a[1]) * k / n;
        if (r < 0.6) px(x, y, c); else oval(x, y, r, r, c);
      }
    }
  }
  function bez(a, b, c, n = 14) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      out.push([v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]]);
    }
    return out;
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
  function spin(p, cx, cy, a) {
    const s = Math.sin(a), k = Math.cos(a);
    return p.map(q => [cx + (q[0] - cx) * k - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * k]);
  }
  function starPts(cx, cy, R, r, n = 5, a0 = -Math.PI / 2) {
    const out = [];
    for (let i = 0; i < n * 2; i++) {
      const a = a0 + i * Math.PI / n, d = i % 2 ? r : R;
      out.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]);
    }
    return out;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    const layer = prev === temp ? new Uint32Array(N * N) : temp;
    cur = layer;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = 0; i < N * N; i++) {
      if (layer[i]) continue;
      if (e && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) prev[i] = e;
    }
    for (let i = 0; i < N * N; i++) if (layer[i]) prev[i] = layer[i];
    layer.fill(0);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const n = d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(l * ramp.length + n);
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
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function mod(a, b) { return ((a % b) + b) % b; }
  function fx(f) { later.push(f); }
  function spark(x, y, r, c = "#ffe45c") {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    fx(() => part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) === r ? c : W); px(x, y + i, Math.abs(i) === r ? c : W); }
      if (r >= 3) rect(x - 1, y - 1, 3, 3, W);
    }, K));
  }
  function twinkle(t, at, x, y, r = 3, c = "#ffe45c") {
    const k = mod(t - at, 48);
    if (k < 10) spark(x, y, [1, 1, 2, r, r, r, 2, 2, 1, 1][k], c);
  }
  function steam(x, y, h, t, seed = 0) {
    fx(() => part(() => {
      for (let k = 0; k < h; k++) {
        if (mod(k - Math.floor(t / 2) + seed * 5, 12) >= 8) continue;
        const sx = x + Math.sin(k * 0.45 - t * TAU / 24 + seed) * 1.8;
        px(sx, y - k, W);
        if (k < h - 4) px(sx + 1, y - k, "#e4e8fb");
      }
    }, "#968db3"));
  }
  function rim() {
    const k = rgb(K), src = main.slice();
    for (let i = N; i < N * N - N; i++) {
      if (!src[i] && (src[i - 1] || src[i + 1] || src[i - N] || src[i + N])) main[i] = k;
    }
  }

  const WN = ["#24100c", "#3c1c12", "#5a2c1a", "#7a4024", "#9c5a30", "#c07c44"];
  const BR = ["#8a5a0c", "#d09c20", "#ffd858", "#fff4b0"];
  function drawer(x, y, w) {
    part(() => rect(x, y, w, 6, (px0, py0) => pick(WN, 0.55 - (py0 - y) / 20 - (px0 - 34) / 200 + (mod(px0 * 3 + Math.floor(Math.sin(px0 / 4) * 3) + py0 * 7, 23) < 3 ? -0.17 : 0), px0, py0, 0.4)), WN[0]);
    line(x, y, x + w - 1, y, WN[5]);
    for (const hx of [x + 8, x + w - 14]) {
      part(() => { rect(hx, y + 2, 6, 2, BR[1]); px(hx + 1, y + 2, BR[3]); px(hx + 2, y + 2, BR[2]); }, "#3a1c08");
    }
    part(() => { rect(31, y + 1, 7, 3, BR[1]); rect(32, y + 2, 5, 1, "#fff6dc"); }, "#3a1c08");
  }
  function art(t) {
    const o = pulse(t, 4, 16, 32, 44);
    const e = o * o * (3 - 2 * o);
    part(() => { rect(10, 54, 5, 6, tube(10, 15, WN)); rect(53, 54, 5, 6, tube(53, 58, WN)); });
    part(() => rect(9, 10, 50, 45, tube(9, 59, WN)));
    part(() => rect(6, 7, 56, 5, vgrad(7, 12, [WN[5], WN[4], WN[3]])));
    part(() => rect(8, 53, 52, 4, vgrad(53, 57, [WN[4], WN[2]])));
    const rows = [13, 20, 27, 34, 41, 47];
    for (let i = 0; i < 6; i++) if (i !== 1) drawer(12, rows[i], 44);
    rect(12, 20, 44, 6, "#1a0a08");
    const off = Math.round(e * 7), g = Math.round(e * 3);
    if (off > 0) {
      part(() => poly([[12, 20], [55, 20], [55 + g, 20 + off + 1], [12 - g, 20 + off + 1]], WN[3]), WN[0]);
      part(() => poly([[15, 21], [52, 21], [53 + g, 20 + off], [14 - g, 20 + off]], (x, y) => pick(["#c8a468", "#e8ca8c", "#fae6b0"], 0.25 + (y - 20) / 9, x, y, 0.7)), "#7a5428");
      if (off > 2) {
        poly([[19, 22], [27, 21], [30, 23], [26, 25], [21, 24]], "#6ca458");
        poly([[37, 23], [42, 22], [47, 24], [44, 26], [39, 25]], "#6ca458");
        line(31, 22, 36, 26, "#c4442c"); line(33, 26, 34, 22, "#c4442c");
        line(16, 25, 20, 23, "#4c88c4"); line(48, 22, 52, 24, "#4c88c4");
      }
    }
    drawer(12 - g, 20 + off, 44 + g * 2);
    if (off > 4) rect(12 - g, 20 + off + 7, 44 + g * 2, 1, "#1a0a08");
    part(() => { oval(17, 6, 5, 1, "#e8ca8c"); rect(12, 4, 11, 3, vgrad(4, 7, ["#fae6b0", "#d8b478"])); }, K);
    line(17, 4, 17, 6, "#c4442c");
    part(() => { oval(49, 5, 2.6, 2.6, ball(49, 5, 3, 3, ["#1c3c6c", "#2c70b0", "#60b4e8", "#c0ecff"])); }, BR[0]);
    line(48, 4, 50, 6, "#6ca458");
    twinkle(t, 14, 55, 14, 3);
    twinkle(t, 26, 16, 43, 2);
  }

  return function(frame = 0) {
    main.fill(0);
    later.length = 0;
    skew = null;
    art(mod(Math.floor(frame), 48));
    skew = null;
    rim();
    for (const f of later) f();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return antique_map_flat_file_16bit;
},
function(){
const vintage_wire_recorder_16bit = (() => {
  // 極細鋼線を巻き取る古典ワイヤー録音機　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  const cache = {}, later = [];
  let cur = main, skew = null;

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
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (skew) x += Math.round(skew(y));
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    cur[y * N + x] = rgb(c);
  }
  function erase(x, y) { cur[Math.round(y) * N + Math.round(x)] = 0; }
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
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 太さが r0 から r1 へ変わる筆線
  function taper(p, r0, r1, c) {
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
      for (let k = 0; k <= n; k++) {
        const u = (i - 1 + k / n) / (p.length - 1), r = r0 + (r1 - r0) * u;
        const x = a[0] + (b[0] - a[0]) * k / n, y = a[1] + (b[1] - a[1]) * k / n;
        if (r < 0.6) px(x, y, c); else oval(x, y, r, r, c);
      }
    }
  }
  function bez(a, b, c, n = 14) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      out.push([v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]]);
    }
    return out;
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
  function spin(p, cx, cy, a) {
    const s = Math.sin(a), k = Math.cos(a);
    return p.map(q => [cx + (q[0] - cx) * k - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * k]);
  }
  function starPts(cx, cy, R, r, n = 5, a0 = -Math.PI / 2) {
    const out = [];
    for (let i = 0; i < n * 2; i++) {
      const a = a0 + i * Math.PI / n, d = i % 2 ? r : R;
      out.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]);
    }
    return out;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    const layer = prev === temp ? new Uint32Array(N * N) : temp;
    cur = layer;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = 0; i < N * N; i++) {
      if (layer[i]) continue;
      if (e && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) prev[i] = e;
    }
    for (let i = 0; i < N * N; i++) if (layer[i]) prev[i] = layer[i];
    layer.fill(0);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const n = d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(l * ramp.length + n);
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
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function mod(a, b) { return ((a % b) + b) % b; }
  function fx(f) { later.push(f); }
  function spark(x, y, r, c = "#ffe45c") {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    fx(() => part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) === r ? c : W); px(x, y + i, Math.abs(i) === r ? c : W); }
      if (r >= 3) rect(x - 1, y - 1, 3, 3, W);
    }, K));
  }
  function twinkle(t, at, x, y, r = 3, c = "#ffe45c") {
    const k = mod(t - at, 48);
    if (k < 10) spark(x, y, [1, 1, 2, r, r, r, 2, 2, 1, 1][k], c);
  }
  function steam(x, y, h, t, seed = 0) {
    fx(() => part(() => {
      for (let k = 0; k < h; k++) {
        if (mod(k - Math.floor(t / 2) + seed * 5, 12) >= 8) continue;
        const sx = x + Math.sin(k * 0.45 - t * TAU / 24 + seed) * 1.8;
        px(sx, y - k, W);
        if (k < h - 4) px(sx + 1, y - k, "#e4e8fb");
      }
    }, "#968db3"));
  }
  function rim() {
    const k = rgb(K), src = main.slice();
    for (let i = N; i < N * N - N; i++) {
      if (!src[i] && (src[i - 1] || src[i + 1] || src[i - N] || src[i + N])) main[i] = k;
    }
  }

  const GR = ["#0e241c", "#1a3c2c", "#2a583e", "#3e7854", "#64a070", "#96cc94"];
  const SV = ["#3c4258", "#6a7290", "#a0aac4", "#d4dcec", "#ffffff"];
  function reel(x, y, a) {
    part(() => oval(x, y, 11, 11, ball(x, y, 12, 12, SV)));
    part(() => oval(x, y, 7, 7, ball(x + 2, y + 2, 9, 9, ["#6a3c20", "#9a6430", "#c89050"])), SV[1]);
    for (let i = 0; i < 3; i++) {
      const q = a + i * TAU / 3;
      line(x, y, x + Math.cos(q) * 8, y + Math.sin(q) * 8, SV[3], 2);
      px(x + Math.cos(q + TAU / 6) * 9, y + Math.sin(q + TAU / 6) * 9, SV[0]);
    }
    part(() => oval(x, y, 2, 2, SV[3]), SV[0]);
    px(x, y, K); px(x - 1, y - 1, W);
    arc(x, y, 10, 10, 3.5, 4.4, W);
  }
  function art(t) {
    const a = t / 24 * TAU / 3 * 2;
    part(() => poly([[11, 28], [57, 28], [61, 37], [7, 37]], vgrad(28, 37, [GR[4], GR[3], GR[3]])));
    part(() => rect(7, 37, 55, 20, tube(7, 62, GR.slice(0, 5))));
    line(7, 37, 61, 37, GR[5]);
    part(() => { rect(10, 57, 7, 3, "#2a2438"); rect(51, 57, 7, 3, "#2a2438"); });
    part(() => rect(11, 41, 22, 13, "#8a7450"), GR[0]);
    for (let y = 42; y < 54; y += 2) line(12, y, 31, y, "#3a2c1c");
    line(12, 41, 31, 41, "#d8c088");
    for (const [x, q] of [[40, t / 48 * TAU], [52, -2.2]]) {
      part(() => oval(x, 49, 4, 4, ball(x, 49, 5, 5, ["#14101c", "#322c44", "#5c5878", "#9490b0"])), GR[0]);
      line(x, 49, x + Math.cos(Math.sin(q) * 2 - 1.57) * 3, 49 + Math.sin(Math.sin(q) * 2 - 1.57) * 3, W);
    }
    const on = mod(t, 16) < 9;
    part(() => oval(56, 41, 2, 2, on ? "#ff3428" : "#7a141c"), "#e0c070");
    if (on) { px(55, 40, W); spark(56, 41, mod(t, 16) > 2 && mod(t, 16) < 6 ? 3 : 2, "#ff5038"); }
    part(() => rect(37, 40, 14, 3, "#e8d8a8"), GR[0]);
    line(39, 41, 43, 41, "#6a5430"); line(45, 41, 48, 41, "#6a5430");
    for (const x of [19, 49]) part(() => rect(x - 2, 28, 5, 5, tube(x - 2, x + 3, SV)));
    reel(19, 18, a);
    reel(49, 18, a + 0.6);
    part(() => rect(29, 27, 11, 8, vgrad(27, 35, [SV[3], SV[2], SV[1]])));
    rect(31, 29, 7, 2, K); px(32, 33, "#ff5038"); px(36, 33, "#ffd23c");
    const wire = [[19, 29], [29, 31], [39, 31], [49, 29]];
    path(wire.map(q => [q[0], q[1] + 1]), K);
    path(wire, "#e8f4ff");
    for (let i = 0; i < 3; i++) {
      const u = mod(t / 12 + i / 3, 1);
      const x = 20 + u * 28;
      px(x, x < 29 ? 29 + (x - 19) / 5 : x > 39 ? 31 - (x - 39) / 5 : 31, "#ffcf6a");
    }
    twinkle(t, 20, 34, 12, 3, "#9cd4ff");
    twinkle(t, 40, 56, 32, 2);
  }

  return function(frame = 0) {
    main.fill(0);
    later.length = 0;
    skew = null;
    art(mod(Math.floor(frame), 48));
    skew = null;
    rim();
    for (const f of later) f();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return vintage_wire_recorder_16bit;
},
function(){
const bus_overhead_pantograph_16bit = (() => {
  // バスを上から充電する青い急速充電門　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  const cache = {}, later = [];
  let cur = main, skew = null;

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
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (skew) x += Math.round(skew(y));
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    cur[y * N + x] = rgb(c);
  }
  function erase(x, y) { cur[Math.round(y) * N + Math.round(x)] = 0; }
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
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 太さが r0 から r1 へ変わる筆線
  function taper(p, r0, r1, c) {
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
      for (let k = 0; k <= n; k++) {
        const u = (i - 1 + k / n) / (p.length - 1), r = r0 + (r1 - r0) * u;
        const x = a[0] + (b[0] - a[0]) * k / n, y = a[1] + (b[1] - a[1]) * k / n;
        if (r < 0.6) px(x, y, c); else oval(x, y, r, r, c);
      }
    }
  }
  function bez(a, b, c, n = 14) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      out.push([v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]]);
    }
    return out;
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
  function spin(p, cx, cy, a) {
    const s = Math.sin(a), k = Math.cos(a);
    return p.map(q => [cx + (q[0] - cx) * k - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * k]);
  }
  function starPts(cx, cy, R, r, n = 5, a0 = -Math.PI / 2) {
    const out = [];
    for (let i = 0; i < n * 2; i++) {
      const a = a0 + i * Math.PI / n, d = i % 2 ? r : R;
      out.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]);
    }
    return out;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    const layer = prev === temp ? new Uint32Array(N * N) : temp;
    cur = layer;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = 0; i < N * N; i++) {
      if (layer[i]) continue;
      if (e && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) prev[i] = e;
    }
    for (let i = 0; i < N * N; i++) if (layer[i]) prev[i] = layer[i];
    layer.fill(0);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const n = d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(l * ramp.length + n);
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
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function mod(a, b) { return ((a % b) + b) % b; }
  function fx(f) { later.push(f); }
  function spark(x, y, r, c = "#ffe45c") {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    fx(() => part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) === r ? c : W); px(x, y + i, Math.abs(i) === r ? c : W); }
      if (r >= 3) rect(x - 1, y - 1, 3, 3, W);
    }, K));
  }
  function twinkle(t, at, x, y, r = 3, c = "#ffe45c") {
    const k = mod(t - at, 48);
    if (k < 10) spark(x, y, [1, 1, 2, r, r, r, 2, 2, 1, 1][k], c);
  }
  function steam(x, y, h, t, seed = 0) {
    fx(() => part(() => {
      for (let k = 0; k < h; k++) {
        if (mod(k - Math.floor(t / 2) + seed * 5, 12) >= 8) continue;
        const sx = x + Math.sin(k * 0.45 - t * TAU / 24 + seed) * 1.8;
        px(sx, y - k, W);
        if (k < h - 4) px(sx + 1, y - k, "#e4e8fb");
      }
    }, "#968db3"));
  }
  function rim() {
    const k = rgb(K), src = main.slice();
    for (let i = N; i < N * N - N; i++) {
      if (!src[i] && (src[i - 1] || src[i + 1] || src[i - N] || src[i + N])) main[i] = k;
    }
  }

  const BL = ["#10266c", "#1c44a4", "#2c6cd4", "#4c98f0", "#90c8ff"];
  const SV = ["#3c4258", "#6a7290", "#a0aac4", "#d4dcec", "#ffffff"];
  const BUS = ["#6c9ca4", "#a4ccd0", "#d4ecec", "#fbffff"];
  function art(t) {
    const d = Math.round(pulse(t, 2, 16, 34, 46) * 8);
    part(() => rect(7, 59, 55, 2, vgrad(59, 61, ["#9a96ac", "#6c6880"])));
    part(() => {
      rect(7, 10, 6, 49, tube(7, 13, BL));
      poly([[7, 14], [7, 9], [11, 6], [50, 6], [54, 9], [54, 13], [13, 13], [13, 18]], vgrad(6, 14, [BL[4], BL[3], BL[2], BL[1]]));
    });
    part(() => poly([[13, 14], [22, 13], [13, 23]], BL[1]));
    part(() => rect(6, 56, 8, 3, tube(6, 14, SV)));
    part(() => { rect(8, 28, 4, 9, "#e8f4ff"); }, BL[0]);
    rect(9, 30, 2, 2, mod(t, 12) < 6 ? "#48f080" : "#1c8c54"); line(9, 34, 10, 34, BL[2]);
    part(() => rect(33, 13, 17, 3, tube(33, 50, SV)));
    const hy = 20 + d * 0.5, by = 26 + d;
    part(() => {
      line(36, 16, 47, hy, SV[2], 2); line(46, 16, 35, hy, SV[2], 2);
      line(47, hy, 36, by, SV[3], 2); line(35, hy, 46, by, SV[3], 2);
    });
    for (const [x, y] of [[41, 17 + d * 0.23], [35, hy], [47, hy], [41, (hy + by) / 2]]) { rect(x - 1, y - 1, 2, 2, SV[1]); px(x - 1, y - 1, SV[3]); }
    part(() => { rect(31, by, 21, 3, vgrad(by, by + 3, [SV[4], SV[2]])); rect(33, by + 3, 3, 1, "#d88c3c"); rect(47, by + 3, 3, 1, "#d88c3c"); });
    part(() => poly([[18, 43], [22, 40], [58, 40], [62, 44], [62, 56], [18, 56]], vgrad(40, 56, [BUS[3], BUS[3], BUS[2], BUS[1]])));
    part(() => rect(30, 38, 23, 2, "#4a4a62"));
    part(() => rect(21, 44, 8, 8, vgrad(44, 52, ["#1c2c54", "#34548c"])), "#3c5c70");
    for (let i = 0; i < 3; i++) part(() => rect(32 + i * 9, 44, 7, 6, vgrad(44, 50, ["#2c4478", "#6c9cd4"])), "#3c5c70");
    for (let i = 0; i < 3; i++) line(33 + i * 9, 48, 36 + i * 9, 45, "#cce4ff");
    rect(19, 52, 43, 2, "#2cb46c"); rect(19, 54, 43, 1, "#1c8454");
    rect(60, 51, 2, 2, "#ff6a40"); rect(19, 53, 2, 2, "#ffe45c");
    for (const x of [28, 52]) {
      part(() => oval(x, 56, 4, 4, "#2a2438"));
      oval(x, 56, 2, 2, SV[2]); px(x, 56, SV[4]);
    }
    if (d >= 6) {
      const k = mod(t, 6);
      for (const [x, y, s] of [[34, by + 7, 1], [48, by + 7, -1]]) {
        fx(() => part(() => {
          const j = k < 3 ? 2 : -2;
          path([[x, y - 3], [x - 3 * s + j, y], [x - 1 * s, y + 1], [x - 5 * s + j, y + 4]], k % 3 ? "#8cf0ff" : W);
        }, "#1c5cc4"));
      }
      spark(41, by + 2, k < 3 ? 3 : 2, "#48c8ff");
    } else {
      twinkle(t, 44, 50, by + 3, 2, "#48c8ff");
    }
    twinkle(t, 6, 12, 8, 3, "#8cf0ff");
  }

  return function(frame = 0) {
    main.fill(0);
    later.length = 0;
    skew = null;
    art(mod(Math.floor(frame), 48));
    skew = null;
    rim();
    for (const f of later) f();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bus_overhead_pantograph_16bit;
},
function(){
const pythagorean_water_wheel_16bit = (() => {
  // 水量で三平方を示す回転水槽盤　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  const cache = {}, later = [];
  let cur = main, skew = null;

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
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (skew) x += Math.round(skew(y));
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    cur[y * N + x] = rgb(c);
  }
  function erase(x, y) { cur[Math.round(y) * N + Math.round(x)] = 0; }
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
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 太さが r0 から r1 へ変わる筆線
  function taper(p, r0, r1, c) {
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
      for (let k = 0; k <= n; k++) {
        const u = (i - 1 + k / n) / (p.length - 1), r = r0 + (r1 - r0) * u;
        const x = a[0] + (b[0] - a[0]) * k / n, y = a[1] + (b[1] - a[1]) * k / n;
        if (r < 0.6) px(x, y, c); else oval(x, y, r, r, c);
      }
    }
  }
  function bez(a, b, c, n = 14) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      out.push([v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]]);
    }
    return out;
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
  function spin(p, cx, cy, a) {
    const s = Math.sin(a), k = Math.cos(a);
    return p.map(q => [cx + (q[0] - cx) * k - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * k]);
  }
  function starPts(cx, cy, R, r, n = 5, a0 = -Math.PI / 2) {
    const out = [];
    for (let i = 0; i < n * 2; i++) {
      const a = a0 + i * Math.PI / n, d = i % 2 ? r : R;
      out.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]);
    }
    return out;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    const layer = prev === temp ? new Uint32Array(N * N) : temp;
    cur = layer;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = 0; i < N * N; i++) {
      if (layer[i]) continue;
      if (e && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) prev[i] = e;
    }
    for (let i = 0; i < N * N; i++) if (layer[i]) prev[i] = layer[i];
    layer.fill(0);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const n = d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(l * ramp.length + n);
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
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function mod(a, b) { return ((a % b) + b) % b; }
  function fx(f) { later.push(f); }
  function spark(x, y, r, c = "#ffe45c") {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    fx(() => part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) === r ? c : W); px(x, y + i, Math.abs(i) === r ? c : W); }
      if (r >= 3) rect(x - 1, y - 1, 3, 3, W);
    }, K));
  }
  function twinkle(t, at, x, y, r = 3, c = "#ffe45c") {
    const k = mod(t - at, 48);
    if (k < 10) spark(x, y, [1, 1, 2, r, r, r, 2, 2, 1, 1][k], c);
  }
  function steam(x, y, h, t, seed = 0) {
    fx(() => part(() => {
      for (let k = 0; k < h; k++) {
        if (mod(k - Math.floor(t / 2) + seed * 5, 12) >= 8) continue;
        const sx = x + Math.sin(k * 0.45 - t * TAU / 24 + seed) * 1.8;
        px(sx, y - k, W);
        if (k < h - 4) px(sx + 1, y - k, "#e4e8fb");
      }
    }, "#968db3"));
  }
  function rim() {
    const k = rgb(K), src = main.slice();
    for (let i = N; i < N * N - N; i++) {
      if (!src[i] && (src[i - 1] || src[i + 1] || src[i - N] || src[i + N])) main[i] = k;
    }
  }

  const WD = ["#6a3818", "#9c5c2a", "#c4853e", "#e4ac5c", "#f8d088"];
  const WA = ["#1450b0", "#2478e0", "#48a8f8", "#a0e0ff"];
  const A = [-11, 0], B = [11, 0], C = [-3.1, -10.6];
  const SQ = [
    [A, C, [-13.7, -18.5], [-21.6, -7.9]],
    [C, B, [21.6, -14.1], [7.5, -24.7]],
    [B, A, [-11, 22], [11, 22]]
  ];
  const place = (p, a) => spin(p.map(q => [34 + q[0] * 0.94, 34.5 + q[1] * 0.94]), 34, 34, a);
  function tank(p, level) {
    part(() => poly(p, "#e4f6ff"), "#2e3f66");
    if (level > 0.01) {
      let lo = 99, hi = 0;
      for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
      const top = hi - (hi - lo) * Math.min(1, level * (1 + (1 - level) * 0.15));
      poly(p, (x, y) => y < top - 0.3 ? null : y < top + 1 ? WA[3] : pick(WA, 0.62 - (y - top) / 28, x, y, 0.8));
    }
    const cx = (p[0][0] + p[2][0]) / 2, cy = (p[0][1] + p[2][1]) / 2;
    for (let i = 0; i < 4; i++) line(p[i][0], p[i][1], p[(i + 1) % 4][0], p[(i + 1) % 4][1], "#8cb4d8");
    line(cx - 4, cy - 1, cx - 1, cy - 4, W);
  }
  function art(t) {
    const q = mod(t, 24), half = t >= 24;
    const f = Math.max(0, Math.min(1, (q - 1) / 11));
    const r = Math.max(0, Math.min(1, (q - 13) / 11));
    const a = (half ? Math.PI : 0) + r * r * (3 - 2 * r) * Math.PI;
    part(() => oval(34, 34, 27, 27, ball(34, 34, 34, 34, WD, 0.7)));
    arc(34, 34, 25, 25, 0, TAU, WD[1]);
    for (let i = 0; i < 12; i++) {
      const k = a + i * TAU / 12;
      px(34 + Math.cos(k) * 26, 34 + Math.sin(k) * 26, WD[0]);
    }
    const small = half ? f : 1 - f;
    const big = 1 - small;
    tank(place(SQ[0], a), small);
    tank(place(SQ[1], a), small);
    tank(place(SQ[2], a), big);
    const tri = place([A, B, C], a);
    part(() => poly(tri, "#ffd850"), "#5c2e10");
    path([tri[2], tri[0], tri[1]], "#fff4b0");
    if (q >= 2 && q <= 12) {
      const src = half ? [[0, 12]] : [[-12, -9], [9, -12]];
      const dst = half ? [[-12, -9], [9, -12]] : [[0, 9]];
      for (let s = 0; s < 2; s++) {
        const from = half ? src[0] : src[s], to = half ? dst[s] : dst[0];
        const p = place([from, to], 0);
        for (let i = 0; i < 4; i++) {
          const u = mod(t / 6 + i / 4, 1);
          const x = p[0][0] + (p[1][0] - p[0][0]) * u, y = p[0][1] + (p[1][1] - p[0][1]) * u;
          part(() => rect(x, y, 2, 2, WA[2]), WA[0]);
          px(x, y, WA[3]);
        }
      }
    }
    twinkle(t, 3, 52, 50, 3, "#8cd4ff");
    twinkle(t, 27, 14, 48, 3, "#8cd4ff");
  }

  return function(frame = 0) {
    main.fill(0);
    later.length = 0;
    skew = null;
    art(mod(Math.floor(frame), 48));
    skew = null;
    rim();
    for (const f of later) f();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return pythagorean_water_wheel_16bit;
},
function(){
const ui_crafting_quality_star_16bit = (() => {
  // 出来栄えを示す虹色の品質星枠UI　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  const cache = {}, later = [];
  let cur = main, skew = null;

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
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (skew) x += Math.round(skew(y));
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    cur[y * N + x] = rgb(c);
  }
  function erase(x, y) { cur[Math.round(y) * N + Math.round(x)] = 0; }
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
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 太さが r0 から r1 へ変わる筆線
  function taper(p, r0, r1, c) {
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
      for (let k = 0; k <= n; k++) {
        const u = (i - 1 + k / n) / (p.length - 1), r = r0 + (r1 - r0) * u;
        const x = a[0] + (b[0] - a[0]) * k / n, y = a[1] + (b[1] - a[1]) * k / n;
        if (r < 0.6) px(x, y, c); else oval(x, y, r, r, c);
      }
    }
  }
  function bez(a, b, c, n = 14) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      out.push([v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]]);
    }
    return out;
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
  function spin(p, cx, cy, a) {
    const s = Math.sin(a), k = Math.cos(a);
    return p.map(q => [cx + (q[0] - cx) * k - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * k]);
  }
  function starPts(cx, cy, R, r, n = 5, a0 = -Math.PI / 2) {
    const out = [];
    for (let i = 0; i < n * 2; i++) {
      const a = a0 + i * Math.PI / n, d = i % 2 ? r : R;
      out.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]);
    }
    return out;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    const layer = prev === temp ? new Uint32Array(N * N) : temp;
    cur = layer;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = 0; i < N * N; i++) {
      if (layer[i]) continue;
      if (e && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) prev[i] = e;
    }
    for (let i = 0; i < N * N; i++) if (layer[i]) prev[i] = layer[i];
    layer.fill(0);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const n = d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(l * ramp.length + n);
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
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function mod(a, b) { return ((a % b) + b) % b; }
  function fx(f) { later.push(f); }
  function spark(x, y, r, c = "#ffe45c") {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    fx(() => part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) === r ? c : W); px(x, y + i, Math.abs(i) === r ? c : W); }
      if (r >= 3) rect(x - 1, y - 1, 3, 3, W);
    }, K));
  }
  function twinkle(t, at, x, y, r = 3, c = "#ffe45c") {
    const k = mod(t - at, 48);
    if (k < 10) spark(x, y, [1, 1, 2, r, r, r, 2, 2, 1, 1][k], c);
  }
  function steam(x, y, h, t, seed = 0) {
    fx(() => part(() => {
      for (let k = 0; k < h; k++) {
        if (mod(k - Math.floor(t / 2) + seed * 5, 12) >= 8) continue;
        const sx = x + Math.sin(k * 0.45 - t * TAU / 24 + seed) * 1.8;
        px(sx, y - k, W);
        if (k < h - 4) px(sx + 1, y - k, "#e4e8fb");
      }
    }, "#968db3"));
  }
  function rim() {
    const k = rgb(K), src = main.slice();
    for (let i = N; i < N * N - N; i++) {
      if (!src[i] && (src[i - 1] || src[i + 1] || src[i - N] || src[i + N])) main[i] = k;
    }
  }

  const G = ["#6a3806", "#a8640a", "#da9a14", "#ffc830", "#ffe678", "#fff9cc"];
  const HUE = ["#ff5a6a", "#ff9c32", "#ffe040", "#5cdc70", "#38c8f0", "#4878f0", "#a860e8"];
  const dia = r => [[34, 31 - r], [34 + r, 31], [34, 31 + r], [34 - r, 31]];
  function art(t) {
    part(() => poly(dia(24), (x, y) => pick(G, 0.78 - ((x - 34) + (y - 30)) / 56, x, y, 0.8)));
    path([[34, 8], [11, 31]], G[5]); path([[34, 8], [57, 31]], G[4]);
    part(() => poly(dia(18), (x, y) => {
      const a = Math.atan2(y - 30, x - 34);
      const beam = mod(a + t / 48 * TAU / 2, TAU / 8) < TAU / 18;
      return pick(["#120c36", "#1e1854", "#302c78", "#4844a0"], (beam ? 0.7 : 0.25) - Math.hypot(x - 34, y - 30) / 70, x, y, 0.8);
    }), G[0]);
    for (const [x, y] of [[34, 8], [56, 31], [12, 31]]) {
      part(() => oval(x, y, 3, 3, ball(x, y, 3, 3, ["#8c1c48", "#e0385c", "#ff98a8"])), G[0]);
      px(x - 1, y - 1, W);
    }
    const s = Math.round(wave(t, 24) * 1);
    const big = starPts(34, 29, 18 + s, 8 + s * 0.5);
    part(() => poly(big, K));
    part(() => poly(starPts(34, 29, 17 + s, 7.6 + s * 0.5), (x, y) => {
      const k = mod(Math.floor((y * 1.0 + x * 0.45) / 4.4 - t / 48 * 7), 7);
      return HUE[k];
    }), W);
    const inner = starPts(34, 29, 17 + s, 7.6 + s * 0.5);
    for (let i = 0; i < 10; i += 2) {
      line(34, 29, inner[i][0], inner[i][1], W);
    }
    poly(starPts(34, 29, 6, 2.8), "#fffbe0");
    const a = t / 48 * TAU / 4;
    fx(() => {
      for (let i = 0; i < 4; i++) {
        const q = a + i * TAU / 4 + 0.78;
        for (let r = 20; r < 27; r++) {
          const x = Math.round(34 + Math.cos(q) * r), y = Math.round(29 + Math.sin(q) * r);
          if (!cur[y * N + x]) px(x, y, r % 3 ? "#ffd23c" : "#ff9c32");
        }
      }
    });
    [[20, 50], [34, 53], [48, 50]].forEach(([x, y], i) => {
      const k = mod(t - i * 8, 24);
      const r = k < 8 ? 7.5 : 6.5;
      part(() => poly(starPts(x, y - (k < 8 ? 1 : 0), r, r * 0.46), ball(x - 1, y - 2, 8, 8, ["#c87808", "#ffb818", "#ffe450", "#fffbc0"])));
      if (k < 6) spark(x - 2, y - 3, k > 1 && k < 4 ? 3 : 2);
    });
    twinkle(t, 4, 13, 12, 3, "#8cf0ff");
    twinkle(t, 20, 54, 13, 3, "#ff9ecb");
    twinkle(t, 34, 55, 42, 2);
  }

  return function(frame = 0) {
    main.fill(0);
    later.length = 0;
    skew = null;
    art(mod(Math.floor(frame), 48));
    skew = null;
    rim();
    for (const f of later) f();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_crafting_quality_star_16bit;
},
function(){
const harbor_trash_skimmer_16bit = (() => {
  // 網かごで海面を掃除する港の清掃船　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  const cache = {}, later = [];
  let cur = main, skew = null;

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
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (skew) x += Math.round(skew(y));
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    cur[y * N + x] = rgb(c);
  }
  function erase(x, y) { cur[Math.round(y) * N + Math.round(x)] = 0; }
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
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 太さが r0 から r1 へ変わる筆線
  function taper(p, r0, r1, c) {
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
      for (let k = 0; k <= n; k++) {
        const u = (i - 1 + k / n) / (p.length - 1), r = r0 + (r1 - r0) * u;
        const x = a[0] + (b[0] - a[0]) * k / n, y = a[1] + (b[1] - a[1]) * k / n;
        if (r < 0.6) px(x, y, c); else oval(x, y, r, r, c);
      }
    }
  }
  function bez(a, b, c, n = 14) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      out.push([v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]]);
    }
    return out;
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
  function spin(p, cx, cy, a) {
    const s = Math.sin(a), k = Math.cos(a);
    return p.map(q => [cx + (q[0] - cx) * k - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * k]);
  }
  function starPts(cx, cy, R, r, n = 5, a0 = -Math.PI / 2) {
    const out = [];
    for (let i = 0; i < n * 2; i++) {
      const a = a0 + i * Math.PI / n, d = i % 2 ? r : R;
      out.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]);
    }
    return out;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    const layer = prev === temp ? new Uint32Array(N * N) : temp;
    cur = layer;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = 0; i < N * N; i++) {
      if (layer[i]) continue;
      if (e && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) prev[i] = e;
    }
    for (let i = 0; i < N * N; i++) if (layer[i]) prev[i] = layer[i];
    layer.fill(0);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const n = d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(l * ramp.length + n);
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
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function mod(a, b) { return ((a % b) + b) % b; }
  function fx(f) { later.push(f); }
  function spark(x, y, r, c = "#ffe45c") {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    fx(() => part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) === r ? c : W); px(x, y + i, Math.abs(i) === r ? c : W); }
      if (r >= 3) rect(x - 1, y - 1, 3, 3, W);
    }, K));
  }
  function twinkle(t, at, x, y, r = 3, c = "#ffe45c") {
    const k = mod(t - at, 48);
    if (k < 10) spark(x, y, [1, 1, 2, r, r, r, 2, 2, 1, 1][k], c);
  }
  function steam(x, y, h, t, seed = 0) {
    fx(() => part(() => {
      for (let k = 0; k < h; k++) {
        if (mod(k - Math.floor(t / 2) + seed * 5, 12) >= 8) continue;
        const sx = x + Math.sin(k * 0.45 - t * TAU / 24 + seed) * 1.8;
        px(sx, y - k, W);
        if (k < h - 4) px(sx + 1, y - k, "#e4e8fb");
      }
    }, "#968db3"));
  }
  function rim() {
    const k = rgb(K), src = main.slice();
    for (let i = N; i < N * N - N; i++) {
      if (!src[i] && (src[i - 1] || src[i + 1] || src[i - N] || src[i + N])) main[i] = k;
    }
  }

  const AQ = ["#0c5c84", "#1488b4", "#24b8dc", "#60dcf0", "#b4f4fc"];
  const WH = ["#8494b4", "#c0cce4", "#e8f0fc", "#ffffff"];
  const SV = ["#3c4258", "#6a7290", "#a0aac4", "#d4dcec"];
  function art(t) {
    const b = Math.round(wave(t, 24) * 1);
    part(() => poly([[24, 40 + b], [59, 38 + b], [59, 44 + b], [54, 48 + b], [30, 48 + b]], AQ[1]));
    part(() => rect(52, 14 + b, 2, 12, SV[2]));
    part(() => oval(53, 13 + b, 2, 2, mod(t, 16) < 8 ? "#ff5a38" : "#a4241c"));
    part(() => poly([[35, 24 + b], [53, 24 + b], [57, 41 + b], [33, 41 + b]], vgrad(24, 41, [WH[3], WH[2], WH[2], WH[1]])));
    part(() => poly([[32, 21 + b], [55, 21 + b], [57, 25 + b], [31, 25 + b]], vgrad(20, 26, [AQ[3], AQ[2], AQ[1]])));
    for (const [x, w] of [[37, 7], [46, 7]]) {
      part(() => rect(x, 28 + b, w, 7, vgrad(28, 35, ["#20345c", "#3c64a0"])), "#5c7090");
      line(x + 1, 33 + b, x + 4, 29 + b, "#cce8ff");
    }
    part(() => { oval(41, 33 + b, 2, 3, "#ffcf9c"); rect(39, 30 + b, 5, 2, "#ffd23c"); }, null);
    px(40, 33 + b, K); px(42, 33 + b, K);
    part(() => poly([[22, 39 + b], [60, 39 + b], [61, 43 + b], [55, 53 + b], [28, 53 + b]], vgrad(39, 54, [WH[3], AQ[3], AQ[2], AQ[2], AQ[1]])));
    line(23, 41 + b, 60, 41 + b, WH[3]);
    line(27, 48 + b, 57, 48 + b, "#ff7a30"); line(28, 49 + b, 57, 49 + b, "#ff7a30");
    for (let x = 34; x < 56; x += 7) { part(() => oval(x, 44 + b, 1.6, 1.6, "#20345c"), WH[1]); px(x, 43 + b, AQ[4]); }
    part(() => oval(57, 45 + b, 3, 3, "#ff5a38"), K);
    oval(57, 45 + b, 1, 1, WH[3]);
    const belt = [[9, 51 + b], [28, 31 + b], [33, 37 + b], [16, 57 + b]];
    part(() => poly(belt, SV[0]));
    for (let i = 0; i < 6; i++) {
      const u = mod(i / 6 + t / 48, 1);
      const x = 10 + u * 19, y = 51 + b - u * 19;
      line(x, y, x + 6, y + 6, SV[3]);
      line(x + 1, y, x + 7, y + 6, SV[1]);
    }
    for (let k = 1; k < 3; k++) line(7 + k * 2.8, 51 + b + k * 2, 28 + k * 1.8, 31 + b + k * 2, SV[2]);
    path([[8, 49 + b], [27, 29 + b], [34, 37 + b]], "#ffd23c", 2);
    path([[15, 56 + b], [34, 37 + b]], "#d89018", 2);
    for (let i = 0; i < 2; i++) {
      const u = mod(i / 2 + t / 48, 1);
      const x = 11 + u * 19, y = 50 + b - u * 18;
      if (i) part(() => poly([[x - 3, y + 1], [x, y - 3], [x + 4, y - 2], [x + 1, y + 2]], "#5cc44c"), "#14502c");
      else part(() => { poly([[x - 2, y - 1], [x + 3, y - 3], [x + 4, y], [x - 1, y + 2]], "#c4ecd8"); px(x + 4, y - 3, "#ff5a38"); }, "#2c6c5c");
    }
    const sea = x => 54 + Math.sin(x / 4 - t / 48 * TAU * 2) * 1.4;
    part(() => {
      for (let x = 7; x <= 60; x++) {
        const top = sea(x), bottom = 61 - (x < 11 || x > 56 ? 2 : 0);
        for (let y = Math.round(top); y <= bottom; y++) px(x, y, pick(["#1860b0", "#2488d4", "#48b4ec"], 1 - (y - 53) / 9, x, y, 0.8));
      }
    }, "#103868");
    for (let x = 8; x <= 59; x++) if (mod(x - t / 4, 12) < 7) px(x, sea(x), "#d4f8ff");
    for (let i = 0; i < 3; i++) line(12 + i * 17 + wave(t, 24, i) * 2, 58, 18 + i * 17 + wave(t, 24, i) * 2, 58, "#7cd4f8");
    for (let i = 0; i < 6; i++) {
      const u = mod(t / 16 + i / 6, 1);
      const x = 13 + (i % 3) * 3 - u * 5 + i, y = 54 - Math.sin(u * Math.PI) * (5 + i % 3 * 2);
      part(() => rect(x, y, 2, 2, i % 2 ? W : "#a4e8ff"), "#1860b0");
    }
    twinkle(t, 8, 50, 58, 2, "#8cf0ff");
  }

  return function(frame = 0) {
    main.fill(0);
    later.length = 0;
    skew = null;
    art(mod(Math.floor(frame), 48));
    skew = null;
    rim();
    for (const f of later) f();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return harbor_trash_skimmer_16bit;
},
function(){
const japanese_miso_kura_16bit = (() => {
  // 白漆喰と黒腰壁の老舗の味噌蔵　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  const cache = {}, later = [];
  let cur = main, skew = null;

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
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (skew) x += Math.round(skew(y));
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    cur[y * N + x] = rgb(c);
  }
  function erase(x, y) { cur[Math.round(y) * N + Math.round(x)] = 0; }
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
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 太さが r0 から r1 へ変わる筆線
  function taper(p, r0, r1, c) {
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
      for (let k = 0; k <= n; k++) {
        const u = (i - 1 + k / n) / (p.length - 1), r = r0 + (r1 - r0) * u;
        const x = a[0] + (b[0] - a[0]) * k / n, y = a[1] + (b[1] - a[1]) * k / n;
        if (r < 0.6) px(x, y, c); else oval(x, y, r, r, c);
      }
    }
  }
  function bez(a, b, c, n = 14) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      out.push([v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]]);
    }
    return out;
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
  function spin(p, cx, cy, a) {
    const s = Math.sin(a), k = Math.cos(a);
    return p.map(q => [cx + (q[0] - cx) * k - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * k]);
  }
  function starPts(cx, cy, R, r, n = 5, a0 = -Math.PI / 2) {
    const out = [];
    for (let i = 0; i < n * 2; i++) {
      const a = a0 + i * Math.PI / n, d = i % 2 ? r : R;
      out.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]);
    }
    return out;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    const layer = prev === temp ? new Uint32Array(N * N) : temp;
    cur = layer;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = 0; i < N * N; i++) {
      if (layer[i]) continue;
      if (e && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) prev[i] = e;
    }
    for (let i = 0; i < N * N; i++) if (layer[i]) prev[i] = layer[i];
    layer.fill(0);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const n = d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(l * ramp.length + n);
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
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function mod(a, b) { return ((a % b) + b) % b; }
  function fx(f) { later.push(f); }
  function spark(x, y, r, c = "#ffe45c") {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    fx(() => part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) === r ? c : W); px(x, y + i, Math.abs(i) === r ? c : W); }
      if (r >= 3) rect(x - 1, y - 1, 3, 3, W);
    }, K));
  }
  function twinkle(t, at, x, y, r = 3, c = "#ffe45c") {
    const k = mod(t - at, 48);
    if (k < 10) spark(x, y, [1, 1, 2, r, r, r, 2, 2, 1, 1][k], c);
  }
  function steam(x, y, h, t, seed = 0) {
    fx(() => part(() => {
      for (let k = 0; k < h; k++) {
        if (mod(k - Math.floor(t / 2) + seed * 5, 12) >= 8) continue;
        const sx = x + Math.sin(k * 0.45 - t * TAU / 24 + seed) * 1.8;
        px(sx, y - k, W);
        if (k < h - 4) px(sx + 1, y - k, "#e4e8fb");
      }
    }, "#968db3"));
  }
  function rim() {
    const k = rgb(K), src = main.slice();
    for (let i = N; i < N * N - N; i++) {
      if (!src[i] && (src[i - 1] || src[i + 1] || src[i - N] || src[i + N])) main[i] = k;
    }
  }

  const TL = ["#0e0c18", "#211e30", "#38344c", "#565270", "#8884a4"];
  const PL = ["#a8a0b4", "#d4cedc", "#f0ecf0", "#ffffff"];
  const WD = ["#3a1c10", "#6a361a", "#9c5c2a", "#c8884a", "#e8b470"];
  function art(t) {
    part(() => poly([[13, 25], [34, 12], [55, 25], [55, 55], [13, 55]], vgrad(14, 42, [PL[3], PL[3], PL[2], PL[2], PL[1]], 0.6)));
    part(() => rect(13, 38, 43, 17, (x, y) => (x - 13) % 5 === 0 ? TL[0] : (x - 13) % 5 === 1 ? TL[3] : pick(TL, 0.4 - (y - 38) / 90, x, y, 0.5)));
    line(13, 38, 55, 38, TL[4]); line(13, 47, 55, 47, TL[0]);
    part(() => rect(29, 23, 11, 9, PL[1]), "#4c4464");
    rect(31, 25, 7, 5, TL[1]); line(34, 25, 34, 29, TL[3]);
    part(() => { rect(27, 23, 2, 10, PL[3]); rect(40, 23, 2, 10, PL[2]); }, "#4c4464");
    part(() => poly([[34, 7], [39, 8], [60, 24], [59, 29], [55, 29], [34, 15], [13, 29], [9, 29], [8, 24], [29, 8]], (x, y) => {
      const d = y - Math.abs(x - 34) * 0.66;
      return mod(x, 4) === 0 ? TL[1] : pick(TL, 0.75 - (d - 5) / 14 - (x - 34) / 100, x, y, 0.5);
    }));
    for (let i = 0; i <= 6; i++) {
      for (const d of [-1, 1]) {
        const x = 34 + d * (i * 3.8 + 2), y = 14 + i * 2.5;
        oval(x, y, 1.2, 1.2, TL[4]); px(x, y, TL[2]);
      }
    }
    path([[9, 24], [30, 9], [34, 8], [38, 9], [59, 24]], TL[4]);
    part(() => rect(30, 6, 9, 4, vgrad(6, 10, [TL[4], TL[3], TL[2]])));
    part(() => rect(17, 41, 12, 14, vgrad(41, 55, [WD[1], WD[0]])), "#c8884a");
    line(23, 41, 23, 54, K); px(21, 48, "#ffd858"); px(25, 48, "#ffd858");
    const nw = [0, 0, 0];
    for (let i = 0; i < 3; i++) nw[i] = Math.round(wave(t, 24, -i * 1.1) * 1.4);
    part(() => {
      for (let i = 0; i < 3; i++) poly([[17 + i * 4, 40], [20 + i * 4, 40], [20 + i * 4 + nw[i], 48], [17 + i * 4 + nw[i], 48]], vgrad(40, 49, ["#4468c0", "#2c4490", "#1c2c68"]));
      rect(16, 39, 14, 2, WD[3]);
    });
    px(18, 44, W); px(23, 43, W); px(23, 45, W); px(22, 44, W); px(24, 44, W); px(27, 44, W);
    part(() => rect(10, 55, 47, 4, (x, y) => pick(["#6c687c", "#948ea4", "#bcb6c8"], mod(x * 7 + Math.floor(x / 6) * 5, 17) / 17 * 0.8 + 0.1, x, y)));
    for (let x = 14; x < 56; x += 7) line(x, 55, x - 1, 59, "#4c4860");
    const sw = Math.round(wave(t, 48) * 2.2);
    line(47, 27, 47 + sw, 34, WD[1]);
    part(() => {
      const cx = 47 + sw, cy = 39;
      oval(cx, cy, 6, 6, ball(cx, cy, 7, 7, ["#3c2c10", "#6a5418", "#96802a", "#c4aa44", "#e4d070"], 1.2));
      for (let i = 0; i < 16; i++) {
        const q = i * TAU / 16;
        px(cx + Math.cos(q) * 7, cy + Math.sin(q) * 7, i % 2 ? "#96802a" : null);
      }
      for (let i = 0; i < 14; i++) px(cx - 4 + (i * 7) % 9, cy - 4 + (i * 5) % 9, i % 2 ? "#e4d070" : "#6a5418");
    });
    part(() => rect(47 + sw - 2, 32, 5, 2, "#f0ecf0"));
    part(() => poly([[47, 47], [59, 47], [57, 59], [49, 59]], (x, y) => (x % 3 === 0 ? WD[1] : pick(WD, 0.85 - Math.abs(x - 50) / 16, x, y, 0.5))));
    part(() => oval(53, 47, 6, 2, WD[4]), WD[0]);
    oval(53, 47, 4, 1, "#7a3c14");
    line(48, 50, 58, 50, "#d8c860"); line(48, 51, 58, 51, "#7a6420");
    line(49, 55, 57, 55, "#d8c860"); line(49, 56, 57, 56, "#7a6420");
    twinkle(t, 6, 18, 33, 3, "#8cd4ff");
    twinkle(t, 30, 50, 15, 3, "#8cd4ff");
  }

  return function(frame = 0) {
    main.fill(0);
    later.length = 0;
    skew = null;
    art(mod(Math.floor(frame), 48));
    skew = null;
    rim();
    for (const f of later) f();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return japanese_miso_kura_16bit;
},
function(){
const ceramic_kintsugi_mask_16bit = (() => {
  // 金継ぎの稲妻線が輝く白磁の戦仮面　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  const cache = {}, later = [];
  let cur = main, skew = null;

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
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (skew) x += Math.round(skew(y));
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    cur[y * N + x] = rgb(c);
  }
  function erase(x, y) { cur[Math.round(y) * N + Math.round(x)] = 0; }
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
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 太さが r0 から r1 へ変わる筆線
  function taper(p, r0, r1, c) {
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
      for (let k = 0; k <= n; k++) {
        const u = (i - 1 + k / n) / (p.length - 1), r = r0 + (r1 - r0) * u;
        const x = a[0] + (b[0] - a[0]) * k / n, y = a[1] + (b[1] - a[1]) * k / n;
        if (r < 0.6) px(x, y, c); else oval(x, y, r, r, c);
      }
    }
  }
  function bez(a, b, c, n = 14) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      out.push([v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]]);
    }
    return out;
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
  function spin(p, cx, cy, a) {
    const s = Math.sin(a), k = Math.cos(a);
    return p.map(q => [cx + (q[0] - cx) * k - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * k]);
  }
  function starPts(cx, cy, R, r, n = 5, a0 = -Math.PI / 2) {
    const out = [];
    for (let i = 0; i < n * 2; i++) {
      const a = a0 + i * Math.PI / n, d = i % 2 ? r : R;
      out.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]);
    }
    return out;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    const layer = prev === temp ? new Uint32Array(N * N) : temp;
    cur = layer;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = 0; i < N * N; i++) {
      if (layer[i]) continue;
      if (e && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) prev[i] = e;
    }
    for (let i = 0; i < N * N; i++) if (layer[i]) prev[i] = layer[i];
    layer.fill(0);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const n = d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(l * ramp.length + n);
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
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function mod(a, b) { return ((a % b) + b) % b; }
  function fx(f) { later.push(f); }
  function spark(x, y, r, c = "#ffe45c") {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    fx(() => part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) === r ? c : W); px(x, y + i, Math.abs(i) === r ? c : W); }
      if (r >= 3) rect(x - 1, y - 1, 3, 3, W);
    }, K));
  }
  function twinkle(t, at, x, y, r = 3, c = "#ffe45c") {
    const k = mod(t - at, 48);
    if (k < 10) spark(x, y, [1, 1, 2, r, r, r, 2, 2, 1, 1][k], c);
  }
  function steam(x, y, h, t, seed = 0) {
    fx(() => part(() => {
      for (let k = 0; k < h; k++) {
        if (mod(k - Math.floor(t / 2) + seed * 5, 12) >= 8) continue;
        const sx = x + Math.sin(k * 0.45 - t * TAU / 24 + seed) * 1.8;
        px(sx, y - k, W);
        if (k < h - 4) px(sx + 1, y - k, "#e4e8fb");
      }
    }, "#968db3"));
  }
  function rim() {
    const k = rgb(K), src = main.slice();
    for (let i = N; i < N * N - N; i++) {
      if (!src[i] && (src[i - 1] || src[i + 1] || src[i - N] || src[i + N])) main[i] = k;
    }
  }

  const PO = ["#8c88ac", "#bcb8d4", "#dedcec", "#f4f3fa", "#ffffff"];
  const GD = ["#8c5408", "#e09c14", "#ffd23c", "#fff4a0"];
  const RD = ["#6e1022", "#b41c2c", "#ee4a3c"];
  function art(t) {
    const sw = wave(t, 24) * 2.4;
    for (const d of [-1, 1]) {
      part(() => {
        const s = 34 + d * 18;
        taper(bez([s, 28], [s + d * 9, 34], [s + d * 6 + sw * 0.7, 46]), 1.4, 1.4, RD[1]);
        taper(bez([s, 30], [s + d * 4, 39], [s + d * 1 + sw * 0.7, 51]), 1.4, 1.4, RD[2]);
        oval(s + d * 6 + sw * 0.7, 48, 2, 3, RD[1]);
        oval(s + d * 1 + sw * 0.7, 53, 2, 3, RD[2]);
      });
      px(34 + d * 24 + sw * 0.7, 47, "#ffd23c"); px(34 + d * 19 + sw * 0.7, 52, "#ffd23c");
    }
    const face = [[34, 5], [45, 7], [53, 13], [56, 24], [54, 36], [49, 47], [42, 56], [34, 61], [26, 56], [19, 47], [14, 36], [12, 24], [15, 13], [23, 7]].map(q => [34 + (q[0] - 34) * 0.91, 32.5 + (q[1] - 33) * 0.9]);
    part(() => poly(face, ball(31, 29, 29, 36, PO, 0.7)));
    for (const d of [-1, 1]) {
      part(() => oval(34 + d * 19, 28, 2.4, 3.4, ball(34 + d * 19, 28, 3, 4, GD)));
      part(() => poly([[34 + d * 5, 29], [34 + d * 9, 26], [34 + d * 15, 24], [34 + d * 16, 27], [34 + d * 12, 31], [34 + d * 8, 31]], "#1c1030"), "#9c2030");
      path([[34 + d * 4, 22], [34 + d * 9, 19], [34 + d * 16, 19]], K, 2);
      path([[34 + d * 8, 33], [34 + d * 13, 34], [34 + d * 17, 31]], RD[2]);
      path([[34 + d * 14, 39], [34 + d * 18, 36]], "#ff9a94", 2);
    }
    if (mod(t, 48) >= 24) { px(25, 28, "#ffd23c"); px(43, 28, "#ffd23c"); }
    px(24, 28, W); px(42, 28, W);
    path([[34, 27], [32, 38], [34, 40], [37, 39]], PO[1]);
    line(33, 28, 33, 36, W);
    part(() => poly([[27, 46], [31, 44], [34, 45], [37, 44], [41, 46], [37, 50], [31, 50]], RD[1]), RD[0]);
    line(28, 46, 40, 46, "#3c0814"); line(31, 48, 36, 48, RD[2]);
    part(() => poly([[34, 9], [37, 14], [34, 19], [31, 14]], RD[1]), GD[1]);
    px(33, 13, "#ff9a70");
    const crack = [[16, 40], [22, 39], [20, 35], [27, 36], [30, 24], [35, 26], [39, 16], [44, 18], [49, 12]];
    part(() => path(crack, GD[2], 2), GD[0]);
    part(() => { path([[27, 36], [26, 42], [29, 44]], GD[1]); path([[39, 16], [36, 11], [37, 8]], GD[1]); path([[21, 38], [19, 45], [22, 49]], GD[1]); }, null);
    const seg = [];
    for (let k = 1; k < crack.length; k++) {
      const a = crack[k - 1], b = crack[k], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]));
      for (let j = 0; j < n; j++) seg.push([a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]);
    }
    const at = Math.floor(mod(t / 24, 1) * (seg.length + 16)) - 4;
    for (let k = -6; k <= 0; k++) {
      const q = seg[at + k];
      if (q) rect(q[0], q[1], 2, 2, k > -3 ? W : GD[3]);
    }
    if (seg[at]) spark(seg[at][0], seg[at][1], 3, "#ffb818");
    arc(32, 29, 17, 21, 3.4, 4.3, W);
    twinkle(t, 14, 48, 40, 3, "#c4b4ff");
  }

  return function(frame = 0) {
    main.fill(0);
    later.length = 0;
    skew = null;
    art(mod(Math.floor(frame), 48));
    skew = null;
    rim();
    for (const f of later) f();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ceramic_kintsugi_mask_16bit;
}
]);
