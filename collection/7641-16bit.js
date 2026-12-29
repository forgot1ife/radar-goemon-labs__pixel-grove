window.pixelBatch("7641-16bit",[
function(){
const bg_cranberry_harvest_bog_16bit = (() => {
  const N = 75, OX = 1, OY = 3, K = "#251728";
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
  part(() => {
    rect(5, 5, 58, 24, (x, y) => y < 10 ? "#5ca4e4" : y < 15 ? "#80c0f0" : y < 20 ? "#ace0f8" : "#dcf4f8");
    rect(5, 29, 58, 34, (x, y) => y < 34 ? "#6c90b8" : y < 43 ? "#44709c" : y < 53 ? "#34588c" : "#28447c");
  });
  for (let i = 0; i < 2; i++) {
    const x = 5 + (t * (i ? 1 : 2) / 2 + i * 34) % 48, y = 9 + i * 5;
    oval(x + 7, y, 6, 2, "#ffffff"); oval(x + 11, y + 1, 5, 1, "#ffffff"); path([[x + 4, y + 2], [x + 12, y + 2]], "#c4e4f8");
  }
  const leaf = [["#8c2c20", "#c84428", "#f07038"], ["#a85c10", "#e89018", "#ffc43c"], ["#7c1c28", "#b42c34", "#e45448"], ["#44682c", "#6c9434", "#a0bc44"]];
  const trees = [[8, 24, 0], [15, 22, 1], [21, 25, 3], [27, 23, 2], [34, 25, 1], [50, 22, 0], [56, 25, 1], [61, 22, 2]];
  for (const [x, y, c] of trees) part(() => oval(x, y, 4.5, 5, ball(x, y, 5, 5.5, leaf[c])), "#4c2830");
  part(() => { rect(39, 21, 9, 8, "#b83430"); poly([[37, 21], [43, 15], [49, 21]], "#5c4858"); });
  rect(42, 24, 3, 5, "#f8e8c8"); px(43, 19, "#f8e8c8");
  part(() => rect(5, 28, 58, 3, (x) => (x * 5) % 7 < 3 ? "#c8a040" : "#94802c"), "");
  for (const [x, , c] of trees) for (let j = 0; j < 4; j += 2) rect(x - 2 + Math.round(wave(t, 24, j + x)), 32 + j, 5 - j, 1, leaf[c][1]);
  const rows = [[36, 4, 1], [39, 4, 1], [43, 5, 1.5], [47, 5, 1.5], [52, 6, 2], [57, 6, 2], [62, 7, 2]];
  rows.forEach(([y, step, r], n) => {
    for (let x = 6 + (n % 2) * step / 2; x < 63; x += step) {
      const bx = Math.round(x + wave(t, 48, n * 1.7)), by = Math.round(y + wave(t, 24, -x / 8 - n) * 1.2);
      if ((n < 2 && x > 26 && x < 42) || by > 61) continue;
      if (r === 1) { rect(bx, by, 2, 2, "#d82838"); px(bx, by, "#ff8068"); px(bx + 1, by + 2, "#5c1c48"); }
      else {
        oval(bx, by, r, r, "#d02034");
        px(bx - 1, by - 1, "#ffb4a0"); px(bx, by - 1, "#f85048"); px(bx + 1, by + 1, "#8c1030");
        if (r > 1.5) { px(bx + 2, by, "#8c1030"); px(bx, by + 2, "#8c1030"); }
        px(bx, by + 3, "#1c3468");
      }
    }
  });
  for (let i = 0; i < 4; i++) {
    const x = 9 + i * 15 + Math.round(wave(t, 24, i) * 2);
    path([[x, 50 - (i % 2) * 9], [x + 4, 50 - (i % 2) * 9]], "#a8d8f8");
  }
  const boom = bez([5, 45], [30, 30 + wave(t, 48) * 1.5], [62, 36], 40);
  path(boom, "#f8d048", 1);
  boom.forEach((p, i) => { if (i % 5 === 2) rect(p[0], p[1] - 1, 2, 2, "#fff4b0"); });
  twinkle(t, 6, 16, 53, "#ffffff");
  twinkle(t, 30, 50, 48, "#ffffff");
}

  return function(frame = 0) {
    main.fill(0); cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_cranberry_harvest_bog_16bit;
},
function(){
const person_snow_globe_artisan_16bit = (() => {
  const N = 71, OX = 1, OY = 2, K = "#251728";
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
  const sh = Math.round(wave(t, 12) * (t % 48 < 24 ? 1.6 : 0.4));
  const bob = Math.round(wave(t, 24) * 0.6);
  for (const x of [24, 37]) part(() => { rect(x, 54, 8, 6, "#54486c"); oval(x + 4, 61, 5, 2, "#7c4424"); });
  part(() => poly([[22, 29], [46, 29], [50, 56], [18, 56]], (x) => x < 26 ? "#fff0d0" : x > 42 ? "#c8a47c" : "#f0d8ac"));
  part(() => poly([[25, 31], [43, 31], [47, 58], [21, 58]], (x) => x < 26 ? "#6cacf0" : x > 41 ? "#24509c" : "#3c7cd0"));
  path([[26, 30], [28, 36]], "#24509c", 2); path([[41, 30], [39, 36]], "#24509c", 2);
  part(() => oval(34, 17 + bob, 15, 13, ball(34, 17 + bob, 17, 15, ["#5c2c1c", "#8c4824", "#b86c30", "#dc9848"])));
  part(() => oval(34, 20 + bob, 12, 10, (x, y) => x > 41 || y > 27 + bob ? "#f0ac8c" : "#ffd4b8"), "#8c4824");
  part(() => poly([[21, 20 + bob], [22, 9 + bob], [30, 5 + bob], [42, 6 + bob], [47, 13 + bob], [47, 20 + bob], [43, 14 + bob], [36, 12 + bob], [33, 16 + bob], [30, 13 + bob], [25, 15 + bob]], (x, y) => y < 9 + bob && x < 36 ? "#dc9848" : "#b86c30"), "#5c2c1c");
  path([[22, 11 + bob], [46, 11 + bob]], "#4c4460", 2);
  for (const x of [28, 40]) { part(() => oval(x, 10 + bob, 3, 2.5, "#8cdcf0"), "#4c4460"); px(x - 1, 9 + bob, "#ffffff"); }
  for (const x of [28, 40]) {
    path([[x - 3, 21 + bob], [x - 1, 19 + bob], [x + 1, 19 + bob], [x + 3, 21 + bob]], K);
    oval(x, 24 + bob, 2, 1, "#ff8c94");
  }
  part(() => poly([[31, 24 + bob], [37, 24 + bob], [34, 28 + bob]], "#b43448"), "#5c2030");
  const gx = 34 + sh;
  part(() => poly([[gx - 11, 50], [gx + 11, 50], [gx + 13, 57], [gx - 13, 57]], (x, y) => y < 52 ? "#e8ac68" : x > gx + 6 ? "#6c3818" : "#a86830"));
  rect(gx - 3, 53, 7, 2, "#ffd45c");
  part(() => oval(gx, 40, 12, 12, (x, y) => (x - gx) * (x - gx) + (y - 40) * (y - 40) > 100 ? "#c8f0fc" : y < 40 ? "#3c5ca4" : "#5484c4"), "#24385c");
  oval(gx, 48, 8, 2, "#ffffff");
  part(() => { rect(gx - 6, 42, 8, 6, "#e85848"); poly([[gx - 8, 42], [gx - 2, 36], [gx + 4, 42]], "#ffffff"); }, "#24385c");
  rect(gx - 4, 44, 2, 2, "#ffe45c"); rect(gx - 1, 45, 2, 3, "#6c3818");
  part(() => { poly([[gx + 2, 47], [gx + 6, 38], [gx + 9, 47]], "#2c8c58"); }, "#24385c");
  path([[gx + 6, 40], [gx + 4, 44]], "#70d488");
  for (let i = 0; i < 18; i++) {
    const x = gx - 9 + (i * 7) % 19 + Math.round(wave(t, 24, i) * 1.5), y = 30 + (i * 5 + Math.floor(t / 2)) % 24 * 0.82;
    if ((x - gx) * (x - gx) + (y - 40) * (y - 40) < 108) px(x, y, "#ffffff");
  }
  path([[gx - 9, 37], [gx - 7, 33], [gx - 4, 31]], "#ffffff", 2); px(gx + 8, 45, "#ffffff");
  for (const s of [-1, 1]) {
    const m = (x) => 34 + s * x;
    part(() => path([[m(11), 33], [m(17), 42], [m(13) + sh, 46]], s < 0 ? "#fff0d0" : "#d8b88c", 5));
    part(() => {
      oval(gx + s * 11, 46, 3, 3.5, s < 0 ? "#ffd4b8" : "#f4b898");
      for (let j = 0; j < 3; j++) rect(gx + s * 9 - (s < 0 ? 0 : 1), 43 + j * 3, 2, 2, "#ffd4b8");
    });
  }
  twinkle(t, 4, 56, 30, "#bce8ff");
  twinkle(t, 26, 11, 36, "#ffe45c");
}

  return function(frame = 0) {
    main.fill(0); cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return person_snow_globe_artisan_16bit;
},
function(){
const wooden_spaghetti_measure_16bit = (() => {
  const N = 72, OX = 1, OY = 3, K = "#251728";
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
  const wood = ["#a86c38", "#cc9454", "#e8bc7c", "#f8d8a0", "#ffeac0"];
  const sway = wave(t, 24) * 3;
  const pasta = (top, y0, y1, bend) => {
    for (let i = -3; i <= 3; i++) {
      part(() => {
        const p = [];
        for (let y = y0; y <= y1; y++) {
          const u = (36 - y) / 30;
          p.push([29 + i * 1.6 + (top ? i * u * 2 + bend * u * Math.abs(u) : -i * u * 1.6 - bend * u * 0.3), y - (y === y0 && top ? Math.abs(i) % 3 : 0)]);
        }
        path(p, i < -1 ? "#ffec90" : i < 2 ? "#fcd048" : "#e0a020");
      }, "#8c5410");
    }
  };
  pasta(false, 40, 63, sway);
  part(() => {
    poly([[11, 22], [39, 20], [48, 26], [50, 31], [62, 31], [64, 35], [64, 40], [61, 43], [50, 43], [45, 50], [36, 54], [12, 52], [5, 45], [4, 30]], "#a86c38");
  });
  part(() => {
    poly([[11, 20], [39, 18], [48, 24], [50, 29], [62, 29], [64, 32], [64, 37], [61, 40], [50, 40], [45, 47], [36, 50], [12, 49], [5, 42], [4, 27]], (x, y) => pick(wood.slice(1), 1.05 - (x - 4) / 100 - (y - 18) / 50));
  }, "#6c3c1c");
  for (const [y, a] of [[24, 1], [31, -1], [44, 1]]) path(bez([8, y], [26, y + a * 3], [46, y + 1]), "#cc9454");
  part(() => oval(59, 34.5, 2, 2, "#5c3418"), "#a86c38");
  const hole = (x, y, r) => {
    oval(x, y + 0.5, r + 1, r + 1, "#a86c38");
    oval(x, y, r, r, "#5c3418");
    oval(x + 0.5, y + 1, r - 1, r - 1, "#3c2010");
    path(bez([x - r, y + 1], [x, y + r * 2], [x + r, y + 1]), "#ffeac0");
  };
  hole(9, 34, 1.8); hole(17, 34, 3); hole(45, 34, 5); hole(29, 34, 7);
  pasta(true, 4, 37, sway);
  part(() => path(bez([22, 35], [29, 45], [36, 35]), "#e8bc7c", 2), "#6c3c1c");
  path(bez([23, 36], [29, 45], [35, 36]), "#ffeac0");
  for (let x = 13; x <= 23; x += 5) rect(x, 47, 1, 2, "#8c5428");
  twinkle(t, 6, 49, 13, "#ffe45c");
  twinkle(t, 30, 11, 12, "#ffe45c");
}

  return function(frame = 0) {
    main.fill(0); cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return wooden_spaghetti_measure_16bit;
},
function(){
const fx_honey_splash_drop_16bit = (() => {
  const N = 69, OX = 0, OY = 2, K = "#251728";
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
  const u = (t + 18) % 48, honey = ["#8c3c04", "#c06408", "#ec9410", "#ffbc24", "#ffdc50"];
  part(() => oval(34, 50, 29, 11, ball(34, 48, 34, 16, honey)), "#5c2404");
  for (let i = 0; i < 2; i++) {
    const k = (t + 8 + i * 24) % 48, rx = 7 + k * 0.45, ry = rx * 0.37;
    const p = [];
    for (let j = 0; j <= 48; j++) p.push([34 + Math.cos(j / 48 * Math.PI * 2) * rx, 50 + Math.sin(j / 48 * Math.PI * 2) * ry]);
    path(p, "#ffdc50");
    path(p.map((q) => [q[0], q[1] + 1]), "#c06408");
  }
  path(bez([9, 49], [14, 42], [28, 41]), "#fff0a0");
  const crown = u >= 8 && u < 36 ? Math.sin((u - 8) / 28 * Math.PI) : 0;
  const h = crown * 17;
  if (h > 1) {
    const w = 11 + crown * 3 + (u - 8) * 0.2;
    const tips = (front) => {
      for (let i = 0; i < 5; i++) {
        const a = (front ? 0.12 : 1.12) * Math.PI + i / 4 * Math.PI * 0.76;
        const bx = 34 + Math.cos(a) * w, by = 48 + Math.sin(a) * w * 0.35;
        const tx = 34 + Math.cos(a) * (w + 5 * crown), ty = by - h * (i % 2 ? 1 : 0.75);
        part(() => {
          poly([[bx - 4, by], [tx - 1.5, ty], [tx + 1.5, ty], [bx + 4, by]], tube(bx - 5, bx + 5, honey));
          oval(tx, ty, 2.4, 2.4, ball(tx, ty, 2.4, 2.4, honey));
        }, "#6c2c04");
        px(tx - 1, ty - 1, "#fff8cc");
      }
    };
    tips(false);
    part(() => oval(34, 48, w, w * 0.35, "#c06408"), "#8c3c04");
    oval(34, 49, w - 3, w * 0.35 - 1.5, "#ec9410");
    tips(true);
    part(() => poly([[34 - w - 2, 48], [34 - w + 5, 52], [34, 54], [34 + w - 5, 52], [34 + w + 2, 48], [34, 51]], tube(34 - w, 34 + w, honey)), "");
  } else {
    part(() => oval(34, 49, 7 + wave(u, 12), 3, ball(34, 48, 9, 5, honey)), "#8c3c04");
    rect(30, 47, 3, 1, "#fff8cc");
  }
  if (u >= 12 && u < 40) {
    const k = (u - 12) / 28;
    for (const [dx, up] of [[-28, 24], [-17, 36], [18, 34], [28, 22]]) {
      const x = 34 + dx * (0.35 + 0.65 * k), y = 44 - Math.sin(k * Math.PI) * up + k * 6, r = k < 0.7 ? 2 : 1.3;
      part(() => oval(x, y, r, r, ball(x, y, r, r, honey)), "#6c2c04");
      px(x - 1, y - 1, "#fff8cc");
    }
  }
  if (u >= 36 || u < 9) {
    const k = u >= 36 ? u - 36 : u + 12;
    const y = k < 12 ? 9 + wave(k, 24) * 1 : 9 + (k - 12) * (k - 12) * 0.45;
    const r = k < 12 ? 2.5 + k * 0.2 : 4.8;
    part(() => {
      oval(34, y, r, r, ball(34, y, r, r, honey));
      poly([[34, Math.max(3, y - r * 2.1)], [34 - r + 0.6, y - 1], [34 + r - 0.6, y - 1]], "#ffbc24");
    }, "#6c2c04");
    rect(32, y - 1, 2, 2, "#fff8cc");
  }
  path([[14, 55], [20, 57]], "#fff0a0"); px(52, 46, "#fff8cc"); px(53, 46, "#fff8cc");
  twinkle(t, 2, 11, 24, "#ffe45c");
  twinkle(t, 24, 56, 16, "#ffe45c");
}

  return function(frame = 0) {
    main.fill(0); cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_honey_splash_drop_16bit;
},
function(){
const ui_game_bounty_stars_16bit = (() => {
  const N = 74, OX = 2, OY = 2, K = "#251728";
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
  for (const s of [-1, 1]) {
    const m = (x) => 34 + s * x, f = Math.round(wave(t, 24, s));
    part(() => poly([[m(24), 40], [m(31), 38 + f], [m(27), 45 + f], [m(31), 52 + f], [m(20), 50]], "#7c1024"));
  }
  part(() => poly([[5, 24], [10, 20], [58, 20], [63, 24], [63, 44], [58, 48], [10, 48], [5, 44]], (x, y) => y < 23 ? "#f05050" : y > 45 ? "#640c1c" : "#b41c2c"));
  part(() => rect(8, 24, 53, 21, (x, y) => (x + y) % 8 < 4 ? "#341020" : "#3c1426"), "#e8a830");
  path([[9, 25], [59, 25]], "#1c0814");
  const phase = t % 48;
  for (let i = 0; i < 5; i++) {
    const cx = 13 + i * 10.5, cy = 35 - (i === 2 ? 1 : 0);
    const d = (phase - i * 7 + 48) % 48;
    const hot = d < 9;
    const ramp = hot ? (d < 3 ? ["#ff9c3c", "#ffe880", "#ffffff"] : ["#a81018", "#f03820", "#ff9030"]) : ["#b86c08", "#f0ac14", "#ffe04c"];
    const R = d < 3 ? 8 : 7, pts = [];
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? R * 0.48 : R;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    part(() => poly(pts, (x, y) => (x - cx) * 0.6 + (y - cy) < -2 ? ramp[2] : (x - cx) * 0.6 + (y - cy) < 3 ? ramp[1] : ramp[0]));
    px(cx - 1, cy - 3, "#ffffff"); px(cx - 2, cy - 1, "#fffbe0");
    if (hot && d > 1) for (const [a, b] of [[-4, -9], [4, -9], [0, -10]]) px(cx + a, cy + b + (d % 3), "#ff9030");
  }
  const red = (t / 6 | 0) % 2 === 0;
  part(() => { oval(34, 17, 8, 7, (x, y) => y > 18 ? null : x < 34 ? (red ? "#ff6060" : "#8c2030") : (red ? "#283c8c" : "#60a0ff")); });
  rect(29, 13, 2, 3, "#ffffff");
  part(() => rect(24, 19, 21, 3, (x) => x < 34 ? "#ffd45c" : "#c88818"));
  if (red) { path([[21, 13], [17, 11]], "#ff6060", 2); }
  else { path([[47, 13], [51, 11]], "#60a0ff", 2); }
  for (const x of [8, 60]) for (const y of [22, 45]) { rect(x - 1, y, 2, 2, "#ffd45c"); }
  twinkle(t, 37, 58, 16, "#ffe45c");
  twinkle(t, 13, 10, 55, "#ffe45c");
}

  return function(frame = 0) {
    main.fill(0); cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_game_bounty_stars_16bit;
},
function(){
const concrete_pump_boom_truck_16bit = (() => {
  const N = 72, OX = 1, OY = 3, K = "#251728";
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
  const yel = ["#a86800", "#dc9c08", "#fcc818", "#ffe860"];
  const b = wave(t, 48) * 3;
  for (const x of [8, 58]) {
    part(() => rect(x, 49, 4, 13, (xx) => xx < x + 2 ? "#c0c8d8" : "#787c94"));
    part(() => rect(x - 3, 61, 10, 3, "#545068"));
  }
  part(() => rect(5, 47, 59, 6, (x, y) => y < 49 ? "#8c88a4" : "#4c4864"));
  part(() => poly([[5, 31], [9, 27], [20, 27], [21, 48], [4, 48], [4, 38]], (x, y) => x > 17 ? "#b4bcd4" : y < 30 || x < 7 ? "#ffffff" : "#e4e8f4"));
  part(() => poly([[7, 30], [17, 30], [17, 38], [6, 38]], (x, y) => x - y < -23 ? "#a8e8fc" : "#4898c8"));
  rect(4, 43, 3, 3, "#ffd45c"); rect(12, 41, 4, 1, "#54486c"); rect(5, 46, 16, 1, "#e04040");
  part(() => rect(12, 25, 5, 2, (t / 6 | 0) % 2 ? "#ffb020" : "#e86810"));
  part(() => poly([[23, 41], [59, 39], [63, 43], [63, 48], [23, 48]], (x, y) => y < 42 ? "#ffffff" : y > 45 ? "#b4bcd4" : "#e4e8f4"));
  rect(25, 44, 36, 2, "#e04040");
  part(() => poly([[54, 30], [62, 30], [60, 39], [56, 39]], "#787c94"));
  const seg = (a, c, w) => {
    const dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy), nx = -dy / l * w, ny = dx / l * w;
    part(() => poly([[a[0] + nx, a[1] + ny], [c[0] + nx, c[1] + ny], [c[0] - nx, c[1] - ny], [a[0] - nx, a[1] - ny]], (x, y) => {
      let s = ((x - a[0]) * -dy + (y - a[1]) * dx) / l;
      if (dx < 0) s = -s;
      return s < -1 ? yel[3] : s < 1.2 ? yel[2] : yel[1];
    }));
    path([[a[0] + dx * 0.2, a[1] + dy * 0.2], [a[0] + dx * 0.8, a[1] + dy * 0.8]], yel[0]);
  };
  const joint = (p) => { part(() => oval(p[0], p[1], 2.8, 2.8, ball(p[0], p[1], 3, 3, ["#383450", "#787494", "#c8c8dc"]))); px(p[0], p[1], K); };
  const p0 = [47, 37], p1 = [24, 29 + b * 0.25], p2 = [52, 18 + b * 0.55], p3 = [17, 8 + b];
  const tip = [p3[0] - 8, p3[1] + 3];
  const sw = wave(t, 24) * 1.6;
  part(() => path(bez(tip, [tip[0] - 3, tip[1] + 6], [tip[0] - 1 + sw, tip[1] + 18]), "#4c4864", 3));
  part(() => rect(tip[0] - 2 + sw, tip[1] + 17, 4, 3, "#787c94"));
  seg(p0, p1, 3.2); seg(p1, p2, 2.8); seg(p2, p3, 2.4); seg(p3, tip, 1.6);
  part(() => poly([[43, 36], [52, 36], [55, 41], [40, 41]], "#dc9c08"));
  joint(p0); joint(p1); joint(p2); joint(p3);
  for (const x of [13, 37, 50]) {
    part(() => oval(x, 55, 6, 6, ball(x, 55, 8, 8, ["#141020", "#2c2838", "#4c4860"])));
    oval(x, 55, 3, 3, "#a8acc4"); oval(x, 55, 1, 1, "#545068");
    const a = t / 12 * Math.PI * 0.5;
    px(x + Math.cos(a) * 2, 55 + Math.sin(a) * 2, "#ffffff");
  }
  twinkle(t, 8, 58, 9, "#ffe45c");
}

  return function(frame = 0) {
    main.fill(0); cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return concrete_pump_boom_truck_16bit;
},
function(){
const lighthouse_foghorn_station_16bit = (() => {
  const N = 74, OX = 3, OY = 3, K = "#251728";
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
  part(() => poly([[3, 63], [5, 54], [12, 50], [30, 49], [42, 52], [46, 57], [52, 63]], (x, y) => pick(["#34304c", "#545070", "#7c7894", "#a4a0b4"], 0.95 - (y - 49) / 18 - ((x / 6 | 0) % 2) * 0.25)));
  part(() => rect(8, 27, 27, 24, (x, y) => x < 12 ? "#ffffff" : x > 29 ? "#b0b4cc" : y % 6 === 0 ? "#d0d4e4" : "#eceef8"));
  part(() => rect(12, 12, 5, 12, (x, y) => y < 15 ? "#545070" : x < 14 ? "#c87058" : "#94483c"));
  for (let i = 0; i < 2; i++) {
    const k = (t + i * 24) % 48;
    if (k < 30) part(() => oval(14 + k * 0.25, 9 - k * 0.14, 1.5 + k / 18, 1.5 + k / 22, "#e8ecf8"), "#8c8cac");
  }
  part(() => poly([[4, 29], [21, 14], [39, 29]], (x, y) => y % 4 === 0 ? "#a01c2c" : x < 20 ? "#f45848" : "#d03034"));
  path([[5, 28], [21, 14]], "#ff9878");
  part(() => oval(21, 23, 3, 3, "#ffe878"), "#f4f4fc"); path([[21, 21], [21, 25]], "#a86010"); path([[19, 23], [23, 23]], "#a86010");
  part(() => rect(12, 34, 9, 9, (x, y) => (t / 24 | 0) % 2 ? "#ffd048" : "#ffe878"), "#2c5c94");
  path([[16, 34], [16, 42]], "#2c5c94"); path([[12, 38], [20, 38]], "#2c5c94");
  part(() => rect(24, 39, 8, 12, (x) => x < 26 ? "#58a0d8" : "#2c6cac"));
  px(30, 45, "#ffe878");
  const blow = (t % 24) < 6 ? 1 : 0;
  const brass = ["#8c5408", "#c4860c", "#f0b820", "#ffdc50", "#fff4a8"];
  for (const y of [24, 43]) {
    const bx = 46 + blow;
    part(() => poly([[34, y - 2], [39, y - 2.5], [bx, y - 8 - blow], [bx, y + 8 + blow], [39, y + 2.5], [34, y + 2]], (x, yy) => pick(brass, 0.95 - (yy - (y - 8)) / 17)));
    part(() => oval(bx, y, 3, 8 + blow, (x, yy) => yy < y - 2 ? "#ffdc50" : "#c4860c"));
    oval(bx, y, 1.5, 5.5 + blow, "#5c2c10"); px(bx, y + 3, "#8c5408");
    part(() => rect(36, y - 4, 3, 9, (x, yy) => yy < y ? "#ffdc50" : "#c4860c"));
    for (let i = 0; i < 2; i++) {
      const k = (t + i * 12 + (y > 30 ? 6 : 0)) % 24, r = 3 + k * 0.5;
      const p = [];
      for (let j = -6; j <= 6; j++) p.push([46 + Math.cos(j / 8) * (r + 2), y + Math.sin(j / 8) * (r + 5)]);
      if (k < 21) part(() => path(p, "#ffffff", k < 13 ? 2 : 1), "#6c90c8");
    }
  }
  for (let i = 0; i < 6; i++) {
    const x = 34 + i * 5 + Math.round(wave(t, 24, i) * 1.5);
    part(() => oval(x, 62, 3, 1.5 + wave(t, 24, i * 2) * 0.6, "#e8f8ff"), "#3c80bc");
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
return lighthouse_foghorn_station_16bit;
},
function(){
const stained_glass_prism_sword_16bit = (() => {
  const N = 74, OX = -2, OY = 6, K = "#251728";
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
  const O = [9, 59], c = Math.SQRT1_2;
  const P = (d, w) => [O[0] + d * c + w * c, O[1] - d * c + w * c];
  const beam = (t % 48) * 2.2 - 8;
  const map = (fn) => {
    for (let y = 2; y < N - 2; y++) for (let x = 2; x < N - 2; x++) {
      const d = ((x - O[0]) - (y - O[1])) * c, w = ((x - O[0]) + (y - O[1])) * c;
      const col = fn(d, w, x, y);
      if (col) px(x, y, col);
    }
  };
  part(() => map((d, w) => {
    if (d < 20 || d > 76) return null;
    const half = d < 64 ? 7.2 - (d - 20) * 0.02 : (76 - d) * 0.53;
    if (Math.abs(w) > half) return null;
    const lit = Math.abs(d - 20 - beam) < 5;
    if (Math.abs(w) > half - 2.2) return lit ? "#ffffff" : w < 0 ? "#eef4ff" : "#98a4c8";
    const n = Math.floor((d - 20 + Math.abs(w) * 0.9) / 9);
    if ((d - 20 + Math.abs(w) * 0.9) % 9 < 1.1 || Math.abs(w) < 0.6) return "#4c3c50";
    const ramp = [["#c8182c", "#f04048", "#ffb4a8"], ["#1c48c0", "#3884f0", "#b0dcff"], ["#e0a000", "#ffd020", "#fff8b0"], ["#14845c", "#28c488", "#b4ffdc"]][(n + (w > 0 ? 1 : 0)) % 4];
    return ramp[lit ? 2 : w < 0 ? 1 : 0];
  }));
  part(() => map((d, w) => {
    if (d < 3 || d > 14 || Math.abs(w) > 2.8) return null;
    return (d + w * 0.6 + 40) % 3 < 1 ? "#d8b050" : w < 0 ? "#6c3c70" : "#44204c";
  }));
  part(() => {
    const p = P(2, 0);
    oval(p[0], p[1], 4, 4, ball(p[0], p[1], 4, 4, ["#8490b4", "#c4cce4", "#ffffff"]));
  });
  part(() => {
    for (const s of [-1, 1]) {
      path(bez(P(16, 0), P(14, s * 10), P(23, s * 14), 18), "#c4cce4", 4);
      path(bez(P(23, s * 14), P(28, s * 14), P(25, s * 10), 8), "#c4cce4", 2);
    }
    map((d, w) => (Math.abs(d - 17) + Math.abs(w) * 0.7 < 6 ? (w < 0 ? "#ffffff" : "#c4cce4") : null));
  });
  for (const s of [-1, 1]) path(bez(P(16, s * 3), P(14, s * 9), P(21, s * 13), 14), s < 0 ? "#ffffff" : "#8490b4");
  const g = P(17, 0);
  part(() => oval(g[0], g[1], 2.6, 2.6, ball(g[0], g[1], 2.8, 2.8, ["#7c1884", "#c838c8", "#ffa8f8"])));
  px(g[0] - 1, g[1] - 1, "#ffffff");
  const p = P(2, 0); px(p[0], p[1], "#f04048"); px(p[0] - 1, p[1] - 1, "#ffb4a8");
  const rays = ["#ff5050", "#ff9c30", "#ffe840", "#50e060", "#40c8ff", "#5870ff", "#c060f0"];
  if (beam > 0 && beam < 56) {
    for (let i = 0; i < 7; i++) {
      const q = P(20 + beam - i, 10 + (i % 2)), r = P(20 + beam - i, -10 - (i % 2));
      px(q[0], q[1], rays[i]); px(r[0], r[1], rays[6 - i]);
    }
  }
  twinkle(t, 32, 60, 8, "#ffffff");
  twinkle(t, 6, 24, 24, "#8fdcff");
  twinkle(t, 18, 50, 45, "#ffe45c");
}

  return function(frame = 0) {
    main.fill(0); cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stained_glass_prism_sword_16bit;
},
function(){
const hair_ice_frost_twig_16bit = (() => {
  const N = 74, OX = 3, OY = 4, K = "#251728";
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
  const wood = ["#2c1810", "#4c2c1c", "#70442c", "#986848"];
  const stick = (pts, w) => {
    part(() => path(pts, wood[1], w));
    path(pts.map((p) => [p[0], p[1] - Math.floor(w / 3)]), wood[2]);
    path(pts.map((p) => [p[0], p[1] + Math.floor(w / 3)]), wood[0]);
  };
  stick(bez([48, 47], [56, 40], [60, 25], 16), 4);
  stick([[55, 37], [63, 33]], 2);
  stick([[14, 52], [8, 62]], 3);
  const shade = ["#a8c8ec", "#cce4fc", "#e8f6ff", "#ffffff"];
  const tuft = (bx, by, ex, ey, curl, ph) => {
    const sw = wave(t, 48, ph) * 1.8, grow = wave(t, 24, ph) * 0.8;
    const end = [ex + sw, ey - grow], mid = [(bx + ex) / 2 + curl, (by + ey) / 2 - 3];
    const main0 = bez([bx, by], mid, end, 16);
    const hook = bez(end, [end[0] - curl * 0.7, end[1] - 6], [end[0] - curl * 1.1 + sw * 0.5, end[1] + 1], 8);
    part(() => {
      path(main0, shade[1], 4);
      path(hook, shade[1], 2);
    }, "#5c7cb0");
    for (let k = -1; k <= 1; k++) {
      path(main0.map((p, i) => [p[0] + k * 1.4 * Math.sin(i / 16 * 2.8), p[1]]), shade[k < 0 ? 3 : k === 0 ? 2 : 0]);
    }
    path(hook, shade[3]);
  };
  tuft(46, 44, 53, 16, 8, 4.2);
  tuft(18, 49, 9, 19, -9, 0);
  tuft(41, 45, 42, 9, 10, 3);
  tuft(24, 48, 21, 9, -9, 1);
  tuft(35, 46, 32, 6, -8, 2);
  tuft(29, 48, 15, 30, -6, 5);
  tuft(38, 46, 50, 29, 7, 1.7);
  tuft(30, 47, 30, 22, 7, 3.6);
  stick([[4, 55], [14, 52], [26, 49], [38, 47], [50, 46], [62, 49]], 6);
  for (const x of [11, 33, 52]) { part(() => oval(x, x === 33 ? 48 : x === 11 ? 53 : 47, 2.5, 2, wood[2]), wood[0]); px(x - 1, x === 33 ? 47 : x === 11 ? 52 : 46, wood[3]); }
  for (let i = 0; i < 26; i++) {
    const x = 14 + i * 1.5, y = 47 - (x - 24) * 0.12 + (i * 7) % 3;
    if (x < 46) path([[x, y], [x + ((i % 5) - 2), y - 4 - (i % 4)]], i % 3 ? "#ffffff" : "#cce4fc");
  }
  for (let i = 0; i < 4; i++) {
    const k = (t + i * 12) % 48;
    px(7 + i * 16 + wave(k, 24) * 2, 54 + k * 0.18, "#cce4fc");
  }
  twinkle(t, 0, 24, 18, "#8fe0ff");
  twinkle(t, 16, 46, 24, "#8fe0ff");
  twinkle(t, 32, 13, 35, "#8fe0ff");
}

  return function(frame = 0) {
    main.fill(0); cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return hair_ice_frost_twig_16bit;
},
function(){
const claw_capsule_arm_16bit = (() => {
  const N = 71, OX = 1, OY = 4, K = "#251728";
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
  const k = t % 48;
  const open = k < 8 ? 0 : k < 14 ? (k - 8) / 6 : k < 20 ? 1 - (k - 14) / 6 : 0;
  const lift = k < 20 ? 0 : k < 30 ? (k - 20) / 10 : k < 40 ? 1 : 1 - (k - 40) / 8;
  const sw = Math.round(wave(t, 24) * (0.6 + lift * 1.8));
  const x = 34 + sw, y = 18 - Math.round(lift * 4);
  const metal = ["#54587c", "#8c94b4", "#c8d0e4", "#ffffff"];
  const red = ["#80101c", "#c01c2c", "#ee3c38", "#ff8c70"];
  part(() => path([[34, 2], [34 + sw * 0.5, y / 2], [x, y - 6]], metal[2], 3));
  for (let i = 3; i < y - 6; i += 3) px(34 + sw * 0.5 * Math.min(1, i / (y / 2)), i, metal[0]);
  const cy = y + 29;
  part(() => oval(x, cy, 14, 14, (xx, yy) => yy < cy ? "#c4ecfc" : "#4cb0f0"), "#24406c");
  oval(x, cy, 12, 12, (xx, yy) => yy < cy ? "#dcf6ff" : xx - x + yy - cy > 8 ? "#2474c4" : "#4cb0f0");
  part(() => {
    oval(x, cy - 2, 5, 4, "#ffd840"); oval(x - 4, cy - 6, 2, 2, "#ffd840"); oval(x + 4, cy - 6, 2, 2, "#ffd840");
    oval(x, cy + 2, 4, 2, "#f4b020");
  }, "#8c5c10");
  rect(x - 3, cy - 3, 2, 2, K); rect(x + 2, cy - 3, 2, 2, K); rect(x - 1, cy - 1, 2, 1, "#c84830");
  px(x - 4, cy - 1, "#ff8c70"); px(x + 4, cy - 1, "#ff8c70");
  rect(x - 14, cy, 29, 3, "#ffffff"); rect(x - 14, cy + 2, 29, 1, "#a0b4d4");
  path(bez([x - 10, cy - 4], [x - 9, cy - 10], [x - 3, cy - 11]), "#ffffff", 2);
  path([[x + 7, cy + 9], [x + 10, cy + 6]], "#a8e4ff");
  const spread = open * 5;
  for (const s of [-1, 1]) {
    const elbow = [x + s * (19 + spread), y + 14], end = [x + s * (11 + spread * 1.4), cy + 10 - open * 3];
    part(() => {
      path(bez([x + s * 5, y + 3], [x + s * 15, y + 5], elbow), red[2], 4);
      path(bez(elbow, [x + s * (21 + spread), cy + 3], end), red[2], 4);
    });
    path(bez([x + s * 5, y + 2], [x + s * 15, y + 4], [elbow[0], elbow[1] - 1]), red[3]);
    path(bez(elbow, [x + s * (20 + spread), cy + 2], end), red[1]);
    part(() => oval(elbow[0], elbow[1], 2, 2, ball(elbow[0], elbow[1], 2, 2, metal)));
    part(() => oval(end[0], end[1], 2, 2, red[1]));
  }
  const front = y + 15 - Math.round(open * 3);
  part(() => path([[x, y + 3], [x, front]], red[2], 3));
  part(() => oval(x, front + 1, 3, 2, ball(x, front + 1, 3, 2, red)));
  part(() => {
    oval(x, y, 9, 6, ball(x, y, 10, 7, metal));
    rect(x - 4, y - 7, 9, 3, metal[1]);
  });
  part(() => rect(x - 8, y + 2, 17, 3, (xx) => xx < x - 2 ? red[3] : xx > x + 4 ? red[1] : red[2]));
  rect(x - 5, y - 2, 3, 2, "#ffffff");
  px(x + 3, y - 1, (t / 4 | 0) % 2 ? "#70ff80" : "#2c9c50");
  if (k >= 20 && k < 27) for (const s of [-1, 1]) {
    part(() => line(x + s * 25, cy - 2, x + s * 28, cy - 6, "#ffe45c"), "#a86018");
    part(() => line(x + s * 25, cy + 4, x + s * 29, cy + 4, "#ffe45c"), "#a86018");
  }
  twinkle(t, 34, 11, 55, "#ffe45c");
  twinkle(t, 2, 57, 12, "#ffffff");
}

  return function(frame = 0) {
    main.fill(0); cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return claw_capsule_arm_16bit;
}
]);
