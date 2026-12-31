window.pixelBatch("8191-16bit",[
function(){
const japanese_yomogi_herb_tea_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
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
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    x += 0; y += -1;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = col(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品ごとに別の層へ描き、濃い輪郭を付けてから重ねる
  function part(draw, edge = "#251728") {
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
    temp.fill(0);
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
      else {
        const a = Math.round(x), b = Math.round(y);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(a + k, b + j, c);
      }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.45);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function tube(x0, x1, ramp) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const art = function (t) {
  const clay = ["#8c705c", "#b89c80", "#dcc4a0", "#f0ddb8", "#fff2d4"];
  // 木の茶托
  part(() => {
    oval(33, 56, 27, 6, tube(6, 60, ["#4c2414", "#743c1c", "#9c5a2a", "#c4823c"]));
    oval(33, 55, 22, 3, "#7c421e");
    line(10, 56, 20, 59, "#c4823c"); line(44, 60, 56, 56, "#743c1c");
  }, "#2a1008");
  // 湯呑み
  part(() => {
    poly([[14, 27], [52, 27], [50, 46], [47, 53], [42, 56], [24, 56], [19, 53], [16, 46]], tube(14, 52, clay));
  }, "#3c2420");
  // 素地の風合いと藍の帯
  for (let i = 0; i < 34; i++) {
    const x = 18 + (i * 13) % 31, y = 34 + (i * 7) % 19;
    px(x, y, i % 4 ? "#a88468" : "#7c5444");
  }
  path([[15, 39], [24, 42], [33, 43], [42, 42], [51, 39]], "#6c8c54", 2);
  path([[16, 43], [24, 45], [33, 46], [42, 45], [50, 43]], "#8c5c44");
  line(18, 31, 19, 46, "#fff2d4", 2);
  path([[20, 50], [27, 53], [39, 53], [46, 50]], "#a88468");
  // 飲み口と茶
  part(() => { oval(33, 27, 19, 7, "#f8e8c8"); oval(33, 28, 16, 5, "#c4a886"); }, "#3c2420");
  part(() => {
    oval(33, 29, 15, 4, (x, y) => {
      const r = Math.sin(Math.hypot((x - 33) * 0.45, y - 29) * 2 - t / 48 * Math.PI * 8);
      if (r > 0.85) return "#d8f478";
      return pick(["#5c8c18", "#78a820", "#98c42c", "#b4dc44"], (y - 24) / 10, x, y);
    });
    const g = Math.round(2 * wave(t, 48));
    line(23 + g, 28, 28 + g, 27, "#f4ffc0"); line(37 - g, 31, 41 - g, 31, "#d8f478");
  }, "#3c5410");
  path([[15, 29], [20, 32], [27, 34], [39, 34], [46, 32], [51, 29]], "#fff2d4");
  // 縁に添えた蓬の葉
  const bob = wave(t, 24) > 0 ? 0 : 1;
  const leaf = (pts) => part(() => {
    poly(pts, (x, y) => pick(["#24601c", "#3c8424", "#60ac30", "#94d044"], 0.8 - (y - 24) * 0.035, x, y));
  }, "#103810");
  leaf([[47, 28 + bob], [50, 22 + bob], [49, 19 + bob], [53, 20 + bob], [55, 15 + bob], [58, 19 + bob], [61, 19 + bob], [58, 23 + bob], [60, 26 + bob], [55, 26 + bob], [52, 30 + bob]]);
  path([[47, 29 + bob], [52, 24 + bob], [56, 19 + bob]], "#c8ec80");
  leaf([[46, 30], [52, 30], [52, 33], [56, 34], [58, 37], [53, 37], [52, 40], [49, 35]]);
  path([[47, 31], [52, 35], [55, 36]], "#c8ec80");
  // 湯気
  for (const [x, ph] of [[24, 0], [34, 18], [42, 34]]) {
    part(() => {
      for (let i = 0; i < 17; i++) {
        const y = 23 - i;
        if ((i + 48 - Math.floor(((t + ph) % 48) / 2)) % 12 >= 8) continue;
        const sx = x + Math.sin(i * 0.42 - t / 24 * Math.PI * 2 + ph) * 2.4;
        px(sx, y, "#ffffff");
        if (i < 12) px(sx + 1, y, "#e4eaf4");
      }
    }, "#98a0bc");
  }
};

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return japanese_yomogi_herb_tea_16bit;
},
function(){
const balloon_wooden_car_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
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
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    x += 4; y += 3;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = col(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品ごとに別の層へ描き、濃い輪郭を付けてから重ねる
  function part(draw, edge = "#251728") {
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
    temp.fill(0);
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
      else {
        const a = Math.round(x), b = Math.round(y);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(a + k, b + j, c);
      }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.45);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y);
    };
  }
  // 両端が丸い棒。上と左が明るい
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > w * w + 0.3) continue;
        if (typeof ramp === "string") px(x, y, ramp);
        else px(x, y, pick(ramp, 0.5 + (-0.55 * ex - 0.83 * ey) / (w + 0.5) * 0.6, x, y));
      }
    }
  }

  const art = function (t) {
  const full = t < 40 ? 1 - t / 40 : (t - 40) / 8;
  const r = 12 + 6 * full;
  const red = ["#70101c", "#a8182c", "#dc2c38", "#ff5c54", "#ffa494"];
  const wood = ["#a87444", "#d0a068", "#ecc890", "#ffe4b4", "#fff4da"];
  const bob = t % 8 < 4 ? 0 : 1;
  // 風船の支柱と吹き口
  part(() => {
    cap(29, 45 + bob, 26, 37 + bob, 2.4, 2.4, wood);
  }, "#3c2010");
  // 風船本体（吹き口は左下の後方）
  const nx = 13, ny = 38 + bob;
  const cx = 21 + r * 0.75, cy = 38 + bob - r * 0.95;
  part(() => {
    poly([[nx + 2, ny - 2], [cx - r * 0.75, cy + r * 0.25], [cx - r * 0.1, cy + r * 0.85], [nx + 4, ny + 1]], "#a8182c");
    oval(cx, cy, r, r * 0.92, ball(cx - 1, cy - 1, r + 1, r, red));
    oval(cx - r * 0.42, cy - r * 0.4, r * 0.2, r * 0.15, "#ffd8d0");
    px(cx - r * 0.62, cy - r * 0.1, "#ffd8d0"); px(cx - r * 0.45, cy - r * 0.45, "#ffffff");
    if (full < 0.45) { path([[cx - r * 0.6, cy + r * 0.35], [cx - r * 0.2, cy + r * 0.5], [cx, cy + r * 0.3]], "#a8182c"); }
  }, "#40040c");
  part(() => { cap(nx, ny, nx + 3, ny - 1, 2, 2, ["#4c5878", "#8090b0", "#c0d0e8"]); }, "#202840");
  // 噴き出す空気
  if (t < 40) {
    for (let i = 0; i < 4; i++) {
      const k = (t + i * 3) % 12;
      const x = nx - 1 - k * 0.85, y = ny + 1 + (i - 1.5) * k * 0.45;
      part(() => {
        if (k < 6) line(x, y, x + 3, y - (i - 1.5) * 0.4, "#ffffff");
        else oval(x, y, 1.5, 1, "#ffffff");
      }, "#7088b8");
    }
  }
  // 車体
  part(() => {
    poly([[14, 45 + bob], [58, 45 + bob], [62, 48 + bob], [62, 52 + bob], [12, 52 + bob], [12, 47 + bob]], (x, y) => y < 47 + bob ? "#ffe4b4" : pick(wood, 0.72 - (y - 47) * 0.07, x, y));
    line(14, 49 + bob, 30, 49 + bob, "#c08c54"); line(35, 50 + bob, 56, 50 + bob, "#c08c54"); line(24, 47 + bob, 40, 47 + bob, "#fff4da");
  }, "#3c2010");
  // 前の木の運転玉
  part(() => { oval(52, 40 + bob, 5, 5, ball(51, 39 + bob, 6, 6, wood)); }, "#3c2010");
  part(() => { rect(53, 39 + bob, 2, 2, "#3c2010"); px(53, 39 + bob, "#ffffff"); oval(52, 43 + bob, 1.5, 0.5, "#f08070"); }, null);
  // 車輪
  for (const x of [23, 50]) {
    part(() => {
      oval(x, 54, 7.5, 7.5, ball(x - 1, 53, 9, 9, ["#5c3418", "#8c5428", "#b87838", "#dca054"]));
      oval(x, 54, 4.5, 4.5, ball(x, 54, 6, 6, wood));
      for (let i = 0; i < 4; i++) {
        const g = t / 48 * Math.PI * 6 + i * Math.PI / 2;
        line(x, 54, x + Math.cos(g) * 4, 54 + Math.sin(g) * 4, "#8c5428");
      }
      rect(x - 1, 53, 2, 2, "#c03038"); px(x - 1, 53, "#ffa494");
    }, "#24100a");
  }
  // 後ろへ流れる地面の線
  for (let i = 0; i < 3; i++) {
    const x = 5 + (60 - t * 2.5 + i * 20 + 120) % 54;
    if (x < 14 || x > 31 && x < 42) part(() => { line(x, 62, x + 3, 62, "#b8c0d8"); }, null);
  }
};

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return balloon_wooden_car_16bit;
},
function(){
const pressed_fern_brass_frame_16bit = (() => {
  const N = 73;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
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
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    x += 2; y += 3;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = col(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品ごとに別の層へ描き、濃い輪郭を付けてから重ねる
  function part(draw, edge = "#251728") {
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
    temp.fill(0);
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
      else {
        const a = Math.round(x), b = Math.round(y);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(a + k, b + j, c);
      }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.45);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  // at コマ目から8コマだけ瞬く十字の光
  function spark(t, at, x, y, tint = "#ffe66d") {
    const k = (t - at + 48) % 48;
    if (k >= 8) return;
    const r = [0, 1, 2, 3, 3, 2, 1, 0][k];
    part(() => {
      px(x, y, "#ffffff");
      for (let i = 1; i <= r; i++) {
        const c = i === r && r > 1 ? tint : "#ffffff";
        px(x - i, y, c); px(x + i, y, c); px(x, y - i, c); px(x, y + i, c);
      }
    }, r > 1 ? "#4a3560" : null);
  }

  const art = function (t) {
  const a = 0.11 * wave(t, 48);
  const c = Math.cos(a), s = Math.sin(a);
  // 吊り下げ点を中心に傾ける
  const R = (x, y) => [34 + x * c - y * s, 5 + x * s + y * c];
  const hex = k => [[0, 12 - k], [22 - k, 23 - k / 2], [22 - k, 44 + k / 2], [0, 56 + k], [-22 + k, 44 + k / 2], [-22 + k, 23 - k / 2]].map(p => R(p[0], p[1]));
  const brass = ["#6c4410", "#a06c18", "#d09c28", "#f4cc50", "#fff0a0"];
  // 鎖
  part(() => { oval(34, 5, 3, 3, "#d09c28"); }, "#3c2408");
  part(() => { rect(33, 4, 3, 3, "#4c3010"); }, null);
  for (let i = 0; i < 3; i++) {
    const p = R(0, 4 + i * 3);
    part(() => {
      if (i % 2) { rect(p[0] - 2, p[1] - 1, 4, 2, "#f4cc50"); }
      else { rect(p[0] - 1, p[1] - 2, 2, 4, "#d09c28"); px(p[0] - 1, p[1] - 2, "#fff0a0"); }
    }, "#3c2408");
  }
  // 真鍮枠と六角ガラス
  const outer = hex(0), inner = hex(3);
  part(() => { poly(outer, (x, y) => pick(brass, 0.95 - ((x - 12) * 0.011 + (y - 16) * 0.009), x, y)); }, "#3c2408");
  const shift = ((t * 2.2) % 96) - 20;
  part(() => {
    poly(inner, (x, y) => {
      const d = (x - 12) + (y - 16) - shift;
      if (d >= 0 && d < 4) return "#ffffff";
      if (d >= 7 && d < 9) return "#f0ffff";
      return pick(["#a8d4dc", "#c0e4e8", "#d8f2f2", "#ecfcfa"], 1 - ((x - 12) + (y - 16)) / 90, x, y);
    });
  }, "#4c6070");
  // シダの押し葉
  const spine = u => [Math.sin(u * 2.2) * 3 - 2, 50 - u * 33];
  for (let i = 0; i < 9; i++) {
    const u = 0.1 + i * 0.098;
    const [x, y] = spine(u), len = 14 * (1 - u) + 4;
    for (const d of [-1, 1]) {
      const q = R(x, y), tip = R(x + d * len, y - 4 - (d > 0 ? 1 : 0)), up = R(x + d * len * 0.5, y - 4.5), lo = R(x + d * len * 0.55, y);
      part(() => {
        poly([q, up, tip, lo], d < 0 ? "#4c9c34" : "#38802c");
        line(q[0], q[1], tip[0], tip[1], "#a4d858");
      }, "#1c4c1c");
    }
  }
  const pts = [];
  for (let i = 0; i <= 10; i++) { const p = spine(i / 10); pts.push(R(p[0], p[1])); }
  path(pts, "#2c6420", 2);
  path(pts, "#88c048");
  // ガラス面の反射
  const g1 = R(-16, 27), g2 = R(-16, 38), g3 = R(10, 49), g4 = R(16, 45);
  line(g1[0], g1[1], g2[0], g2[1], "#ffffff");
  line(g3[0], g3[1], g4[0], g4[1], "#ffffff");
  // 角の鋲
  for (const p of hex(1.5)) {
    part(() => { rect(p[0] - 1, p[1] - 1, 3, 3, "#d09c28"); px(p[0] - 1, p[1] - 1, "#fff8c8"); px(p[0] + 1, p[1] + 1, "#6c4410"); }, "#3c2408");
  }
  const sp = R(-17, 24), sp2 = R(19, 42);
  spark(t, 6, Math.round(sp[0]), Math.round(sp[1]));
  spark(t, 30, Math.round(sp2[0]), Math.round(sp2[1]));
};

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return pressed_fern_brass_frame_16bit;
},
function(){
const raw_kapok_silk_pod_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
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
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    x += 0; y += 2;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = col(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品ごとに別の層へ描き、濃い輪郭を付けてから重ねる
  function part(draw, edge = "#251728") {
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
    temp.fill(0);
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
      else {
        const a = Math.round(x), b = Math.round(y);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(a + k, b + j, c);
      }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.45);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y);
    };
  }
  function tube(x0, x1, ramp) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y);
    };
  }
  // 両端が丸い棒。上と左が明るい
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > w * w + 0.3) continue;
        if (typeof ramp === "string") px(x, y, ramp);
        else px(x, y, pick(ramp, 0.5 + (-0.55 * ex - 0.83 * ey) / (w + 0.5) * 0.6, x, y));
      }
    }
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const art = function (t) {
  const s = wave(t, 48), s2 = wave(t, 24, 1);
  const husk = ["#2c140c", "#4c2414", "#6c381c", "#945428", "#bc7838"];
  // 枝
  part(() => { cap(34, 62, 33, 52, 2.4, 2.8, husk); cap(34, 58, 43, 61, 1.6, 1, husk); }, "#1c0804");
  // 奥の殻
  part(() => {
    poly([[30, 52], [24, 36], [26, 20], [34, 6], [42, 20], [43, 36], [38, 52]], tube(24, 43, husk));
    poly([[32, 48], [28, 34], [30, 21], [34, 12], [38, 21], [39, 34], [36, 48]], "#d4a870");
    line(34, 12, 34, 46, "#a87848");
  }, "#1c0804");
  // 絹綿のかたまり
  const fluff = ["#b4b8d4", "#d4d8ec", "#eceefa", "#ffffff"];
  const tuft = (x, y, r, k) => {
    const dx = s * k, dy = s2 * k * 0.4;
    part(() => {
      oval(x + dx, y + dy, r, r * 0.85, ball(x + dx - 1, y + dy - 1, r + 2, r + 1, fluff));
      for (let i = 0; i < 6; i++) {
        const g = i * 1.05 + x;
        oval(x + dx + Math.cos(g) * r * 0.85, y + dy + Math.sin(g) * r * 0.7, 2, 1.5, ball(x + dx - 1, y + dy - 1, r + 3, r + 2, fluff));
      }
      path([[x + dx - r * 0.5, y + dy + 1], [x + dx - 1, y + dy - 1], [x + dx + r * 0.4, y + dy]], "#c4c8e0");
      px(x + dx - r * 0.4, y + dy - r * 0.4, "#ffffff");
    }, "#6c6488");
  };
  tuft(34, 17, 7, 2.4);
  tuft(25, 27, 8, 2);
  tuft(44, 26, 8, 2);
  tuft(34, 32, 10, 1.2);
  tuft(20, 39, 7, 1.4);
  tuft(48, 39, 7, 1.4);
  tuft(31, 43, 8, 0.7);
  tuft(41, 42, 7, 0.7);
  // 綿に包まれた種
  for (const [x, y] of [[28, 33], [41, 31], [36, 42], [23, 40]]) {
    const dx = Math.round(s);
    part(() => { oval(x + dx, y, 1.5, 1.5, "#4c2c20"); px(x + dx - 1, y - 1, "#a87860"); }, "#1c0c08");
  }
  // 左右に割れた殻
  const shell = d => {
    const m = d < 0 ? x => x : x => 68 - x;
    part(() => {
      poly([[m(32), 55], [m(21), 53], [m(11), 45], [m(6), 33], [m(8), 24], [m(13), 34], [m(20), 42], [m(29), 48], [m(36), 51]],
        (x, y) => pick(husk, (d < 0 ? 0.95 : 0.65) - (y - 30) * 0.018, x, y));
      path([[m(8), 26], [m(13), 37], [m(21), 45], [m(32), 50]], "#d4a870", 1);
      path([[m(9), 36], [m(15), 47], [m(24), 52]], "#2c140c");
      path([[m(12), 42], [m(18), 49]], "#945428");
    }, "#1c0804");
  };
  shell(-1); shell(1);
  part(() => { oval(34, 53, 6, 3, ball(32, 51, 8, 5, husk)); }, "#1c0804");
  // そよ風に舞う綿毛
  for (let i = 0; i < 3; i++) {
    const k = (t + i * 16) % 48;
    const x = 44 + k * 0.38, y = 18 + i * 7 - k * 0.28 + Math.sin(k / 5) * 2;
    part(() => {
      oval(x, y, 1.5, 1.5, "#ffffff");
      px(x - 2, y - 2, "#eceefa"); px(x + 2, y - 2, "#eceefa"); px(x - 2, y + 2, "#d4d8ec");
    }, "#8c86a8");
  }
};

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return raw_kapok_silk_pod_16bit;
},
function(){
const marching_bell_lyre_16bit = (() => {
  const N = 74;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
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
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    x += 3; y += 3;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = col(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品ごとに別の層へ描き、濃い輪郭を付けてから重ねる
  function part(draw, edge = "#251728") {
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
    temp.fill(0);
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
      if (w <= 1) px(x, y, c);
      else {
        const a = Math.round(x), b = Math.round(y);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(a + k, b + j, c);
      }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.45);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y);
    };
  }
  function tube(x0, x1, ramp) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y);
    };
  }
  // 両端が丸い棒。上と左が明るい
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > w * w + 0.3) continue;
        if (typeof ramp === "string") px(x, y, ramp);
        else px(x, y, pick(ramp, 0.5 + (-0.55 * ex - 0.83 * ey) / (w + 0.5) * 0.6, x, y));
      }
    }
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  // at コマ目から8コマだけ瞬く十字の光
  function spark(t, at, x, y, tint = "#ffe66d") {
    const k = (t - at + 48) % 48;
    if (k >= 8) return;
    const r = [0, 1, 2, 3, 3, 2, 1, 0][k];
    part(() => {
      px(x, y, "#ffffff");
      for (let i = 1; i <= r; i++) {
        const c = i === r && r > 1 ? tint : "#ffffff";
        px(x - i, y, c); px(x + i, y, c); px(x, y - i, c); px(x, y + i, c);
      }
    }, r > 1 ? "#4a3560" : null);
  }

  const art = function (t) {
  const silver = ["#4c5474", "#7884a4", "#a8b4cc", "#d8e0f0", "#ffffff"];
  const lit = 8 - Math.floor((t % 36) / 4);
  // 持ち手の棒
  part(() => {
    rect(32, 52, 4, 11, tube(32, 36, silver));
    rect(31, 57, 6, 5, tube(31, 37, ["#1c1c30", "#34344c", "#5c5c78"]));
  }, "#181c34");
  // 竪琴形の枠
  const arm = d => {
    const m = d < 0 ? x => x : x => 67 - x;
    const p = [[32, 53], [24, 51], [17, 45], [13, 36], [11, 26], [12, 17], [10, 11], [7, 9], [5, 12], [6, 15], [9, 14]];
    part(() => {
      for (let i = 1; i < p.length; i++) {
        const r = i > 6 ? 1.2 : 2;
        cap(m(p[i - 1][0]), p[i - 1][1], m(p[i][0]), p[i][1], r, r, silver);
      }
    }, "#181c34");
  };
  arm(-1); arm(1);
  // 中央の支柱
  part(() => { rect(32, 9, 4, 44, tube(32, 36, silver)); }, "#181c34");
  part(() => { oval(33.5, 7, 3, 3, ball(32, 6, 4, 4, silver)); px(32, 5, "#ffffff"); }, "#181c34");
  // 音板（下ほど長い）
  for (let i = 0; i < 9; i++) {
    const y = 13 + i * 4.4, yy = Math.round(y);
    const hw = 10 + i * 1.3 - (i > 5 ? (i - 5) * 2.8 : 0);
    const x0 = Math.round(34 - hw), w = Math.round(hw * 2);
    const on = i === lit;
    part(() => {
      rect(x0, yy, w, 1, on ? "#ffffff" : "#e8eefc");
      rect(x0, yy + 1, w, 1, on ? "#fff4a0" : "#b4c0da");
      rect(x0, yy + 2, w, 1, on ? "#ffc840" : "#7c88a8");
      px(x0 + 2, yy + 1, "#4c5474"); px(x0 + w - 3, yy + 1, "#4c5474");
      line(x0 + 4, yy, x0 + 7, yy, "#ffffff");
    }, on ? "#8c5410" : "#242a48");
    if (on) {
      part(() => { px(x0 - 3, yy - 1, "#ffe660"); px(x0 - 3, yy + 3, "#ffe660"); px(x0 - 4, yy + 1, "#ffffff"); px(x0 + w + 2, yy - 1, "#ffe660"); px(x0 + w + 2, yy + 3, "#ffe660"); px(x0 + w + 3, yy + 1, "#ffffff"); }, "#8c5410");
    }
  }
  // 白い房飾り
  for (const [x, d] of [[8, -1], [59, 1]]) {
    const sway = wave(t, 24, d * 0.8) * 3;
    part(() => {
      path([[x, 14], [x + sway * 0.3, 20]], "#d8e0f0");
      oval(x + sway * 0.35, 21, 2, 2, "#e03848");
      for (let i = -3; i <= 3; i++) {
        const c = i < -1 ? "#ffffff" : i > 1 ? "#b8bcd8" : "#eceef8";
        path([[x + sway * 0.35 + i * 0.4, 23], [x + sway * 0.7 + i * 0.9, 31], [x + sway * 1.1 + i, 38 - Math.abs(i % 2) * 2]], c);
      }
      line(x + sway * 0.35 - 1, 23, x + sway * 0.35 + 1, 23, "#a81c34");
    }, "#484c70");
  }
  spark(t, 0, 7, 10); spark(t, 24, 60, 10);
};

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return marching_bell_lyre_16bit;
},
function(){
const pelican_webbed_paddle_16bit = (() => {
  const N = 69;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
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
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    x += 0; y += 1;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = col(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品ごとに別の層へ描き、濃い輪郭を付けてから重ねる
  function part(draw, edge = "#251728") {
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
    temp.fill(0);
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
      else {
        const a = Math.round(x), b = Math.round(y);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(a + k, b + j, c);
      }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.45);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y);
    };
  }
  // 両端が丸い棒。上と左が明るい
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > w * w + 0.3) continue;
        if (typeof ramp === "string") px(x, y, ramp);
        else px(x, y, pick(ramp, 0.5 + (-0.55 * ex - 0.83 * ey) / (w + 0.5) * 0.6, x, y));
      }
    }
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const art = function (t) {
  const swing = 0.24 * wave(t, 24);
  const spread = 0.86 + 0.18 * wave(t, 24, Math.PI / 2);
  const ankle = [40 + Math.round(2 * wave(t, 24)), 19];
  const orange = ["#98300c", "#cc4c10", "#f47418", "#ff9c30", "#ffcc68"];
  const mid = 1.99;
  const toes = [[1.08, 30], [1.66, 38], [2.27, 38], [2.9, 32]].map(([g, len]) => {
    const h = mid + (g - mid) * spread + swing;
    const tip = [ankle[0] + Math.cos(h) * len, ankle[1] + Math.sin(h) * len];
    const knee = [ankle[0] + Math.cos(h - 0.1) * len * 0.55, ankle[1] + Math.sin(h - 0.1) * len * 0.55];
    return { tip, knee, h, len };
  });
  // 水の渦
  for (let i = 0; i < 3; i++) {
    const k = (t + i * 8) % 24;
    const x = 40 + k * 0.9, y = 47 + i * 5 - Math.sin(k / 8) * 3;
    if (k < 18) part(() => { path([[x, y], [x + 4, y - 1], [x + 7, y - 3]], "#a0e4ff"); }, "#2c70b0");
  }
  // 脚（付け根の羽毛と跗蹠）
  part(() => {
    cap(49, 9, ankle[0], ankle[1], 3.6, 3.2, orange);
    for (let i = 0; i < 4; i++) line(47 - i * 2 - 1, 10 + i * 2.2, 47 - i * 2 + 3, 12 + i * 2.2, "#cc4c10");
  }, "#481404");
  part(() => {
    oval(50, 9, 9, 5, ball(47, 7, 11, 8, ["#9c90a0", "#ccc4cc", "#eeeaea", "#ffffff"]));
    for (const [x, y] of [[43, 11], [47, 13], [52, 13], [56, 11]]) poly([[x - 2, y - 1], [x + 2, y - 1], [x - 1, y + 4]], "#eeeaea");
  }, "#484058");
  // 水かき膜
  part(() => {
    const p = [ankle];
    for (let i = 0; i < 4; i++) {
      p.push(toes[i].tip);
      if (i < 3) {
        const a = toes[i].tip, b = toes[i + 1].tip;
        p.push([(a[0] + b[0]) / 2 * 0.86 + ankle[0] * 0.14, (a[1] + b[1]) / 2 * 0.86 + ankle[1] * 0.14]);
      }
    }
    poly(p, (x, y) => {
      const d = Math.hypot(x - ankle[0], y - ankle[1]);
      return pick(["#cc4c10", "#ea6414", "#ff8c28", "#ffac44"], 0.98 - d / 48 - (x - ankle[0]) * 0.006, x, y);
    });
    for (let i = 0; i < 3; i++) {
      const a = toes[i].tip, b = toes[i + 1].tip;
      const m = [(a[0] + b[0]) / 2 * 0.62 + ankle[0] * 0.38, (a[1] + b[1]) / 2 * 0.62 + ankle[1] * 0.38];
      line(ankle[0], ankle[1] + 5, m[0], m[1], "#cc4c10");
      px(m[0] - 1, m[1], "#ffcc68"); px(m[0], m[1] + 1, "#ffcc68");
    }
  }, "#481404");
  // 四本の指と爪
  for (const q of toes) {
    part(() => {
      cap(ankle[0], ankle[1], q.knee[0], q.knee[1], 3, 2.3, orange);
      cap(q.knee[0], q.knee[1], q.tip[0], q.tip[1], 2.3, 1.3, orange);
      px(q.knee[0], q.knee[1] + 1, "#cc4c10"); px(q.knee[0] - 1, q.knee[1] - 1, "#ffe09c");
    }, "#6c2408");
    part(() => {
      const c = Math.cos(q.h), s = Math.sin(q.h);
      line(q.tip[0] + c, q.tip[1] + s, q.tip[0] + c * 3, q.tip[1] + s * 3, "#4c3c48");
      px(q.tip[0] + c, q.tip[1] + s, "#a8909c");
    }, "#1c0c14");
  }
  part(() => { oval(ankle[0], ankle[1], 4, 3.5, ball(ankle[0] - 1, ankle[1] - 1, 5, 5, orange)); }, null);
  // 水滴と泡
  for (let i = 0; i < 5; i++) {
    const k = (t * 1 + i * 10) % 48;
    const x = 9 + i * 7 + Math.sin(k / 4) * 1.5, y = 61 - k * 0.35;
    if (i < 2 || i > 3) part(() => { oval(x, y, 1.5, 1.5, "#c8f2ff"); px(x - 1, y - 1, "#ffffff"); px(x + 1, y + 1, "#68b8e8"); }, "#2c70b0");
  }
};

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return pelican_webbed_paddle_16bit;
},
function(){
const ui_guild_bounty_board_16bit = (() => {
  const N = 73;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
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
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    x += 1; y += 3;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = col(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品ごとに別の層へ描き、濃い輪郭を付けてから重ねる
  function part(draw, edge = "#251728") {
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
    temp.fill(0);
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
      else {
        const a = Math.round(x), b = Math.round(y);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(a + k, b + j, c);
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.45);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function tube(x0, x1, ramp) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  // at コマ目から8コマだけ瞬く十字の光
  function spark(t, at, x, y, tint = "#ffe66d") {
    const k = (t - at + 48) % 48;
    if (k >= 8) return;
    const r = [0, 1, 2, 3, 3, 2, 1, 0][k];
    part(() => {
      px(x, y, "#ffffff");
      for (let i = 1; i <= r; i++) {
        const c = i === r && r > 1 ? tint : "#ffffff";
        px(x - i, y, c); px(x + i, y, c); px(x, y - i, c); px(x, y + i, c);
      }
    }, r > 1 ? "#4a3560" : null);
  }

  const art = function (t) {
  const wood = ["#2c140c", "#4c2814", "#6c3c1c", "#8c5428", "#b47838"];
  // 支柱
  for (const x of [11, 52]) {
    part(() => { rect(x, 46, 6, 16, tube(x, x + 6, wood)); rect(x - 1, 60, 8, 2, "#6c6478"); }, "#180a08");
  }
  // 掲示板の板
  part(() => {
    rect(5, 12, 58, 41, (x, y) => {
      const row = (y - 12) % 10;
      if (row === 9) return "#2c140c";
      if (row === 0) return "#8c5428";
      return (x * 3 + Math.floor((y - 12) / 10) * 17 + row * 7) % 23 < 4 ? "#4c2814" : "#62361a";
    });
  }, "#180a08");
  // 枠と屋根板
  part(() => {
    rect(4, 11, 60, 3, "#b47838"); rect(4, 13, 60, 1, "#6c3c1c");
    rect(4, 51, 60, 3, "#8c5428"); rect(4, 51, 60, 1, "#b47838");
    rect(4, 14, 3, 37, "#8c5428"); rect(4, 14, 1, 37, "#b47838");
    rect(61, 14, 3, 37, "#6c3c1c");
  }, "#180a08");
  part(() => { poly([[20, 11], [26, 6], [34, 4], [42, 6], [48, 11]], (x, y) => pick(wood, 1 - (y - 4) / 12 - (x - 20) / 90, x, y)); }, "#180a08");
  // 紋章（盾と剣）
  part(() => {
    poly([[30, 6], [38, 6], [38, 11], [34, 15], [30, 11]], "#2c58a8");
    line(34, 7, 34, 13, "#f4cc50"); line(32, 9, 36, 9, "#f4cc50"); px(31, 7, "#80b0f0");
  }, "#140c24");
  for (const [x, y] of [[5, 12], [61, 12], [5, 51], [61, 51]]) {
    part(() => { rect(x, y, 2, 2, "#c8c0b8"); px(x, y, "#ffffff"); }, "#40303c");
  }
  // 依頼の羊皮紙
  const paper = (x, y, w, h, sh, kind) => {
    const dx = v => Math.round(sh * v / h);
    part(() => {
      for (let j = 0; j < h; j++) {
        const torn = j === h - 1;
        for (let i = 0; i < w; i++) {
          if (torn && i % 4 === 1) continue;
          let c = i < 2 ? "#fffcec" : i >= w - 2 ? "#d8c498" : "#f6ecca";
          if (j === 0) c = "#fffcec";
          if (j >= h - 2) c = "#d8c498";
          px(x + i + dx(j), y + j, c);
        }
      }
      // 依頼の絵と走り書き
      const ox = x + Math.floor(w / 2) + dx(8);
      if (kind === 0) {
        oval(ox, y + 9, 4, 3, "#48903c"); rect(ox - 3, y + 6, 1, 2, "#48903c"); rect(ox + 3, y + 6, 1, 2, "#48903c");
        px(ox - 2, y + 9, "#1c2c14"); px(ox + 2, y + 9, "#1c2c14"); line(ox - 1, y + 11, ox + 1, y + 11, "#1c2c14");
      } else if (kind === 1) {
        poly([[ox - 1, y + 5], [ox + 1, y + 5], [ox + 4, y + 9], [ox, y + 13], [ox - 4, y + 9]], "#3c88d8");
        px(ox - 1, y + 7, "#d0f0ff"); px(ox - 2, y + 8, "#d0f0ff");
      } else {
        rect(ox - 1, y + 5, 3, 3, "#8c94a8"); oval(ox, y + 10, 4, 3, "#d8384c"); px(ox - 2, y + 9, "#ffb0b8"); rect(ox - 1, y + 4, 3, 1, "#8c5428");
      }
      for (let j = 16; j < h - 5; j += 3) line(x + 3 + dx(j), y + j, x + w - 4 - (j % 2) * 3 + dx(j), y + j, "#8c7458");
      oval(x + w - 4 + dx(h - 4), y + h - 4, 1.5, 1.5, "#c4202c");
      px(x + w - 5 + dx(h - 4), y + h - 5, "#ff7878");
    }, "#2c140c");
    part(() => {
      oval(x + w / 2 - 0.5, y + 2, 1.5, 1.5, "#e02c38");
      px(x + w / 2 - 1.5, y + 1, "#ffb0a8");
    }, "#58080c");
  };
  paper(9, 19, 15, 29, 0, 0);
  paper(26, 21, 15, 27, 0, 1);
  const sway = 2.2 * wave(t, 24);
  paper(44, 17, 15, 28, sway, 2);
  // 新着の金星
  const big = t % 16 < 8 ? 1 : 0;
  part(() => {
    const cx = 57, cy = 16;
    const p = [];
    for (let i = 0; i < 10; i++) {
      const g = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 2.6 + big * 0.4 : 6 + big;
      p.push([cx + Math.cos(g) * r, cy + Math.sin(g) * r]);
    }
    poly(p, (x, y) => x + y < cx + cy - 1 ? "#fff490" : x + y > cx + cy + 3 ? "#e09018" : "#ffcc28");
    px(cx - 1, cy - 2, "#ffffff");
  }, "#6c3404");
  spark(t, 2, 52, 9); spark(t, 18, 63, 24); spark(t, 34, 50, 22);
};

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_guild_bounty_board_16bit;
},
function(){
const venetian_sandolo_boat_16bit = (() => {
  const N = 73;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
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
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    x += 3; y += 2;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = col(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品ごとに別の層へ描き、濃い輪郭を付けてから重ねる
  function part(draw, edge = "#251728") {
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
    temp.fill(0);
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
      else {
        const a = Math.round(x), b = Math.round(y);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(a + k, b + j, c);
      }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.45);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 両端が丸い棒。上と左が明るい
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > w * w + 0.3) continue;
        if (typeof ramp === "string") px(x, y, ramp);
        else px(x, y, pick(ramp, 0.5 + (-0.55 * ex - 0.83 * ey) / (w + 0.5) * 0.6, x, y));
      }
    }
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  // at コマ目から8コマだけ瞬く十字の光
  function spark(t, at, x, y, tint = "#ffe66d") {
    const k = (t - at + 48) % 48;
    if (k >= 8) return;
    const r = [0, 1, 2, 3, 3, 2, 1, 0][k];
    part(() => {
      px(x, y, "#ffffff");
      for (let i = 1; i <= r; i++) {
        const c = i === r && r > 1 ? tint : "#ffffff";
        px(x - i, y, c); px(x + i, y, c); px(x, y - i, c); px(x, y + i, c);
      }
    }, r > 1 ? "#4a3560" : null);
  }

  const art = function (t) {
  const bob = Math.round(wave(t, 24));
  const stroke = wave(t, 48);
  const water = ["#14487c", "#1c6ca8", "#2c94cc", "#60bce4"];
  // 奥の波
  part(() => {
    for (let x = 3; x <= 64; x++) {
      const y = Math.round(47 + 1.4 * wave(x * 2 + t * 2, 48));
      line(x, y, x, 57 - Math.max(0, Math.abs(x - 33) - 25), pick(water, 0.5, x, y));
    }
  }, "#0c2c54");
  // 船体
  part(() => {
    poly([[5, 33 + bob], [11, 36 + bob], [22, 39 + bob], [40, 39 + bob], [52, 36 + bob], [62, 28 + bob], [60, 37 + bob], [54, 46 + bob], [46, 50 + bob], [18, 50 + bob], [10, 45 + bob]],
      (x, y) => pick(["#0c0810", "#1c1420", "#342838", "#584860"], 0.95 - (y - bob - 34) / 16, x, y));
    path([[10, 41 + bob], [20, 44 + bob], [42, 44 + bob], [53, 41 + bob], [59, 35 + bob]], "#d42c30", 2);
    path([[10, 41 + bob], [20, 44 + bob], [42, 44 + bob], [53, 41 + bob], [59, 35 + bob]], "#ff6c50");
    path([[14, 46 + bob], [22, 48 + bob], [42, 48 + bob], [50, 46 + bob]], "#8c1420", 2);
    path([[6, 34 + bob], [13, 37 + bob], [23, 39 + bob], [40, 39 + bob], [52, 36 + bob], [61, 29 + bob]], "#e8b450");
    line(24, 41 + bob, 38, 41 + bob, "#8c789c");
  }, "#08040c");
  // 甲板と座席
  part(() => { poly([[14, 37 + bob], [22, 36 + bob], [25, 39 + bob], [15, 39 + bob]], "#c8803c"); line(16, 37 + bob, 22, 37 + bob, "#f4b868"); }, "#3c1c0c");
  part(() => {
    rect(30, 34 + bob, 12, 5, "#b42834"); rect(30, 34 + bob, 12, 1, "#f4685c"); rect(30, 32 + bob, 3, 3, "#8c1c28");
    for (let x = 32; x < 41; x += 3) px(x, 37 + bob, "#f4cc50");
  }, "#38080c");
  // 舳先の金飾り
  part(() => {
    line(61, 28 + bob, 62, 22 + bob, "#c8d0e4", 2); line(58, 24 + bob, 61, 24 + bob, "#e8ecf8"); line(59, 27 + bob, 61, 27 + bob, "#e8ecf8");
    px(61, 22 + bob, "#ffffff");
  }, "#282c44");
  // 櫂受けと一本櫂
  part(() => {
    poly([[18, 37 + bob], [19, 31 + bob], [23, 28 + bob], [22, 32 + bob], [24, 33 + bob], [22, 37 + bob]], "#a8642c");
    px(20, 31 + bob, "#e8a860");
  }, "#2c1408");
  const top = [34 - stroke * 5, 9 + bob + Math.abs(stroke) * 1.5];
  const lock = [22, 31 + bob];
  const tip = [lock[0] - (top[0] - lock[0]) * 1.05, lock[1] + (lock[1] - top[1]) * 1.02];
  part(() => {
    cap(top[0], top[1], tip[0], tip[1], 1.2, 1.2, ["#6c3c18", "#a8682c", "#dc9c4c", "#ffd08c"]);
    cap(lock[0] + (tip[0] - lock[0]) * 0.62, lock[1] + (tip[1] - lock[1]) * 0.62, tip[0], tip[1], 1.5, 3, ["#6c3c18", "#a8682c", "#dc9c4c", "#ffd08c"]);
    oval(top[0], top[1], 1.8, 1.8, "#dc9c4c");
  }, "#2c1408");
  // 手前の波
  part(() => {
    for (let x = 3; x <= 64; x++) {
      const y = Math.round(52 + 1.6 * wave(x * 2 - t * 2, 24));
      const bot = 61 - Math.max(0, Math.abs(x - 33) - 24);
      for (let j = y; j <= bot; j++) px(x, j, j === y ? "#c8f0ff" : pick(water, 1 - (j - 50) / 13, x, j));
    }
  }, "#0c2c54");
  for (let i = 0; i < 5; i++) {
    const x = 8 + (i * 13 - t + 96) % 48, y = 55 + (i * 3) % 5;
    line(x, y, x + 4, y, "#90d8f4");
  }
  // 櫂が立てるしぶき
  for (let i = 0; i < 4; i++) {
    const k = (t + i * 3) % 12;
    part(() => { px(Math.max(4, tip[0] - 3 + i * 2 - k * 0.3), 51 - k * 0.6 + k * k * 0.06 + i % 2, "#ffffff"); }, "#2c70b0");
  }
  spark(t, 8, 61, 21);
  spark(t, 30, 46, 43 + bob);
};

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return venetian_sandolo_boat_16bit;
},
function(){
const persian_yakhchal_dome_16bit = (() => {
  const N = 74;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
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
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    x += 3; y += 3;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = col(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品ごとに別の層へ描き、濃い輪郭を付けてから重ねる
  function part(draw, edge = "#251728") {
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
    temp.fill(0);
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
      else {
        const a = Math.round(x), b = Math.round(y);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(a + k, b + j, c);
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.45);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function tube(x0, x1, ramp) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const art = function (t) {
  const mud = ["#8c5838", "#b47c4c", "#d4a468", "#ecc88c", "#fce4b4"];
  // 砂地
  part(() => {
    poly([[5, 55], [12, 51], [56, 51], [63, 55], [60, 61], [8, 61]], (x, y) => pick(["#c08c50", "#d8a860", "#ecc478", "#f8dc98"], 1 - (y - 50) / 13 - (x - 5) / 200, x, y));
    line(10, 58, 17, 57, "#c08c50"); line(48, 58, 56, 57, "#c08c50");
  }, "#4c2c1c");
  // 段を重ねた円錐ドーム（下の段から積む）
  const tiers = 10;
  for (let i = 0; i < tiers; i++) {
    const y1 = 53 - i * 4.6;
    const w0 = 25 * (1 - Math.pow(i / (tiers + 0.6), 1.6)), w1 = 25 * (1 - Math.pow((i + 1) / (tiers + 0.6), 1.6));
    part(() => {
      poly([[34 - w0, y1], [34 - w1, y1 - 4], [34 + w1, y1 - 4], [34 + w0, y1], [34 + w0 * 0.5, y1 + 1], [34 - w0 * 0.5, y1 + 1]], tube(34 - w0, 34 + w0, mud));
      line(34 - w1 + 1, y1 - 4, 34 + w1 * 0.3, y1 - 4, "#fce4b4");
      for (let k = 0; k < 6; k++) {
        const x = 34 - w1 + ((k * 9 + i * 4) % Math.max(2, w1 * 2));
        px(x, y1 - 2, "#a87044"); px(x, y1 - 1, "#a87044");
      }
      line(34 - w0 + 1, y1, 34 + w0 - 1, y1 - 1, "#a87044");
    }, "#5c3420");
  }
  part(() => { oval(34, 7, 4, 2, tube(30, 38, mud)); }, "#5c3420");
  part(() => { rect(33, 5, 3, 2, "#4c2c1c"); }, "#2c140c");
  // 入口
  part(() => {
    oval(34, 45, 8, 7, "#ecc88c"); rect(26, 45, 17, 9, tube(26, 43, mud));
  }, "#5c3420");
  part(() => {
    oval(34, 46, 5, 5, "#241830"); rect(29, 46, 11, 8, "#241830");
    rect(31, 50, 7, 4, "#38405c"); line(32, 53, 36, 53, "#88c8e8");
  }, "#8c5838");
  for (const [x, y] of [[27, 46], [28, 42], [31, 39], [37, 39], [40, 42], [41, 46]]) px(x, y, "#a87044");
  // 冷気の粒
  for (let i = 0; i < 9; i++) {
    const k = (t + i * 16 / 3) % 48 / 48;
    const d = i % 2 ? 1 : -1;
    const x = 34 + d * k * (17 + i) + Math.sin(k * 9 + i) * 2, y = 52 - Math.sin(k * 2.4) * (6 + i % 4 * 2);
    const big = k < 0.6;
    part(() => {
      if (big) { oval(x, y, 1.5, 1.5, "#d0f4ff"); px(x - 1, y - 1, "#ffffff"); px(x + 1, y + 1, "#8cd0f4"); }
      else { px(x, y, "#d0f4ff"); px(x + 1, y, "#8cd0f4"); }
    }, "#4878a8");
  }
  // 砂混じりの風
  for (let i = 0; i < 4; i++) {
    const x = (t * 2 + i * 24) % 96 - 14, y = [15, 27, 58, 36][i] + Math.round(wave(t, 24, i));
    const inside = v => v >= 2 && v <= 65;
    part(() => {
      for (let k = 0; k < 11; k++) {
        if (k === 5 || !inside(x + k)) continue;
        px(x + k, y - (k > 7 ? 1 : 0), k > 6 ? "#fce4b4" : "#e4b874");
      }
      if (inside(x + 14)) px(x + 14, y + 1, "#e4b874");
    }, "#8c5838");
  }
};

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return persian_yakhchal_dome_16bit;
},
function(){
const lighthouse_prism_blade_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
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
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    x += -1; y += 1;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = col(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品ごとに別の層へ描き、濃い輪郭を付けてから重ねる
  function part(draw, edge = "#251728") {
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
    temp.fill(0);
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
      else {
        const a = Math.round(x), b = Math.round(y);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(a + k, b + j, c);
      }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.45);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y);
    };
  }
  function tube(x0, x1, ramp) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y);
    };
  }
  // 両端が丸い棒。上と左が明るい
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > w * w + 0.3) continue;
        if (typeof ramp === "string") px(x, y, ramp);
        else px(x, y, pick(ramp, 0.5 + (-0.55 * ex - 0.83 * ey) / (w + 0.5) * 0.6, x, y));
      }
    }
  }
  // at コマ目から8コマだけ瞬く十字の光
  function spark(t, at, x, y, tint = "#ffe66d") {
    const k = (t - at + 48) % 48;
    if (k >= 8) return;
    const r = [0, 1, 2, 3, 3, 2, 1, 0][k];
    part(() => {
      px(x, y, "#ffffff");
      for (let i = 1; i <= r; i++) {
        const c = i === r && r > 1 ? tint : "#ffffff";
        px(x - i, y, c); px(x + i, y, c); px(x, y - i, c); px(x, y + i, c);
      }
    }, r > 1 ? "#4a3560" : null);
  }

  const art = function (t) {
  const c = Math.SQRT1_2;
  // 刀身に沿った座標 u と直交座標 v
  const P = (u, v) => [8 + (u + v) * c, 59 - (u - v) * c];
  const U = (x, y) => [((x - 8) + (59 - y)) * c, ((x - 8) - (59 - y)) * c];
  const Q = list => list.map(p => P(p[0], p[1]));
  const brass = ["#5c3408", "#945c10", "#cc9020", "#f4c440", "#fff094"];
  const rainbow = ["#ff4858", "#ff9430", "#ffe838", "#58e858", "#38d4f4", "#4874ff", "#b058f8"];
  const front = (t % 24) * 3.4 + 20;
  // 刀身
  part(() => {
    poly(Q([[24, -9], [62, -8], [77, 0], [62, 8], [24, 9]]), (x, y) => {
      const [u, v] = U(x, y);
      if (Math.abs(v) > 6 - Math.max(0, u - 62) * 0.3) return v < 0 ? "#f0f8ff" : "#8c9cc0";
      const d = Math.floor(u + Math.abs(v) * 0.9 - front);
      if (d >= 0 && d < 7) return rainbow[6 - d];
      if (d === 7 || d === 8) return "#ffffff";
      return v < -1 ? "#c4f0fc" : v > 2 ? "#5c94c8" : "#8cc8ec";
    });
    const rim = Q([[24, -6], [62, -5], [73, 0], [62, 5], [24, 6]]);
    path(rim, "#cc9020");
  }, "#14203c");
  // 同心円プリズム
  for (const [u0, r] of [[35, 5.6], [49, 5], [61, 3.8]]) {
    const o = P(u0, 0);
    const near = Math.abs(front + 4 - u0) < 6;
    part(() => {
      oval(o[0], o[1], r, r, (x, y) => {
        const d = Math.hypot(x - o[0], y - o[1]) / r;
        const light = (x - o[0]) + (y - o[1]) < 0;
        if (d > 0.78) return light ? "#ffffff" : "#6ca8d8";
        if (d > 0.55) return light ? "#4c90cc" : "#2c5c9c";
        if (d > 0.3) return light ? "#e4fcff" : "#94d4f0";
        return near ? "#fff8a0" : light ? "#b8ecff" : "#4c90cc";
      });
      px(o[0] - 1, o[1] - 1, "#ffffff");
    }, "#1c3460");
  }
  // 柄
  part(() => {
    const a = P(6, 0), b = P(18, 0);
    cap(a[0], a[1], b[0], b[1], 2.6, 2.6, ["#14284c", "#24447c", "#3868ac", "#64a0d8"]);
    for (let u = 8; u <= 16; u += 3) { const p = P(u, -2.5), q = P(u + 1.5, 2.5); line(p[0], p[1], q[0], q[1], "#f4c440"); }
  }, "#0c1430");
  // 柄頭
  const butt = P(3, 0);
  part(() => {
    oval(butt[0], butt[1], 4, 4, ball(butt[0], butt[1], 5, 5, brass));
    rect(butt[0] - 1, butt[1] - 1, 2, 2, "#e8384c"); px(butt[0] - 1, butt[1] - 1, "#ffb0b8");
  }, "#2c1804");
  // 灯台型の鍔：横木と左右の小さな塔
  part(() => {
    const a = P(21, -15), b = P(21, 15);
    cap(a[0], a[1], b[0], b[1], 2.8, 2.8, brass);
  }, "#2c1804");
  for (const v of [-15, 15]) {
    const o = P(21, v);
    const x = Math.round(o[0]), y = Math.round(o[1]);
    const on = (t + (v > 0 ? 6 : 0)) % 12 < 6;
    part(() => {
      poly([[x - 3, y + 4], [x + 3, y + 4], [x + 2, y - 2], [x - 2, y - 2]], tube(x - 3, x + 4, ["#a8b0c8", "#d4dcec", "#f8faff", "#ffffff"]));
      line(x - 2, y + 1, x + 2, y + 1, "#d8384c");
      rect(x - 2, y - 5, 5, 3, on ? "#fff8a0" : "#e8b030");
      line(x, y - 5, x, y - 3, "#945c10");
      poly([[x - 3, y - 6], [x + 3, y - 6], [x, y - 9]], "#cc9020");
      px(x - 1, y - 7, "#fff094");
      line(x - 3, y + 5, x + 3, y + 5, "#cc9020");
    }, "#2c1804");
    if (on) {
      const d = v < 0 ? -1 : 1;
      line(x + d * 4, y - 4, x + d * 6, y - 4, "#fff8a0");
    }
  }
  const core = P(22, 0);
  part(() => {
    oval(core[0], core[1], 4.5, 4.5, ball(core[0], core[1], 6, 6, brass));
    oval(core[0], core[1], 2, 2, rainbow[Math.floor(t / 4) % 7]);
    px(core[0] - 1, core[1] - 1, "#ffffff");
  }, "#2c1804");
  const tip = P(75, 0);
  spark(t, 12, Math.round(tip[0]) - 1, Math.round(tip[1]) + 1, "#9ee8ff");
  spark(t, 36, Math.round(P(48, -10)[0]), Math.round(P(48, -10)[1]), "#ffb0f0");
  spark(t, 0, Math.round(P(40, 13)[0]), Math.round(P(40, 13)[1]), "#ffe66d");
};

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return lighthouse_prism_blade_16bit;
}
]);
