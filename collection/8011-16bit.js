window.pixelBatch("8011-16bit",[
function(){
const bg_moroccan_blue_alley_16bit = (() => {
  const S = 74, O = 3, K = "#251728", W = "#fffefa", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(S * S), temp = new Uint32Array(S * S), over = new Uint32Array(S * S);
  const cache = {}, mist = [];
  let cur = main, skew = 0, skewY = 0;
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    y = Math.round(y) + O; x = Math.round(x + skew * (y - O - skewY)) + O;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    if (typeof c === "function") c = c(x - O, y - O);
    if (c) cur[y * S + x] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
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
      else if (w === 2) rect(x - 0.5, y - 0.5, 2, 2, c);
      else ell(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function bez(a, b, c, d, u) {
    const v = 1 - u;
    return [0, 1].map(i => v * v * v * a[i] + 3 * v * v * u * b[i] + 3 * v * u * u * c[i] + u * u * u * d[i]);
  }
  // 部品ごとに暗色の輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = e;
      }
    }
  }
  // 外周線の対象外にする細部（網・粒・湯気）
  function fx(draw) { cur = over; draw(); cur = main; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function cyl(x0, x1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function grad(y0, y1, ramp, d = 0.9) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((((k - Math.floor(f / 2) + seed * 5) % 12) + 12) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
      mist.push([sx + O, Math.round(y - k) + O]);
      if (k < h - 4) mist.push([sx + 1 + O, Math.round(y - k) + O]);
    }
  }
  const seen = (buf, x, y) => buf[(y + O) * S + x + O];
  function flush() {
    screen.set(main);
    const k = col(K);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) screen[i] = k;
      }
    }
    const inside = (x, y) => x > 1 && y > 1 && x < S - 2 && y < S - 2;
    const edge = col("#968db3"), core = col("#f4f6ff");
    for (const [x, y] of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (inside(x + a, y + b) && !screen[(y + b) * S + x + a]) screen[(y + b) * S + x + a] = edge;
      }
    }
    for (const [x, y] of mist) if (inside(x, y)) screen[y * S + x] = core;
    for (let i = 0; i < S * S; i++) if (over[i]) screen[i] = over[i];
    ctx.putImageData(image, 0, 0);
  }

  function art(f, t) {
  part(() => poly([[8, 5], [59, 5], [62, 8], [62, 59], [59, 62], [8, 62], [5, 59], [5, 8]], grad(5, 40, ["#4a8ce0", "#6aaef0", "#a4d8fc", "#e8f8ff"])));
  rect(6, 6, 56, 56, grad(2, 66, ["#4a90e8", "#70b4f4", "#a8dcfc", "#dff4ff"]));
  rect(21, 14, 27, 30, grad(10, 46, ["#a8e0fa", "#7cc6f4", "#54a4e8"]));
  for (let y = 16; y < 44; y += 1) for (let x = 27; x <= 41; x++) {
    const inArch = y >= 25 ? true : Math.hypot(x - 34, y - 25) <= 7.4;
    if (inArch) px(x, y, y < 27 ? "#e8f8ff" : y < 33 ? "#c4eaff" : "#2f5cb0");
  }
  ell(31, 22, 3, 1.5, W);
  rect(29, 29, 6, 10, "#f4f8ff"); rect(35, 31, 5, 8, "#7ac0f0"); rect(30, 31, 2, 3, "#2a4a90"); rect(37, 33, 2, 2, "#2a4a90");
  arc(34, 25, 8, 8, Math.PI, TAU, "#f4fbff", 2); rect(25, 25, 2, 16, "#f4fbff"); rect(42, 25, 2, 16, "#2a54a8");
  part(() => poly([[6, 6], [22, 13], [22, 44], [6, 61]], (x, y) => pick(["#1c3c94", "#2656b8", "#3478d8", "#52a0ec"], 1 - (x - 6) / 17 * 0.5 - (y - 6) / 90, x, y, 1)), "#142a68");
  part(() => poly([[61, 6], [47, 13], [47, 44], [61, 61]], grad(0, 70, ["#8cd0f8", "#62b0f0", "#448cdc", "#3068c0"])), "#1a3a80");
  part(() => { rect(11, 22, 6, 20, "#14286a"); ell(14, 22, 3, 4, "#14286a"); }, "#8cd0f8");
  for (let y = 24; y < 40; y += 5) rect(11, y, 6, 1, "#2a50a8");
  px(15, 32, "#f0c04a");
  part(() => { rect(52, 19, 6, 9, "#1a3478"); ell(55, 19, 3, 3, "#1a3478"); }, "#f4fbff");
  rect(54, 17, 1, 11, "#8cd0f8"); rect(52, 23, 6, 1, "#8cd0f8"); rect(51, 29, 9, 2, "#f4fbff");
  const steps = [[41, 3, 24, 45], [46, 3, 21, 47], [51, 4, 17, 51], [57, 5, 12, 56]];
  let prev = 40;
  steps.forEach(([y, h, l, r], i) => {
    const bottom = i < 3 ? steps[i + 1][0] : 62;
    rect(l, y, r - l + 1, 2, "#eaf8ff");
    rect(l, y + 2, r - l + 1, bottom - y - 2, i % 2 ? "#3474d0" : "#4288dc");
    rect(l, y + 2, r - l + 1, 1, "#1c48a0");
    path([[l + 3 + i, y], [l + 9 + i * 3, y]], W);
  });
  poly([[6, 61], [18, 48], [12, 61]], "#1c3c94");
  poly([[61, 61], [49, 48], [55, 61]], "#2656b0");
  path([[36, 42], [39, 46], [38, 51], [44, 57]], "#ffffff");
  const sway = Math.round(1.4 * Math.sin(t * 2));
  const pot = (x, y, s, ph) => {
    const w = Math.round(1.4 * Math.sin(t * 2 + ph));
    for (const [dx, dy, r] of [[-3, -4, 2.4], [3, -4, 2.4], [0, -7, 2.8], [-2, -2, 2], [2, -2, 2]]) {
      part(() => ell(x + dx * s + (dy < -3 ? w : 0), y + dy * s, r * s, r * s * 0.8, ball(x + dx * s + w, y + dy * s, r + 1, r, ["#1e6a38", "#2e9a48", "#5cc85c", "#b0f078"])), "#0e3a24");
    }
    px(x - 2 + w, y - 7 * s, "#ff6a8a"); px(x + 3 * s + w, y - 4 * s, "#ffd0dc"); px(x + w, y - 5 * s, "#ff4a6a");
    part(() => {
      poly([[x - 4 * s, y], [x + 4 * s, y], [x + 3 * s, y + 6 * s], [x - 3 * s, y + 6 * s]], cyl(x - 4 * s, x + 4 * s, ["#8a1e24", "#c0342a", "#e85a38", "#ff8a58"]));
      rect(x - 4 * s - 1, y - 1, 8 * s + 3, 2, "#e85a38");
    }, "#4a1020");
    rect(x - 3 * s, y - 1, 3, 1, "#ffb080");
  };
  pot(14, 51, 1.15, 0); pot(54, 52, 1, 2); pot(24, 38, 0.7, 4); pot(46, 42, 0.6, 1);
  path([[7, 8], [14, 13], [22, 15]], "#52a0ec");
  if (f % 24 < 7) spark(f < 24 ? 30 : 39, f < 24 ? 52 : 46, [1, 2, 3, 3, 2, 1, 0][f % 24]);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); over.fill(0); mist.length = 0; cur = main; skew = 0;
    art(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return bg_moroccan_blue_alley_16bit;
},
function(){
const discus_throwing_cage_16bit = (() => {
  const S = 74, O = 3, K = "#251728", W = "#fffefa", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(S * S), temp = new Uint32Array(S * S), over = new Uint32Array(S * S);
  const cache = {}, mist = [];
  let cur = main, skew = 0, skewY = 0;
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    y = Math.round(y) + O; x = Math.round(x + skew * (y - O - skewY)) + O;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    if (typeof c === "function") c = c(x - O, y - O);
    if (c) cur[y * S + x] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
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
      else if (w === 2) rect(x - 0.5, y - 0.5, 2, 2, c);
      else ell(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function bez(a, b, c, d, u) {
    const v = 1 - u;
    return [0, 1].map(i => v * v * v * a[i] + 3 * v * v * u * b[i] + 3 * v * u * u * c[i] + u * u * u * d[i]);
  }
  // 部品ごとに暗色の輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = e;
      }
    }
  }
  // 外周線の対象外にする細部（網・粒・湯気）
  function fx(draw) { cur = over; draw(); cur = main; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function cyl(x0, x1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function grad(y0, y1, ramp, d = 0.9) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((((k - Math.floor(f / 2) + seed * 5) % 12) + 12) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
      mist.push([sx + O, Math.round(y - k) + O]);
      if (k < h - 4) mist.push([sx + 1 + O, Math.round(y - k) + O]);
    }
  }
  const seen = (buf, x, y) => buf[(y + O) * S + x + O];
  function flush() {
    screen.set(main);
    const k = col(K);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) screen[i] = k;
      }
    }
    const inside = (x, y) => x > 1 && y > 1 && x < S - 2 && y < S - 2;
    const edge = col("#968db3"), core = col("#f4f6ff");
    for (const [x, y] of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (inside(x + a, y + b) && !screen[(y + b) * S + x + a]) screen[(y + b) * S + x + a] = edge;
      }
    }
    for (const [x, y] of mist) if (inside(x, y)) screen[y * S + x] = core;
    for (let i = 0; i < S * S; i++) if (over[i]) screen[i] = over[i];
    ctx.putImageData(image, 0, 0);
  }

  function art(f, t) {
  part(() => ell(34, 48, 29, 13, grad(35, 61, ["#9ad860", "#72bc4e", "#509c46", "#3c8040"])), "#1f3c28");
  poly([[34, 50], [17, 61], [51, 61]], "#c87850");
  path([[34, 50], [17, 60]], W); path([[34, 50], [51, 60]], W);
  part(() => ell(34, 47, 14, 7, "#e8ecf4"), "#4a4a64");
  ell(34, 47, 12, 5.6, grad(41, 53, ["#c4c8d8", "#a8acc0", "#8c90a8"]));
  rect(23, 47, 23, 1, "#e8ecf4");
  const posts = [[8, 51, 17], [13, 42, 10], [25, 37, 7], [43, 37, 7], [55, 42, 10], [60, 51, 17]];
  const wave = i => Math.round(1.3 * Math.sin(t * 2 + i * 1.3));
  fx(() => {
    for (let s = 0; s < 5; s++) {
      const [x0, b0, y0] = posts[s], [x1, b1, y1] = posts[s + 1];
      for (let x = x0; x <= x1; x++) {
        const u = (x - x0) / (x1 - x0);
        const sag = Math.sin(u * Math.PI);
        const top = y0 + (y1 - y0) * u + sag * (2 + wave(s));
        const bot = b0 + (b1 - b0) * u;
        for (let y = Math.round(top); y <= bot; y++) {
          const bend = Math.round(sag * Math.sin(t * 2 + y * 0.25 + s) * 1.4);
          const a = (((x + bend + y) % 5) + 5) % 5, b = (((x + bend - y) % 5) + 5) % 5;
          if (a === 0 || b === 0) px(x, y, y < top + 7 ? (a === 0 && b === 0 ? W : "#b8e8c8") : s === 2 ? "#1f7a50" : "#2ea264");
        }
        px(x, top, W); px(x, top + 1, "#3a8a64");
      }
    }
  });
  posts.forEach(([x, b, y], i) => {
    part(() => { rect(x - 1, y - 1, 3, b - y + 2, cyl(x - 1, x + 1, ["#14503a", "#238058", "#4cbc80", "#a8f0c0"])); });
    rect(x - 1, y - 2, 3, 2, "#e8ecf4");
    rect(x - 1, b - 2, 3, 2, "#e8ecf4");
  });
  for (const [i, c, d] of [[2, "#f04048", "#ff8a78"], [3, "#ffc02e", "#ffe878"]]) {
    const [x, , y] = posts[i];
    line(x, y - 1, x, y - 5, "#d8dce8");
    const dir = 1;
    for (let k = 1; k <= 8; k++) {
      const dy = Math.round(Math.sin(t * 4 - k * 0.8 + i) * Math.min(1.4, k / 3));
      const h = Math.max(2, 5 - Math.floor(k / 2.5));
      rect(x + k * dir, y - 5 + dy, 1, h, c);
      px(x + k * dir, y - 5 + dy, d);
    }
  }
  part(() => ell(40, 55, 4, 2, ball(40, 55, 5, 3, ["#7a4a2a", "#b8823e", "#e8c060"])));
  px(40, 54, "#f4f6ff"); px(39, 55, "#8c90a8");
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); over.fill(0); mist.length = 0; cur = main; skew = 0;
    art(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return discus_throwing_cage_16bit;
},
function(){
const japanese_hanten_padded_16bit = (() => {
  const S = 74, O = 3, K = "#251728", W = "#fffefa", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(S * S), temp = new Uint32Array(S * S), over = new Uint32Array(S * S);
  const cache = {}, mist = [];
  let cur = main, skew = 0, skewY = 0;
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    y = Math.round(y) + O; x = Math.round(x + skew * (y - O - skewY)) + O;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    if (typeof c === "function") c = c(x - O, y - O);
    if (c) cur[y * S + x] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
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
      else if (w === 2) rect(x - 0.5, y - 0.5, 2, 2, c);
      else ell(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function bez(a, b, c, d, u) {
    const v = 1 - u;
    return [0, 1].map(i => v * v * v * a[i] + 3 * v * v * u * b[i] + 3 * v * u * u * c[i] + u * u * u * d[i]);
  }
  // 部品ごとに暗色の輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = e;
      }
    }
  }
  // 外周線の対象外にする細部（網・粒・湯気）
  function fx(draw) { cur = over; draw(); cur = main; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function cyl(x0, x1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function grad(y0, y1, ramp, d = 0.9) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((((k - Math.floor(f / 2) + seed * 5) % 12) + 12) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
      mist.push([sx + O, Math.round(y - k) + O]);
      if (k < h - 4) mist.push([sx + 1 + O, Math.round(y - k) + O]);
    }
  }
  const seen = (buf, x, y) => buf[(y + O) * S + x + O];
  function flush() {
    screen.set(main);
    const k = col(K);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) screen[i] = k;
      }
    }
    const inside = (x, y) => x > 1 && y > 1 && x < S - 2 && y < S - 2;
    const edge = col("#968db3"), core = col("#f4f6ff");
    for (const [x, y] of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (inside(x + a, y + b) && !screen[(y + b) * S + x + a]) screen[(y + b) * S + x + a] = edge;
      }
    }
    for (const [x, y] of mist) if (inside(x, y)) screen[y * S + x] = core;
    for (let i = 0; i < S * S; i++) if (over[i]) screen[i] = over[i];
    ctx.putImageData(image, 0, 0);
  }

  function art(f, t) {
  const sw = Math.round(1.6 * Math.sin(t * 2));
  const cloth = (shade) => (x, y) => {
    const h = y % 6 === 0, v = (x + 2) % 6 === 0;
    const base = pick(["#141c48", "#1e2c66", "#2a3e86", "#3a54a4"], shade(x, y), x, y, 0.8);
    if (h && v) return "#b8ccf4";
    if (h || v) return "#5c7ac4";
    if (y % 6 === 1 || (x + 2) % 6 === 1) return "#1a2458";
    return base;
  };
  for (const s of [-1, 1]) {
    const X = x => 34 + s * x, d = s * sw > 0 ? 1 : 0;
    part(() => poly([[X(12), 10], [X(20), 13], [X(29), 22 + d], [X(29), 41 + sw * s * 0.6], [X(17), 43 + sw * s * 0.3], [X(14), 30]], cloth((x, y) => 0.95 - (y - 10) / 44 - (s > 0 ? 0.2 : 0))), "#0e0e28");
    const cy = 41 + sw * s * 0.6;
    part(() => poly([[X(29), cy - 4], [X(29), cy], [X(17), 43 + sw * s * 0.3], [X(17), 39 + sw * s * 0.3]], "#20182c"), "#0e0a18");
    path([[X(28), cy - 1], [X(18), 42 + sw * s * 0.3]], "#c8343c", 1);
    path([[X(19), 14], [X(27), 23]], "#8aa6e4");
  }
  part(() => poly([[22, 9], [46, 9], [50, 18], [50, 57], [47, 61], [34, 60], [21, 61], [18, 57], [18, 18]], cloth((x, y) => 0.85 - Math.abs(x - 29) / 34 - (y - 10) / 160)), "#0e0e28");
  path([[19, 56], [23, 59], [33, 58]], "#0e0e28"); path([[35, 58], [45, 59], [49, 56]], "#0e0e28");
  part(() => poly([[27, 7], [41, 7], [34, 26]], "#c83a44"), "#0e0a18");
  poly([[30, 7], [38, 7], [34, 18]], "#f4e8d8"); rect(31, 7, 7, 2, "#e8d4c0");
  for (const s of [1, -1]) {
    part(() => poly([[34 - s * 9, 7], [34 - s * 4, 6], [34 + s * 3, 30], [34 + s * 3, 60], [34 - s * 2, 60], [34 - s * 2, 32]], (x, y) => pick(["#100a18", "#221a2e", "#3a2e48", "#5a4a6a"], 0.75 - (x - 26) / 30, x, y, 1)), "#08040e");
    path([[34 - s * 7, 9], [34 - s * 1, 29]], s > 0 ? "#8a78a4" : "#5a4a6a");
  }
  rect(32, 33, 1, 24, "#6a5880");
  const kx = 34, ky = 33;
  for (const s of [-1, 1]) {
    const e = sw + s * 4;
    part(() => path([[kx + s, ky + 2], [kx + s * 3, ky + 9], [kx + e, ky + 17 - Math.abs(sw) * 0.5]], "#d8404a", 3), "#4a0e22");
    path([[kx + s, ky + 3], [kx + s * 3 - 1, ky + 9], [kx + e - 1, ky + 15]], "#ff8a7a");
    rect(kx + e - 1, ky + 18 - Math.abs(sw) * 0.5, 3, 3, "#f4c84a");
  }
  for (const s of [-1, 1]) part(() => ell(kx + s * 5, ky - 1, 4, 2.5, "#d8404a"), "#4a0e22");
  px(27, 31, "#ff8a7a"); px(37, 31, "#ff8a7a");
  part(() => ell(kx, ky, 2, 3, "#b82a3c"), "#4a0e22"); px(33, 31, "#ff8a7a");
  for (const x of [21, 41]) { part(() => rect(x, 46, 7, 1, "#2a3e86"), null); rect(x, 45, 7, 1, "#8aa6e4"); }
  const q = f % 24;
  if (q < 7) spark(f < 24 ? 12 : 56, 9, [1, 2, 3, 3, 2, 1, 0][q], "#ffb86a");
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); over.fill(0); mist.length = 0; cur = main; skew = 0;
    art(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return japanese_hanten_padded_16bit;
},
function(){
const mexican_champurrado_mug_16bit = (() => {
  const S = 74, O = 3, K = "#251728", W = "#fffefa", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(S * S), temp = new Uint32Array(S * S), over = new Uint32Array(S * S);
  const cache = {}, mist = [];
  let cur = main, skew = 0, skewY = 0;
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    y = Math.round(y) + O; x = Math.round(x + skew * (y - O - skewY)) + O;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    if (typeof c === "function") c = c(x - O, y - O);
    if (c) cur[y * S + x] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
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
      else if (w === 2) rect(x - 0.5, y - 0.5, 2, 2, c);
      else ell(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function bez(a, b, c, d, u) {
    const v = 1 - u;
    return [0, 1].map(i => v * v * v * a[i] + 3 * v * v * u * b[i] + 3 * v * u * u * c[i] + u * u * u * d[i]);
  }
  // 部品ごとに暗色の輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = e;
      }
    }
  }
  // 外周線の対象外にする細部（網・粒・湯気）
  function fx(draw) { cur = over; draw(); cur = main; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function cyl(x0, x1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function grad(y0, y1, ramp, d = 0.9) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((((k - Math.floor(f / 2) + seed * 5) % 12) + 12) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
      mist.push([sx + O, Math.round(y - k) + O]);
      if (k < h - 4) mist.push([sx + 1 + O, Math.round(y - k) + O]);
    }
  }
  const seen = (buf, x, y) => buf[(y + O) * S + x + O];
  function flush() {
    screen.set(main);
    const k = col(K);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) screen[i] = k;
      }
    }
    const inside = (x, y) => x > 1 && y > 1 && x < S - 2 && y < S - 2;
    const edge = col("#968db3"), core = col("#f4f6ff");
    for (const [x, y] of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (inside(x + a, y + b) && !screen[(y + b) * S + x + a]) screen[(y + b) * S + x + a] = edge;
      }
    }
    for (const [x, y] of mist) if (inside(x, y)) screen[y * S + x] = core;
    for (let i = 0; i < S * S; i++) if (over[i]) screen[i] = over[i];
    ctx.putImageData(image, 0, 0);
  }

  function art(f, t) {
  const CLAY = ["#6a2418", "#983822", "#c0522a", "#dc7438", "#f49c54"];
  part(() => arc(47, 43, 11, 11, -1.35, 1.5, ball(50, 40, 16, 16, CLAY), 5));
  part(() => {
    poly([[10, 31], [50, 31], [50, 45], [47, 54], [42, 60], [18, 60], [13, 54], [10, 45]], cyl(10, 50, CLAY));
    ell(30, 31, 20, 7, "#dc7438");
  });
  ell(30, 31, 20, 7, grad(24, 38, ["#f8ac60", "#e88844", "#c86030"]));
  ell(30, 31, 17, 5, "#5a1c14");
  ell(30, 32, 16, 4, grad(28, 36, ["#4a1c10", "#6a2c16", "#8a421e"]));
  const foam = [[19, 32, 2], [23, 34, 2], [28, 35, 1.4], [36, 34, 2.4], [41, 32, 2], [33, 30, 1.6], [24, 30, 1.4], [31, 33, 2]];
  foam.forEach(([x, y, r], i) => {
    const q = (f + i * 7) % 24;
    const rr = q < 18 ? r : r * 0.5;
    ell(x, y, rr + 0.6, rr * 0.7, "#c88a58");
    ell(x, y - 0.5, rr * 0.7, rr * 0.45, "#eec494");
    px(x - 1, y - 1, "#fff0d4");
    if (q === 18 || q === 19) { px(x - 2, y - 2, "#fff0d4"); px(x + 2, y - 2, "#fff0d4"); }
  });
  part(() => line(34, 32, 52, 12, (x, y) => pick(["#6a2c14", "#96481e", "#c06a2c", "#e89a4c"], 0.9 - ((x - 34) + (y - 32)) / 5 - 0.3, x, y, 1.2), 5), "#3a1408");
  line(36, 29, 50, 13, "#f0aa58"); line(37, 31, 51, 15, "#7a3416");
  ell(52, 12, 2, 2, "#e89a4c"); arc(52, 12, 1, 1, 0, 5, "#6a2c14"); px(52, 12, "#6a2c14");
  ell(33, 33, 3, 1.5, "#eec494");
  rect(11, 43, 39, 8, "#f4dcae"); rect(11, 43, 39, 1, "#5a1c14"); rect(11, 50, 39, 1, "#5a1c14");
  for (let x = 11; x <= 49; x++) {
    const z = Math.abs(((x + 2) % 8) - 4);
    px(x, 45 + z, "#1e8a86"); px(x, 46 + z, "#14625e");
    if ((x + 2) % 8 === 0) px(x, 48, "#c0342a");
    if ((x + 2) % 8 === 4) px(x, 45, "#c0342a");
  }
  rect(46, 44, 4, 6, "#c8a880"); rect(46, 46, 4, 1, "#14625e");
  for (let x = 15; x <= 45; x += 6) { px(x, 40, "#f4dcae"); px(x, 54, "#f4dcae"); }
  path([[14, 36], [14, 42]], "#ffc078", 2); path([[15, 52], [19, 57]], "#f49c54");
  rect(19, 58, 23, 2, "#983822");
  steam(18, 25, 18, f, 0); steam(28, 24, 21, f, 1); steam(40, 24, 13, f, 2);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); over.fill(0); mist.length = 0; cur = main; skew = 0;
    art(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return mexican_champurrado_mug_16bit;
},
function(){
const tin_sparkling_wheel_gyro_16bit = (() => {
  const S = 74, O = 3, K = "#251728", W = "#fffefa", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(S * S), temp = new Uint32Array(S * S), over = new Uint32Array(S * S);
  const cache = {}, mist = [];
  let cur = main, skew = 0, skewY = 0;
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    y = Math.round(y) + O; x = Math.round(x + skew * (y - O - skewY)) + O;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    if (typeof c === "function") c = c(x - O, y - O);
    if (c) cur[y * S + x] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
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
      else if (w === 2) rect(x - 0.5, y - 0.5, 2, 2, c);
      else ell(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function bez(a, b, c, d, u) {
    const v = 1 - u;
    return [0, 1].map(i => v * v * v * a[i] + 3 * v * v * u * b[i] + 3 * v * u * u * c[i] + u * u * u * d[i]);
  }
  // 部品ごとに暗色の輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = e;
      }
    }
  }
  // 外周線の対象外にする細部（網・粒・湯気）
  function fx(draw) { cur = over; draw(); cur = main; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function cyl(x0, x1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function grad(y0, y1, ramp, d = 0.9) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((((k - Math.floor(f / 2) + seed * 5) % 12) + 12) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
      mist.push([sx + O, Math.round(y - k) + O]);
      if (k < h - 4) mist.push([sx + 1 + O, Math.round(y - k) + O]);
    }
  }
  const seen = (buf, x, y) => buf[(y + O) * S + x + O];
  function flush() {
    screen.set(main);
    const k = col(K);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) screen[i] = k;
      }
    }
    const inside = (x, y) => x > 1 && y > 1 && x < S - 2 && y < S - 2;
    const edge = col("#968db3"), core = col("#f4f6ff");
    for (const [x, y] of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (inside(x + a, y + b) && !screen[(y + b) * S + x + a]) screen[(y + b) * S + x + a] = edge;
      }
    }
    for (const [x, y] of mist) if (inside(x, y)) screen[y * S + x] = core;
    for (let i = 0; i < S * S; i++) if (over[i]) screen[i] = over[i];
    ctx.putImageData(image, 0, 0);
  }

  function art(f, t) {
  const BLUE = ["#14245c", "#2244a0", "#3470d8", "#5ca4f4", "#b8e4ff"];
  const cx = 34, cy = 31;
  path([[34, 55], [34 + Math.sin(t * 2) * 2, 59]], "#e8d8b0", 1);
  part(() => ell(34 + Math.round(Math.sin(t * 2) * 2), 61, 6, 2, cyl(28, 40, ["#7a4a24", "#b87838", "#e8b060"])));
  part(() => {
    for (let y = -23; y <= 23; y++) for (let x = -23; x <= 23; x++) {
      const d = Math.hypot(x, y);
      if (d <= 23.3 && d >= 18) px(cx + x, cy + y, ball(cx, cy, 27, 27, BLUE));
    }
  });
  arc(cx, cy, 21, 21, 3.4, 4.6, "#d8f0ff");
  arc(cx, cy, 19, 19, 0.2, 1.5, "#5ca4f4");
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 8; px(cx + Math.cos(a) * 20.6, cy + Math.sin(a) * 20.6, "#f4d060"); }
  part(() => { rect(32, 11, 5, 8, cyl(32, 36, ["#5a5a74", "#9a9ab4", "#e8e8f4"])); rect(32, 44, 5, 8, cyl(32, 36, ["#5a5a74", "#9a9ab4", "#e8e8f4"])); });
  const spin = f * Math.PI / 12;
  part(() => ell(cx, cy, 14, 14, (x, y) => {
    const a = Math.atan2(y - cy, x - cx) - spin, d = Math.hypot(x - cx, y - cy);
    const k = Math.floor(((a % TAU) + TAU) % TAU / (Math.PI / 3)) % 2;
    const lit = -0.5 * (x - cx) - 0.6 * (y - cy) > 2;
    if (d > 12) return lit ? "#ff6a54" : "#a81428";
    if (k) return lit ? "#ff8a60" : "#e83a34";
    return lit ? "#d8242e" : "#a81428";
  }), "#40081c");
  for (let i = 0; i < 3; i++) {
    const a = spin + i * TAU / 3 + 0.5;
    ell(cx + Math.cos(a) * 8, cy + Math.sin(a) * 8, 2, 2, "#ffd45a");
    px(cx + Math.cos(a) * 8 - 1, cy + Math.sin(a) * 8 - 1, W);
  }
  arc(cx, cy, 10, 10, spin + 1.2, spin + 2.2, "#ffb08a");
  part(() => ell(cx, cy, 4, 4, ball(cx, cy, 5, 5, ["#7a4a10", "#c8901c", "#f4c83c", "#fff4a8"])), "#40081c");
  px(cx - 1, cy - 1, W);
  for (let i = 0; i < 9; i++) {
    const q = (f + i * 5) % 12;
    if (q > 7) continue;
    const a = i * TAU / 9 + 0.25 + (Math.floor((f + i * 5) / 12) % 2) * 0.25;
    const r = 22 + q * 0.9;
    const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
    fx(() => {
      line(x, y, x + Math.cos(a + 0.5) * 3, y + Math.sin(a + 0.5) * 3, "#f09018");
      px(x, y, "#ffd42e"); px(x + Math.cos(a + 0.5) * 3, y + Math.sin(a + 0.5) * 3, "#ffee70");
      if (q < 3) { px(x + 1, y, "#ffe45c"); px(x - 1, y, "#ffe45c"); px(x, y + 1, "#ffe45c"); px(x, y - 1, "#ffe45c"); px(x, y, "#fffbe0"); }
    });
  }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); over.fill(0); mist.length = 0; cur = main; skew = 0;
    art(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return tin_sparkling_wheel_gyro_16bit;
},
function(){
const murano_glass_candy_ornament_16bit = (() => {
  const S = 74, O = 3, K = "#251728", W = "#fffefa", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(S * S), temp = new Uint32Array(S * S), over = new Uint32Array(S * S);
  const cache = {}, mist = [];
  let cur = main, skew = 0, skewY = 0;
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    y = Math.round(y) + O; x = Math.round(x + skew * (y - O - skewY)) + O;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    if (typeof c === "function") c = c(x - O, y - O);
    if (c) cur[y * S + x] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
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
      else if (w === 2) rect(x - 0.5, y - 0.5, 2, 2, c);
      else ell(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function bez(a, b, c, d, u) {
    const v = 1 - u;
    return [0, 1].map(i => v * v * v * a[i] + 3 * v * v * u * b[i] + 3 * v * u * u * c[i] + u * u * u * d[i]);
  }
  // 部品ごとに暗色の輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = e;
      }
    }
  }
  // 外周線の対象外にする細部（網・粒・湯気）
  function fx(draw) { cur = over; draw(); cur = main; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function cyl(x0, x1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function grad(y0, y1, ramp, d = 0.9) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((((k - Math.floor(f / 2) + seed * 5) % 12) + 12) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
      mist.push([sx + O, Math.round(y - k) + O]);
      if (k < h - 4) mist.push([sx + 1 + O, Math.round(y - k) + O]);
    }
  }
  const seen = (buf, x, y) => buf[(y + O) * S + x + O];
  function flush() {
    screen.set(main);
    const k = col(K);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) screen[i] = k;
      }
    }
    const inside = (x, y) => x > 1 && y > 1 && x < S - 2 && y < S - 2;
    const edge = col("#968db3"), core = col("#f4f6ff");
    for (const [x, y] of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (inside(x + a, y + b) && !screen[(y + b) * S + x + a]) screen[(y + b) * S + x + a] = edge;
      }
    }
    for (const [x, y] of mist) if (inside(x, y)) screen[y * S + x] = core;
    for (let i = 0; i < S * S; i++) if (over[i]) screen[i] = over[i];
    ctx.putImageData(image, 0, 0);
  }

  function art(f, t) {
  const cx = 34, cy = 34, ang = -0.5, ca = Math.cos(ang), sa = Math.sin(ang);
  const rot = (u, v) => [cx + u * ca - v * sa, cy + u * sa + v * ca];
  const hues = [["#a8142e", "#e83444", "#ff8a80"], ["#c8860a", "#ffc022", "#ffee80"], ["#1a3aa8", "#2e6ae0", "#80c0ff"], ["#107868", "#22b89a", "#90f4d8"]];
  for (const s of [-1, 1]) {
    part(() => poly([rot(s * 16, -3), rot(s * 24, -11), rot(s * 29, -10), rot(s * 27, -4), rot(s * 30, 0), rot(s * 27, 4), rot(s * 29, 10), rot(s * 24, 11), rot(s * 16, 3)], ball(cx + s * 22 * ca, cy + s * 22 * sa, 13, 13, ["#4a8ab8", "#78b8dc", "#aadcf0", "#dcf6ff"])), "#1c3864");
    [[-9, 0], [0, 1], [9, 2]].forEach(([v, h]) => {
      const a = rot(s * 17, v * 0.15), b = rot(s * 28, v);
      line(a[0], a[1], b[0], b[1], hues[h][1]);
    });
    const g0 = rot(s * 23, -9), g1 = rot(s * 27, -9);
    line(g0[0], g0[1], g1[0], g1[1], W);
    const n0 = rot(s * 16, -4), n1 = rot(s * 16, 4);
    part(() => line(n0[0], n0[1], n1[0], n1[1], "#ffd45a", 4), "#6a3a10");
    px(n0[0], n0[1], "#fff6c0");
  }
  const glint = ((f % 48) / 48) * 56 - 28;
  part(() => {
    for (let y = 14; y <= 54; y++) for (let x = 12; x <= 56; x++) {
      const dx = x - cx, dy = y - cy;
      const u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
      const nu = u / 16.5, nv = v / 13.5, d = nu * nu + nv * nv;
      if (d > 1) continue;
      const half = Math.sqrt(Math.max(0.05, 1 - nu * nu));
      const phi = Math.asin(Math.max(-1, Math.min(1, nv / half)));
      const k = phi * 2.6 + u * 0.2 - f * TAU / 48;
      const idx = ((Math.floor(k / (Math.PI / 2)) % 4) + 4) % 4;
      const frac = k / (Math.PI / 2) - Math.floor(k / (Math.PI / 2));
      const lit = -0.5 * (dx / 16) - 0.7 * (dy / 16) + 0.5 * Math.sqrt(1 - d);
      const tone = lit > 0.62 ? 2 : lit > 0.1 ? 1 : 0;
      let c = frac < 0.55 ? hues[idx][tone] : frac < 0.68 ? "#ffffff" : ["#8cc4e4", "#bce6f8", "#e8faff"][tone];
      if (Math.abs(u + v * 0.5 - glint) < 1.6) c = "#ffffff";
      if (d > 0.82 && nv > 0.2) c = tone ? "#c8f0ff" : "#5a9ac8";
      px(x, y, c);
    }
  }, "#1c2c5c");
  path([rot(-11, -6), rot(-7, -9), rot(1, -10)], W, 2);
  const h = rot(6, -9); rect(h[0], h[1], 2, 2, W);
  path([rot(2, 11), rot(9, 9), rot(13, 5)], "#e8faff");
  const sp = [[14, 16], [50, 46], [46, 12], [20, 54]];
  const i = Math.floor(f / 12), q = f % 12;
  spark(sp[i][0], sp[i][1], [1, 2, 3, 4, 4, 3, 2, 1, 1, 0, 0, 0][q], ["#ff7a9a", "#ffd42e", "#4ac8ff", "#4ae8a8"][i]);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); over.fill(0); mist.length = 0; cur = main; skew = 0;
    art(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return murano_glass_candy_ornament_16bit;
},
function(){
const raw_indigo_vat_foam_16bit = (() => {
  const S = 74, O = 3, K = "#251728", W = "#fffefa", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(S * S), temp = new Uint32Array(S * S), over = new Uint32Array(S * S);
  const cache = {}, mist = [];
  let cur = main, skew = 0, skewY = 0;
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    y = Math.round(y) + O; x = Math.round(x + skew * (y - O - skewY)) + O;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    if (typeof c === "function") c = c(x - O, y - O);
    if (c) cur[y * S + x] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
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
      else if (w === 2) rect(x - 0.5, y - 0.5, 2, 2, c);
      else ell(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function bez(a, b, c, d, u) {
    const v = 1 - u;
    return [0, 1].map(i => v * v * v * a[i] + 3 * v * v * u * b[i] + 3 * v * u * u * c[i] + u * u * u * d[i]);
  }
  // 部品ごとに暗色の輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = e;
      }
    }
  }
  // 外周線の対象外にする細部（網・粒・湯気）
  function fx(draw) { cur = over; draw(); cur = main; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function cyl(x0, x1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function grad(y0, y1, ramp, d = 0.9) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((((k - Math.floor(f / 2) + seed * 5) % 12) + 12) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
      mist.push([sx + O, Math.round(y - k) + O]);
      if (k < h - 4) mist.push([sx + 1 + O, Math.round(y - k) + O]);
    }
  }
  const seen = (buf, x, y) => buf[(y + O) * S + x + O];
  function flush() {
    screen.set(main);
    const k = col(K);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) screen[i] = k;
      }
    }
    const inside = (x, y) => x > 1 && y > 1 && x < S - 2 && y < S - 2;
    const edge = col("#968db3"), core = col("#f4f6ff");
    for (const [x, y] of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (inside(x + a, y + b) && !screen[(y + b) * S + x + a]) screen[(y + b) * S + x + a] = edge;
      }
    }
    for (const [x, y] of mist) if (inside(x, y)) screen[y * S + x] = core;
    for (let i = 0; i < S * S; i++) if (over[i]) screen[i] = over[i];
    ctx.putImageData(image, 0, 0);
  }

  function art(f, t) {
  const POT = ["#4a2230", "#723438", "#984a3c", "#bc6a48", "#dc9260"];
  part(() => poly([[11, 29], [57, 29], [62, 38], [62, 46], [57, 55], [49, 61], [19, 61], [11, 55], [6, 46], [6, 38]], ball(34, 39, 34, 30, POT, 0.8)));
  rect(8, 47, 53, 2, "#2a3c86"); rect(10, 49, 49, 1, "#4a6ac0");
  path([[10, 38], [9, 44], [12, 51]], "#f0b078");
  for (let x = 13; x <= 55; x += 7) { px(x, 53, "#4a2230"); px(x + 1, 54, "#4a2230"); px(x + 3, 42, "#e8a870"); }
  path([[49, 37], [52, 40], [51, 43], [55, 45]], "#2a3c86", 2);
  part(() => ell(34, 29, 26, 10, grad(19, 39, ["#e8a870", "#bc6a48", "#984a3c"])));
  part(() => ell(34, 29, 22, 7.5, "#0c1244"), "#3a1420");
  ell(34, 30, 21, 6, grad(23, 37, ["#141e66", "#1e2c84", "#2c42a4"]));
  arc(34, 30, 17, 4, 0.5, 2.4, "#5a7ad8");
  const br = Math.sin(t * 2);
  const BUB = ["#3a2a8a", "#5a44b8", "#8064d8", "#aa90f0", "#dccaff"];
  const bubbles = [[34, 25, 9], [26, 28, 6], [43, 28, 6], [30, 19, 5.5], [40, 20, 5], [35, 14, 4], [21, 31, 3.5], [48, 31, 3.5], [31, 31, 4.5], [39, 31, 4]];
  bubbles.forEach(([x, y, r], i) => {
    const d = Math.round(Math.sin(t * 2 + i * 1.7) * 0.8);
    const rr = r + (br > 0.5 && i % 3 === 0 ? 0.6 : 0);
    part(() => ell(x, y + d, rr, rr * 0.85, ball(x, y + d, rr + 0.5, rr, BUB)), "#20185c");
    px(x - rr * 0.45, y + d - rr * 0.4, W); px(x - rr * 0.45 + 1, y + d - rr * 0.4, "#f0e8ff");
    if (r > 4) { ell(x + 2, y + d + 1, 1.2, 1.2, "#6a52c4"); px(x + 2, y + d, "#dccaff"); }
  });
  const small = [[15, 29], [18, 34], [24, 35], [34, 36], [45, 35], [51, 33], [53, 28], [17, 26], [50, 25]];
  small.forEach(([x, y], i) => {
    const q = (f + i * 5) % 24;
    if (q < 4) { px(x, y, "#8ca0f0"); }
    else if (q < 18) {
      const r = q < 9 ? 1 : 2;
      part(() => ell(x, y - (q > 13 ? 1 : 0), r, r * 0.8, "#7c70e0"), "#141c60");
      px(x - 1, y - 1 - (q > 13 ? 1 : 0), "#e8e0ff");
    } else if (q < 21) {
      px(x - 2, y - 1, "#b8c8ff"); px(x + 2, y - 1, "#b8c8ff"); px(x, y - 2, "#b8c8ff");
    }
  });
  path([[12, 27], [19, 22], [25, 21]], "#ffd0a0");
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); over.fill(0); mist.length = 0; cur = main; skew = 0;
    art(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return raw_indigo_vat_foam_16bit;
},
function(){
const indian_bansuri_flute_16bit = (() => {
  const S = 74, O = 3, K = "#251728", W = "#fffefa", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(S * S), temp = new Uint32Array(S * S), over = new Uint32Array(S * S);
  const cache = {}, mist = [];
  let cur = main, skew = 0, skewY = 0;
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    y = Math.round(y) + O; x = Math.round(x + skew * (y - O - skewY)) + O;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    if (typeof c === "function") c = c(x - O, y - O);
    if (c) cur[y * S + x] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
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
      else if (w === 2) rect(x - 0.5, y - 0.5, 2, 2, c);
      else ell(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function bez(a, b, c, d, u) {
    const v = 1 - u;
    return [0, 1].map(i => v * v * v * a[i] + 3 * v * v * u * b[i] + 3 * v * u * u * c[i] + u * u * u * d[i]);
  }
  // 部品ごとに暗色の輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = e;
      }
    }
  }
  // 外周線の対象外にする細部（網・粒・湯気）
  function fx(draw) { cur = over; draw(); cur = main; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function cyl(x0, x1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function grad(y0, y1, ramp, d = 0.9) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((((k - Math.floor(f / 2) + seed * 5) % 12) + 12) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
      mist.push([sx + O, Math.round(y - k) + O]);
      if (k < h - 4) mist.push([sx + 1 + O, Math.round(y - k) + O]);
    }
  }
  const seen = (buf, x, y) => buf[(y + O) * S + x + O];
  function flush() {
    screen.set(main);
    const k = col(K);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) screen[i] = k;
      }
    }
    const inside = (x, y) => x > 1 && y > 1 && x < S - 2 && y < S - 2;
    const edge = col("#968db3"), core = col("#f4f6ff");
    for (const [x, y] of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (inside(x + a, y + b) && !screen[(y + b) * S + x + a]) screen[(y + b) * S + x + a] = edge;
      }
    }
    for (const [x, y] of mist) if (inside(x, y)) screen[y * S + x] = core;
    for (let i = 0; i < S * S; i++) if (over[i]) screen[i] = over[i];
    ctx.putImageData(image, 0, 0);
  }

  function art(f, t) {
  const x0 = 10, y0 = 49, x1 = 57, y1 = 21;
  const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
  const at = (d, s = 0) => [x0 + ux * d - uy * s, y0 + uy * d + ux * s];
  const band = (d0, d1, w, shade) => part(() => {
    for (let y = 8; y <= 64; y++) for (let x = 3; x <= 65; x++) {
      const d = (x - x0) * ux + (y - y0) * uy, s = -(x - x0) * uy + (y - y0) * ux;
      if (d >= d0 && d <= d1 && Math.abs(s) <= w) px(x, y, shade(s / w, d, x, y));
    }
  });
  band(0, len, 4.6, (s, d, x, y) => {
    if (Math.abs(d - 46) < 0.6 || Math.abs(d - 9) < 0.6) return "#8a4a18";
    return pick(["#7a3a14", "#a85c1c", "#d0862a", "#eeaa3c", "#ffd870"], 0.62 - s * 0.55 - Math.max(0, s - 0.6), x, y, 0.9);
  });
  const a = at(2, -2), b = at(len - 2, -2);
  line(a[0], a[1], b[0], b[1], "#ffe69a");
  for (let i = 0; i < 7; i++) {
    const p = at(13 + i * 4.6, 0);
    part(() => ell(p[0], p[1], 1.4, 1.4, "#2a0e08"), "#8a4410");
  }
  const m = at(52, -0.5);
  part(() => ell(m[0], m[1], 2.6, 2, "#2a0e08"), "#8a4410");
  for (const d of [1.5, 8.5, 46, 56]) {
    band(d - 1.8, d + 1.8, 5, (s, dd, x, y) => {
      if (Math.abs(dd - d) < 0.7) return s < -0.3 ? "#fff0a0" : s < 0.4 ? "#f4bc2c" : "#b87a10";
      return s < -0.3 ? "#ff6a5a" : s < 0.4 ? "#d42434" : "#881028";
    });
  }
  const q = at(8, 4), sw = Math.sin(t) * 2;
  path([q, [q[0] + 1 + sw * 0.5, q[1] + 6]], "#f4bc2c");
  const tx = q[0] + 1 + sw, ty = q[1] + 7;
  part(() => ell(q[0] + 1 + sw * 0.6, ty, 2, 2, "#f4bc2c"), "#6a3a08");
  part(() => poly([[tx - 1, ty + 2], [tx + 2, ty + 2], [tx + 4 + sw * 0.4, ty + 9], [tx - 3 + sw * 0.4, ty + 9]], "#d42434"), "#4a0818");
  path([[tx, ty + 3], [tx - 1 + sw * 0.4, ty + 8]], "#ff6a5a"); path([[tx + 1, ty + 4], [tx + 2 + sw * 0.4, ty + 8]], "#881028");
  for (let i = 0; i < 5; i++) {
    const p = ((f + i * 48 / 5) % 48) / 48;
    const x = m[0] - 4 - p * 25 + Math.sin(p * TAU * 1.5 + i) * 3;
    const y = m[1] - 4 - p * 9 + Math.cos(p * TAU + i * 2) * 3;
    if (i % 2 === 0 && p > 0.1 && p < 0.85) {
      part(() => { ell(x, y + 3, 2, 1.5, "#ffc830"); rect(x + 2, y - 3, 1, 6, "#ffc830"); rect(x + 3, y - 3, 2, 2, "#ffc830"); }, "#7a4a08");
      px(x - 1, y + 2, "#fff6b0");
    } else {
      spark(x, y, p < 0.15 || p > 0.85 ? 1 : 2, "#ffc830");
    }
  }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); over.fill(0); mist.length = 0; cur = main; skew = 0;
    art(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return indian_bansuri_flute_16bit;
},
function(){
const copper_egg_whisk_bowl_16bit = (() => {
  const S = 74, O = 3, K = "#251728", W = "#fffefa", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(S * S), temp = new Uint32Array(S * S), over = new Uint32Array(S * S);
  const cache = {}, mist = [];
  let cur = main, skew = 0, skewY = 0;
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    y = Math.round(y) + O; x = Math.round(x + skew * (y - O - skewY)) + O;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    if (typeof c === "function") c = c(x - O, y - O);
    if (c) cur[y * S + x] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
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
      else if (w === 2) rect(x - 0.5, y - 0.5, 2, 2, c);
      else ell(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function bez(a, b, c, d, u) {
    const v = 1 - u;
    return [0, 1].map(i => v * v * v * a[i] + 3 * v * v * u * b[i] + 3 * v * u * u * c[i] + u * u * u * d[i]);
  }
  // 部品ごとに暗色の輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = e;
      }
    }
  }
  // 外周線の対象外にする細部（網・粒・湯気）
  function fx(draw) { cur = over; draw(); cur = main; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function cyl(x0, x1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function grad(y0, y1, ramp, d = 0.9) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((((k - Math.floor(f / 2) + seed * 5) % 12) + 12) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
      mist.push([sx + O, Math.round(y - k) + O]);
      if (k < h - 4) mist.push([sx + 1 + O, Math.round(y - k) + O]);
    }
  }
  const seen = (buf, x, y) => buf[(y + O) * S + x + O];
  function flush() {
    screen.set(main);
    const k = col(K);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) screen[i] = k;
      }
    }
    const inside = (x, y) => x > 1 && y > 1 && x < S - 2 && y < S - 2;
    const edge = col("#968db3"), core = col("#f4f6ff");
    for (const [x, y] of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (inside(x + a, y + b) && !screen[(y + b) * S + x + a]) screen[(y + b) * S + x + a] = edge;
      }
    }
    for (const [x, y] of mist) if (inside(x, y)) screen[y * S + x] = core;
    for (let i = 0; i < S * S; i++) if (over[i]) screen[i] = over[i];
    ctx.putImageData(image, 0, 0);
  }

  function art(f, t) {
  const CU = ["#5a1e1c", "#8a3420", "#b85228", "#de7a3a", "#f8a860", "#ffe0b0"];
  part(() => poly([[6, 34], [62, 34], [59, 45], [52, 54], [43, 59], [25, 59], [16, 54], [9, 45]], ball(33, 36, 33, 28, CU, 0.8)));
  path([[10, 41], [15, 49], [21, 54]], "#ffe0b0", 2);
  path([[54, 46], [48, 53], [42, 56]], "#f8a860");
  for (const [x, y] of [[25, 49], [34, 52], [44, 48]]) { ell(x, y, 2, 1, "#de7a3a"); px(x - 1, y - 1, "#ffe0b0"); }
  part(() => ell(34, 60, 12, 2, cyl(22, 46, CU)));
  part(() => ell(34, 34, 28, 8, grad(26, 42, ["#ffe0b0", "#f8a860", "#b85228"])));
  part(() => ell(34, 34, 25, 6, "#6a241c"), "#4a1414");
  const ME = ["#a8a8d0", "#ccd0ea", "#e8ecf8", "#fbfcff", "#ffffff"];
  part(() => {
    ell(34, 35, 23, 5, ball(34, 31, 28, 12, ME));
    ell(22, 33, 9, 6, ball(22, 33, 11, 8, ME));
    ell(46, 33, 9, 6, ball(46, 33, 11, 8, ME));
    ell(33, 32, 11, 7, ball(33, 32, 13, 9, ME));
  }, "#6a689c");
  const peak = (x, y, w, h, ph) => {
    const k = Math.round(1.7 * Math.sin(t * 3 + ph));
    part(() => poly([[x - w, y], [x - w * 0.45, y - h * 0.45], [x - 1 + k * 0.5, y - h * 0.8], [x + 1 + k, y - h], [x + 4 + k, y - h + 1], [x + 2 + k * 0.5, y - h * 0.6], [x + w * 0.6, y - h * 0.35], [x + w, y]], cyl(x - w, x + w, ME)), "#6a689c");
    path([[x - w * 0.4, y - h * 0.3], [x + k * 0.5, y - h * 0.75], [x + 1 + k, y - h + 1]], W);
    line(x - w + 1, y, x + w - 1, y, "#e8ecf8", 2);
  };
  peak(19, 33, 7, 13, 0);
  peak(30, 30, 7, 12, 2);
  path([[22, 36], [27, 38], [34, 37]], "#a8a8d0"); path([[44, 37], [50, 36], [54, 33]], "#a8a8d0");
  const ox = Math.round(3 * Math.cos(t * 2)), oy = Math.round(1.5 * Math.sin(t * 2));
  const top = [52 + ox, 10 + oy], neck = [46 + ox * 0.4, 21 + oy * 0.4], tip = [38, 37];
  const ax = tip[0] - neck[0], ay = tip[1] - neck[1], L = Math.hypot(ax, ay), nx = -ay / L, ny = ax / L;
  for (let i = 0; i < 4; i++) {
    const w = 8 * Math.sin(t * 2 + i * Math.PI / 4);
    const p = [];
    for (let k = 0; k <= 12; k++) {
      const u = k / 12, b = Math.sin(Math.PI * Math.pow(u, 0.9)) * w;
      p.push([neck[0] + ax * u + nx * b, neck[1] + ay * u + ny * b]);
    }
    part(() => path(p, i % 2 ? "#b8c0d8" : "#eef2ff"), "#4a4a70");
  }
  part(() => line(neck[0], neck[1], top[0], top[1], (x, y) => pick(["#5a5a80", "#9aa2c0", "#dce2f4", "#ffffff"], 0.8 - ((x - neck[0]) + (y - neck[1]) * 0.6) / 8 - 0.2, x, y), 5), "#2a2448");
  line(neck[0] - 1, neck[1] - 1, top[0] - 2, top[1], "#ffffff");
  part(() => ell(neck[0], neck[1], 2, 2, "#9aa2c0"), "#2a2448");
  part(() => ell(top[0], top[1], 3, 3, ball(top[0], top[1], 4, 4, ["#5a5a80", "#9aa2c0", "#dce2f4", "#ffffff"])), "#2a2448");
  peak(44, 38, 6, 7, 4);
  peak(27, 39, 5, 5, 1);
  if (f % 24 < 7) spark(f < 24 ? 14 : 56, f < 24 ? 48 : 40, [1, 2, 3, 3, 2, 1, 0][f % 24]);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); over.fill(0); mist.length = 0; cur = main; skew = 0;
    art(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return copper_egg_whisk_bowl_16bit;
},
function(){
const fx_prism_shard_shatter_16bit = (() => {
  const S = 74, O = 3, K = "#251728", W = "#fffefa", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(S * S), temp = new Uint32Array(S * S), over = new Uint32Array(S * S);
  const cache = {}, mist = [];
  let cur = main, skew = 0, skewY = 0;
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    y = Math.round(y) + O; x = Math.round(x + skew * (y - O - skewY)) + O;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    if (typeof c === "function") c = c(x - O, y - O);
    if (c) cur[y * S + x] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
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
      else if (w === 2) rect(x - 0.5, y - 0.5, 2, 2, c);
      else ell(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function bez(a, b, c, d, u) {
    const v = 1 - u;
    return [0, 1].map(i => v * v * v * a[i] + 3 * v * v * u * b[i] + 3 * v * u * u * c[i] + u * u * u * d[i]);
  }
  // 部品ごとに暗色の輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = e;
      }
    }
  }
  // 外周線の対象外にする細部（網・粒・湯気）
  function fx(draw) { cur = over; draw(); cur = main; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function cyl(x0, x1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function grad(y0, y1, ramp, d = 0.9) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((((k - Math.floor(f / 2) + seed * 5) % 12) + 12) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
      mist.push([sx + O, Math.round(y - k) + O]);
      if (k < h - 4) mist.push([sx + 1 + O, Math.round(y - k) + O]);
    }
  }
  const seen = (buf, x, y) => buf[(y + O) * S + x + O];
  function flush() {
    screen.set(main);
    const k = col(K);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) screen[i] = k;
      }
    }
    const inside = (x, y) => x > 1 && y > 1 && x < S - 2 && y < S - 2;
    const edge = col("#968db3"), core = col("#f4f6ff");
    for (const [x, y] of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (inside(x + a, y + b) && !screen[(y + b) * S + x + a]) screen[(y + b) * S + x + a] = edge;
      }
    }
    for (const [x, y] of mist) if (inside(x, y)) screen[y * S + x] = core;
    for (let i = 0; i < S * S; i++) if (over[i]) screen[i] = over[i];
    ctx.putImageData(image, 0, 0);
  }

  function art(f, t) {
  const cx = 34, cy = 34;
  const hues = [["#a81438", "#ff4058", "#ffb0b8"], ["#1c3cb8", "#3a84ff", "#b0e0ff"], ["#c87a00", "#ffc820", "#fff6a8"], ["#0c8048", "#28d078", "#b8ffc8"], ["#6a20a8", "#b458f4", "#ecc8ff"]];
  for (let i = 0; i < 16; i++) {
    const a = i * TAU / 16 + 0.1;
    const len = 9 + (i % 2) * 5 + 2.5 * Math.sin(t * 4 + i);
    fx(() => line(cx + Math.cos(a) * 8, cy + Math.sin(a) * 8, cx + Math.cos(a) * len, cy + Math.sin(a) * len, i % 2 ? "#ffd86a" : "#8ad8ff"));
  }
  for (let i = 0; i < 12; i++) {
    const p = ((f + i * 4 + (i % 3) * 16) % 48) / 48;
    const a = i * TAU / 12 + Math.sin(i * 2.3) * 0.16;
    const d = 9 + 17 * Math.sqrt(p);
    const s = p < 0.75 ? 3.5 + 3.5 * Math.min(1, p * 2.4) : 7 - (p - 0.75) * 17;
    const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d;
    const r = a + t * (i % 2 ? 2 : -2) * 1 + i;
    const at = (u, v) => [x + Math.cos(r) * u - Math.sin(r) * v, y + Math.sin(r) * u + Math.cos(r) * v];
    const h = hues[i % 5];
    const A = at(s, 0), B = at(0, s * 0.55), C = at(-s * 0.8, 0), D = at(0, -s * 0.5);
    const flash = (f + i * 7) % 12 < 3;
    part(() => {
      poly([A, B, C, D], h[1]);
      poly([A, [x, y], C, D], flash ? "#ffffff" : h[2]);
      poly([[x, y], B, C], h[0]);
    }, h[0] === "#a81438" ? "#4a0820" : "#1c1844");
    line(A[0], A[1], x, y, W);
  }
  const k = 0.5 + 0.5 * Math.sin(t * 4);
  part(() => {
    const r = 9 + k * 3;
    poly([[cx, cy - r - 3], [cx + 3, cy - 3], [cx + r + 3, cy], [cx + 3, cy + 3], [cx, cy + r + 3], [cx - 3, cy + 3], [cx - r - 3, cy], [cx - 3, cy - 3]], "#ffe878");
  }, "#d88a10");
  poly([[cx, cy - 8 - k * 2], [cx + 2, cy - 2], [cx + 8 + k * 2, cy], [cx + 2, cy + 2], [cx, cy + 8 + k * 2], [cx - 2, cy + 2], [cx - 8 - k * 2, cy], [cx - 2, cy - 2]], "#ffffff");
  ell(cx, cy, 4 + k, 4 + k, "#ffffff");
  for (let i = 0; i < 10; i++) {
    const p = ((f + i * 19) % 24) / 24;
    const a = i * TAU / 10 + 0.4;
    const d = 8 + p * 21;
    fx(() => {
      const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d;
      px(x, y, hues[i % 5][1]); px(x + 1, y, hues[i % 5][2]); px(x, y + 1, hues[i % 5][0]);
    });
  }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); over.fill(0); mist.length = 0; cur = main; skew = 0;
    art(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return fx_prism_shard_shatter_16bit;
}
]);
