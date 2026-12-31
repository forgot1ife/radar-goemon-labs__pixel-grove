window.pixelBatch("8331-16bit",[
function(){
const tennis_umpire_high_chair_16bit = (() => {
  // コート脇で見下ろす白い高い審判椅子　12fps・48コマ
  const N = 72, O = (N - 68) / 2, K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {}, later = [];
  let cur = main;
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
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (v) cur[y * N + x] = col(v);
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // 部品ごとに別の層へ描き、暗い輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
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
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return (x) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.2)));
  }
  function vtube(y0, y1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 1 + 0.4) * 1.2)));
  }
  function later_(fn) { later.push(fn); }
  function glint(x, y, r, c = "#ffe873") {
    r = Math.round(r);
    if (r < 1) return;
    later.push(() => part(() => {
      for (let i = 1; i <= r; i++) { const q = i === r ? c : W; px(x - i, y, q); px(x + i, y, q); px(x, y - i, q); px(x, y + i, q); }
      px(x, y, W);
    }));
  }
  function twinkle(t, at, x, y, c) {
    const d = (t - at + 48) % 48;
    if (d < 10) glint(x, y, [1, 1, 2, 3, 4, 4, 3, 2, 1, 1][d], c);
  }
  function rim() {
    temp.set(main);
    const e = col(K);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }

  function art(t) {
  const METAL = ["#5e6684", "#8e98b8", "#c4cce4", "#f4f7ff"];
  const WH = ["#a8acca", "#d4d7ec", "#f4f5ff", "#ffffff"];
  const sw = Math.sin(t / 48 * TAU * 2);
  // コート
  part(() => poly([[10, 59], [58, 59], [64, 64], [4, 64]], (x, y) => y < 61 ? "#5cc070" : "#2f8c50"));
  line(8, 62, 60, 62, "#f6fff2");
  // 後ろ脚
  part(() => { line(28, 36, 22, 58, "#7c84a4", 2); line(40, 36, 46, 58, "#7c84a4", 2); line(25, 47, 43, 47, "#7c84a4"); });
  // 支柱と背もたれ
  part(() => { line(22, 13, 22, 33, "#c4cce4", 2); line(45, 13, 45, 33, "#8e98b8", 2); });
  part(() => rect(24, 20, 20, 12, tube(24, 44, WH)));
  for (let x = 28; x < 44; x += 4) rect(x, 22, 1, 9, "#a8acca");
  rect(24, 20, 20, 2, "#3f9c68");
  // 座面と肘掛け
  part(() => poly([[18, 33], [50, 33], [52, 36], [16, 36]], W));
  part(() => rect(16, 37, 37, 4, (x, y) => y < 39 ? "#d4d7ec" : "#a8acca"));
  part(() => { rect(18, 27, 7, 2, W); rect(43, 27, 7, 2, "#d4d7ec"); rect(19, 29, 2, 4, "#c4cce4"); rect(47, 29, 2, 4, "#8e98b8"); });
  // 前脚とはしご
  for (const s of [0, 1]) {
    const x0 = s ? 47 : 19, x1 = s ? 55 : 11;
    part(() => { line(x0, 42, x1, 60, METAL[2], 3); });
    line(x0 - 1, 42, x1 - 1, 59, METAL[3]); line(x0 + 1, 43, x1 + 1, 60, METAL[0]);
  }
  for (let i = 0; i < 4; i++) {
    const y = 44 + i * 4.6, a = 19 - (y - 42) * 0.444 + 2, b = 49 + (y - 42) * 0.444 - 2;
    part(() => { rect(a, y, b - a + 1, 1, METAL[3]); rect(a, y + 1, b - a + 1, 1, METAL[1]); });
  }
  part(() => rect(12, 59, 6, 3, "#3c4260")); part(() => rect(51, 59, 6, 3, "#3c4260"));
  // 日除け庇
  const off = Math.round(sw * 1.4);
  part(() => poly([[21 + off, 5], [47 + off, 5], [53, 13], [15, 13]], (x, y) => pick(WH, 1.05 - (x - 15) / 60 - (y - 5) / 30)));
  for (let x = 24; x < 46; x += 8) line(x + off, 6, x - 3 + (x - 30) * 0.2, 12, "#c4c8e4");
  part(() => {
    for (let x = 15; x <= 53; x++) {
      const drop = Math.round(2 + 1.6 * Math.abs(Math.sin((x - 15) / 6.4 * Math.PI)) + 1.3 * Math.sin(x / 7 - t / 24 * TAU));
      for (let y = 14; y < 14 + Math.max(1, drop); y++) px(x, y, Math.floor((x - 15) / 6.4) % 2 ? "#e9ebfa" : "#3fae72");
    }
  });
  // ボール
  const by = 56 - Math.round(Math.abs(Math.sin(t / 24 * Math.PI)) * 6);
  part(() => oval(61, by, 3, 3, ball(61, by, 3.5, 3.5, ["#8ca818", "#c8e020", "#eeff48", "#fbffc0"])));
  path([[59, by - 2], [60, by], [59, by + 2]], W);
  twinkle(t, 6, 25, 9);
}

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); later.length = 0;
    art(t);
    rim();
    for (const fn of later) fn();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tennis_umpire_high_chair_16bit;
},
function(){
const japanese_hachimaki_twist_16bit = (() => {
  // 紅白にねじり巻いた祭りのねじり鉢巻　12fps・48コマ
  const N = 76, O = (N - 68) / 2, K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {}, later = [];
  let cur = main;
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
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (v) cur[y * N + x] = col(v);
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // 部品ごとに別の層へ描き、暗い輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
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
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return (x) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.2)));
  }
  function vtube(y0, y1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 1 + 0.4) * 1.2)));
  }
  function later_(fn) { later.push(fn); }
  function glint(x, y, r, c = "#ffe873") {
    r = Math.round(r);
    if (r < 1) return;
    later.push(() => part(() => {
      for (let i = 1; i <= r; i++) { const q = i === r ? c : W; px(x - i, y, q); px(x + i, y, q); px(x, y - i, q); px(x, y + i, q); }
      px(x, y, W);
    }));
  }
  function twinkle(t, at, x, y, c) {
    const d = (t - at + 48) % 48;
    if (d < 10) glint(x, y, [1, 1, 2, 3, 4, 4, 3, 2, 1, 1][d], c);
  }
  function rim() {
    temp.set(main);
    const e = col(K);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }

  function art(t) {
  const RED = ["#7c0c24", "#b0162c", "#e22e34", "#ff6a52", "#ffaa8a"];
  const WH = ["#a49ab4", "#cfc8dc", "#efeaf4", "#ffffff", "#ffffff"];
  const beat = Math.abs(Math.sin(t / 12 * Math.PI));
  const hop = Math.round(beat * 2);
  const cy = 26 - hop;
  const ring = (front) => {
    const n = 180;
    for (let i = 0; i <= n; i++) {
      const a = (front ? 0 : Math.PI) + Math.PI * i / n;
      const x = 34 + Math.cos(a) * 25, y = cy + Math.sin(a) * 13;
      const r = front ? 5.2 : 3.8;
      oval(x, y, r, r, (qx, qy) => {
        const dx = qx - x, dy = qy - y;
        const stripe = Math.floor((a * 17 + dy * 0.62 - dx * 0.15 * Math.cos(a)) / (Math.PI * 1.05) + 40) % 2;
        const l = 0.72 - dy / (r * 2.2) - dx / (r * 6) - Math.cos(a) * 0.12;
        return pick(stripe ? RED : WH, l);
      });
    }
  };
  part(() => ring(false));
  // 垂れ端
  for (const s of [-1, 1]) {
    const lift = Math.round(Math.sin(t / 12 * TAU + (s > 0 ? 1.4 : 0)) * 3);
    const tip = [34 + s * 20, 59 - hop + lift];
    const p = bez([34 + s * 3, cy + 17], [34 + s * 18, cy + 18], tip, 18);
    const ramp = s < 0 ? RED : WH;
    part(() => {
      for (let i = 0; i < p.length; i++) { const r = 2.4 + i / 18 * 2; oval(p[i][0], p[i][1], r, r, ramp[2]); }
    });
    path(p.map(q => [q[0] - 1, q[1] - 1]), ramp[3]);
    path(p.slice(4).map(q => [q[0] + s * 2, q[1]]), ramp[1]);
    for (let i = -3; i <= 3; i += 2) line(tip[0] + i, tip[1] + 3, tip[0] + i + s, tip[1] + 6, ramp[2]);
    line(tip[0] - 3, tip[1] + 1, tip[0] + 3, tip[1] + 1, s < 0 ? WH[2] : RED[2], 2);
  }
  part(() => ring(true));
  // 結び目
  part(() => oval(30, cy + 14, 5.5, 5, ball(29, cy + 13, 7, 6, RED)));
  part(() => oval(38, cy + 14, 5.5, 5, ball(37, cy + 13, 7, 6, WH)));
  part(() => oval(34, cy + 15, 3.5, 6, (x, y) => pick((y - cy) % 5 < 2 ? WH : RED, 0.75 - (x - 34) / 9)));
  arc(30, cy + 14, 3, 3, 2.6, 4.4, RED[4]); arc(38, cy + 14, 3, 3, -0.6, 1.2, WH[0]);
  // 太鼓のはずみ線
  if (t % 12 < 5) {
    const q = t % 12;
    later_(() => part(() => { for (const s of [-1, 1]) { line(34 + s * (24 + q), 50, 34 + s * (27 + q), 47, "#ffcf3a", 2); line(34 + s * (25 + q), 56, 34 + s * (29 + q), 56, "#ffcf3a", 2); } }));
  }
  twinkle(t, 14, 16, 10);
  twinkle(t, 36, 55, 12);
}

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); later.length = 0;
    art(t);
    rim();
    for (const fn of later) fn();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return japanese_hachimaki_twist_16bit;
},
function(){
const japanese_kuromoji_tea_16bit = (() => {
  // 爽やかな香り枝が浮かぶ黒文字茶杯　12fps・48コマ
  const N = 72, O = (N - 68) / 2, K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {}, later = [];
  let cur = main;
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
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (v) cur[y * N + x] = col(v);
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // 部品ごとに別の層へ描き、暗い輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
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
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return (x) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.2)));
  }
  function vtube(y0, y1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 1 + 0.4) * 1.2)));
  }
  function later_(fn) { later.push(fn); }
  function glint(x, y, r, c = "#ffe873") {
    r = Math.round(r);
    if (r < 1) return;
    later.push(() => part(() => {
      for (let i = 1; i <= r; i++) { const q = i === r ? c : W; px(x - i, y, q); px(x + i, y, q); px(x, y - i, q); px(x, y + i, q); }
      px(x, y, W);
    }));
  }
  function twinkle(t, at, x, y, c) {
    const d = (t - at + 48) % 48;
    if (d < 10) glint(x, y, [1, 1, 2, 3, 4, 4, 3, 2, 1, 1][d], c);
  }
  function rim() {
    temp.set(main);
    const e = col(K);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }

  function art(t) {
  const bob = Math.round(Math.sin(t / 48 * TAU) * 1.4);
  const sway = Math.sin(t / 48 * TAU - 0.9) * 2;
  // 木の茶托
  part(() => oval(32, 58, 27, 5, (x, y) => y > 60 ? "#5c2e16" : x < 20 ? "#c4844a" : x > 46 ? "#7c4422" : "#a2622f"));
  arc(32, 57, 23, 3, 0, TAU, "#d89c5c");
  // 持ち手
  part(() => { arc(51, 40, 9, 9, -1.35, 1.35, "#cde8f4", 3); });
  arc(51, 40, 10, 10, -1.1, 0, W);
  // ガラス本体
  part(() => { poly([[9, 30], [55, 30], [54, 41], [50, 49], [43, 55], [32, 57], [21, 55], [14, 49], [10, 41]], (x) => x < 14 ? "#f4fdff" : x > 49 ? "#9cc4dc" : "#d6eef8"); });
  // お茶
  poly([[13, 34], [51, 34], [50, 41], [47, 48], [41, 52], [32, 54], [23, 52], [17, 48], [14, 41]], (x, y) => pick(["#a8660c", "#cc8c14", "#e8b020", "#f8d040", "#ffe878"], 1.05 - (y - 34) / 30 - (x - 13) / 75));
  oval(32, 34, 19, 4, (x, y) => y < 33 ? "#e8b428" : x < 24 ? "#fff094" : "#ffdc50");
  arc(32, 34, 19, 4, 0.15, 3.0, "#fff6b8");
  // 杯の口
  arc(32, 30, 23, 6, 0, TAU, "#8cb4d0", 2);
  arc(32, 30, 23, 6, 0.2, 2.9, "#f4fdff");
  // 香り枝
  const a = [19 + sway, 37 + bob], b = [33 + sway, 34 + bob], c = [46 + sway, 23 + bob];
  part(() => { path(bez(a, b, c, 20), "#4c7a2a", 3); line(34 + sway, 33 + bob, 33 + sway, 24 + bob, "#4c7a2a", 2); });
  path(bez([a[0], a[1] - 1], [b[0], b[1] - 1], [c[0], c[1] - 1], 20), "#86b848");
  for (const i of [4, 10, 15]) { const p = bez(a, b, c, 20)[i]; px(p[0], p[1], "#d8e890"); px(p[0] + 1, p[1], "#2c4a1c"); }
  px(c[0] + 1, c[1], "#f0e0b0"); px(c[0] + 1, c[1] + 1, "#c8a870");
  for (const [lx, ly, dx] of [[33, 23, -1], [47, 22, 1]]) {
    part(() => poly([[lx + sway, ly + bob], [lx + sway + dx * 4, ly + bob - 5], [lx + sway + dx * 9, ly + bob - 5], [lx + sway + dx * 6, ly + bob]], (x, y) => y < ly + bob - 2 ? "#8ccc4c" : "#549438"));
    line(lx + sway, ly + bob, lx + sway + dx * 7, ly + bob - 4, "#c8ec88");
  }
  // 水面の映り込みと波紋
  const r = (t % 24) / 24;
  arc(21 + sway, 36, 3 + r * 6, 1 + r * 1.6, 0.3, 2.8, "#fffac8");
  line(13, 40, 17, 49, W, 2); line(19, 51, 22, 52, W); line(48, 37, 46, 45, "#fff4c0");
  // 湯気
  for (let i = 0; i < 3; i++) {
    const x0 = [15, 26, 56][i], top = [9, 5, 8][i];
    later_(() => part(() => {
      for (let y = 24; y > top; y--) {
        if (((y + Math.floor(t / 2) + i * 5) % 12) > 7) continue;
        const x = x0 + Math.sin(y * 0.33 + t / 48 * TAU * 2 + i * 2) * 2.4;
        px(x, y, W); px(x + 1, y, "#dce4fa");
      }
    }, "#8c86ac"));
  }
}

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); later.length = 0;
    art(t);
    rim();
    for (const fn of later) fn();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return japanese_kuromoji_tea_16bit;
},
function(){
const bath_squirting_whale_16bit = (() => {
  // お腹を押すと潮を吹くお風呂クジラ　12fps・48コマ
  const N = 74, O = (N - 68) / 2, K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {}, later = [];
  let cur = main;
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
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (v) cur[y * N + x] = col(v);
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // 部品ごとに別の層へ描き、暗い輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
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
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return (x) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.2)));
  }
  function vtube(y0, y1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 1 + 0.4) * 1.2)));
  }
  function later_(fn) { later.push(fn); }
  function glint(x, y, r, c = "#ffe873") {
    r = Math.round(r);
    if (r < 1) return;
    later.push(() => part(() => {
      for (let i = 1; i <= r; i++) { const q = i === r ? c : W; px(x - i, y, q); px(x + i, y, q); px(x, y - i, q); px(x, y + i, q); }
      px(x, y, W);
    }));
  }
  function twinkle(t, at, x, y, c) {
    const d = (t - at + 48) % 48;
    if (d < 10) glint(x, y, [1, 1, 2, 3, 4, 4, 3, 2, 1, 1][d], c);
  }
  function rim() {
    temp.set(main);
    const e = col(K);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }

  function art(t) {
  const u = t % 24;
  const sq = u < 6 ? u / 6 : u < 14 ? 1 : u < 20 ? 1 - (u - 14) / 6 : 0;
  const rx = 23 + Math.round(sq * 3), ry = 17 - Math.round(sq * 3);
  const cx = 32, cy = 59 - ry;
  const BLUE = ["#0c4a96", "#1070c4", "#1c9ce4", "#3cc4f4", "#7ce4ff", "#d4fbff"];
  // 尾びれ
  const ty = Math.round(Math.sin(t / 24 * TAU) * 2);
  part(() => poly([[cx + rx - 7, cy + 2], [cx + rx + 2, cy - 7 + ty], [cx + rx + 5, cy - 6 + ty], [cx + rx, cy + 8], [cx + rx - 7, cy + 11]], ball(cx + rx, cy, 12, 14, BLUE)));
  part(() => {
    const x = cx + rx + 1, y = cy - 8 + ty;
    poly([[x, y], [x - 5, y - 8], [x - 1, y - 8], [x + 2, y - 5], [x + 4, y - 9], [x + 7, y - 9], [x + 6, y - 2], [x + 3, y + 1]], ball(x, y - 6, 9, 8, BLUE));
  });
  // 体
  part(() => oval(cx, cy, rx, ry, ball(cx, cy, rx + 2, ry + 2, BLUE)));
  // お腹
  for (let y = cy + 5; y <= cy + ry; y++) for (let x = cx - rx; x <= cx + rx; x++) {
    const a = (x - cx) / (rx - 1), b = (y - cy) / (ry - 0.5);
    if (a * a + b * b <= 1 && y >= cy + 5 + Math.round(a * a * 5)) px(x, y, x > cx + 8 ? "#b8d8ec" : y > cy + ry - 3 ? "#d4ecf8" : "#fbffff");
  }
  for (let i = -1; i <= 1; i++) arc(cx - 3, cy + 1 + i * 3, 14, ry - 5, 0.9, 2.1, "#a4cce4");
  // 顔
  const ex = cx - rx + 9, ey = cy - 2;
  if (sq > 0.8) { path([[ex - 2, ey - 2], [ex + 1, ey], [ex - 2, ey + 2]], K); line(ex - 2, ey - 2, ex + 1, ey, K); }
  else { oval(ex, ey, 2.4, 3, K); rect(ex - 1, ey - 2, 2, 2, W); px(ex + 1, ey + 1, "#9cdcff"); }
  oval(ex + 5, ey + 5, 2.5, 1.4, "#ff8cac");
  path(bez([cx - rx + 2, cy + 4], [cx - rx + 8, cy + 9], [cx - rx + 14, cy + 4], 8), "#0a2c60");
  // 胸びれ
  part(() => poly([[cx + 2, cy + 3], [cx + 13, cy + 6], [cx + 12, cy + 10], [cx + 6, cy + 10]], ball(cx + 6, cy + 4, 9, 8, BLUE)));
  arc(cx, cy, rx - 4, ry - 3, 3.75, 4.5, "#c8f6ff", 2);
  rect(cx - rx + 6, cy - ry + 9, 2, 2, W);
  // 潮吹き穴
  const hx = cx - 2, hy = cy - ry;
  oval(hx, hy + 1, 3, 1, "#083870");
  // 水のアーチ
  const power = u < 4 ? 0 : u < 9 ? (u - 3) / 5 : u < 16 ? 1 : u < 22 ? 1 - (u - 16) / 6 : 0;
  if (power > 0) {
    const h = power * (hy - 5);
    later_(() => part(() => {
      for (const s of [-1, 1]) {
        const p = bez([hx, hy - 1], [hx + s * 3, hy - h * 1.7], [hx + s * (6 + 12 * power), hy - h * 0.45], 14);
        path(p, "#8ce4ff", 3); path(p.slice(1, 11), W);
        const e = p[p.length - 1];
        oval(e[0] + s, e[1] + 4, 1.4, 2, "#bcf2ff");
      }
      line(hx, hy - 1, hx, hy - h * 0.6, "#bcf2ff", 2);
    }, "#1c64a8"));
  } else {
    const y = hy - 4 - (u % 4);
    later_(() => part(() => { px(hx, y, "#bcf2ff"); px(hx + 1, y, W); }, "#1c64a8"));
  }
}

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); later.length = 0;
    art(t);
    rim();
    for (const fn of later) fn();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bath_squirting_whale_16bit;
},
function(){
const amber_cicada_netsuke_16bit = (() => {
  // 琥珀を彫り出した幸運のセミ型根付　12fps・48コマ
  const N = 74, O = (N - 68) / 2, K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {}, later = [];
  let cur = main;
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
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (v) cur[y * N + x] = col(v);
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // 部品ごとに別の層へ描き、暗い輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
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
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return (x) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.2)));
  }
  function vtube(y0, y1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 1 + 0.4) * 1.2)));
  }
  function later_(fn) { later.push(fn); }
  function glint(x, y, r, c = "#ffe873") {
    r = Math.round(r);
    if (r < 1) return;
    later.push(() => part(() => {
      for (let i = 1; i <= r; i++) { const q = i === r ? c : W; px(x - i, y, q); px(x + i, y, q); px(x, y - i, q); px(x, y + i, q); }
      px(x, y, W);
    }));
  }
  function twinkle(t, at, x, y, c) {
    const d = (t - at + 48) % 48;
    if (d < 10) glint(x, y, [1, 1, 2, 3, 4, 4, 3, 2, 1, 1][d], c);
  }
  function rim() {
    temp.set(main);
    const e = col(K);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }

  function art(t) {
  const AMB = ["#6e2c04", "#a04a06", "#d0760c", "#f0a418", "#ffc93a", "#ffe880"];
  const CORD = ["#38145c", "#5e2494", "#8a40c8", "#bc78ee"];
  const sw = Math.sin(t / 48 * TAU * 2);
  const glow = (Math.sin(t / 48 * TAU) + 1) / 2;
  // 組紐の輪と房
  part(() => { arc(34, 10, 8, 7, 0, TAU, CORD[2], 3); });
  arc(34, 10, 8, 7, 3.4, 5.2, CORD[3]);
  for (const s of [-1, 1]) {
    const e = [34 + s * 18 + sw * 2.5, 24 + Math.cos(t / 48 * TAU * 2 + s) * 1.6];
    const p = bez([34, 16], [34 + s * 17, 10], e, 14);
    part(() => path(p, CORD[2], 2));
    path(p.slice(3, 11), CORD[3]);
    part(() => oval(e[0], e[1] + 1, 2.6, 2.2, ball(e[0], e[1] + 1, 3, 3, CORD)));
    part(() => poly([[e[0] - 2, e[1] + 3], [e[0] + 2, e[1] + 3], [e[0] + 4 + sw, e[1] + 10], [e[0] - 4 + sw, e[1] + 10]], (x) => x % 2 ? CORD[2] : CORD[1]));
  }
  // 羽
  for (const s of [-1, 1]) {
    const X = (v) => 34 + s * v;
    part(() => poly([[X(3), 32], [X(14), 33], [X(21), 40], [X(21), 50], [X(16), 59], [X(10), 64], [X(5), 60], [X(2), 46]], (x, y) => {
      const d = Math.hypot((x - 34 - s * 9) / 14, (y - 45) / 19);
      return pick(AMB, 0.95 - d * 0.55 + glow * 0.12 - (s > 0 ? 0.1 : 0));
    }));
    const root = [X(4), 34];
    for (const end of [[18, 41], [19, 50], [14, 58], [9, 61]]) path(bez(root, [X(end[0] * 0.7), (34 + end[1]) / 2 - 3], [X(end[0]), end[1]], 10), "#7e3604");
    path(bez([X(15), 38], [X(17), 50], [X(8), 57], 10), "#a85408");
    path([[X(6), 34], [X(14), 35], [X(19), 41]], "#fff4b4");
  }
  // 胴
  part(() => poly([[27, 36], [41, 36], [39, 47], [36, 54], [34, 57], [32, 54], [29, 47]], ball(34, 44, 9, 14, AMB)));
  for (let y = 41; y < 55; y += 4) arc(34, y - 4, 7 - (y - 41) * 0.25, 5, 0.6, 2.54, "#8a3c04");
  part(() => oval(34, 33, 10, 7, ball(34, 33, 11, 8, AMB)));
  path([[29, 31], [34, 37], [39, 31]], "#8a3c04"); path([[31, 29], [34, 33], [37, 29]], "#fff4b4");
  // 頭と眼
  part(() => oval(34, 24, 9, 5, ball(34, 24, 10, 6, AMB)));
  for (const s of [-1, 1]) {
    part(() => oval(34 + s * 9, 24, 3.4, 3.6, ball(34 + s * 9, 24, 4, 4, ["#1c0800", "#461604", "#7a2e06", "#c86010"])));
    px(33 + s * 9, 22, W);
  }
  for (const x of [32, 36]) px(x, 22, "#fff4b4");
  px(34, 25, "#6e2c04"); rect(33, 27, 3, 1, "#a04a06");
  // 奥の温かな光
  oval(34, 43, 2 + glow * 2, 3 + glow * 3, "#ffe880"); oval(34, 42, glow * 2, 1 + glow * 2, "#fffbe0");
  twinkle(t, 6, 20, 41); twinkle(t, 24, 47, 52); twinkle(t, 36, 29, 31);
}

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); later.length = 0;
    art(t);
    rim();
    for (const fn of later) fn();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return amber_cicada_netsuke_16bit;
},
function(){
const raw_kozo_mulberry_bark_16bit = (() => {
  // 和紙の原料となる白く晒した楮樹皮束　12fps・48コマ
  const N = 76, O = (N - 68) / 2, K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {}, later = [];
  let cur = main;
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
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (v) cur[y * N + x] = col(v);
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // 部品ごとに別の層へ描き、暗い輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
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
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return (x) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.2)));
  }
  function vtube(y0, y1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 1 + 0.4) * 1.2)));
  }
  function later_(fn) { later.push(fn); }
  function glint(x, y, r, c = "#ffe873") {
    r = Math.round(r);
    if (r < 1) return;
    later.push(() => part(() => {
      for (let i = 1; i <= r; i++) { const q = i === r ? c : W; px(x - i, y, q); px(x + i, y, q); px(x, y - i, q); px(x, y + i, q); }
      px(x, y, W);
    }));
  }
  function twinkle(t, at, x, y, c) {
    const d = (t - at + 48) % 48;
    if (d < 10) glint(x, y, [1, 1, 2, 3, 4, 4, 3, 2, 1, 1][d], c);
  }
  function rim() {
    temp.set(main);
    const e = col(K);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }

  function art(t) {
  const WHT = ["#a89c94", "#cfc4b8", "#e9e2d4", "#f9f5ea", "#ffffff"];
  const wind = (i, far) => Math.sin(t / 24 * TAU + i * 0.7) * 2.6 * far;
  // 束の軸は左下がり
  const axis = (u) => [34 + u * 27, 34 - u * 13];
  const strand = (i, side) => {
    const off = (i - 6) * 1.1;
    const sp = (i - 6) * (side > 0 ? 3 : 2.7);
    const a = axis(0), b = axis(side * 0.55), c = axis(side * (0.96 - Math.abs(i % 3) * 0.06));
    return bez([a[0], a[1] + off], [b[0], b[1] + off * 0.9], [c[0] + Math.abs(wind(i, 1)) * 0.3 * side, c[1] + sp + wind(i + (side > 0 ? 3 : 0), 1)], 16);
  };
  for (const i of [0, 12, 2, 10, 1, 11, 4, 8, 3, 9, 6, 5, 7]) {
    for (const side of [-1, 1]) {
      const p = strand(i, side);
      const tone = i < 4 ? 3 : i < 9 ? 2 : 1;
      part(() => path(p, WHT[tone], 3), i % 2 ? "#6c5c58" : "#87766c");
      path(p.map(q => [q[0], q[1] - 1]), WHT[Math.min(4, tone + 1)]);
      if (i % 3 === 0) path(p.slice(5, 12).map(q => [q[0], q[1] + 1]), "#b8a890");
    }
  }
  // 藁紐
  const ST = ["#6c4a10", "#9a701c", "#cc9c30", "#eec858", "#fff0a0"];
  part(() => poly([[25, 25], [39, 22], [44, 44], [30, 48]], (x, y) => {
    const k = ((x * 0.45 + y) % 5 + 5) % 5;
    return k < 1 ? ST[1] : x < 31 ? ST[3] : x > 39 ? ST[2] : k < 2 ? ST[4] : ST[3];
  }));
  for (let k = 0; k < 4; k++) line(26 + k, 28 + k * 5, 40 + k, 25 + k * 5, ST[0]);
  part(() => oval(35, 36, 4, 4, ball(34, 35, 5, 5, ST)));
  const s = Math.round(wind(2, 0.8));
  part(() => { path(bez([34, 39], [30, 48], [26 + s, 55], 10), ST[3], 2); path(bez([37, 39], [40, 49], [38 + s, 58], 10), ST[2], 2); });
  for (const [x, y] of [[26, 55], [38, 58]]) for (let j = -1; j <= 1; j++) line(x + s, y, x + s + j * 2, y + 4, ST[3]);
  twinkle(t, 10, 17, 30); twinkle(t, 32, 51, 26);
}

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); later.length = 0;
    art(t);
    rim();
    for (const fn of later) fn();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return raw_kozo_mulberry_bark_16bit;
},
function(){
const hawaiian_ipu_heke_16bit = (() => {
  // 二つのひょうたんを繋いだハワイ打楽器　12fps・48コマ
  const N = 74, O = (N - 68) / 2, K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {}, later = [];
  let cur = main;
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
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (v) cur[y * N + x] = col(v);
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // 部品ごとに別の層へ描き、暗い輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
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
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return (x) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.2)));
  }
  function vtube(y0, y1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 1 + 0.4) * 1.2)));
  }
  function later_(fn) { later.push(fn); }
  function glint(x, y, r, c = "#ffe873") {
    r = Math.round(r);
    if (r < 1) return;
    later.push(() => part(() => {
      for (let i = 1; i <= r; i++) { const q = i === r ? c : W; px(x - i, y, q); px(x + i, y, q); px(x, y - i, q); px(x, y + i, q); }
      px(x, y, W);
    }));
  }
  function twinkle(t, at, x, y, c) {
    const d = (t - at + 48) % 48;
    if (d < 10) glint(x, y, [1, 1, 2, 3, 4, 4, 3, 2, 1, 1][d], c);
  }
  function rim() {
    temp.set(main);
    const e = col(K);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }

  function art(t) {
  const G = ["#3c1606", "#682a0a", "#964512", "#be661c", "#e08c30", "#ffc468"];
  const u = t % 12;
  const lift = [0, 1, 3, 4, 5, 5, 4, 3, 1, 0, 0, 0][u];
  const y = -lift;
  // 下の大ひょうたん
  part(() => oval(32, 45 + y, 19, 17, ball(32, 45 + y, 21, 19, G)));
  // 上のひょうたん
  part(() => oval(32, 19 + y, 12, 11, ball(32, 19 + y, 13.5, 12.5, G)));
  part(() => oval(32, 9 + y, 6, 2.2, "#c88c48"));
  oval(32, 9 + y, 3, 1, "#2c1004");
  // 継ぎ目
  part(() => rect(25, 28 + y, 15, 4, tube(25, 39, ["#4a2008", "#7c3810", "#c47c30", "#f0b860"])));
  for (let x = 26; x < 39; x += 3) line(x, 28 + y, x + 1, 31 + y, "#2c1004");
  // 焼き模様
  for (let x = 15; x <= 49; x += 6) {
    const dip = Math.round(Math.pow((x - 32) / 17, 2) * -4);
    poly([[x - 2, 42 + y + dip], [x + 3, 42 + y + dip], [x, 47 + y + dip]], "#4a1c06");
    px(x, 43 + y + dip, "#e08c30"); rect(x - 2, 39 + y + dip, 5, 1, "#4a1c06"); px(x + 3, 49 + y + dip, "#4a1c06");
  }
  for (let x = 24; x <= 40; x += 4) { const d = Math.round(Math.pow((x - 32) / 10, 2) * -2); rect(x, 21 + y + d, 2, 2, "#4a1c06"); }
  arc(32, 45 + y, 14, 12, 3.5, 4.35, "#ffd890", 2); arc(32, 19 + y, 8, 7, 3.5, 4.4, "#ffd890", 2);
  rect(22, 40 + y - 4, 2, 2, "#fff4d0");
  // 手首の輪紐
  const sw = Math.round(Math.sin(t / 24 * TAU) * 2 + (lift > 2 ? 1 : 0));
  const loop = bez([39, 29 + y], [60 + sw, 26 + y], [54 + sw, 43 + y], 14).concat(bez([54 + sw, 43 + y], [47 + sw, 45 + y], [39, 31 + y], 10));
  part(() => path(loop, "#d83c30", 2));
  for (let i = 1; i < loop.length; i += 3) px(loop[i][0], loop[i][1], "#ffd23c");
  part(() => oval(54 + sw, 45 + y, 2, 2.4, "#ffd23c"));
  // 音の紋
  if (u >= 9 || u < 3) {
    const q = (u + 3) % 12;
    later_(() => {
      for (const k of [0, 6]) for (const mid of [0, Math.PI]) {
        const r = 19 + q * 0.9 + k;
        arc(32, 58, r, 6 + q * 0.4 + k * 0.4, mid - 0.55, mid + 0.55, k ? "#f0b84c" : "#d8700c", k ? 1 : 2);
      }
    });
  }
}

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); later.length = 0;
    art(t);
    rim();
    for (const fn of later) fn();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return hawaiian_ipu_heke_16bit;
},
function(){
const ui_time_skip_dial_16bit = (() => {
  // 太陽と月が入れ替わる時間経過待ちUI　12fps・48コマ
  const N = 76, O = (N - 68) / 2, K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {}, later = [];
  let cur = main;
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
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (v) cur[y * N + x] = col(v);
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // 部品ごとに別の層へ描き、暗い輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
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
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return (x) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.2)));
  }
  function vtube(y0, y1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 1 + 0.4) * 1.2)));
  }
  function later_(fn) { later.push(fn); }
  function glint(x, y, r, c = "#ffe873") {
    r = Math.round(r);
    if (r < 1) return;
    later.push(() => part(() => {
      for (let i = 1; i <= r; i++) { const q = i === r ? c : W; px(x - i, y, q); px(x + i, y, q); px(x, y - i, q); px(x, y + i, q); }
      px(x, y, W);
    }));
  }
  function twinkle(t, at, x, y, c) {
    const d = (t - at + 48) % 48;
    if (d < 10) glint(x, y, [1, 1, 2, 3, 4, 4, 3, 2, 1, 1][d], c);
  }
  function rim() {
    temp.set(main);
    const e = col(K);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }

  function art(t) {
  const step = (a, b) => { const k = Math.max(0, Math.min(1, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
  const ang = (step(6, 22) + step(30, 46)) * Math.PI;
  const c = Math.cos(ang), s = Math.sin(ang);
  const cx = 34, cy = 34;
  // 回る白い矢印
  const spin = t / 48 * Math.PI;
  for (let k = 0; k < 2; k++) {
    const a0 = spin + k * Math.PI + 0.35, a1 = a0 + 2.1;
    part(() => {
      arc(cx, cy, 27, 27, a0, a1, "#eef2ff", 3);
      const P = (a, r) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
      poly([P(a1 - 0.03, 22), P(a1 + 0.38, 27), P(a1 - 0.03, 32)], W);
    });
    arc(cx, cy, 26, 26, a0, a1, "#aab4dc");
  }
  // 金の枠
  part(() => oval(cx, cy, 21, 21, (x, y) => pick(["#7a4a08", "#b47c10", "#e8b020", "#ffd848", "#fff4a8"], 0.55 - (x - cx + y - cy) / 56)));
  part(() => oval(cx, cy, 17, 17, (x, y) => {
    const v = -(x - cx) * s + (y - cy) * c;
    if (v < -0.5) return pick(["#2c88e0", "#48a8f0", "#70c8fc", "#a8e4ff"], 0.2 + (v + 17) / 18);
    if (v < 0.8) return "#ffffff";
    return pick(["#0e1240", "#181e5c", "#263078", "#3a4894"], 1 - v / 18);
  }));
  const rot = (lx, ly) => [Math.round(cx + lx * c - ly * s), Math.round(cy + lx * s + ly * c)];
  // 太陽
  const [sx, sy] = rot(0, -8.5);
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + t / 48 * TAU / 4; line(sx + Math.cos(a) * 6, sy + Math.sin(a) * 6, sx + Math.cos(a) * 7.4, sy + Math.sin(a) * 7.4, "#fff070"); }
  part(() => oval(sx, sy, 4.6, 4.6, ball(sx, sy, 5.5, 5.5, ["#e07808", "#f8a810", "#ffd020", "#ffec50", "#fffbc0"])), "#a85a04");
  // 雲
  const [wx, wy] = rot(9, -5);
  part(() => { oval(wx, wy + 1, 4, 1.6, W); oval(wx, wy - 1, 2, 2, W); }, "#4c90d0");
  // 月
  const [mx, my] = rot(0, 8.5);
  part(() => oval(mx, my, 5.5, 5.5, (x, y) => Math.hypot(x - mx - 3, y - my + 2) < 4.8 ? null : (x - mx + y - my > 3 ? "#b4bcd8" : x < mx - 2 ? "#ffffff" : "#e2e8fa")), "#6470a8");
  for (const [lx, ly, k] of [[-11, 5, 0], [10, 6, 1], [8, 12, 2], [-9, 11, 3]]) {
    const [x, y] = rot(lx, ly);
    px(x, y, "#fff8b0");
    if ((Math.floor(t / 6) + k) % 4 === 0) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) px(x + a, y + b, "#c8d0ff");
  }
  arc(cx, cy, 15, 15, 3.6, 4.4, "#e8f8ff");
  // 目盛りと指針
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; rect(Math.round(cx + Math.cos(a) * 19 - 0.5), Math.round(cy + Math.sin(a) * 19 - 0.5), 2, 2, "#8a5608"); }
  part(() => poly([[30, 10], [38, 10], [34, 18]], (x) => x < 34 ? "#ff7c5c" : "#d8342c"));
}

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); later.length = 0;
    art(t);
    rim();
    for (const fn of later) fn();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_time_skip_dial_16bit;
},
function(){
const quarry_narrow_loco_16bit = (() => {
  // 採石場を走る小さな緑の背低蒸気車　12fps・48コマ
  const N = 74, O = (N - 68) / 2, K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {}, later = [];
  let cur = main;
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
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (v) cur[y * N + x] = col(v);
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // 部品ごとに別の層へ描き、暗い輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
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
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return (x) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.2)));
  }
  function vtube(y0, y1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 1 + 0.4) * 1.2)));
  }
  function later_(fn) { later.push(fn); }
  function glint(x, y, r, c = "#ffe873") {
    r = Math.round(r);
    if (r < 1) return;
    later.push(() => part(() => {
      for (let i = 1; i <= r; i++) { const q = i === r ? c : W; px(x - i, y, q); px(x + i, y, q); px(x, y - i, q); px(x, y + i, q); }
      px(x, y, W);
    }));
  }
  function twinkle(t, at, x, y, c) {
    const d = (t - at + 48) % 48;
    if (d < 10) glint(x, y, [1, 1, 2, 3, 4, 4, 3, 2, 1, 1][d], c);
  }
  function rim() {
    temp.set(main);
    const e = col(K);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }

  function art(t) {
  const GR = ["#08301e", "#0e4c30", "#186c44", "#289458", "#56c07c", "#a8ecb8"];
  const BR = ["#6c4408", "#a47014", "#d8a428", "#ffd454", "#fff4b0"];
  const y = Math.floor(t / 3) % 2;
  // 砕石と線路
  for (let x = 6; x < 62; x += 7) part(() => oval(x + (x % 3), 62, 4, 2, ball(x + (x % 3), 62, 5, 3, ["#5c5460", "#8c8490", "#bcb4bc", "#e0dce0"])));
  part(() => rect(3, 58, 62, 2, (x, yy) => yy === 58 ? "#e4e8f4" : "#7c8098"));
  // 運転室
  part(() => { rect(41, 24 + y, 2, 16, GR[3]); rect(56, 24 + y, 2, 16, GR[1]); });
  part(() => rect(40, 38 + y, 19, 12, tube(40, 62, GR)));
  part(() => poly([[37, 25 + y], [39, 20 + y], [45, 18 + y], [55, 18 + y], [60, 21 + y], [62, 25 + y]], vtube(18 + y, 30 + y, GR)));
  rect(39, 24 + y, 22, 1, BR[3]);
  // 運転士のレバー
  line(48, 38 + y, 46, 31 + y, "#3c3850", 2); part(() => oval(46, 30 + y, 1.6, 1.6, "#e8483c"));
  part(() => rect(52, 32 + y, 4, 6, "#7c4a24"));
  rect(43, 41 + y, 13, 6, BR[2]); rect(44, 42 + y, 11, 4, GR[2]); rect(48, 43 + y, 3, 2, BR[3]);
  // 台枠
  part(() => rect(6, 47 + y, 53, 4, (x, yy) => yy < 49 + y ? "#c8382c" : "#7c1c18"));
  part(() => rect(3, 47 + y, 3, 3, "#d8dce8")); part(() => rect(60, 47 + y, 3, 3, "#d8dce8"));
  // ボイラー
  part(() => rect(12, 30 + y, 29, 17, vtube(30 + y, 47 + y, GR)));
  part(() => rect(9, 31 + y, 4, 15, vtube(31 + y, 46 + y, ["#14121c", "#2c2a3a", "#4c4a60", "#7c7a94"])));
  px(10, 35 + y, "#c8c8e0");
  for (const x of [20, 32]) { rect(x, 30 + y, 2, 17, BR[2]); rect(x, 33 + y, 2, 4, BR[4]); rect(x, 43 + y, 2, 4, BR[0]); }
  // 煙突と蒸気ドーム
  part(() => rect(15, 23 + y, 6, 8, tube(15, 20, BR)));
  part(() => poly([[12, 19 + y], [24, 19 + y], [22, 23 + y], [14, 23 + y]], tube(12, 24, BR)));
  part(() => { oval(29, 29 + y, 5, 5, ball(29, 29 + y, 6, 6, BR)); });
  part(() => rect(23, 30 + y, 13, 2, BR[2]), null);
  part(() => rect(28, 22 + y, 3, 3, BR[3]));
  // 前照灯
  part(() => rect(7, 25 + y, 6, 6, BR[2])); part(() => oval(9, 27.5 + y, 2, 2, "#fff8b0"));
  // 車輪
  const a = t / 48 * TAU * 4;
  for (const [x, r] of [[17, 7], [32, 7], [49, 6]]) {
    const wy = 58 - r;
    part(() => oval(x, wy, r, r, ball(x, wy, r + 1, r + 1, ["#1c1a28", "#34324a", "#52506c", "#8886a4"])));
    arc(x, wy, r - 2, r - 2, 0, TAU, "#c8c4dc");
    for (let i = 0; i < 4; i++) { const q = a / 2 + i * Math.PI / 2; line(x, wy, x + Math.cos(q) * (r - 2), wy + Math.sin(q) * (r - 2), "#9c98b8"); }
    part(() => oval(x, wy, 1.6, 1.6, BR[3]));
  }
  const rx = Math.round(Math.cos(a / 2) * 3), ry = Math.round(Math.sin(a / 2) * 3);
  part(() => line(17 + rx, 51 + ry, 32 + rx, 51 + ry, "#e4e8f4", 2));
  px(17 + rx, 51 + ry, "#c8382c"); px(32 + rx, 51 + ry, "#c8382c");
  // 蒸気の輪
  for (let i = 0; i < 2; i++) {
    const q = (t + i * 12) % 24;
    const x = 18 + q * 0.95, yy = 14 - q * 0.3, r = 2.5 + q * 0.22;
    if (q < 21) later_(() => part(() => { arc(x, yy, r, r * 0.8, 0, TAU, q > 16 ? "#d4d8ee" : W, 2); }, "#8884a8"));
  }
}

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); later.length = 0;
    art(t);
    rim();
    for (const fn of later) fn();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return quarry_narrow_loco_16bit;
},
function(){
const caribbean_gingerbread_villa_16bit = (() => {
  // 白い木彫り縁飾りの南国カラフル邸　12fps・48コマ
  const N = 74, O = (N - 68) / 2, K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {}, later = [];
  let cur = main;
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
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (v) cur[y * N + x] = col(v);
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // 部品ごとに別の層へ描き、暗い輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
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
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return (x) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.2)));
  }
  function vtube(y0, y1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 1 + 0.4) * 1.2)));
  }
  function later_(fn) { later.push(fn); }
  function glint(x, y, r, c = "#ffe873") {
    r = Math.round(r);
    if (r < 1) return;
    later.push(() => part(() => {
      for (let i = 1; i <= r; i++) { const q = i === r ? c : W; px(x - i, y, q); px(x + i, y, q); px(x, y - i, q); px(x, y + i, q); }
      px(x, y, W);
    }));
  }
  function twinkle(t, at, x, y, c) {
    const d = (t - at + 48) % 48;
    if (d < 10) glint(x, y, [1, 1, 2, 3, 4, 4, 3, 2, 1, 1][d], c);
  }
  function rim() {
    temp.set(main);
    const e = col(K);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }

  function art(t) {
  const sw = Math.sin(t / 48 * TAU * 2);
  const gust = Math.round(sw);
  const lace = (x0, y0, x1, y1) => {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    part(() => {
      for (let i = 0; i <= n; i++) {
        const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
        rect(x, y, 1, 3, W);
        if (i % 4 === 1 || i % 4 === 2) rect(x, y + 3, 1, 2, i % 4 === 1 ? W : "#d8dcf4");
      }
    }, "#5c5480");
    for (let i = 3; i <= n; i += 4) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n + 1, "#8880ac");
  };
  // ヤシ
  part(() => path(bez([60, 60], [64, 44], [58, 30], 14), "#a4703c", 3));
  for (const [dx, dy] of [[-11, 1], [-7, -8], [3, -9], [6, 2], [-5, 8]]) {
    const e = [57 + dx + sw * 1.6, 29 + dy + sw * 0.6];
    const p = bez([58, 30], [58 + dx * 0.5, 27 + dy * 0.9], e, 12);
    part(() => path(p, "#2ca050", 3));
    path(p, "#88dc60");
  }
  // 外壁
  part(() => rect(12, 27, 42, 18, (x, y) => y % 4 === 0 ? "#4cb89c" : x > 45 ? "#64d0b4" : "#8cecd0"));
  part(() => poly([[33, 8], [56, 28], [10, 28]], (x, y) => y % 4 === 0 ? "#4cb89c" : x > 36 ? "#64d0b4" : "#8cecd0"), null);
  part(() => rect(10, 44, 46, 14, (x, y) => y % 4 === 0 ? "#d85c58" : x > 46 ? "#f07468" : "#ff9880"));
  // 屋根
  part(() => poly([[33, 3], [62, 27], [59, 31], [33, 10], [7, 31], [4, 27]], (x, y) => (y + Math.abs(x - 33)) % 5 === 0 ? "#8c1c34" : x < 33 ? "#f05c58" : "#c83848"));
  lace(8, 29, 32, 9); lace(58, 29, 34, 9);
  part(() => { rect(32, 2, 3, 5, W); });
  // 丸窓風の飾り
  part(() => oval(33, 21, 5, 5, W));
  oval(33, 21, 3, 3, "#3478b4"); line(30, 21, 36, 21, W); line(33, 18, 33, 24, W); px(31, 19, "#c8f0ff");
  // 二階の鎧戸
  for (const cx of [21, 45]) {
    part(() => rect(cx - 4, 30, 9, 12, W));
    rect(cx - 2, 32, 5, 9, "#2c6ca8"); line(cx - 1, 33, cx + 1, 35, "#a8e4ff"); rect(cx, 32, 1, 9, "#e8f0ff");
    const w = 4 + (cx < 33 ? gust : -gust);
    part(() => rect(cx - 4 - w, 30, w, 12, (x, y) => y % 3 === 0 ? "#b83c50" : "#f46c74"));
    part(() => rect(cx + 5, 30, w, 12, (x, y) => y % 3 === 0 ? "#b83c50" : "#e45464"));
  }
  part(() => rect(30, 30, 7, 12, "#ffd860")); line(33, 30, 33, 41, "#a86818"); line(30, 35, 36, 35, "#a86818");
  // 一階の扉と窓
  part(() => { rect(29, 49, 10, 10, "#2c8c84"); oval(33.5, 49, 4.5, 3, "#2c8c84"); }, "#fffefd");
  line(33, 48, 33, 58, "#145c58"); px(36, 53, "#ffe060");
  for (const x of [17, 46]) { part(() => rect(x, 49, 6, 6, "#ffe478"), "#fffefd"); line(x + 3, 49, x + 3, 54, "#b07820"); line(x, 52, x + 5, 52, "#b07820"); }
  // 軒の影と柱
  const sh = Math.round(sw * 1.4);
  for (let x = 12; x < 56; x += 4) rect(x + sh, 47, 2, 2, "#c04c54");
  lace(9, 42, 57, 42);
  for (const x of [11, 26, 41, 55]) { part(() => rect(x, 45, 2, 13, tube(x, x + 1, ["#c4c4e0", "#ffffff"]))); px(x - 1, 46, W); px(x + 2, 46, W); }
  // 手すりと土台
  part(() => { rect(12, 53, 14, 1, W); rect(43, 53, 12, 1, W); });
  for (let x = 14; x < 55; x += 3) if (x < 26 || x > 42) rect(x, 54, 1, 4, W);
  part(() => rect(8, 59, 52, 3, (x, y) => y === 59 ? "#f0d4a0" : "#b88c5c"));
  part(() => rect(27, 62, 14, 2, "#e0c08c"));
  for (const [x, c] of [[8, "#ff4c94"], [12, "#ffd830"], [52, "#ff4c94"]]) { part(() => oval(x, 60, 3, 2.5, "#38a850")); px(x - 1, 59, c); px(x + 1, 60, c); px(x, 58, c); }
  twinkle(t, 20, 33, 4);
}

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); later.length = 0;
    art(t);
    rim();
    for (const fn of later) fn();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return caribbean_gingerbread_villa_16bit;
}
]);
