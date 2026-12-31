window.pixelBatch("8021-16bit",[
function(){
const ui_camp_tent_rest_16bit = (() => {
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
  part(() => ell(cx, cy, 29, 29, ball(cx, cy, 32, 32, ["#6a3c14", "#a86c1c", "#d89c2c", "#f8cc4c", "#fff2a8"])));
  part(() => ell(cx, cy, 25, 25, grad(9, 60, ["#161c48", "#222c68", "#34488c", "#4a68a8"])), "#4a2408");
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; px(cx + Math.cos(a) * 27.3, cy + Math.sin(a) * 27.3, "#fff8d0"); px(cx + Math.cos(a) * 27.3 + 1, cy + Math.sin(a) * 27.3 + 1, "#6a3c14"); }
  for (const [x, y, p] of [[18, 23, 0], [50, 22, 5], [23, 15, 9], [45, 13, 3], [55, 33, 7]]) {
    px(x, y, "#fff8c0");
    if ((f + p * 4) % 24 < 8) { px(x - 1, y, "#b8c8ff"); px(x + 1, y, "#b8c8ff"); px(x, y - 1, "#b8c8ff"); px(x, y + 1, "#b8c8ff"); }
  }
  for (let y = 46; y <= 58; y++) {
    const half = Math.floor(Math.sqrt(Math.max(0, 24.6 * 24.6 - (y - cy) * (y - cy))));
    rect(cx - half, y, half * 2 + 1, 1, y < 48 ? "#4c9a48" : y < 53 ? "#347a40" : "#24583a");
  }
  part(() => poly([[25, 27], [9, 50], [30, 50]], grad(27, 52, ["#7cc8ff", "#4a9cf0", "#2e70cc"])), "#0e1c48");
  part(() => poly([[25, 27], [30, 50], [41, 47]], grad(27, 52, ["#3474cc", "#245aa8", "#1a4280"])), "#0e1c48");
  poly([[24, 34], [17, 50], [27, 50]], "#141438"); poly([[24, 34], [17, 50], [21, 50]], "#a8dcff");
  path([[25, 27], [10, 49]], "#c8ecff"); path([[25, 27], [40, 46]], "#7cc8ff");
  path([[25, 27], [25, 23]], "#e8b060", 2); rect(27, 23, 4, 3, "#ff6a4a");
  const gl = f % 8 < 4;
  fx(() => { for (let i = 0; i < 9; i++) px(38 + i * 2, 55 + (i % 2), gl === (i % 2 === 0) ? "#d88a3a" : "#8a6030"); });
  part(() => { line(38, 52, 52, 56, "#8a4a20", 3); line(52, 52, 38, 56, "#a86028", 3); }, "#2a0e08");
  px(39, 51, "#f0b060"); px(51, 51, "#f0b060");
  const flame = (w, h, c, seed) => {
    const a = Math.sin(t * 4 + seed) * 1.8, b = Math.sin(t * 6 + seed * 2) * 1.4;
    poly([[45 - w * 0.6, 54], [45 - w, 49], [45 - w * 0.6, 45 + b], [45 - w * 0.8, 42 - b], [45 - w * 0.2, 45], [45 + a, 53 - h - b], [45 + w * 0.4, 45 - a * 0.5], [45 + w * 0.9, 43 + a], [45 + w, 49], [45 + w * 0.6, 54]], c);
  };
  part(() => flame(7, 18, "#e8381c", 0), "#4a0c08");
  flame(5, 13, "#ff8a1c", 1);
  flame(3, 9, "#ffd42e", 2);
  ell(45, 52, 1.5, 2, "#fffbd0");
  for (let i = 0; i < 3; i++) {
    const p = ((f + i * 16) % 48) / 48;
    px(45 + Math.sin(p * 9 + i * 2) * 4, 40 - p * 12, p < 0.5 ? "#ffd42e" : "#ff8a1c");
  }
  const y = Math.round(19 - 4 * (0.5 - 0.5 * Math.cos(t))), x = 41;
  part(() => { rect(x - 2, y - 6, 6, 14, "#6ae890"); rect(x - 6, y - 2, 14, 6, "#6ae890"); }, "#0c4a30");
  rect(x - 1, y - 5, 2, 5, "#d8ffe0"); rect(x - 5, y - 1, 6, 2, "#d8ffe0"); rect(x - 1, y + 7, 4, 1, "#2eb868"); rect(x + 7, y - 1, 1, 4, "#2eb868");
  for (const [dx, ph] of [[-11, 0], [12, 16], [-7, 32]]) {
    const p = ((f + ph) % 48) / 48, sx = x + dx, sy = 32 - p * 16;
    if (p > 0.08 && p < 0.9) fx(() => { rect(sx - 1, sy, 3, 1, "#a8ffc0"); rect(sx, sy - 1, 1, 3, "#a8ffc0"); });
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
return ui_camp_tent_rest_16bit;
},
function(){
const aerial_freight_gondola_16bit = (() => {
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
  const YE = ["#8a5210", "#c88414", "#f4b41c", "#ffd83c", "#fff29a"];
  const BARK = ["#3c1e14", "#5c3420", "#80502c", "#a8703c"];
  line(4, 13, 63, 8, "#3c3c54", 2); line(4, 12, 63, 7, "#b8bcd4");
  for (let i = 0; i < 12; i++) px(5 + ((i * 5 + f / 2) % 58), 13 - ((i * 5 + f / 2) % 58) * 0.085, "#6c6c88");
  skew = 0.085 * Math.sin(t); skewY = 10;
  part(() => { line(34, 14, 34, 24, "#6c6c88", 4); line(33, 22, 13, 34, "#8a8aa4", 2); line(35, 22, 55, 34, "#6c6c88", 2); });
  part(() => rect(31, 23, 7, 4, "#f4b41c"));
  part(() => { rect(12, 32, 3, 22, "#c88414"); rect(53, 32, 3, 22, "#c88414"); });
  part(() => rect(36, 36, 16, 16, grad(36, 51, ["#e8b470", "#c88c48", "#9c6430"])), "#3c1e14");
  rect(36, 36, 16, 2, "#f8d498"); rect(36, 49, 16, 2, "#80502c"); line(38, 39, 49, 48, "#80502c", 2); rect(36, 38, 2, 11, "#e8b470"); rect(50, 38, 2, 11, "#80502c");
  const log = (x0, x1, y, r) => {
    part(() => rect(x0, y - r, x1 - x0, r * 2 + 1, grad(y - r, y + r, BARK.slice().reverse())), "#1e0c08");
    for (let x = x0 + 4; x < x1 - 2; x += 7) rect(x, y - 1 + (x % 3), 3, 1, "#3c1e14");
    part(() => ell(x0, y, r * 0.7, r, "#e8bc78"), "#3c1e14");
    ell(x0, y, r * 0.4, r * 0.6, "#b8844a"); px(x0, y, "#f8d498");
  };
  log(20, 36, 41, 4);
  log(19, 49, 49, 4);
  log(27, 56, 32 + 1, 3);
  part(() => rect(10, 52, 48, 7, grad(52, 58, YE.slice(1, 4).reverse())));
  rect(10, 52, 48, 1, "#fff29a");
  for (let x = 14; x < 55; x += 8) line(x, 58, x + 4, 53, "#3c2c3c", 2);
  part(() => rect(10, 44, 48, 3, grad(44, 46, ["#fff29a", "#f4b41c", "#c88414"])));
  for (const x of [11, 33, 54]) part(() => rect(x, 44, 3, 9, cyl(x, x + 2, YE)));
  for (const x of [12, 34, 55]) { px(x, 45, "#8a5210"); px(x, 55, "#fff29a"); }
  skew = 0;
  const spin = f * Math.PI / 12;
  for (const [x, y] of [[24, 8], [44, 6]]) {
    part(() => ell(x, y, 5, 5, ball(x, y, 6, 6, ["#3c3c54", "#6c6c88", "#a4a8c4", "#e4e8f8"])));
    ell(x, y, 3, 3, "#4c4c68");
    for (let i = 0; i < 2; i++) { const a = spin + i * Math.PI / 2; line(x - Math.cos(a) * 3, y - Math.sin(a) * 3, x + Math.cos(a) * 3, y + Math.sin(a) * 3, "#d8dcf0"); }
  }
  part(() => { line(24, 8, 34, 16, "#f4b41c", 3); line(44, 6, 34, 16, "#c88414", 3); });
  for (const [x, y] of [[24, 8], [44, 6]]) { part(() => ell(x, y, 1, 1, "#ffd83c")); }
  part(() => ell(34, 16, 3, 3, ball(34, 16, 4, 4, YE)));
  px(33, 15, "#fff29a");
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); over.fill(0); mist.length = 0; cur = main; skew = 0;
    art(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return aerial_freight_gondola_16bit;
},
function(){
const wooden_rail_water_tower_16bit = (() => {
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
  const WD = ["#4a2418", "#6e3a22", "#985a30", "#c07e42", "#e4a864"];
  const beam = (a, b, c, d, w, col1) => part(() => line(a, b, c, d, col1, w), "#24100c");
  beam(21, 40, 17, 60, 3, "#6e3a22"); beam(39, 40, 43, 60, 3, "#6e3a22");
  for (const [a, b, c, d] of [[15, 45, 47, 56], [47, 45, 15, 56]]) beam(a, b, c, d, 2, "#985a30");
  beam(15, 40, 9, 61, 4, "#c07e42"); beam(46, 40, 52, 61, 4, "#985a30");
  line(14, 41, 9, 59, "#e4a864");
  beam(11, 52, 50, 52, 3, "#c07e42");
  part(() => rect(10, 38, 42, 4, grad(38, 41, ["#e4a864", "#c07e42", "#6e3a22"])), "#24100c");
  part(() => poly([[15, 19], [47, 19], [48, 28], [47, 37], [15, 37], [14, 28]], (x, y) => {
    if ((x - 15) % 5 === 0) return x < 40 ? "#6e3a22" : "#4a2418";
    return pick(WD, Math.max(0, Math.cos(((x - 31) / 17 + 0.4) * 1.15)) * 0.95, x, y, 0.6);
  }), "#24100c");
  for (const y of [22, 33]) {
    rect(14, y, 35, 2, cyl(14, 48, ["#24202e", "#46465c", "#6c7088", "#b0b8cc"]));
    for (let x = 18; x < 46; x += 8) px(x, y, "#e8ecf8");
  }
  part(() => poly([[31, 6], [52, 19], [46, 21], [31, 22], [16, 21], [10, 19]], (x, y) => {
    const k = (x - 31) / (y - 4);
    if (Math.abs((k * 4) - Math.round(k * 4)) < 0.14) return "#6a2030";
    return pick(["#8a2c30", "#b4443a", "#d8644a", "#f49466"], 0.65 - k * 0.3, x, y, 0.8);
  }), "#2a0c14");
  path([[11, 19], [16, 21], [31, 22], [46, 21], [51, 19]], "#f8b080");
  part(() => { rect(30, 4, 3, 3, "#f4c84a"); }, "#4a2408");
  part(() => { line(46, 29, 58, 33, "#8c94ac", 4); line(58, 33, 58, 39, "#8c94ac", 4); }, "#1c1828");
  line(47, 28, 57, 31, "#e0e8f8"); line(57, 33, 57, 39, "#c0c8dc");
  part(() => rect(56, 40, 6, 3, "#6c7088"), "#1c1828"); rect(57, 40, 2, 1, "#e0e8f8");
  path([[54, 32], [54, 41]], "#b0905c"); part(() => rect(53, 42, 3, 3, "#d8403c"), "#3a0c14");
  const q = f % 24;
  if (q < 8) {
    const r = [1, 1, 1.5, 1.5, 2, 2, 2, 2][q];
    part(() => ell(59, 44 + r, r, r + 0.5, "#6ac8ff"), "#14447c");
    px(58, 44 + r - 1, W);
  } else if (q < 17) {
    const y = 46 + (q - 8) * (q - 8) * 0.2;
    part(() => { ell(59, y, 2, 2, "#6ac8ff"); px(59, y - 3, "#6ac8ff"); }, "#14447c");
    px(58, y - 1, W);
  }
  const splash = q >= 17 ? q - 17 : -1;
  part(() => ell(58, 61, 5, 1.5, "#4aa8ec"), "#14447c");
  rect(55, 61, 3, 1, "#bce8ff");
  if (splash >= 0 && splash < 5) fx(() => {
    for (const s of [-1, 1]) { px(59 + s * (2 + splash), 59 - Math.min(splash, 3), "#8ad8ff"); px(59 + s * (1 + splash), 58 - splash, "#e8faff"); }
  });
  if (q >= 2 && q < 7) spark(55, 50, [1, 2, 3, 2, 1][q - 2], "#8ad8ff");
  for (const [x, y] of [[6, 61], [24, 61], [36, 61]]) { part(() => ell(x + 2, y, 3, 1.5, "#8a86a0")); px(x + 1, y - 1, "#d6d2e0"); }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); over.fill(0); mist.length = 0; cur = main; skew = 0;
    art(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return wooden_rail_water_tower_16bit;
},
function(){
const alchemist_censer_flail_16bit = (() => {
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
  const BR = ["#5a3410", "#8a5a18", "#c08c24", "#ecc044", "#ffee9a"];
  const AM = ["#3a1060", "#6a22a0", "#9c44d8", "#d084ff", "#f4d8ff"];
  part(() => line(12, 55, 24, 24, (x, y) => pick(["#2a1420", "#4a2430", "#704044", "#9c6458"], 0.8 - ((x - 12) * 0.93 + (y - 55) * 0.36) / 5, x, y), 6), "#180810");
  for (let i = 1; i < 8; i++) { const x = 12 + i * 1.3, y = 55 - i * 3.4; line(x - 2, y - 2, x + 2, y + 1, "#c08c24"); }
  for (const [x, y] of [[13, 52], [23, 27]]) part(() => line(x - 3, y - 1, x + 3, y + 1, ball(x, y, 5, 4, BR), 3), "#2a1408");
  part(() => poly([[10, 53], [15, 56], [14, 61], [10, 63], [5, 61], [5, 56]], AM[2]), "#1c0838");
  poly([[10, 53], [5, 56], [8, 58], [11, 56]], AM[3]); poly([[8, 58], [5, 61], [10, 63], [11, 59]], AM[1]); poly([[11, 59], [14, 61], [15, 56], [11, 56]], AM[1]);
  px(8, 56, AM[4]); px(9, 56, W); px(8, 57, W);
  part(() => ell(25, 21, 3, 3, ball(25, 21, 4, 4, BR)), "#2a1408");
  const a = 0.95 + 0.3 * Math.sin(t), L = 26;
  const bx = 25 + Math.sin(a) * L, by = 21 + Math.cos(a) * L;
  const sag = 3 - Math.cos(t) * 2;
  for (let i = 0; i < 6; i++) {
    const u = (i + 0.5) / 6.6;
    const x = 26 + (bx - 26) * u - Math.cos(a) * sag * Math.sin(u * Math.PI);
    const y = 22 + (by - 22) * u + Math.sin(a) * sag * Math.sin(u * Math.PI);
    part(() => ell(x, y, i % 2 ? 2 : 3, i % 2 ? 3 : 2, "#c8cce0"), "#2a2440");
    px(x, y, "#4a4468"); if (!(i % 2)) px(x + 1, y, "#4a4468"); px(x - 1, y - 1, W);
  }
  part(() => ell(bx, by - 11, 3, 2, "#ecc044"), "#2a1408");
  part(() => ell(bx, by, 11, 11, ball(bx, by, 13, 13, BR)), "#2a1408");
  const glow = f % 12 < 6;
  for (const [dx, dy, rx, ry] of [[-6, -4, 1.5, 2], [0, -5, 2, 2], [6, -4, 1.5, 2], [-5, 5, 1.5, 2], [1, 6, 2, 2], [6, 4, 1.5, 1.5]]) {
    ell(bx + dx, by + dy, rx + 0.7, ry + 0.7, BR[0]);
    ell(bx + dx, by + dy, rx - 0.3, ry - 0.3, glow ? AM[3] : AM[2]);
    px(bx + dx, by + dy + 1, AM[4]);
  }
  part(() => rect(bx - 11, by - 1, 23, 3, cyl(bx - 11, bx + 11, BR)), "#4a2808");
  for (let x = -8; x <= 8; x += 4) px(bx + x, by, AM[2]);
  path([[bx - 8, by - 4], [bx - 6, by - 7], [bx - 3, by - 9]], "#ffee9a");
  part(() => poly([[bx - 4, by + 11], [bx + 4, by + 11], [bx, by + 16]], "#c08c24"), "#2a1408");
  px(bx - 1, by + 12, "#ffee9a");
  const smoke = [];
  const n = Math.min(22, Math.round(by) - 17);
  for (let k = 0; k <= n; k++) smoke.push([bx + Math.sin(k * 0.33 - t * 3) * (0.5 + k * 0.2) - k * 0.15, by - 13 - k]);
  part(() => smoke.forEach(([x, y], k) => {
    const w = k < 4 ? 2 : k < n - 4 ? 4 : k < n - 1 ? 3 : 2;
    rect(x - w / 2, y, w, 1, k < 8 ? "#8a3cc8" : k < 17 ? "#a860e0" : "#c896f0");
  }), "#4a2080");
  smoke.forEach(([x, y], k) => { if (((k - Math.floor(f / 2)) % 8 + 8) % 8 < 4 && k < n - 1) px(x - 1, y, "#ecd0ff"); });
  for (let i = 0; i < 3; i++) {
    const q = ((f + i * 16) % 48) / 48, e = smoke[Math.min(16, n)];
    const x = e[0] + (i % 2 ? 6 : -7) * (0.5 + q * 0.6), y = Math.max(5, e[1] + 6 - q * 12), r = Math.sin(q * Math.PI) * 2.2;
    if (r > 0.8) { part(() => ell(x, y, r, r * 0.8, "#b470e8"), "#4a2080"); px(x - 1, y - 1, "#ecd0ff"); }
  }
  if (f % 24 < 7) spark(f < 24 ? 12 : bx + 9, f < 24 ? 55 : by - 8, [1, 2, 3, 3, 2, 1, 0][f % 24], "#d084ff");
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); over.fill(0); mist.length = 0; cur = main; skew = 0;
    art(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return alchemist_censer_flail_16bit;
},
function(){
const bluebell_woodland_arch_16bit = (() => {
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
  const LF = ["#14502e", "#1e7a3a", "#34a444", "#70d050", "#bcf470"];
  const sw = Math.sin(t);
  const leaf = (bx, by, mx, my, tx, ty, w, ph) => {
    const k = Math.sin(t + ph) * 1.3;
    const top = [], bot = [];
    for (let i = 0; i <= 12; i++) {
      const u = i / 12, v = 1 - u;
      const x = v * v * bx + 2 * v * u * mx + u * u * (tx + k), y = v * v * by + 2 * v * u * my + u * u * ty;
      const h = w * Math.sin(Math.PI * (0.12 + u * 0.88));
      top.push([x - h, y]); bot.push([x + h, y]);
    }
    part(() => poly(top.concat(bot.reverse()), cyl(Math.min(bx, tx) - w, Math.max(bx, tx) + w, LF.slice(0, 4))), "#0c2c1c");
    path(top.slice(1, 12).map(p => [p[0] + w * Math.sin(Math.PI * 0.6) * 0.8, p[1]]), LF[4]);
  };
  leaf(21, 61, 12, 38, 7, 27, 2.6, 0);
  leaf(25, 61, 30, 38, 40, 32, 2.6, 2);
  leaf(19, 61, 9, 52, 6, 46, 2.4, 3);
  leaf(27, 61, 40, 46, 55, 50, 2.8, 1);
  const P0 = [23, 60], P1 = [13, 32], P2 = [19 + sw, 2 + sw * 0.5], P3 = [58 + sw * 2, 24 + sw * 1.5];
  const stem = [];
  for (let i = 0; i <= 40; i++) stem.push(bez(P0, P1, P2, P3, i / 40));
  part(() => path(stem, "#3c9440", 2), "#0c2c1c");
  path(stem.slice(3, 34), "#9ce060");
  leaf(30, 61, 36, 55, 48, 60, 2, 4);
  leaf(22, 61, 17, 50, 14, 41, 2.2, 5);
  const BL = ["#241868", "#382ca0", "#5244d0", "#7870f4", "#b8b0ff"];
  const spots = [[0.4, 8, 3], [0.51, 15, 5], [0.62, 6, 6], [0.73, 15, 6], [0.86, 8, 6], [1, 7, 5.5]];
  spots.forEach(([u, drop, s], i) => {
    const q = bez(P0, P1, P2, P3, u);
    const swing = Math.sin(t * 2 - i * 0.8) * 1.8;
    const bx = Math.round(q[0] + swing), by = Math.round(q[1] + drop);
    path([[q[0], q[1]], [q[0] + 2 + swing * 0.3, q[1] + drop * 0.3], [bx, by - 2]], "#4cae48");
    part(() => {
      poly([[bx - 1, by - 2], [bx + 2, by - 1], [bx + s - 1, by + 3], [bx + s - 1, by + 7], [bx + s + 1, by + 10], [bx + 2, by + 8], [bx, by + 10], [bx - 2, by + 8], [bx - s - 1, by + 10], [bx - s + 1, by + 7], [bx - s + 1, by + 3], [bx - 2, by - 1]], cyl(bx - s - 1, bx + s + 1, BL.slice(1)));
    }, "#141048");
    rect(bx - 1, by - 2, 3, 2, "#4cae48");
    path([[bx - 2, by + 1], [bx - 3, by + 6]], BL[4]);
    path([[bx + 1, by + 2], [bx + 2, by + 7]], BL[0]);
    px(bx - 1, by + 9, "#ffe45c"); px(bx + 1, by + 9, "#fff6b0");
  });
  for (const [x, y, p] of [[55, 45, 0], [8, 14, 16], [47, 56, 32]]) {
    const q = (f + p) % 48;
    if (q < 10) spark(x, y, [1, 1, 2, 2, 3, 3, 2, 2, 1, 1][q], "#a8c0ff");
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
return bluebell_woodland_arch_16bit;
},
function(){
const mon_terracotta_pot_imp_16bit = (() => {
  // 素焼き鉢を兜に被る双葉の土小鬼　12fps・48コマ
  const N = 72, O = (N - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd", PI = Math.PI;
  const cache = {};
  let cur = main;

  function abgr(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const tx = x + O, ty = y + O;
    if (tx < 2 || ty < 2 || tx > N - 3 || ty > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[ty * N + tx] = abgr(v);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) px(x, y, fn);
    }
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp;
    draw();
    cur = main;
    const e = edge ? abgr(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash(x, y) { return (((x * 73856093) ^ (y * 19349663)) >>> 3) % 100; }
  // ramp は暗い順。光は左上から
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function htube(y0, y1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function limb(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return pick(ramp, (l + 1) / 2, x, y, 0.5);
    });
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * PI * 2 + ph); }
  function mod(a, n) { return ((a % n) + n) % n; }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) === r ? c : W); px(x, y + i, Math.abs(i) === r ? c : W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, edge) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  function steam(x, y, h, t, seed) {
    part(() => {
      for (let k = 0; k < h; k++) {
        if (mod(k - Math.floor(t / 2) + seed * 5, 12) >= 8) continue;
        const sx = Math.round(x + Math.sin(k * 0.45 - t * PI / 12 + seed) * 1.8);
        px(sx, y - k, "#ffffff");
        if (k < h - 4) px(sx + 1, y - k, "#e4e8f8");
      }
    }, "#9c96b8");
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 5, K); rect(x - 1, y + 1, 4, 3, K);
    rect(x, y + 1, 1, 2, W);
  }

  const art = (t) => {
  const h = t % 24;
  const up = h < 16 ? Math.round(6 * Math.sin(PI * h / 16)) : 0;
  const sq = h === 16 || h === 23 ? 1 : h > 16 && h < 23 ? 2 : 0;
  const y = -up;
  const SOIL = ["#3d2318", "#5a3520", "#7a4a2a", "#9a6436", "#bd8448"];
  const POT = ["#6e2a18", "#9c3f20", "#c4582a", "#df7838", "#f29a52", "#ffc07a"];
  const LEAF = ["#1d6b34", "#2f9440", "#58bb48", "#9be05c"];
  // 足と体
  part(() => {
    oval(25 - sq, 58 + Math.min(0, y + 2), 5, 3, ball(25, 57 + y, 6, 4, SOIL));
    oval(43 + sq, 58 + Math.min(0, y + 2), 5, 3, ball(43, 57 + y, 6, 4, SOIL));
  });
  part(() => {
    oval(34, 48 + y + sq, 15 + sq, 11 - sq, ball(34, 48 + y, 16, 12, SOIL, 0.9));
  });
  for (let i = 0; i < 16; i++) {
    const sx = 22 + (i * 11) % 25, sy = 47 + (i * 5) % 10;
    px(sx, sy + y, i % 3 ? "#4a2a1a" : "#d29a5a");
  }
  const flap = Math.round(2 * wave(t, 24, 0.6));
  part(() => limb(21 - sq, 47 + y + sq, 13, 49 + y - flap, 4, 3, SOIL));
  part(() => limb(47 + sq, 47 + y + sq, 55, 49 + y - flap, 4, 3, SOIL));
  // 鉢の陰の顔
  part(() => oval(34, 40 + y + sq, 16, 8, "#2a1610"), null);
  const blink = t === 33 || t === 34;
  for (const ex of [27, 40]) {
    if (blink) rect(ex - 1, 43 + y + sq, 4, 1, "#ffd23e");
    else {
      rect(ex - 1, 42 + y + sq, 4, 3, "#ffb020");
      rect(ex, 41 + y + sq, 2, 5, "#ffd23e");
      rect(ex, 42 + y + sq, 2, 2, "#fff8b8");
    }
  }
  path([[31, 48 + y + sq], [33, 49 + y + sq], [35, 49 + y + sq], [37, 48 + y + sq]], "#e8a060");
  // 鉢
  const py = y + sq;
  part(() => {
    poly([[25, 18 + py], [43, 18 + py], [50, 34 + py], [18, 34 + py]], tube(18, 50, POT));
    oval(34, 18 + py, 9, 2, tube(24, 44, POT));
  });
  part(() => {
    poly([[17, 33 + py], [51, 33 + py], [53, 37 + py], [50, 39 + py], [18, 39 + py], [15, 37 + py]], tube(15, 53, POT));
  });
  rect(18, 34 + py, 32, 1, "#ffb570");
  rect(19, 38 + py, 30, 1, "#8a3418");
  oval(34, 18 + py, 4, 1, "#4a1e14");
  path([[40, 19 + py], [38, 23 + py], [42, 26 + py], [39, 30 + py], [41, 33 + py]], "#55200f");
  path([[41, 20 + py], [39, 23 + py], [43, 26 + py]], "#ffc890");
  path([[42, 26 + py], [46, 28 + py]], "#55200f");
  px(24, 24 + py, "#ffd29a"); px(23, 27 + py, "#ffd29a"); px(23, 28 + py, "#ffd29a");
  // 双葉
  const s = Math.round(2 * wave(t, 24, -1));
  const top = 12 + py;
  part(() => path([[34, 18 + py], [33, 15 + py], [34 + Math.round(s / 2), top]], "#4aa840", 2), "#163d22");
  part(() => {
    poly([[34 + s, top], [30 + s, top - 5], [24 + s, top - 5 + s], [23 + s, top - 2 + s], [28 + s, top + 1]], vgrad(top - 5, top + 2, ["#9be05c", "#58bb48", "#2f9440"]));
  }, "#163d22");
  part(() => {
    poly([[35 + s, top], [39 + s, top - 6], [45 + s, top - 6 - s], [46 + s, top - 3 - s], [41 + s, top]], vgrad(top - 6, top + 1, ["#9be05c", "#58bb48", "#2f9440"]));
  }, "#163d22");
  path([[33 + s, top - 1], [27 + s, top - 3 + Math.round(s / 2)]], LEAF[0]);
  path([[36 + s, top - 1], [42 + s, top - 4 - Math.round(s / 2)]], LEAF[0]);
  // 着地の土煙
  if (h >= 16 && h < 22) {
    const k = h - 16;
    part(() => {
      oval(14 - k, 60 - Math.floor(k / 2), k < 4 ? 2 : 1, 1, "#d8b080");
      oval(54 + k, 60 - Math.floor(k / 2), k < 4 ? 2 : 1, 1, "#d8b080");
    }, "#6a4428");
  }
};

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mon_terracotta_pot_imp_16bit;
},
function(){
const char_lighthouse_painter_16bit = (() => {
  // 赤ペンキ缶を抱えて灯台を塗る塗装職人　12fps・48コマ
  const N = 68, O = (N - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd", PI = Math.PI;
  const cache = {};
  let cur = main;

  function abgr(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const tx = x + O, ty = y + O;
    if (tx < 2 || ty < 2 || tx > N - 3 || ty > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[ty * N + tx] = abgr(v);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) px(x, y, fn);
    }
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp;
    draw();
    cur = main;
    const e = edge ? abgr(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash(x, y) { return (((x * 73856093) ^ (y * 19349663)) >>> 3) % 100; }
  // ramp は暗い順。光は左上から
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function htube(y0, y1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function limb(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return pick(ramp, (l + 1) / 2, x, y, 0.5);
    });
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * PI * 2 + ph); }
  function mod(a, n) { return ((a % n) + n) % n; }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) === r ? c : W); px(x, y + i, Math.abs(i) === r ? c : W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, edge) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  function steam(x, y, h, t, seed) {
    part(() => {
      for (let k = 0; k < h; k++) {
        if (mod(k - Math.floor(t / 2) + seed * 5, 12) >= 8) continue;
        const sx = Math.round(x + Math.sin(k * 0.45 - t * PI / 12 + seed) * 1.8);
        px(sx, y - k, "#ffffff");
        if (k < h - 4) px(sx + 1, y - k, "#e4e8f8");
      }
    }, "#9c96b8");
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 5, K); rect(x - 1, y + 1, 4, 3, K);
    rect(x, y + 1, 1, 2, W);
  }

  const art = (t) => {
  const bob = wave(t, 24) > 0.3 ? 1 : 0;
  const sway = Math.round(1.4 * wave(t, 24));
  const SKIN = ["#b8684e", "#dd9270", "#f6b992", "#ffd8b4", "#ffecd2"];
  const SUIT = ["#8d89ac", "#b7b6d2", "#dcdfee", "#f4f6ff", "#ffffff"];
  const RED = ["#6e0f20", "#a81a2a", "#dc2e36", "#f85a48", "#ff9a78"];
  const HAIR = ["#3a1c14", "#5e2e1c", "#86462a", "#ab663a"];
  const BOOT = ["#2c1a18", "#4c2e24", "#6e4634", "#946448"];
  const bx = sway, by = bob;
  // 脚とブーツ
  part(() => {
    poly([[25, 47], [33, 47], [32, 57], [25, 57]], tube(24, 34, SUIT));
    poly([[35, 47], [43, 47], [44, 57], [37, 57]], tube(34, 45, SUIT));
  });
  part(() => { oval(27, 59, 6, 3, ball(27, 58, 7, 4, BOOT)); oval(41, 59, 6, 3, ball(41, 58, 7, 4, BOOT)); });
  rect(27, 52, 3, 2, RED[2]); rect(29, 54, 1, 2, RED[2]); rect(39, 50, 2, 2, "#3f86d8"); px(41, 53, RED[2]);
  // 胴
  part(() => poly([[26 + bx, 34 + by], [42 + bx, 34 + by], [45, 50], [23, 50]], tube(22, 47, SUIT)));
  path([[34 + bx, 38 + by], [34, 49]], "#8d89ac");
  rect(27 + bx, 34 + by, 2, 6, "#3566b8"); rect(39 + bx, 34 + by, 2, 6, "#3566b8");
  rect(29 + bx, 34 + by, 10, 3, "#3f86d8"); rect(29 + bx, 37 + by, 10, 1, "#8d89ac");
  px(28 + bx, 40 + by, "#ffd23e"); px(39 + bx, 40 + by, "#ffd23e");
  rect(28 + bx, 43, 6, 4, "#b7b6d2"); rect(28 + bx, 43, 6, 1, "#8d89ac");
  oval(39, 44, 2, 1, RED[2]); px(42, 46, RED[2]); px(38, 46, RED[2]); px(40, 40, RED[3]);
  // 頭
  const hx = bx, hy = by;
  part(() => oval(34 + hx, 23 + hy, 12, 11, ball(33 + hx, 22 + hy, 16, 15, SKIN)));
  part(() => {
    poly([[22 + hx, 20 + hy], [23 + hx, 28 + hy], [26 + hx, 24 + hy], [27 + hx, 19 + hy]], HAIR[1]);
    poly([[46 + hx, 20 + hy], [45 + hx, 28 + hy], [42 + hx, 24 + hy], [41 + hx, 19 + hy]], HAIR[1]);
    poly([[25 + hx, 16 + hy], [43 + hx, 16 + hy], [40 + hx, 21 + hy], [37 + hx, 18 + hy], [32 + hx, 22 + hy], [30 + hx, 18 + hy], [26 + hx, 21 + hy]], HAIR[2]);
  }, "#2a1410");
  part(() => {
    poly([[21 + hx, 18 + hy], [23 + hx, 12 + hy], [28 + hx, 8 + hy], [36 + hx, 7 + hy], [43 + hx, 10 + hy], [47 + hx, 18 + hy], [34 + hx, 16 + hy]], ball(31 + hx, 11 + hy, 17, 11, RED));
  });
  const fl = Math.round(wave(t, 16) * 1.5);
  part(() => {
    poly([[46 + hx, 15 + hy], [52 + hx, 12 + hy + fl], [52 + hx, 17 + hy + fl]], RED[2]);
    poly([[46 + hx, 17 + hy], [51 + hx, 21 + hy - fl], [46 + hx, 22 + hy - fl]], RED[1]);
    oval(46 + hx, 17 + hy, 2, 2, RED[3]);
  });
  for (const [dx, dy] of [[28, 12], [34, 10], [40, 13]]) rect(dx + hx, dy + hy, 2, 2, "#ffe3d8");
  const blink = t === 20 || t === 21;
  eye(27 + hx, 22 + hy, blink); eye(39 + hx, 22 + hy, blink);
  rect(24 + hx, 27 + hy, 3, 2, "#f58a80"); rect(42 + hx, 27 + hy, 3, 2, "#f58a80");
  poly([[31 + hx, 28 + hy], [37 + hx, 28 + hy], [35 + hx, 31 + hy], [33 + hx, 31 + hy]], "#8c2438");
  rect(32 + hx, 28 + hy, 5, 1, W); px(34 + hx, 31 + hy, "#ff7a88");
  rect(43 + hx, 25 + hy, 2, 1, RED[2]);
  // 左腕とペンキ缶
  part(() => limb(27 + bx, 37 + by, 18, 42 + by, 3.5, 3, SUIT));
  part(() => arc(14, 46 + by, 7, 6, PI, PI * 2, "#c8d0e0"), "#404860");
  part(() => {
    poly([[7, 46 + by], [21, 46 + by], [20, 56 + by], [8, 56 + by]], tube(7, 21, ["#4a5270", "#7a86a6", "#b2bed6", "#e6eefc"]));
    oval(14, 56 + by, 6, 2, tube(7, 21, ["#4a5270", "#7a86a6", "#b2bed6"]));
  });
  part(() => oval(14, 46 + by, 7, 2, "#d8e2f4"));
  oval(14, 46 + by, 5, 1, RED[2]);
  rect(8, 50 + by, 13, 4, RED[1]); rect(10, 50 + by, 4, 4, RED[3]);
  rect(17, 46 + by, 2, 4, RED[2]); px(17, 50 + by, RED[3]);
  part(() => oval(17, 41 + by, 3, 3, ball(17, 41 + by, 4, 4, SKIN)));
  // 右腕と刷毛
  const a = -0.25 + 0.55 * wave(t, 24);
  const gx = 51 + bx, gy = 36 + by;
  part(() => limb(41 + bx, 37 + by, gx - 1, gy + 2, 3.5, 3, SUIT));
  const ux = Math.sin(a), uy = -Math.cos(a), vx = -uy, vy = ux;
  const at = (u, v) => [gx + ux * u + vx * v, gy + uy * u + vy * v];
  part(() => limb(...at(-4, 0), ...at(11, 0), 1.3, 1.3, ["#6e3c1c", "#a86a30", "#dca058", "#ffd088"]));
  part(() => poly([at(10, -4), at(10, 4), at(13, 4), at(13, -4)], "#c2cce0"));
  part(() => poly([at(14, -4), at(14, 4), at(19, 5), at(21, 2), at(19, 0), at(21, -3), at(18, -5)], RED[2]));
  path([at(15, -3), at(19, -3)], RED[4]);
  path([at(15, 1), at(18, 2)], RED[1]);
  part(() => oval(gx, gy, 3, 3, ball(gx, gy, 4, 4, SKIN)));
  const d = t % 24;
  if (d > 6 && d < 18) {
    part(() => rect(gx + 8, 30 + Math.floor((d - 6) * 1.6), 2, 2, RED[3]), RED[0]);
  }
};

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return char_lighthouse_painter_16bit;
},
function(){
const glassblower_jacks_tongs_16bit = (() => {
  // 吹きガラスの首を括る銀の成形挟み　12fps・48コマ
  const N = 72, O = (N - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd", PI = Math.PI;
  const cache = {};
  let cur = main;

  function abgr(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const tx = x + O, ty = y + O;
    if (tx < 2 || ty < 2 || tx > N - 3 || ty > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[ty * N + tx] = abgr(v);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) px(x, y, fn);
    }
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp;
    draw();
    cur = main;
    const e = edge ? abgr(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash(x, y) { return (((x * 73856093) ^ (y * 19349663)) >>> 3) % 100; }
  // ramp は暗い順。光は左上から
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function htube(y0, y1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function limb(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return pick(ramp, (l + 1) / 2, x, y, 0.5);
    });
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * PI * 2 + ph); }
  function mod(a, n) { return ((a % n) + n) % n; }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) === r ? c : W); px(x, y + i, Math.abs(i) === r ? c : W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, edge) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  function steam(x, y, h, t, seed) {
    part(() => {
      for (let k = 0; k < h; k++) {
        if (mod(k - Math.floor(t / 2) + seed * 5, 12) >= 8) continue;
        const sx = Math.round(x + Math.sin(k * 0.45 - t * PI / 12 + seed) * 1.8);
        px(sx, y - k, "#ffffff");
        if (k < h - 4) px(sx + 1, y - k, "#e4e8f8");
      }
    }, "#9c96b8");
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 5, K); rect(x - 1, y + 1, 4, 3, K);
    rect(x, y + 1, 1, 2, W);
  }

  const art = (t) => {
  const open = 0.5 - 0.5 * Math.cos(t / 48 * PI * 2);
  const gap = 2.6 + 6 * open;
  const R = 0.7071, ox = 14, oy = 54;
  const STEEL = ["#4a5272", "#737f9e", "#a3b0c8", "#ccd8ea", "#f4f9ff"];
  const HOT = ["#8a1420", "#d02c24", "#f8602a", "#ffa044", "#ffdf8a"];
  const uvx = (u, v) => [ox + (u + v) * R, oy + (v - u) * R];
  const center = (u) => {
    if (u < 26) return 7 + 2.5 * Math.sin(Math.max(0, u) / 26 * PI);
    const s = (u - 26) / 38;
    return 7 + (gap - 7) * s;
  };
  for (const side of [-1, 1]) {
    part(() => {
      area(2, 2, 65, 65, (x, y) => {
        const u = ((x - ox) - (y - oy)) * R, v = ((x - ox) + (y - oy)) * R;
        if (u < 0 || u > 64) return null;
        const half = u < 26 ? 2 : u < 30 ? 2.6 : u > 60 ? 3 - (u - 60) * 0.3 : 3;
        const d = (v - side * center(u));
        if (Math.abs(d) > half) return null;
        const l = 0.55 - d / half * 0.38 + (Math.abs(((u + t * 2) % 48) - 24) < 2 ? 0.25 : 0);
        const heat = u - 50 + 4 * open - 2;
        if (heat > 0 && (heat > 4 || bayer(x, y) < heat / 4)) return pick(HOT, l + heat * 0.012, x, y, 0.5);
        return pick(STEEL, l, x, y, 0.4);
      });
    });
  }
  // U字のばね
  part(() => {
    area(2, 2, 65, 65, (x, y) => {
      const u = ((x - ox) - (y - oy)) * R, v = ((x - ox) + (y - oy)) * R;
      const r = Math.hypot(u - 1, v);
      if (u > 1.5 || r < 4.6 || r > 9.4) return null;
      return pick(STEEL, 0.5 - v * 0.04 + (r - 7) * 0.08, x, y, 0.5);
    });
  });
  // 真鍮の帯と刻み
  for (const side of [-1, 1]) {
    const c = center(28);
    part(() => poly([uvx(26, side * c - 3), uvx(26, side * c + 3), uvx(30, side * center(30) + 3), uvx(30, side * center(30) - 3)], "#e8b440"));
    path([uvx(27, side * c - 2), uvx(27, side * c + 1)], "#fff0a0");
    for (let u = 8; u < 22; u += 4) path([uvx(u, side * center(u) - 1), uvx(u + 1, side * center(u + 1) + 1)], "#4a5272");
    path([uvx(33, side * center(33) - 1), uvx(48, side * center(48) - 1)], "#f4f9ff");
  }
  const tip = uvx(65, 0);
  twinkle(t, 0, tip[0] - 1, tip[1] + 1, "#ffb060", "#8a1420");
  twinkle(t, 24, tip[0] - 8, tip[1] - 2, "#ffb060", "#8a1420");
  const g = uvx(55, 0);
  if (open > 0.55) part(() => { rect(g[0] - 1, g[1] - 1, 2, 2, "#ffd060"); rect(g[0] + 3, g[1] - 4, 1, 1, "#ff8a30"); }, "#a82018");
};

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return glassblower_jacks_tongs_16bit;
},
function(){
const web_split_diff_view_16bit = (() => {
  // 左右の差分を赤緑帯で示す比較画面UI　12fps・48コマ
  const N = 68, O = (N - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd", PI = Math.PI;
  const cache = {};
  let cur = main;

  function abgr(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const tx = x + O, ty = y + O;
    if (tx < 2 || ty < 2 || tx > N - 3 || ty > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[ty * N + tx] = abgr(v);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) px(x, y, fn);
    }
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp;
    draw();
    cur = main;
    const e = edge ? abgr(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash(x, y) { return (((x * 73856093) ^ (y * 19349663)) >>> 3) % 100; }
  // ramp は暗い順。光は左上から
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function htube(y0, y1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function limb(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return pick(ramp, (l + 1) / 2, x, y, 0.5);
    });
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * PI * 2 + ph); }
  function mod(a, n) { return ((a % n) + n) % n; }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) === r ? c : W); px(x, y + i, Math.abs(i) === r ? c : W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, edge) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  function steam(x, y, h, t, seed) {
    part(() => {
      for (let k = 0; k < h; k++) {
        if (mod(k - Math.floor(t / 2) + seed * 5, 12) >= 8) continue;
        const sx = Math.round(x + Math.sin(k * 0.45 - t * PI / 12 + seed) * 1.8);
        px(sx, y - k, "#ffffff");
        if (k < h - 4) px(sx + 1, y - k, "#e4e8f8");
      }
    }, "#9c96b8");
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 5, K); rect(x - 1, y + 1, 4, 3, K);
    rect(x, y + 1, 1, 2, W);
  }

  const art = (t) => {
  const bounce = Math.round(1.2 * wave(t, 24));
  const mid = 34 + bounce;
  const card = (x0, y0, x1, y1, c) => poly([[x0 + 3, y0], [x1 - 3, y0], [x1, y0 + 3], [x1, y1 - 3], [x1 - 3, y1], [x0 + 3, y1], [x0, y1 - 3], [x0, y0 + 3]], c);
  part(() => card(6, 12, 61, 60, "#8d95c0"));
  part(() => card(6, 8, 61, 56, "#fbfcff"), null);
  rect(7, 9, 54, 8, "#c9d2f2"); rect(9, 8, 50, 1, "#eef2ff");
  rect(6, 17, 56, 1, "#8d95c0");
  oval(11, 12, 2, 2, "#f0506a"); oval(18, 12, 2, 2, "#ffc040"); oval(25, 12, 2, 2, "#48c46a");
  px(10, 11, W); px(17, 11, W); px(24, 11, W);
  rect(34, 11, 22, 3, "#f4f6ff"); rect(36, 12, 12, 1, "#8d95c0");
  const lit = Math.floor(t / 8);
  const rows = [[20, 1, 16, 1], [27, 0, 12, 0], [34, 1, 10, 1], [41, 0, 17, 0], [48, 1, 14, 1]];
  rows.forEach(([y, band, len], i) => {
    const on = lit === i || (lit === 5 && i % 2 === 0);
    if (band) {
      rect(8, y, mid - 10, 6, on ? "#ff9cb0" : "#ffd8df");
      rect(8, y, 2, 6, on ? "#d82850" : "#f0708a");
      rect(mid + 3, y, 58 - mid, 6, on ? "#8ae8a0" : "#d4f6dc");
      rect(58, y, 2, 6, on ? "#168a48" : "#4cc474");
    }
    const dark = band ? "#a83a58" : "#7a82a8";
    const dark2 = band ? "#23784a" : "#7a82a8";
    rect(14, y + 2, Math.min(len, mid - 18), 2, dark);
    rect(mid + 9, y + 2, len + (band ? 3 : 0), 2, dark2);
    if (band) {
      rect(11, y + 3, 2, 1, "#d82850");
      rect(mid + 4, y + 3, 3, 1, "#168a48"); rect(mid + 5, y + 2, 1, 3, "#168a48");
    } else {
      px(11, y + 3, "#b0b8d8"); px(mid + 5, y + 3, "#b0b8d8");
    }
  });
  part(() => rect(mid - 1, 18, 3, 37, tube(mid - 2, mid + 3, ["#4a50a0", "#6c74d0", "#a4b0ff"])), "#2c2a60");
  const ky = 36 + Math.round(wave(t, 48) * 2);
  part(() => oval(mid, ky, 6, 6, ball(mid, ky, 7, 7, ["#3c3c98", "#5660c8", "#7c8cf0", "#aabcff"])));
  poly([[mid - 4, ky], [mid - 2, ky - 2], [mid - 2, ky + 2]], W);
  poly([[mid + 4, ky], [mid + 2, ky - 2], [mid + 2, ky + 2]], W);
  twinkle(t, 30, 55, 24, "#8ad0ff", "#3a4a90");
};

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return web_split_diff_view_16bit;
},
function(){
const animal_pink_fairy_armadillo_16bit = (() => {
  // 淡紅の甲羅と白毛のヒメアルマジロ　12fps・48コマ
  const N = 68, O = (N - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd", PI = Math.PI;
  const cache = {};
  let cur = main;

  function abgr(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const tx = x + O, ty = y + O;
    if (tx < 2 || ty < 2 || tx > N - 3 || ty > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[ty * N + tx] = abgr(v);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) px(x, y, fn);
    }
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp;
    draw();
    cur = main;
    const e = edge ? abgr(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash(x, y) { return (((x * 73856093) ^ (y * 19349663)) >>> 3) % 100; }
  // ramp は暗い順。光は左上から
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function htube(y0, y1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function limb(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return pick(ramp, (l + 1) / 2, x, y, 0.5);
    });
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * PI * 2 + ph); }
  function mod(a, n) { return ((a % n) + n) % n; }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) === r ? c : W); px(x, y + i, Math.abs(i) === r ? c : W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, edge) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  function steam(x, y, h, t, seed) {
    part(() => {
      for (let k = 0; k < h; k++) {
        if (mod(k - Math.floor(t / 2) + seed * 5, 12) >= 8) continue;
        const sx = Math.round(x + Math.sin(k * 0.45 - t * PI / 12 + seed) * 1.8);
        px(sx, y - k, "#ffffff");
        if (k < h - 4) px(sx + 1, y - k, "#e4e8f8");
      }
    }, "#9c96b8");
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 5, K); rect(x - 1, y + 1, 4, 3, K);
    rect(x, y + 1, 1, 2, W);
  }

  const art = (t) => {
  const dig = Math.round(2 * wave(t, 12));
  const nose = t % 12 < 3 ? 1 : 0;
  const bob = wave(t, 24) > 0.4 ? 1 : 0;
  const FUR = ["#8c82ac", "#bcb4d4", "#e2def0", "#f6f4ff", "#ffffff"];
  const PINK = ["#a83c62", "#d05c7e", "#ee8498", "#ffaab4", "#ffccd0", "#ffe8e4"];
  const SAND = ["#9a6c3c", "#c29254", "#e2b872", "#f6d898"];
  part(() => {
    oval(33, 56, 27, 5, vgrad(51, 61, ["#f6d898", "#e2b872", "#c29254"]));
  }, "#6e4628");
  for (let i = 0; i < 34; i++) px(9 + (i * 19) % 49, 53 + (i * 7) % 7, i % 2 ? SAND[0] : "#fff0c0");
  // 尾
  const tw = Math.round(wave(t, 24, 1));
  part(() => limb(14, 40, 7, 47 + tw, 4, 2, PINK));
  // 奥の足
  part(() => limb(21, 46, 19, 53, 3.5, 3, PINK));
  part(() => limb(40, 46, 43 - dig, 52, 3, 2.5, PINK));
  // 白い毛の体
  part(() => {
    oval(30, 39 + bob, 19, 13, ball(28, 36 + bob, 23, 18, FUR));
    for (let i = 0; i < 9; i++) {
      const x = 13 + i * 4.4, y = 48 + bob + (i % 2);
      poly([[x - 3, y - 4], [x + 3, y - 4], [x - 1, y + 4]], i % 2 ? FUR[2] : FUR[3]);
    }
  });
  for (let i = 0; i < 22; i++) {
    const x = 15 + (i * 13) % 31, y = 40 + (i * 5) % 10 + bob;
    line(x, y, x - 1, y + 2, i % 2 ? FUR[1] : FUR[4]);
  }
  // 背甲
  const shell = [[10, 40], [11, 32], [15, 26], [22, 22], [31, 20], [39, 22], [45, 27], [47, 33], [42, 35], [38, 33], [33, 35], [28, 33], [23, 36], [18, 35], [14, 40]];
  part(() => poly(shell.map(([x, y]) => [x, y + bob]), ball(27, 27 + bob, 23, 18, PINK)), "#6a1e40");
  for (const [x, y0, y1] of [[17, 27, 35], [23, 23, 34], [29, 22, 33], [35, 22, 33], [41, 25, 33]]) {
    path([[x + 2, y0 + bob], [x, y0 + 4 + bob], [x, y1 + bob]], "#b8486c");
    path([[x + 3, y0 + bob], [x + 1, y0 + 4 + bob], [x + 1, y1 - 1 + bob]], "#ffd8da");
  }
  for (let i = 0; i < 14; i++) px(15 + (i * 7) % 29, 26 + (i * 5) % 7 + bob, "#c85474");
  // 頭
  part(() => {
    poly([[42, 31 + bob], [49, 30 + bob], [54, 35 + bob], [61 + nose, 43 - nose + bob], [60 + nose, 46 - nose + bob], [52, 47 + bob], [44, 46 + bob]], ball(47, 36 + bob, 15, 13, PINK));
  });
  part(() => oval(44, 43 + bob, 6, 5, ball(42, 41 + bob, 8, 7, FUR)), "#8c82ac");
  part(() => {
    poly([[42, 32 + bob], [40, 24 + bob], [44, 23 + bob], [48, 31 + bob]], PINK[2]);
  }, "#6a1e40");
  path([[42, 26 + bob], [44, 30 + bob]], "#ffd0d4");
  eye(49, 35 + bob, t === 40 || t === 41);
  rect(59 + nose, 43 - nose + bob, 3, 3, "#c84070");
  px(59 + nose, 43 - nose + bob, "#ffb0c0");
  rect(48, 41 + bob, 3, 2, "#ff7894");
  line(54, 44 + bob, 58, 45 + bob, "#8c2c50");
  for (const d of [-2, 1]) line(55, 43 + bob, 59, 41 + d + bob + nose, "#fff0f0");
  // 前足と爪
  part(() => limb(36, 46 + bob, 38 + dig, 54, 4, 3.5, PINK));
  for (let k = 0; k < 3; k++) part(() => path([[36 + dig + k * 3, 55], [38 + dig + k * 3, 58]], "#fff0d8"), "#6e4628");
  part(() => limb(24, 48 + bob, 23, 55, 3.5, 3, PINK));
  for (let k = 0; k < 3; k++) px(22 + k * 2, 58, "#fff0d8");
  const s = t % 12;
  part(() => {
    for (let k = 0; k < 4; k++) {
      const x = 35 - s * 0.8 - k * 2, y = 55 - Math.sin(s / 11 * PI) * (5 + k * 2);
      if (s < 9) rect(x, y, k % 2 ? 1 : 2, k % 2 ? 1 : 2, k % 2 ? "#fff0c0" : "#e2b872");
    }
  }, "#6e4628");
  twinkle(t, 16, 12, 17, "#ffb0c8");
};

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return animal_pink_fairy_armadillo_16bit;
}
]);
