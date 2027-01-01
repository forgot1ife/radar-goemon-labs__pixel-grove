window.pixelBatch("9951-16bit",[
function(){
const mat_ice_cube_block_16bit = (() => {
  // 透き通る氷ブロック　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#ffffff";
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function col(h) {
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
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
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
      if (w <= 1) { px(x, y, c); continue; }
      const sx = Math.round(x - (w - 1) / 2), sy = Math.round(y - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(sx + k, sy + j, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function sparkle(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W, edge = K) {
    const d = (t - at + 48) % 48;
    if (d < 8) sparkle(x, y, r * Math.sin(Math.PI * (d + 1) / 9), c, edge);
  }

  const ICE = ["#2a6ea8", "#3c8cc6", "#56aadc", "#78c6ec", "#a2def6", "#cbf0fd", "#ebfbff", "#ffffff"];
  function art(t) {
    const sweep = t * 3.4 - 14;
    const face = base => (x, y) => {
      const s = Math.abs(x + y * 0.7 - sweep);
      const boost = s < 3 ? 2 : s < 5 ? 1 : 0;
      return ICE[Math.min(7, base(x, y) + boost)];
    };
    part(() => {
      oval(35, 55, 25, 6, (x, y) => (y < 56 ? "#b4e2f8" : "#8cc8ec"));
      rect(13, 57, 7, 1, "#e4f8ff"); rect(49, 58, 5, 1, "#e4f8ff");
    }, "#3a6a98");
    part(() => {
      poly([[31, 10], [37, 10], [57, 20], [58, 23], [58, 45], [56, 48], [36, 59], [32, 59], [12, 48], [10, 45], [10, 23], [11, 20]], face(() => 3));
      poly([[34, 10], [57, 21], [34, 32], [11, 21]], face((x, y) => (x + y * 2 < 72 ? 6 : 5)));
      poly([[10, 22], [34, 33], [34, 59], [10, 47]], face((x, y) => (y + (x - 10) * -0.3 > 40 ? 3 : 4)));
      poly([[34, 33], [58, 22], [58, 47], [34, 59]], face((x, y) => (y + (x - 34) * 0.4 > 50 ? 1 : 2)));
    }, "#1c3c6c");
    // 内側の面（奥行き）
    part(() => {
      poly([[14, 28], [29, 35], [29, 52], [14, 45]], face((x, y) => (x - 14 + (y - 28) < 18 ? 5 : 4)));
      poly([[39, 36], [54, 29], [54, 44], [39, 52]], face((x, y) => (x - 39 + (44 - y) > 14 ? 3 : 2)));
      poly([[34, 14], [49, 21], [34, 28], [19, 21]], face(() => 6));
    }, null);
    part(() => {
      path([[34, 14], [34, 35]], ICE[5]);
      path([[34, 35], [13, 46]], ICE[6]);
      path([[34, 35], [55, 46]], ICE[4]);
      path([[11, 22], [34, 33], [57, 22]], W);
      path([[34, 34], [34, 57]], ICE[6]);
      path([[12, 20], [33, 11]], ICE[7]);
      path([[41, 51], [45, 46], [44, 41], [49, 37]], ICE[5]);
      path([[45, 46], [50, 45]], ICE[4]);
      rect(13, 27, 2, 11, W); rect(13, 41, 2, 2, W); rect(17, 30, 1, 4, W);
      path([[20, 20], [27, 16]], W); path([[24, 21], [28, 19]], W);
    }, null);
    for (const [x, y, r, k] of [[22, 44, 2, 0], [26, 39, 1, 7], [46, 35, 2, 3], [50, 41, 1, 11], [36, 21, 1, 5]]) {
      const up = Math.round(Math.sin((t + k) * Math.PI / 12));
      part(() => { oval(x, y + up, r, r, ICE[5]); px(x, y + up, ICE[3]); px(x - 1, y - r + up + 1, W); }, null);
    }
    // 冷気の粒
    for (let k = 0; k < 6; k++) {
      const q = ((t + k * 8) % 48) / 48;
      const x = [8, 16, 51, 59, 22, 46][k] + Math.round(Math.sin(q * 6 + k) * 2);
      const y = [36, 23, 21, 33, 19, 18][k] - q * 12;
      const r = q < 0.15 || q > 0.85 ? 0 : k % 2 ? 1 : 2;
      part(() => {
        for (let i = -r; i <= r; i++) { px(x + i, y, "#e8fbff"); px(x, y + i, "#e8fbff"); }
        if (r > 1) { px(x - 1, y - 1, "#a2def6"); px(x + 1, y - 1, "#a2def6"); px(x - 1, y + 1, "#a2def6"); px(x + 1, y + 1, "#a2def6"); }
      }, "#4a88bc");
    }
    twinkle(t, 14, 55, 22, 4, "#ffffff", "#2a6ea8");
    twinkle(t, 36, 14, 22, 4, "#ffffff", "#2a6ea8");
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mat_ice_cube_block_16bit;
},
function(){
const mat_star_dust_jar_16bit = (() => {
  // 星砂の小瓶　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#ffffff";
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function col(h) {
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
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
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
      if (w <= 1) { px(x, y, c); continue; }
      const sx = Math.round(x - (w - 1) / 2), sy = Math.round(y - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(sx + k, sy + j, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function area(x0, y0, x1, y1, shade) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) px(x, y, shade);
    }
  }
  function sparkle(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W, edge = K) {
    const d = (t - at + 48) % 48;
    if (d < 8) sparkle(x, y, r * Math.sin(Math.PI * (d + 1) / 9), c, edge);
  }

  const STARSAND = ["#a45c06", "#cf8408", "#f0ac14", "#ffce34", "#ffe876", "#fff8c4"];
  function star5(cx, cy, r, rot, c) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const an = rot - Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * 0.46 : r;
      p.push([cx + Math.cos(an) * k, cy + Math.sin(an) * k]);
    }
    poly(p, c);
  }
  function art(t) {
    const a = t * Math.PI / 24;
    part(() => {
      area(12, 18, 56, 60, (x, y) => {
        const dx = x - 34, dy = y - 41;
        const r = Math.hypot(dx, dy);
        if (r > 21.3) return null;
        const u = dx / 21, v = dy / 21;
        if (r > 19.2 || y > 58) return u + v < -0.4 ? "#d9f4ff" : u + v < 0.6 ? "#a6d6f0" : "#6a9cd0";
        const top = 34 + Math.round(Math.sin(x * 0.28 + 0.6) * 1.8 + dx * dx * 0.012 + Math.sin(x * 0.9) * 0.7);
        if (y < top) return u < -0.4 ? "#f4fbff" : u + v * 0.4 < 0.3 ? "#dcf0fc" : "#c0e0f6";
        const g = (x * 37 + y * 91 + (x * y) % 13 * 7) % 19;
        let i = y === top ? 4 : u * 0.8 + v < -0.1 ? 3 : u * 0.8 + v < 0.6 ? 2 : 1;
        if (g === 0 || g === 7) i += 1; else if (g === 3 || g === 11) i -= 1;
        if (g === 5 && (t + x * 3 + y * 5) % 24 < 6) i = 5;
        return STARSAND[Math.max(0, Math.min(5, i))];
      });
    }, "#2a2050");
    part(() => {
      for (const [x, y, k] of [[25, 45, 0], [42, 40, 12], [34, 52, 24], [45, 51, 36], [22, 52, 18]]) {
        const on = (t + k) % 24 < 12;
        star5(x, y, on ? 3.6 : 2.6, k * 0.07, on ? "#fff8c4" : "#ffe876");
      }
    }, "#b86c06");
    // 瓶の中を舞う光の粒
    part(() => {
      for (let k = 0; k < 5; k++) {
        const q = ((t + k * 10) % 48) / 48;
        const x = [24, 31, 37, 43, 28][k] + Math.sin(q * 8 + k) * 1.5, y = 34 - q * 12;
        px(x, y, "#f0a80c");
        if (q < 0.6) { px(x + 1, y, "#ffce34"); px(x, y - 1, "#ffce34"); }
      }
    }, null);
    part(() => {
      rect(27, 15, 15, 6, (x, y) => (x < 31 ? "#d9f4ff" : x < 38 ? "#b4e0f6" : "#82b6e0"));
      rect(24, 13, 21, 3, (x, y) => (y === 13 ? "#f0fbff" : x < 32 ? "#cdeefc" : x < 39 ? "#a6d6f0" : "#6a9cd0"));
    }, "#2a2050");
    part(() => {
      poly([[28, 4], [40, 4], [42, 6], [40, 12], [28, 12], [26, 6]], (x, y) => {
        if (y < 7) return x < 36 ? "#f6cf95" : "#e0ad6c";
        if ((x * 5 + y * 3) % 11 === 0) return "#7a4522";
        return x < 31 ? "#dca35e" : x < 37 ? "#bd7e42" : "#93592c";
      });
    });
    part(() => {
      rect(26, 17, 17, 2, (x, y) => (x % 3 ? "#e0527a" : "#a82c58"));
      oval(42, 18, 2, 2, "#ff7a9c");
      px(41, 17, "#ffc4d4");
    });
    const sway = Math.round(2 * Math.sin(a * 2));
    part(() => line(43, 19, 50 + sway, 24, "#e0527a"), "#6a1838");
    part(() => { star5(50 + sway, 29, 6, sway * 0.08, (x, y) => (x + y < 79 + sway ? "#ffe876" : "#f0ac14")); px(49 + sway, 27, W); px(49 + sway, 28, W); }, "#6a3408");
    part(() => {
      path([[18, 47], [16, 42], [16, 36], [19, 30], [23, 26]], W, 2);
      rect(19, 51, 2, 2, W); rect(49, 47, 1, 5, "#e8f8ff"); rect(46, 53, 2, 1, "#e8f8ff");
    }, null);
    twinkle(t, 0, 11, 17, 4, "#fff4a0", "#8a4a06");
    twinkle(t, 12, 58, 13, 4, "#fff4a0", "#8a4a06");
    twinkle(t, 24, 59, 49, 3, "#fff4a0", "#8a4a06");
    twinkle(t, 36, 9, 45, 3, "#fff4a0", "#8a4a06");
    twinkle(t, 6, 29, 40, 4, "#ffffff", "#cf8408");
    twinkle(t, 30, 40, 48, 4, "#ffffff", "#cf8408");
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mat_star_dust_jar_16bit;
},
function(){
const inst_grand_mini_piano_16bit = (() => {
  // 黒いミニピアノ　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#ffffff";
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function col(h) {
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
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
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
      if (w <= 1) { px(x, y, c); continue; }
      const sx = Math.round(x - (w - 1) / 2), sy = Math.round(y - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(sx + k, sy + j, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function sparkle(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W, edge = K) {
    const d = (t - at + 48) % 48;
    if (d < 8) sparkle(x, y, r * Math.sin(Math.PI * (d + 1) / 9), c, edge);
  }
  function note(x, y, c, edge = K) {
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = 0; i < 3; i++) { px(x + 1 + i, y + 4, c); px(x + i, y + 5, c); }
      for (let j = 0; j < 4; j++) px(x + 3, y + j, c);
      px(x + 4, y + 1, c); px(x + 5, y + 2, c);
    }, edge);
  }

  const LACQ = ["#0d0a14", "#191426", "#2a2342", "#443b64", "#7068a0", "#aaa4d6"];
  function art(t) {
    const glide = t * 2.6 - 8;
    // 開いた屋根
    part(() => {
      poly([[8, 31], [14, 24], [42, 8], [51, 6], [58, 9], [61, 16], [58, 24], [48, 31]], (x, y) => {
        const s = x * 0.55 + y;
        const m = Math.abs(x - y * 0.4 - glide);
        let i = s < 36 ? 3 : s < 52 ? 2 : 1;
        if (x + y * 1.7 > 52 && x + y * 1.7 < 58) i = 3;
        if (m < 2) i += 2; else if (m < 3.5) i += 1;
        return LACQ[Math.min(5, i)];
      });
      path([[9, 30], [15, 24], [42, 9], [51, 7], [57, 10], [60, 16]], LACQ[5]);
      path([[59, 17], [57, 23], [49, 29]], LACQ[3]);
    });
    // 内部の金色フレームと弦
    part(() => {
      poly([[9, 30], [50, 28], [58, 31], [55, 36], [11, 36]], (x, y) => (y < 31 ? "#8a5c14" : (x - y) % 3 === 0 ? "#ffe48a" : x < 34 ? "#d9a02c" : "#b07a1c"));
      rect(11, 34, 44, 1, "#7a1a28");
    });
    part(() => { line(47, 33, 52, 12, "#ffd66a"); line(48, 33, 53, 13, "#b47c1c"); });
    part(() => {
      poly([[7, 35], [56, 35], [61, 31], [61, 40], [55, 45], [7, 45]], (x, y) => (x > 55 ? LACQ[1] : y < 37 ? LACQ[3] : y < 41 ? LACQ[2] : LACQ[1]));
      rect(8, 35, 48, 1, LACQ[5]);
      rect(13, 38, 12, 1, LACQ[4]); rect(13, 39, 5, 1, LACQ[4]);
      rect(29, 39, 8, 2, "#e8b83c"); rect(29, 39, 8, 1, "#ffe48a");
    });
    // 鍵盤（波打つように沈む）
    const p1 = Math.floor(t / 4), p2 = (p1 + 6) % 12;
    const down = k => (k === p1 || k === p2 ? 1 : 0);
    part(() => {
      rect(8, 43, 46, 10, LACQ[1]);
      for (let k = 0; k < 11; k++) {
        const x = 9 + k * 4, d = down(k);
        rect(x, 44 + d, 3, 8, d ? "#8fdcff" : "#fffdf6");
        rect(x, 50 + d, 3, 2, d ? "#4aa8e8" : "#cfcbe4");
        px(x + 3, 44, "#6a6488"); rect(x + 3, 45, 1, 7, "#8a86a8");
      }
      for (const k of [0, 1, 3, 4, 5, 7, 8]) {
        const x = 11 + k * 4;
        rect(x, 44, 3, 5, LACQ[0]); rect(x, 44, 1, 4, LACQ[3]);
      }
    });
    part(() => {
      rect(6, 42, 2, 12, LACQ[3]); rect(54, 42, 3, 12, LACQ[2]); rect(54, 42, 3, 1, LACQ[5]);
      rect(6, 42, 2, 1, LACQ[5]); rect(8, 53, 46, 2, (x) => (x < 30 ? LACQ[3] : LACQ[2]));
    });
    part(() => { rect(57, 45, 3, 11, LACQ[2]); rect(57, 45, 1, 11, LACQ[3]); rect(57, 56, 3, 2, "#e8b83c"); });
    for (const x of [10, 49]) {
      part(() => {
        poly([[x - 1, 56], [x + 4, 56], [x + 3, 60], [x, 60]], (u) => (u < x + 1 ? LACQ[4] : LACQ[2]));
        rect(x, 61, 3, 2, "#e8b83c"); px(x, 61, "#fff0a8");
      });
    }
    part(() => {
      rect(28, 56, 2, 4, LACQ[3]); rect(34, 56, 2, 4, LACQ[2]); rect(26, 59, 12, 2, LACQ[3]);
      for (const x of [28, 31, 34]) { rect(x, 61, 2, 2, "#e8b83c"); px(x, 61, "#fff0a8"); }
    });
    // 立ちのぼる音の光
    const COL = ["#ffe45c", "#8fe6ff", "#ff9ec4"];
    for (let k = 0; k < 3; k++) {
      const d = (t + k * 16) % 48;
      const x = [17, 31, 9][k] + Math.sin(d * 0.25 + k) * 3, y = 25 - d * 0.5;
      if (d < 40) note(x, Math.max(4, y), COL[k]);
      else sparkle(x + 2, 7, (48 - d) / 3, COL[k]);
    }
    twinkle(t, 14, 55, 12, 3);
    twinkle(t, 38, 36, 20, 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return inst_grand_mini_piano_16bit;
},
function(){
const inst_electric_bass_red_16bit = (() => {
  // 赤いエレキベース　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#ffffff";
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function col(h) {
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
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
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
      if (w <= 1) { px(x, y, c); continue; }
      const sx = Math.round(x - (w - 1) / 2), sy = Math.round(y - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(sx + k, sy + j, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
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
  function sparkle(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W, edge = K) {
    const d = (t - at + 48) % 48;
    if (d < 8) sparkle(x, y, r * Math.sin(Math.PI * (d + 1) / 9), c, edge);
  }
  function note(x, y, c, edge = K) {
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = 0; i < 3; i++) { px(x + 1 + i, y + 4, c); px(x + i, y + 5, c); }
      for (let j = 0; j < 4; j++) px(x + 3, y + j, c);
      px(x + 4, y + 1, c); px(x + 5, y + 2, c);
    }, edge);
  }

  const S2 = 0.7071;
  const P = (u, v) => [12 + (u + v) * S2, 54 - (u - v) * S2];
  const Q = list => list.map(q => P(q[0], q[1]));
  const UV = (x, y) => [((x - 12) - (y - 54)) * S2, ((x - 12) + (y - 54)) * S2];
  const BODY = [[0, 0], [1, 7], [4, 12], [9, 13.5], [14, 10.5], [18, 8.5], [22, 11], [27, 12], [29, 9.5], [25, 7], [23, 3], [23, -3], [26, -7], [32, -10], [34, -13], [30, -14.5], [24, -12.5], [19, -10], [15, -10], [9, -14], [4, -12], [1, -7]].map(([u, v]) => [u, v * 1.17]);
  const REDS = ["#5e0818", "#8c0f1e", "#bc1a24", "#e2302c", "#ff5c44", "#ff9a7c"];
  function red(x, y) {
    const [u, v] = UV(x, y);
    const d = Math.hypot((u - 13) / 16, (v + 7) / 9);
    return d < 0.45 ? REDS[5] : d < 0.85 ? REDS[4] : v < 3 ? REDS[3] : v < 9 ? REDS[2] : REDS[1];
  }
  function art(t) {
    part(() => {
      poly(Q(BODY), REDS[1]);
      poly(Q(BODY.map(([u, v]) => [13 + (u - 13) * 0.86, v * 0.82])), red);
      path(Q([[5, -9.5], [9, -11.5], [14, -8.5], [19, -8.5], [26, -11], [30, -12.5]]), REDS[5]);
      path(Q([[3, 7], [6, 10], [10, 11]]), REDS[3]);
    });
    part(() => {
      poly(Q([[8, -7], [13, -8], [19, -6.5], [27, -9], [24, -4], [23, 4], [17, 7], [12, 7], [10, 5], [7, 4]]), (x, y) => {
        const v = UV(x, y)[1];
        return v < -3 ? "#ffffff" : v < 3 ? "#efedf8" : "#cbc8e0";
      });
      for (const [u, v] of [[9, -6], [22, 6], [15, 6]]) { const [x, y] = P(u, v); px(x, y, "#8a86a8"); }
    }, "#7a0c1c");
    part(() => {
      poly(Q([[22, -5], [54, -4.6], [54, 4.6], [22, 5]]), (x, y) => {
        const [u, v] = UV(x, y);
        if (v > 4) return "#a87038";
        if (v < -4) return "#f0c27a";
        if ((u - 24) % 5 < 1) return "#8a6450";
        return "#3a1c12";
      });
      for (const u of [31.5, 41.5, 49]) { const [x, y] = P(u, 0); rect(x - 1, y - 1, 2, 2, "#fff0c8"); }
    });
    part(() => {
      poly(Q([[53, -4.6], [56, -6.5], [63, -6.5], [66, -3.5], [65, 0], [59, 4.6], [53, 4.6]]), (x, y) => {
        const v = UV(x, y)[1];
        return v < -3 ? REDS[4] : v < 0 ? REDS[3] : REDS[2];
      });
      path(Q([[56, -5], [63, -5], [65, -3]]), REDS[5]);
    });
    part(() => {
      for (const u of [55, 58.5, 62]) {
        const [x, y] = P(u, -8.5);
        rect(x - 1, y - 1, 3, 3, "#c4c8dc"); px(x - 1, y - 1, W); px(x + 1, y + 1, "#6a6e8a");
      }
    });
    part(() => {
      for (const u of [9.5, 16.5]) {
        poly(Q([[u, -5], [u + 3.5, -5], [u + 3.5, 5], [u, 5]]), "#221a2e");
        for (let k = 0; k < 4; k++) { const [x, y] = P(u + 1.7, -3 + k * 2); px(x, y, "#d8dcee"); }
      }
      poly(Q([[3.5, -5], [6.5, -5], [6.5, 5], [3.5, 5]]), (x, y) => (UV(x, y)[1] < 0 ? "#eef0fc" : "#9a9eb8"));
    }, "#3a1420");
    for (const [u, v] of [[5, 9], [10, 10.5]]) {
      const [x, y] = P(u, v);
      part(() => oval(x, y, 1.6, 1.6, ball(x, y, 2.2, 2.2, ["#6a6e8a", "#a8acc4", "#dde0f0", "#ffffff"])), "#4a0814");
    }
    // 順に弾かれて震える4本の弦
    for (let k = 0; k < 4; k++) {
      const d = (t - k * 12 + 48) % 48;
      const amp = d < 12 ? 1.7 * (1 - d / 14) : 0;
      const sum = 61 + k * 3, v0 = (sum - 66) * S2;
      const from = Math.round(12 + (5 + v0) * S2), to = Math.round(12 + (56 + v0) * S2);
      for (let x = from; x <= to; x++) {
        const w = amp * Math.sin(Math.PI * (x - from) / (to - from)) * (d % 2 ? -1 : 1);
        px(x, sum - x + Math.round(w), amp > 0 ? "#ffe84a" : k % 2 ? "#a4a8c4" : "#d4d8ea");
      }
      px(to + 1, sum - to - 1, "#fffbe0");
    }
    // 低音の波と音符
    const beat = t % 12;
    part(() => {
      for (let n = 0; n < 2; n++) {
        const r = 5 + ((beat + n * 6) % 12) * 0.75;
        for (let an = 0.15; an < 1.4; an += 0.06) px(34 + Math.cos(an) * r * 1.3, 45 + Math.sin(an) * r, n ? "#ff9a5c" : "#ff6a48");
      }
    }, null);
    for (let k = 0; k < 2; k++) {
      const d = (t + k * 24) % 48;
      if (d < 38) note(9 + k * 10 + Math.sin(d * 0.3) * 2, 24 - d * 0.42 - k * 2, k ? "#ffd23c" : "#ff7a9c");
    }
    twinkle(t, 10, 15, 47, 4);
    twinkle(t, 34, 50, 17, 3, "#fff3a0");
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return inst_electric_bass_red_16bit;
},
function(){
const inst_acoustic_cello_16bit = (() => {
  // 小さなチェロ　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#ffffff";
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function col(h) {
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
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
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
      if (w <= 1) { px(x, y, c); continue; }
      const sx = Math.round(x - (w - 1) / 2), sy = Math.round(y - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(sx + k, sy + j, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function area(x0, y0, x1, y1, shade) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) px(x, y, shade);
    }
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
  function interp(table, y) {
    if (y < table[0][0] || y > table[table.length - 1][0]) return -1;
    for (let i = 1; i < table.length; i++) {
      const a = table[i - 1], b = table[i];
      if (y <= b[0]) return a[1] + (b[1] - a[1]) * (y - a[0]) / (b[0] - a[0] || 1);
    }
    return -1;
  }
  function sparkle(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W, edge = K) {
    const d = (t - at + 48) % 48;
    if (d < 8) sparkle(x, y, r * Math.sin(Math.PI * (d + 1) / 9), c, edge);
  }
  function note(x, y, c, edge = K) {
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = 0; i < 3; i++) { px(x + 1 + i, y + 4, c); px(x + i, y + 5, c); }
      for (let j = 0; j < 4; j++) px(x + 3, y + j, c);
      px(x + 4, y + 1, c); px(x + 5, y + 2, c);
    }, edge);
  }

  const CXC = 33;
  const FORM = [[23, 3], [24, 7], [26, 10], [29, 11.5], [32, 11.5], [35, 10.5], [36.4, 11.5], [37.4, 8.5], [39, 7.5], [41.6, 8], [43, 9.5], [44, 13], [46, 12.5], [49, 14.5], [53, 15.5], [56, 14.5], [58, 12], [60, 7], [60.6, 3]].map(([y, w]) => [y, w * 1.13]);
  const AMBER = ["#5a1e0a", "#86340e", "#ac4e14", "#cf701e", "#ea9532", "#ffbe5c", "#ffe0a0"];
  function art(t) {
    const a = t * Math.PI / 12;
    const off = Math.round(4 * Math.sin(a));
    part(() => {
      area(14, 23, 52, 61, (x, y) => {
        const h = interp(FORM, y), d = x - CXC;
        if (h < 0 || Math.abs(d) > h + 0.2) return null;
        const u = d / h;
        if (Math.abs(d) > h - 1 || y < 24 || y > 59) return u < -0.2 ? AMBER[4] : AMBER[1];
        if (Math.abs(d) > h - 2 || y === 25 || y === 58) return AMBER[0];
        const sheen = Math.hypot((x - 25) / 6, (y - 50) / 9);
        const sheen2 = Math.hypot((x - 26) / 4, (y - 29) / 5);
        let i = u < -0.35 ? 4 : u < 0.35 ? 3 : 2;
        if (sheen < 1 || sheen2 < 1) i += 1;
        if (sheen < 0.4 || sheen2 < 0.4) i += 1;
        if ((x * 3 + Math.round(Math.sin(y * 0.25 + x) * 1.5) + 60) % 7 === 0) i -= 1;
        if (y > 55) i -= 1;
        return AMBER[Math.max(1, Math.min(6, i))];
      });
    }, "#2a0e06");
    part(() => {
      for (const m of [1, -1]) {
        const x = d => CXC - m * d;
        path([[x(7), 40], [x(8), 41], [x(7), 44], [x(7), 47], [x(9), 50], [x(10), 49]], "#2a0e06");
        px(x(8), 40, "#2a0e06"); px(x(6), 44, "#2a0e06"); px(x(8), 45, "#2a0e06");
      }
    }, null);
    part(() => {
      rect(30, 14, 7, 12, (x) => (x < 32 ? AMBER[5] : x < 35 ? AMBER[3] : AMBER[1]));
    }, "#2a0e06");
    part(() => {
      rect(30, 9, 7, 8, (x) => (x < 32 ? AMBER[4] : x < 35 ? AMBER[3] : AMBER[1]));
      rect(32, 10, 3, 6, AMBER[0]);
    }, "#2a0e06");
    part(() => {
      for (const [x, y, m] of [[29, 11, -1], [29, 15, -1], [37, 12, 1], [37, 16, 1]]) {
        rect(m < 0 ? x - 2 : x, y, 3, 1, "#6a4a48");
        oval(x + m * 4, y, 1.6, 1.2, "#3a2430");
        px(x + m * 4 - 1, y - 1, "#9a7a8a");
      }
    }, "#1c0a10");
    part(() => {
      oval(33, 8, 4, 4, ball(32, 7, 5.5, 5.5, [AMBER[1], AMBER[2], AMBER[4], AMBER[5]]));
      path([[35, 8], [34, 6], [32, 6], [31, 8], [32, 10], [34, 9], [33, 8]], AMBER[0]);
      px(30, 6, AMBER[6]); px(31, 5, AMBER[6]);
    }, "#2a0e06");
    part(() => {
      poly([[31, 16], [35, 16], [36, 42], [30, 42]], (x) => (x < 32 ? "#4a3446" : x < 34 ? "#2e1e2e" : "#1c101e"));
      rect(31, 15, 5, 1, "#f4e4c0");
    }, null);
    part(() => { rect(27, 46, 13, 2, "#f0cc88"); rect(27, 47, 13, 1, "#b8843c"); px(27, 48, "#b8843c"); px(39, 48, "#b8843c"); }, "#2a0e06");
    part(() => {
      poly([[29, 50], [37, 50], [35, 56], [31, 56]], (x) => (x < 32 ? "#4a3446" : "#241426"));
      rect(30, 51, 7, 1, "#d8c8a0");
      line(33, 57, 33, 59, "#241426");
    }, null);
    part(() => { line(33, 61, 33, 61, "#d8dcee", 2); });
    // 弓で震える弦
    part(() => {
      for (const x of [31, 33, 35]) {
        for (let y = 16; y <= 49; y++) {
          const wob = y > 27 && y < 45 && x === 31 + (Math.floor(t / 4) % 3) * 2 ? ((y + t) % 4 < 2 ? 0 : 1) : 0;
          px(x + wob, y, y > 42 ? "#fff8e4" : "#d9cce0");
        }
      }
    }, null);
    const bow = x => 43 - (x - 33) * 0.24;
    part(() => { for (let x = 10; x <= 56; x++) px(x + off, bow(x) - 2, "#d0702c"); }, "#2a0e06");
    part(() => { for (let x = 10; x <= 54; x++) px(x + off, bow(x), "#fff4d8"); }, null);
    part(() => {
      rect(9 + off, bow(10) - 2, 2, 4, "#a8461c");
      rect(53 + off, bow(54) - 1, 4, 3, "#3a2a44"); px(54 + off, bow(54), "#eef0fc");
      rect(57 + off, bow(57) - 2, 2, 2, "#d8dcee");
    }, "#2a0e06");
    for (let k = 0; k < 2; k++) {
      const d = (t + k * 24) % 48;
      const x = [50, 11][k] + Math.sin(d * 0.28 + k) * 2.5, y = [28, 30][k] - d * 0.52;
      if (d < 40) note(x, Math.max(4, y), ["#ffb43c", "#5cc8f0"][k]);
      else sparkle(x + 3, Math.max(8, y + 3), (48 - d) / 3, "#fff3a0");
    }
    twinkle(t, 8, 25, 51, 4, "#fff4c0");
    twinkle(t, 30, 52, 55, 3, "#fff4c0");
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return inst_acoustic_cello_16bit;
},
function(){
const inst_clarinet_black_16bit = (() => {
  // 黒いクラリネット　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#ffffff";
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function col(h) {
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
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function area(x0, y0, x1, y1, shade) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) px(x, y, shade);
    }
  }
  function interp(table, y) {
    if (y < table[0][0] || y > table[table.length - 1][0]) return -1;
    for (let i = 1; i < table.length; i++) {
      const a = table[i - 1], b = table[i];
      if (y <= b[0]) return a[1] + (b[1] - a[1]) * (y - a[0]) / (b[0] - a[0] || 1);
    }
    return -1;
  }
  function sparkle(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W, edge = K) {
    const d = (t - at + 48) % 48;
    if (d < 8) sparkle(x, y, r * Math.sin(Math.PI * (d + 1) / 9), c, edge);
  }
  function note(x, y, c, edge = K) {
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = 0; i < 3; i++) { px(x + 1 + i, y + 4, c); px(x + i, y + 5, c); }
      for (let j = 0; j < 4; j++) px(x + 3, y + j, c);
      px(x + 4, y + 1, c); px(x + 5, y + 2, c);
    }, edge);
  }

  const R2 = 0.7071;
  const AT = (u, v) => [12.5 + (u + v) * R2, 54.5 - (u - v) * R2];
  const WIDTH = [[0, 10], [2, 8.8], [5, 7], [9, 5.8], [13, 5.2], [53.5, 5.2], [54.5, 6], [60.5, 6], [61.5, 4.8], [69, 2]];
  const EBONY = ["#0c0913", "#181320", "#272237", "#3d3756", "#635b88", "#9d96c4", "#dcd8f2"];
  const SILVER = ["#565a74", "#868ba6", "#b9bed6", "#e4e7f6", "#ffffff"];
  function art(t) {
    const g = t * 2 - 12;
    part(() => {
      area(3, 3, 64, 64, (x, y) => {
        const u = ((x - 12.5) - (y - 54.5)) * R2, v = ((x - 12.5) + (y - 54.5)) * R2;
        const h = interp(WIDTH, u);
        if (h < 0 || Math.abs(v) > h + 0.2) return null;
        const n = v / h;
        const m = Math.abs(u - g);
        const boost = m < 2.5 ? 2 : m < 5 ? 1 : 0;
        const ring = u < 2.4 || (u > 12.5 && u < 15) || (u > 34 && u < 36.5) || (u > 53.6 && u < 55.8) || (u > 59.4 && u < 61.4) || (u > 62.6 && u < 65);
        if (ring) {
          const i = n < -0.55 ? 3 : n < -0.2 ? 4 : n < 0.3 ? 2 : n < 0.7 ? 1 : 0;
          return SILVER[Math.min(4, i + (boost > 1 ? 1 : 0))];
        }
        if (u > 61.4 && n > 0.35) return n > 0.7 ? "#b48440" : "#ecc676";
        let i = n < -0.75 ? 3 : n < -0.4 ? 5 : n < -0.05 ? 3 : n < 0.4 ? 2 : n < 0.75 ? 1 : 2;
        return EBONY[Math.min(6, i + boost)];
      });
    });
    // 銀色のキー
    part(() => {
      for (let u = 17; u <= 52; u += 0.5) {
        const [x, y] = AT(u, 3.4);
        if (u < 33 || u > 37) px(x, y, Math.abs(u - g) < 4 ? W : "#787c9a");
      }
    }, null);
    part(() => {
      for (const u of [18.5, 24.5, 30, 40.5, 46, 51]) {
        const [x, y] = AT(u, 0.6), lit = Math.abs(u - g) < 4;
        rect(x - 1, y - 1, 3, 3, lit ? W : "#c9cde2");
        px(x - 1, y - 1, W); px(x + 1, y + 1, "#6a6e8a");
      }
    }, "#0c0913");
    part(() => {
      for (const u of [27, 43]) {
        const [x, y] = AT(u, -6.6);
        rect(x - 1, y - 1, 3, 2, Math.abs(u - g) < 4 ? W : "#d4d8ea"); px(x + 1, y, "#868ba6");
      }
    });
    part(() => {
      for (let v = -7; v <= 7; v += 0.5) { const [x, y] = AT(-0.3 - (1 - (v / 7) ** 2) * 1.2, v); px(x, y, "#2a2238"); }
    }, null);
    if (g > 2 && g < 60) {
      const [x, y] = AT(g, -4.5);
      sparkle(x, y, 3);
    }
    for (let k = 0; k < 3; k++) {
      const d = (t + k * 16) % 48;
      const x = [9, 22, 45][k] + Math.sin(d * 0.28 + k) * 2.5, y = [28, 20, 55][k] - d * [0.46, 0.34, 0.25][k];
      if (d < 40) note(x, Math.max(4, y), ["#ff7a9c", "#5cc8f0", "#ffc23c"][k]);
      else sparkle(x + 3, Math.max(6, y + 3), (48 - d) / 3, "#fff3a0");
    }
    twinkle(t, 20, 55, 38, 3, "#fff3a0");
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return inst_clarinet_black_16bit;
},
function(){
const inst_brass_trombone_16bit = (() => {
  // 金のトロンボーン　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#ffffff";
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function col(h) {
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
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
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
  function area(x0, y0, x1, y1, shade) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) px(x, y, shade);
    }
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
  function sparkle(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W, edge = K) {
    const d = (t - at + 48) % 48;
    if (d < 8) sparkle(x, y, r * Math.sin(Math.PI * (d + 1) / 9), c, edge);
  }
  function note(x, y, c, edge = K) {
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = 0; i < 3; i++) { px(x + 1 + i, y + 4, c); px(x + i, y + 5, c); }
      for (let j = 0; j < 4; j++) px(x + 3, y + j, c);
      px(x + 4, y + 1, c); px(x + 5, y + 2, c);
    }, edge);
  }

  const GOLD = ["#74390a", "#a96609", "#d99613", "#fcc42c", "#ffe16c", "#fff8d0"];
  // 横向きの管（上が明るい）
  function pipe(x0, x1, y, th, glint) {
    const tone = th >= 4 ? [4, 5, 3, 1] : [5, 3, 1];
    for (let j = 0; j < th; j++) {
      for (let x = x0; x <= x1; x++) px(x, y + j, GOLD[Math.abs(x - glint) < 2 ? Math.min(5, tone[j] + 2) : tone[j]]);
    }
  }
  // U字の曲がり管
  function bend(cx, cy, ro, ri, side) {
    area(cx - ro - 1, cy - ro - 1, cx + ro + 1, cy + ro + 1, (x, y) => {
      const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy);
      if (dx * side < 0 || r > ro + 0.3 || r < ri - 0.3) return null;
      const m = (r - ri) / (ro - ri);
      const top = dy < 0 ? m : 1 - m;
      return GOLD[top > 0.75 ? 4 : top > 0.4 ? 3 : 1];
    });
  }
  function art(t) {
    const ext = Math.round(3.5 - 3.5 * Math.cos(t * Math.PI / 12));
    const glint = (t % 24) * 3.5 - 6;
    // ベル側の管
    part(() => {
      pipe(14, 39, 19, 4, glint);
      pipe(14, 31, 33, 4, glint);
      bend(14, 27.5, 8.5, 4.5, -1);
      rect(23, 36, 4, 18, (x) => GOLD[x < 24 ? 4 : x < 26 ? 3 : 1]);
    });
    part(() => { rect(22, 23, 2, 10, (x) => (x < 23 ? GOLD[4] : GOLD[2])); oval(23, 28, 2, 2, ball(23, 28, 3, 3, [GOLD[1], GOLD[3], GOLD[4], GOLD[5]])); });
    part(() => {
      area(36, 7, 56, 36, (x, y) => {
        const h = 2 + 11.5 * Math.pow((x - 36) / 20, 2.6), dy = y - 21;
        if (Math.abs(dy) > h + 0.2) return null;
        const n = dy / h;
        let i = n < -0.7 ? 4 : n < -0.4 ? 5 : n < 0 ? 3 : n < 0.5 ? 2 : n < 0.8 ? 1 : 2;
        if (Math.abs(x - glint) < 2) i += 2;
        return GOLD[Math.min(5, i)];
      });
    });
    part(() => {
      oval(56, 21, 4, 13.5, (x, y) => (x + y * 0.3 < 61 ? GOLD[5] : GOLD[3]));
      oval(56, 21, 2.4, 11, (x, y) => (y < 16 ? GOLD[0] : y < 24 ? GOLD[1] : y < 29 ? GOLD[2] : GOLD[3]));
      oval(55, 19, 1, 3, "#5a2a08");
    });
    // 伸び縮みするU字スライド
    part(() => {
      pipe(12, 44, 42, 3, glint);
      pipe(23, 44, 52, 3, glint);
    });
    part(() => {
      pipe(28 + ext, 47 + ext, 41, 4, glint);
      pipe(28 + ext, 47 + ext, 51, 4, glint);
      bend(47 + ext, 47.5, 7, 3, 1);
    });
    part(() => {
      rect(32 + ext, 45, 3, 6, (x) => GOLD[x === 32 + ext ? 5 : x === 33 + ext ? 3 : 1]);
      rect(28 + ext, 41, 2, 4, GOLD[4]); rect(28 + ext, 51, 2, 4, GOLD[4]);
      rect(54 + ext, 46, 2, 3, "#fffbe8");
    });
    part(() => {
      poly([[5, 39], [7, 39], [10, 42], [13, 42], [13, 44], [10, 44], [7, 47], [5, 47]], (x, y) => (y < 41 ? "#ffffff" : y < 44 ? "#d4d8ea" : "#868ba6"));
    });
    // ベルから飛び出す音符
    for (let k = 0; k < 3; k++) {
      const d = (t + k * 16) % 48;
      const x = 41 - d * 0.85, y = 8 - Math.sin(d * 0.28) * 3;
      if (d < 36) note(Math.max(6, x), Math.max(4, y), ["#ffb01f", "#ff6a8c", "#4ab8ec"][k]);
    }
    twinkle(t, 4, 53, 10, 4);
    twinkle(t, 20, 10, 24, 3);
    twinkle(t, 34, 43, 19, 4);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return inst_brass_trombone_16bit;
},
function(){
const inst_wood_bongo_16bit = (() => {
  // 木製ボンゴ太鼓　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#ffffff";
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function col(h) {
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
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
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
      if (w <= 1) { px(x, y, c); continue; }
      const sx = Math.round(x - (w - 1) / 2), sy = Math.round(y - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(sx + k, sy + j, c);
    }
  }
  function sparkle(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W, edge = K) {
    const d = (t - at + 48) % 48;
    if (d < 8) sparkle(x, y, r * Math.sin(Math.PI * (d + 1) / 9), c, edge);
  }
  function note(x, y, c, edge = K) {
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = 0; i < 3; i++) { px(x + 1 + i, y + 4, c); px(x + i, y + 5, c); }
      for (let j = 0; j < 4; j++) px(x + 3, y + j, c);
      px(x + 4, y + 1, c); px(x + 5, y + 2, c);
    }, edge);
  }

  const TEAK = ["#4a1c0a", "#74300e", "#a04c18", "#c97128", "#eb9c44", "#ffc976"];
  const CHROME = ["#5c607a", "#9094ae", "#c6cade", "#f2f4ff"];
  function drum(cx, top, rx, ry, h, bx, hit) {
    const shell = (x, y) => {
      const k = Math.max(0, Math.min(1, (y - top) / h));
      const half = rx + (bx - rx) * k * k + Math.sin(k * Math.PI) * 0.8;
      const u = Math.max(-1, Math.min(1, (x - cx) / half));
      const stave = Math.floor((Math.asin(u) + 1.6) / 0.46);
      const next = Math.floor((Math.asin(Math.max(-1, Math.min(1, (x + 1 - cx) / half))) + 1.6) / 0.46);
      let i = u < -0.75 ? 2 : u < -0.3 ? 4 : u < 0.2 ? 3 : u < 0.65 ? 2 : 1;
      if (stave !== next) i -= 1;
      else if ((y + stave * 5) % 9 === 0) i -= 1;
      return TEAK[Math.max(0, i)];
    };
    part(() => {
      oval(cx, top + h, bx, 3, shell);
      for (let y = top; y <= top + h; y++) {
        const k = (y - top) / h, half = rx + (bx - rx) * k * k + Math.sin(k * Math.PI) * 0.8;
        for (let x = Math.ceil(cx - half); x <= cx + half; x++) px(x, y, shell);
      }
    }, "#2c1008");
    // 胴の下側の金属帯と締め金
    part(() => {
      for (let x = Math.ceil(cx - bx - 1); x <= cx + bx + 1; x++) {
        const u = (x - cx) / (bx + 1.4), y = top + h - 7 + Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * 2.5);
        px(x, y, CHROME[u < -0.4 ? 3 : u < 0.4 ? 2 : 1]); px(x, y + 1, CHROME[u < 0.3 ? 1 : 0]);
      }
      for (const u of [-0.72, 0, 0.72]) {
        const x = Math.round(cx + u * rx * 0.94), y = top + Math.round(Math.sqrt(1 - u * u) * ry);
        line(x, y + 3, x, top + h - 5, CHROME[u < 0 ? 3 : 1]);
        rect(x - 1, top + h - 5, 3, 3, CHROME[2]); px(x - 1, top + h - 5, CHROME[3]);
      }
    }, "#2c1008");
    part(() => {
      oval(cx, top + 3, rx + 1, ry, (x) => CHROME[x < cx - rx * 0.4 ? 2 : x < cx + rx * 0.4 ? 1 : 0]);
      oval(cx, top, rx + 1, ry, (x, y) => CHROME[x - cx + (y - top) * 2 < -4 ? 3 : x - cx + (y - top) * 2 < 8 ? 2 : 1]);
    }, "#2c1008");
    part(() => {
      oval(cx, top, rx - 2, ry - 1.6, (x, y) => {
        const u = (x - cx) / (rx - 2), v = (y - top - hit) / (ry - 1.6);
        const r = Math.hypot(u, v);
        if (hit > 0 && r < 0.34) return "#c49a62";
        if (hit > 0 && r < 0.62) return "#fff8e4";
        if (r < 0.42) return "#e2c290";
        return u + v < -0.5 ? "#fff8e4" : u + v < 0.55 ? "#f6e2b8" : "#dcc08c";
      });
    }, "#6a4a38");
  }
  function art(t) {
    const d = t % 12, small = Math.floor(t / 12) % 2 === 0;
    const pop = [2, 2, -2, -2, -1, 0, 0, 0, 0, 0, 0, 0][d];
    const press = d < 2 ? 1 : 0;
    part(() => {
      rect(27, 36, 10, 10, (x, y) => (y < 38 ? TEAK[4] : y < 43 ? TEAK[2] : TEAK[1]));
      rect(30, 39, 2, 2, CHROME[3]); rect(33, 42, 2, 2, CHROME[2]);
    }, "#2c1008");
    drum(18, 30 + (small ? pop : 0), 11, 6, 23, 9, small ? press : 0);
    drum(47, 29 + (small ? 0 : pop), 14, 7, 27, 11.5, small ? 0 : press);
    // 打面から広がる音波
    if (d < 10) {
      const cx = small ? 18 : 47, cy = small ? 30 : 29;
      for (let n = 0; n < 2; n++) {
        const r = 8 + d * 1.25 - n * 4;
        if (r < 7) continue;
        part(() => {
          for (let an = -2.35; an <= -0.79; an += 0.05) {
            const x = cx + Math.cos(an) * r * 1.05, y = cy + Math.sin(an) * r;
            px(x, y, n ? "#ffcf4a" : "#ff7a3c");
          }
        }, null);
      }
    }
    const q = d / 12;
    if (d < 10) note(small ? 31 - q * 4 : 30 + q * 3, 18 - q * 13, small ? "#ff6a8c" : "#4ab8ec");
    twinkle(t, 3, 9, 14, 3, "#fff3a0");
    twinkle(t, 15, 58, 13, 3, "#fff3a0");
    twinkle(t, 27, 8, 20, 3, "#fff3a0");
    twinkle(t, 39, 57, 10, 3, "#fff3a0");
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return inst_wood_bongo_16bit;
},
function(){
const inst_bell_glockenspiel_16bit = (() => {
  // 銀の鉄琴　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#ffffff";
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function col(h) {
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
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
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
      if (w <= 1) { px(x, y, c); continue; }
      const sx = Math.round(x - (w - 1) / 2), sy = Math.round(y - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(sx + k, sy + j, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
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
  function sparkle(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W, edge = K) {
    const d = (t - at + 48) % 48;
    if (d < 8) sparkle(x, y, r * Math.sin(Math.PI * (d + 1) / 9), c, edge);
  }
  function note(x, y, c, edge = K) {
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = 0; i < 3; i++) { px(x + 1 + i, y + 4, c); px(x + i, y + 5, c); }
      for (let j = 0; j < 4; j++) px(x + 3, y + j, c);
      px(x + 4, y + 1, c); px(x + 5, y + 2, c);
    }, edge);
  }

  const BLUE = ["#102866", "#1a3f96", "#285cc4", "#3f7ee6", "#6ea8fa", "#b4d8ff"];
  function art(t) {
    const active = t < 40 ? Math.floor(t / 5) : -1, d = t % 5;
    part(() => {
      poly([[5, 13], [62, 21], [62, 47], [5, 54]], (x, y) => (x > 59 ? BLUE[1] : BLUE[3]));
      poly([[5, 54], [62, 47], [62, 50], [5, 58]], (x) => (x < 30 ? BLUE[1] : BLUE[0]));
    });
    part(() => {
      poly([[8, 17], [59, 24], [59, 44], [8, 50]], (x, y) => (y < 20 + (x - 8) * 0.14 ? BLUE[0] : BLUE[1]));
      path([[6, 14], [61, 22]], BLUE[5]);
      path([[6, 15], [6, 52]], BLUE[4]);
      path([[8, 51], [59, 45]], BLUE[4]);
      path([[6, 53], [61, 47]], BLUE[5]);
      // 支えのレール
      path([[8, 24], [59, 29]], "#d9c49a", 2);
      path([[8, 44], [59, 39]], "#d9c49a", 2);
    }, null);
    for (let k = 0; k < 8; k++) {
      const x = 9 + k * 6, half = 16.5 - k * 1.25;
      const on = k === active;
      const lift = on && d < 3 ? 2 : 0;
      const y0 = Math.round(34.3 - half) - lift, y1 = Math.round(34.3 + half) - lift;
      const pal = on ? ["#ffffff", "#fff6b4", "#ffd75c", "#c99a2c"] : ["#ffffff", "#e0e6f6", "#b4bdd8", "#7c85a8"];
      const sheen = (t * 2 - k * 7 + 96) % 48;
      part(() => {
        for (let y = y0; y <= y1; y++) {
          for (let i = 0; i < 5; i++) {
            if ((y === y0 || y === y1) && (i === 0 || i === 4)) continue;
            let c = i === 0 ? 1 : i === 1 ? 0 : i === 2 ? 1 : i === 3 ? 2 : 3;
            if (Math.abs(y - y0 - sheen - i) < 2) c = 0;
            px(x + i, y, pal[c]);
          }
        }
        for (const y of [y0 + 3, y1 - 4]) { rect(x + 1, y, 2, 2, pal[3]); px(x + 1, y, pal[0]); }
      }, "#14204a");
      if (on) sparkle(x + 2, y0, [2, 4, 3, 2, 1][d], W, "#c98a14");
    }
    // 二本の丸玉バチ
    const b1 = t % 12 < 4 ? [1, 2, 2, 1][t % 12] : 0, b2 = (t + 6) % 12 < 4 ? [1, 2, 2, 1][(t + 6) % 12] : 0;
    const RUBY = ["#8c0f24", "#d02438", "#ff5a5c", "#ffc4c0"];
    for (const [sx, sy, hx, hy] of [[7, 62, 28, 57 - b1], [61, 53, 45, 59 - b2]]) {
      part(() => {
        line(sx, sy - 1, hx, hy - 1, "#f6d296");
        line(sx, sy, hx, hy, "#c08c48");
      });
      part(() => { oval(hx, hy, 3.4, 3.4, ball(hx, hy, 4, 4, RUBY)); px(hx - 1, hy - 2, W); }, "#3a0814");
    }
    // 音の粒
    if (active >= 0) {
      const x = 9 + active * 6;
      note(Math.min(55, x), Math.max(4, 7 + active - d), ["#ff6a8c", "#ffb01f", "#4ab8ec", "#52c86a"][active % 4]);
    } else {
      twinkle(t, 40, 14, 10, 4, "#fff3a0");
      twinkle(t, 41, 40, 11, 3, "#fff3a0");
      twinkle(t, 42, 55, 13, 4, "#fff3a0");
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return inst_bell_glockenspiel_16bit;
},
function(){
const inst_music_stand_sheet_16bit = (() => {
  // 譜面台と楽譜　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#ffffff";
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function col(h) {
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
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別の層に描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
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
      if (w <= 1) { px(x, y, c); continue; }
      const sx = Math.round(x - (w - 1) / 2), sy = Math.round(y - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(sx + k, sy + j, c);
    }
  }
  function sparkle(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W, edge = K) {
    const d = (t - at + 48) % 48;
    if (d < 8) sparkle(x, y, r * Math.sin(Math.PI * (d + 1) / 9), c, edge);
  }
  function note(x, y, c, edge = K) {
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = 0; i < 3; i++) { px(x + 1 + i, y + 4, c); px(x + i, y + 5, c); }
      for (let j = 0; j < 4; j++) px(x + 3, y + j, c);
      px(x + 4, y + 1, c); px(x + 5, y + 2, c);
    }, edge);
  }

  const BLK = ["#100c18", "#1e192c", "#332d4a", "#544c74", "#8a82b0"];
  const TUNE = [
    [[17, 21], [22, 19], [27, 22]], [[16, 28], [21, 27], [26, 29]], [[18, 33], [23, 35], [28, 32]],
    [[40, 20], [45, 22], [50, 18]], [[39, 29], [44, 26], [49, 28]], [[41, 34], [46, 32], [51, 34]]
  ];
  function art(t) {
    const a = t * Math.PI / 12;
    // 三脚
    part(() => {
      line(34, 51, 19, 61, BLK[3], 2);
      line(34, 51, 49, 61, BLK[2], 2);
      line(34, 53, 34, 61, BLK[2], 2);
    });
    part(() => { for (const x of [18, 33, 49]) { rect(x, 61, 3, 2, BLK[1]); px(x, 61, BLK[4]); } });
    part(() => {
      rect(33, 40, 3, 13, (x) => (x === 33 ? "#b9bed6" : x === 34 ? "#6a6e8a" : BLK[2]));
    });
    part(() => { rect(31, 47, 7, 3, (x, y) => (x < 33 ? "#eef0fc" : x < 36 ? "#a9aec8" : "#6a6e8a")); rect(38, 48, 3, 2, BLK[3]); });
    // 背板
    part(() => {
      poly([[8, 15], [60, 15], [58, 39], [10, 39]], (x, y) => (x + y * 0.6 < 30 ? BLK[3] : x > 54 ? BLK[1] : BLK[2]));
      rect(9, 15, 51, 1, BLK[4]);
    });
    // 開いた楽譜
    const curl = [2.5 + 2.5 * Math.sin(a), 1.8 + 1.8 * Math.sin(a - 2.2)];
    for (const side of [1, 0]) {
      const x0 = side ? 35 : 11, x1 = side ? 57 : 33;
      const top = x => 14 - 3.4 * Math.sin(Math.PI * (x - x0) / (x1 - x0) * 0.9 + (side ? 0.25 : 0.06));
      const c = curl[side ? 0 : 1];
      const edge = x => (side ? x1 - x : x - x0);
      part(() => {
        for (let x = x0; x <= x1; x++) {
          const y0 = Math.round(top(x) + Math.max(0, c + 1 - edge(x)));
          for (let y = y0; y <= 37; y++) {
            const gutter = side ? x - x0 : x1 - x;
            px(x, y, gutter < 2 ? "#cdc8e2" : gutter < 4 ? "#eae7f4" : y > 35 ? "#dcd8ec" : "#fffdf6");
          }
        }
      }, "#3a3058");
      part(() => {
        for (const y of [19, 27, 33]) {
          for (let x = x0 + 2; x <= x1 - 2; x++) { px(x, y - 1, "#b9b4d0"); px(x, y + 1, "#b9b4d0"); }
        }
        // 音部記号
        for (const y of [19, 27, 33]) {
          const x = x0 + 3;
          for (const [dx, dy] of [[0, -3], [1, -2], [0, -1], [-1, 0], [-1, 1], [0, 2], [1, 1], [0, 0], [0, 1], [0, 3]]) px(x + dx, y + dy, "#3a3058");
        }
      }, null);
      part(() => {
        poly([[side ? x1 - c - 1 : x0 + c + 1, top(side ? x1 - c : x0 + c)], [side ? x1 : x0, top(side ? x1 : x0) + c + 2], [side ? x1 - c : x0 + c, top(side ? x1 - c : x0 + c) + c + 1]], "#d4d0ea");
      }, "#6a6090");
    }
    // 順に光る音符
    const lit = Math.floor(t / 8);
    for (let g = 0; g < 6; g++) {
      TUNE[g].forEach(([x, y], i) => {
        const on = g === lit && Math.floor((t % 8) / 3) >= i;
        if (on) part(() => { rect(x - 2, y - 1, 4, 3, "#ffe45c"); rect(x - 1, y - 2, 2, 5, "#ffe45c"); }, null);
        part(() => {
          const c = on ? "#d8500c" : "#251c40";
          rect(x - 1, y, 2, 2, c);
          for (let j = 1; j <= 4; j++) px(x, y - j, c);
          if (i === 1) { px(x + 1, y - 4, c); px(x + 2, y - 3, c); }
        }, null);
      });
    }
    // 受け台
    part(() => {
      rect(8, 38, 53, 4, (x, y) => (y === 38 ? BLK[4] : y === 39 ? BLK[3] : y === 40 ? BLK[2] : BLK[1]));
      rect(10, 39, 10, 1, "#c4bfe4");
    });
    for (let k = 0; k < 2; k++) {
      const d = (t + k * 24) % 48;
      const x = (k ? 44 : 17) + Math.sin(d * 0.25 + k) * 4, y = 8 - Math.sin(Math.PI * d / 48) * 4;
      if (d > 4 && d < 42) note(x, y, k ? "#ff7a9c" : "#ffc23c");
    }
    twinkle(t, 4, 57, 45, 3, "#fff3a0");
    twinkle(t, 28, 12, 48, 3, "#fff3a0");
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return inst_music_stand_sheet_16bit;
}
]);
