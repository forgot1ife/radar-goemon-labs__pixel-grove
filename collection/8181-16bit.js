window.pixelBatch("8181-16bit",[
function(){
const vorticella_spring_stalk_16bit = (() => {
  const N = 71;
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
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const art = function (t) {
  // k: 0=伸びきり 1=縮みきり
  const k = t < 22 ? 0 : t < 26 ? (t - 21) / 4 : t < 32 ? 1 : (48 - t) / 16;
  const sway = Math.round(2 * wave(t, 24) * (1 - k));
  const bx = 35 + sway, by = Math.round(31 + 14 * k);
  // 付着している藻くず
  part(() => {
    oval(33, 60, 13, 3, ball(30, 58, 16, 6, ["#3f4a20", "#66712a", "#92983a", "#c4c45c"]));
    oval(24, 58, 4, 2, "#8a9a3c"); oval(43, 59, 5, 2, "#6e8030");
  }, "#242a12");
  // 螺旋の柄
  const top = by, bottom = 58, turns = 4.5, amp = 3.5 + 6 * k;
  const pts = [];
  for (let i = 0; i <= 120; i++) {
    const u = i / 120, g = u * turns * Math.PI * 2;
    const env = Math.min(1, u * 5, (1 - u) * 5);
    pts.push({ x: 33 + (bx - 33) * u + Math.sin(g) * amp * env, y: bottom + (top - bottom) * u + Math.cos(g) * 1.8 * env, z: Math.cos(g) });
  }
  for (const front of [false, true]) {
    part(() => {
      for (let i = 1; i < pts.length; i++) {
        const p = pts[i - 1], q = pts[i];
        if ((q.z >= 0) !== front) continue;
        line(p.x, p.y, q.x, q.y, front ? "#d4fbf4" : "#5fa8b4", 2);
      }
    }, front ? "#1f4a62" : "#173448");
  }
  // 繊毛（後ろ側）
  const rimY = by - 17;
  const cilia = front => {
    for (let i = 0; i < 18; i++) {
      const g = i / 18 * Math.PI * 2 + t / 48 * Math.PI * 4;
      if ((Math.sin(g) > 0) !== front) continue;
      const x = bx + Math.cos(g) * 16, y = rimY + Math.sin(g) * 5;
      const lean = Math.sin(i * 2 + t / 6 * Math.PI) * 2;
      part(() => { line(x, y, x + Math.cos(g) * 4 + lean, y - 4 + Math.sin(g) * 2, front ? "#e8fffa" : "#90d4d8"); }, "#2a6078");
    }
  };
  cilia(false);
  // 釣鐘の体
  part(() => {
    poly([[bx - 16, rimY], [bx + 16, rimY], [bx + 13, rimY + 7], [bx + 9, rimY + 12], [bx + 4, rimY + 16], [bx - 4, rimY + 16], [bx - 9, rimY + 12], [bx - 13, rimY + 7]],
      tube(bx - 16, bx + 16, ["#3c8ca0", "#62bcc4", "#94e0dc", "#c4f6ee", "#ecfffa"]));
  }, "#15405c");
  // 口のふち
  part(() => {
    oval(bx, rimY, 15, 4, "#c8faf0");
    oval(bx, rimY + 1, 11, 2, "#3f8ea4");
    oval(bx - 1, rimY + 1, 6, 1, "#2a6884");
    line(bx - 10, rimY - 2, bx - 3, rimY - 3, "#ffffff");
  }, "#1f5874");
  // 体内の核と食胞
  part(() => {
    path([[bx - 5, rimY + 5], [bx - 7, rimY + 8], [bx - 4, rimY + 11], [bx + 1, rimY + 12], [bx + 4, rimY + 10]], "#8a70c8", 2);
  }, "#4a3c80");
  for (const [dx, dy, c] of [[5, 5, "#ffca58"], [-1, 7, "#8cd858"], [7, 8, "#f08890"]]) {
    const wob = Math.round(wave(t, 16, dx));
    part(() => { oval(bx + dx, rimY + dy + wob, 1.5, 1.5, c); px(bx + dx - 1, rimY + dy + wob - 1, "#ffffff"); }, "#2c6c80");
  }
  line(bx - 12, rimY + 5, bx - 7, rimY + 11, "#ffffff");
  px(bx - 5, rimY + 13, "#ffffff");
  cilia(true);
  // 渦に集まる微粒子
  for (let i = 0; i < 4; i++) {
    const g = -t / 24 * Math.PI * 2 + i * 1.6;
    const x = bx + Math.cos(g) * (19 + i), y = rimY - 4 + Math.sin(g) * 4;
    part(() => { px(x, y, "#e8f890"); px(x + 1, y, "#b4c850"); }, "#4a5820");
  }
  if (t >= 22 && t < 30) {
    for (const s of [-1, 1]) line(33 + s * 15, 36, 33 + s * 18, 42, "#9ac8e0");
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
return vorticella_spring_stalk_16bit;
},
function(){
const peat_bog_sphagnum_pool_16bit = (() => {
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
    x += 0; y += -2;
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
  const red = ["#5c1426", "#90203a", "#c23a48", "#e86a5c", "#ffa888"];
  const green = ["#24501e", "#3c7a28", "#64a432", "#98cc44", "#d4ee78"];
  // 泥炭の地層
  part(() => {
    poly([[5, 33], [34, 48], [34, 62], [5, 47]], (x, y) => {
      const d = y - 33 - (x - 5) * 0.52;
      return d < 3 ? "#4a5a22" : d < 7 ? ((x + y) % 7 ? "#7a4a26" : "#a86c38") : d < 11 ? "#5a3220" : "#3c2018";
    });
    poly([[34, 48], [62, 33], [62, 47], [34, 62]], (x, y) => {
      const d = y - 48 + (x - 34) * 0.54;
      return d < 3 ? "#34461a" : d < 7 ? ((x * 3 + y) % 8 ? "#59321c" : "#84502a") : d < 11 ? "#3e2016" : "#2a1410";
    });
    for (const [x, y] of [[10, 45], [17, 47], [26, 53], [39, 55], [47, 51], [55, 45]]) { line(x, y, x + 3, y + 1, "#b08050"); }
  }, "#1c0e10");
  // 上面
  part(() => {
    poly([[5, 33], [11, 25], [22, 20], [34, 18], [47, 20], [57, 26], [62, 33], [34, 48]], "#4c6e24");
  }, "#1c2410");
  const moss = (x, y, r, ramp) => part(() => {
    oval(x, y, r, r * 0.72, ball(x, y, r + 1, r * 0.72 + 1, ramp));
    for (let i = 0; i < r * 2; i++) {
      const gx = x + ((i * 7) % (r * 2 - 1)) - r + 1, gy = y + ((i * 5) % r) - r * 0.6;
      px(gx, gy, ramp[i % 3 === 0 ? 4 : 1]);
    }
  }, ramp[0]);
  // 奥の苔
  moss(20, 24, 6, green); moss(30, 21, 6, red); moss(41, 22, 6, green); moss(50, 26, 6, red); moss(12, 30, 6, red);
  // スゲの葉
  for (const [x, y, h] of [[17, 23, 13], [46, 22, 14], [53, 27, 10]]) {
    for (let i = -1; i <= 1; i++) {
      const lean = i * 4 + wave(t, 48, x) * 1.5;
      part(() => { path([[x + i, y], [x + i + lean * 0.4, y - h * 0.6], [x + i + lean, y - h + Math.abs(i) * 3]], i < 0 ? "#c8d860" : "#90a838"); }, "#2c3a12");
    }
  }
  // 琥珀色の水面
  part(() => {
    oval(33, 33, 18, 8, (x, y) => {
      const d = (y - 25) / 17 + Math.abs(x - 30) * 0.008;
      const r = Math.sin((Math.hypot((x - 36) * 0.5, y - 34) * 1.8) - t / 48 * Math.PI * 8);
      if (r > 0.9) return "#f4a840";
      return pick(["#6a2808", "#8c3c0c", "#b05810", "#d07c1c"], d, x, y);
    });
    line(20, 31, 26, 28, "#ffd880"); line(23, 33, 26, 31, "#ffd880");
  }, "#3a1c08");
  const gl = Math.round(3 * wave(t, 24));
  line(36 + gl, 30, 43 + gl, 30, "#ffe8a8"); line(32 - gl, 37, 37 - gl, 37, "#eca838");
  // 手前の苔
  moss(10, 35, 5, green); moss(18, 40, 7, red); moss(28, 44, 6, green); moss(39, 44, 7, red); moss(49, 39, 7, green); moss(56, 33, 5, red);
  moss(34, 48, 5, green);
  // 朝露
  for (const [x, y, at] of [[16, 37, 0], [41, 41, 12], [50, 36, 24], [29, 20, 36]]) {
    part(() => { px(x, y, "#ffffff"); px(x + 1, y, "#b8ecff"); px(x, y + 1, "#b8ecff"); px(x + 1, y + 1, "#68b0e0"); }, "#245070");
    spark(t, at, x, y, "#b8ecff");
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
return peat_bog_sphagnum_pool_16bit;
},
function(){
const bg_scottish_heather_loch_16bit = (() => {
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
    x += 2; y += 2;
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
  function tube(x0, x1, ramp) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const art = function (t) {
  part(() => {
    poly([[5, 6], [62, 6], [64, 8], [64, 59], [62, 61], [5, 61], [3, 59], [3, 8]], (x, y) => pick(["#8c94c8", "#a4b0da", "#bccbea", "#d8e2f4", "#f4e4e0"], (y - 6) / 24, x, y));
  }, "#1e1830");
  // 雲
  const drift = t / 48 * 20;
  for (const [x0, y, w] of [[8, 11, 9], [34, 15, 7], [56, 10, 8]]) {
    const x = 3 + ((x0 - 3 + drift * 3) % 60);
    for (const [dx, dy, r] of [[0, 0, w / 2], [-w / 2, 1, w / 3], [w / 2, 1, w / 3]]) {
      oval(x + dx, y + dy, r, 2, (a, b) => a >= 4 && a <= 63 ? (b > y ? "#d0d4ec" : "#f8f8ff") : null);
    }
  }
  // 遠い山並み
  poly([[3, 27], [10, 20], [17, 24], [26, 16], [34, 23], [39, 26], [47, 18], [55, 22], [64, 17], [64, 34], [3, 34]], "#6c6c9c");
  poly([[21, 20], [26, 16], [31, 20], [28, 19], [26, 21], [24, 19]], "#dce0f4");
  poly([[3, 31], [13, 25], [23, 30], [36, 28], [52, 26], [64, 29], [64, 35], [3, 35]], "#545a80");
  // 湖
  rect(3, 34, 62, 14, (x, y) => pick(["#46588c", "#5874a8", "#7898c4", "#a8c0e0"], (48 - y) / 14, x, y));
  // 古城の小島と石城
  part(() => {
    poly([[30, 36], [35, 33], [55, 32], [61, 36]], "#3c4a38");
    rect(38, 26, 16, 8, "#8c8894");
    rect(35, 21, 7, 13, tube(35, 42, ["#5c586a", "#848092", "#b0acb8", "#d0ccd4"]));
    rect(50, 23, 6, 11, tube(50, 56, ["#5c586a", "#848092", "#b0acb8"]));
    rect(43, 22, 6, 6, "#9c98a6");
    poly([[34, 21], [38, 14], [43, 21]], "#4a3450");
    poly([[49, 23], [53, 17], [57, 23]], "#4a3450");
    for (const x of [43, 46, 49]) rect(x, 21, 2, 1, "#9c98a6");
    for (const x of [42, 45, 48]) rect(x, 25, 2, 1, "#8c8894");
    for (const [x, y] of [[38, 24], [38, 29], [44, 29], [48, 29], [45, 24], [52, 27]]) { rect(x, y, 1, 2, "#ffd870"); }
    for (const [x, y] of [[41, 27], [46, 31], [51, 31], [36, 27]]) px(x, y, "#5c586a");
    rect(46, 32, 2, 2, "#2c2030");
    line(38, 14, 38, 10, "#2c2030");
    rect(39, 10 + (t % 12 < 6 ? 0 : 1), 4, 2, "#c83850");
  }, "#201828");
  // 水面の映り込みとさざ波
  for (let y = 37; y < 46; y += 2) {
    const o = Math.round(wave(t, 24, y));
    line(37 + o, y, 41 + o, y, "#8886a8"); line(50 - o, y, 54 - o, y, "#767494");
    if (y < 42) line(45 + o, y, 47 + o, y, "#ffd890");
  }
  for (let i = 0; i < 6; i++) {
    const x = 6 + (i * 13 + t / 4) % 52, y = 37 + (i * 5) % 9;
    line(x, y, x + 3, y, "#d4e4f8");
  }
  // 朝霧
  for (const [y, sp, ph, len] of [[33, 1, 0, 18], [39, 1, 30, 14], [31, 1, 45, 10]]) {
    const x = ((ph + t / 48 * 62 * sp) % 62);
    for (const x0 of [x - 62, x]) {
      const clip = c => (a, b) => a >= -x0 * 0 + 4 && a <= 63 ? ((a + b) % 2 || Math.abs(a - 3 - x0 - len / 2) < len / 3 ? c : null) : null;
      rect(3 + x0, y, len, 1, clip("#eef0fc"));
      rect(6 + x0, y + 1, len - 5, 1, clip("#ccd4f0"));
      rect(8 + x0, y - 1, len - 10, 1, clip("#eef0fc"));
    }
  }
  // ヒースの丘
  poly([[3, 41], [10, 43], [19, 48], [28, 49], [40, 47], [51, 44], [64, 42], [64, 59], [62, 61], [5, 61], [3, 59]], (x, y) => {
    const n = (x * 7 + y * 13) % 11;
    return n < 2 ? "#4c6434" : n < 5 ? "#6c3470" : n < 8 ? "#8c448c" : n < 10 ? "#ac58a0" : "#5c7c3c";
  });
  path([[3, 41], [10, 43], [19, 48], [28, 49], [40, 47], [51, 44], [64, 42]], "#c878b8");
  // 風にそよぐ花穂
  for (const [x, y, h] of [[7, 51, 7], [12, 58, 9], [18, 54, 6], [24, 60, 8], [31, 55, 6], [37, 59, 9], [44, 53, 6], [49, 60, 8], [55, 52, 8], [60, 57, 9]]) {
    const s = Math.round(1.5 * wave(t, 24, x * 0.25));
    line(x, y, x + s, y - h, "#2c4420");
    for (let i = 0; i < 5; i++) {
      const fx = x + Math.round(s * (h - i) / h), fy = y - h + i;
      px(fx, fy, "#f4a8e0"); px(fx + (i % 2 ? 1 : -1), fy + 1, "#d060b4");
    }
    px(x + s, y - h - 1, "#ffd8f4");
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
return bg_scottish_heather_loch_16bit;
},
function(){
const table_crumb_sweeper_16bit = (() => {
  const N = 71;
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
    x += 1; y += -3;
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
  const cx = Math.round(34 + 8 * wave(t, 48));
  const silver = ["#565e7c", "#7e89a8", "#aab6ce", "#d4deee", "#f8fbff"];
  // 敷布の縁
  part(() => {
    poly([[9, 51], [59, 51], [63, 60], [5, 60]], (x, y) => y > 57 ? "#c4586a" : ((x >> 2) + (y >> 2)) % 2 ? "#f6ecdc" : "#eadcc8");
  }, "#4a2c34");
  // パン屑
  const crumb = (x, y, big) => part(() => {
    rect(x, y, big ? 3 : 2, 2, "#d89440");
    px(x, y, "#ffd488"); px(x + 1, y + 1, "#a86028");
  }, "#5a2c10");
  for (const [x, y, big] of [[8, 54, 1], [13, 52, 0], [55, 54, 1], [59, 52, 0]]) {
    let gone = -1;
    for (let k = 0; k < 24; k++) {
      const u = (t - k + 48) % 48;
      if (Math.abs(34 + 8 * wave(u, 48) - x) < 20) gone = k;
    }
    if (gone < 0) crumb(x, y, big);
    else if (gone < 6) crumb(Math.round(x + (cx - x) * gone / 7), Math.round(y - 3 - gone), 0);
  }
  // 回転ブラシ
  part(() => {
    rect(cx - 15, 43, 31, 9, (x, y) => {
      const p = (x + Math.floor((y - 43) * 0.6) + Math.floor(t * (wave(t, 48, Math.PI / 2) > 0 ? 1 : -1))) % 4;
      return (p + 4) % 4 === 0 ? "#fff0c0" : (p + 4) % 4 === 1 ? "#e4b45c" : y > 48 ? "#8c5c28" : "#b88438";
    });
    for (let x = -15; x <= 15; x += 3) px(cx + x, 52, "#e4b45c");
  }, "#402410");
  // 本体
  part(() => {
    poly([[cx - 21, 44], [cx - 21, 33], [cx - 18, 27], [cx - 12, 23], [cx + 12, 23], [cx + 18, 27], [cx + 21, 33], [cx + 21, 44], [cx + 17, 46], [cx - 17, 46]],
      (x, y) => {
        if (y > 41) return pick(silver, 0.25, x, y);
        return pick(silver, 1.08 - (y - 23) / 22 - Math.max(0, x - cx - 8) * 0.02, x, y);
      });
    line(cx - 17, 41, cx + 17, 41, "#f8fbff");
    line(cx - 19, 40, cx + 19, 40, "#565e7c");
    line(cx - 16, 29, cx - 9, 25, "#ffffff", 2);
    line(cx - 18, 36, cx - 18, 33, "#ffffff");
  }, "#222844");
  // 飾り彫りと取っ手
  part(() => {
    oval(cx, 33, 6, 4, ball(cx, 33, 7, 5, silver));
    path([[cx - 3, 33], [cx, 30], [cx + 3, 33], [cx, 36], [cx - 3, 33]], "#6a7494");
    px(cx, 33, "#ffffff");
  }, "#565e7c");
  part(() => {
    path([[cx - 9, 22], [cx - 7, 17], [cx - 3, 15], [cx + 4, 15], [cx + 8, 17], [cx + 9, 22]], tube(cx - 9, cx + 10, silver), 2);
  }, "#222844");
  // 端の車輪
  for (const s of [-1, 1]) {
    part(() => {
      oval(cx + s * 18, 48, 4, 4, ball(cx + s * 18, 48, 5, 5, ["#2c2c40", "#4c4c68", "#7c80a0", "#b0b8d0"]));
      const g = wave(t, 48) * 10;
      line(cx + s * 18, 48, cx + s * 18 + Math.cos(g) * 3, 48 + Math.sin(g) * 3, "#e4eaf8");
      px(cx + s * 18, 48, "#ffffff");
    }, "#181828");
  }
  spark(t, 4, cx - 12, 27);
  spark(t, 28, cx + 11, 37);
};

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return table_crumb_sweeper_16bit;
},
function(){
const fx_crimson_lantern_embers_16bit = (() => {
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
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const art = function (t) {
  // 細い煙の筋
  const pos = p => [34 + Math.sin(p * Math.PI * 2 * 1.4 + 0.6) * (18 - p * 5), 56 - p * 46];
  const orbs = [];
  for (let i = 0; i < 5; i++) {
    const p = (t / 48 + i / 5) % 1;
    orbs.push({ p, i });
  }
  for (const o of orbs) {
    for (let k = 1; k <= 12; k++) {
      const p = o.p - k * 0.016;
      if (p < 0) break;
      const q = pos(p);
      const x = q[0] + Math.sin(k * 0.8 - t / 4) * 1.5, y = q[1] + 3 + k * 0.5;
      const c = k < 4 ? "#a0283c" : k < 8 ? "#6c2c54" : "#54446c";
      px(x, y, c);
      if (k < 7) px(x + 1, y, c);
      if (k < 3) px(x, y + 1, "#e44830");
    }
  }
  orbs.sort((a, b) => a.p - b.p);
  for (const o of orbs) {
    const q = pos(o.p);
    const r = 2 + 6 * Math.min(1, o.p * 4, (1 - o.p) * 2.2);
    const x = q[0], y = q[1] + wave(t, 12, o.i * 2);
    const flick = wave(t, 8, o.i * 3) > 0 ? 1 : 0;
    // 外炎
    part(() => {
      oval(x, y, r, r * 1.05, (a, b) => {
        const d = Math.hypot(a - x, (b - y - 1) * 0.95) / r;
        return d < 0.28 ? "#fffbe0" : d < 0.48 ? "#ffe060" : d < 0.68 ? "#ff9a28" : d < 0.9 ? "#ee4420" : "#b4122c";
      });
      if (r > 3) {
        poly([[x - r * 0.55, y - r * 0.7], [x + wave(t, 8, o.i) * 2, y - r - 3 - flick], [x + r * 0.55, y - r * 0.7]], "#ee4420");
        px(x, y - r, "#ff9a28");
      }
    }, "#4c0820");
    if (r > 5) {
      line(x - r * 0.55, y - r * 0.35, x - r * 0.3, y - r * 0.6, "#ffb870");
      px(x - r * 0.62, y - 1, "#ffb870");
    }
    // こぼれる火の粉
    for (let j = 0; j < 3; j++) {
      const k = (t + o.i * 5 + j * 4) % 12;
      const sx = x + (j - 1) * (r + 1) + Math.sin(k * 0.7 + j) * 1.5, sy = y + r * 0.4 + k * 0.9;
      if (sy < 63) {
        px(sx, sy, k < 4 ? "#ffe878" : k < 8 ? "#ff8c28" : "#c82c2c");
        if (k < 5) px(sx, sy - 1, "#e4481c");
      }
    }
  }
  // 根元の火種
  for (let i = -5; i <= 5; i++) {
    const h = 3 - Math.abs(i) * 0.4 + wave(t, 12, i * 1.7);
    part(() => { line(34 + i, 61, 34 + i, 61 - h, Math.abs(i) < 2 ? "#ffd048" : "#e4481c"); }, "#4c0820");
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
return fx_crimson_lantern_embers_16bit;
},
function(){
const food_agedashi_tofu_16bit = (() => {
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
    x += -1; y += 0;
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

  const art = function (t) {
  const indigo = ["#101848", "#1c2a68", "#2c4090", "#4860b8", "#80a0e0"];
  const fried = ["#9c5410", "#c87818", "#eca028", "#ffc848", "#ffe488"];
  // 高台
  part(() => { poly([[22, 56], [46, 56], [44, 61], [24, 61]], tube(22, 46, indigo)); }, "#0a0c28");
  // 小鉢の内側と出汁
  part(() => {
    oval(34, 41, 28, 11, tube(6, 62, indigo));
  }, "#0a0c28");
  part(() => {
    oval(34, 42, 24, 8, (x, y) => {
      const r = Math.sin(Math.hypot((x - 34) * 0.45, y - 43) * 1.7 - t / 48 * Math.PI * 8);
      if (r > 0.88) return "#f8b848";
      return pick(["#843c08", "#a8580c", "#cc7c14", "#e49c28"], (y - 33) / 18, x, y);
    });
  }, "#4c2408");
  // 揚げ豆腐
  const tofu = (x, y) => {
    part(() => {
      poly([[x, y + 4], [x + 6, y], [x + 21, y + 2], [x + 15, y + 6]], ball(x + 8, y, 16, 9, ["#c87818", "#eca028", "#ffc848", "#ffe488"]));
      poly([[x, y + 4], [x + 15, y + 6], [x + 15, y + 18], [x + 1, y + 16]], (a, b) => pick(fried, 0.82 - (b - y) / 30 - (a - x) / 60, a, b));
      poly([[x + 15, y + 6], [x + 21, y + 2], [x + 21, y + 13], [x + 15, y + 18]], (a, b) => pick(fried, 0.34 - (b - y) / 80, a, b));
      line(x + 1, y + 5, x + 14, y + 7, "#ffec9c");
      line(x + 15, y + 7, x + 15, y + 16, "#ffc848");
      for (const [a, b] of [[3, 9], [8, 12], [11, 9], [6, 15], [12, 14], [18, 9]]) { px(x + a, y + b, "#a86014"); px(x + a, y + b - 1, "#ffdc70"); }
    }, "#5c2a08");
  };
  tofu(32, 27);
  tofu(12, 30);
  // 豆腐を浸す出汁の水際
  for (const [x0, x1, y] of [[11, 29, 47], [33, 52, 44]]) {
    part(() => { line(x0, y + (t % 12 < 6 ? 0 : 1), x1, y + 1, "#f0a834"); line(x0 + 1, y + 2, x1 - 2, y + 2, "#c87414", 2); }, null);
  }
  // 大根おろしと刻み葱
  const daikon = (x, y) => {
    part(() => {
      const shade = ball(x, y - 1, 9, 7, ["#a8b0cc", "#ccd4e8", "#eaf0fa", "#ffffff"]);
      oval(x, y, 7, 3, shade); oval(x - 1, y - 3, 4, 3, shade); oval(x + 3, y - 1, 4, 2, shade);
      for (const [a, b] of [[-4, 1], [0, -2], [3, 1], [1, 2], [-2, -4]]) px(x + a, y + b, "#b8c0da");
    }, "#484c70");
    for (const [a, b] of [[-3, -4], [2, -5], [3, -1]]) {
      part(() => { rect(x + a, y + b, 3, 2, "#58b830"); px(x + a, y + b, "#c4f468"); px(x + a + 1, y + b + 1, "#2c7820"); }, "#184414");
    }
  };
  daikon(43, 28);
  daikon(22, 31);
  // 小鉢の手前
  part(() => {
    const p = [];
    for (let i = 0; i <= 16; i++) { const g = Math.PI - i / 16 * Math.PI; p.push([34 + Math.cos(g) * 28, 42 + Math.sin(g) * 8]); }
    p.push([61, 45], [57, 51], [50, 56], [42, 58], [26, 58], [18, 56], [11, 51], [7, 45]);
    poly(p, tube(6, 62, indigo));
    path(p.slice(0, 17), "#a8c0f4");
    for (let x = 12; x <= 56; x += 8) {
      const y = 53 + Math.round(Math.sin((x - 34) * 0.06 + 1.57) * 2) - 1;
      path([[x - 3, y + 1], [x - 1, y - 1], [x + 1, y - 1], [x + 3, y + 1]], "#e4ecff");
      px(x, y + 1, "#e4ecff");
    }
    line(11, 47, 16, 53, "#80a0e0", 2);
  }, "#0a0c28");
  // 湯気
  for (const [x, ph] of [[17, 0], [33, 16], [50, 32]]) {
    const k = (t + ph) % 48;
    part(() => {
      for (let i = 0; i < 14; i++) {
        const y = 24 - i - (k % 24) * 0.25;
        if ((i + 24 - Math.floor(k / 2)) % 12 >= 8) continue;
        const sx = x + Math.sin(i * 0.5 - t / 24 * Math.PI * 2 + ph) * 2;
        px(sx, y, "#ffffff"); if (i < 10) px(sx + 1, y, "#dce4f8");
      }
    }, "#8c90b8");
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
return food_agedashi_tofu_16bit;
},
function(){
const web_anchor_heading_link_16bit = (() => {
  const N = 71;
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
    x += 2; y += 0;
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
  const k = t % 24;
  const bounce = k < 12 ? Math.round(Math.sin(k / 12 * Math.PI) * 5) : k < 18 ? Math.round(Math.sin((k - 12) / 6 * Math.PI) * 2) : 0;
  const hot = k >= 4 && k < 18;
  // ページのカード
  part(() => {
    poly([[5, 11], [61, 11], [63, 13], [63, 55], [61, 57], [5, 57], [3, 55], [3, 13]], (x, y) => y < 18 ? "#d4dcee" : y > 53 ? "#e4e9f4" : "#fbfcff");
    line(4, 18, 62, 18, "#a8b4d0");
    for (const [x, c] of [[8, "#ff6468"], [13, "#ffc43c"], [18, "#4cc860"]]) { rect(x, 13, 3, 3, c); px(x, 13, "#ffffff"); }
    rect(25, 13, 32, 3, "#ffffff");
    line(5, 58, 61, 58, "#8c98bc");
  }, "#1e2448");
  // 見出し帯
  part(() => {
    rect(24, 23, 36, 11, hot ? (k % 6 < 3 ? "#d4ecff" : "#e8f6ff") : "#f0f3fa");
    rect(27, 26, 29, 4, hot ? "#245cb8" : "#333c64");
    rect(27, 26, 29, 1, hot ? "#5c98ec" : "#69749c");
    rect(46, 30, 0, 0, "#333c64");
  }, hot ? "#78b4f4" : "#c4cce0");
  for (const [y, w, x] of [[39, 40, 12], [47, 32, 12]]) {
    part(() => { rect(x, y, w, 3, "#8c96b8"); rect(x, y, w, 1, "#c0c8e0"); rect(x, y + 2, w, 1, "#68729a"); }, "#58608a");
  }
  part(() => { rect(55, 39, 4, 3, "#c0c8e0"); rect(47, 47, 9, 3, "#c0c8e0"); }, "#8c96b8");
  // 鎖リンク（斜めの2つの輪）
  const oy = 28 - bounce;
  const link = (cx, cy) => {
    const c = Math.SQRT1_2;
    part(() => {
      for (let y = -9; y <= 9; y++) {
        for (let x = -9; x <= 9; x++) {
          const u = (x - y) * c, v = (x + y) * c;
          const d = Math.hypot(Math.max(0, Math.abs(u) - 3), v);
          if (d > 4.4 || d < 1.7) continue;
          const l = 0.55 - (x + y) * 0.055 + (d > 3.2 ? -0.15 : 0.15);
          px(cx + x, cy + y, pick(["#123c9c", "#1c60d4", "#2c8cf4", "#64bcff", "#c4ecff"], l, cx + x, cy + y));
        }
      }
    }, "#0a1c54");
  };
  link(10, oy + 4);
  link(17, oy - 3);
  part(() => { line(11, oy + 2, 15, oy - 2, "#64bcff", 2); px(11, oy + 2, "#c4ecff"); }, "#0a1c54");
  // カーソル
  const cy = 36 - (k >= 2 && k < 5 ? 1 : 0) + Math.round(wave(t, 48));
  part(() => {
    poly([[17, cy], [17, cy + 14], [20, cy + 11], [23, cy + 16], [26, cy + 14], [23, cy + 10], [28, cy + 9]], "#ffffff");
    line(18, cy + 3, 18, cy + 11, "#d8def0");
  }, "#141830");
  if (hot) { spark(t % 24, 6, 22, 21 - bounce, "#64bcff"); spark(t % 24, 9, 7, 22, "#64bcff"); }
};

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return web_anchor_heading_link_16bit;
},
function(){
const animal_klipspringer_16bit = (() => {
  const N = 70;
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
    x += 1; y += -1;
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
  const fur = ["#54401c", "#7a6028", "#a08434", "#c4a84c", "#e4cc78"];
  const ear = t % 24 >= 8 && t % 24 < 14 ? (t % 4 < 2 ? 2 : -1) : 0;
  const tail = Math.round(2 * wave(t, 12));
  const breath = wave(t, 48) > 0 ? 1 : 0;
  // 岩
  part(() => {
    poly([[12, 65], [15, 59], [22, 55], [28, 52], [45, 52], [50, 55], [57, 59], [60, 65]], ball(30, 55, 30, 17, ["#3c3848", "#5c5868", "#847c88", "#aca4a8", "#d4ccc4"]));
    path([[28, 54], [31, 59], [27, 64]], "#3c3848"); path([[47, 56], [44, 60], [48, 64]], "#3c3848");
    line(29, 53, 43, 53, "#e8e0d4");
    for (const [x, y] of [[20, 60], [37, 62], [52, 61], [40, 58], [23, 63]]) { px(x, y, "#d4ccc4"); px(x + 1, y, "#5c5868"); }
  }, "#201c2c");
  part(() => { oval(18, 59, 4, 2, "#789830"); px(16, 58, "#b4cc50"); }, "#34461a");
  // つま先立ちの脚（体は岩より高く持ち上げる）
  const leg = (pts, far) => part(() => {
    const ramp = far ? ["#3c2c14", "#54401c", "#7a6028"] : fur;
    for (let i = 1; i < pts.length; i++) cap(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], i === 1 ? 2.4 : 1.2, 1.1, ramp);
    const [x, y] = pts[pts.length - 1];
    rect(x - 1, y, 3, 3, "#241818");
    px(x - 1, y, "#685048");
  }, "#281808");
  leg([[36, 30], [37, 41], [37, 49]], true); leg([[48, 29], [50, 39], [46, 44], [46, 49]], true);
  // 尾
  part(() => { cap(52, 29, 56, 26 + tail, 2.4, 1.6, fur); px(56, 26 + tail, "#f4ecd0"); }, "#281808");
  // 胴
  part(() => {
    oval(40, 32, 13, 9 + breath * 0.5, ball(38, 30, 16, 13, fur));
    oval(47, 32, 7, 8, ball(45, 29, 10, 11, fur));
    for (let i = 0; i < 46; i++) {
      const x = 29 + (i * 17) % 24, y = 25 + (i * 11) % 13;
      if (Math.hypot((x - 40) / 13, (y - 32) / 9) < 0.95) px(x, y, i % 3 ? "#54401c" : "#f0dc90");
    }
    line(35, 40, 44, 40, "#ecdca8");
  }, "#281808");
  leg([[32, 31], [32, 42], [32, 50]], false); leg([[49, 30], [51, 41], [42, 45], [41, 50]], false);
  // 首
  part(() => { poly([[20, 22], [30, 21], [36, 29], [34, 38], [28, 36], [23, 28]], (x, y) => pick(fur, 0.95 - (x - 20) * 0.02 - (y - 20) * 0.028, x, y)); }, null);
  path([[30, 21], [36, 27]], "#281808");
  path([[22, 27], [28, 36], [32, 39]], "#281808");
  // 奥の耳
  part(() => { poly([[25, 17], [31, 7 + ear], [36, 8 + ear], [35, 13], [29, 19]], "#7a6028"); oval(32, 11 + ear * 0.7, 1.5, 2, "#c08870"); }, "#281808");
  // 角
  part(() => { line(22, 16, 23, 7, "#382c28", 2); px(23, 6, "#382c28"); px(22, 13, "#806c60"); px(23, 10, "#806c60"); }, "#140c10");
  // 頭
  part(() => {
    oval(21, 21, 9, 7, ball(19, 19, 11, 9, fur));
    poly([[14, 19], [7, 25], [7, 29], [11, 30], [20, 27]], (x, y) => pick(fur, 0.9 - (y - 19) * 0.05, x, y));
    poly([[8, 28], [13, 29], [21, 27], [17, 25], [10, 26]], "#f0e4c0");
  }, "#281808");
  // 手前の耳
  part(() => { poly([[26, 19], [33, 13 - ear], [40, 12 - ear], [39, 17], [32, 22]], ball(33, 15, 9, 7, fur)); oval(34, 16 - ear * 0.7, 3.5, 1.8, "#e0a488"); line(32, 17 - ear, 36, 15 - ear, "#6c3c30"); }, "#281808");
  // 顔
  part(() => { oval(18, 21, 2.2, 2.6, "#1c1018"); }, "#f0e4c0");
  if (t >= 36 && t < 39) { rect(16, 19, 5, 4, "#a08434"); line(16, 22, 20, 22, "#1c1018"); }
  else { rect(17, 19, 2, 2, "#ffffff"); px(19, 23, "#8c7a90"); }
  line(14, 23, 16, 25, "#4c3818");
  rect(7, 25, 3, 3, "#241018"); px(7, 25, "#786068");
  line(10, 29, 13, 28, "#54401c");
  oval(22, 25, 2, 1, "#e49c78");
  spark(t, 20, 52, 55);
};

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return animal_klipspringer_16bit;
},
function(){
const gymnastics_vault_table_16bit = (() => {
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
  const k = t % 24;
  const dent = k < 4 ? k : k < 10 ? 4 - Math.floor((k - 4) * 0.8) : k < 13 ? -1 : 0;
  const blue = ["#102c74", "#1848b0", "#2470e0", "#48a0ff", "#a0d8ff"];
  const white = ["#8c94b0", "#b8c0d8", "#dce2f0", "#ffffff"];
  // 安全マットと土台
  part(() => {
    poly([[12, 54], [56, 54], [61, 58], [61, 61], [7, 61], [7, 58]], (x, y) => y < 58 ? pick(blue, 0.62, x, y) : pick(blue, 0.3, x, y));
    line(8, 58, 60, 58, "#80c4ff");
  }, "#0a143c");
  part(() => { poly([[23, 51], [45, 51], [48, 55], [20, 55]], tube(20, 48, white)); }, "#2c2c48");
  // 一本柱
  part(() => {
    rect(27, 40, 14, 12, tube(27, 41, white));
    rect(29, 29, 10, 12, tube(29, 39, white));
    rect(27, 40, 14, 2, tube(27, 41, ["#565c78", "#767e9c", "#a4accc"]));
    line(30, 43, 30, 50, "#ffffff");
  }, "#2c2c48");
  part(() => { rect(40, 44, 3, 3, "#ff9a30"); px(40, 44, "#ffd890"); });
  // 台の下の白い受け
  part(() => { poly([[18, 29], [52, 29], [44, 35], [26, 35]], tube(18, 52, white)); }, "#2c2c48");
  // 流線型クッション
  const top = x => {
    const u = (x - 7) / 54;
    const base = u < 0.35 ? 22 - Math.sin(u / 0.35 * Math.PI / 2) * 9 : 13 + (u - 0.35) * 3;
    return Math.round(base + dent * Math.max(0, Math.sin((u - 0.15) / 0.8 * Math.PI)));
  };
  part(() => {
    for (let x = 7; x <= 61; x++) {
      const u = (x - 7) / 54;
      const y0 = top(x) + (x > 58 ? (x - 58) : 0);
      const y1 = u < 0.3 ? Math.round(23 + u / 0.3 * 7) : x > 56 ? 30 - (x - 56) : 30;
      for (let y = y0; y <= y1; y++) {
        const d = y - y0;
        let c = d < 2 ? (u < 0.75 ? "#a0d8ff" : "#48a0ff") : d < 6 ? "#48a0ff" : d < 8 ? "#2470e0" : y >= y1 - 1 ? "#102c74" : "#1848b0";
        if (d === 6) c = "#2470e0";
        px(x, y, c);
      }
    }
    for (let x = 11; x <= 57; x += 3) px(x, top(x) + 8, "#e8f4ff");
    line(9, 23, 18, 29, "#48a0ff");
  }, "#08123c");
  for (let x = 17; x <= 31; x++) { px(x, top(x) + 2, "#ffffff"); }
  for (let x = 36; x <= 40; x++) { px(x, top(x) + 2, "#ffffff"); }
  // 着手の白い粉
  if (k >= 2 && k < 12) {
    const r = k - 2;
    for (const [sx, dir] of [[24, -1], [42, 1], [33, -0.3]]) {
      const x = sx + dir * r * 1.6, y = top(Math.round(sx)) - 3 - r * 0.5;
      part(() => { oval(x, y, r < 6 ? 2 : 1, r < 6 ? 1.5 : 1, "#ffffff"); if (r < 5) px(x + dir * 3, y - 2, "#ffffff"); }, "#8c94b8");
    }
  }
  spark(t, 14, 16, 17, "#a0e4ff");
  spark(t, 38, 52, 16, "#a0e4ff");
};

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gymnastics_vault_table_16bit;
},
function(){
const indian_kurta_embroidered_16bit = (() => {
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
    x += -1; y += -1;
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
  const s = wave(t, 24), sx = Math.round(2 * s);
  const cloth = ["#b8a078", "#d4c094", "#ead9b0", "#f8ecc8", "#fffae4"];
  const gold = (x, y) => (x + y + Math.floor(t / 3)) % 6 === 0 ? "#fff8b0" : (x + y) % 2 ? "#f0b828" : "#c4841c";
  // 後ろ身頃（裾の内側）
  part(() => { poly([[21, 42], [47, 42], [50 + sx, 58], [18 + sx, 58]], "#a89068"); }, "#4a3420");
  // 袖
  for (const d of [-1, 1]) {
    const m = d < 0 ? x => x : x => 68 - x;
    const w = d < 0 ? Math.round(s) : Math.round(-s);
    part(() => {
      poly([[m(23), 12], [m(17), 15], [m(12), 25], [m(7) + w, 41], [m(14) + w, 43], [m(19), 31], [m(24), 23]], (x, y) => pick(cloth, (d < 0 ? 0.85 : 0.55) - (y - 12) / 110, x, y));
      line(m(18), 24, m(13) + w, 37, "#c4ae84");
      for (let k = 0; k <= 7; k++) { px(m(7 + k) + w, 39 + Math.round(k * 0.3), gold); px(m(7 + k) + w, 40 + Math.round(k * 0.3), gold); }
    }, "#4a3420");
  }
  // 前身頃
  part(() => {
    poly([[27, 9], [41, 9], [48, 14], [46, 28], [47, 40], [50 + sx, 61], [34 + sx, 62], [18 + sx, 61], [21, 40], [22, 28], [20, 14]],
      (x, y) => pick(cloth, 0.92 - (x - 20) * 0.014 - (y - 9) * 0.003, x, y));
    for (const [x, y0, dx] of [[25, 36, -2], [31, 42, -1], [39, 40, 2], [44, 46, 2]]) {
      line(x, y0, x + dx + sx, 56, "#c8b48a"); line(x + 1, y0 + 2, x + dx + sx + 1, 55, "#fffae4");
    }
    line(23, 16, 25, 28, "#c8b48a"); line(45, 16, 43, 28, "#b8a078");
  }, "#4a3420");
  // 脇スリット
  for (const [x, d] of [[21, -1], [47, 1]]) {
    path([[x, 45], [x + d + sx, 53], [x + d * 2 + sx, 61]], "#4a3420");
    path([[x - d, 45], [x + sx, 53], [x + d + sx, 60]], "#f0b828");
  }
  // 裾の金縁
  part(() => { path([[19 + sx, 59], [34 + sx, 60], [49 + sx, 59]], gold); }, null);
  // 首の内側と立ち襟
  part(() => { poly([[28, 7], [40, 7], [38, 11], [34, 13], [30, 11]], "#8c7450"); }, "#4a3420");
  part(() => {
    poly([[27, 8], [30, 7], [32, 11], [34, 13], [30, 13], [27, 11]], "#f8ecc8");
    poly([[41, 8], [38, 7], [36, 11], [34, 13], [38, 13], [41, 11]], "#ead9b0");
    path([[28, 9], [30, 11], [33, 13]], gold); path([[40, 9], [38, 11], [35, 13]], gold);
  }, "#4a3420");
  // 胸元の金糸刺繍
  part(() => {
    path([[25, 12], [27, 17], [30, 21], [31, 32], [34, 36], [37, 32], [38, 21], [41, 17], [43, 12]], gold, 2);
    rect(33, 15, 3, 18, "#ead9b0");
    line(32, 15, 32, 32, gold); line(36, 15, 36, 32, gold);
    for (const y of [17, 22, 27]) { px(34, y, "#c4841c"); px(34, y + 1, "#7a4a10"); px(33, y, "#fff8b0"); }
    for (const [x, y] of [[27, 22], [41, 22], [28, 28], [40, 28]]) {
      px(x, y, "#c02858"); px(x - 1, y, gold); px(x + 1, y, gold); px(x, y - 1, gold); px(x, y + 1, gold);
      px(x - 1, y - 1, "#c4841c"); px(x + 1, y + 1, "#c4841c");
    }
    for (const [x, y] of [[24, 18], [44, 18], [34, 39], [32, 37], [36, 37], [29, 34], [39, 34]]) px(x, y, gold);
  }, null);
  spark(t, 2, 27, 17); spark(t, 18, 39, 30); spark(t, 34, 34, 36);
};

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return indian_kurta_embroidered_16bit;
}
]);
