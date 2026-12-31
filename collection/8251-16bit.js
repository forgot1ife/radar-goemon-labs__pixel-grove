window.pixelBatch("8251-16bit",[
function(){
const moroccan_pierced_lantern_16bit = (() => {
  // 透かし星穴から光が漏れる真鍮灯籠　12fps・48コマ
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

  const BR = ["#5a2a14", "#8a4a18", "#c07a22", "#e8ac38", "#ffd96a", "#fff2b0"];
  function art(t) {
    const sway = wave(t, 48) * 2.4;
    const sk = y => sway * (y - 4) / 56;
    fx(() => {
      for (let i = 0; i < 10; i++) {
        const a = i * TAU / 10 + 0.31;
        const k = mod(t + i * 5, 16) / 16;
        const r0 = 20 + k * 4, r1 = r0 + 4 - k * 2;
        const cx = 34 + sk(37), cy = 37;
        if (Math.sin(a) < -0.75) continue;
        line(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0, cx + Math.cos(a) * r1, cy + Math.sin(a) * r1 * 0.9, k < 0.5 ? "#ffd23c" : "#ff9c32");
      }
    });
    skew = sk;
    part(() => {
      arc(34, 8, 3, 3, 0, TAU, "#e8ac38");
      arc(34, 13, 1.6, 3, 0, TAU, "#c07a22");
    });
    part(() => {
      poly([[34, 14], [37, 17], [43, 19], [47, 23], [48, 26], [20, 26], [21, 23], [25, 19], [31, 17]], tube(20, 48, BR.slice(0, 5)));
      path([[34, 16], [30, 20], [28, 25]], BR[2]);
      path([[34, 16], [39, 20], [41, 25]], BR[1]);
      for (const [hx, hy] of [[27, 23], [34, 22], [41, 23]]) { poly(starPts(hx, hy, 2.4, 1, 4), "#fff6c0"); px(hx, hy, W); }
      line(22, 25, 46, 25, BR[1]);
    });
    part(() => {
      poly([[18, 27], [27, 30], [27, 48], [18, 45]], (x, y) => pick(BR, 0.55 - (y - 27) / 90, x, y, 0.6));
      poly([[28, 30], [40, 30], [40, 48], [28, 48]], (x, y) => pick(BR, 0.8 - Math.abs(x - 32) / 24, x, y, 0.6));
      poly([[41, 30], [50, 27], [50, 45], [41, 48]], (x, y) => pick(BR, 0.36 - (x - 41) / 60, x, y, 0.6));
    });
    part(() => rect(17, 26, 35, 4, tube(17, 51, BR)));
    part(() => rect(18, 47, 33, 3, tube(18, 50, BR)));
    const hole = (x, y, r, i) => {
      const k = mod(t + i * 7, 24);
      const glow = k < 8 ? "#fff6c0" : k < 16 ? "#ffd23c" : "#ffa726";
      part(() => poly(starPts(x, y, r, r * 0.42, 4), glow), "#4a1f10");
      px(x, y, W);
      if (k < 5) spark(x + sk(y), y, r > 3 ? 3 : 2, "#ffb52e");
    };
    hole(34, 39, 5, 0);
    hole(31, 33, 2, 1); hole(37, 33, 2, 2); hole(31, 45, 2, 3); hole(37, 45, 2, 4);
    hole(22, 34, 2.6, 5); hole(23, 42, 2.6, 6); hole(46, 34, 2.6, 7); hole(45, 42, 2.6, 8);
    part(() => poly([[20, 51], [48, 51], [42, 55], [37, 56], [31, 56], [26, 55]], tube(20, 48, BR)));
    part(() => { oval(34, 57, 3, 2, ball(34, 57, 3, 2, BR)); px(34, 60, BR[3]); px(34, 59, BR[4]); });
    skew = null;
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
return moroccan_pierced_lantern_16bit;
},
function(){
const raw_pearl_button_blanks_16bit = (() => {
  // 丸くくり抜かれた真珠貝のボタン原板　12fps・48コマ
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

  const IRIS = ["#ffd3e4", "#ffe7c9", "#fdf8da", "#d2f7e4", "#cfeaff", "#e4d6ff"];
  function pearl(k, t) {
    return (x, y) => {
      const i = Math.floor((x * 0.75 + y) / 4 + Math.sin((x - y) / 7) * 1.4 - t / 8);
      return IRIS[mod(i + k, 6)];
    };
  }
  function art(t) {
    const shell = [[8, 30], [10, 19], [17, 11], [28, 7], [40, 9], [48, 16], [51, 26], [47, 38], [38, 46], [26, 49], [16, 46], [10, 40]];
    part(() => poly(shell, ball(28, 26, 26, 24, ["#4a3340", "#6e4c4c", "#96705c", "#bc9a7a"])));
    const inner = [[11, 30], [13, 20], [19, 14], [29, 10], [39, 12], [45, 18], [48, 27], [44, 37], [36, 43], [26, 45], [17, 43], [13, 38]];
    part(() => poly(inner, pearl(0, t)), "#8d7390");
    arc(29, 28, 16, 15, 3.3, 4.6, W, 2);
    arc(29, 28, 14, 13, 0.2, 1.6, "#b9a3cf");
    for (const q of [[12, 17], [19, 9], [34, 6], [46, 12]]) line(q[0], q[1] + 1, q[0] + 3, q[1] + 3, "#4a3340");
    for (const [hx, hy, r] of [[22, 22, 5], [36, 22, 4], [25, 36, 4]]) {
      oval(hx, hy, r + 1, r + 1, "#8d7390");
      for (let y = hy - r; y <= hy + r; y++) for (let x = hx - r; x <= hx + r; x++) {
        if ((x - hx) ** 2 + (y - hy) ** 2 <= r * r + 1) erase(x, y);
      }
      arc(hx, hy, r, r, 0, TAU, K);
      arc(hx, hy, r + 1, r + 1, 0.1, 1.6, W);
    }
    const button = (x, y, r, k) => {
      part(() => oval(x, y + 2, r, r - 1, "#a98fb8"));
      part(() => oval(x, y, r, r - 1, pearl(k, t)));
      arc(x, y, r - 1, r - 2, 0.1, 1.9, "#c4aed8");
      arc(x, y, r - 2, r - 3, 3.4, 4.6, W);
      px(x - 1, y - 1, W);
    };
    button(50, 42, 8, 2);
    button(36, 52, 7, 4);
    button(53, 55, 6, 0);
    button(19, 54, 5, 3);
    twinkle(t, 2, 16, 23, 3, "#ff9ecb");
    twinkle(t, 18, 47, 39, 3, "#8fd4ff");
    twinkle(t, 32, 33, 50, 3, "#c9a6ff");
    twinkle(t, 40, 40, 14, 2, "#8fe8c0");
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
return raw_pearl_button_blanks_16bit;
},
function(){
const tibetan_singing_bowl_16bit = (() => {
  // 木棒で縁を撫でて響かせる黄金チベット鉢　12fps・48コマ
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

  const G = ["#4e250e", "#834411", "#bd7416", "#e5a522", "#ffd150", "#fff0a0"];
  const RD = ["#6e1022", "#a81c2c", "#dc3b36", "#ff7358"];
  function mallet(a) {
    const tx = 34 + Math.cos(a) * 21, ty = 38 + Math.sin(a) * 7;
    const ex = tx + Math.cos(a) * 3 + 1, ey = ty - 20;
    part(() => taper([[tx, ty - 7], [ex, ey]], 1.8, 2.6, (x, y) => pick(["#5c2f16", "#8a4c22", "#b9743a", "#e0a05a"], 0.75 - (x - tx) / 14, x, y)));
    part(() => taper([[tx, ty], [tx + (ex - tx) * 0.32, ty - 7]], 3.4, 3, ball(tx, ty - 4, 5, 8, RD)));
    line(tx - 3, ty - 2, tx + 3, ty - 3, "#ffcf6a");
    line(tx - 2, ty - 6, tx + 3, ty - 7, "#ffcf6a");
  }
  function art(t) {
    const a = t / 48 * TAU + 0.5;
    for (let i = 0; i < 3; i++) {
      const u = mod(t / 24 + i / 3, 1);
      const y = 33 - u * 22, rx = 9 + u * 15;
      fx(() => part(() => {
        for (let k = 0; k < 40; k++) {
          const q = k * TAU / 40;
          if (u > 0.66 && mod(k, 5) > 2) continue;
          const x = 34 + Math.cos(q) * rx, yy = y + Math.sin(q) * rx * 0.22;
          if (yy > 30) continue;
          if (cur[Math.round(yy) * N + Math.round(x)] === 0 || cur[Math.round(yy) * N + Math.round(x)] === undefined) px(x, yy, u < 0.4 ? "#fff0a0" : "#ffd150");
        }
      }, "#c98a1c"));
    }
    part(() => { oval(34, 57, 17, 4, ball(34, 56, 17, 5, RD)); });
    line(19, 57, 23, 59, "#ffcf6a"); line(45, 59, 49, 57, "#ffcf6a");
    if (Math.sin(a) < 0) mallet(a);
    part(() => {
      poly([[13, 36], [55, 36], [54, 43], [50, 50], [43, 55], [34, 56], [25, 55], [18, 50], [14, 43]], (x, y) => {
        const u = (x - 34) / 22;
        return pick(G, 0.72 - Math.abs(u + 0.35) * 0.55 - Math.max(0, y - 49) / 30, x, y, 0.7);
      });
    });
    for (let j = 0; j < 3; j++) for (let i = 0; i < 7; i++) {
      const x = 19 + i * 5 + (j % 2) * 2, y = 44 + j * 4;
      if (Math.abs(x - 34) > 18 - j * 4) continue;
      px(x, y, G[1]); px(x + 1, y, G[1]); px(x, y + 1, G[4]); px(x + 1, y + 1, G[4]);
    }
    line(16, 42, 52, 42, G[1]); line(17, 41, 51, 41, G[4]);
    part(() => oval(34, 36, 22, 8, (x, y) => pick(G, 0.92 - (x - 12) / 80, x, y)));
    part(() => oval(34, 37, 18, 5, (x, y) => pick(G, 0.08 + Math.max(0, y - 34) / 14 + (x - 16) / 90, x, y, 0.8)), G[1]);
    arc(34, 36, 20, 7, 3.3, 4.5, W);
    const gl = 34 + Math.cos(a) * 20, gy = 36 + Math.sin(a) * 7;
    oval(gl, gy, 2, 1, "#fff6c8");
    if (Math.sin(a) >= 0) mallet(a);
    twinkle(t, 6, 20, 46, 3);
    twinkle(t, 30, 47, 46, 2);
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
return tibetan_singing_bowl_16bit;
},
function(){
const double_oil_vinegar_cruet_16bit = (() => {
  // 酢と油を一つに収める二重ガラス瓶　12fps・48コマ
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

  const OIL = ["#9a6408", "#c8900c", "#eebc1c", "#ffdc48", "#fff08c"];
  const VIN = ["#1a0a12", "#35121c", "#581c24", "#7e2c2c"];
  const CORK = ["#7a4a28", "#a8703c", "#cf9a5c", "#ecc184"];
  function cork(x, y, dx) {
    part(() => {
      poly([[x - 4 + dx, y - 6], [x + 4 + dx, y - 6], [x + 3, y + 1], [x - 3, y + 1]], tube(x - 4 + dx, x + 4 + dx, CORK));
      px(x - 1, y - 3, CORK[0]); px(x + 2, y - 2, CORK[0]); px(x + 1 + dx, y - 5, CORK[0]);
    });
  }
  function art(t) {
    const bob = Math.round(wave(t, 24) * 1.4);
    part(() => {
      taper([[27, 24], [23, 17], [21, 14]], 3.5, 3.2, "#cfeaf6");
      taper([[41, 24], [45, 17], [47, 14]], 3.5, 3.2, "#cfeaf6");
    });
    cork(21, 13 + bob, -1);
    cork(47, 13 - bob, 1);
    part(() => { line(17, 14, 25, 14, "#e8f8ff", 2); line(43, 14, 51, 14, "#e8f8ff", 2); }, "#3d5a80");
    part(() => oval(34, 41, 21, 20, ball(34, 41, 21, 20, ["#9cc4e0", "#bcdcf0", "#dcf0fa", "#f2fbff"])), "#2e3f66");
    const surf = x => 32 + wave(t, 24, (x - 34) / 7) * 1.4 + wave(t, 48) * 0.8;
    part(() => oval(34, 42, 18, 17, (x, y) => y >= surf(x) ? ball(30, 40, 22, 21, OIL, 0.7)(x, y) : null), null);
    for (let x = 18; x <= 50; x++) px(x, surf(x), "#fff6b4");
    part(() => {
      taper([[38, 36], [39, 30], [34, 27], [35, 23], [41, 21], [45, 16]], 1.8, 1.8, "#e8f8ff");
      oval(35, 46, 11, 10, "#e8f8ff");
    }, "#3d5a80");
    const s2 = x => 42 - wave(t, 24, (x - 34) / 5) * 1.2;
    oval(35, 46, 9, 8, (x, y) => y >= s2(x) ? ball(32, 44, 11, 10, VIN)(x, y) : "#d3ecf8");
    for (let x = 26; x <= 44; x++) if ((x - 35) ** 2 + (s2(x) - 46) ** 2 < 75) px(x, s2(x), "#c0584c");
    path([[38, 36], [39, 30], [34, 27], [35, 23], [41, 21], [44, 17]], "#6a2028");
    arc(35, 46, 7, 6, 2.6, 4.2, W);
    px(39, 51, "#c0584c"); px(40, 50, "#e8907c");
    for (let i = 0; i < 4; i++) {
      const u = mod(t / 48 + i / 4, 1);
      const x = [22, 48, 26, 46][i] + wave(t, 24, i) , y = 56 - u * 19;
      px(x, y, "#fff6b4"); if (i % 2 === 0) px(x + 1, y, "#fff6b4");
    }
    arc(34, 41, 18, 17, 2.7, 4.1, W, 2);
    arc(34, 41, 18, 17, 0.35, 0.9, W);
    rect(20, 48, 2, 3, W);
    part(() => { oval(34, 60, 12, 2, tube(22, 46, ["#7fa8cc", "#aed0ea", "#e8f8ff"])); }, "#2e3f66");
    twinkle(t, 8, 23, 34, 3, "#8fd4ff");
    twinkle(t, 30, 49, 47, 3, "#ffd23c");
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
return double_oil_vinegar_cruet_16bit;
},
function(){
const fx_autumn_leaf_spiral_16bit = (() => {
  // 紅葉と銀杏が螺旋に舞う秋風エフェクト　12fps・48コマ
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

  const RED = ["#8c1428", "#c4222c", "#ee4430", "#ff8048"];
  const YEL = ["#b06a08", "#e8a012", "#ffcc28", "#ffee78"];
  function maple(cx, cy, s, fl, rot) {
    const base = [[0, -10], [2, -5], [6, -7], [5, -3], [10, -2], [6, 1], [8, 5], [2, 3], [1, 5], [-1, 5], [-2, 3], [-8, 5], [-6, 1], [-10, -2], [-5, -3], [-6, -7], [-2, -5]];
    const p = spin(base.map(q => [q[0] * s * fl, q[1] * s]), 0, 0, rot).map(q => [q[0] + cx, q[1] + cy]);
    const tail = spin([[0, 3 * s], [2 * s * fl, 10 * s]], 0, 0, rot).map(q => [q[0] + cx, q[1] + cy]);
    part(() => { poly(p, ball(cx, cy, 10 * s, 10 * s, RED)); path(tail, "#8c3a20"); });
    for (const i of [0, 4, 13, 2, 15]) line(cx, cy + s, cx + (p[i][0] - cx) * 0.65, cy + (p[i][1] - cy) * 0.65, fl > 0 ? "#ffa060" : "#8c1428");
  }
  function ginkgo(cx, cy, s, fl, rot) {
    const base = [[0, 4], [-9, -2], [-8, -6], [-4, -8], [-1, -7], [0, -3], [1, -7], [4, -8], [8, -6], [9, -2]];
    const p = spin(base.map(q => [q[0] * s * fl, q[1] * s]), 0, 0, rot).map(q => [q[0] + cx, q[1] + cy]);
    const tail = spin([[0, 3 * s], [-1 * s * fl, 10 * s]], 0, 0, rot).map(q => [q[0] + cx, q[1] + cy]);
    part(() => { poly(p, ball(cx, cy - 2, 10 * s, 9 * s, YEL)); path(tail, "#c8900c"); });
    for (const i of [2, 3, 7, 8]) line(cx, cy + 2 * s, cx + (p[i][0] - cx) * 0.7, cy + (p[i][1] - cy) * 0.7, fl > 0 ? "#fff6b0" : "#b06a08");
  }
  function art(t) {
    fx(() => {
      const put = (x, y, c) => {
        x = Math.round(x); y = Math.round(y);
        if (!cur[y * N + x]) px(x, y, c);
      };
      for (let i = 0; i < 90; i++) {
        const j = i % 3, k = Math.floor(i / 3);
        if (mod(k - t / 2 + j * 8, 24) > 13) continue;
        const u = k / 30, a = u * TAU * 1.3 + j * TAU / 3 + t / 48 * TAU;
        const x = 34 + Math.cos(a) * (10 + u * 17), y = 54 - u * 43 + Math.sin(a) * 6;
        put(x, y, "#5f8cc4"); put(x + 1, y, "#5f8cc4"); put(x, y + 1, "#a8d4f4"); put(x + 1, y + 1, "#a8d4f4");
      }
    });
    const list = [];
    for (let i = 0; i < 6; i++) {
      const u = mod(i / 6 + t / 48, 1);
      const a = u * TAU * 1.5 + 0.6;
      const s = Math.min(1, 0.45 + u * 4, 0.45 + (1 - u) * 4) * (0.92 + Math.sin(a) * 0.14);
      list.push({ i, u, x: 34 + Math.cos(a) * (8 + u * 14), y: 52 - u * 37 + Math.sin(a) * 4, s, d: Math.sin(a) });
    }
    list.sort((p, q) => p.d - q.d);
    for (const l of list) {
      const c = Math.cos(t / 24 * TAU + l.i * 1.7);
      const fl = (c >= 0 ? 1 : -1) * Math.max(0.4, Math.abs(c));
      const rot = wave(t, 48, l.i * 2.1) * 0.7 + (l.i % 3 - 1) * 0.35;
      (l.i % 2 ? ginkgo : maple)(l.x, l.y, l.s, fl, rot);
    }
    twinkle(t, 10, 13, 18, 2);
    twinkle(t, 34, 55, 50, 2);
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
return fx_autumn_leaf_spiral_16bit;
},
function(){
const pottery_trimming_loop_16bit = (() => {
  // ろくろの器底を削る輪刃のカンナ具　12fps・48コマ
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

  const WD = ["#5a2e14", "#8c4e22", "#ba7436", "#dc9c52", "#f6c47c"];
  const ST = ["#3c465e", "#67748e", "#9aa8c0", "#d2dcea", "#ffffff"];
  const CL = ["#5e3320", "#8c5030", "#b56e44", "#d8966a", "#eab68a"];
  function diag(ax, ay, ramp) {
    return (x, y) => pick(ramp, 0.55 - ((x - ax) * 0.55 + (y - ay) * 0.83) / 9, x, y, 0.5);
  }
  function art(t) {
    const d = Math.round(wave(t, 24) * 1.2);
    part(() => {
      path([[45, 24], [50, 19]], ST[2], 3);
      arc(52 + d * 0.3, 16, 7.5, 7.5, 0, TAU, (x, y) => pick(ST, 0.65 - ((x - 52) + (y - 16)) / 24, x, y), 3);
    });
    part(() => {
      path([[18, 44], [15, 46]], ST[2], 3);
      path([[17, 45], [6, 38], [8, 55], [17, 45]], (x, y) => pick(ST, 0.75 - ((x - 8) + (y - 46)) / 24, x, y), 3);
    });
    part(() => taper([[21, 42], [27, 36], [32, 32], [38, 27], [43, 25]], 4.2, 4.2, diag(32, 33, WD)));
    part(() => {
      taper([[27, 37], [33, 31], [37, 28]], 5.2, 5.2, diag(32, 33, WD));
      line(28, 37, 36, 30, WD[1]); line(29, 34, 33, 31, WD[4]);
    });
    part(() => taper([[18, 45], [22, 41]], 4.6, 4.6, diag(20, 43, ST)));
    part(() => taper([[42, 26], [46, 22]], 4.6, 4.6, diag(44, 24, ST)));
    for (let i = 0; i < 3; i++) px(25 + i * 7, 41 - i * 6, WD[1]);
    const g = 0.5 - 0.5 * Math.cos(t / 48 * TAU);
    const pts = [[8, 55], [13, 58]];
    for (let i = 0; i <= 30; i++) {
      const u = i / 30;
      const a = 2.7 - u * (4.6 + g * 2.6) - 0.3;
      const r = 10 - u * 7;
      pts.push([30 + Math.cos(a) * r + u * 4, 51 + Math.sin(a) * r * 0.85]);
    }
    part(() => { taper(pts, 2.2, 1.4, (x, y) => pick(CL, 0.7 - (y - 45) / 24 - (x - 20) / 60, x, y, 0.7)); });
    path(pts.slice(2, 22).map(q => [q[0], q[1] - 1]), CL[4]);
    for (let i = 0; i < 4; i++) {
      const u = mod(t / 24 + i / 4, 1);
      part(() => rect(41 + i * 4 + u * 3, 43 + u * u * 15, 2, i % 2 ? 2 : 1, CL[2 + i % 2]), CL[0]);
    }
    part(() => { oval(48, 57, 8, 2, ball(48, 56, 8, 3, CL)); oval(45, 55, 3, 2, ball(45, 55, 3, 2, CL)); });
    twinkle(t, 4, 56, 9, 3, "#8fd4ff");
    twinkle(t, 27, 9, 46, 3, "#8fd4ff");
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
return pottery_trimming_loop_16bit;
},
function(){
const manta_cephalic_fins_16bit = (() => {
  // 渦巻くマンタの頭びれ一対　12fps・48コマ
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

  const NV = ["#0e1638", "#1b2a5c", "#2c4486", "#4668b0", "#7a9ce0"];
  const BL = ["#8c9cc4", "#c4d0ec", "#eef3ff", "#ffffff"];
  function fin(dir, c) {
    const pts = [[34 + dir * 14, 45]];
    let x = 34 + dir * 14, y = 45, a = -Math.PI / 2 + dir * 0.42;
    for (let i = 1; i <= 28; i++) {
      const u = i / 28;
      a -= dir * c * u * u * u * 0.56;
      x += Math.cos(a) * 1.5; y += Math.sin(a) * 1.5;
      pts.push([x, y]);
    }
    part(() => taper(pts, 6.4, 1.7, (x, y) => pick(NV, 0.62 - (x - 34) / 70 - (y - 30) / 60, x, y, 0.8)));
    const inner = pts.map((q, i) => {
      const p = pts[Math.max(0, i - 1)], n = pts[Math.min(pts.length - 1, i + 1)];
      const dx = n[0] - p[0], dy = n[1] - p[1], l = Math.hypot(dx, dy) || 1;
      const off = 3.3 * (1 - i / 36);
      return [q[0] + dir * dy / l * off, q[1] - dir * dx / l * off];
    });
    part(() => taper(inner.slice(0, 27), 2.6, 0.7, (x, y) => pick(BL, 0.8 - (y - 30) / 60, x, y, 0.6)), "#5668a0");
    for (let i = 4; i < 20; i += 5) line(inner[i][0] - 1, inner[i][1], inner[i][0] + 1, inner[i][1], BL[0]);
    path(pts.slice(3, 16).map(q => [q[0] - 3, q[1] - 1]), NV[4]);
  }
  function art(t) {
    const c = 0.58 + 0.34 * Math.cos(t / 48 * TAU);
    fin(-1, c);
    fin(1, c);
    part(() => poly([[10, 49], [18, 43], [27, 41], [41, 41], [50, 43], [58, 49], [52, 56], [43, 60], [25, 60], [16, 56]], ball(32, 49, 28, 16, NV, 0.7)));
    part(() => poly([[19, 51], [26, 49], [42, 49], [49, 51], [44, 58], [34, 60], [24, 58]], ball(32, 50, 18, 11, BL)), "#3a4a80");
    part(() => poly([[23, 51], [34, 50], [45, 51], [41, 54], [34, 55], [27, 54]], "#3a1834"));
    line(28, 53, 40, 53, "#a8486c"); line(30, 54, 38, 54, "#e0788c");
    const blink = t >= 30 && t < 33;
    for (const x of [15, 53]) {
      part(() => oval(x, 49, 3, 4, W));
      if (blink) line(x - 3, 49, x + 3, 49, K);
      else { oval(x, 49, 2, 3, K); px(x - 1, 47, W); px(x, 47, W); }
    }
    for (let i = 0; i < 3; i++) { line(21 + i, 57 - i, 21 + i + 1, 58 - i, "#8c9cc4"); line(47 - i, 57 - i, 46 - i, 58 - i, "#8c9cc4"); }
    px(29, 44, NV[4]); px(34, 43, NV[4]); px(39, 45, NV[4]);
    twinkle(t, 6, 34, 16, 3, "#7ad0ff");
    twinkle(t, 30, 34, 32, 2, "#7ad0ff");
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
return manta_cephalic_fins_16bit;
},
function(){
const volcanic_obsidian_cliff_16bit = (() => {
  // 貝殻状に割れた漆黒の黒曜石断崖　12fps・48コマ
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

  const OB = ["#08060f", "#141128", "#221f44", "#343a6c", "#54689c"];
  function facet(p, lv) {
    let lo = 99, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    poly(p, (x, y) => pick(OB, lv + 0.18 - (y - lo) / (hi - lo + 1) * 0.36, x, y, 0.8));
  }
  function ripple(cx, cy, r0, n, a0, a1) {
    for (let i = 0; i < n; i++) {
      const r = r0 + i * 3.6;
      arc(cx, cy, r, r, a0, a1, i % 2 ? OB[3] : OB[4]);
      arc(cx, cy, r + 1, r + 1, a0 + 0.1, a1 - 0.1, OB[0]);
    }
  }
  function art(t) {
    part(() => poly([[6, 52], [14, 46], [52, 47], [62, 53], [58, 59], [40, 61], [16, 60], [8, 57]], ball(30, 52, 30, 11, ["#2a2430", "#4a4250", "#6c6272", "#948a98"], 1)));
    part(() => {
      facet([[9, 54], [12, 28], [20, 16], [25, 24], [27, 55]], 0.56);
      facet([[20, 16], [31, 7], [38, 14], [42, 56], [27, 55], [25, 24]], 0.34);
      facet([[38, 14], [47, 11], [52, 24], [50, 56], [42, 56]], 0.18);
      facet([[52, 24], [58, 33], [59, 53], [50, 56]], 0.42);
    });
    ripple(10, 36, 6, 4, -0.9, 0.7);
    ripple(43, 27, 5, 3, 1.9, 3.5);
    ripple(60, 49, 6, 4, 3.4, 4.3);
    const ridges = [
      [[20, 16], [25, 24], [27, 39], [26, 54]],
      [[31, 7], [38, 14], [39, 34], [42, 55]],
      [[47, 11], [52, 24], [50, 55]],
      [[12, 28], [20, 16], [31, 7]]
    ];
    ridges.forEach((r, i) => {
      path(r, i % 2 ? "#7c90c8" : "#a4b8ec");
      const u = mod(t / 24 + i * 0.28, 1);
      const seg = [];
      for (let k = 1; k < r.length; k++) for (let j = 0; j < 12; j++) {
        seg.push([r[k - 1][0] + (r[k][0] - r[k - 1][0]) * j / 12, r[k - 1][1] + (r[k][1] - r[k - 1][1]) * j / 12]);
      }
      const at = Math.floor(u * (seg.length + 14)) - 7;
      for (let k = -5; k <= 5; k++) {
        const q = seg[at + k];
        if (!q) continue;
        px(q[0], q[1], W);
        if (Math.abs(k) < 3) px(q[0] + 1, q[1], "#d4ecff");
      }
    });
    part(() => poly([[10, 52], [17, 47], [23, 52], [21, 58], [13, 58]], ball(15, 51, 9, 8, OB)));
    part(() => poly([[46, 55], [51, 49], [58, 54], [55, 59], [48, 59]], ball(50, 53, 8, 7, OB)));
    path([[17, 47], [16, 53], [21, 58]], "#a4b8ec"); path([[51, 49], [52, 55], [55, 59]], "#7c90c8");
    twinkle(t, 4, 31, 8, 4, "#9cd4ff");
    twinkle(t, 20, 14, 32, 3, "#9cd4ff");
    twinkle(t, 34, 52, 25, 3, "#c4b4ff");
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
return volcanic_obsidian_cliff_16bit;
},
function(){
const bg_nordic_frozen_fjord_16bit = (() => {
  // 凍った鏡面入り江と赤い木造小屋景　12fps・48コマ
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

  const SKY = ["#6aa4dc", "#88c0ea", "#acd8f4", "#d4eefc"];
  const ICE = ["#4a84b8", "#6cb0d8", "#9cd4ec", "#cceefa"];
  const RD = ["#701422", "#a41e28", "#d23434", "#f0604c"];
  function pine(x, y, h) {
    part(() => {
      rect(x, y - 2, 2, 3, "#5a3420");
      for (let k = 0; k < 3; k++) {
        const top = y - h + k * h * 0.24, w = 2.5 + k * 1.2;
        poly([[x + 0.5, top], [x + w + 1, top + h * 0.42], [x - w, top + h * 0.42]], (px0, py0) => pick(["#123c3a", "#1e5c4c", "#2e8060"], 0.75 - (px0 - x + w) / (w * 3), px0, py0));
      }
    });
    for (let k = 0; k < 3; k++) { const yy = y - h + k * h * 0.24 + 2; line(x - 1, yy, x + 1, yy, W); }
  }
  function art(t) {
    part(() => {
      rect(9, 7, 50, 53, vgrad(7, 34, SKY));
      rect(7, 9, 54, 49, vgrad(7, 34, SKY));
    });
    oval(49, 15, 4, 4, "#fff4c0"); arc(49, 15, 5, 5, 0, TAU, "#e4f4fc");
    const cl = mod(t / 2, 24) - 12;
    oval(21 + wave(t, 48) * 3, 14, 6, 2, W); oval(24 + wave(t, 48) * 3, 12, 3, 2, W);
    poly([[7, 34], [7, 26], [17, 16], [24, 26], [31, 20], [42, 34]], vgrad(16, 34, ["#4c6a9c", "#6486b4", "#8cacd0"]));
    poly([[28, 34], [40, 21], [47, 27], [53, 22], [61, 30], [61, 34]], vgrad(21, 34, ["#38588a", "#547aa8", "#80a0c8"]));
    poly([[17, 16], [22, 23], [19, 22], [17, 25], [14, 21], [12, 22]], W);
    poly([[40, 21], [45, 26], [42, 25], [40, 28], [37, 25]], W);
    poly([[53, 22], [58, 27], [55, 27], [53, 29], [50, 26]], "#e4f0fc");
    rect(7, 34, 55, 25, (x, y) => pick(ICE, (y - 34) / 24, x, y, 0.8));
    line(7, 34, 61, 34, "#3c6c9c");
    poly([[10, 35], [24, 35], [18, 42], [16, 39]], "#8cb4dc");
    poly([[15, 35], [20, 35], [17, 39]], "#eaf6ff");
    for (let i = 0; i < 6; i++) {
      const y = 38 + i * 3, x = 9 + (i * 13) % 26, s = Math.round(wave(t, 24, i) * 2);
      line(x + s, y, x + 6 + s, y, i % 2 ? "#eefaff" : "#bce4f4");
    }
    path([[14, 58], [20, 50], [17, 46], [23, 41]], "#5c94c4");
    path([[20, 50], [28, 52]], "#5c94c4");
    poly([[25, 59], [31, 49], [39, 45], [52, 43], [61, 46], [61, 57], [59, 59]], (x, y) => pick(["#98b8e0", "#cadcf4", "#eef6ff", "#ffffff"], 0.95 - (y - 44) / 22, x, y, 0.7));
    rect(8, 58, 52, 2, "#eef6ff");
    pine(55, 45, 17);
    part(() => {
      rect(34, 40, 18, 12, (x, y) => (x % 3 === 0 ? RD[1] : RD[2]));
      poly([[34, 41], [39, 33], [44, 41]], RD[2]);
    });
    part(() => poly([[39, 31], [50, 33], [54, 41], [45, 41]], vgrad(31, 41, ["#eef6ff", "#cadcf4", "#98b8e0"])), "#2c2038");
    part(() => rect(47, 28, 3, 6, RD[1]));
    rect(46, 27, 5, 2, W);
    path([[33, 41], [39, 32], [45, 41]], W, 2);
    part(() => rect(37, 44, 4, 8, "#5a2a20"), W);
    const g = mod(t, 16) < 8 ? "#ffd23c" : "#ffe478";
    part(() => rect(45, 44, 5, 4, g), W);
    line(47, 44, 47, 47, "#8c4a20"); line(45, 46, 49, 46, "#8c4a20");
    rect(34, 52, 20, 2, W);
    rect(36, 54, 4, 1, "#98b8e0"); rect(44, 56, 8, 1, "#98b8e0");
    pine(29, 49, 12);
    for (let i = 0; i < 4; i++) {
      const u = mod(t / 24 + i / 4, 1);
      const x = 48 - u * u * 16 + wave(t, 24, i * 2), y = 24 - u * 11, r = 1.2 + u * 2;
      if (u > 0.92) continue;
      part(() => oval(x, y, r, r * 0.85, W), "#7c94bc");
    }
    twinkle(t, 3, 14, 52, 2, "#bce8ff");
    twinkle(t, 19, 25, 40, 2, "#bce8ff");
    twinkle(t, 35, 12, 43, 2, "#bce8ff");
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
return bg_nordic_frozen_fjord_16bit;
},
function(){
const tilt_a_whirl_gondola_16bit = (() => {
  // 貝殻車が波打つ軌道で回る遊具　12fps・48コマ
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

  const RD = ["#74101e", "#ac1c28", "#e03434", "#ff705c", "#ffb098"];
  const WD = ["#5c2e16", "#8c4c24", "#b87438", "#dca054"];
  const wz = (a, t) => Math.sin(a * 3 - t / 48 * TAU * 2) * 3;
  function gondola(x, y, s) {
    const off = Math.sin(s) * 4, front = Math.cos(s);
    part(() => oval(x, y, 7, 3, ball(x, y - 1, 8, 5, ["#8a5a18", "#c08a24", "#eab83c", "#ffe070"])));
    part(() => {
      const p = [];
      for (let i = 0; i <= 12; i++) {
        const a = Math.PI + i * Math.PI / 12;
        p.push([x + Math.cos(a) * 8, y - 2 + Math.sin(a) * 10.5]);
      }
      for (let i = 0; i <= 4; i++) p.push([x + 8 - i * 4, y - 1 + (i % 2) * 1]);
      poly(p, ball(x, y - 6, 9, 10, RD));
      for (let i = 0; i < 5; i++) oval(x - 6 + i * 3, y - 2, 1.5, 1.5, RD[2]);
    });
    for (let i = -2; i <= 2; i++) path(bez([x + off * 0.3, y - 12], [x + i * 3.6 - off, y - 10], [x + i * 3.3 - off * 0.5, y - 3]), i < 0 ? RD[4] : RD[1]);
    if (front > -0.25) {
      const w = 2.5 + 2 * Math.max(0, front);
      part(() => {
        oval(x + off, y - 4, w, 4, "#3a1024");
        rect(x + off - w, y - 3, w * 2 + 1, 3, "#3a1024");
      }, "#ffcf6a");
      rect(x + off - w + 1, y - 2, w * 2 - 1, 2, "#4c8cd8");
      line(x + off - w, y, x + off + w, y, "#dce8ff");
    } else {
      poly(starPts(x + off, y - 6, 3, 1.4), "#ffe45c");
    }
  }
  function art(t) {
    const top = [], N2 = 40;
    for (let i = 0; i < N2; i++) {
      const a = i * TAU / N2;
      top.push([34 + Math.cos(a) * 26, 46 + Math.sin(a) * 9 + wz(a, t)]);
    }
    part(() => {
      for (let k = 5; k > 0; k--) poly(top.map(q => [q[0], q[1] + k]), k > 3 ? WD[0] : WD[1]);
      for (let i = 1; i < N2 / 2; i += 2) line(top[i][0], top[i][1] + 2, top[i][0], top[i][1] + 4, WD[0]);
    });
    part(() => poly(top, (x, y) => {
      const a = Math.atan2((y - 47) / 10, (x - 34) / 26);
      const sl = Math.cos(a * 3 - t / 48 * TAU * 2);
      return pick(WD, 0.6 + sl * 0.32, x, y, 0.8);
    }));
    for (let i = 0; i < 10; i++) {
      const a = i * TAU / 10;
      line(34, 47, 34 + Math.cos(a) * 24, 47 + Math.sin(a) * 9 + wz(a, t), WD[0]);
    }
    for (let i = 0; i < 16; i++) {
      const a = i * TAU / 16;
      const x = 34 + Math.cos(a) * 24, y = 47 + Math.sin(a) * 9 + wz(a, t);
      rect(x, y, 2, 1, mod(i + Math.floor(t / 4), 2) ? "#fff0a0" : "#7ad0ff");
    }
    const list = [];
    for (let i = 0; i < 3; i++) {
      const a = i * TAU / 3 + t / 48 * TAU / 3 + 0.5;
      list.push({ x: 34 + Math.cos(a) * 18, y: 44 + Math.sin(a) * 8 + wz(a, t), s: t / 48 * TAU * 2 + i * TAU / 3, d: Math.sin(a) });
    }
    list.push({ pole: true, d: 0 });
    list.sort((p, q) => p.d - q.d);
    for (const g of list) {
      if (g.pole) {
        part(() => rect(33, 20, 3, 27, tube(33, 36, ["#67748e", "#9aa8c0", "#d2dcea", "#ffffff"])));
        const f = Math.round(wave(t, 12) * 1.5);
        part(() => poly([[36, 11], [47, 14 + f], [36, 19]], "#ffd23c"));
        part(() => rect(33, 11, 3, 10, "#d2dcea"));
        part(() => oval(34, 10, 2, 2, "#ffe45c"));
      } else {
        part(() => oval(g.x, g.y + 2, 7, 2, "#4a2818"), null);
        gondola(g.x, g.y, g.s);
      }
    }
    twinkle(t, 8, 13, 21, 3);
    twinkle(t, 30, 56, 24, 3, "#ff9ecb");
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
return tilt_a_whirl_gondola_16bit;
}
]);
