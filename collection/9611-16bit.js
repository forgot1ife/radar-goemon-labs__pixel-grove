window.pixelBatch("9611-16bit",[
function(){
const stat_pencil_bundle_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const post = [];
  let cur = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728"), W = rgb("#fffefd");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function ramp(s) { return s.split(" ").map(rgb); }
  function fill(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function oval(cx, cy, rx, ry, c) {
    fill(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
      if (u * u + v * v > 1) return 0;
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  function part(draw, edge = K) {
    const prev = cur;
    const t = temp;
    t.fill(0); cur = t; draw(); cur = prev;
    for (let i = N; i < N * N - N; i++) {
      if (!t[i] && edge && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) prev[i] = edge;
    }
    for (let i = 0; i < N * N; i++) if (t[i]) prev[i] = t[i];
  }
  function spin(cx, cy, a, R, fn) {
    const c = Math.cos(a), s = Math.sin(a);
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      return fn(dx * c + dy * s, dy * c - dx * s, x, y);
    });
  }
  function star(x, y, r, c) {
    if (r < 1) { px(x, y, W); return; }
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  function twinkle(f, at, x, y, c = rgb("#ffe45c")) {
    const t = (f - at + 48) % 48;
    if (t < 8) post.push(() => star(x, y, [1, 1, 2, 3, 3, 2, 1, 1][t], c));
  }

  const GR = ramp("#08291f #10482f #1b6c46 #2d9362 #5cc08a #b4ecca");
  const WO = ramp("#8a5228 #c0844a #e8b877 #fbdcaa");
  const GP = ramp("#22222f #474760 #8c90ac #e4e8f6");
  const GD = ramp("#a8740e #f0bc34 #fff0a0");
  function pencil(cx, cy, a) {
    part(() => spin(cx, cy, a, 36, (u, v) => {
      if (v > 21 || Math.abs(u) > 4.4) return 0;
      const facet = u < -1.6 ? 0 : u > 1.6 ? 2 : 1;
      const edge = -19 + [1.6, 0, 1.6][facet] * (1 - Math.pow((u - [-3, 0, 3][facet]) / 1.7, 2));
      if (v < edge) {
        if (v < -33) return 0;
        const half = 4.4 * (v + 34) / 15;
        if (Math.abs(u) > half) return 0;
        if (v < -27) return GP[u < -0.4 ? 2 : u > 0.6 ? 0 : 1];
        return WO[facet === 0 ? 3 : facet === 1 ? 2 : 1];
      }
      if (v > 17.5) return GD[2 - facet];
      if (v > 15.5) return facet === 2 ? rgb("#b9bfd8") : W;
      if (u > -2.4 && u < -1.4) return GR[5];
      return GR[[4, 2, 1][facet]];
    }));
  }
  function art(f, T) {
    const sw = k => 0.045 * Math.sin(T * 2 + k);
    const at = (cx, cy, a, v) => [Math.round(cx - v * Math.sin(a)), Math.round(cy + v * Math.cos(a))];
    const list = [[24, 39, -0.11 + sw(0)], [44, 39, 0.11 + sw(2.4)], [34, 37, sw(1.2)]];
    for (const p of list) pencil(...p);
    part(() => fill(16, 35, 52, 46, (x, y) => {
      const u = (x - 34) / 15.5, top = 37 + Math.round(2.4 * (1 - u * u));
      if (Math.abs(u) > 1 || y < top || y > top + 2) return 0;
      if (y === top) return rgb(x < 40 ? "#ff8a72" : "#e0403c");
      return rgb(y === top + 1 ? (x < 40 ? "#e0403c" : "#b01c2c") : "#8c1024");
    }));
    oval(26, 39, 1, 0, rgb("#ffe0d4"));
    [[0, 2], [2, 18], [1, 33]].forEach(([i, t]) => {
      const [x, y] = at(...list[i], -32);
      twinkle(f, t, x, Math.max(6, y));
    });
  }

  function rim() {
    temp.set(main);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = K;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; post.length = 0;
    art(f, f * Math.PI / 24);
    rim();
    for (const q of post) q();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stat_pencil_bundle_16bit;
},
function(){
const stat_paint_brush_set_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const post = [];
  let cur = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728"), W = rgb("#fffefd");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function ramp(s) { return s.split(" ").map(rgb); }
  function fill(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    fill(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
      if (u * u + v * v > 1) return 0;
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function part(draw, edge = K) {
    const prev = cur;
    const t = temp;
    t.fill(0); cur = t; draw(); cur = prev;
    for (let i = N; i < N * N - N; i++) {
      if (!t[i] && edge && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) prev[i] = edge;
    }
    for (let i = 0; i < N * N; i++) if (t[i]) prev[i] = t[i];
  }
  function pick(r, i) { return r[Math.max(0, Math.min(r.length - 1, Math.round(i)))]; }
  function dith(x, y) { return ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function ball(cx, cy, rx, ry, r, d = 0.7) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, -0.48 * u - 0.58 * v + 0.66 * z);
      return pick(r, l * (r.length - 0.6) + dith(x, y) * d);
    };
  }
  function spin(cx, cy, a, R, fn) {
    const c = Math.cos(a), s = Math.sin(a);
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      return fn(dx * c + dy * s, dy * c - dx * s, x, y);
    });
  }
  function star(x, y, r, c) {
    if (r < 1) { px(x, y, W); return; }
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  function twinkle(f, at, x, y, c = rgb("#ffe45c")) {
    const t = (f - at + 48) % 48;
    if (t < 8) post.push(() => star(x, y, [1, 1, 2, 3, 3, 2, 1, 1][t], c));
  }

  const PL = ramp("#8289ac #b4bad4 #dde1f0 #f4f6fd #ffffff");
  const PAINT = [
    ramp("#8c0e24 #d22434 #ff5c54 #ffc4bc"),
    ramp("#b47400 #f4b60c #ffe038 #fff8c0"),
    ramp("#14602c #249c44 #54d462 #c8f8c0"),
    ramp("#10348c #1c62d4 #44a0fa #c0e6ff")
  ];
  const WD = ramp("#4c1a0e #8c3416 #c85a22 #ee8c3c #ffc478");
  function art(f, T) {
    const hole = (x, y) => Math.pow((x - 45) / 5, 2) + Math.pow((y - 48) / 3.6, 2) <= 1;
    const board = dy => (x, y) => {
      const u = (x - 30) / 25, v = (y - 39 - dy) / 19;
      const bite = Math.pow((x - 55) / 8, 2) + Math.pow((y - 53 - dy) / 7, 2) < 1;
      return u * u + v * v <= 1 && !bite && !hole(x, y - dy);
    };
    part(() => fill(4, 20, 58, 62, (x, y) => board(3)(x, y) ? PL[x < 30 ? 1 : 0] : 0));
    part(() => fill(4, 18, 58, 60, (x, y) => {
      if (!board(0)(x, y)) return 0;
      return pick(PL, 3.7 - (x - 8) * 0.022 - (y - 24) * 0.035 + dith(x, y) * 0.8);
    }));
    path([[10, 34], [14, 27], [22, 22], [30, 21]], W);
    path([[41, 45], [44, 43], [49, 44], [51, 46]], PL[0]);
    const gl = Math.round(Math.sin(T * 2));
    [[14, 37], [21, 28], [33, 26], [44, 32]].forEach(([x, y], i) => {
      const c = PAINT[i], g = Math.round(Math.sin(T * 2 - i * 1.4));
      part(() => {
        oval(x, y, 5, 4, ball(x, y, 7.5, 6, c, 0.5));
        px(x + 5, y + 3, c[1]); px(x - 4, y + 4, c[1]);
      }, c[0]);
      rect(x - 3 + (g > 0), y - 2, 2, 2, c[3]); px(x - 2 + g, y - 2, W); px(x + 2, y + 2, c[2]);
    });
    oval(20, 47, 6, 3, (x, y) => dith(x, y) > -0.1 ? rgb("#b08ae0") : (x < 20 ? rgb("#ff9ab0") : rgb("#86c4f8")));
    oval(28, 50, 5, 2, (x, y) => dith(x, y) > 0 ? PAINT[3][2] : PAINT[3][1]);
    px(17 + gl, 46, W); px(29 + gl, 49, W);
    const ang = Math.atan2(36, -33) + 0.07 * Math.sin(T * 2);
    part(() => spin(59, 10, ang, 52, (u, v, x, y) => {
      if (u < 0 || u > 50) return 0;
      let half;
      if (u < 29) half = u < 3 ? 1.6 + u * 0.2 : 2.2 + Math.sin(u / 29 * Math.PI) * 0.8;
      else if (u < 37) half = 2.9;
      else half = u < 42 ? 2.6 + (u - 37) * 0.28 : 4 - (u - 42) * 0.52;
      if (Math.abs(v) > half) return 0;
      const side = v < -half * 0.35 ? 2 : v > half * 0.4 ? 0 : 1;
      if (u < 29) return WD[side === 2 ? 3 : side === 1 ? 2 : 1];
      if (u < 37) {
        if (Math.floor(u) === 31 || Math.floor(u) === 34) return rgb("#5c6488");
        return rgb(side === 2 ? "#ffffff" : side === 1 ? "#c4cbe0" : "#8890b0");
      }
      if (u > 40 && Math.floor(v + 8) % 3 === 0) return PAINT[3][0];
      return PAINT[3][side];
    }));
    const tip = [Math.round(59 + 46 * Math.cos(ang)), Math.round(10 + 46 * Math.sin(ang))];
    px(tip[0] + 1, tip[1] - 2, PAINT[3][3]); px(tip[0] + 2, tip[1] - 3, PAINT[3][3]);
    twinkle(f, 6, 22, 25);
    twinkle(f, 22, 45, 30);
    twinkle(f, 38, tip[0], tip[1]);
  }

  function rim() {
    temp.set(main);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = K;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; post.length = 0;
    art(f, f * Math.PI / 24);
    rim();
    for (const q of post) q();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stat_paint_brush_set_16bit;
},
function(){
const stat_notebook_green_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const post = [];
  let cur = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728"), W = rgb("#fffefd");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function ramp(s) { return s.split(" ").map(rgb); }
  function fill(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    fill(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      if (!inside(p, x, y)) return 0;
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function part(draw, edge = K) {
    const prev = cur;
    const t = temp;
    t.fill(0); cur = t; draw(); cur = prev;
    for (let i = N; i < N * N - N; i++) {
      if (!t[i] && edge && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) prev[i] = edge;
    }
    for (let i = 0; i < N * N; i++) if (t[i]) prev[i] = t[i];
  }
  function pick(r, i) { return r[Math.max(0, Math.min(r.length - 1, Math.round(i)))]; }
  function dith(x, y) { return ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function star(x, y, r, c) {
    if (r < 1) { px(x, y, W); return; }
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  function twinkle(f, at, x, y, c = rgb("#ffe45c")) {
    const t = (f - at + 48) % 48;
    if (t < 8) post.push(() => star(x, y, [1, 1, 2, 3, 3, 2, 1, 1][t], c));
  }

  const G = ramp("#1c4a1c #2e7228 #479a34 #68bc40 #92da52 #c4f284");
  const PG = ramp("#9a96b4 #c8c6de #ece9f4 #ffffff");
  function art(f, T) {
    const k = f < 8 ? 0 : f < 38 ? Math.sin((f - 8) / 30 * Math.PI) : 0;
    const open = Math.round(13 * k), lift = Math.round(open * 0.28);
    part(() => poly([[18, 10], [54, 10], [56, 12], [56, 58], [54, 60], [18, 60]], (x, y) => G[x > 52 ? 1 : 2]));
    part(() => poly([[17, 9], [53, 9], [53, 58], [17, 58]], (x, y) => {
      if (x > 50) return PG[(y & 1) ? 1 : 2];
      if (y > 56) return PG[(x & 1) ? 1 : 2];
      if (x === 24) return rgb("#f08890");
      if (y > 14 && y % 5 === 0) return rgb("#98c4ee");
      return PG[x > 46 ? 2 : 3];
    }));
    const R = 51 - open, sc = x => Math.round(13 + (x - 13) * (R - 13) / 38);
    if (open > 1) {
      for (let y = 9; y < 56; y++) for (let i = 1; i <= Math.min(3, open >> 2); i++) px(R + i, y, PG[1]);
    }
    part(() => poly([[13, 8], [R - 2, 8 - lift], [R, 10 - lift], [R, 54 + lift], [R - 2, 56 + lift], [13, 56]], (x, y) => {
      const u = (x - 13) / (R - 13);
      return pick(G, 3.9 - u * 1.1 - (y - 7) / 50 * 0.9 + (open > 3 ? u * 0.8 : 0) + dith(x, y) * 0.6);
    }));
    line(20, 10, R - 3, 10 - lift, G[5]);
    path([[R - 2, 12 - lift], [R - 2, 54 + lift]], G[1]);
    part(() => rect(13, 8, 6, 49, (x, y) => G[x < 15 ? 2 : x > 17 ? 0 : 1]));
    for (let y = 12; y < 55; y += 6) rect(15, y, 3, 2, rgb("#d8f4b0"));
    const top = y => y - Math.round(lift * 0.55);
    part(() => poly([[sc(24), 15], [sc(46), top(15)], [sc(46), top(31)], [sc(24), 31]], PG[3]), G[0]);
    path([[sc(26), 17], [sc(44), top(17)], [sc(44), top(29)], [sc(26), 29], [sc(26), 17]], G[3]);
    line(sc(29), 23, sc(41), top(23), PG[1]); line(sc(29), 26, sc(41), top(26), PG[1]);
    part(() => {
      poly([[sc(35), 39], [sc(40), 42], [sc(41), 47], [sc(36), 48], [sc(31), 45], [sc(31), 40]], (x, y) => G[x + y < sc(36) + 43 ? 5 : 4]);
    }, G[1]);
    line(sc(31), 41, sc(39), 47, G[2]); line(sc(30), 46, sc(33), 49, G[1]);
    part(() => {
      const w = Math.round(1.6 * Math.sin(T * 2));
      poly([[37, 56], [42, 56], [42 + w, 61], [40 + w, 59], [37 + w, 61]], (x) => rgb(x < 40 ? "#ff6a5c" : "#d2323c"));
    });
    twinkle(f, 19, R + 6, 16);
    twinkle(f, 25, R + 4, 40);
    twinkle(f, 42, 18, 11);
  }

  function rim() {
    temp.set(main);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = K;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; post.length = 0;
    art(f, f * Math.PI / 24);
    rim();
    for (const q of post) q();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stat_notebook_green_16bit;
},
function(){
const stat_ruler_triangle_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const post = [];
  let cur = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728"), W = rgb("#fffefd");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function ramp(s) { return s.split(" ").map(rgb); }
  function fill(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  function part(draw, edge = K) {
    const prev = cur;
    const t = temp;
    t.fill(0); cur = t; draw(); cur = prev;
    for (let i = N; i < N * N - N; i++) {
      if (!t[i] && edge && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) prev[i] = edge;
    }
    for (let i = 0; i < N * N; i++) if (t[i]) prev[i] = t[i];
  }
  function pick(r, i) { return r[Math.max(0, Math.min(r.length - 1, Math.round(i)))]; }
  function star(x, y, r, c) {
    if (r < 1) { px(x, y, W); return; }
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  function twinkle(f, at, x, y, c = rgb("#ffe45c")) {
    const t = (f - at + 48) % 48;
    if (t < 8) post.push(() => star(x, y, [1, 1, 2, 3, 3, 2, 1, 1][t], c));
  }

  const BL = ramp("#1f5c96 #3a8cc8 #66b6e8 #98d6f8 #c4ecff #ecfbff #ffffff");
  const A = [[6, 11], [52, 57], [6, 57]], AH = [[13, 30], [33, 50], [13, 50]];
  const C = [[62, 12], [62, 60], [34, 60]], CH = [[56, 34], [56, 52], [46, 52]];
  function art(f, T) {
    const k = f * 4 - 16, bob = Math.round(1.3 * Math.sin(T * 2));
    const gloss = (x, y) => {
      const d = x + y - k;
      return (d >= 0 && d < 5) || (d >= 8 && d < 10);
    };
    const inA = (x, y) => inside(A, x, y) && !inside(AH, x, y);
    const inC = (x, y) => inside(C, x, y + bob) && !inside(CH, x, y + bob);
    const bevel = (fn, x, y) => !fn(x - 2, y) || !fn(x, y - 2) || !fn(x - 1, y - 1) ? 1 : !fn(x + 2, y) || !fn(x, y + 2) ? -1 : 0;
    part(() => fill(5, 10, 53, 58, (x, y) => {
      if (!inA(x, y)) return 0;
      const b = bevel(inA, x, y);
      let i = b > 0 ? 5 : b < 0 ? 2 : (x + y) % 9 === 0 ? 4 : 3;
      if (gloss(x, y)) i += 2;
      return pick(BL, i);
    }), BL[0]);
    const tick = rgb("#182446");
    for (let i = 0, x = 10; x <= 42; x += 3, i++) line(x, 56, x, i % 3 === 0 ? 52 : 54, tick);
    for (let i = 0, y = 22; y <= 50; y += 3, i++) line(7, y, i % 3 === 0 ? 11 : 9, y, tick);
    part(() => fill(33, 8, 63, 62, (x, y) => {
      if (!inC(x, y)) return 0;
      const b = bevel(inC, x, y), over = inA(x, y);
      let i = b > 0 ? 5 : b < 0 ? 1 : (x + y) % 9 === 0 ? 4 : 3;
      if (over) i -= 1;
      if (over && (!inA(x + 1, y) || !inA(x, y - 1))) i = 1;
      if (gloss(x, y)) i += 2;
      return pick(BL, i);
    }), BL[0]);
    for (let i = 0, y = 26; y <= 56; y += 3, i++) line(i % 3 === 0 ? 57 : 59, y - bob, 61, y - bob, tick);
    for (let i = 0, x = 43; x <= 58; x += 3, i++) line(x, 59 - bob, x, (i % 2 ? 57 : 55) - bob, tick);
    twinkle(f, 14, 9, 18);
    twinkle(f, 30, 57, 22 - bob);
  }

  function rim() {
    temp.set(main);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = K;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; post.length = 0;
    art(f, f * Math.PI / 24);
    rim();
    for (const q of post) q();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stat_ruler_triangle_16bit;
},
function(){
const stat_protractor_clear_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const post = [];
  let cur = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728"), W = rgb("#fffefd");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function ramp(s) { return s.split(" ").map(rgb); }
  function fill(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  function part(draw, edge = K) {
    const prev = cur;
    const t = temp;
    t.fill(0); cur = t; draw(); cur = prev;
    for (let i = N; i < N * N - N; i++) {
      if (!t[i] && edge && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) prev[i] = edge;
    }
    for (let i = 0; i < N * N; i++) if (t[i]) prev[i] = t[i];
  }
  function pick(r, i) { return r[Math.max(0, Math.min(r.length - 1, Math.round(i)))]; }
  function dith(x, y) { return ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function star(x, y, r, c) {
    if (r < 1) { px(x, y, W); return; }
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  function twinkle(f, at, x, y, c = rgb("#ffe45c")) {
    const t = (f - at + 48) % 48;
    if (t < 8) post.push(() => star(x, y, [1, 1, 2, 3, 3, 2, 1, 1][t], c));
  }

  const C = ramp("#1c5a86 #3a8ab4 #6cbcd8 #9cdcee #c8f0fa #eafcff #ffffff");
  function art(f, T) {
    const cx = 34, cy = 46 + Math.round(1.4 * Math.sin(T * 2));
    const sweep = Math.PI - (f % 48) / 38 * (Math.PI + 0.6) + 0.3;
    const shape = (x, y, o) => {
      const dx = x - cx, dy = y - cy - o, d = Math.hypot(dx, dy);
      if (dy > 6 || Math.abs(dx) > 28.3 || (dy <= 0 && d > 28.3)) return 0;
      if (dy < -0.5 && d < 10.5) return 0;
      return 1;
    };
    part(() => fill(5, cy - 30, 63, cy + 10, (x, y) => shape(x, y, 3) ? C[x < 34 ? 1 : 0] : 0), C[0]);
    part(() => fill(5, cy - 30, 63, cy + 8, (x, y) => {
      if (!shape(x, y, 0)) return 0;
      const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
      const ang = Math.atan2(-dy, dx);
      const near = Math.abs(ang - sweep);
      let i = 4;
      if (dy > 0) i = dy > 4 ? 2 : dy < 2 ? 5 : 3;
      else if (d > 26.5) i = dx < 0 ? 2 : 1;
      else if (d > 25) i = 5;
      else if (d < 12.5) i = dx < 0 ? 5 : 2;
      else if (d > 17.5 && d < 18.7) i = 2;
      else if (dith(x, y) > 0.34 || (dx < -6 && dy < -12 && d < 22)) i = 5;
      if (near < 0.16 && d > 13) i = 6;
      else if (near < 0.32 && d > 13) i += 2;
      return pick(C, i);
    }), C[0]);
    const ink = rgb("#14244c"), mid = rgb("#2c5c90");
    for (let n = 0; n <= 30; n++) {
      const a = n * Math.PI / 30, len = n % 5 === 0 ? 7 : 3;
      const c = Math.cos(a), s = Math.sin(a);
      line(cx + c * 25.5, cy - s * 25.5, cx + c * (25.5 - len), cy - s * (25.5 - len), n % 5 === 0 ? ink : mid);
    }
    for (const a of [Math.PI / 4, Math.PI / 2, Math.PI * 3 / 4]) {
      for (let r = 12; r < 18; r += 2) px(cx + Math.cos(a) * r, cy - Math.sin(a) * r, mid);
    }
    line(cx - 26, cy, cx + 26, cy, ink);
    for (let x = cx - 24; x <= cx + 24; x += 4) line(x, cy + 2, x, cy + 3, mid);
    line(cx, cy - 4, cx, cy + 4, rgb("#e0303c")); line(cx - 3, cy, cx + 3, cy, rgb("#e0303c"));
    px(cx, cy, W);
    twinkle(f, 8, 14, cy - 23);
    twinkle(f, 24, 54, cy - 22);
    twinkle(f, 40, 58, cy + 4);
  }

  function rim() {
    temp.set(main);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = K;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; post.length = 0;
    art(f, f * Math.PI / 24);
    rim();
    for (const q of post) q();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stat_protractor_clear_16bit;
},
function(){
const stat_kraft_tape_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const post = [];
  let cur = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728"), W = rgb("#fffefd");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function ramp(s) { return s.split(" ").map(rgb); }
  function fill(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function oval(cx, cy, rx, ry, c) {
    fill(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
      if (u * u + v * v > 1) return 0;
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  function part(draw, edge = K) {
    const prev = cur;
    const t = temp;
    t.fill(0); cur = t; draw(); cur = prev;
    for (let i = N; i < N * N - N; i++) {
      if (!t[i] && edge && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) prev[i] = edge;
    }
    for (let i = 0; i < N * N; i++) if (t[i]) prev[i] = t[i];
  }
  function pick(r, i) { return r[Math.max(0, Math.min(r.length - 1, Math.round(i)))]; }
  function dith(x, y) { return ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function star(x, y, r, c) {
    if (r < 1) { px(x, y, W); return; }
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  function twinkle(f, at, x, y, c = rgb("#ffe45c")) {
    const t = (f - at + 48) % 48;
    if (t < 8) post.push(() => star(x, y, [1, 1, 2, 3, 3, 2, 1, 1][t], c));
  }

  const KR = ramp("#4e2c14 #7a4a24 #a46c38 #c8904e #e4b470 #f8d89e");
  const CB = ramp("#5a4632 #8c7254 #c2a680 #e8d4ac");
  function art(f, T) {
    const cx = 29, cy = 24;
    const ell = (x, y, ex, ey, rx, ry) => Math.pow((x - ex) / rx, 2) + Math.pow((y - ey) / ry, 2) <= 1;
    part(() => fill(5, cy - 14, 54, cy + 34, (x, y) => {
      const u = (x - cx) / 23.4;
      if (Math.abs(u) > 1) return 0;
      const low = cy + 18 + 14.4 * Math.sqrt(1 - u * u);
      if (y < cy || y > low) return 0;
      let i = 3.1 - u * 1.7 + (u < -0.9 ? -1 : 0);
      if (u > -0.66 && u < -0.5) i += 1.4;
      if (low - y < 2) i -= 1.2;
      return pick(KR, i + dith(x, y) * 0.6);
    }));
    part(() => fill(5, cy - 15, 54, cy + 15, (x, y) => {
      if (!ell(x, y, cx, cy, 23.4, 14.4)) return 0;
      const d = Math.hypot((x - cx) / 23.4, (y - cy) / 14.4);
      let i = 4.2 - (x - cx) / 30 - (y - cy) / 26;
      if (Math.abs(d - 0.86) < 0.035 || Math.abs(d - 0.68) < 0.04) i -= 1.3;
      if (d > 0.93) i += 0.8;
      return pick(KR, i + dith(x, y) * 0.7);
    }));
    part(() => oval(cx, cy, 12, 7, (x, y) => CB[x + y * 1.4 < cx + cy * 1.4 ? 3 : 2]), CB[0]);
    part(() => oval(cx, cy, 9, 5, (x, y) => {
      if (ell(x, y, cx, cy + 5, 9, 5)) return CB[0];
      return pick(CB, x < cx - 3 ? 0 : x < cx + 4 ? 1 : 2);
    }), CB[0]);
    oval(cx, cy + 3, 5, 1.4, K);
    const w = x => Math.round(2.8 * Math.sin(T * 2 - (x - 40) * 0.16) * Math.max(0, x - 40) / 20);
    part(() => fill(38, cy + 4, 63, cy + 40, (x, y) => {
      const t = (x - 40) / 21;
      if (t < 0) return 0;
      const top = cy + 12 + Math.round(t * 4 - t * t * 2) + w(x) - Math.round(Math.max(0, 0.25 - t) * 8);
      const bot = top + 18 - Math.round(t * 2);
      const tear = 61 - [0, 1, 2, 1, 0, 2, 3, 1][(y - top + 16) % 8];
      if (y < top || y > bot || x > tear) return 0;
      if (y === top) return KR[5];
      if (y >= bot - 1) return KR[1];
      const fold = Math.sin((x - 40) * 0.24 - T * 2);
      return pick(KR, 3.4 + fold * 0.9 - (t < 0.12 ? 1.4 : 0) + dith(x, y) * 0.6);
    }));
    for (let x = 44; x < 58; x += 3) px(x, cy + 21 + w(x), KR[5]);
    line(cx - 17, cy - 6, cx - 10, cy - 10, KR[5]); line(cx - 9, cy - 11, cx - 4, cy - 12, W);
    twinkle(f, 8, 13, 17);
    twinkle(f, 30, 52, 16);
  }

  function rim() {
    temp.set(main);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = K;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; post.length = 0;
    art(f, f * Math.PI / 24);
    rim();
    for (const q of post) q();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stat_kraft_tape_16bit;
},
function(){
const stat_push_pins_color_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const post = [];
  let cur = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728"), W = rgb("#fffefd");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function ramp(s) { return s.split(" ").map(rgb); }
  function fill(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    fill(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
      if (u * u + v * v > 1) return 0;
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    fill(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      if (!inside(p, x, y)) return 0;
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  function part(draw, edge = K) {
    const prev = cur;
    const t = temp;
    t.fill(0); cur = t; draw(); cur = prev;
    for (let i = N; i < N * N - N; i++) {
      if (!t[i] && edge && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) prev[i] = edge;
    }
    for (let i = 0; i < N * N; i++) if (t[i]) prev[i] = t[i];
  }
  function pick(r, i) { return r[Math.max(0, Math.min(r.length - 1, Math.round(i)))]; }
  function dith(x, y) { return ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function ball(cx, cy, rx, ry, r, d = 0.7) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, -0.48 * u - 0.58 * v + 0.66 * z);
      return pick(r, l * (r.length - 0.6) + dith(x, y) * d);
    };
  }
  function star(x, y, r, c) {
    if (r < 1) { px(x, y, W); return; }
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  function twinkle(f, at, x, y, c = rgb("#ffe45c")) {
    const t = (f - at + 48) % 48;
    if (t < 8) post.push(() => star(x, y, [1, 1, 2, 3, 3, 2, 1, 1][t], c));
  }

  const PIN = [
    ramp("#70081c #a81028 #dc2838 #fc5650 #ffb4a8"),
    ramp("#9c5c00 #d89000 #fcc414 #ffe44c #fff8c4"),
    ramp("#0c2478 #1842b8 #2870e8 #58a4ff #c0e0ff"),
    ramp("#0c4c28 #147c3a #28ac4c #60d868 #c4f8bc")
  ];
  const ST = ramp("#4c5274 #8c94b4 #ccd4e8 #ffffff");
  function pin(x, y, c, squash) {
    part(() => {
      for (let j = 14; j <= 23; j++) {
        px(x, y + j, ST[j > 21 ? 1 : 3]);
        if (j < 21) px(x + 1, y + j, ST[1]);
        if (j < 17) px(x - 1, y + j, ST[2]);
      }
    });
    const tube = dim => (a, b) => pick(c, (a < x - 2 ? 3 : a < x + 2 ? 2 : 1) - dim + (a === x - 3 ? 1 : 0));
    const w = 7 + squash;
    part(() => {
      oval(x, y + 13, w, 3, tube(1));
      oval(x, y + 11 + squash, w, 3, (a, b) => pick(c, a + b * 2 < x + y * 2 + 20 ? 3 : 2));
    }, c[0]);
    part(() => poly([[x - 4, y + 2], [x + 5, y + 2], [x + 3.5, y + 6], [x + 5.5, y + 11], [x - 4.5, y + 11], [x - 2.5, y + 6]], tube(0)), c[0]);
    part(() => {
      rect(x - 6, y, 13, 3, tube(0));
      oval(x, y + 2, 6, 2, tube(1));
      oval(x, y, 6, 3, ball(x, y - 1, 9, 6, c, 0.4));
    }, c[0]);
    rect(x - 4, y - 1, 3, 1, c[4]); px(x - 3, y - 2, W); px(x - 2, y - 2, W); px(x - 3, y + 6, c[4]);
  }
  function art(f, T) {
    const spots = [[14, 16], [27, 33], [41, 14], [53, 32]];
    spots.forEach(([x, y], i) => {
      const t = (f - i * 10 + 48) % 48;
      const hop = t < 12 ? Math.round(8 * Math.sin(t / 12 * Math.PI)) : 0;
      const squash = t === 12 || t === 13 ? 1 : 0;
      pin(x, y - hop + squash, PIN[i], squash);
      if (t >= 3 && t < 11) twinkle(f, i * 10 + 3, x + 6, Math.max(6, y - hop - 4), W);
      if (t >= 12 && t < 16) post.push(() => {
        const k = t - 11;
        for (const d of [-1, 1]) part(() => rect(x + d * (2 + k), y + 23, 2, 1, rgb("#c4cade")), rgb("#585272"));
      });
    });
  }

  function rim() {
    temp.set(main);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = K;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; post.length = 0;
    art(f, f * Math.PI / 24);
    rim();
    for (const q of post) q();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stat_push_pins_color_16bit;
},
function(){
const stat_cutting_mat_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const post = [];
  let cur = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728"), W = rgb("#fffefd");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function ramp(s) { return s.split(" ").map(rgb); }
  function fill(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function oval(cx, cy, rx, ry, c) {
    fill(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
      if (u * u + v * v > 1) return 0;
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  function part(draw, edge = K) {
    const prev = cur;
    const t = temp;
    t.fill(0); cur = t; draw(); cur = prev;
    for (let i = N; i < N * N - N; i++) {
      if (!t[i] && edge && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) prev[i] = edge;
    }
    for (let i = 0; i < N * N; i++) if (t[i]) prev[i] = t[i];
  }
  function pick(r, i) { return r[Math.max(0, Math.min(r.length - 1, Math.round(i)))]; }
  function dith(x, y) { return ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function star(x, y, r, c) {
    if (r < 1) { px(x, y, W); return; }
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  function twinkle(f, at, x, y, c = rgb("#ffe45c")) {
    const t = (f - at + 48) % 48;
    if (t < 8) post.push(() => star(x, y, [1, 1, 2, 3, 3, 2, 1, 1][t], c));
  }

  const M = ramp("#07301f #0c4a32 #126444 #1a7e56 #27996a #46b886 #7cd8aa");
  function art(f, T) {
    const bob = Math.round(1.2 * Math.sin(T * 2));
    const top = 13 + bob, bot = 50 + bob;
    const L = y => 12 - 6 * (y - top) / (bot - top), R = y => 56 + 6 * (y - top) / (bot - top);
    const X = (u, v) => { const y = top + v * (bot - top); return [L(y) + u * (R(y) - L(y)), y]; };
    const k = f * 4 - 10;
    const gloss = (x, y) => { const d = x + y * 0.9 - k; return d >= 0 && d < 7 ? (d < 5 ? 2 : 1) : d >= 10 && d < 12 ? 1 : 0; };
    const inMat = (x, y, o) => {
      const b = y - o;
      if (b < top || b > bot) return false;
      const l = L(b), r = R(b);
      const c = (b - top < 2 || bot - b < 2) ? 2 - Math.min(b - top, bot - b) : 0;
      return x >= l + c && x <= r - c;
    };
    part(() => fill(5, top, 63, bot + 6, (x, y) => inMat(x, y, 5) || inMat(x, y, 2) ? M[x < 26 ? 1 : 0] : 0));
    line(9, bot + 2, 59, bot + 2, M[2]);
    part(() => fill(5, top, 63, bot, (x, y) => {
      if (!inMat(x, y, 0)) return 0;
      return pick(M, 3.6 - (x - 6) * 0.025 - (y - top) * 0.02 + gloss(x, y) + dith(x, y) * 0.5);
    }));
    const ink = (x, y, major) => {
      x = Math.round(x); y = Math.round(y);
      px(x, y, gloss(x, y) ? W : rgb(major ? "#d8f8e4" : "#62c096"));
    };
    const seg = (p, q, major, dot) => {
      const n = Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])));
      for (let i = 0; i <= n; i++) if (!dot || i % dot === 0) ink(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n, major);
    };
    for (let i = 0; i <= 6; i++) seg(X(0.09 + i * 0.137, 0.11), X(0.09 + i * 0.137, 0.88), i % 2 === 0);
    for (let j = 0; j <= 4; j++) seg(X(0.09, 0.11 + j * 0.1925), X(0.912, 0.11 + j * 0.1925), j % 2 === 0);
    seg(X(0.09, 0.88), X(0.62, 0.11), true, 2);
    seg(X(0.09, 0.88), X(0.912, 0.3), true, 3);
    for (let i = 0; i <= 24; i++) {
      const u = 0.09 + i * 0.03425;
      seg(X(u, 0.93), X(u, i % 4 === 0 ? 0.99 : 0.95), true);
      seg(X(u, 0.02), X(u, i % 4 === 0 ? 0.08 : 0.05), true);
    }
    for (let j = 0; j <= 16; j++) {
      const v = 0.11 + j * 0.048;
      seg(X(j % 4 === 0 ? 0.015 : 0.035, v), X(0.055, v), true);
    }
    for (const [u, v] of [[0.95, 0.06], [0.95, 0.94], [0.04, 0.95]]) {
      const [x, y] = X(u, v);
      oval(x, y, 1, 1, rgb("#ffe468"));
    }
    twinkle(f, 12, 53, top + 6);
    twinkle(f, 34, 14, bot - 7);
  }

  function rim() {
    temp.set(main);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = K;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; post.length = 0;
    art(f, f * Math.PI / 24);
    rim();
    for (const q of post) q();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stat_cutting_mat_16bit;
},
function(){
const stat_rubber_band_ball_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const post = [];
  let cur = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728"), W = rgb("#fffefd");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function ramp(s) { return s.split(" ").map(rgb); }
  function fill(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function oval(cx, cy, rx, ry, c) {
    fill(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
      if (u * u + v * v > 1) return 0;
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  function part(draw, edge = K) {
    const prev = cur;
    const t = temp;
    t.fill(0); cur = t; draw(); cur = prev;
    for (let i = N; i < N * N - N; i++) {
      if (!t[i] && edge && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) prev[i] = edge;
    }
    for (let i = 0; i < N * N; i++) if (t[i]) prev[i] = t[i];
  }
  function pick(r, i) { return r[Math.max(0, Math.min(r.length - 1, Math.round(i)))]; }
  function star(x, y, r, c) {
    if (r < 1) { px(x, y, W); return; }
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  function twinkle(f, at, x, y, c = rgb("#ffe45c")) {
    const t = (f - at + 48) % 48;
    if (t < 8) post.push(() => star(x, y, [1, 1, 2, 3, 3, 2, 1, 1][t], c));
  }

  const AM = ramp("#5c2808 #8e4610 #bc6a1a #e09028 #f8b848 #ffdc88 #fff4c8");
  const BANDS = [
    [0.15, 23, 8, 0, 3, 0], [1.75, 22, 9, -3, -1, -1], [2.45, 23, 8, 2, -1, 1], [0.85, 23, 7, -1, 0, 0],
    [2.95, 21, 13, 0, -4, -1], [1.3, 21, 10, 4, 1, 0], [0.4, 20, 13, -1, 1, 1], [2.1, 18, 7, -3, 4, 0],
    [1.55, 18, 15, 1, 1, 1], [-0.25, 21, 6, 1, -8, 1]
  ];
  function art(f, T) {
    const p = f % 24;
    const hop = p < 14 ? 4 * Math.sin(p / 14 * Math.PI) : 0;
    const s = p < 14 ? -0.04 * Math.sin(p / 14 * Math.PI) : 0.1 * Math.sin((p - 14) / 10 * Math.PI);
    const cx = 34, cy = 36, base = 60;
    const map = (x, y) => [cx + x * (1 + s), base + (cy + y - base) * (1 - s) - hop];
    const [mx, my] = map(0, 0);
    part(() => oval(mx, my, 15 * (1 + s), 14 * (1 - s), (x, y) => rgb((x + y * 2) % 7 < 2 ? "#8e4610" : "#4a2008")), 0);
    BANDS.forEach(([a, rx, ry, ox, oy, t]) => {
      const c = Math.cos(a), sn = Math.sin(a);
      part(() => {
        for (let q = 0; q < 180; q++) {
          const w = q / 180 * Math.PI * 2;
          const u = Math.cos(w) * rx, v = Math.sin(w) * ry;
          const lx = u * c - v * sn + ox, ly = u * sn + v * c + oy;
          const d = Math.hypot(lx, ly);
          const fit = d > 24 ? 24 / d : 1;
          const [x, y] = map(lx * fit, ly * fit);
          const light = 3.5 + t * 0.6 - (lx * 0.55 + ly * 0.75) / 14;
          const X = Math.round(x), Y = Math.round(y);
          px(X, Y, pick(AM, light + 0.6)); px(X + 1, Y, pick(AM, light)); px(X, Y + 1, pick(AM, light - 0.8));
        }
      }, AM[0]);
    });
    const gl = map(-13, -13), gl2 = map(-17, -6);
    line(gl[0] - 2, gl[1] + 2, gl[0] + 2, gl[1] - 1, AM[6]); px(gl2[0], gl2[1], W); px(gl2[0], gl2[1] + 1, AM[6]);
    if (p >= 14 && p < 20) {
      const k = p - 13;
      post.push(() => {
        for (const d of [-1, 1]) part(() => oval(34 + d * (19 + k), 60 - (k >> 1), k < 3 ? 1 : 0, k < 3 ? 1 : 0, rgb("#ccd2e4")), rgb("#585272"));
      });
    }
    twinkle(f, 4, 53, 14);
    twinkle(f, 28, 12, 19);
  }

  function rim() {
    temp.set(main);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = K;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; post.length = 0;
    art(f, f * Math.PI / 24);
    rim();
    for (const q of post) q();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stat_rubber_band_ball_16bit;
},
function(){
const stat_index_tabs_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const post = [];
  let cur = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728"), W = rgb("#fffefd");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function ramp(s) { return s.split(" ").map(rgb); }
  function fill(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function oval(cx, cy, rx, ry, c) {
    fill(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
      if (u * u + v * v > 1) return 0;
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    fill(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      if (!inside(p, x, y)) return 0;
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  function part(draw, edge = K) {
    const prev = cur;
    const t = temp;
    t.fill(0); cur = t; draw(); cur = prev;
    for (let i = N; i < N * N - N; i++) {
      if (!t[i] && edge && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) prev[i] = edge;
    }
    for (let i = 0; i < N * N; i++) if (t[i]) prev[i] = t[i];
  }
  function star(x, y, r, c) {
    if (r < 1) { px(x, y, W); return; }
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  function twinkle(f, at, x, y, c = rgb("#ffe45c")) {
    const t = (f - at + 48) % 48;
    if (t < 8) post.push(() => star(x, y, [1, 1, 2, 3, 3, 2, 1, 1][t], c));
  }

  const CARD = ramp("#8c86a4 #c4bed4 #e8e4ee #f8f5fa #ffffff");
  const TAB = [
    ramp("#7c0c22 #c01c30 #ee3c42 #ff8078 #ffd4d0"),
    ramp("#8c3600 #d86000 #ff8a14 #ffb458 #ffe4c0"),
    ramp("#8c6400 #d8a800 #ffd814 #ffec6c #fff9c8"),
    ramp("#0c5028 #128438 #28b450 #6cdc78 #d0f8cc"),
    ramp("#0c2874 #1848b4 #2874e4 #62a8ff #cce4ff")
  ];
  function art(f, T) {
    const sway = Math.round(0.8 * Math.sin(T * 2));
    part(() => poly([[10, 6], [44, 6], [47, 9], [47, 59], [44, 62], [10, 62], [7, 59], [7, 9]], (x, y) => CARD[x > 44 || y > 60 ? 1 : x > 40 ? 2 : 3]));
    line(9, 8, 42, 8, CARD[4]); line(9, 9, 9, 58, CARD[4]);
    part(() => oval(27, 11, 4, 1.6, CARD[0]), CARD[1]);
    line(12, 15, 42, 15, CARD[1]);
    for (let i = 0; i < 5; i++) {
      const c = TAB[i], y = 18 + i * 9;
      const t = (f - i * 6 + 48) % 48;
      const k = t < 16 ? Math.sin(t / 16 * Math.PI) : 0;
      const end = 60 - Math.round(k * 3) + (k ? 0 : (i % 2) * sway);
      const bend = x => Math.round(k * 5 * Math.pow(Math.max(0, x - 34) / 26, 2));
      line(13, y + 7, 41, y + 7, CARD[1]);
      part(() => fill(12, y - 8, 62, y + 8, (x, b) => {
        const v = b - (y - bend(x));
        if (x < 12 || x > end || v < 0 || v > 6) return 0;
        if ((x === 12 || x === end) && (v === 0 || v === 6)) return 0;
        if (x < 40) {
          if (v === 1) return W;
          if (x - v > 24 && x - v < 28) return W;
          return c[v > 4 ? 3 : 4];
        }
        if (v === 0) return c[3];
        if (v === 6) return c[0];
        if (v === 1 && x > 43 && x < end - 2) return c[4];
        return c[v > 4 ? 1 : k > 0.5 && x > 50 ? 3 : 2];
      }), c[1]);
      px(end - 3, y - bend(end - 3) + 2, W);
      twinkle(f, i * 6 + 5, end + 1, Math.max(7, y - 4), W);
    }
  }

  function rim() {
    temp.set(main);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = K;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; post.length = 0;
    art(f, f * Math.PI / 24);
    rim();
    for (const q of post) q();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stat_index_tabs_16bit;
}
]);
