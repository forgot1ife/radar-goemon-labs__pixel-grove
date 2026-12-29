window.pixelBatch("7681-16bit",[
function(){
const burn_gel_dressing_16bit = (() => {
  const N = 68, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0;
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
    const X = x + ox, Y = y + oy;
    if (X < 3 || Y < 3 || X > N - 4 || Y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[Y * N + X] = col(v);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function grad(x0, y0, x1, y1, ramp, d = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  function art(t) {
    const lift = x => Math.round(Math.sin(x / 9 - t * Math.PI / 12) * 1.8);
    const sheet = (x0, x1, y0, y1, r, c, dy) => {
      for (let x = x0; x <= x1; x++) {
        const e = Math.min(x - x0, x1 - x);
        const cut = e < r ? Math.ceil(r - Math.sqrt(r * r - (r - e) * (r - e))) : 0;
        const d = lift(x) + dy;
        for (let y = y0 + cut; y <= y1 - cut; y++) px(x, y + d, typeof c === "function" ? c(x, y) : c);
      }
    };
    part(() => sheet(7, 60, 19, 57, 7, "#a8b0cc", 3));
    part(() => sheet(7, 60, 18, 55, 7, (x, y) => {
      if ((x + y) % 4 === 0 && x % 2 === 0) return "#d4daea";
      return x + y > 100 ? "#dfe4f2" : (x % 3 === 0 || y % 3 === 0) ? "#f2f4fc" : "#ffffff";
    }, 0));
    const band = (t * 2.5) % 80 - 8;
    part(() => sheet(14, 53, 24, 49, 8, (x, y) => {
      const d = x - 12 + (y - 24) * 0.6 - band;
      if (d >= 0 && d < 5) return "#e4fdff";
      if (d >= 8 && d < 10) return "#c4f6ff";
      const s = (x - 14) / 44 + (y - 24) / 34;
      return s < 0.45 ? "#9cecfc" : s < 0.95 ? "#6cd6f4" : s < 1.45 ? "#48b8ea" : "#3498d4";
    }, -1), "#1c78b0");
    for (let x = 20; x < 46; x++) { px(x, 26 + lift(x), "#ffffff"); if (x < 31) px(x, 28 + lift(x), "#d4fbff"); }
    [[23, 41, 2], [42, 33, 2.4], [35, 44, 1.2], [30, 34, 1.2], [46, 42, 1.6]].forEach(([x, y, r], k) => {
      const d = lift(x) + Math.round(wave(t, 24, k * 1.7));
      oval(x, y + d, r, r, "#2c90cc");
      oval(x, y + d, r - 0.8, r - 0.8, "#b4f2ff");
      px(x - 1, y + d - 1, "#ffffff");
    });
    part(() => poly([[50, 18 + lift(50)], [60, 26 + lift(60)], [52, 29 + lift(52)]], grad(50, 28, 60, 20, ["#eef8ff", "#c4dcf0", "#9cbcdc"])), "#5c78a0");
    const gy = lift(13);
    rect(11, 50 + gy, 6, 2, "#1cac6c"); rect(13, 48 + gy, 2, 6, "#1cac6c");
    [[15, 16, 0], [33, 14, 16], [49, 13, 32], [57, 40, 8], [9, 36, 24]].forEach(([x, y, ph]) => {
      const p = (t + ph) % 48;
      const yy = y - Math.round(p / 8);
      const r = p < 8 || p > 40 ? 1 : p < 16 || p > 32 ? 2 : 3;
      part(() => {
        for (let i = -r; i <= r; i++) { px(x + i, yy, "#e4fdff"); px(x, yy + i, "#e4fdff"); }
        if (r > 1) { px(x - 1, yy - 1, "#9cecfc"); px(x + 1, yy + 1, "#9cecfc"); px(x + 1, yy - 1, "#9cecfc"); px(x - 1, yy + 1, "#9cecfc"); }
      }, "#2c7cbc");
    });
  }

  return function(frame = 0) {
    main.fill(0); ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return burn_gel_dressing_16bit;
},
function(){
const toy_wooden_toolbox_16bit = (() => {
  const N = 68, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0;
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
    const X = x + ox, Y = y + oy;
    if (X < 3 || Y < 3 || X > N - 4 || Y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[Y * N + X] = col(v);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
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
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function grad(x0, y0, x1, y1, ramp, d = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  function star(x, y, r, c = "#ffffff", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  const WOOD = ["#a87848", "#d0a470", "#ecc894", "#fce4b8"];
  const REDW = ["#8c1c24", "#c42c2c", "#ee4c3c", "#ff9478"];
  const STEEL = ["#6c748c", "#98a0b8", "#c8d0e4", "#f4f8ff"];
  function art(t) {
    const hop = ph => -Math.round(Math.max(0, Math.sin((t + ph) * Math.PI / 8)) * 3);
    part(() => rect(12, 33, 44, 12, "#7c5434"));
    off(0, hop(0), () => {
      part(() => line(20, 20, 22, 46, "#c42c2c", 4));
      line(19, 21, 21, 40, "#ff9478");
      part(() => rect(9, 11, 17, 10, grad(0, 11, 0, 21, ["#fce4b8", "#e0b478", "#c08c54", "#94643c"])));
      rect(12, 11, 2, 10, "#8c5c34"); rect(21, 11, 2, 10, "#8c5c34");
      line(17, 14, 22, 14, "#fff0cc");
    });
    off(0, hop(11), () => {
      part(() => {
        poly([[30, 20], [40, 20], [44, 46], [30, 46]], grad(30, 20, 44, 40, ["#f4f8ff", "#c8d0e4", "#98a0b8"]));
        for (let y = 22; y < 42; y += 5) poly([[30, y], [26, y + 4], [30, y + 5]], "#7c84a0");
      });
      line(33, 22, 36, 40, "#ffffff");
      part(() => poly([[29, 8], [40, 6], [44, 10], [42, 20], [30, 21], [28, 14]], grad(28, 7, 44, 21, [REDW[3], REDW[2], REDW[1], REDW[0]])));
      part(() => oval(36, 13, 3, 3.5, K), REDW[0]);
      px(32, 18, "#fce4b8"); px(39, 18, "#fce4b8");
    });
    off(0, hop(5), () => {
      const Y = ["#b87c08", "#ecac10", "#ffd42c", "#fff294"];
      part(() => {
        line(51, 20, 48, 46, Y[2], 5);
        oval(52, 15, 7, 7, ball(52, 15, 7, 7, Y));
      });
      poly([[50, 7], [55, 7], [54, 15], [51, 15]], K);
      line(48, 22, 46, 38, Y[3]);
      line(52, 23, 49, 44, Y[0]);
      px(52, 18, Y[0]);
    });
    part(() => { line(27, 30, 26, 40, "#c8d0e4", 2); rect(25, 29, 4, 2, "#e8ecf8"); });
    part(() => { line(42, 33, 43, 41, "#98a0b8", 2); rect(40, 31, 5, 2, "#d8deec"); });
    part(() => {
      poly([[5, 32], [8, 24], [12, 24], [15, 32], [15, 59], [5, 59]], grad(5, 24, 17, 58, [WOOD[3], WOOD[2], WOOD[1]]));
      poly([[53, 32], [56, 24], [60, 24], [62, 32], [62, 59], [53, 59]], grad(53, 24, 66, 58, [WOOD[2], WOOD[1], WOOD[0]]));
    });
    part(() => rect(6, 27, 56, 4, (x, y) => [WOOD[3], WOOD[2], WOOD[1], WOOD[0]][y - 27]));
    part(() => rect(10, 42, 48, 18, (x, y) => y === 42 ? WOOD[3] : y === 51 ? WOOD[0] : y === 52 ? WOOD[3] : y > 56 ? WOOD[1] : WOOD[2]));
    for (const [x, y, w] of [[14, 46, 8], [30, 45, 5], [44, 48, 9], [20, 55, 10], [40, 57, 6], [33, 48, 4]]) line(x, y, x + w, y, "#cc9c64");
    oval(48, 55, 2, 1, "#a87848");
    for (const [x, y] of [[10, 29], [57, 29], [10, 47], [57, 47], [10, 55], [57, 55]]) {
      rect(x, y, 2, 2, STEEL[1]); px(x, y, STEEL[3]); px(x + 1, y + 1, STEEL[0]);
    }
    star(16, 8, 3 * pulse(t, 6, 10, 13, 18), "#fff294");
    star(61, 17, 2 * pulse(t, 28, 32, 36, 42), "#fff294");
  }

  return function(frame = 0) {
    main.fill(0); ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return toy_wooden_toolbox_16bit;
},
function(){
const bmx_quarter_ramp_16bit = (() => {
  const N = 68, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0;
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
    const X = x + ox, Y = y + oy;
    if (X < 3 || Y < 3 || X > N - 4 || Y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[Y * N + X] = col(v);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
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
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function grad(x0, y0, x1, y1, ramp, d = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  function star(x, y, r, c = "#ffffff", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  function curve(a) {
    const th = Math.PI / 2 * (1 - a);
    return [17 + 39 * Math.cos(th), 17 + 38 * Math.sin(th)];
  }
  function art(t) {
    const front = [[10, 55]], back = [];
    for (let i = 0; i <= 16; i++) front.push(curve(i / 16));
    for (const p of front) back.push([p[0] - 6, p[1] - 8]);
    part(() => poly([[50, 9], [62, 9], [62, 17], [56, 17]], grad(50, 9, 62, 17, ["#c8d0e8", "#98a4c8"])));
    part(() => poly(front.concat(back.slice().reverse()), (x, y) => {
      const d = Math.hypot(x - 14, y - 12);
      return d > 42 ? "#5c6ca0" : d > 37 ? "#7484b8" : d > 30 ? "#8c9ccc" : "#a4b4de";
    }));
    for (let i = 3; i < 16; i += 4) line(front[i][0], front[i][1], back[i][0], back[i][1], "#56649a");
    path(back.slice(0, 17), "#dce4fc");
    part(() => poly(front.concat([[62, 17], [62, 59], [10, 59]]), "#e8ecf8"));
    poly([[36, 56], [48, 45], [48, 56]], "#3c78d8");
    poly([[52, 39], [59, 27], [59, 56], [52, 56]], "#2c64c4");
    poly([[22, 57], [32, 54], [32, 57]], "#3c78d8");
    for (const x of [20, 34, 50, 61]) {
      const th = Math.acos(Math.min(1, (x - 17) / 39));
      const top = x > 56 ? 17 : 17 + 38 * Math.sin(th);
      rect(x - 1, Math.ceil(top) + 1, 2, 59 - Math.ceil(top), "#1c4ca8");
      line(x - 1, Math.ceil(top) + 1, x - 1, 58, "#5c98f0");
    }
    line(35, 57, 49, 44, "#14387c", 2);
    line(51, 56, 60, 40, "#14387c", 2);
    part(() => rect(10, 56, 53, 4, (x, y) => y === 56 ? "#5c98f0" : y === 59 ? "#14387c" : "#2c64c4"));
    path(front, "#2c64c4", 3);
    path(front, "#7cb0ff");
    part(() => { line(55, 17, 49, 9, "#c8d0e0", 4); });
    line(54, 15, 49, 9, "#ffffff", 2);
    part(() => rect(55, 16, 8, 3, "#ffd42c"));
    for (let k = 0; k < 3; k++) {
      const p = ((t + k * 8) % 24) / 24;
      const a0 = Math.max(0, p * 1.25 - 0.3), a1 = Math.min(1, p * 1.25);
      if (a1 - a0 < 0.05) continue;
      const shift = [[-2, -3], [-4, -6], [-1, -2]][k];
      const pts = [];
      for (let i = 0; i <= 8; i++) {
        const q = curve(a0 + (a1 - a0) * i / 8);
        pts.push([q[0] + shift[0], q[1] + shift[1]]);
      }
      part(() => {
        path(pts, "#ffffff");
        path(pts.slice(5), "#ffffff", 2);
      }, "#34447c");
    }
    star(57, 7, 3 * pulse(t % 24, 14, 18, 20, 23), "#fff294");
  }

  return function(frame = 0) {
    main.fill(0); ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bmx_quarter_ramp_16bit;
},
function(){
const linen_wrap_apron_dress_16bit = (() => {
  const N = 68, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0;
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
    const X = x + ox, Y = y + oy;
    if (X < 3 || Y < 3 || X > N - 4 || Y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[Y * N + X] = col(v);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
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
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
      line(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(b) * rx, cy + Math.sin(b) * ry, c, w);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function grad(x0, y0, x1, y1, ramp, d = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const LINEN = ["#a89074", "#c4ac8c", "#dcc8a4", "#eedfbe", "#fcf2d8"];
  function art(t) {
    const sw = wave(t, 24);
    part(() => { arc(34, 8, 3, 3, -3.2, 1.6, "#c8d0e0", 2); line(34, 11, 34, 13, "#c8d0e0", 2); });
    part(() => path([[18, 22], [34, 13], [50, 22]], "#b8804c", 3));
    line(20, 20, 33, 13, "#eeb878");
    part(() => {
      poly([[20, 20], [26, 17], [30, 34], [24, 34]], LINEN[2]);
      poly([[48, 20], [42, 17], [38, 34], [44, 34]], LINEN[1]);
    });
    line(22, 20, 26, 32, LINEN[4]);
    part(() => {
      for (let x = 6; x <= 62; x++) {
        const s = Math.round(Math.sin(x / 5 - t * Math.PI / 12) * 1.8);
        for (let y = 33; y <= 62; y++) {
          const k = (y - 33) / 26;
          const half = 12 + 13 * k;
          const c = 34 + sw * 1.8 * k * k;
          const d = x - c;
          const hem = 58 + s + Math.round(2 * (1 - Math.abs(d) / half));
          if (Math.abs(d) > half || y > hem) continue;
          const u = d / half;
          const fold = Math.sin(u * 9.5 + sw * 0.7 * k);
          let l = 3 - (u > 0.35 ? 1 : 0) - (fold < -0.55 && y > 38 ? 1 : 0) + (fold > 0.7 && y > 38 ? 1 : 0) - (u > 0.8 ? 1 : 0);
          if (y >= hem - 2) l = y === hem - 2 ? l - 1 : l;
          px(x, y, (x * 3 + y * 5) % 11 === 0 ? LINEN[Math.max(0, l - 1)] : LINEN[Math.max(0, Math.min(4, l))]);
        }
      }
    });
    part(() => poly([[24, 26], [44, 26], [46, 35], [22, 35]], grad(22, 26, 46, 36, [LINEN[4], LINEN[3], LINEN[2]])));
    line(25, 27, 43, 27, LINEN[4]);
    for (let x = 26; x < 44; x += 3) px(x, 29, LINEN[0]);
    for (const x of [15, 44]) {
      part(() => poly([[x, 45], [x + 9, 44], [x + 9, 52], [x + 5, 54], [x + 1, 52]], x < 30 ? LINEN[3] : LINEN[2]), LINEN[0]);
      line(x + 1, 46, x + 8, 45, LINEN[0]);
    }
    part(() => rect(21, 34, 27, 4, (x, y) => y === 34 ? LINEN[4] : y === 37 ? LINEN[0] : LINEN[2]));
    const tail = (dir, ph) => {
      const a = Math.sin(t * Math.PI / 12 + ph);
      part(() => poly([[33, 38], [36, 38], [34 + dir * 9 + a * 2, 51], [34 + dir * 7 + a * 2, 53], [34 + dir * 5 + a * 2, 51], [34 + dir * 2 + a, 45]], grad(26, 38, 44, 54, [LINEN[4], LINEN[3], LINEN[2]])), "#6c5440");
      line(34 + dir, 40, 34 + dir * 6 + a * 1.5, 49, LINEN[1]);
    };
    tail(-1, 0);
    tail(1, 1.6);
    part(() => {
      poly([[33, 35], [24, 30], [20, 33], [21, 40], [25, 42], [33, 39]], grad(20, 30, 33, 42, [LINEN[4], LINEN[3], LINEN[2]]));
      poly([[35, 35], [44, 30], [48, 33], [47, 40], [43, 42], [35, 39]], grad(35, 30, 48, 42, [LINEN[3], LINEN[2], LINEN[1]]));
    }, "#6c5440");
    line(24, 34, 30, 37, LINEN[0]); line(44, 34, 38, 37, LINEN[0]);
    part(() => oval(34, 37, 3, 3, ball(34, 37, 3, 3, [LINEN[1], LINEN[2], LINEN[4]])), "#6c5440");
    for (const [x, y] of [[25, 24], [43, 24]]) { oval(x, y, 1, 1, "#8c5c34"); px(x, y - 1, "#d8a468"); }
  }

  return function(frame = 0) {
    main.fill(0); ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return linen_wrap_apron_dress_16bit;
},
function(){
const cranberry_spiced_wassail_16bit = (() => {
  const N = 68, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0;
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
    const X = x + ox, Y = y + oy;
    if (X < 3 || Y < 3 || X > N - 4 || Y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[Y * N + X] = col(v);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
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
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
      line(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(b) * rx, cy + Math.sin(b) * ry, c, w);
    }
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function tube(x0, x1, ramp, d = 0) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function grad(x0, y0, x1, y1, ramp, d = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  function star(x, y, r, c = "#ffffff", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const MUG = ["#6c0c20", "#9c1828", "#cc2c34", "#ee5044", "#ff9880"];
  function art(t) {
    const bob = Math.round(wave(t, 24));
    const curlSteam = (x0, ph, top) => {
      part(() => {
        for (let y = 26; y >= top; y--) {
          const k = (26 - y) / (26 - top);
          if (((26 - y) - t / 2 + ph * 4 + 96) % 12 >= 9) continue;
          const x = x0 + Math.sin(y * 0.42 + t * Math.PI / 12 + ph) * (1.5 + k * 2);
          px(x, y, "#ffffff");
          if (k < 0.7) px(x + 1, y, "#e4e8fa");
        }
      }, "#8c84ac");
    };
    curlSteam(19, 0, 8);
    curlSteam(30, 2, 5);
    curlSteam(41, 4, 10);
    part(() => { arc(48, 43, 12, 11, -1.7, 1.7, MUG[2], 5); });
    arc(48, 43, 13, 12, -1.3, 0.2, MUG[4]);
    part(() => {
      poly([[10, 32], [52, 32], [51, 52], [47, 59], [41, 62], [21, 62], [15, 59], [11, 52]], tube(8, 54, MUG, 0.7));
    });
    line(15, 37, 15, 49, "#ffc4b0", 2);
    px(16, 53, "#ffc4b0");
    const band = tube(8, 54, ["#8c5408", "#c4860c", "#f0b820", "#ffe058", "#fff8b4"]);
    rect(11, 39, 41, 2, band);
    rect(14, 56, 35, 2, band);
    for (let x = 14; x < 50; x += 6) { px(x, 43, "#ffe058"); px(x + 3, 54, "#ffe058"); }
    part(() => {
      poly([[30, 49], [23, 44], [22, 48], [18, 49], [23, 52]], "#2c9c4c");
      poly([[32, 49], [39, 44], [40, 48], [44, 49], [39, 52]], "#1c7c40");
    }, "#0c3c24");
    line(22, 48, 29, 49, "#8cdc7c"); line(33, 49, 40, 48, "#5cbc60");
    for (const [x, y] of [[29, 48], [33, 48], [31, 51]]) {
      part(() => oval(x, y, 1.6, 1.6, "#ff5048"), "#5c0818");
      px(x - 1, y - 1, "#ffd8c8");
    }
    part(() => oval(31, 31, 21, 7, grad(10, 24, 52, 38, [MUG[4], MUG[3], MUG[2]])));
    oval(31, 31.5, 18, 5, "#5c0418");
    oval(31, 32.5, 17, 4, "#86082c");
    arc(31, 32, 13, 3, 0.3, 2.2, "#c41c44");
    off(0, bob, () => {
      part(() => { oval(20, 30, 7, 4, "#d8282c"); oval(20, 29, 6, 3, "#ffe8a0"); });
      oval(20, 29, 4, 2, "#fff6c8");
      px(19, 29, "#8c4c14"); px(21, 29, "#8c4c14"); px(20, 30, "#e4b050");
    });
    off(0, -bob, () => {
      const star8 = [];
      for (let k = 0; k < 16; k++) {
        const a = k * Math.PI / 8, r = k % 2 ? 2 : 6;
        star8.push([34 + Math.cos(a) * r, 33 + Math.sin(a) * r * 0.65]);
      }
      part(() => poly(star8, "#a8602c"), "#2c0c08");
      oval(34, 33, 1.4, 1, "#f0b468");
      px(31, 32, "#d8904c"); px(37, 34, "#d8904c"); px(34, 30, "#d8904c");
    });
    part(() => line(38, 31, 52, 14, "#a85824", 4));
    line(38, 29, 50, 14, "#e09854");
    line(41, 30, 53, 16, "#6c3010");
    part(() => oval(52, 14, 2.2, 2.2, "#c87c3c"));
    oval(52, 14, 1, 1, "#5c2408");
    arc(31, 32, 7, 1.5, 3.4, 4.6, "#ff8c94");
    star(56, 27, 3 * pulse(t, 6, 10, 14, 20), "#fff294");
    star(9, 22, 3 * pulse(t, 28, 32, 36, 42), "#fff294");
  }

  return function(frame = 0) {
    main.fill(0); ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cranberry_spiced_wassail_16bit;
},
function(){
const filigree_hair_comb_16bit = (() => {
  const N = 68, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0;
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
    const X = x + ox, Y = y + oy;
    if (X < 3 || Y < 3 || X > N - 4 || Y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[Y * N + X] = col(v);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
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
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
      line(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(b) * rx, cy + Math.sin(b) * ry, c, w);
    }
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function star(x, y, r, c = "#ffffff", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const SILVER = ["#5c6488", "#8c94b4", "#bcc4dc", "#e4eafa", "#ffffff"];
  function pearl(x, y, r, glow) {
    part(() => oval(x, y, r, r, ball(x, y, r, r, glow ? ["#d8c8dc", "#f4e8f4", "#fffaf8", "#ffffff"] : ["#a498bc", "#d4c8dc", "#f4ecf0", "#ffffff"])), "#3c2c54");
    px(x - 1, y - 2, "#ffffff"); px(x - 2, y - 1, "#ffffff");
    px(x + 1, y + 2, "#ffd0e0");
  }
  function art(t) {
    off(0, Math.round(wave(t, 48)), () => {
      part(() => {
        for (let k = 0; k < 8; k++) {
          const x = 12 + k * 6.3, len = 60 - Math.abs(k - 3.5) * 1.5;
          const lean = (k - 3.5) * 0.6;
          poly([[x - 1.5, 40], [x + 1.5, 40], [x + lean + 0.5, len], [x + lean - 0.5, len]], k < 3 ? SILVER[3] : k < 6 ? SILVER[2] : SILVER[1]);
          line(x - 1, 41, x + lean - 0.5, len - 3, k < 6 ? SILVER[4] : SILVER[3]);
        }
      });
      const shine = x => {
        const d = x - ((t * 2.2) % 84 - 8);
        return d >= 0 && d < 6;
      };
      const metal = (x, y) => shine(x + (y - 24) * 0.4) ? SILVER[4] : y < 20 ? SILVER[3] : y < 29 ? SILVER[2] : SILVER[1];
      part(() => { arc(34, 36, 26, 26, Math.PI, Math.PI * 2, metal, 2); }, "#342c58");
      const curl = (cx, cy, r, a0, dir) => {
        const pts = [];
        for (let i = 0; i <= 22; i++) {
          const a = a0 + dir * i * 0.4, k = r * (1 - i / 32);
          pts.push([cx + Math.cos(a) * k, cy + Math.sin(a) * k]);
        }
        part(() => path(pts, metal), "#342c58");
      };
      for (const d of [-1, 1]) {
        const a = d < 0 ? 0 : Math.PI;
        part(() => {
          path([[34, 35], [34 + d * 4, 30], [34 + d * 7, 31]], metal);
          path([[34, 26], [34 + d * 5, 20], [34 + d * 9, 18]], metal);
          path([[34 + d * 16, 33], [34 + d * 20, 27], [34 + d * 23, 27]], metal);
        }, "#342c58");
        curl(34 + d * 12, 29, 6, a, -d);
        curl(34 + d * 7, 17, 4, a + Math.PI, d);
        curl(34 + d * 20, 33, 3, a, d);
      }
      part(() => line(34, 17, 34, 36, metal, 2), "#342c58");
      part(() => rect(6, 37, 57, 4, (x, y) => shine(x) ? SILVER[4] : [SILVER[4], SILVER[3], SILVER[2], SILVER[0]][y - 37]));
      for (let x = 10; x < 61; x += 4) { px(x, 39, SILVER[0]); px(x + 1, 38, SILVER[4]); }
      const spots = [[9, 27, 3], [18, 16, 3.4], [34, 11, 4.4], [50, 16, 3.4], [59, 27, 3]];
      spots.forEach(([x, y, r], k) => {
        const p = pulse((t - k * 8 + 48) % 48, -1, 3, 6, 11);
        pearl(x, y, r, p > 0.3);
        star(x - 2, y - 2, 3 * p);
      });
      pearl(34, 24, 2.6, false);
      star(16, 35, 3 * pulse(t, 38, 41, 44, 47), "#d8f0ff");
    });
  }

  return function(frame = 0) {
    main.fill(0); ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return filigree_hair_comb_16bit;
},
function(){
const terrazzo_stone_slab_16bit = (() => {
  const N = 68, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0;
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
    const X = x + ox, Y = y + oy;
    if (X < 3 || Y < 3 || X > N - 4 || Y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[Y * N + X] = col(v);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function star(x, y, r, c = "#ffffff", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  const CHIPS = [
    [16, 15, 4, 0], [28, 14, 3, 1], [39, 17, 5, 2], [51, 15, 3, 3], [22, 23, 3, 3], [31, 22, 4, 0], [48, 24, 4, 1], [57, 28, 3, 2],
    [13, 29, 4, 2], [24, 33, 5, 1], [37, 31, 3, 3], [44, 36, 5, 0], [54, 39, 4, 3], [15, 41, 3, 0], [32, 41, 4, 2], [50, 45, 2, 1],
    [21, 44, 2, 3], [40, 45, 2, 1], [18, 35, 2, 1], [35, 14, 2, 0], [46, 31, 2, 2], [10, 45, 3, 1], [29, 29, 2, 2], [58, 45, 3, 0]
  ];
  const TONE = [["#c4583c", "#ee9474", "#8c3424"], ["#2c3c74", "#6478b8", "#182450"], ["#d49c2c", "#f8d474", "#9c6c14"], ["#3c8c5c", "#7cc894", "#22603c"]];
  function art(t) {
    const band = (t * 3) % 144 - 14;
    const gloss = (x, y) => {
      const d = x + y - 8 - band;
      return (d >= 0 && d < 6) || (d >= 9 && d < 11);
    };
    part(() => poly([[6, 49], [61, 49], [61, 60], [6, 60]], (x, y) => y < 51 ? "#c8b48c" : y > 57 ? "#98805c" : "#b49c74"));
    part(() => poly([[11, 9], [56, 9], [62, 50], [5, 50]], (x, y) => {
      if (gloss(x, y)) return "#fffdf2";
      if ((x * 7 + y * 13) % 17 === 0) return "#d8c8a4";
      const s = (x + y) / 112;
      return s < 0.4 ? "#f8eed4" : s < 0.75 ? "#f0e2c0" : "#e4d2ac";
    }));
    CHIPS.forEach(([x, y, r, c], k) => {
      const pts = [];
      const n = 4 + k % 2;
      for (let i = 0; i < n; i++) {
        const a = i * Math.PI * 2 / n + k * 0.9;
        const d = r * (0.8 + ((k + i * 3) % 4) * 0.15);
        pts.push([Math.max(12, Math.min(57, x + Math.cos(a) * d)), Math.max(10, Math.min(47, y + Math.sin(a) * d * 0.8))]);
      }
      poly(pts, (i, j) => gloss(i, j) ? TONE[c][1] : i - x + j - y > r * 0.7 ? TONE[c][2] : TONE[c][0]);
      px(pts[2][0], pts[2][1], TONE[c][1]);
    });
    for (let k = 0; k < 40; k++) {
      const x = 12 + (k * 29) % 45, y = 11 + (k * 17) % 37;
      px(x, y, TONE[k % 4][k % 3 === 0 ? 1 : 0]);
    }
    line(12, 10, 55, 10, "#fffdf2");
    line(5, 50, 62, 50, "#fff6dc");
    [[12, 53, 3, 0], [23, 56, 2, 1], [33, 54, 3, 2], [44, 56, 2, 3], [53, 53, 3, 1], [39, 58, 1, 0], [18, 58, 1, 3], [58, 57, 2, 2]].forEach(([x, y, r, c]) => {
      poly([[x - r, y], [x, y - r * 0.7], [x + r, y + 1], [x - 1, y + r * 0.8]], TONE[c][0]);
      px(x - 1, y - 1, TONE[c][1]);
    });
    star(16, 13, 4 * pulse(t, 2, 6, 10, 16));
    star(52, 41, 4 * pulse(t, 24, 28, 32, 38));
  }

  return function(frame = 0) {
    main.fill(0); ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return terrazzo_stone_slab_16bit;
},
function(){
const sanshin_okinawa_lute_16bit = (() => {
  const N = 68, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0;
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
    const X = x + ox, Y = y + oy;
    if (X < 3 || Y < 3 || X > N - 4 || Y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[Y * N + X] = col(v);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }

  const BX = 22, BY = 44, R2 = 0.7071;
  const at = (u, v) => [BX + (u + v) * R2, BY + (v - u) * R2];
  function art(t) {
    part(() => path([at(10, 0), at(40, 0)], "#241828", 5));
    path([at(12, -1.5), at(38, -1.5)], "#6c5878");
    part(() => {
      path([at(39, 0), at(44, -1), at(47, -3), at(47, -6)], "#2c1e30", 5);
    });
    path([at(40, -2), at(45, -3)], "#8c749c");
    const peg = (u, d) => {
      part(() => path([at(u, d * 2), at(u, d * 9)], "#3c2c40", 3));
      part(() => { const p = at(u, d * 9); oval(p[0], p[1], 1.6, 1.6, "#f4e4bc"); });
    };
    peg(38, -1); peg(34, 1); peg(29, -1);
    const body = (du, dv, c) => {
      for (let y = 22; y <= 66; y++) {
        for (let x = 2; x <= 46; x++) {
          const u = ((x - BX) - (y - BY)) * R2, v = ((x - BX) + (y - BY)) * R2;
          const q = Math.pow(Math.abs(u / du), 3) + Math.pow(Math.abs(v / dv), 3);
          if (q <= 1) px(x, y, typeof c === "function" ? c(x, y, u, v) : c);
        }
      }
    };
    part(() => off(2, 2, () => body(13, 13.5, "#4c2414")));
    part(() => body(13, 13.5, (x, y, u, v) => {
      if (Math.abs(u) < 10 && Math.abs(v) < 10.5) return "#a86830";
      const s = Math.floor(v - u + 80);
      const g = Math.floor(u + v + 80);
      if (s % 5 === 0 && g % 3 !== 0) return "#ffd858";
      if (g % 6 === 0) return "#f0a828";
      return x + y < 66 ? "#ec4438" : x + y < 76 ? "#c4242c" : "#8c1424";
    }));
    part(() => body(9.5, 10, (x, y, u, v) => {
      const a = ((x + y) % 6 + 6) % 6, b = ((x - y) % 6 + 6) % 6;
      const center = Math.abs(u * 0.4) + Math.abs(v) < 6;
      if (a === 0 || b === 0) return center ? "#4c3424" : "#8c7048";
      if (a === 3 && b === 3) return center ? "#7c5c38" : "#b89c68";
      return u - v > 5 ? "#fff0cc" : center && (a < 3) !== (b < 3) ? "#b8945c" : u - v > -6 ? "#ecd8a8" : "#d4bc88";
    }), "#3c1c0c");
    part(() => path([at(-6, -4), at(-6, 4)], "#f4e4bc", 2));
    part(() => path([at(-11, -3), at(-11, 3)], "#c42c2c", 2));
    [-3, 0, 3].forEach((v, k) => {
      const s = (t - k * 8 + 48) % 24;
      const amp = s < 16 ? 1.9 * (1 - s / 16) : 0;
      const pts = [];
      for (let i = 0; i <= 14; i++) {
        const u = -10 + i * 3.4;
        const q = i / 14;
        pts.push(at(u, v * (1 - q * 0.55) + Math.sin(q * Math.PI) * amp * Math.sin(t * 2.4 + k)));
      }
      path(pts, ["#ffffff", "#fff0a0", "#ffffff"][k]);
    });
    path([at(36, -3), at(36, 3)], "#f4e4bc");
    const note = (x, y, ph, c, edge) => {
      const p = (t + ph) % 24;
      if (p > 19) return;
      const yy = y - Math.floor(p / 3);
      const xx = x + Math.round(Math.sin(p / 4) * 2);
      part(() => {
        oval(xx, yy, 2, 1.6, c);
        line(xx + 2, yy, xx + 2, yy - 7, c);
        line(xx + 3, yy - 6, xx + 5, yy - 4, c);
      }, edge);
    };
    note(12, 20, 0, "#ff8cb0", "#5c1434");
    note(25, 14, 8, "#5cd8f0", "#0c3c64");
    note(48, 45, 16, "#ffd42c", "#5c3408");
  }

  return function(frame = 0) {
    main.fill(0); ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sanshin_okinawa_lute_16bit;
},
function(){
const bridge_love_lock_fence_16bit = (() => {
  const N = 68, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0;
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
    const X = x + ox, Y = y + oy;
    if (X < 3 || Y < 3 || X > N - 4 || Y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[Y * N + X] = col(v);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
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
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
      line(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(b) * rx, cy + Math.sin(b) * ry, c, w);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function star(x, y, r, c = "#ffffff", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  const IRON = ["#0c2c28", "#16463c", "#246454", "#3c8870", "#78bc9c"];
  const LOCK = {
    r: ["#8c1424", "#d42c34", "#ff6450", "#ffc0a8"],
    y: ["#94600c", "#d49c14", "#ffd034", "#fff4a8"],
    b: ["#14388c", "#2464cc", "#48a0f4", "#c0e8ff"],
    p: ["#98285c", "#e0508c", "#ff8cb8", "#ffd8e8"]
  };
  function padlock(x, y, w, h, c, sw, heart) {
    const R = LOCK[c];
    part(() => { arc(x + sw * 0.4, y, w * 0.3, 3.5, Math.PI, Math.PI * 2, "#d4dcec"); line(x - w * 0.3 + sw * 0.4, y, x - w * 0.3 + sw, y + 3, "#d4dcec"); line(x + w * 0.3 + sw * 0.4, y, x + w * 0.3 + sw, y + 3, "#98a0b8"); });
    const x0 = Math.round(x - w / 2 + sw), y0 = y + 2;
    part(() => {
      if (heart) {
        oval(x0 + w * 0.27, y0 + 3, w * 0.27, 3, R[2]);
        oval(x0 + w * 0.73, y0 + 3, w * 0.27, 3, R[1]);
        poly([[x0, y0 + 3], [x0 + w, y0 + 3], [x0 + w / 2, y0 + h + 1]], (i, j) => i < x0 + w / 2 ? R[2] : R[1]);
      } else {
        for (let j = 0; j < h; j++) {
          const cut = j === 0 || j === h - 1 ? 1 : 0;
          for (let i = cut; i < w - cut; i++) px(x0 + i, y0 + j, j === 0 || i < 2 ? R[2] : i > w - 3 || j === h - 1 ? R[0] : R[1]);
        }
      }
    });
    px(x0 + 1, y0 + 1, R[3]); px(x0 + 2, y0 + 1, R[3]); px(x0 + 1, y0 + 2, R[3]);
    const kx = x0 + Math.floor(w / 2), ky = y0 + Math.floor(h / 2);
    rect(kx - 1, ky - 1, 2, 2, K);
    px(kx - 1, ky + 1, K);
  }
  function art(t) {
    part(() => {
      for (let k = -4; k < 8; k++) {
        for (let y = 18; y <= 52; y++) {
          const a = 9 + k * 11 + (y - 18) * 0.65, b = 9 + k * 11 + 34 - (y - 18) * 0.65;
          if (a > 9 && a < 58) { px(a, y, IRON[3]); px(a + 1, y, IRON[2]); }
          if (b > 9 && b < 58) { px(b, y, IRON[2]); px(b + 1, y, IRON[1]); }
        }
      }
    });
    for (const x of [6, 56]) {
      part(() => rect(x, 13, 6, 47, (i, j) => [IRON[4], IRON[3], IRON[2], IRON[2], IRON[1], IRON[0]][i - x]));
      part(() => oval(x + 2.5, 9, 3.5, 3.5, ball(x + 2.5, 9, 3.5, 3.5, IRON)));
      part(() => rect(x - 1, 58, 8, 4, (i, j) => j === 58 ? IRON[3] : IRON[1]));
    }
    for (const [y, h] of [[14, 6], [51, 5]]) {
      part(() => rect(10, y, 48, h, (x, j) => j === y ? IRON[4] : j === y + 1 ? IRON[3] : j === y + h - 1 ? IRON[0] : IRON[2]));
      for (let x = 14; x < 56; x += 8) px(x, y + 3, IRON[4]);
    }
    const s = k => Math.round(Math.sin(t * Math.PI / 12 + k * 1.9) * 1.4);
    padlock(16, 19, 10, 9, "r", s(0), false);
    padlock(28, 20, 9, 8, "b", 0, false);
    padlock(40, 19, 11, 10, "y", s(2), false);
    padlock(51, 21, 9, 9, "p", 0, true);
    padlock(21, 33, 11, 10, "p", 0, true);
    padlock(34, 31, 9, 8, "r", s(3), true);
    padlock(46, 34, 10, 9, "b", s(1), false);
    padlock(14, 46, 8, 7, "y", 0, false);
    padlock(29, 45, 10, 9, "y", s(5), false);
    padlock(53, 46, 8, 7, "r", s(4), false);
    padlock(41, 48, 8, 7, "b", 0, false);
    [[13, 23], [39, 23], [44, 38], [26, 49], [50, 26], [19, 37]].forEach(([x, y], k) => {
      star(x, y, 4 * pulse((t - k * 8 + 48) % 48, -1, 3, 5, 10));
    });
  }

  return function(frame = 0) {
    main.fill(0); ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bridge_love_lock_fence_16bit;
},
function(){
const cobble_gutter_stream_16bit = (() => {
  const N = 68, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0;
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
    const X = x + ox, Y = y + oy;
    if (X < 3 || Y < 3 || X > N - 4 || Y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[Y * N + X] = col(v);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? col(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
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
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
      line(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(b) * rx, cy + Math.sin(b) * ry, c, w);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }

  const STONE = ["#4c4c64", "#6c6c84", "#8c8ea4", "#aeb2c4", "#d4d8e4"];
  function stone(x, y, rx, ry, k) {
    const R = k % 3 === 0 ? ["#584c60", "#786c7c", "#988c98", "#b8acb4", "#dcd0d4"] : STONE;
    part(() => oval(x, y, rx, ry, ball(x, y, rx + 0.5, ry + 0.5, R, 0.5)), "#2c2840");
    px(x - rx * 0.4, y - ry * 0.5, R[4]);
  }
  const mid = y => 34 + Math.sin((y - 8) / 13) * 4;
  function art(t) {
    part(() => rect(6, 54, 56, 8, (x, y) => y < 57 ? "#8c6444" : (x * 5 + y * 3) % 13 === 0 ? "#a88058" : y > 59 ? "#4c3024" : "#6c4830"));
    part(() => rect(6, 9, 56, 46, "#545068"));
    const rows = [[13, 0], [21, 1], [29, 0], [37, 1], [45, 0], [51.5, 1]];
    rows.forEach(([y, o], r) => {
      const m = mid(y), ry = r === 5 ? 2.5 : 3.6;
      const left = o ? [[9.5, 3], [17, 4.5]] : [[11.5, 5], [20, 3.5]];
      left.forEach(([x, rx], k) => { if (x + rx < m - 11) stone(x, y, rx, ry, r + k); else stone((x - rx + m - 11) / 2, y, (m - 11 - x + rx) / 2, ry, r + k); });
      const right = o ? [[50, 4.5], [58.5, 3]] : [[48, 3], [56, 5]];
      right.forEach(([x, rx], k) => { if (x - rx > m + 11) stone(x, y, rx, ry, r + k + 1); else stone((x + rx + m + 11) / 2, y, (x + rx - m - 11) / 2, ry, r + k + 1); });
    });
    for (let y = 9; y <= 54; y++) {
      const m = mid(y);
      for (let x = Math.round(m - 8); x <= Math.round(m + 8); x++) {
        const d = x - m;
        let c = d < -5 ? "#1c6c9c" : d < -2 ? "#2c94c4" : d < 5 ? "#44b8dc" : "#6cd4ec";
        const flow = ((y - t + Math.round(Math.sin(x * 0.9) * 3 + Math.abs(d) * 0.5)) % 12 + 12) % 12;
        if (flow === 0 && (x + Math.floor(y / 12)) % 4 !== 0) c = "#c4f4ff";
        else if (flow === 1 && Math.abs(d) < 4) c = "#8ce0f4";
        if (((y * 3 - t * 3 + x * 7) % 72 + 72) % 72 === 0) c = "#ffffff";
        px(x, y, c);
      }
    }
    for (const side of [-1, 1]) {
      for (let k = 0; k < 6; k++) {
        const y = 9 + k * 8 + (side > 0 ? 1 : 0);
        part(() => {
          for (let j = y; j < Math.min(y + 7, 55); j++) {
            const x = Math.round(mid(j) + side * 10) - 2;
            for (let i = 0; i < 5; i++) px(x + i, j, j === y ? "#e4e8f0" : i === 0 ? "#c4c8d8" : i === 4 ? "#6c6c84" : "#a4a8bc");
          }
        }, "#2c2840");
      }
    }
    const ly = 4 + ((t + 22) % 48) / 48 * 62;
    const lx = mid(ly) + Math.round(Math.sin(t * Math.PI / 12) * 2);
    const clip = c => (x, y) => y >= 13 && y <= 53 ? c : null;
    arc(lx, ly + 2, 7, 3, 3.6, 5.8, clip("#c4f4ff"));
    part(() => {
      poly([[lx - 6, ly + 3], [lx - 3, ly - 2], [lx + 2, ly - 4], [lx + 6, ly - 5], [lx + 4, ly], [lx, ly + 3]], (x, y) => y >= 13 && y <= 53 ? (x - lx + y - ly < 0 ? "#8cdc4c" : "#3ca440") : null);
    }, "#14482c");
    line(lx - 6, ly + 3, lx + 4, ly - 4, clip("#d4f48c"));
    part(() => {
      rect(Math.round(mid(9)) - 11, 6, 23, 8, (x, y) => y < 8 ? "#d4d8e4" : y > 11 ? "#6c6c84" : "#a4a8bc");
    }, "#2c2840");
    const gx = Math.round(mid(12));
    oval(gx, 13, 7, 3, "#14243c");
    for (let x = gx - 7; x <= gx + 7; x++) px(x, 15, (x + t) % 4 < 2 ? "#c4f4ff" : "#44b8dc");
    for (const x of [gx - 7, gx + 5]) line(x, 7, x, 12, "#8c8ea4");
    for (const [x, y] of [[9, 25], [57, 41], [12, 49], [55, 17]]) {
      line(x, y, x - 1, y - 3, "#54a844"); line(x + 1, y, x + 2, y - 2, "#8cd45c"); px(x, y, "#2c7c3c");
    }
  }

  return function(frame = 0) {
    main.fill(0); ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cobble_gutter_stream_16bit;
}
]);
