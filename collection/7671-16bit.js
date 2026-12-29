window.pixelBatch("7671-16bit",[
function(){
const food_karelian_rye_pie_16bit = (() => {
  const N = 68, O = 0;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(s) { return s.split(" ").map(h => rgb("#" + h)); }
  const K = rgb("#251728"), W = rgb("#fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (!v || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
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
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }

  const CRUST = ramp("3c1808 602c0c 8c4814 b06820 cc8c34 e4ac54 f4cc80");
  const RICE = ramp("c4a890 e4ccac f8e8c8 fff6e0 fffdf4");
  const YOLK = ramp("b85c00 e08800 fcac08 ffcc20 ffe858 fff8b0");
  const art = (t) => {
    const lens = (cx, cy, A, B, p, x, y) => {
      const u = (x - cx) / A;
      if (Math.abs(u) > 1) return 9;
      return Math.abs(y - cy - u * u * -2) / (B * Math.pow(1 - u * u, p));
    };
    const fill = (cx, cy, A, B, p, fn) => {
      for (let y = cy - B - 4; y <= cy + B + 4; y++) for (let x = cx - A; x <= cx + A; x++) {
        const d = lens(cx, cy, A, B, p, x, y);
        if (d <= 1) px(x, y, (xx, yy) => fn(xx, yy, d));
      }
    };
    part(() => fill(34, 46, 30, 16, 0.62, (x, y) => pick(CRUST, 0.34 - (x - 34) / 120, x, y, 0.6)), K);
    part(() => fill(34, 42, 30, 16, 0.62, (x, y, d) => {
      const a = Math.atan2((y - 42) * 2, x - 34);
      const fold = ((a + Math.PI) * 17 / (Math.PI * 2) + (1 - d) * 1.6) % 1;
      const lit = fold < 0.14 ? -0.3 : fold < 0.34 ? 0.24 : fold < 0.62 ? 0.08 : -0.08;
      return pick(CRUST, 0.62 + lit - (y - 42) / 60 - (x - 34) / 140, x, y, 0.5);
    }), K);
    part(() => fill(34, 41, 21, 9, 0.6, (x, y, d) => pick(RICE, d > 0.82 && y < 41 ? 0.2 : 0.72 - (x - 34) / 80 - (y - 41) / 40, x, y, 0.8)), CRUST[2]);
    for (let i = 0; i < 26; i++) {
      const x = 17 + (i * 13) % 35, y = 36 + (i * 7) % 11;
      if (lens(34, 41, 19, 7, 0.6, x, y) < 0.9) { px(x, y, i % 3 ? RICE[4] : RICE[1]); if (i % 4 === 0) px(x + 1, y, RICE[4]); }
    }
    for (const s of [[18, 41], [49, 38], [44, 46], [26, 47], [52, 42]]) { px(s[0], s[1], CRUST[4]); px(s[0] + 1, s[1], CRUST[3]); }
    const melt = (1 - Math.cos(t / 48 * Math.PI * 2)) / 2;
    part(() => {
      oval(33, 39, 11 + melt * 2, 5, YOLK[2]);
      oval(25 - melt, 41, 4, 2 + melt, YOLK[2]);
      oval(42 + melt * 2, 41 + melt, 4, 2, YOLK[2]);
      oval(36, 43 + melt * 2, 3, 2 + melt, YOLK[2]);
    }, YOLK[0]);
    part(() => poly([[27, 35], [37, 33], [41, 37], [31, 40]], (x, y) => pick(YOLK, 0.9 - (y - 33) / 20, x, y, 0.3)), YOLK[1]);
    path([[27, 37], [31, 41], [40, 38]], YOLK[1]);
    path([[28, 35], [36, 34]], YOLK[5]);
    const g = Math.round(melt * 4);
    path([[26 + g, 42], [29 + g, 43]], YOLK[5]);
    px(24, 40, W); rect(39, 40 + g / 2, 2, 1, W);
    for (const s of [[23, 38], [45, 40], [31, 45], [40, 33], [20, 43]]) { px(s[0], s[1], rgb("#5c8c24")); px(s[0] + 1, s[1] - 1, rgb("#8cbc34")); }
    for (let s = 0; s < 3; s++) {
      const x0 = 20 + s * 13;
      for (let k = 0; k < 22; k++) {
        const m = (k - t / 2 + s * 8 + 48) % 24;
        if (m > 13) continue;
        const x = Math.round(x0 + Math.sin(k * 0.42 - t * Math.PI / 12 + s * 2) * 2.4), y = 30 - k;
        part(() => rect(x, y, k < 15 && m > 2 && m < 11 ? 2 : 1, 1, rgb("#fbf8ff")), rgb("#b0a4cc"));
      }
    }
    star(30, 36, 3 * pulse(t, 20, 24, 27, 32), W, YOLK[1]);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return food_karelian_rye_pie_16bit;
},
function(){
const carnival_strength_bell_16bit = (() => {
  const N = 76, O = 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(s) { return s.split(" ").map(h => rgb("#" + h)); }
  const K = rgb("#251728"), W = rgb("#fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (!v || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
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
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function htube(y0, y1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }

  const RED = ramp("5a0c1e 8c1628 c02430 e8443c ff7458 ffaa88");
  const WHITE = ramp("8d8fb0 b8bcd6 d8dcee f0f2fc ffffff");
  const GOLD = ramp("7a4410 a86818 d49420 f5bf36 ffe066 fff6b8");
  const WOOD = ramp("4a2418 6e3a20 96562c bd7a3c dca056 f2c47a");
  const STEEL = ramp("3c4468 5d6890 8893b6 b4c0dc e4f0ff");
  const art = (t) => {
    const up = t < 13 ? 0 : t < 22 ? 1 - Math.pow(1 - (t - 12) / 10, 2) : t < 27 ? 1 : t < 42 ? 1 - Math.pow((t - 26) / 16, 2) : 0;
    const ring = t >= 21 && t < 37;
    const shake = ring ? [2, 1, -2, -1][t % 4] * (t < 30 ? 1 : 0.5) : 0;
    const swing = t < 5 ? 0 : t < 9 ? -0.25 * (t - 5) / 4 : t < 12 ? -0.25 + 1.25 * (t - 8) / 4 : t < 17 ? 1 : t < 34 ? 1 - (t - 16) / 18 : 0;
    part(() => rect(23, 20, 11, 32, (x, y) => {
      const red = Math.floor((y - 17 + (x - 23) * 0.5) / 6) % 2 === 0;
      const l = Math.max(0, Math.cos(((x - 23) / 10 * 2 - 1 + 0.4) * 1.15));
      return pick(red ? RED : WHITE, red ? 0.2 + l * 0.6 : 0.3 + l * 0.65, x, y, 0.4);
    }));
    rect(28, 21, 1, 31, K);
    for (let y = 24; y < 50; y += 6) rect(30, y, 3, 1, GOLD[2]);
    part(() => rect(21, 18, 15, 3, htube(18, 20, GOLD)));
    const bx = 28 + shake;
    part(() => {
      for (let y = 5; y <= 13; y++) {
        const w = y < 9 ? Math.sqrt(Math.max(0, 1 - Math.pow((9 - y) / 4.5, 2))) * 6 : 6 + Math.pow(Math.max(0, y - 9) / 4, 2) * 4;
        const sx = bx - shake * (13 - y) / 9;
        for (let x = Math.ceil(sx - w); x <= sx + w; x++) px(x, y, tube(sx - 10, sx + 10, GOLD));
      }
    });
    part(() => rect(bx - 10, 13, 21, 2, htube(13, 15, GOLD)));
    part(() => arc(bx - shake, 4, 2, 2, 3.14, 6.28, GOLD[3], 1));
    rect(bx - 8, 11, 17, 1, GOLD[1]);
    part(() => oval(bx - shake * 0.5, 17, 2, 2, ball(bx, 17, 3, 3, GOLD)));
    px(bx - 4, 7, W); rect(bx - 5, 8, 2, 3, W);
    if (ring) {
      const r = 12 + (t % 4);
      for (const s of [-1, 1]) {
        part(() => arc(28, 9, r, r * 0.6, s > 0 ? -0.55 : 2.6, s > 0 ? 0.55 : 3.7, GOLD[4]), GOLD[1]);
        part(() => arc(28, 9, r + 5, r * 0.75, s > 0 ? -0.4 : 2.75, s > 0 ? 0.4 : 3.55, GOLD[5]), GOLD[1]);
      }
    }
    const py = 48 - up * 25;
    part(() => poly([[25, py - 3], [32, py - 3], [34, py], [32, py + 4], [25, py + 4], [23, py]], tube(23, 34, RED)));
    rect(27, py - 1, 3, 3, GOLD[4]); px(27, py - 1, W);
    if (t >= 13 && t < 22) for (const x of [21, 36]) line(x, py + 4, x, py + 10, GOLD[4]);
    part(() => poly([[10, 53], [60, 53], [64, 58], [64, 62], [6, 62], [6, 58]], (x, y) => pick(WOOD, y < 56 ? 0.75 : 0.42 - (x - 6) / 200, x, y, 0.5)));
    path([[11, 54], [58, 54]], WOOD[5]);
    for (const x of [11, 23, 35, 47, 59]) { oval(x, 59, 1, 1, GOLD[3]); }
    part(() => poly([[20, 50], [37, 50], [39, 53], [18, 53]], WOOD[3]));
    const pad = t >= 12 && t < 16 ? 1 : 0;
    part(() => line(34, 52, 42, 51 + pad, STEEL[2], 3));
    part(() => { oval(44, 50 + pad, 5, 2, ball(44, 50 + pad, 6, 3, RED)); rect(39, 50 + pad, 11, 3, RED[1]); });
    oval(43, 49 + pad, 3, 1, RED[4]);
    const pivX = 58, pivY = 51;
    const ang = -1.72 - swing * 1.26;
    const hx = pivX + Math.cos(ang) * 17, hy = pivY + Math.sin(ang) * 17;
    part(() => line(pivX, pivY, hx, hy, WOOD[3], 3));
    path([[pivX - 1, pivY - 1], [hx - 1, hy + 1]], WOOD[5]);
    const ux = Math.cos(ang + Math.PI / 2), uy = Math.sin(ang + Math.PI / 2);
    part(() => line(hx - ux * 5, hy - uy * 5, hx + ux * 5, hy + uy * 5, STEEL[2], 7));
    line(hx - ux * 4 - 1, hy - uy * 4 - 1, hx + ux * 4 - 1, hy + uy * 4 - 1, STEEL[4], 2);
    line(hx - ux, hy - uy, hx + ux, hy + uy, RED[3], 5);
    part(() => oval(pivX, pivY + 1, 3, 3, ball(pivX, pivY + 1, 4, 4, GOLD)));
    if (t >= 12 && t < 16) for (const d of [[36, 43], [44, 39], [52, 45]]) part(() => line(44 + (d[0] - 44) * 0.5, 47 + (d[1] - 47) * 0.5, d[0], d[1], W), GOLD[2]);
    star(bx + 9, 5, 3 * pulse(t, 20, 23, 26, 31), GOLD[5]);
    star(12, 24, 3 * pulse(t, 23, 27, 30, 35), GOLD[4]);
    star(45, 24, 3 * pulse(t, 28, 32, 35, 40), GOLD[4]);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return carnival_strength_bell_16bit;
},
function(){
const electric_towel_rail_16bit = (() => {
  const N = 76, O = 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(s) { return s.split(" ").map(h => rgb("#" + h)); }
  const K = rgb("#251728"), W = rgb("#fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (!v || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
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
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function htube(y0, y1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }

  const CHROME = ramp("2c3456 4c5880 7884ac a8b6d8 d4e4fc ffffff");
  const TOWEL = ramp("a08468 c4a884 e0c8a4 f2e0c0 fcf0d8 fffaf0");
  const art = (t) => {
    const heat = (1 - Math.cos(t / 48 * Math.PI * 4)) / 2;
    const pipe = (x, y) => [rgb("#e88848"), rgb("#ffb068")][heat > 0.7 ? 1 : 0];
    for (const y of [13, 23, 33, 43, 53]) {
      part(() => rect(12, y - 2, 45, 4, htube(y - 2, y + 1, CHROME)));
      rect(16, y + 1, 37, 1, heat > 0.35 ? pipe() : CHROME[1]);
      if (heat > 0.7) rect(16, y, 37, 1, rgb("#ffd8a8"));
    }
    for (const x of [8, 55]) {
      part(() => rect(x, 7, 6, 52, tube(x, x + 5, CHROME, 0.2)));
      rect(x + 1, 9, 1, 48, W);
      if (heat > 0.35) rect(x + 4, 24, 1, 30, pipe());
      part(() => oval(x + 2.5, 7, 3, 2, ball(x + 2.5, 7, 4, 3, CHROME)));
      for (const y of [17, 49]) part(() => oval(x + (x < 30 ? -2 : 7), y, 2, 2, ball(x + (x < 30 ? -2 : 7), y, 3, 3, CHROME)));
      part(() => rect(x, 57, 6, 4, tube(x, x + 5, CHROME)));
    }
    const sw = wave(t, 24);
    const fold = x => Math.sin((x - 19) * 0.5) * 0.14 + Math.sin((x - 19) * 0.21 + 1) * 0.06;
    part(() => rect(21, 19, 27, 7, (x, y) => pick(TOWEL, 0.38, x, y, 0.5)), K);
    part(() => {
      for (let x = 19; x <= 46; x++) {
        const bottom = 45 + Math.round(Math.sin((x - 19) * 0.33 - t / 48 * Math.PI * 4) * 1.2);
        for (let y = 20 + (x < 21 || x > 44 ? 1 : 0); y <= bottom; y++) {
          px(x, y, (xx, yy) => {
            let l = 0.68 + fold(xx) - (xx - 32) / 90 - (yy - 30) / 110;
            if (yy < 24) l += 0.2 - Math.abs(yy - 21) * 0.04;
            if (yy >= 25 && yy <= 26) l -= 0.18;
            return pick(TOWEL, l, xx, yy, 0.7);
          });
        }
        px(x, bottom - 5, rgb("#f09468"));
        px(x, bottom - 4, rgb("#d46c4c"));
        px(x, bottom - 2, rgb("#f09468"));
        if (x % 3 === 0) { px(x, bottom + 1, TOWEL[2]); px(x, bottom + 2, TOWEL[1]); }
      }
    }, K);
    path([[21, 20], [43, 20]], W);
    path([[26, 29], [26, 37]], TOWEL[2]); path([[38, 28], [38, 36]], TOWEL[2]);
    part(() => oval(52, 56, 5, 5, ball(52, 56, 6, 6, CHROME)));
    oval(52, 56, 2, 2, heat > 0.5 ? rgb("#ff7820") : rgb("#b83c14"));
    px(51, 55, rgb("#ffe0a0"));
    for (const h of [[16, 42, 0], [50, 37, 2], [33, 15, 4]]) {
      const top = h[1] < 20;
      for (let k = 0; k < (top ? 11 : 16); k++) {
        if (((k - t / 2 + h[2] * 4 + 48) % 12) > 7) continue;
        const x = h[0] + Math.sin(k * 0.6 - t * Math.PI / 12 + h[2]) * 1.6;
        part(() => px(x, h[1] - k, rgb("#ffd0a0")), rgb("#e06c3c"));
      }
    }
    star(9, 30, 3 * pulse(t, 6, 10, 13, 18));
    star(56, 14, 3 * pulse(t, 30, 34, 37, 42));
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return electric_towel_rail_16bit;
},
function(){
const pocket_abacus_ruler_16bit = (() => {
  const N = 68, O = 0;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(s) { return s.split(" ").map(h => rgb("#" + h)); }
  const K = rgb("#251728"), W = rgb("#fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (!v || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }

  const WOOD = ramp("5c2c14 844620 a86430 c88844 e4ac60 f8d08c ffe8b4");
  const RED = ramp("5a0c1e 8c1628 c02430 e8443c ff7458 ffc0a8");
  const BRASS = ramp("7a4410 b47820 e8b030 ffe070");
  const art = (t) => {
    const sk = x => Math.round((34 - x) * 0.36);
    const slab = (x0, x1, y0, y1, c) => {
      for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) px(x, y + sk(x), c);
    };
    part(() => slab(6, 62, 34, 46, (x, y) => {
      const v = y - sk(x);
      const g = Math.sin(v * 1.5 + Math.sin(x * 0.13) * 2.2) > 0.75 ? -0.13 : 0;
      return pick(WOOD, 0.72 - (v - 34) / 50 - (x - 6) / 300 + g, x, y, 0.5);
    }));
    part(() => slab(6, 62, 47, 50, (x, y) => pick(WOOD, 0.2 - (y - sk(x) - 47) / 20, x, y, 0.5)));
    slab(6, 62, 34, 34, WOOD[6]);
    for (let i = 0; i <= 24; i++) {
      const x = 9 + i * 2.15, len = i % 5 === 0 ? 6 : 3;
      slab(Math.round(x), Math.round(x), 46 - len, 46, WOOD[0]);
    }
    slab(8, 60, 37, 37, WOOD[2]);
    part(() => slab(6, 9, 21, 33, tube(6, 9, WOOD)));
    part(() => slab(59, 62, 21, 33, tube(59, 62, WOOD)));
    part(() => slab(10, 58, 30, 33, (x, y) => pick(WOOD, y - sk(x) === 30 ? 0.3 : 0.55, x, y, 0.4)));
    slab(10, 58, 26, 26, BRASS[1]); slab(10, 58, 25, 25, BRASS[3]);
    part(() => slab(6, 62, 18, 20, (x, y) => pick(WOOD, 0.8 - (y - sk(x) - 18) / 6, x, y, 0.4)));
    const ease = k => k * k;
    const go = (a, b) => t < a ? 0 : t < a + 6 ? ease((t - a) / 6) : t < b ? 1 : t < b + 6 ? 1 - ease((t - b) / 6) : 0;
    const s1 = go(8, 30), s2 = go(11, 34);
    const xs = [13, 19, 25 + s2 * 13, 31 + s1 * 13, 50, 56];
    for (const x0 of xs) {
      const x = Math.round(x0), y = 25.5 + sk(x);
      part(() => oval(x, y, 2.5, 4, ball(x, y, 3.5, 5, RED)));
      rect(x - 2, y, 5, 1, RED[1]);
      px(x - 1, y - 2, RED[5]); px(x - 1, y - 3, W);
    }
    for (const x of [8, 60]) { const y = 19 + sk(x); px(x, y, BRASS[3]); px(x, y + 25, BRASS[3]); px(x + 1, y + 25, BRASS[1]); }
    const clap = (at, x) => {
      const k = t - at;
      if (k < 0 || k > 4) return;
      const y = 14 + sk(x);
      part(() => { line(x, y, x, y - 3 - (k < 2 ? 1 : 0), W); line(x - 3, y + 1, x - 5, y - 2, W); line(x + 3, y + 1, x + 5, y - 2, W); }, BRASS[1]);
    };
    clap(14, 45);
    clap(36, 25);
    for (const [at, x] of [[8, 30], [30, 43]]) {
      const k = t - at;
      if (k >= 1 && k < 6) {
        const d = at < 20 ? -1 : 1;
        for (const o of [-3, 3]) {
          const sx = x + d * 4 + (at < 20 ? k : -k) * 2;
          line(sx, 25 + sk(sx) + o, sx + d * 3, 25 + sk(sx + d * 3) + o, W);
        }
      }
    }
    star(16, 56, 3 * pulse(t, 18, 22, 25, 30), BRASS[3]);
    star(55, 44, 3 * pulse(t, 40, 43, 45, 48), BRASS[3]);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return pocket_abacus_ruler_16bit;
},
function(){
const accordion_wall_peg_rack_16bit = (() => {
  const N = 76, O = 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(s) { return s.split(" ").map(h => rgb("#" + h)); }
  const K = rgb("#251728"), W = rgb("#fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (!v || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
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
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }

  const WOOD = ramp("3c1a0c 5c2c14 7e421e a05c2c c07a3c dc9c54 f4c480");
  const BRASS = ramp("7a4410 b47820 e8b030 ffe070 fff6b8");
  const art = (t) => {
    const e = (1 - Math.cos(t / 48 * Math.PI * 2)) / 2;
    const w = 8 + e * 1.5, h = Math.sqrt(15.5 * 15.5 - w * w);
    const x = i => 34 + (i - 3) * w, y = j => 34 + (j - 1.5) * h;
    const slat = (a, b, tone) => {
      const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
      const nx = -dy / L * 2, ny = dx / L * 2;
      part(() => poly([[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]], (px0, py0) => {
        const s = ((px0 - a[0]) * dx + (py0 - a[1]) * dy) / L;
        const d = ((px0 - a[0]) * -dy + (py0 - a[1]) * dx) / L;
        const grain = Math.sin(d * 2.6 + Math.sin(s * 0.3) * 2) > 0.7 ? -0.14 : 0;
        return pick(WOOD, tone + (dx > 0 === dy > 0 ? 0.1 : -0.1) * 0 - d * (dy > 0 ? -0.07 : 0.07) + grain, px0, py0, 0.4);
      }), K);
    };
    for (const up of [false, true]) {
      for (let i = 0; i < 6; i++) for (let j = 0; j <= 3; j++) {
        if ((i + j) % 2 || (up ? j === 0 : j === 3)) continue;
        slat([x(i), y(j)], [x(i + 1), y(j + (up ? -1 : 1))], up ? 0.66 : 0.44);
      }
    }
    const peg = (cx, cy) => {
      part(() => oval(cx + 1, cy + 2, 3, 3, WOOD[1]), K);
      part(() => oval(cx, cy, 3, 3, ball(cx, cy, 4, 4, WOOD)), K);
      oval(cx - 1, cy - 1, 1, 1, WOOD[6]);
      px(cx - 1, cy - 2, W);
    };
    for (let i = 0; i <= 6; i++) {
      for (let j = 0; j <= 3; j++) {
        if ((i + j) % 2 === 0) peg(Math.round(x(i)), Math.round(y(j)));
      }
    }
    const sw = wave(t, 24) * 1.6;
    const kx = Math.round(x(4)), ky = Math.round(y(2));
    part(() => path([[kx, ky + 1], [kx + sw * 0.5, ky + 6]], BRASS[2]), K);
    part(() => arc(kx + sw, ky + 9, 2.5, 2.5, 0, 6.28, BRASS[3]), K);
    part(() => { rect(kx + sw - 1, ky + 11, 2, 7, BRASS[2]); rect(kx + sw + 1, ky + 14, 2, 1, BRASS[2]); rect(kx + sw + 1, ky + 17, 2, 1, BRASS[2]); }, K);
    px(kx + sw - 1, ky + 8, BRASS[4]);
    star(x(1) + 4, y(0) - 4, 3 * pulse(t, 20, 24, 27, 32), BRASS[4]);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return accordion_wall_peg_rack_16bit;
},
function(){
const bench_power_supply_16bit = (() => {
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

  const CASE = ["#8a8fa8", "#bcc1d4", "#dde1ec", "#f6f8ff"];
  function meter(x, ang) {
    part(() => rect(x, 19, 21, 17, "#4a4d66"));
    rect(x + 2, 21, 17, 13, (i, j) => j < 24 ? "#fffdf0" : "#f4ecd2");
    const cx = x + 10, cy = 33;
    arc(cx, cy, 8, 9, -2.55, -0.6, "#4a4d66");
    arc(cx, cy, 8, 9, -1.05, -0.6, "#e0413c", 2);
    for (let k = 0; k < 5; k++) {
      const a = -2.5 + k * 0.46;
      px(cx + Math.cos(a) * 10, cy + Math.sin(a) * 11, "#6a6d88");
    }
    line(cx, cy, cx + Math.sin(ang) * 10, cy - Math.cos(ang) * 10, "#1b1020");
    rect(cx - 2, cy - 1, 5, 2, K);
    px(cx, cy - 1, "#9aa0b8");
    line(x + 3, 22, x + 6, 22, "#ffffff");
  }
  function knob(x, a) {
    part(() => oval(x, 47, 5, 5, ball(x, 47, 5, 5, ["#2b2f45", "#464c68", "#6b7294", "#a3abc8"])));
    line(x, 47, x + Math.sin(a) * 4, 47 - Math.cos(a) * 4, "#ffffff");
  }
  function terminal(x, ramp) {
    part(() => oval(x, 47, 4, 4, ball(x, 47, 4, 4, ["#8a6a2a", "#c89c3c", "#f2d36a", "#fff3b0"])));
    part(() => oval(x, 47, 2.6, 2.6, ball(x, 47, 2.6, 2.6, ramp)));
    px(x, 47, K);
  }
  function art(t) {
    part(() => { rect(12, 58, 7, 4, "#3c4058"); rect(48, 58, 7, 4, "#3c4058"); });
    part(() => poly([[11, 10], [61, 10], [57, 15], [7, 15]], grad(10, 10, 56, 16, ["#f8faff", "#e6eaf5", "#cfd4e4"])));
    part(() => poly([[57, 15], [61, 10], [61, 52], [57, 57]], "#8a8fa8"));
    part(() => rect(7, 15, 51, 43, grad(7, 15, 40, 70, [CASE[3], CASE[2], CASE[2], CASE[1]], 0.5)));
    for (let k = 0; k < 6; k++) line(20 + k * 6, 12, 23 + k * 6, 12, "#8a8fa8");
    rect(9, 17, 47, 21, "#a6acc4");
    const go = pulse(t, 8, 15, 36, 45);
    const over = t >= 15 && t < 21 ? Math.sin((t - 15) * 1.6) * 0.14 * (21 - t) / 6 : 0;
    const ang = -0.75 + go * 1.3 + over + (go === 0 ? wave(t, 8) * 0.04 : 0);
    meter(11, ang);
    meter(34, ang);
    knob(14, -1.6 + go * 2.6);
    knob(27, -0.8 + go * 1.4);
    terminal(41, ["#7c1424", "#c0242c", "#ee4a3c", "#ff9a80"]);
    terminal(51, ["#0e0c18", "#24222f", "#444257", "#8a879e"]);
    rect(39, 53, 5, 1, "#c0242c"); rect(41, 52, 1, 3, "#c0242c");
    rect(49, 53, 5, 1, "#33303f");
    part(() => rect(10, 54, 7, 2, "#e8483c"));
    const lit = go > 0.95;
    part(() => oval(34, 54, 1.6, 1.2, lit ? "#5cf27a" : "#3a6a50"));
    if (lit) { px(33, 53, "#e8ffe8"); px(34, 51, "#8cffa0"); px(31, 54, "#8cffa0"); px(37, 54, "#8cffa0"); }
    for (let k = 0; k < 3; k++) line(22, 53 + k * 2, 28, 53 + k * 2, "#9298b2");
    star(55, 20, 3 * pulse(t, 17, 20, 24, 29), "#fff6a0");
  }

  return function(frame = 0) {
    main.fill(0); ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bench_power_supply_16bit;
},
function(){
const electromagnetic_rail_roll_16bit = (() => {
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function grad(x0, y0, x1, y1, ramp, d = 0) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }

  const COPPER = ["#7a3416", "#b85a24", "#e8894a", "#ffc48a"];
  function arm(y, ramp) {
    part(() => poly([[14, y], [43, y], [46, y + 3], [46, y + 10], [14, y + 10]], grad(0, y, 0, y + 11, ramp)));
    part(() => rect(39, y + 1, 7, 9, grad(0, y, 0, y + 11, ["#f4f6ff", "#c8cede", "#98a0b8", "#6c7490"])));
    line(16, y + 1, 37, y + 1, ramp[0]);
  }
  function rail(y, x0, x1) {
    part(() => rect(x0, y, x1 - x0, 3, (x, j) => COPPER[j === y ? 3 : j === y + 1 ? 2 : 1]));
  }
  function art(t) {
    const red = ["#ff8a70", "#e83c3c", "#b81c30", "#7c1028"];
    const blue = ["#7ab8ff", "#2c74e0", "#1c4cb0", "#102c74"];
    part(() => {
      poly([[11, 8], [16, 8], [16, 34], [6, 34], [6, 13]], grad(6, 8, 22, 34, ["#ff7a64", "#d8303a", "#a01830"]));
      poly([[6, 34], [16, 34], [16, 61], [11, 61], [6, 56]], grad(6, 34, 22, 60, ["#3c84e8", "#2458c0", "#12348a"]));
    });
    arm(8, red);
    arm(51, blue);
    part(() => { rect(19, 41, 4, 9, "#8a5a34"); rect(55, 38, 6, 6, "#a8713e"); rect(52, 50, 6, 6, "#a8713e"); });
    rail(34, 19, 63);
    rail(47, 15, 59);
    const go = t < 32 ? Math.pow(t / 32, 1.6) : 1 - (t - 32) / 16;
    const eased = t < 32 ? go : go * go * (3 - 2 * go);
    const x = Math.round(23 + 26 * eased);
    const dir = t < 32 ? 1 : -1;
    for (const [y, a] of [[35, 20], [48, 16]]) {
      for (let i = a; i < x + (y === 35 ? 6 : 1); i++) {
        const k = ((i - dir * t * 2) % 8 + 8) % 8;
        if (k < 4) { px(i, y, "#6ee6ff"); px(i, y - 1, k < 2 ? "#ffffff" : "#3aa8ff"); }
      }
    }
    if (t > 6 && t < 32) {
      for (let k = 0; k < 3; k++) {
        const len = 4 + (t + k * 3) % 6;
        part(() => line(x - 4 - len, 38 + k * 4, x - 4, 38 + k * 4, "#bfefff"), "#2c74e0");
      }
    }
    const roll = Math.round(x * 0.9);
    part(() => {
      for (let j = 29; j <= 52; j++) {
        const cx = Math.round(x + 7 - (j - 29) * 0.34);
        for (let i = -2; i <= 3; i++) {
          const c = ["#8a93ac", "#eef2ff", "#ffffff", "#c6cde0", "#98a0ba", "#666e8a"][i + 2];
          px(cx + i, j, ((j + i * 2 - roll * 2) % 9 + 9) % 9 < 2 && i > -1 ? "#7c84a0" : c);
        }
      }
    });
    const spark = (sx, sy, k) => {
      part(() => {
        const d = (t + k) % 3;
        line(sx - 3, sy - 2 + d, sx, sy, "#e8fbff");
        line(sx, sy, sx + 2 + d, sy - 3, "#e8fbff");
        line(sx, sy, sx - 1 + d, sy + 3, "#6ee6ff");
      }, "#1c4cb0");
    };
    spark(x + 6, 34, 0);
    spark(x + 1, 47, 1);
  }

  return function(frame = 0) {
    main.fill(0); ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return electromagnetic_rail_roll_16bit;
},
function(){
const sink_strainer_flower_16bit = (() => {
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
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const SIL = ["#0f6fa8", "#1896cc", "#2fbcea", "#66daf8", "#b8f4ff"];
  function flower(dy, c, sw) {
    for (let k = 0; k < 5; k++) {
      const a = -Math.PI / 2 + k * Math.PI * 2 / 5 + sw;
      oval(34 + Math.cos(a) * 17, 33 + Math.sin(a) * 15.5 + dy, 10.5, 9.5, c);
    }
    oval(34, 33 + dy, 15, 14, c);
  }
  function hole(x, y, r) {
    oval(x, y, r, r * 0.8, "#0a3c68");
    if (r > 1) { line(x - 1, y + 2, x + 1, y + 2, "#d4faff"); px(x, y, "#06243f"); }
    else px(x, y + 1, "#b8f4ff");
  }
  function drop(x, y, s) {
    part(() => {
      oval(x, y, s, s, ball(x, y, s, s, ["#4ccdf2", "#9ce8ff", "#e4fcff"]));
      px(x, y - s - 1, "#9ce8ff");
    }, "#0f6fa8");
    px(x - 1, y - 1, "#ffffff");
  }
  function art(t) {
    part(() => flower(5, "#106496", 0));
    part(() => flower(3, "#157fb4", 0));
    part(() => flower(0, ball(31, 29, 33, 31, SIL, 0.6), 0));
    for (let k = 0; k < 5; k++) {
      const a = -Math.PI / 2 + k * Math.PI * 2 / 5;
      const c = Math.cos(a), s = Math.sin(a);
      hole(34 + c * 22.5, 33 + s * 21, 1.5);
      hole(34 + c * 15.5 - s * 5, 33 + s * 14.5 + c * 5, 1.5);
      hole(34 + c * 15.5 + s * 5, 33 + s * 14.5 - c * 5, 1.5);
      line(34 + Math.cos(a + 0.63) * 9, 33 + Math.sin(a + 0.63) * 8, 34 + Math.cos(a + 0.63) * 18, 33 + Math.sin(a + 0.63) * 16, "#0f5c92", 2);
      arc(34 + c * 17, 33 + s * 15.5, 6.5, 6, a - 1.9, a + 1.9, "#1896cc");
      arc(34 + c * 17, 33 + s * 15.5, 8.5, 7.5, 3.3, 4.6, "#d4faff");
    }
    const sw = wave(t, 24) * 0.3;
    part(() => {
      for (let k = 0; k < 5; k++) {
        const a = Math.PI / 2 + k * Math.PI * 2 / 5 + sw;
        const x = 34 + Math.cos(a) * 6, y = 33 + Math.sin(a) * 5.5;
        oval(x, y, 5, 4.6, ball(x - 1, y - 1, 7, 6.5, ["#2fbcea", "#52d0f4", "#8ce6fc", "#d8fbff"]));
      }
    }, "#0f5c92");
    for (let k = 0; k < 5; k++) {
      const a = Math.PI / 2 + k * Math.PI * 2 / 5 + sw;
      hole(34 + Math.cos(a) * 7, 33 + Math.sin(a) * 6.5, 1);
    }
    part(() => oval(34, 33, 3, 2.6, ball(34, 33, 3, 2.6, ["#1896cc", "#66daf8", "#e4fcff"])), "#0f5c92");
    drop(22, 24 + Math.round(wave(t, 48)), 2);
    drop(47, 40, 2);
    drop(29, 53, 1.4);
    star(21, 22, 4 * pulse(t, 2, 7, 11, 17));
    star(49, 38, 4 * pulse(t, 17, 22, 26, 32));
    star(44, 15, 3 * pulse(t, 31, 36, 40, 46));
  }

  return function(frame = 0) {
    main.fill(0); ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sink_strainer_flower_16bit;
},
function(){
const fx_confetti_star_popper_16bit = (() => {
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

  const HUES = [["#a01830", "#e8343c", "#ff8a78"], ["#1c48a8", "#2c7ce8", "#84c0ff"], ["#b87808", "#ffc820", "#fff08c"], ["#14783c", "#30b858", "#90ee90"]];
  function ribbon(ex, ey, bend, hue, t, ph) {
    const sx = 23, sy = 45, dx = ex - sx, dy = ey - sy;
    const L = Math.sqrt(dx * dx + dy * dy), nx = -dy / L, ny = dx / L;
    const grow = 0.86 + 0.14 * Math.sin((t % 24) / 24 * Math.PI);
    let prev = null;
    part(() => {
      for (let i = 0; i <= 36; i++) {
        const s = i / 36, q = s * grow;
        const w = Math.sin(s * 13 - t * Math.PI / 6 + ph) * 3.2 * Math.min(1, s * 3);
        const b = Math.sin(s * Math.PI) * bend;
        const p = [sx + dx * q + nx * (w + b), sy + dy * q + ny * (w + b)];
        const tw = Math.cos(s * 13 - t * Math.PI / 6 + ph);
        if (prev) line(prev[0], prev[1], p[0], p[1], HUES[hue][tw > 0.4 ? 2 : tw > -0.5 ? 1 : 0], 2);
        prev = p;
      }
    });
  }
  function goldStar(x, y, r, spin) {
    const p = [];
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + k * Math.PI / 5 + spin;
      const d = k % 2 ? r * 0.45 : r;
      p.push([x + Math.cos(a) * d, y + Math.sin(a) * d]);
    }
    part(() => poly(p, ball(x, y, r + 1, r + 1, ["#d88408", "#ffb814", "#ffdc3c", "#fff6a8"])), "#5c2c08");
    px(x - 1, y - 1, "#ffffff");
  }
  function art(t) {
    ribbon(20, 12, -4, 1, t, 0);
    ribbon(37, 11, -3, 0, t, 2.1);
    ribbon(55, 16, 3, 2, t, 4.0);
    ribbon(58, 34, 4, 3, t, 1.1);
    ribbon(54, 52, 5, 0, t, 3.3);
    const bits = [[12, 24, 0], [28, 18, 1], [46, 22, 2], [52, 44, 1], [40, 34, 3], [33, 26, 0], [48, 10, 3], [58, 24, 0], [10, 16, 2], [45, 54, 2], [30, 11, 2], [54, 10, 1]];
    bits.forEach((b, k) => {
      const p = (t + k * 11) % 24;
      const x = b[0] + Math.round(Math.sin((t + k * 7) * Math.PI / 12) * 2);
      const y = b[1] + Math.round(p / 3) - 4;
      const flat = (t + k * 5) % 12;
      part(() => {
        if (flat < 4) rect(x, y, 3, 2, HUES[b[2]][1]);
        else if (flat < 8) { px(x, y + 1, HUES[b[2]][2]); px(x + 1, y, HUES[b[2]][1]); px(x + 2, y - 1, HUES[b[2]][0]); px(x + 1, y + 1, HUES[b[2]][1]); }
        else rect(x, y, 2, 3, HUES[b[2]][2]);
      });
    });
    const stars = [[29, 17, 6], [49, 28, 5], [42, 47, 5]];
    stars.forEach((s, k) => {
      const p = ((t + k * 16 + 24) % 48) / 48;
      const q = 0.3 + 0.7 * (1 - (1 - p) * (1 - p));
      goldStar(23 + (s[0] - 23) * q * 1.15, 45 + (s[1] - 45) * q * 1.12 + p * p * 5, s[2] * Math.min(1, 0.4 + p * 2.5, (1 - p) * 3.5), wave(t, 48, k) * 0.7);
    });
    const kick = t % 24 < 4 ? 1 : 0;
    off(-kick, kick, () => {
      part(() => poly([[7, 60], [17, 37], [31, 51]], (x, y) => {
        const d = (x + (62 - y)) / 2, side = (x - 5) + (y - 62);
        const band = Math.floor(d / 4) % 2;
        const light = side < -5 ? 2 : side < 3 ? 1 : 0;
        return band ? ["#b81c5c", "#ee3c80", "#ff8cb4"][light] : ["#c8ccdc", "#eef0fa", "#ffffff"][light];
      }));
      part(() => line(17, 37, 31, 51, "#ffc820", 4));
      line(18, 38, 30, 50, "#6a3408", 2);
      line(17, 37, 20, 40, "#fff6a8");
      rect(7, 57, 3, 3, "#ffc820");
    });
    const f = pulse(t % 24, -1, 1, 3, 7);
    if (f > 0) {
      star(29, 40, 4 * f, "#fff6a8", "#d86408");
      star(20, 33, 2 * f, "#ffffff", "#d86408");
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
return fx_confetti_star_popper_16bit;
},
function(){
const anteater_long_tongue_16bit = (() => {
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
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const FUR = ["#3c2014", "#5e341e", "#85502c", "#ab7040", "#cc9560"];
  const PINK = ["#b83868", "#e85c8c", "#ff8cb0", "#ffc4d8"];
  function art(t) {
    const ext = pulse(t, 2, 14, 26, 40);
    const curl = t >= 14 ? pulse(t, 14, 24, 32, 42) : 0;
    const lick = t >= 12 && t < 28 ? Math.sin((t - 12) / 8 * Math.PI * 2) : 0;
    const bob = Math.round(wave(t, 48) * 0.8);
    off(0, bob, () => {
      part(() => oval(11, 17, 4, 6, ball(11, 17, 4.5, 6, FUR)));
      oval(11, 18, 1.6, 3, "#d88878");
      part(() => poly([[5, 62 - bob], [5, 28], [8, 22], [14, 19], [21, 20], [27, 24], [34, 28], [42, 33], [47, 36], [47, 40], [42, 41], [33, 38], [26, 38], [23, 43], [25, 52], [27, 62 - bob]], ball(18, 28, 30, 32, FUR, 0.8)));
      poly([[5, 38], [25, 54], [27, 61], [19, 61], [5, 47]], "#f2e4cc");
      poly([[5, 40], [22, 54], [24, 60], [19, 60], [5, 49]], grad(5, 38, 22, 62, ["#4a3440", "#2a1c2c", "#1c1020"]));
      for (let k = 0; k < 9; k++) {
        const x = 8 + (k * 5) % 14, y = 25 + (k * 7) % 14;
        line(x, y, x - 2, y + 2, k % 2 ? "#5e341e" : "#cc9560");
      }
      path([[24, 25], [34, 30], [44, 36]], "#dca878");
      path([[27, 36], [34, 36], [41, 39]], "#5e341e");
      part(() => oval(19, 27, 3, 3.2, "#ffffff"), "#3c2014");
      if (t === 34 || t === 35) {
        rect(16, 24, 7, 4, "#85502c"); line(17, 28, 22, 28, K);
      } else {
        oval(20, 27, 2, 2.4, "#1c1020"); px(19, 26, "#ffffff"); px(21, 29, "#8cb8e8");
      }
      oval(18, 34, 2.5, 1.5, "#e07858");
      part(() => oval(46, 37, 2.6, 2.8, ball(46, 37, 3, 3.2, ["#1c1020", "#3a2630", "#6a4a50"])));
      px(46, 36, "#b89090");
      part(() => {
        let x = 45, y = 41, a = 0.5;
        const L = 8 + 7 * ext;
        for (let s = 0; s < L + 7 * curl; s++) {
          const q = s / L;
          if (q > 0.55) a -= curl * 0.36;
          else a -= 0.025 + lick * 0.012;
          if (q > 0.7) a -= lick * 0.11;
          const step = q > 0.75 ? 1 - curl * 0.35 : 1;
          x += Math.cos(a) * step;
          y += Math.sin(a) * step;
          const r = Math.max(1, 2.1 - q * 1.2);
          oval(x, y, r, r, PINK[2]);
          px(x, y - r, PINK[3]);
          px(x, y + r, PINK[1]);
          if (s % 3 === 0 && q < 0.8) px(x, y, PINK[0]);
        }
      }, "#5c1434");
      line(42, 40, 45, 41, "#2a1420", 2);
    });
    const d = (t % 24) / 4;
    if (t % 24 < 16) part(() => oval(56, 50 + d, 1, 1.6, "#ff8cb0"), "#7c2448");
  }

  return function(frame = 0) {
    main.fill(0); ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return anteater_long_tongue_16bit;
}
]);
