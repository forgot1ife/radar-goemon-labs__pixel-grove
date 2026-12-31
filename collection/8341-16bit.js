window.pixelBatch("8341-16bit",[
function(){
const meteorite_iron_katana_16bit = (() => {
  // 星空の鍛え模様が浮かぶ隕鉄の日本刀　12fps・48コマ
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
  const P = (u) => { const x = 23 + u * 39, y = 45 - u * 39, bow = Math.sin(u * Math.PI) * 3.2; return [x - bow * 0.7, y - bow * 0.7]; };
  const V = [0.707, 0.707];
  const wid = (u) => u < 0.82 ? 4.6 - u * 0.8 : Math.max(0, 3.9 * (1 - u) / 0.18);
  const front = [], back = [];
  for (let i = 0; i <= 30; i++) {
    const u = i / 30, p = P(u), w = wid(u);
    back.push([p[0] - V[0] * w, p[1] - V[1] * w]);
    front.push([p[0] + V[0] * w * (u < 0.82 ? 1 : 1.3), p[1] + V[1] * w * (u < 0.82 ? 1 : 1.3)]);
  }
  part(() => poly(back.concat(front.slice().reverse()), (x, y) => {
    const d = ((x + y) - 68) / 1.414;
    const vein = (x * 3 + y) % 13 === 0 || (x + y * 4) % 17 === 0;
    if (vein) return "#7884c0";
    return d < -1.6 ? "#3c4684" : d < 1.4 ? "#1e2458" : "#121438";
  }), "#0c0818");
  // 刃文と峰
  path(front.slice(1, 28).map((q, i) => [q[0] - 1 + (i % 4 < 2 ? 0 : -0.6), q[1] - 1]), "#b8c4ec");
  path(front.slice(0, 29), "#e8eeff");
  path(back.slice(1, 29).map(q => [q[0] + 1, q[1] + 1]), "#5864a4");
  // 星屑の結晶
  for (let i = 0; i < 11; i++) {
    const u = 0.08 + i * 0.078, p = P(u), o = [-1.5, 1, -0.5, 1.6][i % 4];
    const x = Math.round(p[0] + V[0] * o), y = Math.round(p[1] + V[1] * o);
    const on = (Math.floor(t / 4) + i * 5) % 12;
    px(x, y, on < 3 ? "#ffffff" : "#aab8f0");
    if (on === 1) { px(x + 1, y, "#8c9cdc"); px(x - 1, y, "#8c9cdc"); px(x, y + 1, "#8c9cdc"); px(x, y - 1, "#8c9cdc"); }
  }
  // 柄
  const HX = (u, o) => [23 - u * 17 + V[0] * o, 45 + u * 17 + V[1] * o];
  part(() => poly([HX(0, -4), HX(1, -3.6), HX(1, 3.6), HX(0, 4)], (x, y) => x - 23 + y - 45 < -1.5 ? "#4a3a80" : x - 23 + y - 45 > 2 ? "#1c1438" : "#302458"));
  for (let k = 0; k < 4; k++) {
    const a = HX(0.14 + k * 0.23, 0);
    part(() => poly([[a[0], a[1] - 2], [a[0] + 2, a[1]], [a[0], a[1] + 2], [a[0] - 2, a[1]]], "#d8dcf4"), null);
    px(a[0], a[1], "#d8a830");
  }
  part(() => { const a = HX(1.08, 0); oval(a[0], a[1], 4.2, 4.2, ball(a[0], a[1], 5, 5, ["#6a4a10", "#b8881c", "#f0c440", "#fff4a0"])); });
  // 丸い星鍔
  part(() => oval(23, 45, 9, 9, ball(23, 45, 11, 11, ["#2c2c48", "#545478", "#8888ac", "#c8c8e4", "#f4f4ff"])));
  arc(23, 45, 7, 7, 0, TAU, "#e8bc3c");
  poly([[23, 39], [25, 43], [29, 45], [25, 47], [23, 51], [21, 47], [17, 45], [21, 43]], "#fff070");
  oval(23, 45, 1.4, 1.4, W);
  part(() => { const p = P(0.14); poly([[p[0] - 3.5, p[1] - 3.5 + 3], [p[0] + 3.5 - 3, p[1] + 3.5], [p[0] + 3, p[1] + 1], [p[0] - 1, p[1] - 3]], "#e8b830"); }, null);
  // 峰を走る星光
  const u = ((t % 24) / 18);
  if (u <= 1) {
    for (let k = 0; k < 7; k++) {
      const v = u - k * 0.025;
      if (v < 0.12 || v > 0.98) continue;
      const p = P(v), w = wid(v);
      rect(p[0] - V[0] * (w - 1), p[1] - V[1] * (w - 1), k < 3 ? 2 : 1, k < 3 ? 2 : 1, k < 3 ? "#ffffff" : "#a8d0ff");
    }
    const p = P(Math.max(0.15, Math.min(0.95, u)));
    glint(Math.round(p[0] - 2), Math.round(p[1] - 2), 3, "#a8d8ff");
  }
  twinkle(t, 4, 14, 20, "#a8d8ff"); twinkle(t, 20, 52, 45, "#a8d8ff"); twinkle(t, 34, 30, 12, "#a8d8ff");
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
return meteorite_iron_katana_16bit;
},
function(){
const angel_trumpet_bloom_16bit = (() => {
  // 大きな黄金のラッパ花が垂れる木立花　12fps・48コマ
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
  const GOLD = ["#a85c04", "#d88c08", "#f8b814", "#ffd838", "#ffee78", "#fffac0"];
  const LEAF = ["#0c3420", "#14502c", "#1e7038", "#349448", "#64bc58"];
  const s = Math.sin(t / 48 * TAU), s2 = Math.sin(t / 48 * TAU - 1.3);
  part(() => { path(bez([5, 16], [30, 4], [63, 13], 20), "#6c4424", 3); });
  const flower = (x, y, ang, len, fl) => {
    const c = Math.cos(ang), n = Math.sin(ang);
    const R = (lx, ly) => [x + lx * c + ly * n, y - lx * n + ly * c];
    const k = len / 34;
    part(() => path([[x, y - 5], [x, y]], "#4c8c34", 2));
    part(() => poly([[-2, 0], [2, 0], [3, 10], [6, 20], [11, 28], [fl + 3, 31], [fl, 36], [6, 33], [0, 39], [-6, 33], [-fl, 36], [-fl - 3, 31], [-11, 28], [-6, 20], [-3, 10]].map(q => R(q[0], q[1] * k)), (qx, qy) => {
      const lx = (qx - x) * c - (qy - y) * n, ly = (qx - x) * n + (qy - y) * c;
      const half = 3 + Math.pow(Math.max(0, ly / (34 * k)), 2) * 11;
      return pick(GOLD, 0.62 - lx / half * 0.36 + ly / len * 0.14);
    }), "#6c2c04");
    for (const e of [-8, 0, 8]) path(bez(R(e * 0.1, 8 * k), R(e * 0.35, 22 * k), R(e, 33 * k), 10), "#c87408");
    for (const e of [-4, 4]) path(bez(R(e * 0.2, 9 * k), R(e * 0.5, 22 * k), R(e, 30 * k), 10), "#fff29c");
    // 口の内側
    part(() => poly([[-9, 31], [-4, 29], [4, 29], [9, 31], [4, 34], [0, 36], [-4, 34]].map(q => R(q[0], q[1] * k)), "#d06c08"), "#fff29c");
    path([R(0, 30 * k), R(0, 38 * k)], "#fff29c"); const a = R(0, 39 * k); rect(a[0] - 1, a[1], 2, 2, "#c84c14");
    // がく
    part(() => poly([[-3, -1], [3, -1], [4, 10], [1, 7], [0, 11], [-2, 7], [-4, 10]].map(q => R(q[0], q[1] * k)), (qx) => qx < x ? "#7cbc48" : "#3c7c30"));
  };
  flower(21, 19, s * 0.13 - 0.04, 35, 13);
  flower(46, 24, s2 * 0.13 + 0.05, 32, 12);
  // 葉
  const leaf = (x, y, ex, ey, w) => {
    const mx = (x + ex) / 2, my = (y + ey) / 2, dx = ex - x, dy = ey - y, l = Math.hypot(dx, dy);
    const nx = -dy / l * w, ny = dx / l * w;
    part(() => poly([[x, y], [mx + nx - dx * 0.12, my + ny - dy * 0.12], [mx + nx * 0.7 + dx * 0.2, my + ny * 0.7 + dy * 0.2], [ex, ey], [mx - nx * 0.7 + dx * 0.2, my - ny * 0.7 + dy * 0.2], [mx - nx - dx * 0.12, my - ny - dy * 0.12]],
      (qx, qy) => pick(LEAF, ((qx - x) * nx + (qy - y) * ny > 0 ? 0.42 : 0.66) - (qy - my) / 40)));
    line(x, y, ex, ey, "#8cd468");
  };
  const l = Math.round(s2);
  leaf(14, 12, 4, 29 + l, 6);
  leaf(19, 11, 9 + l, 4, 4);
  leaf(32, 9, 23, 22 + l, 5);
  leaf(34, 9, 40 + l, 24, 6);
  leaf(48, 10, 63, 26 + l, 6);
  leaf(48, 10, 56 + l, 3, 4);
  leaf(31, 8, 39, 3, 3);
  twinkle(t, 8, 8, 48); twinkle(t, 30, 60, 42); twinkle(t, 40, 33, 58);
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
return angel_trumpet_bloom_16bit;
},
function(){
const mon_brass_keyhole_mimic_16bit = (() => {
  // 黄金の鍵穴から目を覗かせる扉の妖怪　12fps・48コマ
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
  const BR = ["#5c3404", "#8c580c", "#bc8418", "#e8b42c", "#ffd858", "#fff6b0"];
  const brass = (x, y) => pick(BR, 0.68 - (x - 34) / 80 - (y - 34) / 90);
  const plate = [[34, 4], [42, 7], [44, 11], [52, 12], [55, 18], [52, 23], [55, 34], [52, 46], [55, 51], [52, 58], [43, 58], [34, 65], [25, 58], [16, 58], [13, 51], [16, 46], [13, 34], [16, 23], [13, 18], [16, 12], [24, 11], [26, 7]];
  part(() => poly(plate, brass));
  const inner = plate.map(([x, y]) => [34 + (x - 34) * 0.84, 34 + (y - 34) * 0.89]);
  path(inner.concat([inner[0]]), BR[1]);
  path(inner.concat([inner[0]]).map(([x, y]) => [x + 1, y + 1]), BR[5]);
  for (const [x, y] of [[20, 17], [48, 17], [20, 52], [48, 52]]) {
    part(() => oval(x, y, 2.6, 2.6, ball(x, y, 3.2, 3.2, BR)));
    line(x - 1, y + 1, x + 1, y - 1, BR[0]);
  }
  // 唐草の飾り
  for (const s of [-1, 1]) { arc(34 + s * 7, 58, 4, 3, 0, 4.2, BR[1]); arc(34 + s * 6, 11, 4, 3, 2, 6, BR[1]); }
  // 鍵穴
  part(() => { oval(34, 31, 14, 13, brass); poly([[27, 37], [41, 37], [46, 55], [22, 55]], brass); }, BR[0]);
  part(() => { oval(34, 31, 12, 11, "#160a22"); poly([[29, 37], [39, 37], [43, 52], [25, 52]], "#160a22"); }, "#fff0a0");
  // 目
  const lx = [-2, -2, -2, -1, 0, 1, 2, 2, 2, 2, 1, 0][Math.floor(t / 4) % 12];
  const ly = t > 30 && t < 40 ? 1 : 0;
  const blink = t === 19 || t === 20 || t === 43;
  for (const s of [-1, 1]) {
    const x = 34 + s * 5.5, y = 31;
    if (blink) { rect(x - 3, y, 7, 1, "#ffd030"); continue; }
    oval(x, y, 4.2, 4.6, "#ffcc20"); oval(x - 0.5, y - 0.5, 3, 3.4, "#fff460");
    const ix = Math.round(x) + lx, iy = y + ly;
    rect(ix - 1, iy - 2, 2, 5, "#c0243c"); rect(ix - 1, iy - 1, 2, 3, "#160a22"); px(ix - 1, iy - 2, W); px(ix - 2, iy - 2, W);
  }
  line(25, 24, 31, 27, "#54306c", 2); line(43, 24, 37, 27, "#54306c", 2);
  // 牙の口と舌
  path(bez([29, 40], [34, 44], [39, 40], 10), "#54306c");
  const tg = Math.round((Math.sin(t / 24 * TAU) + 1) * 2);
  part(() => { rect(31, 42, 6, 2 + tg, "#f0405c"); oval(33.5, 43.5 + tg, 2.6, 2.4, "#f0405c"); }, "#781428");
  line(34, 43, 34, 44 + tg, "#b81c3c"); rect(31, 43, 1, 2 + tg, "#ff8c9c");
  poly([[30, 41], [33, 42], [31, 45]], W); poly([[38, 41], [35, 42], [37, 45]], W);
  // 鍵蓋
  const click = [0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 3, 1, -1, -2, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0][t % 24];
  const a = -0.55 + click * 0.07;
  const P = [43, 16];
  const c = [P[0] + Math.cos(a) * 11, P[1] + Math.sin(a) * 11 + 6];
  part(() => { line(P[0], P[1], c[0], c[1], BR[3], 4); oval(c[0], c[1], 6.5, 7.5, ball(c[0], c[1], 8, 9, BR)); });
  arc(c[0], c[1], 4, 5, 0, TAU, BR[1]); arc(c[0], c[1], 3, 4, 3.4, 4.8, BR[5]);
  part(() => oval(P[0], P[1], 2.4, 2.4, ball(P[0], P[1], 3, 3, BR)));
  if (click > 1 || click < -1) later_(() => part(() => { line(61, 12, 64, 9, W, 2); line(63, 19, 66, 19, W, 2); }));
  twinkle(t, 2, 21, 27); twinkle(t, 28, 47, 49);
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
return mon_brass_keyhole_mimic_16bit;
},
function(){
const dental_rubber_dam_frame_16bit = (() => {
  // 治療歯を守る青いラバーダム枠　12fps・48コマ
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
  const MT = ["#4c5270", "#7c84a4", "#aab2cc", "#d8deee", "#ffffff"];
  const wav = Math.sin(t / 24 * TAU);
  const fx = Math.round(wav * 2);
  // 青いゴム膜
  const top = bez([11, 17], [34, 22 + wav * 4], [57, 17], 16);
  const sheet = top.concat([[57, 39], [54, 49], [46, 56], [34, 59], [22, 56], [14, 49], [11, 39]]);
  part(() => poly(sheet, (x, y) => {
    const fold = Math.sin((x * 0.16 + y * 0.09) * 1.7 - t / 24 * TAU);
    const d = Math.hypot(x - 34, y - 34);
    const l = 0.62 - (x - 34) / 80 - (y - 34) / 90 + fold * 0.13 - (d < 9 ? 0.12 : 0);
    return pick(["#0c6cb4", "#1490d4", "#28b4ec", "#58d4fc", "#a4f0ff"], l);
  }), "#08406c");
  path(top.map(q => [q[0], q[1] + 1]), "#c4f6ff");
  // 穴と歯とクランプ
  part(() => oval(34, 34, 8, 8, "#38101c"), "#a4f0ff");
  part(() => poly([[29, 30], [32, 28], [34, 30], [36, 28], [39, 30], [39, 37], [37, 40], [31, 40], [29, 37]], ball(34, 33, 9, 10, ["#b8a488", "#dccfb4", "#f6efdc", "#fffdf4", "#ffffff"])));
  path([[31, 33], [34, 35], [37, 33]], "#c4ae8c");
  part(() => { arc(34, 37, 8, 6, 0.1, 3.04, MT[2], 2); rect(24, 34, 4, 4, MT[3]); rect(40, 34, 4, 4, MT[1]); }, "#2c2c48");
  px(25, 35, "#2c2c48"); px(42, 35, "#2c2c48");
  // 銀のU字枠
  const u = [[9, 6]].concat([[9, 38]], bez([9, 38], [9, 62], [34, 62], 14), bez([34, 62], [59, 62], [59, 38], 14), [[59, 6]]);
  part(() => path(u, MT[2], 5));
  path(u.map(q => [q[0] - 1, q[1] - 1]), MT[4]);
  path(u.map(q => [q[0] + 1, q[1] + 1]), MT[1]);
  for (const x of [9, 59]) part(() => oval(x, 6, 3, 3, ball(x, 6, 4, 4, MT)));
  // 膜を留める突起
  for (const [x, y] of [[9, 18], [9, 32], [13, 51], [25, 61], [43, 61], [55, 51], [59, 32], [59, 18]]) {
    part(() => oval(x, y, 1.8, 1.8, MT[3]), "#2c2c48"); px(x - 1, y - 1, W);
  }
  // 膜の照り
  line(15 + fx, 24, 15 + fx, 36, "#d4faff", 2); line(19 + fx, 23, 19 + fx, 28, "#d4faff");
  line(47 - fx, 49, 52 - fx, 43, "#8ce4ff", 2);
  // 枠を走る光
  const p = u[Math.floor(t / 48 * u.length)];
  glint(Math.round(p[0]), Math.round(p[1]), 3, "#a8e4ff");
  twinkle(t, 30, 37, 30, "#a8e4ff");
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
return dental_rubber_dam_frame_16bit;
},
function(){
const electric_butter_warmer_dish_16bit = (() => {
  // 塗れる柔らかさを保つ電動バター皿　12fps・48コマ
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
  const CER = ["#9c94b0", "#c8c2d8", "#e8e4f0", "#fbfaff", "#ffffff"];
  const g = (Math.sin(t / 48 * TAU * 2) + 1) / 2;
  // 台座
  part(() => poly([[7, 44], [61, 44], [59, 56], [53, 61], [15, 61], [9, 56]], tube(7, 61, CER)));
  part(() => rect(16, 62, 7, 2, "#54506c")); part(() => rect(45, 62, 7, 2, "#54506c"));
  part(() => oval(34, 44, 27, 6, (x, y) => y < 43 ? "#ffffff" : x > 46 ? "#cbc5dc" : "#ece9f6"));
  part(() => oval(34, 44, 21, 4, "#d8d2e8"), "#a8a0c0");
  // ドーム
  const dome = [];
  for (let i = 0; i <= 24; i++) { const a = Math.PI + Math.PI * i / 24; dome.push([34 + Math.cos(a) * 22, 44 + Math.sin(a) * 29]); }
  part(() => poly(dome.concat([[52, 47], [34, 49], [16, 47]]), (x, y) => {
    const d = Math.hypot((x - 34) / 22, (y - 44) / 29);
    return d > 0.86 ? "#a8d4e8" : y > 41 ? "#e4f0f8" : "#d8f0fa";
  }), "#4c6c94");
  // バター
  part(() => oval(34, 45, 16, 3.5, "#c8c0dc"), null);
  part(() => poly([[20, 31], [27, 26], [50, 26], [43, 31]], (x) => x < 32 ? "#fffac8" : "#fff098"));
  part(() => rect(20, 32, 24, 13, (x, y) => y > 41 ? "#e8b020" : x < 24 ? "#ffe458" : "#ffd834"));
  part(() => poly([[44, 31], [50, 27], [50, 39], [44, 44]], "#d89818"));
  line(20, 31, 43, 31, "#fffbd8"); line(43, 31, 43, 44, "#ffec80");
  // 艶
  const s = Math.floor(t % 24) * 2 - 6;
  for (let j = 0; j < 12; j++) { const x = 21 + s - Math.floor(j / 2); if (x > 20 && x < 42) { px(x, 32 + j, "#fffbe0"); px(x + 1, 32 + j, "#fff4a0"); } }
  path([[25, 29], [29, 28], [34, 29]], "#e8c440");
  // 硝子の照り返し
  arc(34, 44, 19, 26, 3.35, 4.1, W, 2); arc(34, 44, 19, 26, 4.25, 4.4, W, 2); arc(34, 44, 19, 26, 5.6, 6.1, "#f4fcff");
  // つまみ
  part(() => rect(31, 13, 7, 3, tube(31, 37, ["#5c84ac", "#a8d4e8", "#f4fcff"])), "#4c6c94");
  part(() => oval(34, 9, 5, 4, ball(34, 9, 6, 5, ["#5c84ac", "#8cbcd8", "#bce4f4", "#e8f8ff", "#ffffff"])), "#34507c");
  // 温かな橙ランプ
  part(() => rect(27, 51, 15, 6, "#54506c"));
  oval(31, 54, 2.4, 2, g > 0.5 ? "#ffb020" : "#e87810"); px(30, 53, g > 0.3 ? "#fff4b0" : "#ffb848");
  for (const x of [36, 39]) rect(x, 52, 1, 4, "#9c94b8");
  if (g > 0.35) { rect(31, 49, 1, 1, "#ff9820"); rect(27, 49, 1, 1, "#ffb860"); rect(35, 49, 1, 1, "#ffb860"); }
  rect(14, 58, 40, 1, g > 0.5 ? "#ffd090" : "#ecd4c8");
  // 温もりの揺らぎ
  for (const [x0, ph] of [[9, 0], [60, 12]]) {
    later_(() => part(() => {
      for (let y = 36; y > 14; y--) {
        if ((y + Math.floor(t / 2) + ph) % 12 > 6) continue;
        px(x0 + Math.round(Math.sin(y * 0.4 + t / 48 * TAU * 2 + ph) * 2), y, "#ffb040");
      }
    }, "#a8500c"));
  }
  twinkle(t, 8, 48, 27); twinkle(t, 32, 22, 22);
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
return electric_butter_warmer_dish_16bit;
},
function(){
const brass_drawer_label_frames_16bit = (() => {
  // 引き出しに貼る真鍮の見出し枠束　12fps・48コマ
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
  const BR = ["#5c3404", "#8c580c", "#bc8418", "#e8b42c", "#ffd858", "#fff8b8"];
  const card = (x, y, i) => {
    const local = (t - i * 12 + 48) % 48;
    const bob = local < 12 ? -Math.round(Math.sin(local / 12 * Math.PI) * 2) : 0;
    y += bob;
    part(() => poly([[x + 3, y], [x + 40, y], [x + 43, y + 3], [x + 43, y + 16], [x + 40, y + 19], [x + 3, y + 19], [x, y + 16], [x, y + 3]],
      (qx, qy) => pick(BR, 0.82 - (qx - x) / 110 - (qy - y) / 36)));
    line(x + 3, y + 1, x + 39, y + 1, BR[5]); line(x + 1, y + 3, x + 1, y + 15, BR[4]);
    line(x + 4, y + 18, x + 40, y + 18, BR[1]);
    // 紙札の窓
    part(() => rect(x + 9, y + 4, 26, 11, "#fffdf2"), BR[0]);
    rect(x + 9, y + 4, 26, 1, "#d4c8a8"); rect(x + 9, y + 4, 1, 11, "#e4d8b8");
    rect(x + 10, y + 14, 25, 1, "#ffffff");
    for (let k = 14; k < 31; k += 5) { px(x + k, y + 7, "#e8b0a8"); px(x + k + 1, y + 7, "#e8b0a8"); }
    line(x + 12, y + 11, x + 31, y + 11, "#c4b894");
    // 指掛けの切り欠き
    arc(x + 22, y + 15, 5, 2, 0, Math.PI, BR[5]); arc(x + 22, y + 16, 5, 2, 0.2, 2.9, BR[1]);
    // 丸鋲
    for (const dx of [4.5, 38.5]) {
      part(() => oval(x + dx, y + 9.5, 2.6, 2.6, ball(x + dx, y + 9.5, 3.2, 3.2, BR)), BR[0]);
      line(x + dx - 1, y + 10, x + dx + 1, y + 9, BR[0]); px(Math.round(x + dx - 1), y + 8, W);
    }
    // きらめきの帯
    if (local < 12) {
      const s = local * 5 - 6;
      for (let j = 0; j < 20; j++) for (let k = 0; k < 4; k++) {
        const qx = x + s - Math.floor(j / 2) + k + 6, qy = y + j;
        if (qx < x + 1 || qx > x + 42 || qy < y + 1 || qy > y + 18) continue;
        const inside = qx >= x + 9 && qx < x + 35 && qy >= y + 4 && qy < y + 15;
        if (k < 2) px(qx, qy, inside ? "#fff4a8" : "#ffffff"); else if (!inside) px(qx, qy, "#fff8b8");
      }
      glint(x + 39, y + 2, Math.round(4 * Math.sin(local / 12 * Math.PI)));
    }
  };
  card(5, 5, 0);
  card(13, 24, 1);
  card(21, 43, 2);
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
return brass_drawer_label_frames_16bit;
},
function(){
const glass_curio_pedestal_16bit = (() => {
  // 硝子ドームが乗る木柱の展示台家具　12fps・48コマ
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
  const WD = ["#2a0e08", "#4a1c0e", "#6c3016", "#944a22", "#c07438", "#e8a45c"];
  const a = t / 48 * TAU;
  // ドーム
  const dome = [[17, 36], [17, 22]];
  for (let i = 0; i <= 20; i++) { const q = Math.PI + Math.PI * i / 20; dome.push([34 + Math.cos(q) * 17, 22 + Math.sin(q) * 14]); }
  dome.push([51, 36]);
  part(() => poly(dome, (x, y) => Math.abs(x - 34) > 14 || y < 11 ? "#b4dcf0" : "#d4eefa"), "#3c5c88");
  oval(34, 25, 11, 10, "#e4f6fd");
  // 金の星飾り
  const sx = Math.cos(a), cy = 23 + Math.round(Math.sin(a * 2));
  const wx = Math.max(0.28, Math.abs(sx));
  const pts = [];
  for (let i = 0; i < 10; i++) { const q = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 4.4 : 10; pts.push([34 + Math.cos(q) * r * wx, cy + Math.sin(q) * r]); }
  rect(34, cy + 7, 1, 36 - cy - 7, "#a87810");
  part(() => poly(pts, (x, y) => sx >= 0 ? (x + y < 34 + cy - 1 ? "#fff478" : x > 35 ? "#e89c10" : "#ffcc20") : (x > 34 ? "#ffe048" : "#d88c0c")), "#8c5408");
  line(34, cy - 8, 34, cy, "#fffbd0"); px(33, cy - 2, W);
  part(() => oval(34, 35, 5, 1.6, "#e8b428"), "#8c5408");
  // 硝子の照り
  path(bez([21, 30], [19, 14], [30, 11], 12), W, 2);
  line(21, 32, 21, 33, W, 2);
  line(47, 20, 47, 32, "#f4fcff"); arc(34, 22, 14, 12, 5.1, 5.6, "#f4fcff");
  part(() => oval(34, 6, 3.4, 3, ball(34, 6, 4, 3.6, ["#5c84ac", "#a8d4e8", "#e8f8ff", "#ffffff"])), "#3c5c88");
  // 天板
  part(() => rect(13, 37, 43, 5, (x, y) => y === 37 ? WD[5] : pick(WD, 0.7 - (x - 13) / 90)));
  part(() => oval(34, 37, 18, 1, "#e8a45c"), null);
  part(() => rect(18, 43, 33, 3, tube(18, 50, WD)));
  // 丸柱と彫り
  part(() => rect(24, 47, 21, 11, tube(24, 44, WD)));
  for (let x = 27; x <= 41; x += 4) { rect(x, 48, 1, 9, WD[1]); rect(x + 1, 48, 1, 9, x < 37 ? WD[5] : WD[3]); }
  part(() => poly([[34, 49], [37, 52], [34, 56], [31, 52]], (x) => x < 34 ? "#ffd458" : "#b87c18"), WD[0]);
  // 台座
  part(() => rect(19, 58, 31, 3, tube(19, 49, WD)));
  part(() => poly([[16, 61], [52, 61], [56, 65], [12, 65]], (x, y) => y === 61 ? WD[4] : x > 42 ? WD[1] : WD[2]));
  for (let x = 17; x < 54; x += 4) px(x, 39, WD[1]);
  twinkle(t, 4, 42, 15); twinkle(t, 20, 26, 28); twinkle(t, 34, 42, 29);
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
return glass_curio_pedestal_16bit;
},
function(){
const automatic_card_shuffler_16bit = (() => {
  // 二束を自動で混ぜる電動シャッフル機　12fps・48コマ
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
  const WD = ["#2c1008", "#4c200e", "#743418", "#a05028", "#cc7c44"];
  const BK = ["#100c18", "#201c2c", "#34303f", "#4c4860", "#76728c"];
  const jit = Math.floor(t / 2) % 2;
  const stack = (x0, dir) => {
    const P = (u, v) => [x0 + u, 30 + v - dir * (u - 9) * 0.28];
    part(() => poly([P(0, -8), P(18, -8), P(18, 4), P(0, 4)], (x, y) => ((y + Math.round(dir * (x - x0 - 9) * 0.28)) % 2 ? "#fffdf6" : "#c0b8cc")), "#2c1430");
    part(() => poly([P(0, -13), P(18, -13), P(18, -7), P(0, -7)], "#d81c3c"), "#4c0818");
    path([P(2, -11), P(16, -11)], "#ff8890");
    path([P(2, -9), P(16, -9)], "#fff0d0");
    for (const u of [5, 9, 13]) { const q = P(u, -10); px(q[0], q[1], "#ffd858"); }
  };
  stack(4, -1);
  stack(46, 1);
  // 本体
  part(() => poly([[10, 32], [58, 32], [63, 40], [5, 40]], (x, y) => x > 45 ? BK[2] : BK[3]));
  part(() => rect(5, 41, 59, 16, (x, y) => {
    const grain = Math.floor(y + Math.sin(x * 0.22) * 1.6) % 4 === 0;
    return y < 43 ? WD[4] : grain ? WD[1] : x > 48 ? WD[2] : WD[3];
  }));
  part(() => rect(7, 57, 9, 3, BK[2])); part(() => rect(52, 57, 9, 3, BK[2]));
  // 左右の供給口
  for (const x of [8, 49]) part(() => rect(x, 33, 12, 3, BK[0]), BK[4]);
  // 中央の受け槽
  part(() => poly([[24, 34], [44, 34], [46, 53], [22, 53]], BK[0]), BK[4]);
  for (let i = 0; i < 6; i++) {
    const y = 51 - i * 2 - (i === 5 ? jit : 0), dx = i % 2 ? 1 : -1;
    part(() => rect(26 + dx, y, 16, 1, i % 2 ? "#e8243c" : "#fffdf6"), null);
    px(26 + dx, y, "#8c1028");
  }
  line(23, 53, 45, 53, BK[4]);
  // 操作つまみと灯
  part(() => oval(13, 49, 3.4, 3.4, ball(13, 49, 4, 4, ["#7c5008", "#c08c1c", "#f4c440", "#fff4a8"])));
  line(13, 49, 14, 47, "#5c3404");
  part(() => oval(55, 49, 2.4, 2.4, jit ? "#6cff6c" : "#1c9c48")); px(54, 48, W);
  // 飛び込むカード
  for (let i = 0; i < 6; i++) {
    const q = (t + i * 2) % 12;
    if (q > 9) continue;
    const s = i % 2 ? 1 : -1, k = q / 9;
    const x = 34 + s * (21 - 20 * k), y = 18 - Math.sin(k * Math.PI) * 9 + k * k * 22;
    if (i > 3) continue;
    const a = s * (0.25 + k * 0.75);
    const c = Math.cos(a), n = Math.sin(a);
    const R = (u, v) => [x + u * c - v * n, y + u * n + v * c];
    later_(() => part(() => {
      poly([R(-6, -2.5), R(6, -2.5), R(6, 2.5), R(-6, 2.5)], "#fffdf6");
      poly([R(-4.5, -1.2), R(4.5, -1.2), R(4.5, 1.2), R(-4.5, 1.2)], "#d81c3c");
      const m = R(0, 0); px(m[0], m[1], "#ffd858");
    }));
  }
  // 速度線
  later_(() => { for (const s of [-1, 1]) { const y = 8 + (t % 6); line(34 + s * 12, y, 34 + s * 7, y + 3, "#8c86ac"); } });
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
return automatic_card_shuffler_16bit;
},
function(){
const canal_bridge_warning_bell_16bit = (() => {
  // 橋が上がる前に鳴る運河の赤灯警報柱　12fps・48コマ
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
  const left = Math.floor(t / 6) % 2 === 0;
  const shake = t % 4 < 2 ? -1 : 1;
  const ST = ["#4c4458", "#787084", "#a8a0b0", "#d4ced8"];
  // 水面
  part(() => rect(5, 59, 58, 6, (x, y) => y < 61 ? "#48b4e4" : y < 63 ? "#2484c4" : "#145c9c"), "#0c3460");
  for (let i = 0; i < 6; i++) { const x = 7 + (i * 11 + Math.floor(t / 2)) % 50; rect(x, 60 + (i % 2) * 3, 4, 1, "#c8f4ff"); }
  // 石の台座
  part(() => poly([[22, 54], [46, 54], [50, 62], [18, 62]], (x, y) => pick(ST, 0.85 - (x - 18) / 50 - (y - 54) / 40)));
  line(22, 58, 46, 58, ST[0]); line(30, 54, 30, 57, ST[0]); line(39, 59, 40, 62, ST[0]);
  // 縞の支柱
  part(() => rect(30, 28, 9, 27, (x, y) => {
    const k = Math.floor((y + (x - 30) * 0.7) / 5) % 2;
    return k ? (x > 35 ? "#1c1a28" : x < 32 ? "#5c586c" : "#34303f") : (x > 35 ? "#b8b4cc" : "#fffefd");
  }));
  part(() => rect(28, 52, 13, 4, tube(28, 40, ST)));
  // 腕木と赤灯
  part(() => rect(14, 33, 41, 4, (x, y) => y < 35 ? "#5c586c" : "#2c2838"));
  for (const [x, on] of [[14, left], [54, !left]]) {
    part(() => oval(x, 33, 9, 9, ball(x, 33, 11, 11, ["#100c18", "#2c2838", "#48445c", "#726e88"])));
    part(() => oval(x, 34, 6, 6, ball(x, 34, 7, 7, on ? ["#d81420", "#ff3430", "#ff7450", "#ffc098", "#fff4e0"] : ["#38040c", "#5c0c18", "#841824", "#a83038", "#d87074"])), "#1c0810");
    px(x - 3, 31, on ? W : "#e8a0a0");
    part(() => poly([[x - 9, 27], [x - 6, 23], [x + 6, 23], [x + 9, 27], [x + 5, 26], [x - 5, 26]], (qx, qy) => qy < 25 ? "#726e88" : "#34303f"));
    if (on) later_(() => part(() => {
      const s = x < 34 ? -1 : 1;
      line(x + s * 6, 22, x + s * 9, 18, "#ff5c48", 2);
      line(x, 45, x, 49, "#ff5c48", 2); line(x + s * 6, 43, x + s * 9, 46, "#ff5c48", 2);
    }, "#8c0c1c"));
  }
  // 銀の鐘
  const SV = ["#4c5270", "#7c84a4", "#aab4d0", "#dce4f4", "#ffffff"];
  part(() => rect(31, 20, 7, 9, tube(31, 37, ["#1c1a28", "#48445c", "#8c88a0"])));
  const bx = 34 + shake;
  part(() => poly([[bx - 4, 8], [bx + 4, 8], [bx + 8, 12], [bx + 9, 18], [bx + 12, 22], [bx - 12, 22], [bx - 9, 18], [bx - 8, 12]], tube(bx - 12, bx + 12, SV)));
  part(() => rect(bx - 12, 22, 25, 2, (x) => x < bx ? SV[3] : SV[1]));
  rect(bx - 8, 18, 17, 1, SV[1]); line(bx - 5, 11, bx - 7, 17, W, 2);
  part(() => oval(bx, 6, 2.6, 2.4, ball(bx, 6, 3.2, 3, SV)));
  part(() => oval(34 - shake * 4, 26, 2.4, 2.4, ball(34 - shake * 4, 26, 3, 3, ["#7c5008", "#c08c1c", "#f4c440", "#fff4a8"])));
  later_(() => part(() => {
    for (const s of [-1, 1]) {
      const r = 16 + (t % 6 < 3 ? 0 : 2);
      arc(34, 16, r, r - 3, s > 0 ? -0.45 : Math.PI - 0.25, s > 0 ? 0.25 : Math.PI + 0.45, "#ffd23c", 2);
    }
  }, "#8c4c10"));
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
return canal_bridge_warning_bell_16bit;
},
function(){
const kundt_dust_tube_wave_16bit = (() => {
  // 音の定常波で粉が波打つクントの管　12fps・48コマ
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
  const RD = ["#8c101c", "#c8242c", "#f0483c", "#ff8464"];
  const WD = ["#4c200e", "#743418", "#a05028", "#cc7c44", "#f0ac68"];
  // 実験台と支え
  part(() => rect(4, 58, 60, 5, (x, y) => y === 58 ? WD[4] : y > 60 ? WD[1] : WD[2]));
  for (const x of [20, 53]) {
    part(() => poly([[x - 2, 45], [x + 2, 45], [x + 5, 57], [x - 5, 57]], (qx) => qx < x ? WD[3] : WD[1]));
    part(() => rect(x - 4, 43, 9, 3, WD[3]));
  }
  // ガラス管
  part(() => rect(14, 23, 49, 20, (x, y) => y < 26 || y > 40 ? "#a8d4ec" : y > 36 ? "#c4e4f4" : "#dcf2fc"), "#3c5c88");
  line(16, 25, 59, 25, W); line(16, 27, 34, 27, W); line(16, 40, 58, 40, "#f4fcff");
  // 管内の定常波
  for (let x = 17; x < 59; x++) {
    const y = 33 + Math.round(Math.sin((x - 17) / 14 * Math.PI) * Math.sin(t / 12 * TAU) * 5);
    if (x % 3 === 0) px(x, y, "#7c9cd0");
    const y2 = 66 - y;
    if (x % 3 === 1) px(x, y2, "#a8c0e4");
  }
  // 赤いコルク粉の縞山
  for (let i = 0; i < 3; i++) {
    const cx = 24 + i * 14;
    const jump = Math.abs(Math.sin(t / 12 * TAU + i * 0.5));
    const h = 6 + Math.round(jump * 3);
    part(() => poly([[cx - 7, 41], [cx - 4, 39], [cx - 1, 41 - h], [cx + 1, 41 - h], [cx + 4, 38], [cx + 7, 41]], (x, y) => pick(RD, 0.7 - (x - cx) / 16 - (y - 36) / 22 + ((x * 3 + y * 5) % 7 === 0 ? 0.3 : 0))), "#5c0814");
    for (let k = 0; k < 6; k++) {
      const q = (t + k * 4 + i * 3) % 12;
      const x = cx + (k - 2.5) * 1.8, y = 39 - h - Math.sin(q / 12 * Math.PI) * (3 + (k % 3) * 2);
      if (y > 27) { rect(x, y, k % 2 + 1, k % 2 + 1, k % 3 ? "#e02c30" : "#8c101c"); }
    }
  }
  for (let x = 30; x < 57; x += 14) for (let k = -2; k <= 2; k += 2) px(x + k + 1, 40, "#d8343c");
  // 目盛り
  for (let x = 17; x <= 59; x += 7) rect(x, 41, 1, 2, "#4c6c94");
  // 右端の栓
  part(() => rect(60, 21, 4, 24, vtube(21, 45, ["#2c1a10", "#6c4428", "#a87444", "#dcac74"])));
  // 左端の音源
  part(() => rect(11, 21, 4, 24, vtube(21, 45, ["#4c5270", "#7c84a4", "#c4cce4", "#ffffff"])));
  const push = Math.round(Math.sin(t / 6 * TAU));
  part(() => poly([[5, 27], [10 + push, 22], [10 + push, 44], [5, 39]], vtube(22, 44, ["#100c18", "#34303f", "#5c586c", "#8c88a0"])));
  part(() => rect(3, 28, 4, 11, vtube(28, 39, ["#7c5008", "#c08c1c", "#f4c440", "#fff4a8"])));
  part(() => path([[5, 39], [5, 48], [9, 52], [8, 57]], "#34303f", 2));
  // 入ってくる音波
  for (let i = 0; i < 2; i++) {
    const q = (t + i * 6) % 12;
    const x = 6 + q * 0.8;
    later_(() => part(() => { arc(x, 14, 6, 6, -0.8, 0.8, "#6cd4ff", 2); }, "#1c4a86"));
  }
  twinkle(t, 10, 45, 26); twinkle(t, 34, 26, 27);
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
return kundt_dust_tube_wave_16bit;
}
]);
