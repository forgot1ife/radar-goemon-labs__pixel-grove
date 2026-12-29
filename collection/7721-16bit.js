window.pixelBatch("7721-16bit",[
function(){
const animal_potoo_branch_bird_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const H = (s) => s.split(" ").map(rgb);
  const K = rgb("251728"), W = rgb("fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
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
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function lit(x0, y0, x1, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, 1 - (0.45 * (x - x0) / (x1 - x0) + 0.55 * (y - y0) / (y1 - y0)), x, y, d);
  }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);

  const BK = H("241814 3c2a20 544030 6e5640 8a7258 a89070");
  const FE = H("382a2a 564440 76625a 968278 b6a494 d8cab4");
  const EYE = H("b86804 e8940c ffc01c ffe054");
  function art(t) {
    part(() => poly([[25, 45], [30, 49], [34, 46], [39, 50], [45, 43], [46, 54], [50, 62], [21, 62], [25, 55]], tube(22, 48, BK, 1)));
    part(() => path([[44, 54], [53, 50], [56, 43], [60, 40]], BK[2], 3));
    path([[53, 50], [59, 51]], BK[2], 2);
    for (const [x, y] of [[27, 50], [32, 53], [38, 51], [43, 49], [29, 58], [40, 57]]) { line(x, y, x, y + 4, BK[0]); line(x + 1, y, x + 1, y + 2, BK[5]); }
    oval(26, 55, 2, 1, rgb("8ca43c")); px(27, 54, rgb("c0d464"));
    const br = Math.round(0.6 * wave(t, 24) + 0.4);
    part(() => poly([[21, 27], [47, 27], [49 + br, 36], [45, 46], [40, 52], [36, 56], [30, 54], [25, 47], [19 - br, 36]], (x, y) => {
      const u = (x - 34) / 16;
      const streak = (x + Math.floor(y / 6) * 2) % 5 === 0 && (y % 6) < 4;
      const bar = (y + Math.abs(x - 34) / 2) % 7 < 1;
      return pick(FE, 0.66 - u * 0.3 - u * u * 0.2 - (streak ? 0.38 : 0) + (bar ? 0.18 : 0), x, y, 0.8);
    }));
    part(() => poly([[20, 30], [27, 34], [29, 45], [31, 56], [25, 49], [20, 40]], lit(19, 30, 31, 56, FE.slice(1, 5))));
    part(() => poly([[48, 30], [41, 34], [40, 45], [37, 56], [44, 49], [49, 40]], lit(37, 30, 50, 56, FE.slice(0, 4))));
    for (const y of [36, 41, 46]) { line(22, y, 26, y + 2, FE[0]); line(46, y, 42, y + 2, FE[0]); px(23, y - 1, FE[5]); }
    part(() => poly([[13, 13], [18, 6], [23, 9], [30, 7], [34, 9], [38, 7], [45, 9], [50, 6], [55, 13], [56, 24], [50, 33], [42, 36], [34, 37], [26, 36], [18, 33], [12, 24]], (x, y) => {
      const u = (x - 34) / 24;
      const streak = (x * 3 + y) % 11 < 2 && y < 14;
      return pick(FE, 0.72 - u * 0.25 - (y - 8) / 90 - (streak ? 0.3 : 0), x, y, 0.8);
    }));
    line(34, 9, 34, 16, FE[1]); line(31, 10, 32, 14, FE[1]); line(37, 10, 36, 14, FE[1]);
    line(18, 8, 21, 11, FE[0]); line(50, 8, 47, 11, FE[0]);
    const lid = [1, 3, 6, 9, 11, 11, 11, 9, 7, 5, 3, 1][t - 28] || 0;
    for (const [cx, dir] of [[23.5, 1], [44.5, -1]]) {
      oval(cx, 21, 9, 8, FE[1]);
      part(() => oval(cx, 21, 7, 6.5, (x, y) => pick(EYE, 0.45 + (y - 21) / 14 + (x - cx) / 40, x, y, 0.8)));
      oval(cx + dir * 0.8, 21.5, 3.4, 3.6, rgb("160c10"));
      rect(cx - 2, 18, 2, 2, W); px(cx + 3, 24, rgb("fff6b0"));
      if (lid) {
        oval(cx, 21, 7, 6.5, (x, y) => (y < 15 + lid + (x - cx) * (x - cx) * 0.03 ? pick(FE, 0.62 - (y - 14) / 40, x, y, 0.8) : 0));
        line(cx - 5, Math.min(26, 14 + lid), cx + 5, Math.min(26, 14 + lid), FE[0]);
      }
      path([[cx - 8 * dir, 13], [cx, 13], [cx + 8 * dir, 17]], FE[5]);
    }
    part(() => poly([[31, 26], [37, 26], [36, 30], [34, 33], [32, 30]], lit(31, 26, 37, 33, H("4a3428 7a5c3c b89460"))));
    px(33, 27, rgb("e8d0a0"));
    path([[18, 29], [25, 32], [31, 31]], BK[1]); path([[50, 29], [43, 32], [37, 31]], BK[1]);
    for (const [x, y] of [[27, 40], [34, 43], [40, 39], [33, 49]]) { line(x, y, x, y + 3, FE[0]); px(x - 1, y, FE[5]); }
    part(() => { line(29, 53, 29, 55, rgb("c0a070"), 2); line(37, 53, 37, 55, rgb("a88858"), 2); });
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return animal_potoo_branch_bird_16bit;
},
function(){
const food_mizu_manju_leaf_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const H = (s) => s.split(" ").map(rgb);
  const K = rgb("251728"), W = rgb("fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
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
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function lit(x0, y0, x1, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, 1 - (0.45 * (x - x0) / (x1 - x0) + 0.55 * (y - y0) / (y1 - y0)), x, y, d);
  }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);

  const SASA = H("0e4a2a 187030 2c9838 58c03c 98dc4c d4f478");
  const GEL = H("6ca8bc 92c8d4 b4e0e4 d2f0f0 ecfcfa ffffff");
  const AN = H("3c1844 52245c 6e3676 8c4e90 ac70aa");
  function art(t) {
    const env = t < 24 ? Math.cos(t / 24 * Math.PI / 2) : 0.35 * Math.sin((t - 24) / 24 * Math.PI) + Math.pow(Math.max(0, (t - 40) / 8), 2);
    const a = Math.sin(t / 12 * TAU) * 2.4 * Math.min(1, env);
    part(() => poly([[5, 49], [12, 44], [24, 41], [42, 41], [54, 43], [63, 39], [58, 50], [46, 58], [30, 61], [17, 58]], (x, y) => {
      const v = y - (51 - (x - 34) * 0.13);
      return pick(SASA, (v < 0 ? 0.68 : 0.46) - (x - 34) / 160 - Math.abs(v) / 80, x, y, 0.8);
    }));
    path([[5, 49], [20, 53], [38, 52], [52, 47], [63, 39]], SASA[5]);
    for (const x of [15, 24, 34, 44]) {
      line(x, 52, x + 9, 45, SASA[4]); line(x, 54, x + 9, 58, SASA[1]);
    }
    oval(35, 51, 19, 4, SASA[1]);
    const rx = 19 + a, ry = 30 - a * 1.6, base = 49;
    const cx = 34;
    const dome = [];
    for (let i = 0; i <= 20; i++) {
      const g = Math.PI + i / 20 * Math.PI;
      const c = Math.cos(g), s = Math.sin(g);
      dome.push([cx + Math.sign(c) * Math.pow(Math.abs(c), 0.8) * rx, base - Math.pow(Math.abs(s), 0.85) * ry]);
    }
    dome.push([cx + rx - 3, base + 3], [cx + 8, base + 5], [cx - 8, base + 5], [cx - rx + 3, base + 3]);
    const ay = base - ry * 0.4, ax = cx + a * 0.3;
    part(() => poly(dome, (x, y) => {
      const u = (x - cx) / rx, v = (y - (base - ry * 0.4)) / (ry * 0.65);
      const d = Math.hypot(u, v);
      const q = Math.hypot((x - ax) / (rx * 0.66), (y - ay) / (ry * 0.34));
      if (q < 1) return pick(AN, 0.62 - (x - ax) / 40 - (y - ay) / 26 - q * q * 0.25, x, y, 0.9);
      if (q < 1.22) return pick(H("7c6c9c 98a0c0 b4c8dc"), 0.5 - u * 0.4, x, y, 1.2);
      return pick(GEL, 0.62 - u * 0.2 - v * 0.15 + (d > 0.85 && y > ay ? 0.3 : 0) - (d > 0.95 && y < ay ? 0.2 : 0), x, y, 0.9);
    }), rgb("24445c"));
    const top = base - ry;
    path([[cx - rx + 5, base - ry * 0.45], [cx - rx + 6, base - ry * 0.66], [cx - rx + 10, top + 5], [cx - 4, top + 3]], W, 2);
    rect(cx - rx + 5, base - ry * 0.28, 2, 2, W);
    rect(cx + 3, top + 3, 2, 1, W);
    path([[cx + rx - 4, base - 8], [cx + rx - 6, base - 2], [cx + rx - 11, base + 2]], GEL[5]);
    path([[cx - 10, base + 3], [cx, base + 4]], GEL[4]);
    px(ax - 6, ay - 4, AN[4]); px(ax - 5, ay - 5, AN[4]); px(ax + 4, ay + 2, AN[3]); px(ax + 1, ay - 3, AN[4]);
    const drop = (x, y, r) => { part(() => oval(x, y, r, r, ball(x, y, r + 1, r + 1, GEL.slice(1))), rgb("24607c")); px(x - 1, y - 1, W); };
    drop(14, 48, 2); drop(52, 47, 1.5); drop(45, 57, 1);
    spark(54, 17, 4 * pulse(t, 8, 13, 16, 23), GEL[4]);
    spark(12, 27, 3 * pulse(t, 28, 33, 36, 43), GEL[4]);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return food_mizu_manju_leaf_16bit;
},
function(){
const log_flume_splash_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const H = (s) => s.split(" ").map(rgb);
  const K = rgb("251728"), W = rgb("fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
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
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function lit(x0, y0, x1, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, 1 - (0.45 * (x - x0) / (x1 - x0) + 0.55 * (y - y0) / (y1 - y0)), x, y, d);
  }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);

  const LOG = H("3c1c10 5c2e16 80451e a86628 cc8c3c ecb860");
  const END = H("a87038 d8a860 f4d490 fff0c0");
  const WTR = H("14448c 1c6cc0 2c98e0 58c4f4 a8e8ff ffffff");
  function art(t) {
    const q = t % 12;
    for (const [x, y] of [[10, 30], [22, 40], [34, 48]]) {
      part(() => rect(x, y, 4, 61 - y, tube(x, x + 3, LOG)));
    }
    line(12, 58, 24, 44, LOG[2], 2); line(24, 58, 36, 52, LOG[1], 2);
    part(() => poly([[5, 16], [15, 16], [44, 45], [62, 49], [62, 62], [40, 61], [30, 52], [5, 28]], (x, y) => {
      const s = (x + y * 0.8 - t * 2 + 960) % 16;
      const v = y - x * 0.8;
      return pick(WTR, (s < 3 ? 0.68 : s < 8 ? 0.46 : 0.34) - (v > 17 ? 0.12 : 0) + (v < 12 ? 0.12 : 0), x, y, 0.6);
    }), rgb("0c2450"));
    path([[5, 16], [15, 16], [30, 31]], LOG[4], 2);
    part(() => path([[5, 29], [30, 53], [41, 61]], LOG[3], 3));
    path([[5, 28], [30, 52], [41, 60]], LOG[5]);
    const bob = q < 6 ? 0 : 1;
    const ox = 27 + bob, oy = 28 + bob, c = 0.8, s = 0.6;
    const P = (u, v) => [ox + u * c - v * s, oy + u * s + v * c];
    const rider = (u, shirt, hair, up) => {
      const p = P(u, -5);
      const x = p[0], y = p[1] - 5;
      part(() => poly([[x - 4, y + 3], [x + 3, y + 3], [x + 5, y + 10], [x - 4, y + 9]], rgb(shirt)));
      part(() => { line(x - 3, y + 4, x - 7, y - 1 - up, rgb("ffc8a0"), 2); line(x + 3, y + 4, x + 7, y + up, rgb("ffc8a0"), 2); });
      part(() => oval(x, y - 2, 5, 5, ball(x, y - 2, 6, 6, H("d88c6c ffc8a0 ffe4cc"))));
      part(() => oval(x - 1, y - 5, 5, 2.5, rgb(hair)));
      px(x, y - 2, K); px(x + 3, y - 2, K); px(x, y - 1, K); px(x + 3, y - 1, K);
      rect(x + 1, y + 1, 2, 2, rgb("a82c3c"));
      px(x - 2, y, rgb("ff8ca0")); px(x + 4, y, rgb("ff8ca0"));
    };
    rider(-8, "e8465c", "5c2e16", q < 6 ? 1 : 0);
    rider(5, "ffc62c", "e0942c", q < 6 ? 0 : 1);
    const hull = [P(-19, -4), P(-6, -1), P(10, -1), P(18, -5), P(21, 3), P(17, 10), P(-14, 10), P(-20, 5)];
    part(() => poly(hull, (x, y) => {
      const dx = x - ox, dy = y - oy, v = -dx * s + dy * c, u = dx * c + dy * s;
      return pick(LOG, 0.82 - (v + 2) / 16 - ((Math.round(v) % 4 === 0 && Math.round(u + v) % 11 > 3) ? 0.3 : 0), x, y, 0.7);
    }));
    path([P(-18, -3), P(-6, 0), P(10, 0), P(17, -3)], LOG[5]);
    const e = P(18, 3);
    part(() => oval(e[0], e[1], 4, 6, lit(e[0] - 4, e[1] - 6, e[0] + 4, e[1] + 6, END)), LOG[0]);
    arc(e[0], e[1], 2.4, 3.8, 0, TAU, END[0]); px(e[0], e[1], LOG[2]);
    const bow = [45, 47];
    for (let k = 0; k < 2; k++) {
      const p = ((t + k * 6) % 12) / 12;
      for (const [dx, dy, r] of [[14, -8, 3], [10, -17, 2.5], [15, 2, 2], [3, -23, 2], [-17, 7, 2], [-12, 12, 1.5]]) {
        const x = bow[0] + dx * (0.35 + p * 0.75), y = bow[1] + dy * (0.35 + p * 0.75) + p * p * 8;
        const rr = r * (1 - p * 0.6);
        part(() => oval(x, y, rr, rr, p < 0.5 ? W : WTR[4]), WTR[1]);
      }
    }
    part(() => {
      const h = q < 6 ? 0 : 1;
      poly([[32, 52], [37, 46 - h], [40, 51], [46, 38 + h], [48, 49], [58, 39 - h], [55, 50], [62, 49 + h], [56, 56], [40, 58]], lit(32, 36, 62, 62, H("a8e8ff d8f6ff ffffff ffffff")));
    }, WTR[1]);
    for (let x = 40; x < 60; x += 5) { oval(x + (q < 6 ? 0 : 1), 57, 2.5, 1.5, WTR[4]); px(x, 56, W); }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return log_flume_splash_16bit;
},
function(){
const electric_nail_polisher_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const S = 72, O = (S - N) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const H = (s) => s.split(" ").map(rgb);
  const K = rgb("251728"), W = rgb("fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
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
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function lit(x0, y0, x1, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, 1 - (0.45 * (x - x0) / (x1 - x0) + 0.55 * (y - y0) / (y1 - y0)), x, y, d);
  }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);

  const PK = H("9c4468 c8648c ec8cac ffb4c8 ffd8e2 fff2f4");
  const CHR = H("5c607c 8a90ac b8c0d4 e4eaf6 ffffff");
  const HEAD = H("9ca4c4 c4cce0 e8ecf6 ffffff");
  function capsule(x0, y0, x1, y1, r0, r1, ramp) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy, R = Math.max(r0, r1);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - dx * k, ey = y - y0 - dy * k, r = r0 + (r1 - r0) * k;
        if (ex * ex + ey * ey <= r * r + 0.5) px(x, y, pick(ramp, 0.52 - (0.7 * ex + 0.7 * ey) / r * 0.52, x, y, 0.6));
      }
    }
  }
  function art(t) {
    const buzz = t % 2;
    const spin = t / 12 * TAU;
    part(() => capsule(13, 57, 36, 33, 6, 8, PK));
    part(() => capsule(10, 60, 14, 56, 4, 5, CHR));
    line(18, 46, 33, 31, PK[5], 2);
    part(() => capsule(36, 33, 39, 30, 7, 6.5, CHR));
    part(() => capsule(40, 29, 44, 25, 5, 3.5, PK));
    part(() => capsule(44, 25, 47, 22, 2, 2, CHR));
    part(() => capsule(27, 43, 31, 39, 3, 3, CHR));
    px(27, 42, W);
    oval(22, 48, 1.5, 1.5, t % 16 < 10 ? rgb("58f090") : rgb("b0ffc8"));
    const hx = 48 + buzz * 0, hy = 19;
    part(() => oval(hx, hy, 10, 10, ball(hx, hy, 11, 11, HEAD)));
    for (let i = 0; i < 3; i++) {
      const g = spin + i * TAU / 3;
      const pts = [];
      for (let k = 1; k <= 7; k++) {
        const h = g + k * 0.22;
        pts.push([hx + Math.cos(h) * k * 1.15, hy + Math.sin(h) * k * 1.15]);
      }
      path(pts, rgb("8c9ccc"), 2);
      path(pts.map((p) => [p[0] - 1, p[1] - 1]), W);
    }
    part(() => oval(hx, hy, 2.5, 2.5, ball(hx, hy, 3.5, 3.5, PK)));
    for (let i = 0; i < 2; i++) {
      const g = spin * 1 + i * Math.PI;
      arc(hx, hy, 13, 13, g, g + 1.1, rgb("ff8cb0"));
      arc(hx, hy, 15, 15, g + 0.3, g + 0.8, rgb("ffc4d8"));
    }
    const tw = [[30, 9, 0, "fff29c"], [58, 37, 8, "a8ecff"], [13, 27, 4, "ffc4e0"], [46, 49, 12, "fff29c"]];
    for (const [x, y, ph, c] of tw) {
      const k = (t + ph) % 16;
      spark(x, y, [1, 2, 3, 4, 3, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0][k], rgb(c));
    }
    if (buzz) { line(7, 49, 9, 45, rgb("c8648c")); line(31, 56, 35, 52, rgb("c8648c")); }
    else { line(8, 47, 11, 43, rgb("ec8cac")); line(28, 58, 32, 54, rgb("ec8cac")); }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    for (let y = 0; y < N; y++) screen.set(main.subarray(y * N, y * N + N), (y + O) * S + O);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return electric_nail_polisher_16bit;
},
function(){
const armadillo_shell_band_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const H = (s) => s.split(" ").map(rgb);
  const K = rgb("251728"), W = rgb("fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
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
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function lit(x0, y0, x1, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, 1 - (0.45 * (x - x0) / (x1 - x0) + 0.55 * (y - y0) / (y1 - y0)), x, y, d);
  }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);

  const SH = H("3c2c2c 5c4640 7e6658 a28a74 c4ae92 e4d2b0");
  const SKIN = H("6c3c3c 9c6258 c48c7c e8b4a0");
  function art(t) {
    const f = wave(t, 24);
    const top = 13 - f * 2.6, base = 50;
    const half = 28 - 1 + f * -1;
    const rim = (x) => {
      const u = Math.min(1, Math.abs(x - 34) / half);
      return base - (base - top) * Math.pow(Math.max(0, 1 - Math.pow(u, 2.4)), 0.55);
    };
    const low = (x) => base + 3 - Math.pow(Math.abs(x - 34) / half, 2) * 4;
    const g = (y) => 1 - 0.3 * Math.pow(Math.max(0, Math.min(1, (base - y) / (base - top))), 2);
    const bend = (x, y) => [34 + (x - 34) * g(y), y];
    const slab = (x0, x1, fn) => {
      const pts = [];
      const along = (a, b) => { for (let i = 0; i < 7; i++) pts.push(bend(a[0] + (b[0] - a[0]) * i / 7, a[1] + (b[1] - a[1]) * i / 7)); };
      for (let i = 0; i < 5; i++) { const x = x0 + (x1 - x0) * i / 5; pts.push(bend(x, rim(x))); }
      along([x1, rim(x1)], [x1, low(x1)]);
      for (let i = 5; i > 0; i--) { const x = x0 + (x1 - x0) * i / 5; pts.push(bend(x, low(x))); }
      along([x0, low(x0)], [x0, rim(x0)]);
      part(() => poly(pts, (x, y) => fn(Math.round(34 + (x - 34) / g(y)), y)), rgb("241418"));
    };
    for (const [x, d] of [[13, 0], [23, 1], [44, 1], [53, 0]]) {
      part(() => { rect(x, 49, 6, 10 - d, tube(x, x + 5, SKIN)); });
      for (let i = 0; i < 3; i++) line(x + i * 2, 59 - d, x + i * 2, 61 - d, rgb("e8dcc0"));
    }
    part(() => oval(34, 51, 24, 4, lit(10, 47, 58, 55, SKIN)));
    for (let x = 12; x < 58; x += 4) { line(x, 53, x - 1, 56, rgb("d8b890")); }
    const left = 34 - half, right = 34 + half;
    const span = 34 + f * 2.4, b0 = 34 - span / 2, bw = span / 9;
    const shield = (cx, cy) => (x, y) => {
      const gx = (x + ((Math.floor(y / 4) & 1) ? 2 : 0)) % 4, gy = y % 4;
      let l = 0.7 - (x - cx) / 40 - (y - cy) / 55;
      if (gx === 0 || gy === 0) l -= 0.26;
      else if (gx === 1 && gy === 1) l += 0.2;
      if (y > 43) l -= 0.15;
      return pick(SH, l, x, y, 0.5);
    };
    slab(left, b0 + 1, shield(left + 7, 28));
    slab(b0 + span - 1, right, shield(right - 9, 30));
    for (let i = 8; i >= 0; i--) {
      const x0 = b0 + i * bw, x1 = x0 + bw + 0.3;
      slab(x0, x1, (x, y) => {
        const k = (x - x0) / (x1 - x0);
        let l = 0.82 - k * 0.42 - (x - 34) / 90 - (y - 30) / 80;
        if (y > 40 && y < 44) l -= 0.25;
        if ((y + i * 2) % 6 === 0 && k > 0.3) l -= 0.15;
        return pick(SH, l, x, y, 0.5);
      });
      const ridge = [], a = rim(x0 + 1) + 2, b = low(x0 + 1) - 2;
      for (let k = 0; k <= 6; k++) ridge.push(bend(x0 + 1.4, a + (b - a) * k / 6));
      path(ridge, (x, y) => (y > 40 && y < 44 ? SH[3] : y < 30 ? SH[5] : SH[4]));
    }
    path([[left + 3, rim(left + 3) + 3], [left + 7, rim(left + 7) + 2], [left + 11, rim(left + 11) + 1]], SH[5]);
    path([[left + 1, 45], [b0 - 1, 43]], SH[1]); path([[b0 + span + 1, 43], [right - 1, 45]], SH[0]);
    spark(22 + Math.round((t % 24) * 1), rim(22 + (t % 24)) + 6, 3 * pulse(t % 24, 4, 9, 12, 19), rgb("fff4d8"));
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return armadillo_shell_band_16bit;
},
function(){
const vein_butterfly_needle_16bit = (() => {
  const N = 72, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const memo = {};
  function H(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const R = s => s.split(" ").map(H);
  const K = H("#251728"), W = H("#fffefd");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    x += 2; y += 2;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, ang = 0) {
    const a = rx + 0.35, b = ry + 0.35, m = Math.max(a, b), ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = Math.ceil(cy - m); y <= cy + m; y++) {
      for (let x = Math.ceil(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / a, v = (dy * ca - dx * sa) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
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
  function bez(a, b, c, d, n = 24) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      o.push([0, 1].map(k => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]));
    }
    return o;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function rod(x0, y0, x1, y1, r, ramp) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    let nx = -dy / len, ny = dx / len;
    if (nx * -0.55 + ny * -0.83 < 0) { nx = -nx; ny = -ny; }
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.max(y0, y1) + r; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.max(x0, x1) + r; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
        if (ex * ex + ey * ey > r * r + 0.3) continue;
        px(x, y, pick(ramp, ((ex * nx + ey * ny) / r + 1) / 2, x, y));
      }
    }
  }
  const clamp = v => Math.max(0, Math.min(1, v));
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W) {
    const d = (t - at + 48) % 48;
    if (d < 10) star(x, y, r * Math.sin((d + 0.5) / 10 * Math.PI), c);
  }

  function art(t) {
    const f = (1 - Math.cos(t / 48 * TAU)) / 2;
    const tubeP = bez([34, 40], [34, 54], [8, 42], [10, 54]).concat(bez([10, 54], [12, 66], [36, 62], [48, 54]).slice(1));
    part(() => path(tubeP, H("#b9d9ea"), 4), H("#3d5670"));
    path(tubeP, H("#eefaff"), 1);
    for (let k = 0; k < 4; k++) {
      const p = tubeP[(t + k * 12) % 48];
      rect(p[0], p[1], 2, 2, H("#ffffff"));
      px(p[0] + 1, p[1] + 1, H("#7fb4d6"));
    }
    part(() => rod(47, 55, 58, 48, 4, R("#35679a #4f8fc4 #7fbbe4 #c9ecff")));
    part(() => rod(56, 49, 61, 46, 2, R("#8b93a8 #c3cbda #ffffff")));
    for (const d of [0, 3, 6]) line(48 + d, 51 - d * 0.6, 51 + d, 57 - d * 0.6, H("#35679a"));
    part(() => { rod(34, 6, 34, 23, 1, R("#6f7890 #c9d1e2 #ffffff")); px(34, 4, W); px(34, 5, H("#c9d1e2")); });
    const sx = 1 - 0.52 * f, lift = 7 * f;
    const wing = R("#3f79b0 #5c9ed0 #82c3ec #a9ddf7 #d6f3ff");
    for (const s of [-1, 1]) {
      const q = (x, y) => [34 + s * x * sx, y - lift * (x / 27)];
      const shape = [q(3, 24), q(10, 15), q(19, 11), q(26, 14), q(28, 21), q(24, 27), q(27, 33), q(25, 40), q(18, 43), q(10, 39), q(3, 33)];
      part(() => poly(shape, (x, y) => pick(wing, clamp((s < 0 ? 0.92 : 0.7) - (y - 12) / 62 - f * 0.22 + (x * s - 34 * s) * 0.004), x, y, 0.8)), H("#1f3358"));
      path([q(6, 26), q(13, 19), q(21, 16), q(25, 20)], H("#e6f8ff"));
      path([q(6, 31), q(14, 36), q(21, 38)], H("#3f79b0"));
      for (const d of [11, 15, 19]) path([q(d, 24), q(d + 1, 30)], H("#4a86bc"), 2);
      const e = q(23, 22); oval(e[0], e[1], 1, 1, H("#35679a")); px(e[0], e[1], H("#d6f3ff"));
    }
    part(() => rod(34, 23, 34, 40, 4, R("#2f5c8f #4a86bc #6fb0de #b5e4fb #e8faff")), H("#1f3358"));
    rect(31, 28, 7, 1, H("#2f5c8f")); rect(31, 32, 7, 1, H("#2f5c8f"));
    part(() => rod(34, 20, 34, 23, 2, R("#8a93a8 #d3dae8 #ffffff")));
    twinkle(t, 6, 36, 10, 3);
    twinkle(t, 30, 14, 20, 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return vein_butterfly_needle_16bit;
},
function(){
const perforating_tracing_wheel_16bit = (() => {
  const N = 72, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const memo = {};
  function H(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const R = s => s.split(" ").map(H);
  const K = H("#251728"), W = H("#fffefd");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    x += 2; y += 2;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, ang = 0) {
    const a = rx + 0.35, b = ry + 0.35, m = Math.max(a, b), ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = Math.ceil(cy - m); y <= cy + m; y++) {
      for (let x = Math.ceil(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / a, v = (dy * ca - dx * sa) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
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
  function bez(a, b, c, d, n = 24) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      o.push([0, 1].map(k => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]));
    }
    return o;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function rod(x0, y0, x1, y1, r, ramp) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    let nx = -dy / len, ny = dx / len;
    if (nx * -0.55 + ny * -0.83 < 0) { nx = -nx; ny = -ny; }
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.max(y0, y1) + r; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.max(x0, x1) + r; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
        if (ex * ex + ey * ey > r * r + 0.3) continue;
        px(x, y, pick(ramp, ((ex * nx + ey * ny) / r + 1) / 2, x, y));
      }
    }
  }
  const clamp = v => Math.max(0, Math.min(1, v));
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W) {
    const d = (t - at + 48) % 48;
    if (d < 10) star(x, y, r * Math.sin((d + 0.5) / 10 * Math.PI), c);
  }

  function art(t) {
    part(() => poly([[5, 55], [42, 51], [63, 57], [26, 63]], vgrad(51, 63, R("#cbbfa6 #e8dfca #fbf6e8"))), H("#6d5a4a"));
    for (let k = 0; k < 10; k++) {
      const x = 26 + ((k * 4 + t) % 40);
      if (x < 57) rect(x, 57 + Math.round((x - 40) * 0.04), 2, 1, H("#7a6656"));
    }
    part(() => rod(27, 33, 39, 24, 2.5, R("#59627a #8b96ad #c5cfe0 #f4f8ff")));
    part(() => rod(37, 25, 43, 20, 4.5, R("#7a5a20 #b88a2c #e8bc4a #fff0a8")));
    part(() => {
      rod(43, 21, 57, 9, 5.5, R("#4a2316 #6e3620 #944c28 #bf6d35 #e09a54"));
      oval(56, 9, 6, 6, ball(56, 9, 7, 7, R("#4a2316 #6e3620 #944c28 #bf6d35 #e09a54 #f7c47c")));
    });
    line(45, 17, 53, 10, H("#f2b66e"));
    line(48, 20, 56, 13, H("#6e3620"));
    const cx = 21, cy = 43, a = t / 48 * TAU * 12 / 16;
    const steel = R("#4b536b #727d96 #9da9c0 #cbd5e6 #f4f8ff");
    part(() => {
      for (let k = 0; k < 16; k++) {
        const b = a + k * TAU / 16;
        const q = (ang, r) => [cx + Math.cos(ang) * r, cy + Math.sin(ang) * r];
        poly([q(b - 0.17, 10), q(b, 15.6), q(b + 0.17, 10)], ball(cx, cy, 16, 16, steel, 0.3));
      }
      oval(cx, cy, 11, 11, ball(cx, cy, 13, 13, steel));
    });
    arc(cx, cy, 8, 8, 0, TAU, H("#59627a"));
    for (let k = 0; k < 4; k++) {
      const b = a + k * TAU / 4;
      oval(cx + Math.cos(b) * 5.5, cy + Math.sin(b) * 5.5, 1.3, 1.3, H("#4b536b"));
    }
    part(() => rod(21, 43, 30, 34, 1.8, R("#59627a #8b96ad #c5cfe0 #f4f8ff")));
    part(() => oval(cx, cy, 2.5, 2.5, ball(cx, cy, 3, 3, R("#7a5a20 #b88a2c #e8bc4a #fff0a8"))));
    const g = Math.floor(t / 3) % 16, gb = a + g * TAU / 16;
    star(cx + Math.cos(gb) * 15, cy + Math.sin(gb) * 15, 2, W, 0);
    twinkle(t, 20, 55, 6, 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return perforating_tracing_wheel_16bit;
},
function(){
const tatami_low_writing_desk_16bit = (() => {
  const N = 72, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const memo = {};
  function H(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const R = s => s.split(" ").map(H);
  const K = H("#251728"), W = H("#fffefd");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    x += 2; y += 2;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, ang = 0) {
    const a = rx + 0.35, b = ry + 0.35, m = Math.max(a, b), ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = Math.ceil(cy - m); y <= cy + m; y++) {
      for (let x = Math.ceil(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / a, v = (dy * ca - dx * sa) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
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
  function bez(a, b, c, d, n = 24) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      o.push([0, 1].map(k => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]));
    }
    return o;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function rod(x0, y0, x1, y1, r, ramp) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    let nx = -dy / len, ny = dx / len;
    if (nx * -0.55 + ny * -0.83 < 0) { nx = -nx; ny = -ny; }
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.max(y0, y1) + r; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.max(x0, x1) + r; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
        if (ex * ex + ey * ey > r * r + 0.3) continue;
        px(x, y, pick(ramp, ((ex * nx + ey * ny) / r + 1) / 2, x, y));
      }
    }
  }
  const clamp = v => Math.max(0, Math.min(1, v));
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W) {
    const d = (t - at + 48) % 48;
    if (d < 10) star(x, y, r * Math.sin((d + 0.5) / 10 * Math.PI), c);
  }

  function art(t) {
    const wood = R("#2a1612 #43241a #5c3222 #7a452c #9d6138");
    const open = Math.round(5 * pulse(t, 8, 18, 30, 40));
    for (const x of [11, 52]) part(() => rect(x, 44, 4, 8, R("#1d0f10 #2a1612 #43241a")[1]));
    part(() => rect(10, 42, 30, 4, vgrad(42, 46, R("#43241a #2a1612"))));
    part(() => rect(39, 43, 20, 16, tube(30, 66, wood)));
    rect(41, 45, 16, 5, H("#1d0f10"));
    part(() => rect(41, 52, 16, 5, vgrad(52, 57, R("#5c3222 #7a452c"))));
    rect(42, 52, 14, 1, H("#9d6138"));
    rect(47, 54, 4, 2, H("#e8bc4a")); px(47, 54, H("#fff0a8"));
    part(() => {
      if (open) poly([[41, 45], [57, 45], [57 + open * 0.4, 45 + open], [41 - open * 0.4, 45 + open]], H("#c8905a"));
      if (open > 2) { rect(44, 46, 10, open - 2, H("#8a5a38")); line(45, 46, 52, 46 + open - 3, H("#e8dfca")); }
      const x = Math.round(41 - open * 0.4), w = Math.round(16 + open * 0.8);
      rect(x, 45 + open, w, 6, vgrad(45 + open, 51 + open, R("#7a452c #9d6138")));
      rect(x + 1, 45 + open, w - 2, 1, H("#c8905a"));
      rect(47, 47 + open, 4, 2, H("#e8bc4a")); px(47, 47 + open, H("#fff0a8"));
    });
    for (const x of [4, 57]) part(() => { poly([[x, 42], [x + 6, 42], [x + 5, 56], [x + 1, 56]], tube(x, x + 6, wood)); rect(x - 1, 55, 8, 3, wood[2]); });
    part(() => poly([[9, 28], [59, 28], [65, 39], [3, 39]], vgrad(26, 40, R("#5c3222 #7a452c #9d6138"))));
    part(() => rect(3, 39, 63, 4, vgrad(39, 43, R("#5c3222 #2a1612"))));
    rect(4, 39, 61, 1, H("#c8905a"));
    line(14, 31, 30, 31, H("#b47443")); line(34, 36, 56, 36, H("#b47443")); line(7, 37, 16, 37, H("#5c3222"));
    part(() => poly([[13, 29], [31, 29], [32, 37], [11, 37]], vgrad(29, 37, R("#e4d8c0 #fbf6e8"))), H("#5c3222"));
    for (const x of [27, 23, 19]) for (let y = 31; y < 36; y++) if (y % 3) px(x - (y & 1), y, H("#3b3550"));
    part(() => { rect(35, 30, 11, 6, H("#343048")); rect(36, 29, 9, 2, H("#56506e")); });
    rect(37, 33, 7, 2, H("#15101c")); px(38, 33, H("#8b86a8"));
    part(() => { rod(50, 36, 60, 29, 1.2, R("#8a6a2c #c9a250 #f0d98a")); rod(47, 38, 50, 36, 1.6, R("#15101c #343048")); });
    part(() => { rect(48, 19, 8, 12, tube(48, 56, R("#24566a #2f7d8a #56aaa8 #b5e8d8"))); rect(49, 18, 6, 2, H("#b5e8d8")); });
    part(() => { rod(51, 18, 47, 8, 0.9, R("#8a6a2c #f0d98a")); rod(54, 18, 58, 10, 0.9, R("#8a6a2c #f0d98a")); oval(47, 8, 1, 2, H("#343048")); oval(58, 10, 1, 2, H("#eee6d2")); });
    twinkle(t, 0, 20, 21, 3, H("#ffe9a0"));
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tatami_low_writing_desk_16bit;
},
function(){
const talkbox_tube_pedal_16bit = (() => {
  const N = 72, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const memo = {};
  function H(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const R = s => s.split(" ").map(H);
  const K = H("#251728"), W = H("#fffefd");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    x += 2; y += 2;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, ang = 0) {
    const a = rx + 0.35, b = ry + 0.35, m = Math.max(a, b), ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = Math.ceil(cy - m); y <= cy + m; y++) {
      for (let x = Math.ceil(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / a, v = (dy * ca - dx * sa) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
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
  function bez(a, b, c, d, n = 24) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      o.push([0, 1].map(k => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]));
    }
    return o;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function rod(x0, y0, x1, y1, r, ramp) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    let nx = -dy / len, ny = dx / len;
    if (nx * -0.55 + ny * -0.83 < 0) { nx = -nx; ny = -ny; }
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.max(y0, y1) + r; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.max(x0, x1) + r; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
        if (ex * ex + ey * ey > r * r + 0.3) continue;
        px(x, y, pick(ramp, ((ex * nx + ey * ny) / r + 1) / 2, x, y));
      }
    }
  }
  const clamp = v => Math.max(0, Math.min(1, v));
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W) {
    const d = (t - at + 48) % 48;
    if (d < 10) star(x, y, r * Math.sin((d + 0.5) / 10 * Math.PI), c);
  }

  function art(t) {
    const blue = R("#122a62 #1c449a #2866c8 #4390e8 #8ac6ff #d6f0ff");
    const tb = bez([23, 34], [10, -6], [58, 0], [50, 27], 40);
    part(() => path(tb, H("#a9d4e8"), 5), H("#2d4a66"));
    path(tb, H("#d9f3ff"), 3);
    for (let k = 0; k < 3; k++) {
      const h = (t * 41 / 24 + k * 41 / 3) % 41;
      for (let j = 0; j < 5; j++) {
        const i = Math.floor(h) - j;
        if (i >= 0) rect(tb[i][0] - 1, tb[i][1] - 1, j < 2 ? 3 : 2, j < 2 ? 3 : 2, H(["#ffffff", "#7ff4ff", "#38d6f4", "#2fa8e0", "#5cb4dc"][j]));
      }
    }
    path(tb.map(p => [p[0] - 1, p[1] - 1]).slice(5, 18), W);
    part(() => rod(50, 27, 49, 34, 3, R("#1f2236 #3a3f5c #69708f #b9c1d8")));
    part(() => rod(23, 34, 23, 40, 4, R("#4b536b #9da9c0 #f4f8ff")));
    part(() => poly([[11, 37], [56, 37], [61, 48], [6, 48]], vgrad(32, 50, blue, 0.6)));
    part(() => rect(6, 49, 56, 12, vgrad(46, 64, R("#122a62 #122a62 #1c449a #2866c8").slice().reverse(), 0.6)));
    rect(7, 49, 54, 1, H("#8ac6ff")); line(12, 37, 55, 37, H("#d6f0ff"));
    part(() => { oval(23, 41, 6, 3, H("#9da9c0")); oval(23, 40, 4, 2, H("#59627a")); });
    for (const x of [36, 45]) {
      part(() => { oval(x, 44, 3, 3, ball(x, 44, 4, 4, R("#15101c #343048 #56506e #9a94b8"))); });
      const a = -2.2 + wave(t, 48, x) * 0.9;
      line(x, 44, x + Math.cos(a) * 3, 44 + Math.sin(a) * 3, W);
    }
    part(() => oval(33, 56, 7, 3, ball(33, 55, 8, 4, R("#59627a #8b96ad #c5cfe0 #ffffff"))));
    part(() => oval(33, 54, 4, 2, ball(33, 53, 5, 3, R("#8b96ad #c5cfe0 #ffffff"))));
    const on = t % 24 < 16;
    part(() => oval(52, 41, 2, 2, on ? H("#39e0ff") : H("#1d6a86")));
    px(51, 40, W);
    if (on) for (const d of [[52, 37], [56, 40], [49, 39]]) px(d[0], d[1], H("#c8fbff"));
    for (const x of [10, 57]) { rect(x, 52, 2, 2, H("#c5cfe0")); rect(x, 57, 2, 2, H("#c5cfe0")); }
    line(14, 56, 21, 56, H("#4390e8")); line(46, 56, 53, 56, H("#4390e8"));
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return talkbox_tube_pedal_16bit;
},
function(){
const diffraction_grating_star_16bit = (() => {
  const N = 72, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const memo = {};
  function H(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const R = s => s.split(" ").map(H);
  const K = H("#251728"), W = H("#fffefd");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    x += 2; y += 2;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, ang = 0) {
    const a = rx + 0.35, b = ry + 0.35, m = Math.max(a, b), ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = Math.ceil(cy - m); y <= cy + m; y++) {
      for (let x = Math.ceil(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / a, v = (dy * ca - dx * sa) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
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
  function bez(a, b, c, d, n = 24) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      o.push([0, 1].map(k => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]));
    }
    return o;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function rod(x0, y0, x1, y1, r, ramp) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    let nx = -dy / len, ny = dx / len;
    if (nx * -0.55 + ny * -0.83 < 0) { nx = -nx; ny = -ny; }
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.max(y0, y1) + r; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.max(x0, x1) + r; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
        if (ex * ex + ey * ey > r * r + 0.3) continue;
        px(x, y, pick(ramp, ((ex * nx + ey * ny) / r + 1) / 2, x, y));
      }
    }
  }
  const clamp = v => Math.max(0, Math.min(1, v));
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W) {
    const d = (t - at + 48) % 48;
    if (d < 10) star(x, y, r * Math.sin((d + 0.5) / 10 * Math.PI), c);
  }

  function art(t) {
    const cols = [["#ff4d5e", "#ffb0a8"], ["#ff9430", "#ffd08a"], ["#ffe23c", "#fff6ae"], ["#4ddc62", "#b8ffba"], ["#2fd0f0", "#b4f4ff"], ["#3f78f4", "#a8c8ff"], ["#9a4ee8", "#d8b0ff"]];
    const ox = 30, oy = 34;
    for (let k = 0; k < 7; k++) {
      const a0 = -0.86 + k * 0.287, len = 31 + 2 * wave(t, 24, k * 0.9);
      const end = (a, l) => [ox + Math.cos(a) * l * 1.06, oy + Math.sin(a) * l];
      part(() => poly([[ox, oy], end(a0 - 0.1, len), end(a0 + 0.1, len)], H(cols[k][0])), H("#3a2450"));
      for (let j = 0; j < 2; j++) {
        const d = 8 + ((t + k * 5 + j * 12) % 24);
        const p = end(a0, d), q = end(a0, Math.min(len - 2, d + 5));
        if (d < len - 3) line(p[0], p[1], q[0], q[1], H(cols[k][1]), 2);
      }
    }
    part(() => rect(4, 32, 20, 5, vgrad(32, 37, R("#d8e8ff #ffffff #d8e8ff"), 0)), H("#56608a"));
    for (let x = 5; x < 24; x++) if ((x - t + 480) % 8 < 3) rect(x, 33, 1, 3, H("#fff6c0"));
    part(() => poly([[20, 8], [34, 13], [34, 60], [20, 55]], vgrad(8, 60, R("#4a4664 #2c2840 #1c1a2c"), 0.5)));
    line(21, 9, 33, 13, H("#8c86b0")); line(21, 9, 21, 54, H("#6c668c"));
    part(() => poly([[23, 15], [31, 18], [31, 54], [23, 51]], H("#9cc8e0")), H("#100c1c"));
    for (let y = 17; y < 52; y += 1) for (const x of [24, 26, 28, 30]) px(x, y + (x - 24) * 0.37, H(x === 24 ? "#e8fbff" : "#c4e6f4"));
    const s = 16 + (t * 2) % 36;
    for (let i = 0; i < 9; i++) if (s - i * 0.6 + 4 < 52) px(23 + i, s - i * 0.6 + 4 + (i * 0.37), W);
    part(() => { rect(23, 58, 9, 3, H("#56506e")); rect(18, 60, 19, 3, vgrad(60, 63, R("#8c86b0 #4a4664"), 0)); });
    star(30, 34, 4 + 1.6 * wave(t, 16), W, 0);
    twinkle(t, 14, 55, 12, 3);
    twinkle(t, 36, 50, 58, 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return diffraction_grating_star_16bit;
}
]);
