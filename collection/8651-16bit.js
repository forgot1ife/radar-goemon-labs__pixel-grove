window.pixelBatch("8651-16bit",[
function(){
const street_harbor_life_ladder_16bit = (() => {
  const N = 72, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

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
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = rgb(v);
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
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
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
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? rgb(edge) : 0, e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function mod(a, m) { return ((a % m) + m) % m; }
  function star(x, y, r, c = "#fffef2", edge = null) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  // 周期内の指定コマで一度だけ光る十字
  function twinkle(t, at, x, y, c, edge) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, seed) {
    for (let j = 0; j < 3; j++) {
      const k = mod(t / 48 * 2 + j / 3 + seed, 1);
      const len = 3 + Math.round(3 * Math.sin(k * Math.PI));
      if (k > 0.92) continue;
      const by = y - k * h;
      part(() => {
        for (let i = 0; i < len; i++) {
          const sx = x + Math.sin(i * 0.8 + k * 9 + seed * 6) * 1.6;
          rect(sx, by - i, k < 0.6 ? 2 : 1, 1, i > len - 3 ? "#ffffff" : "#e8edf8");
        }
      }, "#9d93b4");
    }
  }

  const art = function (t) {
  const stone = ["#575c73", "#71788c", "#8e95a6", "#abb1be", "#c8ccd4"];
  part(() => rect(8, 12, 56, 46, "#60667c"));
  for (let r = 0; r < 6; r++) {
    const y = 13 + r * 8, off = r % 2 ? 7 : 0;
    for (let x = 8 - off; x < 64; x += 14) {
      const a = Math.max(9, x + 1), b = Math.min(62, x + 13);
      if (b - a < 2) continue;
      const s = (r * 3 + Math.floor((x + 14) / 14)) % 2;
      rect(a, y, b - a + 1, 7, stone[2 + s]);
      rect(a, y, b - a + 1, 1, stone[3 + s]);
      rect(a, y + 6, b - a + 1, 1, stone[1]);
      px(a + 3, y + 3, stone[1]); px(a + 7, y + 4, stone[4]);
    }
  }
  part(() => rect(23, 14, 26, 44, (x) => x < 27 ? "#2c2c45" : x > 45 ? "#575a75" : "#3d3f5a"));
  part(() => {
    rect(6, 8, 60, 7, stone[3]);
    rect(6, 8, 60, 2, stone[4]);
    rect(6, 13, 60, 2, stone[1]);
    for (const x of [20, 36, 52]) rect(x, 8, 1, 7, stone[1]);
  });
  const Y = ["#a8690f", "#e39a12", "#ffcc22", "#ffe34a", "#fff6a8"];
  part(() => {
    for (let y = 19; y < 58; y += 7) { rect(31, y, 11, 2, Y[2]); rect(31, y, 11, 1, Y[3]); rect(31, y + 2, 11, 1, Y[0]); }
  });
  for (const x of [28, 41]) {
    part(() => {
      rect(x, 9, 3, 50, Y[2]); rect(x, 9, 1, 50, Y[4]); rect(x + 2, 9, 1, 50, Y[1]);
      const d = x < 36 ? -1 : 1;
      arc(x + 1 + d * 3, 9, 3, 4, Math.PI, Math.PI * 2, Y[2], 3);
      rect(x + d * 6, 8, 3, 4, Y[1]);
    });
    for (const y of [24, 40]) { px(x + 1, y, "#7a4a10"); }
  }
  part(() => { arc(15, 34, 4, 5, 0, Math.PI * 2, "#4a4458", 2); rect(13, 27, 5, 3, "#343046"); });
  for (const [x, y] of [[11, 49], [13, 51], [20, 50], [52, 48], [57, 50], [60, 47], [24, 52], [47, 51]]) {
    oval(x, y, 2, 1, "#4f8f5a"); px(x, y - 1, "#86bd6a"); px(x + 1, y + 3, "#3c7450");
  }
  const surf = (x) => 54 + Math.round(1.8 * wave(t, 48, x * 0.28) + 0.8 * wave(t, 24, -x * 0.5));
  part(() => {
    for (let x = 5; x <= 66; x++) {
      const s = surf(x);
      for (let y = s; y <= 66; y++) {
        const d = y - s;
        if (y > 63 && (x < 5 + (y - 63) * 2 || x > 66 - (y - 63) * 2)) continue;
        px(x, y, d < 1 ? "#e6fbff" : d < 2 ? "#8fe0ee" : d < 5 ? "#3fa9d4" : d < 9 ? "#2b78b8" : "#22558f");
      }
    }
  });
  for (let i = 0; i < 4; i++) {
    const x = 9 + i * 15 + Math.round(3 * wave(t, 48, i * 2));
    rect(x, 60 + (i % 2) * 3, 5, 1, "#8fe0ee");
  }
  const f = Math.round(wave(t, 24));
  for (const x of [29, 42]) {
    const s = surf(x);
    rect(x - 3 - f, s, 3, 1, "#ffffff"); rect(x + 3 + f, s + 1, 3, 1, "#ffffff");
    px(x - 2, s - 2 - Math.max(0, f), "#e6fbff");
    rect(x, s + 4, 2, 2, "#c9a52e"); rect(x + f, s + 7, 2, 1, "#8f8a50");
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
return street_harbor_life_ladder_16bit;
},
function(){
const sci_copper_eddy_current_16bit = (() => {
  const N = 72, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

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
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = rgb(v);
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
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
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
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? rgb(edge) : 0, e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function mod(a, m) { return ((a % m) + m) % m; }
  function star(x, y, r, c = "#fffef2", edge = null) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  // 周期内の指定コマで一度だけ光る十字
  function twinkle(t, at, x, y, c, edge) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, seed) {
    for (let j = 0; j < 3; j++) {
      const k = mod(t / 48 * 2 + j / 3 + seed, 1);
      const len = 3 + Math.round(3 * Math.sin(k * Math.PI));
      if (k > 0.92) continue;
      const by = y - k * h;
      part(() => {
        for (let i = 0; i < len; i++) {
          const sx = x + Math.sin(i * 0.8 + k * 9 + seed * 6) * 1.6;
          rect(sx, by - i, k < 0.6 ? 2 : 1, 1, i > len - 3 ? "#ffffff" : "#e8edf8");
        }
      }, "#9d93b4");
    }
  }

  const art = function (t) {
  const CU = ["#5a2418", "#8c3a20", "#bd5a2c", "#e0834a", "#f8b478", "#ffdcae"];
  part(() => { oval(36, 62, 22, 4, vgrad(58, 66, ["#c48a52", "#9a6236", "#6e4028"])); });
  part(() => rect(23, 12, 26, 48, tube(23, 49, CU)));
  part(() => oval(36, 59, 13, 3, tube(23, 49, CU)));
  part(() => oval(36, 12, 13, 5, tube(23, 49, CU)));
  part(() => { oval(36, 12, 9, 3, "#3a1a18"); oval(37, 13, 7, 1, "#5c2a20"); }, null);
  part(() => rect(27, 20, 18, 33, (x, y) => x < 29 ? "#2b2242" : x > 42 ? "#4c4470" : "#38305a"));
  const u = mod(t + 22, 48) / 48;
  const my = Math.round(5 + u * 50);
  const inWin = (x, y) => x >= 27 && x <= 44 && y >= 20 && y <= 52;
  const clip = (c) => (x, y) => inWin(x, y) ? (typeof c === "function" ? c(x, y) : c) : null;
  const ring = (cy, rx) => {
    for (let a = 0; a < 72; a++) {
      const th = a / 72 * Math.PI * 2;
      const x = 36 + Math.cos(th) * rx, y = cy + Math.sin(th) * 2.4;
      px(x, y, clip(mod(a - t * 3, 24) < 5 ? "#ffffff" : "#48c8ff"));
    }
  };
  ring(my - 4, 8);
  const MG = ["#565c7c", "#8a93b2", "#c0cade", "#eaf2ff", "#ffffff"];
  part(() => {
    rect(30, my + 1, 13, 12, clip(tube(30, 43, MG)));
    oval(36, my + 13, 6, 2, clip(tube(30, 43, MG)));
  }, "#120c22");
  part(() => oval(36, my + 1, 6, 2, clip("#f4f8ff")), "#120c22");
  oval(36, my + 1, 3, 1, clip("#aab4cc"));
  line(32, my + 4, 32, my + 12, clip("#ffffff"));
  ring(my + 17, 8);
  ring(my + 21, 5);
  line(43, 23, 43, 27, "#c9c0ee");
  for (const y of [18, 53]) {
    part(() => { rect(21, y, 30, 4, tube(21, 51, CU)); rect(21, y, 30, 1, tube(21, 51, ["#8c3a20", "#e0834a", "#ffdcae"])); });
    px(25, y + 2, "#5a2418"); px(36, y + 2, "#5a2418"); px(46, y + 2, "#5a2418");
  }
  line(27, 26, 27, 48, "#ffdcae");
  const glow = wave(t, 16);
  for (const s of [-1, 1]) {
    arc(36, my + 7, 19 + glow, 9, s < 0 ? 2.7 : -0.45, s < 0 ? 3.55 : 0.45, "#4aa8f0", 2);
  }
  twinkle(t, 6, 26, 39, "#ffe9c4");
  twinkle(t, 30, 45, 9, "#ffffff", "#8c3a20");
};

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sci_copper_eddy_current_16bit;
},
function(){
const terr_granite_tor_stack_16bit = (() => {
  const N = 72, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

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
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = rgb(v);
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
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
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
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? rgb(edge) : 0, e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function mod(a, m) { return ((a % m) + m) % m; }
  function star(x, y, r, c = "#fffef2", edge = null) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  // 周期内の指定コマで一度だけ光る十字
  function twinkle(t, at, x, y, c, edge) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, seed) {
    for (let j = 0; j < 3; j++) {
      const k = mod(t / 48 * 2 + j / 3 + seed, 1);
      const len = 3 + Math.round(3 * Math.sin(k * Math.PI));
      if (k > 0.92) continue;
      const by = y - k * h;
      part(() => {
        for (let i = 0; i < len; i++) {
          const sx = x + Math.sin(i * 0.8 + k * 9 + seed * 6) * 1.6;
          rect(sx, by - i, k < 0.6 ? 2 : 1, 1, i > len - 3 ? "#ffffff" : "#e8edf8");
        }
      }, "#9d93b4");
    }
  }

  const art = function (t) {
  const G = ["#5f5a70", "#827d8e", "#a7a2ac", "#c8c4c6", "#e6e3df", "#f8f6ee"];
  part(() => {
    poly([[6, 66], [10, 58], [20, 53], [36, 51], [52, 54], [62, 59], [66, 66]], vgrad(51, 66, ["#a6d65a", "#72b446", "#4a8c3a", "#336636"]));
  });
  const rock = (pts, cx, cy, rx, ry, seed) => {
    part(() => poly(pts, ball(cx - 2, cy - 1, rx * 1.15, ry * 1.5, G, 0.7)));
    for (let i = 0; i < 16; i++) {
      const x = cx - rx + 4 + mod(i * 13 + seed * 7, rx * 2 - 8);
      const y = cy - ry + 3 + mod(i * 7 + seed * 3, ry * 2 - 5);
      px(x, y, i % 3 ? "#827d8e" : "#f8f6ee");
    }
  };
  rock([[17, 45], [22, 42], [46, 41], [55, 44], [57, 50], [52, 55], [22, 56], [15, 51]], 36, 48, 21, 8, 1);
  rock([[23, 32], [30, 30], [54, 31], [60, 35], [58, 41], [50, 43], [24, 42], [19, 37]], 40, 36, 20, 7, 2);
  rock([[13, 23], [19, 20], [43, 20], [50, 25], [48, 30], [38, 32], [16, 31], [11, 27]], 31, 26, 19, 6, 3);
  rock([[20, 10], [27, 6], [45, 5], [54, 9], [57, 15], [52, 20], [40, 22], [22, 20], [16, 15]], 37, 13, 20, 9, 4);
  path([[41, 6], [39, 10], [42, 13], [40, 17]], "#5f5a70");
  path([[25, 34], [29, 37], [28, 40]], "#5f5a70");
  path([[45, 47], [43, 51], [46, 54]], "#5f5a70");
  line(24, 9, 33, 7, "#f8f6ee"); line(17, 23, 27, 22, "#f8f6ee"); line(28, 32, 38, 32, "#e6e3df");
  for (const [x, y] of [[48, 11], [15, 27], [53, 36], [22, 50]]) {
    oval(x, y, 2, 1, "#b7b85a"); px(x + 1, y - 1, "#dede84"); px(x - 1, y + 1, "#8a9246");
  }
  const blade = (x, y, h, ph) => {
    const s = wave(t, 24, ph) * 2;
    part(() => {
      line(x, y, x - 2 + s * 0.5, y - h + 2, "#5ea83c");
      line(x + 1, y, x + 1 + s, y - h, "#8ed052");
      line(x + 2, y, x + 4 + s * 0.6, y - h + 3, "#4a8c3a");
    }, "#24452e");
  };
  blade(10, 60, 8, 0); blade(21, 58, 7, 1.2); blade(48, 59, 8, 2.1); blade(60, 61, 7, 3);
  blade(31, 61, 5, 4); blade(40, 63, 5, 5);
  const flower = (x, y, c, ph) => {
    const s = Math.round(wave(t, 24, ph) * 1.6);
    line(x, y + 6, x + s, y, "#2f6a34");
    part(() => { rect(x + s - 1, y - 2, 3, 5, c); rect(x + s - 2, y - 1, 5, 3, c); }, "#4a2a48");
    rect(x + s - 0, y, 1, 1, "#ffcf2a");
  };
  flower(15, 56, "#ffffff", 0.5); flower(55, 56, "#ff9ac2", 2.4); flower(26, 61, "#ffe45c", 4); flower(45, 60, "#ffffff", 1.6);
  const bx = 60 + Math.round(3 * wave(t, 48)), by = 27 + Math.round(2 * wave(t, 24));
  const w = wave(t, 8) > 0 ? -2 : 1;
  part(() => { line(bx - 3, by + w, bx, by, "#4a4668"); line(bx, by, bx + 3, by + w, "#4a4668"); rect(bx, by, 1, 2, "#4a4668"); }, null);
};

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return terr_granite_tor_stack_16bit;
},
function(){
const bg_desert_stargazing_dome_16bit = (() => {
  const N = 72, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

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
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = rgb(v);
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
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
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
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? rgb(edge) : 0, e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function mod(a, m) { return ((a % m) + m) % m; }
  function star(x, y, r, c = "#fffef2", edge = null) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  // 周期内の指定コマで一度だけ光る十字
  function twinkle(t, at, x, y, c, edge) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, seed) {
    for (let j = 0; j < 3; j++) {
      const k = mod(t / 48 * 2 + j / 3 + seed, 1);
      const len = 3 + Math.round(3 * Math.sin(k * Math.PI));
      if (k > 0.92) continue;
      const by = y - k * h;
      part(() => {
        for (let i = 0; i < len; i++) {
          const sx = x + Math.sin(i * 0.8 + k * 9 + seed * 6) * 1.6;
          rect(sx, by - i, k < 0.6 ? 2 : 1, 1, i > len - 3 ? "#ffffff" : "#e8edf8");
        }
      }, "#9d93b4");
    }
  }

  const art = function (t) {
  part(() => {
    for (let y = 5; y <= 66; y++) for (let x = 5; x <= 66; x++) {
      const cx = x < 9 ? 9 : x > 62 ? 62 : x, cy = y < 9 ? 9 : y > 62 ? 62 : y;
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) > 18) continue;
      px(x, y, vgrad(5, 46, ["#120f34", "#1a1a4c", "#262a68", "#3b3a80", "#65478c"]));
    }
  });
  for (let i = 0; i < 46; i++) {
    const x = 7 + (i * 37) % 58, y = 7 + (i * 23) % 31;
    const b = mod(t + i * 11, 24);
    px(x, y, b < 4 ? "#ffffff" : i % 3 ? "#8e93cf" : "#cdd6ff");
    if (i % 9 === 0 && b < 6) { px(x - 1, y, "#8e93cf"); px(x + 1, y, "#8e93cf"); px(x, y - 1, "#8e93cf"); px(x, y + 1, "#8e93cf"); }
  }
  for (let i = 0; i < 70; i++) px(10 + i * 0.8, 30 - i * 0.34 + ((i * 7) % 5) - 2, i % 4 ? "#4c4a8e" : "#8a7fc0");
  oval(55, 13, 4, 4, "#fff2c8"); oval(57, 12, 3, 3, "#1a1a4c");
  const sm = mod(t - 8, 48);
  if (sm < 20) {
    const hx = 12 + sm * 2.3, hy = 9 + sm * 0.9;
    for (let i = 0; i < 12; i++) {
      if (hx - i * 1.5 < 7) break;
      px(hx - i * 1.5, hy - i * 0.6, i < 3 ? "#ffffff" : i < 7 ? "#b6dcff" : "#6a7fd0");
    }
    px(hx, hy + 1, "#ffffff"); px(hx + 1, hy, "#ffffff");
  }
  poly([[5, 46], [5, 35], [9, 33], [15, 33], [17, 39], [21, 46]], "#54264a");
  poly([[48, 46], [52, 38], [55, 37], [57, 31], [62, 31], [66, 35], [66, 46]], "#54264a");
  line(9, 34, 15, 34, "#8a3c58"); line(57, 32, 62, 32, "#8a3c58");
  poly([[5, 46], [20, 43], [50, 44], [66, 46], [66, 62], [62, 66], [9, 66], [5, 62]], vgrad(43, 66, ["#c2603c", "#a4462f", "#7c2e30", "#541e30"]));
  poly([[12, 53], [20, 49], [52, 49], [60, 54], [56, 59], [16, 59]], "#8a3630");
  line(14, 53, 21, 50, "#e88a52"); line(21, 49, 51, 49, "#e88a52");
  path([[16, 59], [24, 61], [44, 60], [56, 59]], "#46182c");
  part(() => {
    for (let y = 29; y <= 50; y++) for (let x = 13; x <= 47; x++) {
      const u = (x - 30) / 17, v = (y - 50) / 21;
      const d = u * u + v * v;
      if (d > 1) continue;
      const g = (x - 30) * (x - 30) / 260 + (y - 45) * (y - 45) / 130;
      px(x, y, d > 0.84 ? "#9fb6e0" : g < 0.22 ? "#fff0a8" : g < 0.55 ? "#ffc85a" : g < 0.95 ? "#e88e3c" : "#9c5a58");
    }
  });
  arc(30, 50, 9, 21, Math.PI, Math.PI * 2, "#7a5a78");
  arc(30, 50, 17, 12, Math.PI, Math.PI * 2, "#7a5a78");
  line(30, 29, 30, 37, "#7a5a78");
  arc(30, 50, 14, 18, 3.45, 4.2, "#ffffff");
  part(() => { rect(22, 45, 16, 4, "#fff6de"); rect(22, 45, 5, 2, "#ffffff"); rect(28, 46, 10, 3, "#d8506a"); rect(28, 46, 10, 1, "#ff8a8a"); }, "#5a2838");
  oval(26, 43, 2, 2, "#5a2f3c"); px(26, 43, "#ffd9b8");
  part(() => rect(12, 50, 37, 2, "#5a5a86"));
  const fl = Math.round(wave(t, 12) + 0.6 * wave(t, 8));
  oval(55, 57, 8, 3, "#c8623a");
  part(() => { line(50, 58, 60, 55, "#7a4628", 2); line(50, 55, 60, 58, "#5c3220", 2); });
  part(() => {
    poly([[51, 55], [52, 51], [54, 52], [55 + fl, 46 - Math.abs(fl)], [57, 51], [59, 50], [59, 55]], "#ff7a24");
    poly([[53, 55], [54, 52], [55 + fl, 49], [57, 55]], "#ffd23c");
    rect(54, 54, 2, 2, "#fff6b0");
  }, "#8a1e2a");
  for (let i = 0; i < 3; i++) {
    const k = mod(t + i * 16, 48) / 48;
    px(55 + Math.sin(k * 9 + i) * 3, 46 - k * 12, k < 0.5 ? "#ffd23c" : "#ff7a24");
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
return bg_desert_stargazing_dome_16bit;
},
function(){
const sport_baseball_chalk_bag_16bit = (() => {
  const N = 72, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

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
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = rgb(v);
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
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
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
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? rgb(edge) : 0, e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function mod(a, m) { return ((a % m) + m) % m; }
  function star(x, y, r, c = "#fffef2", edge = null) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  // 周期内の指定コマで一度だけ光る十字
  function twinkle(t, at, x, y, c, edge) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, seed) {
    for (let j = 0; j < 3; j++) {
      const k = mod(t / 48 * 2 + j / 3 + seed, 1);
      const len = 3 + Math.round(3 * Math.sin(k * Math.PI));
      if (k > 0.92) continue;
      const by = y - k * h;
      part(() => {
        for (let i = 0; i < len; i++) {
          const sx = x + Math.sin(i * 0.8 + k * 9 + seed * 6) * 1.6;
          rect(sx, by - i, k < 0.6 ? 2 : 1, 1, i > len - 3 ? "#ffffff" : "#e8edf8");
        }
      }, "#9d93b4");
    }
  }

  const art = function (t) {
  const DIRT = ["#7a4230", "#9c5a38", "#bd7a46", "#d89a5c"];
  part(() => poly([[7, 66], [11, 58], [20, 54], [52, 54], [61, 58], [65, 66]], vgrad(54, 66, DIRT.slice().reverse())));
  for (let i = 0; i < 22; i++) px(11 + (i * 19) % 50, 57 + (i * 5) % 8, i % 2 ? DIRT[0] : "#f0bc7c");
  part(() => { rect(21, 55, 30, 3, "#f4f2ea"); rect(21, 57, 30, 1, "#bcb8c8"); });
  const phase = mod(t, 24) / 24;
  const hop = Math.round(9 * Math.max(0, Math.sin(phase * Math.PI * 1.35)));
  const sq = phase > 0.76 ? Math.round(2.6 * Math.sin((phase - 0.76) / 0.24 * Math.PI)) : 0;
  const by = 42 - hop + sq;
  oval(32, 55, 14 - hop * 0.6, 2, "#6c3a30");
  const CL = ["#9a94b4", "#beb9d0", "#dcd9e6", "#f4f2f6", "#ffffff"];
  part(() => {
    oval(32, by + 1, 15 + sq, 12 - sq, ball(30, by - 1, 17, 15, CL, 0.7));
    poly([[27, by - 9 + sq], [37, by - 9 + sq], [35, by - 13 + sq], [29, by - 13 + sq]], CL[2]);
  });
  part(() => {
    poly([[29, by - 14 + sq], [23, by - 21 + sq], [29, by - 19 + sq], [32, by - 23 + sq], [35, by - 18 + sq], [42, by - 20 + sq], [35, by - 14 + sq]], CL[3]);
    line(30, by - 16 + sq, 27, by - 19 + sq, CL[1]); line(34, by - 16 + sq, 38, by - 18 + sq, CL[1]);
  });
  part(() => {
    rect(27, by - 13 + sq, 11, 3, "#d84a4a"); rect(27, by - 13 + sq, 11, 1, "#ff8a7a");
    path([[36, by - 11 + sq], [41, by - 8 + sq], [42, by - 4 + sq + Math.round(wave(t, 12))]], "#d84a4a", 2);
  });
  path([[29, by - 8 + sq], [27, by - 4], [23, by - 2]], CL[1]);
  path([[35, by - 8 + sq], [37, by - 5], [36, by - 2]], CL[1]);
  oval(25, by - 2, 3, 2, "#ffffff");
  for (let x = 21; x < 45; x += 3) px(x, by + 8 - sq + (x % 2), CL[1]);
  part(() => oval(55, 55, 8, 8, ball(55, 55, 9, 9, CL, 0.6)));
  arc(47, 55, 6, 8, -0.9, 0.9, "#e03848"); arc(63, 55, 6, 8, 2.25, 4.05, "#e03848");
  for (let i = -2; i <= 2; i++) { px(52 - Math.abs(i) * 0.6 + 1, 55 + i * 3, "#e03848"); px(58 + Math.abs(i) * 0.6 - 1, 55 + i * 3, "#e03848"); }
  const k = mod(t - 19, 24) / 24;
  if (k < 0.85) {
    const spread = 8 + k * 17;
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * (0.98 + i / 8 * 1.04);
      const r = (i % 2 ? 3.6 : 2.8) * (1 - k) + 0.6;
      const x = 32 + Math.cos(a) * spread * 1.15, y = 47 + Math.sin(a) * spread * 0.95 - k * 5;
      part(() => oval(x, y, r, r * 0.85, ball(x, y, r + 0.5, r + 0.5, ["#d5d2e4", "#eceaf4", "#ffffff"], 0.3)), "#8d86a8");
      px(x + Math.cos(a) * (r + 3), y + Math.sin(a) * (r + 3), "#a9a3c0");
    }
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
return sport_baseball_chalk_bag_16bit;
},
function(){
const cloth_korean_jokduri_crown_16bit = (() => {
  const N = 72, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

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
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = rgb(v);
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
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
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
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? rgb(edge) : 0, e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function mod(a, m) { return ((a % m) + m) % m; }
  function star(x, y, r, c = "#fffef2", edge = null) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  // 周期内の指定コマで一度だけ光る十字
  function twinkle(t, at, x, y, c, edge) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, seed) {
    for (let j = 0; j < 3; j++) {
      const k = mod(t / 48 * 2 + j / 3 + seed, 1);
      const len = 3 + Math.round(3 * Math.sin(k * Math.PI));
      if (k > 0.92) continue;
      const by = y - k * h;
      part(() => {
        for (let i = 0; i < len; i++) {
          const sx = x + Math.sin(i * 0.8 + k * 9 + seed * 6) * 1.6;
          rect(sx, by - i, k < 0.6 ? 2 : 1, 1, i > len - 3 ? "#ffffff" : "#e8edf8");
        }
      }, "#9d93b4");
    }
  }

  const art = function (t) {
  const BK = ["#15101f", "#241c34", "#38304e", "#524a70", "#7a70a0"];
  const RD = ["#7c0f2c", "#b81c34", "#e63a40", "#ff7a68"];
  const GD = ["#9a5a14", "#d99a20", "#ffcf3c", "#fff09a"];
  const sway = wave(t, 48) * 2.4;
  for (const s of [-1, 1]) {
    const x0 = 36 + s * 21, sx = sway + wave(t, 24, s) * 0.6;
    part(() => path([[36 + s * 18, 36], [x0 + s * 3, 41], [x0 + s * 3 + sx * 0.5, 47]], RD[2], 2));
    part(() => oval(x0 + s * 3 + sx * 0.5, 49, 3, 3, ball(x0 + s * 3 + sx * 0.5, 49, 4, 4, GD)));
    part(() => {
      const tx = x0 + s * 3 + sx;
      poly([[tx - 2, 53], [tx + 2, 53], [tx + 4 + sx * 0.4, 65], [tx - 4 + sx * 0.4, 65]], RD[2]);
      for (let i = -2; i <= 2; i += 2) line(tx + i * 0.6, 55, tx + i * 1.4 + sx * 0.4, 65, i ? RD[1] : RD[3]);
      rect(tx - 3, 52, 6, 2, GD[2]);
    });
  }
  part(() => {
    poly([[14, 31], [22, 39], [36, 42], [50, 39], [58, 31], [55, 46], [47, 52], [36, 54], [25, 52], [17, 46]], BK[2]);
    poly([[14, 31], [22, 39], [25, 52], [17, 46]], BK[3]);
    poly([[50, 39], [58, 31], [55, 46], [47, 52]], BK[1]);
    line(22, 39, 25, 52, BK[4]); line(50, 39, 47, 52, BK[4]);
  });
  part(() => {
    poly([[14, 31], [23, 23], [49, 23], [58, 31], [50, 39], [36, 42], [22, 39]], vgrad(23, 42, [BK[4], BK[3], BK[2], BK[1]]));
    path([[14, 31], [22, 39], [36, 42], [50, 39], [58, 31]], BK[4]);
  });
  path([[18, 46], [26, 51], [36, 53], [46, 51], [54, 46]], GD[1]);
  path([[18, 45], [26, 50], [36, 52], [46, 50], [54, 45]], GD[2]);
  for (let x = 30; x <= 42; x += 6) { oval(x, 47, 1, 1, "#ff5a6a"); px(x - 1, 46, "#ffffff"); }
  for (const x of [20, 24, 48, 52]) { px(x, 43, GD[2]); px(x, 44, GD[1]); }
  const gem = (x, y, r, ramp) => {
    part(() => oval(x, y, r, r, ball(x, y, r + 0.5, r + 0.5, ramp, 0.3)));
    px(x - Math.ceil(r / 2), y - Math.ceil(r / 2), "#ffffff");
  };
  const JD = ["#136050", "#20967a", "#4cc8a0", "#b0f4d4"];
  const RB = ["#7a0c3a", "#c01848", "#f43c5c", "#ffa0b0"];
  const PL = ["#a89cc0", "#d8d0e4", "#f8f2f4", "#ffffff"];
  part(() => { oval(36, 30, 13, 5, ball(36, 29, 14, 7, GD)); for (let i = 0; i < 8; i++) px(36 + Math.cos(i * 0.785) * 10, 30 + Math.sin(i * 0.785) * 3.4, GD[0]); });
  const flower = (x, y, ramp) => {
    part(() => { for (let i = 0; i < 5; i++) { const a = i * 1.2566 - 1.57; oval(x + Math.cos(a) * 3.2, y + Math.sin(a) * 3.2, 2, 2, ramp[2]); px(x + Math.cos(a) * 3.8 - 1, y + Math.sin(a) * 3.8 - 1, ramp[3]); } });
    gem(x, y, 1.6, GD);
  };
  const bob = Math.round(wave(t, 24));
  part(() => { line(36, 28, 36, 14 + bob, GD[2], 2); line(29, 27, 24, 20 + bob, GD[1]); line(43, 27, 48, 20 - bob, GD[1]); });
  flower(27, 25, JD); flower(45, 25, JD);
  flower(36, 23, RB);
  gem(36, 12 + bob, 3, RB);
  gem(23, 19 + bob, 2, PL); gem(49, 19 - bob, 2, PL);
  gem(30, 16 - bob, 1.6, PL); gem(42, 16 + bob, 1.6, PL);
  gem(36, 32, 2.4, JD); gem(28, 33, 1.4, PL); gem(44, 33, 1.4, PL);
  twinkle(t, 2, 33, 9 + bob, "#ffffff", "#9a5a14");
  twinkle(t, 18, 50, 24, "#fff6b0", "#9a5a14");
  twinkle(t, 32, 23, 27, "#ffffff", "#136050");
};

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cloth_korean_jokduri_crown_16bit;
},
function(){
const drink_indian_kesar_badam_milk_16bit = (() => {
  const N = 72, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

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
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = rgb(v);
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
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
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
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? rgb(edge) : 0, e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function mod(a, m) { return ((a % m) + m) % m; }
  function star(x, y, r, c = "#fffef2", edge = null) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  // 周期内の指定コマで一度だけ光る十字
  function twinkle(t, at, x, y, c, edge) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, seed) {
    for (let j = 0; j < 3; j++) {
      const k = mod(t / 48 * 2 + j / 3 + seed, 1);
      const len = 3 + Math.round(3 * Math.sin(k * Math.PI));
      if (k > 0.92) continue;
      const by = y - k * h;
      part(() => {
        for (let i = 0; i < len; i++) {
          const sx = x + Math.sin(i * 0.8 + k * 9 + seed * 6) * 1.6;
          rect(sx, by - i, k < 0.6 ? 2 : 1, 1, i > len - 3 ? "#ffffff" : "#e8edf8");
        }
      }, "#9d93b4");
    }
  }

  const art = function (t) {
  const SV = ["#4a4a6a", "#72769a", "#a2a9c4", "#cfd6e6", "#f2f6ff", "#ffffff"];
  const MK = ["#c97a10", "#eca11c", "#ffc12e", "#ffd95a", "#ffeea0"];
  part(() => oval(34, 59, 27, 7, vgrad(52, 66, [SV[3], SV[4], SV[3], SV[2], SV[1]])));
  oval(34, 58, 21, 4, SV[2]); arc(34, 58, 21, 4, 0.2, 2.9, SV[4]);
  part(() => {
    poly([[17, 28], [51, 28], [47, 50], [43, 58], [25, 58], [21, 50]], tube(17, 51, SV));
    oval(34, 57, 9, 2, tube(24, 44, SV));
  });
  part(() => { rect(17, 28, 35, 4, tube(17, 51, SV)); }, "#4a4a6a");
  for (let x = 19; x <= 49; x += 3) { px(x, 29, "#4a4a6a"); px(x, 30, "#72769a"); px(x + 1, 29, "#ffffff"); }
  line(21, 47, 47, 47, "#4a4a6a"); line(21, 48, 47, 48, "#f2f6ff");
  for (let i = 0; i < 4; i++) {
    const x = 23 + i * 7.5;
    path([[x, 40], [x + 3, 36], [x + 6, 40], [x + 3, 44], [x, 40]], "#72769a");
    px(x + 3, 40, "#ffffff"); px(x + 3, 39, "#4a4a6a");
  }
  line(21, 34, 23, 52, "#ffffff"); line(22, 34, 24, 52, "#f2f6ff");
  part(() => oval(34, 28, 18, 6, tube(16, 52, SV)));
  part(() => { oval(34, 28, 15, 4, ball(30, 27, 20, 8, MK, 0.6)); }, "#7a4a18");
  arc(34, 28, 12, 2.6, 3.4, 4.6, "#fff6c8");
  const dr = Math.round(wave(t, 48) * 1.5);
  for (const [x, y] of [[29, 27], [40, 29], [34, 30], [43, 26]]) {
    part(() => { rect(x + dr, y, 3, 2, "#7cc04a"); px(x + dr, y, "#c4ee7a"); }, "#4a6a20");
  }
  for (const [x, y, ph] of [[24, 28, 0], [35, 25, 2], [44, 30, 4], [30, 31, 1]]) {
    const w = wave(t, 24, ph);
    path([[x, y], [x + 2, y - 1 + Math.round(w)], [x + 4, y + Math.round(-w * 0.5)]], "#d8281c");
    px(x, y, "#ff6a30");
  }
  steam(25, 22, 13, t, 0.1); steam(35, 20, 13, t, 0.45); steam(44, 22, 13, t, 0.75);
  const nut = (x, y, dx) => {
    part(() => { poly([[x - 4, y + 1], [x, y - 3], [x + 5 + dx, y - 2], [x + 3, y + 2], [x - 1, y + 3]], "#c8804a"); line(x - 2, y, x + 3, y - 2, "#eab27a"); px(x + 1, y + 1, "#8a4a28"); });
  };
  nut(58, 58, 1); nut(61, 52, 0); nut(10, 59, 0);
  part(() => { path([[52, 62], [57, 63], [61, 61]], "#e0341c"); path([[54, 65], [58, 62]], "#e0341c"); }, "#6a1420");
  twinkle(t, 10, 47, 35, "#ffffff", "#72769a");
  twinkle(t, 34, 20, 50, "#ffffff", "#72769a");
};

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return drink_indian_kesar_badam_milk_16bit;
},
function(){
const toy_plush_red_panda_16bit = (() => {
  const N = 72, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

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
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = rgb(v);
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
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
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
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? rgb(edge) : 0, e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function mod(a, m) { return ((a % m) + m) % m; }
  function star(x, y, r, c = "#fffef2", edge = null) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  // 周期内の指定コマで一度だけ光る十字
  function twinkle(t, at, x, y, c, edge) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, seed) {
    for (let j = 0; j < 3; j++) {
      const k = mod(t / 48 * 2 + j / 3 + seed, 1);
      const len = 3 + Math.round(3 * Math.sin(k * Math.PI));
      if (k > 0.92) continue;
      const by = y - k * h;
      part(() => {
        for (let i = 0; i < len; i++) {
          const sx = x + Math.sin(i * 0.8 + k * 9 + seed * 6) * 1.6;
          rect(sx, by - i, k < 0.6 ? 2 : 1, 1, i > len - 3 ? "#ffffff" : "#e8edf8");
        }
      }, "#9d93b4");
    }
  }

  const art = function (t) {
  const RF = ["#6e2418", "#a03a1c", "#cc5622", "#ea7a32", "#ff9c4c"];
  const CR = ["#c9a888", "#e8d0b0", "#fdf0d8", "#ffffff"];
  const DK = ["#2a1420", "#44202a", "#5e2e30", "#7c4438"];
  const b = Math.round(wave(t, 24));
  const sw = wave(t, 24, -0.8);
  const spine = [[42, 56], [49, 58], [55, 55], [59, 49], [60, 42], [58, 36], [55, 31]];
  part(() => {
    for (let i = 0; i < 40; i++) {
      const s = i / 39 * (spine.length - 1), k = Math.min(spine.length - 2, Math.floor(s)), f = s - k;
      const bend = Math.pow(i / 39, 2) * sw * 4;
      const x = spine[k][0] + (spine[k + 1][0] - spine[k][0]) * f + bend;
      const y = spine[k][1] + (spine[k + 1][1] - spine[k][1]) * f;
      const r = i > 34 ? 7 - (i - 34) * 0.7 : Math.min(7.5, 5 + i * 0.14);
      const band = Math.floor((i + 2) / 6) % 2;
      const ramp = i > 35 ? DK : band ? CR : RF.slice(1);
      oval(x, y, r, r, ball(x, y, r + 2, r + 2, ramp, 0.9));
    }
  });
  part(() => oval(30, 51, 15, 13, ball(27, 47, 19, 18, RF, 0.8)));
  part(() => oval(30, 54, 9, 9, ball(29, 52, 11, 12, DK, 0.8)));
  for (const s of [-1, 1]) {
    const fx = 30 + s * 12;
    part(() => oval(fx, 61, 7, 5, ball(fx - 1, 59, 9, 7, DK, 0.7)));
    oval(fx, 62, 3, 2, "#c4787a"); px(fx - 3, 59, "#e8a0a0"); px(fx, 58, "#e8a0a0"); px(fx + 3, 59, "#e8a0a0");
  }
  for (const s of [-1, 1]) {
    part(() => oval(30 + s * 11, 49 + b, 4, 7, ball(30 + s * 11 - 1, 46 + b, 6, 9, DK, 0.7)));
  }
  const flap = Math.round(wave(t, 24, 1.2) * 1.3);
  for (const s of [-1, 1]) {
    const ex = 30 + s * 15;
    part(() => poly([[ex - s * 9, 19 + b], [ex + s * (3 + flap), 7 + b + Math.abs(flap)], [ex + s * (5 + flap), 14 + b], [ex + s * 4, 27 + b]], RF[2]));
    part(() => poly([[ex - s * 4, 18 + b], [ex + s * (2 + flap), 11 + b + Math.abs(flap)], [ex + s * 2, 21 + b]], CR[2]), null);
    px(ex, 17 + b, CR[1]); px(ex + s, 18 + b, "#d89078");
  }
  part(() => {
    oval(30, 29 + b, 19, 15, ball(26, 24 + b, 25, 22, RF, 0.8));
    poly([[12, 30 + b], [8, 39 + b], [16, 39 + b], [20, 42 + b], [30, 38 + b], [20, 28 + b]], CR[2]);
    poly([[48, 30 + b], [52, 39 + b], [44, 39 + b], [40, 42 + b], [30, 38 + b], [40, 28 + b]], CR[1]);
  });
  for (const s of [-1, 1]) {
    oval(30 + s * 9, 23 + b, 4, 2, CR[2]); px(30 + s * 9 - 1, 22 + b, CR[3]);
    path([[30 + s * 9, 32 + b], [30 + s * 11, 37 + b], [30 + s * 13, 40 + b]], RF[1], 3);
  }
  oval(30, 37 + b, 8, 6, ball(28, 34 + b, 10, 9, CR, 0.5));
  const blink = t >= 36 && t <= 38;
  for (const s of [-1, 1]) {
    const x = 30 + s * 8;
    if (blink) { rect(x - 2, 30 + b, 5, 1, K); }
    else { oval(x, 29 + b, 2, 2.5, K); rect(x - 1, 28 + b, 2, 2, "#ffffff"); px(x + 1, 31 + b, "#8a6a8a"); }
    oval(30 + s * 13, 35 + b, 2, 1, "#ff9a96");
  }
  part(() => oval(30, 34 + b, 3, 2, "#3a1c26"), null);
  px(29, 33 + b, "#9a7080");
  path([[30, 36 + b], [30, 38 + b]], K);
  path([[27, 39 + b], [28, 40 + b], [30, 39 + b], [32, 40 + b], [33, 39 + b]], K);
  for (let y = 16; y < 23; y += 2) px(30, y + b, "#ffc088");
  for (let y = 46; y < 60; y += 3) px(30, y, "#c4906a");
};

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return toy_plush_red_panda_16bit;
},
function(){
const deco_porcelain_delft_windmill_16bit = (() => {
  const N = 72, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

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
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = rgb(v);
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
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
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
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? rgb(edge) : 0, e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function mod(a, m) { return ((a % m) + m) % m; }
  function star(x, y, r, c = "#fffef2", edge = null) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  // 周期内の指定コマで一度だけ光る十字
  function twinkle(t, at, x, y, c, edge) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, seed) {
    for (let j = 0; j < 3; j++) {
      const k = mod(t / 48 * 2 + j / 3 + seed, 1);
      const len = 3 + Math.round(3 * Math.sin(k * Math.PI));
      if (k > 0.92) continue;
      const by = y - k * h;
      part(() => {
        for (let i = 0; i < len; i++) {
          const sx = x + Math.sin(i * 0.8 + k * 9 + seed * 6) * 1.6;
          rect(sx, by - i, k < 0.6 ? 2 : 1, 1, i > len - 3 ? "#ffffff" : "#e8edf8");
        }
      }, "#9d93b4");
    }
  }

  const art = function (t) {
  const PC = ["#8b92b8", "#b6bfda", "#dbe3f2", "#f4f8ff", "#ffffff"];
  const CB = ["#141c64", "#20329a", "#3454c8", "#6a8ce8"];
  part(() => oval(36, 61, 23, 5, tube(13, 59, PC)));
  arc(36, 61, 19, 3, 0, Math.PI * 2, CB[2]);
  for (let x = 18; x <= 54; x += 4) px(x, 64, CB[1]);
  part(() => { poly([[26, 27], [46, 27], [52, 59], [20, 59]], tube(20, 52, PC)); });
  line(22, 55, 50, 55, CB[2]); line(21, 57, 51, 57, CB[1]);
  for (let x = 23; x < 50; x += 4) { path([[x, 54], [x + 2, 52], [x + 4, 54]], CB[2]); }
  part(() => { rect(31, 47, 10, 12, CB[2]); oval(36, 47, 5, 4, CB[2]); }, CB[0]);
  line(36, 46, 36, 58, CB[0]); px(34, 52, "#ffffff"); px(38, 52, "#ffffff"); line(32, 46, 32, 57, CB[3]);
  for (const [x, y] of [[26, 46], [46, 46]]) {
    for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.785; oval(x + Math.cos(a) * 2, y + Math.sin(a) * 2, 1, 1, CB[2]); }
    px(x, y, CB[0]); path([[x, y + 3], [x + (x < 36 ? 1 : -1), y + 7]], CB[1]);
    px(x + (x < 36 ? 2 : -2), y + 5, CB[3]);
  }
  part(() => {
    poly([[22, 28], [25, 19], [31, 14], [36, 12], [41, 14], [47, 19], [50, 28]], tube(22, 50, [CB[0], CB[1], CB[2], CB[3], "#a8c0ff"]));
    rect(22, 28, 29, 3, tube(22, 50, PC));
  });
  for (let x = 26; x < 48; x += 5) { px(x, 22, "#f4f8ff"); px(x + 2, 25, "#f4f8ff"); px(x + 1, 19, "#a8c0ff"); }
  part(() => oval(36, 10, 2, 2, PC[3]));
  line(24, 40, 22, 52, "#ffffff"); line(28, 31, 27, 36, "#ffffff");
  const base = t / 48 * Math.PI / 2 + 0.5;
  const cx = 36, cy = 30;
  for (let i = 0; i < 4; i++) {
    const a = base + i * Math.PI / 2, c = Math.cos(a), s = Math.sin(a);
    const P = (r, w) => [cx + c * r - s * w, cy + s * r + c * w];
    part(() => {
      poly([P(7, 0), P(25, 0), P(25, 7), P(8, 7)], "#f4f8ff");
      path([P(8, 7), P(25, 7), P(25, 0)], CB[2]);
      path([P(8, 4), P(25, 4)], CB[3]);
      for (let r = 10; r <= 22; r += 4) path([P(r, 1), P(r, 6)], CB[2]);
      line(cx, cy, ...P(25, 0), CB[1], 2);
    }, CB[0]);
  }
  part(() => oval(cx, cy, 3, 3, ball(cx, cy, 4, 4, CB)));
  px(35, 29, "#ffffff");
  twinkle(t, 4, 30, 17, "#ffffff", CB[1]);
  twinkle(t, 26, 45, 50, "#ffffff", CB[1]);
};

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return deco_porcelain_delft_windmill_16bit;
},
function(){
const mat_raw_kintsugi_gold_powder_16bit = (() => {
  const N = 72, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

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
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = rgb(v);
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
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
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
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? rgb(edge) : 0, e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function mod(a, m) { return ((a % m) + m) % m; }
  function star(x, y, r, c = "#fffef2", edge = null) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  // 周期内の指定コマで一度だけ光る十字
  function twinkle(t, at, x, y, c, edge) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, seed) {
    for (let j = 0; j < 3; j++) {
      const k = mod(t / 48 * 2 + j / 3 + seed, 1);
      const len = 3 + Math.round(3 * Math.sin(k * Math.PI));
      if (k > 0.92) continue;
      const by = y - k * h;
      part(() => {
        for (let i = 0; i < len; i++) {
          const sx = x + Math.sin(i * 0.8 + k * 9 + seed * 6) * 1.6;
          rect(sx, by - i, k < 0.6 ? 2 : 1, 1, i > len - 3 ? "#ffffff" : "#e8edf8");
        }
      }, "#9d93b4");
    }
  }

  const art = function (t) {
  const WA = ["#a99c98", "#cfc4b6", "#e8e0d0", "#f8f3e6", "#ffffff"];
  const GD = ["#8a4a0c", "#c07c10", "#eaa91c", "#ffd23c", "#ffee8a", "#fffce0"];
  part(() => { poly([[6, 14], [19, 8], [27, 14], [22, 24], [13, 26]], "#2c1620"); });
  arc(22, 8, 16, 16, 1.6, 2.6, "#6a2a30");
  path([[9, 15], [14, 16], [17, 12], [23, 15]], GD[3]); path([[14, 16], [15, 21], [13, 24]], GD[2]);
  line(11, 12, 17, 10, "#7a5a70");
  part(() => {
    line(66, 7, 52, 23, "#b0482c", 3); line(65, 7, 52, 22, "#e87a4a");
    line(52, 23, 49, 26, "#e8c060", 3);
    poly([[49, 25], [52, 28], [43, 34], [44, 31]], "#4a2c28");
    px(45, 32, GD[3]); px(47, 29, GD[2]);
  });
  part(() => {
    poly([[6, 45], [36, 20], [66, 45], [36, 66]], vgrad(20, 66, [WA[4], WA[3], WA[2], WA[1]]));
  });
  part(() => poly([[36, 20], [50, 32], [36, 35], [22, 32]], WA[2]), "#8a7a7c");
  line(23, 32, 36, 21, WA[4]);
  part(() => poly([[6, 45], [22, 32], [25, 45], [20, 56]], WA[3]), "#8a7a7c");
  part(() => poly([[66, 45], [50, 32], [47, 45], [52, 56]], WA[1]), "#8a7a7c");
  line(7, 45, 22, 33, WA[4]);
  for (let i = 0; i < 26; i++) px(14 + (i * 29) % 45, 36 + (i * 11) % 24, i % 2 ? WA[1] : WA[4]);
  oval(37, 52, 19, 7, "#b8a48e");
  part(() => {
    poly([[18, 51], [24, 47], [29, 40], [34, 36], [39, 37], [44, 42], [48, 47], [55, 51], [48, 56], [36, 58], [24, 56]], ball(33, 45, 24, 17, GD, 1.4));
  }, GD[0]);
  path([[26, 46], [31, 40], [35, 38]], GD[5]);
  path([[42, 43], [46, 49], [52, 52]], GD[1]);
  for (let i = 0; i < 44; i++) {
    const x = 22 + (i * 17) % 31, y = 44 + (i * 7) % 12;
    const k = mod(t + i * 7, 24);
    px(x, y, k < 4 ? "#ffffff" : i % 3 === 0 ? GD[4] : i % 3 === 1 ? GD[1] : GD[3]);
  }
  for (const [x, y] of [[14, 49], [17, 52], [57, 48], [53, 57], [30, 61], [44, 60]]) { px(x, y, GD[2]); px(x + 1, y, GD[3]); px(x, y + 1, GD[0]); }
  twinkle(t, 0, 34, 39, "#ffffff", GD[1]);
  twinkle(t, 12, 47, 50, "#fffce0", GD[0]);
  twinkle(t, 24, 25, 52, "#ffffff", GD[1]);
  twinkle(t, 36, 40, 46, "#fffce0", GD[0]);
  for (let i = 0; i < 6; i++) {
    const k = mod(t + i * 8, 48) / 48;
    const x = 26 + i * 5 + Math.sin(k * 6.28 + i) * 3, y = 40 - k * 20;
    if (k < 0.8) part(() => { rect(x, y, k < 0.45 ? 2 : 1, k < 0.45 ? 2 : 1, GD[3]); }, GD[0]);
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
return mat_raw_kintsugi_gold_powder_16bit;
}
]);
