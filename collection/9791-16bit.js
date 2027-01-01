window.pixelBatch("9791-16bit",[
function(){
const ui_close_circle_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), warped = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd";
  let cur = main;

  function col(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = c === "none" ? 0 : col(c);
  }
  function area(x0, y0, x1, y1, inside, c) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) if (inside(x, y)) px(x, y, c);
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2 <= 1, c);
  }
  function rrect(x, y, w, h, r, c) {
    const x1 = x + w - 1, y1 = y + h - 1;
    area(x, y, x1, y1, (i, j) => {
      const dx = Math.max(x + r - i, 0, i - x1 + r), dy = Math.max(y + r - j, 0, j - y1 + r);
      return i >= x && i <= x1 && j >= y && j <= y1 && dx * dx + dy * dy <= r * r + r * 0.6;
    }, c);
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
  function segDist(x, y, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(x - x0 - t * dx, y - y0 - t * dy);
  }
  function cap(x0, y0, x1, y1, r, c) {
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r,
      (x, y) => segDist(x, y, x0, y0, x1, y1) <= r + 0.2, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function part(draw, edge = K, map) {
    temp.fill(0); cur = temp; draw(); cur = main;
    let src = temp;
    if (map) {
      warped.fill(0);
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const s = map(x, y), sx = Math.round(s[0]), sy = Math.round(s[1]);
          if (sx >= 0 && sy >= 0 && sx < N && sy < N) warped[y * N + x] = temp[sy * N + sx];
        }
      }
      src = warped;
    }
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (src[i]) main[i] = src[i];
        else if (e && (src[i - 1] || src[i + 1] || src[i - N] || src[i + N])) main[i] = e;
      }
    }
  }
  function seal() {
    temp.set(main);
    const k = col(K);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = k;
      }
    }
  }
  function under(draw) {
    temp.fill(0); cur = temp; draw(); cur = main;
    for (let i = 0; i < N * N; i++) if (!main[i] && temp[i]) main[i] = temp[i];
  }
  function recolor(test, swap) {
    const m = new Map();
    for (const k in swap) m.set(col(k), col(swap[k]));
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const v = m.get(main[y * N + x]);
        if (v !== undefined && test(x, y)) main[y * N + x] = v;
      }
    }
  }
  function star(x, y, r, tint = "#ffe45c") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) < r - 1 ? W : tint;
        px(x + i, y, c); px(x, y + i, c);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function twinkle(t, at, x, y, tint) {
    const d = (t - at + 48) % 48;
    if (d < 10) star(x, y, [1, 2, 3, 4, 4, 3, 3, 2, 1, 1][d], tint);
  }
  function wave(t, cycles, ph = 0) {
    return Math.sin(t * cycles * Math.PI / 24 + ph);
  }

  const art = function (t) {
    const k = t % 24;
    const s = [1, 1, 1, 1, 1, 1, 0.93, 0.9, 1.03, 1.11, 1.12, 1.08, 1.02, 0.97, 0.99, 1.01][k] || 1;
    const sx = s < 1 ? 2 - s : s, sy = s;
    const map = (x, y) => [34 + (x - 34) / sx, 34 + (y - 34) / sy];
    part(() => {
      oval(34, 34, 23, 23, ball(34, 34, 25, 25, ["#6e0a24", "#9c1230", "#c31c36", "#d92a3c"]));
      oval(34, 33, 20, 19.5, ball(29, 27, 30, 30, ["#b8162e", "#d42436", "#ee3844", "#ff5a58", "#ff8a7c"]));
      path([[19, 27], [22, 21], [27, 17], [33, 15]], "#ffc4bc");
      path([[20, 27], [23, 22], [27, 19]], "#ffc4bc");
      rect(18, 30, 2, 2, "#ffc4bc");
      path([[25, 54], [33, 56], [42, 54], [49, 49]], "#ff6a66");
    }, K, map);
    part(() => {
      cap(26, 27, 42, 43, 3.6, "#8c0c28"); cap(42, 27, 26, 43, 3.6, "#8c0c28");
    }, null, map);
    part(() => {
      const c = (x, y) => y > 38 ? "#dcd8ee" : y < 29 ? "#ffffff" : "#f7f5ff";
      cap(25, 25, 43, 43, 3.6, c); cap(43, 25, 25, 43, 3.6, c);
      line(24, 24, 28, 28, "#ffffff");
    }, "#7a0a26", map);
    const g = 36 + ((t + 12) % 24) * 3;
    recolor((x, y) => x + y - g >= 0 && x + y - g < 5, { "#ffffff": "#fff6a0", "#f7f5ff": "#fff6a0", "#dcd8ee": "#ffe066" });
    seal();
    twinkle(t, 9, 55, 13, "#ffe45c");
    twinkle(t, 33, 12, 53, "#ffc4bc");
    if (k >= 9 && k < 13) {
      const o = k - 9;
      part(() => {
        line(12 - o, 16 - o, 14 - o, 18 - o, "#ffd23a");
        line(54 + o, 52 + o, 56 + o, 54 + o, "#ffd23a");
      });
    }
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    art(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_close_circle_16bit;
},
function(){
const ui_plus_circle_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), warped = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd";
  let cur = main;

  function col(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = c === "none" ? 0 : col(c);
  }
  function area(x0, y0, x1, y1, inside, c) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) if (inside(x, y)) px(x, y, c);
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2 <= 1, c);
  }
  function rrect(x, y, w, h, r, c) {
    const x1 = x + w - 1, y1 = y + h - 1;
    area(x, y, x1, y1, (i, j) => {
      const dx = Math.max(x + r - i, 0, i - x1 + r), dy = Math.max(y + r - j, 0, j - y1 + r);
      return i >= x && i <= x1 && j >= y && j <= y1 && dx * dx + dy * dy <= r * r + r * 0.6;
    }, c);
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
  function segDist(x, y, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(x - x0 - t * dx, y - y0 - t * dy);
  }
  function cap(x0, y0, x1, y1, r, c) {
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r,
      (x, y) => segDist(x, y, x0, y0, x1, y1) <= r + 0.2, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function part(draw, edge = K, map) {
    temp.fill(0); cur = temp; draw(); cur = main;
    let src = temp;
    if (map) {
      warped.fill(0);
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const s = map(x, y), sx = Math.round(s[0]), sy = Math.round(s[1]);
          if (sx >= 0 && sy >= 0 && sx < N && sy < N) warped[y * N + x] = temp[sy * N + sx];
        }
      }
      src = warped;
    }
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (src[i]) main[i] = src[i];
        else if (e && (src[i - 1] || src[i + 1] || src[i - N] || src[i + N])) main[i] = e;
      }
    }
  }
  function seal() {
    temp.set(main);
    const k = col(K);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = k;
      }
    }
  }
  function under(draw) {
    temp.fill(0); cur = temp; draw(); cur = main;
    for (let i = 0; i < N * N; i++) if (!main[i] && temp[i]) main[i] = temp[i];
  }
  function recolor(test, swap) {
    const m = new Map();
    for (const k in swap) m.set(col(k), col(swap[k]));
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const v = m.get(main[y * N + x]);
        if (v !== undefined && test(x, y)) main[y * N + x] = v;
      }
    }
  }
  function star(x, y, r, tint = "#ffe45c") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) < r - 1 ? W : tint;
        px(x + i, y, c); px(x, y + i, c);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function twinkle(t, at, x, y, tint) {
    const d = (t - at + 48) % 48;
    if (d < 10) star(x, y, [1, 2, 3, 4, 4, 3, 3, 2, 1, 1][d], tint);
  }
  function wave(t, cycles, ph = 0) {
    return Math.sin(t * cycles * Math.PI / 24 + ph);
  }

  const art = function (t) {
    const env = Math.max(0, 1 - (t % 24) / 18);
    const q = Math.sin((t % 24) * Math.PI / 3) * env * 0.085;
    const sx = 1 + q, sy = 1 - q;
    const map = (x, y) => [34 + (x - 34) / sx, 57 + (y - 57) / sy];
    const lit = t % 24 < 8;
    part(() => {
      oval(34, 35, 23, 22.5, ball(34, 35, 24, 24, ["#04503a", "#066a48", "#0a8658", "#0e9c62"]));
      oval(34, 33, 21.5, 20.5, (x, y) => {
        const dx = x - 34, dy = y - 33, n = -(dx * 0.6 + dy * 0.8) / 22;
        return n > 0.62 ? "#8cf6b4" : n > 0.22 ? "#44e08c" : n > -0.3 ? "#1ecb78" : n > -0.65 ? "#12ad68" : "#0c9058";
      });
      path([[18, 29], [21, 22], [26, 17], [33, 14]], "#d6ffe4");
      rect(17, 32, 2, 2, "#d6ffe4");
    }, K, map);
    part(() => {
      cap(34, 23, 34, 43, 4.2, lit ? "#aaffcc" : "#0a7a50");
      cap(24, 33, 44, 33, 4.2, lit ? "#aaffcc" : "#0a7a50");
    }, null, map);
    part(() => {
      const c = (x, y) => y > 37 ? "#d4f4e6" : lit && t % 24 < 4 ? "#fffbd0" : "#ffffff";
      cap(34, 23, 34, 43, 3, c); cap(24, 33, 44, 33, 3, c);
    }, "#07603f", map);
    seal();
    if (lit) {
      const o = Math.floor((t % 24) / 2);
      part(() => {
        for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
          cap(34 + dx * (18 + o), 34 + dy * (18 + o), 34 + dx * (20 + o), 34 + dy * (20 + o), 0.8, "#ffe45c");
        }
      }, "#0a6a46");
    }
    twinkle(t, 12, 52, 17, "#b8ffd0");
    twinkle(t, 36, 15, 49, "#ffe45c");
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    art(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_plus_circle_16bit;
},
function(){
const ui_edit_pencil_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), warped = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd";
  let cur = main;

  function col(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = c === "none" ? 0 : col(c);
  }
  function area(x0, y0, x1, y1, inside, c) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) if (inside(x, y)) px(x, y, c);
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2 <= 1, c);
  }
  function rrect(x, y, w, h, r, c) {
    const x1 = x + w - 1, y1 = y + h - 1;
    area(x, y, x1, y1, (i, j) => {
      const dx = Math.max(x + r - i, 0, i - x1 + r), dy = Math.max(y + r - j, 0, j - y1 + r);
      return i >= x && i <= x1 && j >= y && j <= y1 && dx * dx + dy * dy <= r * r + r * 0.6;
    }, c);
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
  function segDist(x, y, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(x - x0 - t * dx, y - y0 - t * dy);
  }
  function cap(x0, y0, x1, y1, r, c) {
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r,
      (x, y) => segDist(x, y, x0, y0, x1, y1) <= r + 0.2, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function part(draw, edge = K, map) {
    temp.fill(0); cur = temp; draw(); cur = main;
    let src = temp;
    if (map) {
      warped.fill(0);
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const s = map(x, y), sx = Math.round(s[0]), sy = Math.round(s[1]);
          if (sx >= 0 && sy >= 0 && sx < N && sy < N) warped[y * N + x] = temp[sy * N + sx];
        }
      }
      src = warped;
    }
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (src[i]) main[i] = src[i];
        else if (e && (src[i - 1] || src[i + 1] || src[i - N] || src[i + N])) main[i] = e;
      }
    }
  }
  function seal() {
    temp.set(main);
    const k = col(K);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = k;
      }
    }
  }
  function under(draw) {
    temp.fill(0); cur = temp; draw(); cur = main;
    for (let i = 0; i < N * N; i++) if (!main[i] && temp[i]) main[i] = temp[i];
  }
  function recolor(test, swap) {
    const m = new Map();
    for (const k in swap) m.set(col(k), col(swap[k]));
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const v = m.get(main[y * N + x]);
        if (v !== undefined && test(x, y)) main[y * N + x] = v;
      }
    }
  }
  function star(x, y, r, tint = "#ffe45c") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) < r - 1 ? W : tint;
        px(x + i, y, c); px(x, y + i, c);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function twinkle(t, at, x, y, tint) {
    const d = (t - at + 48) % 48;
    if (d < 10) star(x, y, [1, 2, 3, 4, 4, 3, 3, 2, 1, 1][d], tint);
  }
  function wave(t, cycles, ph = 0) {
    return Math.sin(t * cycles * Math.PI / 24 + ph);
  }

  const art = function (t) {
    part(() => {
      poly([[9, 8], [39, 8], [48, 17], [48, 59], [9, 59]], (x, y) => y > 56 || x > 45 ? "#d4d6ee" : x + y < 40 ? "#ffffff" : "#f6f6ff");
      poly([[39, 8], [39, 17], [48, 17]], "#c2c5e4");
      line(40, 18, 47, 18, "#c9cbe8");
      line(39, 8, 39, 17, "#8a8cb4"); line(39, 17, 48, 17, "#8a8cb4");
    });
    const g = 8 + (t % 24) * 2.4;
    part(() => {
      cap(15, 52, 42, 52, 1.6, (x, y) => y < 52 ? "#4a7ef0" : "#2850b8");
    }, "#1c2f74");
    recolor((x, y) => y > 49 && y < 55 && x - g >= 0 && x - g < 6, { "#4a7ef0": "#ffffff", "#2850b8": "#a6d2ff" });
    const dx = Math.round(2 * wave(t, 4)), dy = Math.round(wave(t, 8) * 0.8);
    const ox = 17 + dx, oy = 46 + dy, R = Math.SQRT1_2;
    const at = (s, q) => [ox + (s - q) * R, oy - (s + q) * R];
    const S = (x, y) => ((x - ox) - (y - oy)) * R;
    const Q = (x, y) => (-(x - ox) - (y - oy)) * R;
    part(() => {
      poly([at(0, 0), at(12, 5.6), at(12, -5.6)], (x, y) => S(x, y) < 4.5 ? (Q(x, y) > 0 ? "#6c6888" : "#2b2440") : Q(x, y) > 1.6 ? "#ffe2b0" : Q(x, y) > -1.8 ? "#f4bc7c" : "#c8844c");
      poly([at(12, 5.6), at(39, 5.6), at(39, -5.6), at(12, -5.6), at(10, -3.7), at(12, -1.9), at(10, 0), at(12, 1.9), at(10, 3.7)], (x, y) => {
        const q = Q(x, y);
        return q > 3.4 ? "#a6d2ff" : q > 1.6 ? "#5aa2ff" : q > -1.8 ? "#2f7df6" : q > -3.8 ? "#2259cc" : "#173f98";
      });
      poly([at(39, 5.8), at(44, 5.8), at(44, -5.8), at(39, -5.8)], (x, y) => {
        const q = Q(x, y), band = Math.floor(S(x, y) - 39) % 2;
        return q > 2 ? "#ffffff" : q > -2 ? (band ? "#9aa0c2" : "#d8ddf0") : "#6b719a";
      });
      poly([at(44, 5.6), at(49, 5.6), at(51.5, 3.6), at(51.5, -3.6), at(49, -5.6), at(44, -5.6)], (x, y) => {
        const q = Q(x, y);
        return q > 2.6 ? "#ffc8d4" : q > -1.6 ? "#ff8aa0" : "#c84a6c";
      });
    });
    const h = (t % 24) * 3 - 6;
    recolor((x, y) => S(x, y) - h >= 0 && S(x, y) - h < 4, { "#2f7df6": "#8cc4ff", "#5aa2ff": "#c9e6ff", "#2259cc": "#4a90f0", "#a6d2ff": "#ffffff" });
    seal();
    twinkle(t, 5, 56, 24, "#8cc8ff");
    twinkle(t, 27, 46, 51, "#ffe45c");
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    art(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_edit_pencil_16bit;
},
function(){
const ui_trash_can_red_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), warped = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd";
  let cur = main;

  function col(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = c === "none" ? 0 : col(c);
  }
  function area(x0, y0, x1, y1, inside, c) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) if (inside(x, y)) px(x, y, c);
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2 <= 1, c);
  }
  function rrect(x, y, w, h, r, c) {
    const x1 = x + w - 1, y1 = y + h - 1;
    area(x, y, x1, y1, (i, j) => {
      const dx = Math.max(x + r - i, 0, i - x1 + r), dy = Math.max(y + r - j, 0, j - y1 + r);
      return i >= x && i <= x1 && j >= y && j <= y1 && dx * dx + dy * dy <= r * r + r * 0.6;
    }, c);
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
  function segDist(x, y, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(x - x0 - t * dx, y - y0 - t * dy);
  }
  function cap(x0, y0, x1, y1, r, c) {
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r,
      (x, y) => segDist(x, y, x0, y0, x1, y1) <= r + 0.2, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function part(draw, edge = K, map) {
    temp.fill(0); cur = temp; draw(); cur = main;
    let src = temp;
    if (map) {
      warped.fill(0);
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const s = map(x, y), sx = Math.round(s[0]), sy = Math.round(s[1]);
          if (sx >= 0 && sy >= 0 && sx < N && sy < N) warped[y * N + x] = temp[sy * N + sx];
        }
      }
      src = warped;
    }
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (src[i]) main[i] = src[i];
        else if (e && (src[i - 1] || src[i + 1] || src[i - N] || src[i + N])) main[i] = e;
      }
    }
  }
  function seal() {
    temp.set(main);
    const k = col(K);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = k;
      }
    }
  }
  function under(draw) {
    temp.fill(0); cur = temp; draw(); cur = main;
    for (let i = 0; i < N * N; i++) if (!main[i] && temp[i]) main[i] = temp[i];
  }
  function recolor(test, swap) {
    const m = new Map();
    for (const k in swap) m.set(col(k), col(swap[k]));
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const v = m.get(main[y * N + x]);
        if (v !== undefined && test(x, y)) main[y * N + x] = v;
      }
    }
  }
  function star(x, y, r, tint = "#ffe45c") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) < r - 1 ? W : tint;
        px(x + i, y, c); px(x, y + i, c);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function twinkle(t, at, x, y, tint) {
    const d = (t - at + 48) % 48;
    if (d < 10) star(x, y, [1, 2, 3, 4, 4, 3, 3, 2, 1, 1][d], tint);
  }
  function wave(t, cycles, ph = 0) {
    return Math.sin(t * cycles * Math.PI / 24 + ph);
  }

  const art = function (t) {
    const angle = [0.18, 0.23, 0.27, 0.29, 0.28, 0.27, 0.27, 0.26, 0.22, 0.15, 0.07, 0, 0, 0, 0, 0, 0, 0, 0, 0.02, 0.05, 0.09, 0.13, 0.16][t % 24];
    const ca = Math.cos(angle), sa = Math.sin(angle), hx = 55, hy = 23;
    const map = (x, y) => [hx + ca * (x - hx) + sa * (y - hy), hy - sa * (x - hx) + ca * (y - hy)];
    const RED = ["#7a0c26", "#a8142e", "#d02436", "#ee3c42", "#ff6c60", "#ffaa98"];
    const side = (x) => {
      const u = (x - 34) / 20;
      return u < -0.78 ? RED[3] : u < -0.52 ? RED[5] : u < -0.2 ? RED[4] : u < 0.4 ? RED[3] : u < 0.75 ? RED[2] : RED[1];
    };
    part(() => {
      oval(34, 26, 19, 3.6, "#c8203a");
      oval(34, 26, 16, 2.4, "#3c0618");
    });
    part(() => {
      poly([[15, 27], [20, 28], [28, 29], [34, 29], [40, 29], [48, 28], [53, 27], [49, 55], [47, 58], [43, 59], [25, 59], [21, 58], [19, 55]], side);
      for (const [a, b] of [[24, 26], [34, 34], [44, 42]]) {
        cap(a, 34, b, 52, 2, "#8c0e2a");
        line(a + 2, 34, b + 2, 52, "#ff8a7c");
      }
      line(22, 56, 46, 56, "#8c0e2a");
      path([[18, 31], [21, 52]], "#ffd0c4");
    });
    part(() => {
      path([[27, 17], [27, 13], [29, 11], [39, 11], [41, 13], [41, 17]], "#d02436");
      path([[28, 17], [28, 13], [29, 12], [39, 12], [40, 13], [40, 17]], "#ee3c42");
      line(30, 11, 37, 11, "#ffaa98");
    }, K, map);
    part(() => {
      rrect(11, 17, 47, 8, 3, (x, y) => y <= 18 ? (x < 40 ? RED[5] : RED[4]) : y <= 21 ? (x < 44 ? RED[3] : RED[2]) : RED[1]);
      line(14, 18, 24, 18, "#ffe4da");
      line(14, 23, 54, 23, RED[0]);
      px(54, 20, "#ffd23a"); px(55, 20, "#ffd23a");
    }, K, map);
    const g = 30 + (t % 24) * 3;
    recolor((x, y) => y > 28 && x + y * 0.5 - g >= 0 && x + y * 0.5 - g < 4, { "#ee3c42": "#ff6c60", "#ff6c60": "#ffaa98", "#d02436": "#ee3c42", "#ffaa98": "#ffe4da", "#a8142e": "#d02436" });
    seal();
    if (t % 24 < 6) {
      const o = Math.floor((t % 24) / 2);
      part(() => {
        line(9, 9 - o, 12, 11 - o, "#ffd23a");
        line(17, 5 - o, 18, 8 - o, "#ffd23a");
      });
    }
    twinkle(t, 11, 52, 49, "#ffe45c");
    twinkle(t, 30, 13, 46, "#ffd0c4");
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    art(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_trash_can_red_16bit;
},
function(){
const ui_bell_muted_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), warped = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd";
  let cur = main;

  function col(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = c === "none" ? 0 : col(c);
  }
  function area(x0, y0, x1, y1, inside, c) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) if (inside(x, y)) px(x, y, c);
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2 <= 1, c);
  }
  function rrect(x, y, w, h, r, c) {
    const x1 = x + w - 1, y1 = y + h - 1;
    area(x, y, x1, y1, (i, j) => {
      const dx = Math.max(x + r - i, 0, i - x1 + r), dy = Math.max(y + r - j, 0, j - y1 + r);
      return i >= x && i <= x1 && j >= y && j <= y1 && dx * dx + dy * dy <= r * r + r * 0.6;
    }, c);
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
  function segDist(x, y, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(x - x0 - t * dx, y - y0 - t * dy);
  }
  function cap(x0, y0, x1, y1, r, c) {
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r,
      (x, y) => segDist(x, y, x0, y0, x1, y1) <= r + 0.2, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function part(draw, edge = K, map) {
    temp.fill(0); cur = temp; draw(); cur = main;
    let src = temp;
    if (map) {
      warped.fill(0);
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const s = map(x, y), sx = Math.round(s[0]), sy = Math.round(s[1]);
          if (sx >= 0 && sy >= 0 && sx < N && sy < N) warped[y * N + x] = temp[sy * N + sx];
        }
      }
      src = warped;
    }
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (src[i]) main[i] = src[i];
        else if (e && (src[i - 1] || src[i + 1] || src[i - N] || src[i + N])) main[i] = e;
      }
    }
  }
  function seal() {
    temp.set(main);
    const k = col(K);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = k;
      }
    }
  }
  function under(draw) {
    temp.fill(0); cur = temp; draw(); cur = main;
    for (let i = 0; i < N * N; i++) if (!main[i] && temp[i]) main[i] = temp[i];
  }
  function recolor(test, swap) {
    const m = new Map();
    for (const k in swap) m.set(col(k), col(swap[k]));
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const v = m.get(main[y * N + x]);
        if (v !== undefined && test(x, y)) main[y * N + x] = v;
      }
    }
  }
  function star(x, y, r, tint = "#ffe45c") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) < r - 1 ? W : tint;
        px(x + i, y, c); px(x, y + i, c);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function twinkle(t, at, x, y, tint) {
    const d = (t - at + 48) % 48;
    if (d < 10) star(x, y, [1, 2, 3, 4, 4, 3, 3, 2, 1, 1][d], tint);
  }
  function wave(t, cycles, ph = 0) {
    return Math.sin(t * cycles * Math.PI / 24 + ph);
  }

  const art = function (t) {
    const sway = 0.085 * wave(t, 2);
    const ca = Math.cos(sway), sa = Math.sin(sway);
    const map = (x, y) => [34 + ca * (x - 34) + sa * (y - 10), 10 - sa * (x - 34) + ca * (y - 10)];
    const GRAY = ["#45415e", "#625e7e", "#85819f", "#aaa7c2", "#cfcde2", "#f0effa"];
    part(() => {
      const c = -Math.round(1.5 * wave(t, 2, -0.7));
      oval(34 + c, 52, 6.5, 6, ball(34 + c, 52, 8, 8, GRAY.slice(0, 5)));
    }, K, map);
    part(() => {
      oval(34, 11, 4, 4, ball(34, 11, 5, 5, GRAY.slice(1)));
      oval(34, 11, 1, 1, "#45415e");
    }, K, map);
    part(() => {
      const shape = [[31, 13], [37, 13], [42, 15], [46, 19], [48, 25], [49, 36], [51, 41], [55, 45], [13, 45], [17, 41], [19, 36], [20, 25], [22, 19], [26, 15]];
      poly(shape, (x, y) => {
        const half = y < 20 ? 8 + (y - 13) * 0.9 : y < 38 ? 14.6 : 14.6 + (y - 38) * 0.9;
        const u = Math.max(-1, Math.min(1, (x - 34) / half));
        return pick(GRAY, 0.08 + 0.9 * Math.max(0, Math.cos((u + 0.42) * 1.18)));
      });
      line(23, 38, 45, 38, "#85819f");
      path([[25, 33], [25, 24], [27, 20], [30, 18]], "#f0effa");
    }, K, map);
    part(() => {
      rrect(10, 45, 49, 7, 3, (x, y) => y <= 46 ? (x < 40 ? "#f0effa" : "#cfcde2") : x < 24 ? "#cfcde2" : x < 44 ? "#aaa7c2" : y > 49 ? "#625e7e" : "#85819f");
    }, K, map);
    const RED = (x, y) => {
      const q = (x - y) * Math.SQRT1_2;
      return q > 1.6 ? "#ff8a7c" : q > -1 ? "#ee3440" : "#a81230";
    };
    part(() => cap(13, 11, 55, 55, 4.6, "#f6f4ff"));
    part(() => cap(13, 11, 55, 55, 2.9, RED), "#5c0820");
    const g = (t % 24) * 4.4 - 4;
    recolor((x, y) => (x + y) / 2 - 10 - g >= 0 && (x + y) / 2 - 10 - g < 5, { "#ee3440": "#ffb4a8", "#ff8a7c": "#ffffff", "#a81230": "#ee3440" });
    seal();
    twinkle(t, 14, 52, 57, "#ffe45c");
    twinkle(t, 36, 56, 16, "#cfcde2");
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    art(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_bell_muted_16bit;
},
function(){
const ui_cloud_save_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), warped = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd";
  let cur = main;

  function col(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = c === "none" ? 0 : col(c);
  }
  function area(x0, y0, x1, y1, inside, c) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) if (inside(x, y)) px(x, y, c);
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2 <= 1, c);
  }
  function rrect(x, y, w, h, r, c) {
    const x1 = x + w - 1, y1 = y + h - 1;
    area(x, y, x1, y1, (i, j) => {
      const dx = Math.max(x + r - i, 0, i - x1 + r), dy = Math.max(y + r - j, 0, j - y1 + r);
      return i >= x && i <= x1 && j >= y && j <= y1 && dx * dx + dy * dy <= r * r + r * 0.6;
    }, c);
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
  function segDist(x, y, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(x - x0 - t * dx, y - y0 - t * dy);
  }
  function cap(x0, y0, x1, y1, r, c) {
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r,
      (x, y) => segDist(x, y, x0, y0, x1, y1) <= r + 0.2, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function part(draw, edge = K, map) {
    temp.fill(0); cur = temp; draw(); cur = main;
    let src = temp;
    if (map) {
      warped.fill(0);
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const s = map(x, y), sx = Math.round(s[0]), sy = Math.round(s[1]);
          if (sx >= 0 && sy >= 0 && sx < N && sy < N) warped[y * N + x] = temp[sy * N + sx];
        }
      }
      src = warped;
    }
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (src[i]) main[i] = src[i];
        else if (e && (src[i - 1] || src[i + 1] || src[i - N] || src[i + N])) main[i] = e;
      }
    }
  }
  function seal() {
    temp.set(main);
    const k = col(K);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = k;
      }
    }
  }
  function under(draw) {
    temp.fill(0); cur = temp; draw(); cur = main;
    for (let i = 0; i < N * N; i++) if (!main[i] && temp[i]) main[i] = temp[i];
  }
  function recolor(test, swap) {
    const m = new Map();
    for (const k in swap) m.set(col(k), col(swap[k]));
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const v = m.get(main[y * N + x]);
        if (v !== undefined && test(x, y)) main[y * N + x] = v;
      }
    }
  }
  function star(x, y, r, tint = "#ffe45c") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) < r - 1 ? W : tint;
        px(x + i, y, c); px(x, y + i, c);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function twinkle(t, at, x, y, tint) {
    const d = (t - at + 48) % 48;
    if (d < 10) star(x, y, [1, 2, 3, 4, 4, 3, 3, 2, 1, 1][d], tint);
  }
  function wave(t, cycles, ph = 0) {
    return Math.sin(t * cycles * Math.PI / 24 + ph);
  }

  const art = function (t) {
    const bob = Math.round(wave(t, 2, -0.4));
    const blobs = [[19, 39, 11], [31, 28, 15], [46, 33, 12], [51, 41, 10]];
    const inside = (x, y) => {
      y -= bob;
      return blobs.some(b => Math.hypot(x - b[0], y - b[1]) <= b[2] + 0.3) || (x >= 19 && x <= 51 && y >= 36 && y <= 50.4);
    };
    part(() => {
      area(6, 8, 63, 56, inside, (x, y) => {
        if (!inside(x, y - 2) || !inside(x - 2, y)) return "#c8efff";
        if (!inside(x, y + 3)) return "#1f6cc8";
        if (!inside(x + 3, y + 2) || !inside(x, y + 5)) return "#2e8ae0";
        const v = y - bob + ((x + y) % 2);
        return v < 24 ? "#8ad8ff" : v < 36 ? "#66c6fc" : "#46acf4";
      });
      path([[20, 27 + bob], [23, 20 + bob], [29, 17 + bob], [34, 17 + bob]], W);
      rect(19, 30 + bob, 2, 2, W);
      path([[11, 36 + bob], [14, 32 + bob], [18, 31 + bob]], W);
    });
    const rise = [0, 0, 0, 0, 0, 0, -1, -2, -3, -4, -5, -5, 12, 11, 9, 8, 6, 5, 3, 2, 1, 0, 0, 0][t % 24];
    const ay = 33 + rise + bob;
    part(() => {
      poly([[34, ay - 11], [46, ay + 1], [39, ay + 1], [39, ay + 11], [29, ay + 11], [29, ay + 1], [22, ay + 1]], (x, y) => y > ay + 8 ? "#d8e6ff" : x > 36 && y > ay ? "#eaf2ff" : "#ffffff");
    }, "#155aa8");
    seal();
    for (let i = 0; i < 3; i++) {
      const d = (t + i * 8) % 24;
      if (d > 11) continue;
      const x = [25, 34, 43][i], y = 61 - Math.floor(d * 0.6);
      part(() => rect(x, y, 2, d < 6 ? 2 : 1, "#8ad8ff"), "#1f5cac");
    }
    twinkle(t, 4, 54, 17, "#ffe45c");
    twinkle(t, 28, 12, 19, "#8ad8ff");
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    art(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_cloud_save_16bit;
},
function(){
const ui_link_chain_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), warped = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd";
  let cur = main;

  function col(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = c === "none" ? 0 : col(c);
  }
  function area(x0, y0, x1, y1, inside, c) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) if (inside(x, y)) px(x, y, c);
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2 <= 1, c);
  }
  function rrect(x, y, w, h, r, c) {
    const x1 = x + w - 1, y1 = y + h - 1;
    area(x, y, x1, y1, (i, j) => {
      const dx = Math.max(x + r - i, 0, i - x1 + r), dy = Math.max(y + r - j, 0, j - y1 + r);
      return i >= x && i <= x1 && j >= y && j <= y1 && dx * dx + dy * dy <= r * r + r * 0.6;
    }, c);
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
  function segDist(x, y, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(x - x0 - t * dx, y - y0 - t * dy);
  }
  function cap(x0, y0, x1, y1, r, c) {
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r,
      (x, y) => segDist(x, y, x0, y0, x1, y1) <= r + 0.2, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function part(draw, edge = K, map) {
    temp.fill(0); cur = temp; draw(); cur = main;
    let src = temp;
    if (map) {
      warped.fill(0);
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const s = map(x, y), sx = Math.round(s[0]), sy = Math.round(s[1]);
          if (sx >= 0 && sy >= 0 && sx < N && sy < N) warped[y * N + x] = temp[sy * N + sx];
        }
      }
      src = warped;
    }
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (src[i]) main[i] = src[i];
        else if (e && (src[i - 1] || src[i + 1] || src[i - N] || src[i + N])) main[i] = e;
      }
    }
  }
  function seal() {
    temp.set(main);
    const k = col(K);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = k;
      }
    }
  }
  function under(draw) {
    temp.fill(0); cur = temp; draw(); cur = main;
    for (let i = 0; i < N * N; i++) if (!main[i] && temp[i]) main[i] = temp[i];
  }
  function recolor(test, swap) {
    const m = new Map();
    for (const k in swap) m.set(col(k), col(swap[k]));
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const v = m.get(main[y * N + x]);
        if (v !== undefined && test(x, y)) main[y * N + x] = v;
      }
    }
  }
  function star(x, y, r, tint = "#ffe45c") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) < r - 1 ? W : tint;
        px(x + i, y, c); px(x, y + i, c);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function twinkle(t, at, x, y, tint) {
    const d = (t - at + 48) % 48;
    if (d < 10) star(x, y, [1, 2, 3, 4, 4, 3, 3, 2, 1, 1][d], tint);
  }
  function wave(t, cycles, ph = 0) {
    return Math.sin(t * cycles * Math.PI / 24 + ph);
  }

  const art = function (t) {
    const gap = Math.round(1.3 * Math.max(0, wave(t, 2)));
    const hop = Math.round(1.4 * wave(t, 4));
    const R = Math.SQRT1_2;
    const make = (cx, cy) => {
      const x0 = cx - 4.2, y0 = cy + 4.2, x1 = cx + 4.2, y1 = cy - 4.2;
      return (x, y) => {
        const s = Math.max(0, Math.min(1, ((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2)));
        const dx = x - x0 - s * (x1 - x0), dy = y - y0 - s * (y1 - y0), d = Math.hypot(dx, dy);
        if (d > 11.3 || d < 4.8) return null;
        const m = (d - 8) / 3.4;
        const l = -(dx * 0.6 + dy * 0.8) / d * m * 0.75 + 0.55 * Math.sqrt(Math.max(0, 1 - m * m));
        return pick(["#122a70", "#1c48ac", "#2a6ade", "#3f8cf8", "#74bcff", "#d2ecff"], 0.16 + l * 0.86);
      };
    };
    const A = make(25 - gap, 43 + gap + hop), B = make(43 + gap, 25 - gap + hop);
    const upper = (x, y) => (x - 34) + (y - 34 - hop) < 0;
    part(() => {
      area(4, 4, 63, 63, () => true, (x, y) => {
        const a = A(x, y), b = B(x, y), u = upper(x, y);
        const top = u ? A : B, under = u ? b : a, over = u ? a : b;
        if (over) return over;
        if (under) return top(x - 1, y) || top(x + 1, y) || top(x, y - 1) || top(x, y + 1) ? K : under;
        return null;
      });
    });
    const g = (t % 24) * 4.4 - 8;
    recolor((x, y) => x + y - hop - 24 - g >= 0 && x + y - hop - 24 - g < 5, { "#2a6ade": "#74bcff", "#3f8cf8": "#a6d8ff", "#74bcff": "#e8f6ff", "#1c48ac": "#3f8cf8", "#d2ecff": "#ffffff" });
    seal();
    twinkle(t, 6, 27, 30 + hop, "#ffe45c");
    twinkle(t, 18, 41, 39 + hop, "#ffe45c");
    twinkle(t, 32, 52, 49, "#8cc8ff");
    twinkle(t, 42, 15, 16, "#8cc8ff");
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    art(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_link_chain_16bit;
},
function(){
const ui_pin_location_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), warped = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd";
  let cur = main;

  function col(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = c === "none" ? 0 : col(c);
  }
  function area(x0, y0, x1, y1, inside, c) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) if (inside(x, y)) px(x, y, c);
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2 <= 1, c);
  }
  function rrect(x, y, w, h, r, c) {
    const x1 = x + w - 1, y1 = y + h - 1;
    area(x, y, x1, y1, (i, j) => {
      const dx = Math.max(x + r - i, 0, i - x1 + r), dy = Math.max(y + r - j, 0, j - y1 + r);
      return i >= x && i <= x1 && j >= y && j <= y1 && dx * dx + dy * dy <= r * r + r * 0.6;
    }, c);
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
  function segDist(x, y, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(x - x0 - t * dx, y - y0 - t * dy);
  }
  function cap(x0, y0, x1, y1, r, c) {
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r,
      (x, y) => segDist(x, y, x0, y0, x1, y1) <= r + 0.2, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function part(draw, edge = K, map) {
    temp.fill(0); cur = temp; draw(); cur = main;
    let src = temp;
    if (map) {
      warped.fill(0);
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const s = map(x, y), sx = Math.round(s[0]), sy = Math.round(s[1]);
          if (sx >= 0 && sy >= 0 && sx < N && sy < N) warped[y * N + x] = temp[sy * N + sx];
        }
      }
      src = warped;
    }
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (src[i]) main[i] = src[i];
        else if (e && (src[i - 1] || src[i + 1] || src[i - N] || src[i + N])) main[i] = e;
      }
    }
  }
  function seal() {
    temp.set(main);
    const k = col(K);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = k;
      }
    }
  }
  function under(draw) {
    temp.fill(0); cur = temp; draw(); cur = main;
    for (let i = 0; i < N * N; i++) if (!main[i] && temp[i]) main[i] = temp[i];
  }
  function recolor(test, swap) {
    const m = new Map();
    for (const k in swap) m.set(col(k), col(swap[k]));
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const v = m.get(main[y * N + x]);
        if (v !== undefined && test(x, y)) main[y * N + x] = v;
      }
    }
  }
  function star(x, y, r, tint = "#ffe45c") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) < r - 1 ? W : tint;
        px(x + i, y, c); px(x, y + i, c);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function twinkle(t, at, x, y, tint) {
    const d = (t - at + 48) % 48;
    if (d < 10) star(x, y, [1, 2, 3, 4, 4, 3, 3, 2, 1, 1][d], tint);
  }
  function wave(t, cycles, ph = 0) {
    return Math.sin(t * cycles * Math.PI / 24 + ph);
  }

  const art = function (t) {
    const k = t % 24;
    const lift = [0, 2, 3, 4, 5, 5, 4, 3, 2, 0][k] || 0;
    const sq = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 3, 2, 1][k] || 0;
    const sx = 1 + sq * 0.04, sy = 1 - sq * 0.035;
    const map = (x, y) => [34 + (x - 34) / sx, 53 + (y + lift - 53) / sy];
    const RED = ["#6e0a24", "#98102c", "#c41c34", "#e62e3c", "#fc5a50", "#ff9c8a"];
    const light = ball(34, 25, 19, 23, RED);
    part(() => {
      oval(34, 25, 16.5, 16.5, light);
      poly([[19, 32], [49, 32], [43, 42], [36, 52], [34, 54], [32, 52], [25, 42]], light);
      path([[21, 23], [23, 17], [28, 12], [33, 11]], "#ffd4c8");
      path([[21, 25], [23, 19], [27, 15]], "#ffd4c8");
      rect(20, 27, 2, 2, "#ffd4c8");
      path([[47, 33], [43, 40], [37, 49]], "#fc5a50");
    }, K, map);
    part(() => {
      oval(34, 25, 8, 8, (x, y) => (x - 34) + (y - 25) < 0 ? "#7a0c28" : "#ff8a7c");
      oval(34, 25, 6.4, 6.4, (x, y) => {
        const d = (x - 34) + (y - 25);
        return d < -5 ? "#c9c4e4" : d < 3 ? "#f4f2ff" : "#ffffff";
      });
    }, null, map);
    const g = 30 + ((t + 8) % 24) * 3.2;
    recolor((x, y) => x + y - g >= 0 && x + y - g < 4, { "#e62e3c": "#fc5a50", "#fc5a50": "#ff9c8a", "#c41c34": "#e62e3c", "#ff9c8a": "#ffd4c8", "#98102c": "#c41c34" });
    seal();
    const w = 13 - lift;
    under(() => {
      oval(34, 59, w, 2.6, "#8a84a8");
      oval(34, 59, w - 4, 1.4, "#514a70");
    });
    if (k >= 10 && k < 14) {
      const o = k - 10;
      part(() => {
        line(19 - o, 57 - o, 16 - o, 56 - o, "#ffd23a");
        line(49 + o, 57 - o, 52 + o, 56 - o, "#ffd23a");
      });
    }
    twinkle(t, 2, 52, 13, "#ffe45c");
    twinkle(t, 26, 15, 41, "#ffc4bc");
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    art(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_pin_location_16bit;
},
function(){
const ui_calendar_month_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), warped = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd";
  let cur = main;

  function col(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = c === "none" ? 0 : col(c);
  }
  function area(x0, y0, x1, y1, inside, c) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) if (inside(x, y)) px(x, y, c);
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2 <= 1, c);
  }
  function rrect(x, y, w, h, r, c) {
    const x1 = x + w - 1, y1 = y + h - 1;
    area(x, y, x1, y1, (i, j) => {
      const dx = Math.max(x + r - i, 0, i - x1 + r), dy = Math.max(y + r - j, 0, j - y1 + r);
      return i >= x && i <= x1 && j >= y && j <= y1 && dx * dx + dy * dy <= r * r + r * 0.6;
    }, c);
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
  function segDist(x, y, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(x - x0 - t * dx, y - y0 - t * dy);
  }
  function cap(x0, y0, x1, y1, r, c) {
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r,
      (x, y) => segDist(x, y, x0, y0, x1, y1) <= r + 0.2, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function part(draw, edge = K, map) {
    temp.fill(0); cur = temp; draw(); cur = main;
    let src = temp;
    if (map) {
      warped.fill(0);
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const s = map(x, y), sx = Math.round(s[0]), sy = Math.round(s[1]);
          if (sx >= 0 && sy >= 0 && sx < N && sy < N) warped[y * N + x] = temp[sy * N + sx];
        }
      }
      src = warped;
    }
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (src[i]) main[i] = src[i];
        else if (e && (src[i - 1] || src[i + 1] || src[i - N] || src[i + N])) main[i] = e;
      }
    }
  }
  function seal() {
    temp.set(main);
    const k = col(K);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = k;
      }
    }
  }
  function under(draw) {
    temp.fill(0); cur = temp; draw(); cur = main;
    for (let i = 0; i < N * N; i++) if (!main[i] && temp[i]) main[i] = temp[i];
  }
  function recolor(test, swap) {
    const m = new Map();
    for (const k in swap) m.set(col(k), col(swap[k]));
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const v = m.get(main[y * N + x]);
        if (v !== undefined && test(x, y)) main[y * N + x] = v;
      }
    }
  }
  function star(x, y, r, tint = "#ffe45c") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) < r - 1 ? W : tint;
        px(x + i, y, c); px(x, y + i, c);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function twinkle(t, at, x, y, tint) {
    const d = (t - at + 48) % 48;
    if (d < 10) star(x, y, [1, 2, 3, 4, 4, 3, 3, 2, 1, 1][d], tint);
  }
  function wave(t, cycles, ph = 0) {
    return Math.sin(t * cycles * Math.PI / 24 + ph);
  }

  const art = function (t) {
    part(() => {
      rrect(9, 14, 50, 45, 5, "#a9a6c8");
    });
    part(() => {
      rrect(9, 14, 50, 42, 5, (x, y) => y > 53 ? "#dddcef" : x > 55 ? "#e8e7f6" : W);
    }, "#8e8ab0");
    part(() => {
      area(9, 14, 58, 25, (x, y) => {
        const dx = Math.max(14 - x, 0, x - 53), dy = Math.max(19 - y, 0);
        return dx * dx + dy * dy <= 29;
      }, (x, y) => y <= 15 ? "#ff8a7c" : y <= 19 ? "#f4444a" : y <= 23 ? "#dc2a3c" : "#a8142e");
      line(12, 17, 16, 15, "#ffc4bc");
    });
    const step = Math.floor(t / 4), k = t % 4;
    const route = [6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17, 18];
    const pos = i => [13 + (i % 5) * 9, 29 + Math.floor(i / 5) * 6];
    for (let i = 0; i < 20; i++) {
      const [x, y] = pos(i), weekend = i % 5 === 0, past = i < route[step];
      rect(x, y, 6, 4, weekend ? "#f6aab4" : past ? "#a9a6c8" : "#c9cae4");
      line(x, y, x + 5, y, weekend ? "#ffd0d6" : past ? "#c4c2dc" : "#e4e5f6");
      line(x, y + 3, x + 5, y + 3, weekend ? "#d87a8c" : past ? "#8a86ac" : "#a4a5c8");
    }
    const [hx, hy] = pos(route[step]), grow = k < 2 ? 1 : 0;
    part(() => {
      rrect(hx - 1 - grow, hy - 1 - grow, 8 + grow * 2, 6 + grow * 2, 1, (x, y) => y <= hy - grow ? "#8cc8ff" : y >= hy + 3 + grow ? "#1f50bc" : "#2f7df6");
      px(hx + 1, hy + 1, W); px(hx + 2, hy + 1, W); px(hx + 1, hy + 2, W);
    }, "#17286a");
    for (const x of [21, 46]) {
      part(() => {
        oval(x, 18, 3.4, 2.4, "#6e0a24");
      }, "#ff8a7c");
      part(() => {
        rrect(x - 2, 7, 5, 12, 2, (i, j) => i < x ? "#ffffff" : i === x ? "#dfe3f4" : j > 15 ? "#6b719a" : "#9aa0c2");
      });
    }
    seal();
    if (k === 1 || k === 2) star(hx + 7 + grow, hy - 2, k === 1 ? 3 : 2, "#ffe45c");
    twinkle(t, 20, 56, 10, "#ffc4bc");
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    art(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_calendar_month_16bit;
},
function(){
const ui_clock_time_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), warped = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd";
  let cur = main;

  function col(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = c === "none" ? 0 : col(c);
  }
  function area(x0, y0, x1, y1, inside, c) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) if (inside(x, y)) px(x, y, c);
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2 <= 1, c);
  }
  function rrect(x, y, w, h, r, c) {
    const x1 = x + w - 1, y1 = y + h - 1;
    area(x, y, x1, y1, (i, j) => {
      const dx = Math.max(x + r - i, 0, i - x1 + r), dy = Math.max(y + r - j, 0, j - y1 + r);
      return i >= x && i <= x1 && j >= y && j <= y1 && dx * dx + dy * dy <= r * r + r * 0.6;
    }, c);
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
  function segDist(x, y, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(x - x0 - t * dx, y - y0 - t * dy);
  }
  function cap(x0, y0, x1, y1, r, c) {
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r,
      (x, y) => segDist(x, y, x0, y0, x1, y1) <= r + 0.2, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function part(draw, edge = K, map) {
    temp.fill(0); cur = temp; draw(); cur = main;
    let src = temp;
    if (map) {
      warped.fill(0);
      for (let y = 1; y < N - 1; y++) {
        for (let x = 1; x < N - 1; x++) {
          const s = map(x, y), sx = Math.round(s[0]), sy = Math.round(s[1]);
          if (sx >= 0 && sy >= 0 && sx < N && sy < N) warped[y * N + x] = temp[sy * N + sx];
        }
      }
      src = warped;
    }
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (src[i]) main[i] = src[i];
        else if (e && (src[i - 1] || src[i + 1] || src[i - N] || src[i + N])) main[i] = e;
      }
    }
  }
  function seal() {
    temp.set(main);
    const k = col(K);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = k;
      }
    }
  }
  function under(draw) {
    temp.fill(0); cur = temp; draw(); cur = main;
    for (let i = 0; i < N * N; i++) if (!main[i] && temp[i]) main[i] = temp[i];
  }
  function recolor(test, swap) {
    const m = new Map();
    for (const k in swap) m.set(col(k), col(swap[k]));
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const v = m.get(main[y * N + x]);
        if (v !== undefined && test(x, y)) main[y * N + x] = v;
      }
    }
  }
  function star(x, y, r, tint = "#ffe45c") {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) < r - 1 ? W : tint;
        px(x + i, y, c); px(x, y + i, c);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function twinkle(t, at, x, y, tint) {
    const d = (t - at + 48) % 48;
    if (d < 10) star(x, y, [1, 2, 3, 4, 4, 3, 3, 2, 1, 1][d], tint);
  }
  function wave(t, cycles, ph = 0) {
    return Math.sin(t * cycles * Math.PI / 24 + ph);
  }

  const art = function (t) {
    const cx = 34, cy = 34;
    part(() => {
      oval(cx, cy, 26, 26, (x, y) => {
        const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy), n = -(dx * 0.6 + dy * 0.8) / r, m = (r - 23) / 3.4;
        const l = 0.48 + 0.4 * n - Math.abs(m + 0.1) * 0.28;
        return pick(["#122a70", "#1c48ac", "#2a6ade", "#3f8cf8", "#74bcff", "#d2ecff"], l + 0.08);
      });
    });
    part(() => {
      oval(cx, cy, 19.5, 19.5, (x, y) => {
        const dx = x - cx, dy = y - cy;
        if (Math.hypot(dx, dy) > 17 && dx + dy < -3) return "#c4caea";
        return dx + dy > 17 ? "#e6e9fa" : W;
      });
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6, sn = Math.sin(a), cs = -Math.cos(a);
        if (i % 3 === 0) cap(cx + sn * 14.5, cy + cs * 14.5, cx + sn * 16.6, cy + cs * 16.6, 0.8, "#2b3a6e");
        else rect(Math.round(cx + sn * 15.8), Math.round(cy + cs * 15.8), 1, 1, "#6d78a8");
      }
    }, "#122a70");
    const hour = -Math.PI / 3 + 0.04;
    part(() => cap(cx, cy, cx + Math.sin(hour) * 9.5, cy - Math.cos(hour) * 9.5, 1.5, "#2b2750"), null);
    const a = (t + 8) * Math.PI / 24;
    part(() => {
      cap(cx - Math.sin(a) * 4, cy + Math.cos(a) * 4, cx + Math.sin(a) * 14.5, cy - Math.cos(a) * 14.5, 0.9, "#2a72f0");
    }, null);
    part(() => { oval(cx, cy, 2.6, 2.6, "#e62e3c"); px(cx - 1, cy - 1, "#ffc4bc"); }, "#4a0a1c");
    const g = -Math.PI + (t % 48) * Math.PI / 24;
    recolor((x, y) => {
      let d = Math.atan2(y - cy, x - cx) - g;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      return Math.hypot(x - cx, y - cy) > 20.5 && Math.abs(d) < 0.28;
    }, { "#122a70": "#2a6ade", "#1c48ac": "#3f8cf8", "#2a6ade": "#74bcff", "#3f8cf8": "#d2ecff", "#74bcff": "#ffffff", "#d2ecff": "#ffffff" });
    seal();
    twinkle(t, 10, 54, 14, "#ffe45c");
    twinkle(t, 34, 13, 54, "#8cc8ff");
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    art(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_clock_time_16bit;
}
]);
