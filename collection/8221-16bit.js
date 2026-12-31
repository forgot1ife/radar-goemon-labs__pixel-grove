window.pixelBatch("8221-16bit",[
function(){
const plush_narwhal_pillow_16bit = (() => {
  const N = 72, O = (N - 72) / 2, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const memo = {};
  let cur = main;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x += O; y += O;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (c) cur[y * N + x] = rgb(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, ang = 0) {
    const a = rx + 0.35, b = ry + 0.35, ca = Math.cos(ang), sa = Math.sin(ang), R = Math.ceil(Math.max(a, b));
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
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
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      p.push([0, 1].map(k => r * r * r * a[k] + 3 * r * r * s * b[k] + 3 * r * s * s * c[k] + s * s * s * d[k]));
    }
    return p;
  }
  // 層ごとに描いて輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    temp.fill(0);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function htube(y0, y1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function lin(x0, y0, x1, y1, ramp, d = 0.8) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c = "#ffe45c", size = 3) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, Math.sin((k + 0.5) / 10 * Math.PI) * size, c);
  }

  const BLUE = ["#4c70b4", "#6c9cd8", "#94c8f0", "#bce4fc", "#e4f8ff"];
  const BELLY = ["#b8b4d4", "#d8d8ec", "#f4f4fc", "#ffffff"];
  const GOLD = ["#8c5408", "#cc8c14", "#fcc42c", "#ffe874", "#fffcd0"];
  function art(t) {
    const hop = Math.abs(wave(t, 48)), y = Math.round(-hop * 5) + 2;
    const squash = hop < 0.35 ? 1 : 0;
    const flap = Math.round(wave(t, 16) * 3);
    oval(32, 64, 21 - hop * 6, 2, "#8c94bc");
    oval(32, 64, 15 - hop * 6, 1, "#6c74a0");
    part(() => {
      path(bez([48, 45 + y], [58, 48 + y], [61, 40 + y], [59, 33 + y]), ball(52, 42 + y, 14, 14, BLUE), 7);
      poly([[59, 36 + y], [52, 30 + y - flap], [50, 23 + y - flap], [57, 25 + y - flap], [60, 30 + y], [62, 23 + y + flap], [67, 22 + y + flap], [66, 30 + y + flap], [62, 36 + y]], ball(58, 28 + y, 13, 12, BLUE));
    }, "#1c2458");
    line(53, 26 + y - flap, 58, 33 + y, BLUE[1]); line(64, 25 + y + flap, 61, 33 + y, BLUE[1]);
    part(() => oval(31, 41 + y + squash, 24 + squash, 19 - squash, ball(31, 41 + y, 27, 23, BLUE, 0.9)), "#1c2458");
    for (let py = 42; py <= 60; py++) {
      for (let x = 7; x <= 55; x++) {
        const u = (x - 31) / (24.3 + squash), v = (py - 41 - squash) / (19.3 - squash);
        const w = (x - 28) / 20, z = (py - 60) / 14;
        if (u * u + v * v < 0.93 && w * w + z * z < 1) px(x, py + y, pick(BELLY, 1.05 - (w + 0.4) * 0.35 - v * 0.45, x, py, 0.8));
      }
    }
    for (let i = 0; i < 17; i++) {
      const w = -1 + i / 8, x = 28 + w * 20, py = 60 - 14 * Math.sqrt(Math.max(0, 1 - w * w));
      if (i % 2 === 0 && x > 10 && x < 49) line(x, py + y, x + 1, py + y, "#6c9cd8");
    }
    const hx = 20, hy = 24 + y + squash;
    part(() => poly([[hx - 4, hy + 1], [hx - 12, hy - 18], [hx + 4, hy - 2]], lin(hx - 10, hy - 2, hx, hy - 10, GOLD)), "#4c2404");
    for (let i = 0; i < 5; i++) {
      const k = i / 5.3 + 0.05;
      const ax = hx - 4 - 8 * k, ay = hy + 1 - 19 * k, bx = hx + 4 - 16 * k, by = hy - 2 - 16 * k;
      line(ax, ay, bx, by - 1, GOLD[1]);
      line(ax + 1, ay - 2, bx - 1, by - 2, GOLD[4]);
    }
    part(() => oval(hx, hy, 5, 2.5, BLUE[3], 0.2), BLUE[1]);
    const blink = t >= 30 && t < 36;
    for (const x of [18, 37]) {
      if (blink) { line(x - 2, 40 + y, x + 2, 40 + y, "#1c2458", 2); }
      else path([[x - 3, 41 + y], [x - 2, 39 + y], [x, 38 + y], [x + 2, 39 + y], [x + 3, 41 + y]], "#1c2458", 2);
    }
    oval(13, 46 + y, 3.5, 2, "#ff9cbc"); oval(43, 46 + y, 3.5, 2, "#ff9cbc");
    px(12, 45 + y, "#ffd0e0"); px(42, 45 + y, "#ffd0e0");
    path([[24, 45 + y], [26, 47 + y], [28, 45 + y], [30, 47 + y], [32, 45 + y]], "#1c2458");
    part(() => oval(46, 53 + y - flap * 0.5, 8, 4, ball(46, 51 + y, 11, 8, BLUE), 0.5 - flap * 0.1), "#1c2458");
    oval(28, 27 + y, 5, 2.5, BLUE[4], -0.25); oval(37, 26 + y, 1, 1, BLUE[4]);
    for (let i = 0; i < 5; i++) px(36 + i * 3, 27 + y + i * i * 0.5, BLUE[1]);
    twinkle(t, 2, 10, 13, "#ffe874", 3);
    twinkle(t, 24, 44, 13, "#ffc0d8", 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return plush_narwhal_pillow_16bit;
},
function(){
const ceramic_koi_relief_tile_16bit = (() => {
  const N = 72, O = (N - 72) / 2, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const memo = {};
  let cur = main;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x += O; y += O;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (c) cur[y * N + x] = rgb(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, ang = 0) {
    const a = rx + 0.35, b = ry + 0.35, ca = Math.cos(ang), sa = Math.sin(ang), R = Math.ceil(Math.max(a, b));
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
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
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      p.push([0, 1].map(k => r * r * r * a[k] + 3 * r * r * s * b[k] + 3 * r * s * s * c[k] + s * s * s * d[k]));
    }
    return p;
  }
  // 層ごとに描いて輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    temp.fill(0);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function htube(y0, y1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function lin(x0, y0, x1, y1, ramp, d = 0.8) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c = "#ffe45c", size = 3) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, Math.sin((k + 0.5) / 10 * Math.PI) * size, c);
  }

  const TILE = ["#0a1444", "#122464", "#1c3888", "#2c54ac", "#5484cc"];
  function koi(cx, cy, a0, t, red) {
    const spine = [], L = [], R = [];
    for (let i = 0; i <= 20; i++) {
      const s = i / 20, a = a0 + s * 2.4;
      const r = 15.5 + Math.sin(t / 48 * TAU * 2 - s * 4) * 1.6 * s;
      spine.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    spine.forEach((p, i) => {
      const q = spine[Math.min(20, i + 1)], o = spine[Math.max(0, i - 1)];
      const dx = q[0] - o[0], dy = q[1] - o[1], d = Math.hypot(dx, dy) || 1;
      const s = i / 20, w = s < 0.3 ? 3 + s * 9 : 5.7 - (s - 0.3) * 6.2;
      L.push([p[0] - dy / d * w, p[1] + dx / d * w]);
      R.push([p[0] + dy / d * w, p[1] - dx / d * w]);
    });
    const body = L.concat(R.slice().reverse());
    const e = spine[20], f = spine[17];
    const tx = e[0] - f[0], ty = e[1] - f[1], d = Math.hypot(tx, ty) || 1, u = tx / d, v = ty / d;
    const fw = Math.sin(t / 48 * TAU * 2 - 4) * 2;
    const fin = ["#c8c4dc", "#e8e4f0", "#ffffff"];
    part(() => {
      poly([[e[0] - u * 2, e[1] - v * 2], [e[0] + u * 9 - v * (6 + fw), e[1] + v * 9 + u * (6 + fw)], [e[0] + u * 4 - v * fw * 0.5, e[1] + v * 4 + u * fw * 0.5], [e[0] + u * 8 + v * (6 - fw), e[1] + v * 8 - u * (6 - fw)]], red ? lin(e[0], e[1], e[0] + u * 9, e[1] + v * 9, ["#d82c24", "#ff6c48", "#ffb08c"]) : lin(e[0], e[1], e[0] + u * 9, e[1] + v * 9, fin.slice().reverse()));
      for (const side of [L, R]) {
        const p = side[7], c = spine[7], nx = p[0] - c[0], ny = p[1] - c[1];
        poly([[p[0] - nx * 0.3, p[1] - ny * 0.3], [p[0] + nx * 0.9 + u * 1, p[1] + ny * 0.9 + v], [spine[11][0] + nx * 0.9, spine[11][1] + ny * 0.9]], red ? "#ff8c6c" : "#e8e4f0");
      }
    }, "#08103c");
    part(() => {
      poly(body, (x, y) => {
        let best = 99, bi = 0;
        for (let i = 0; i <= 20; i += 2) { const m = Math.hypot(x - spine[i][0], y - spine[i][1]); if (m < best) { best = m; bi = i; } }
        const patch = red ? !(bi === 8 || bi === 16) : (bi === 4 || bi === 12 || bi === 14);
        const lit = best < 2 ? 2 : best < 4 ? 1 : 0;
        return (patch ? ["#a81420", "#e43424", "#ff6840"] : fin)[lit];
      });
      oval(spine[1][0], spine[1][1], 4, 4, red ? "#e43424" : "#f4f0f8");
    }, "#08103c");
    for (let i = 6; i <= 17; i += 3) {
      const p = spine[i];
      px(p[0] + 1, p[1] + 1, "#ffc8b0"); px(p[0] - 1, p[1], "#ffc8b0");
    }
    path(spine.slice(5, 15), red ? "#ffb090" : "#ffffff");
    const h = spine[2];
    for (const side of [L, R]) {
      const p = [(side[2][0] * 2 + h[0]) / 3, (side[2][1] * 2 + h[1]) / 3];
      rect(p[0] - 0.5, p[1] - 0.5, 2, 2, "#140c28"); px(p[0] - 0.5, p[1] - 0.5, W);
    }
    px(spine[0][0], spine[0][1], red ? "#ffb090" : "#c8c4dc");
  }
  function art(t) {
    part(() => { rect(6, 8, 60, 56, TILE[1]); rect(8, 6, 56, 60, TILE[1]); });
    poly([[8, 7], [63, 7], [58, 12], [13, 12]], TILE[4]);
    poly([[7, 8], [12, 13], [12, 58], [7, 63]], TILE[3]);
    poly([[64, 8], [59, 13], [59, 58], [64, 63]], TILE[0]);
    poly([[8, 64], [13, 59], [58, 59], [63, 64]], TILE[0]);
    rect(13, 13, 46, 46, ball(36, 36, 36, 36, [TILE[0], TILE[1], TILE[2], TILE[3]], 1));
    line(13, 12, 58, 12, TILE[0]); line(12, 13, 12, 58, TILE[0]);
    const k = (t % 24) / 24;
    for (const r of [6 + k * 3, 24 + k * 2]) {
      for (let q = 0; q < 4; q++) arc(36, 36, r, r, q * TAU / 4 + 0.3, q * TAU / 4 + 1.2, (x, y) => x > 13 && y > 13 && x < 58 && y < 58 ? "#a8d0f4" : null);
    }
    for (const [x, y] of [[18, 18], [54, 54]]) { arc(x, y, 4, 4, 0, TAU, "#d8ecff"); arc(x, y, 2, 2, 0, TAU, "#5484cc"); }
    koi(36, 36, -2.75, t, true);
    koi(36, 36, 0.39, t, false);
    const g = t * 3 - 30;
    for (let y = 8; y < 64; y++) {
      for (let w = 0; w < 3; w++) {
        const x = Math.round(g + (64 - y) * 0.6) + w * (w === 2 ? 2 : 1);
        if (x > 8 && x < 63) {
          const i = y * N + x, base = main[i];
          if (base === rgb(TILE[1]) || base === rgb(TILE[2]) || base === rgb(TILE[0])) px(x, y, TILE[3]);
          else if (base === rgb(TILE[3])) px(x, y, TILE[4]);
          else if (base === rgb("#e43424")) px(x, y, "#ff9c80");
        }
      }
    }
    line(9, 7, 30, 7, "#a8d0f4"); line(7, 9, 7, 24, "#a8d0f4");
    twinkle(t, 6, 14, 10, "#ffffff", 3);
    twinkle(t, 28, 55, 17, "#ffffff", 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ceramic_koi_relief_tile_16bit;
},
function(){
const raw_cochineal_crimson_cake_16bit = (() => {
  const N = 72, O = (N - 72) / 2, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const memo = {};
  let cur = main;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x += O; y += O;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (c) cur[y * N + x] = rgb(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, ang = 0) {
    const a = rx + 0.35, b = ry + 0.35, ca = Math.cos(ang), sa = Math.sin(ang), R = Math.ceil(Math.max(a, b));
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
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
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      p.push([0, 1].map(k => r * r * r * a[k] + 3 * r * r * s * b[k] + 3 * r * s * s * c[k] + s * s * s * d[k]));
    }
    return p;
  }
  // 層ごとに描いて輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    temp.fill(0);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function htube(y0, y1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function lin(x0, y0, x1, y1, ramp, d = 0.8) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c = "#ffe45c", size = 3) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, Math.sin((k + 0.5) / 10 * Math.PI) * size, c);
  }

  const DYE = ["#3a0418", "#640822", "#8c0c2c", "#b41838", "#e0344c", "#ff7478"];
  function grain(cx, cy, rx, ry, seed, n) {
    for (let i = 0; i < n; i++) {
      const a = (i * 137.5 + seed) * Math.PI / 180, r = Math.sqrt((i + 0.5) / n);
      const x = cx + Math.cos(a) * rx * r, y = cy + Math.sin(a) * ry * r;
      px(x, y, DYE[[1, 4, 2, 1, 4][i % 5]]);
      if (i % 7 === 0) px(x + 1, y, DYE[1]);
    }
  }
  function chunk(p, top) {
    part(() => poly(p, lin(p[2][0], p[2][1] + 2, p[0][0], p[0][1] - 4, [DYE[1], DYE[2], DYE[3]])), "#1c0210");
    part(() => poly(top, lin(top[2][0], top[2][1] + 3, top[0][0] - 2, top[0][1] - 2, [DYE[2], DYE[3], DYE[4]])), DYE[0]);
    line(top[0][0], top[0][1], top[1][0], top[1][1], DYE[5]);
  }
  function art(t) {
    part(() => {
      oval(32, 40, 27, 16, tube(4, 62, DYE));
      oval(32, 30, 27, 16, tube(4, 62, DYE));
      rect(5, 30, 55, 11, tube(3, 63, DYE.slice(0, 5)));
    }, "#1c0210");
    grain(32, 44, 24, 9, 40, 70);
    for (const x of [11, 24, 41, 52]) path([[x, 43], [x + 1, 47], [x - 1, 50]], DYE[0]);
    part(() => oval(32, 30, 27, 16, ball(27, 25, 40, 28, DYE.slice(1), 1.2)), DYE[0]);
    arc(32, 30, 26, 15, 3.3, 4.7, DYE[5]);
    arc(32, 30, 26, 15, 0.2, 1.6, DYE[4]);
    arc(32, 30, 18, 10, 0, TAU, DYE[2]);
    arc(32, 31, 18, 10, 0.3, 2.8, DYE[4]);
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6;
      oval(32 + Math.cos(a) * 7, 30 + Math.sin(a) * 4.4, 4, 2.4, DYE[2], Math.atan2(Math.sin(a) * 0.6, Math.cos(a)));
      arc(32 + Math.cos(a) * 7, 31 + Math.sin(a) * 4.4, 3, 1.8, 0.4, 2.7, DYE[4]);
    }
    oval(32, 30, 2.5, 1.8, DYE[4]); px(31, 29, DYE[5]);
    grain(32, 30, 25, 14, 0, 80);
    path([[44, 19], [42, 24], [46, 27], [45, 32], [52, 36]], DYE[0]);
    path([[45, 20], [43, 24], [47, 27], [46, 31]], DYE[4]);
    const gx = Math.round(wave(t, 48) * 5);
    oval(19 + gx, 23, 6, 2.5, DYE[4], -0.4);
    line(17 + gx, 23, 21 + gx, 21, "#ffb4b0", 2); px(18 + gx, 22, W);
    chunk([[46, 52], [53, 46], [64, 50], [65, 59], [55, 64], [47, 60]], [[46, 52], [53, 46], [64, 50], [56, 55]]);
    chunk([[36, 58], [41, 54], [47, 58], [46, 63], [39, 64]], [[36, 58], [41, 54], [47, 58], [42, 60]]);
    chunk([[58, 38], [63, 36], [67, 41], [63, 45], [59, 43]], [[58, 38], [63, 36], [67, 41], [62, 41]]);
    for (const [x, y] of [[9, 60], [14, 63], [19, 59], [26, 62], [31, 64]]) {
      part(() => oval(x, y, 1.5, 1, DYE[3]), DYE[0]);
      px(x - 1, y - 1, DYE[5]);
    }
    for (let i = 0; i < 11; i++) {
      const k = ((t + i * 13) % 48) / 48;
      const x = 12 + (i * 17) % 48 + Math.sin(k * TAU + i) * 2.5, y = 22 - k * 16 + (i % 3) * 3;
      if (k < 0.85) {
        px(x, y, k < 0.5 ? DYE[4] : DYE[5]);
        if (k > 0.15 && k < 0.6) { px(x + 1, y, DYE[3]); px(x, y + 1, DYE[2]); }
      }
    }
    twinkle(t, 10, 17, 24, "#ff9ca0", 3);
    twinkle(t, 32, 55, 49, "#ff9ca0", 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return raw_cochineal_crimson_cake_16bit;
},
function(){
const ancient_greek_lyre_16bit = (() => {
  const N = 72, O = (N - 72) / 2, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const memo = {};
  let cur = main;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x += O; y += O;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (c) cur[y * N + x] = rgb(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, ang = 0) {
    const a = rx + 0.35, b = ry + 0.35, ca = Math.cos(ang), sa = Math.sin(ang), R = Math.ceil(Math.max(a, b));
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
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
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      p.push([0, 1].map(k => r * r * r * a[k] + 3 * r * r * s * b[k] + 3 * r * s * s * c[k] + s * s * s * d[k]));
    }
    return p;
  }
  // 層ごとに描いて輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    temp.fill(0);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function htube(y0, y1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function lin(x0, y0, x1, y1, ramp, d = 0.8) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c = "#ffe45c", size = 3) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, Math.sin((k + 0.5) / 10 * Math.PI) * size, c);
  }

  const IVORY = ["#8c6c50", "#c4a47c", "#ecd4a4", "#fff0cc", "#fffcf0"];
  const SHELL = ["#3c1808", "#6c3010", "#a45418", "#d88828", "#f8bc50"];
  const WOOD = ["#4c2010", "#7c3c1c", "#b0642c", "#dc944c"];
  function arm(s) {
    const X = x => 36 + s * x;
    const p = bez([X(12), 50], [X(29), 38], [X(12), 28], [X(16), 14], 24).concat(bez([X(16), 14], [X(18), 6], [X(25), 5], [X(27), 9], 10).slice(1));
    part(() => {
      for (let i = 1; i < p.length; i++) {
        const w = i < 14 ? 6 : i < 25 ? 5 : 3;
        line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], IVORY[2], w);
      }
    }, "#3c2418");
    path(p.slice(1, 28).map(q => [q[0] - 1, q[1]]), IVORY[4]);
    path(p.slice(2, 24).map(q => [q[0] + 2, q[1]]), IVORY[1]);
    for (let i = 5; i < 23; i += 6) line(p[i][0] - 2, p[i][1], p[i][0] + 1, p[i][1] + 1, IVORY[1]);
  }
  function art(t) {
    arm(-1); arm(1);
    part(() => oval(36, 51, 18, 14, ball(36, 51, 21, 17, SHELL)), "#1c0c08");
    arc(36, 51, 15.5, 11.5, 0, TAU, SHELL[0]);
    const scutes = [[36, 49, 5.5], [26, 50, 4.5], [46, 50, 4.5], [36, 60, 4.5], [27, 59, 3.5], [45, 59, 3.5], [30, 42, 3.5], [42, 42, 3.5]];
    for (const [x, y, r] of scutes) {
      const hex = [];
      for (let i = 0; i < 6; i++) hex.push([x + Math.cos(i * TAU / 6) * r, y + Math.sin(i * TAU / 6) * r * 0.82]);
      poly(hex, ball(x, y, r + 2, r + 1, [SHELL[1], SHELL[2], SHELL[3], SHELL[4]]));
      for (let i = 0; i < 6; i++) line(hex[i][0], hex[i][1], hex[(i + 1) % 6][0], hex[(i + 1) % 6][1], SHELL[0]);
      px(x, y, SHELL[1]); px(x - 1, y - 1, "#ffe090");
    }
    for (let i = 0; i < 20; i++) { const a = i * TAU / 20; px(36 + Math.cos(a) * 17, 51 + Math.sin(a) * 13, "#ffe4a8"); }
    part(() => rect(15, 13, 43, 4, htube(12, 18, WOOD)), "#2c1008");
    line(16, 13, 56, 13, WOOD[3]);
    for (const x of [13, 59]) {
      part(() => oval(x, 15, 3, 3.5, ball(x, 15, 4, 5, ["#8c5408", "#d89c1c", "#ffd848", "#fff8b8"])), "#3c2004");
    }
    part(() => rect(26, 56, 21, 3, htube(55, 60, WOOD)), "#2c1008");
    line(27, 56, 45, 56, WOOD[3]);
    for (let i = 0; i < 7; i++) {
      const x0 = 24 + i * 4, x1 = 28 + i * 2.7;
      const k = (t - i * 5 + 48) % 48;
      const amp = k < 18 ? Math.sin(k * Math.PI / 2 + 0.4) * 2.2 * (1 - k / 18) : 0;
      const lit = k < 12;
      for (let y = 17; y <= 55; y++) {
        const s = (y - 17) / 38;
        const x = x0 + (x1 - x0) * s + amp * Math.sin(s * Math.PI);
        px(x, y, lit ? "#fff4a0" : "#e8ac24");
        px(x + 1, y, lit ? "#e8ac24" : null);
        if (!lit && y % 9 === i % 9) px(x, y, "#fff4a0");
      }
      part(() => rect(x0 - 1, 11, 3, 3, "#d89c1c"), "#3c2004");
      px(x0 - 1, 11, "#fff8b8");
      px(x1, 56, "#fff8b8");
      if (k < 8) spark(x0 + (x1 - x0) * 0.5 + amp, 36 + (i % 3) * 3 - 3, k < 4 ? 2 : 1, "#fff4a0", "#8c5408");
    }
    part(() => { path(bez([14, 18], [8, 28], [14, 34], [10, 42 + Math.round(wave(t, 24))]), "#c8243c", 2); }, "#480818");
    part(() => oval(10, 44 + Math.round(wave(t, 24)), 2, 3, "#e8404c"), "#480818");
    twinkle(t, 14, 62, 27, "#ffe45c", 3);
    twinkle(t, 38, 17, 58, "#ffffff", 2);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ancient_greek_lyre_16bit;
},
function(){
const medical_urine_refractometer_16bit = (() => {
  const N = 76, O = (N - 72) / 2, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const memo = {};
  let cur = main;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x += O; y += O;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (c) cur[y * N + x] = rgb(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, ang = 0) {
    const a = rx + 0.35, b = ry + 0.35, ca = Math.cos(ang), sa = Math.sin(ang), R = Math.ceil(Math.max(a, b));
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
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
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      p.push([0, 1].map(k => r * r * r * a[k] + 3 * r * r * s * b[k] + 3 * r * s * s * c[k] + s * s * s * d[k]));
    }
    return p;
  }
  // 層ごとに描いて輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    temp.fill(0);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function htube(y0, y1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function lin(x0, y0, x1, y1, ramp, d = 0.8) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c = "#ffe45c", size = 3) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, Math.sin((k + 0.5) / 10 * Math.PI) * size, c);
  }

  const BLUE = ["#0c2868", "#1848a8", "#2874dc", "#54a8f8", "#b0e0ff"];
  const STEEL = ["#4c4e6c", "#7c809e", "#b0b8d0", "#dce4f0", "#ffffff"];
  const RUBBER = ["#140e20", "#282038", "#40385a", "#645c80"];
  const A = -0.62, U = [Math.cos(A), Math.sin(A)], V = [-Math.sin(A), Math.cos(A)];
  const P = (s, o) => [34 + U[0] * s + V[0] * o, 41 + U[1] * s + V[1] * o];
  function cyl(s0, s1, r0, r1, ramp, edge = K) {
    part(() => poly([P(s0, -r0), P(s1, -r1), P(s1, r1), P(s0, r0)], (x, y) => {
      const s = (x - 34) * U[0] + (y - 41) * U[1], o = (x - 34) * V[0] + (y - 41) * V[1];
      const r = r0 + (r1 - r0) * Math.max(0, Math.min(1, (s - s0) / (s1 - s0)));
      return pick(ramp, Math.max(0, Math.cos((o / r + 0.4) * 1.15)), x, y, 0.5);
    }), edge);
  }
  function ln(a, b, c, w) { line(a[0], a[1], b[0], b[1], c, w); }
  function art(t) {
    const glow = 0.5 + 0.5 * wave(t, 24);
    cyl(-31, -26, 7, 6.5, RUBBER);
    cyl(-26, -21, 4.5, 4.5, STEEL);
    cyl(-21, -15, 5.5, 5.5, RUBBER);
    cyl(-16, 9, 7, 7, BLUE);
    for (let s = -11; s <= 4; s += 3) ln(P(s, -5), P(s, 5), BLUE[1]);
    for (let s = -10; s <= 5; s += 3) ln(P(s, -4), P(s, 2), BLUE[3]);
    ln(P(-14, -4), P(7, -4), BLUE[4]);
    cyl(9, 13, 8, 8, STEEL);
    ln(P(11, -7), P(11, 7), "#7c809e");
    cyl(13, 20, 6.5, 6.5, STEEL);
    ln(P(-25, -3), P(-22, -3), W); ln(P(14, -3), P(19, -3), W);
    for (const s of [-24, -23]) ln(P(s, -4), P(s, 4), s % 2 ? "#4c4e6c" : "#dce4f0");
    cyl(19, 22, 7.5, 7.5, STEEL);
    const prism = [P(21, -6), P(35, 1), P(35, 7), P(21, 7)];
    part(() => poly(prism, lin(P(22, 8)[0], P(22, 8)[1], P(31, -6)[0], P(31, -6)[1], ["#3c84b8", "#68b8dc", "#a0e0f0", "#e0fcff"])), "#183050");
    ln(P(22, -5), P(34, 1), W); ln(P(23, 4), P(33, 4), "#2c6090"); ln(P(23, 2), P(27, 2), "#e0fcff");
    const lid = [P(21, -9), P(30, -15), P(33, -11), P(24, -6)];
    part(() => poly(lid, lin(lid[0][0], lid[0][1], lid[2][0], lid[2][1], ["#a0d0ec", "#d0f0fc", "#ffffff"])), "#284868");
    ln(lid[0], lid[1], W);
    part(() => oval(P(21, -8)[0], P(21, -8)[1], 2, 2, STEEL[2]), K);
    const d = P(29, -2), r = 1.8 + glow * 0.9;
    part(() => {
      oval(d[0], d[1], r + 0.5, r, ball(d[0], d[1], r + 1, r + 1, ["#1048b0", "#1c84e8", "#54c0ff", "#c8f0ff"]));
    }, "#0c2060");
    px(d[0] - 1, d[1] - 1, W); px(d[0] + 1, d[1] + 1, "#c8f0ff");
    const k = t % 24;
    if (k < 14) {
      const n = k / 14;
      const rays = [["#ff5464", -0.45], ["#ffd83c", -0.1], ["#54e06c", 0.25], ["#a070ff", 0.6]];
      for (const [c, a] of rays) {
        const u = Math.cos(a + 0.35), v = Math.sin(a + 0.35);
        const r0 = 4 + n * 4, r1 = Math.min(13, r0 + 5 * Math.sin(n * Math.PI) + 2);
        part(() => line(d[0] + u * r0, d[1] + v * r0, d[0] + u * r1, d[1] + v * r1, c), "#38285c");
      }
    }
    part(() => oval(P(-2, 0)[0], P(-2, 0)[1], 3, 3, ball(P(-2, 0)[0], P(-2, 0)[1], 4, 4, STEEL)), "#0c2868");
    line(P(-2, 0)[0] - 1, P(-2, 0)[1], P(-2, 0)[0] + 1, P(-2, 0)[1], "#2874dc");
    line(P(-2, 0)[0], P(-2, 0)[1] - 1, P(-2, 0)[0], P(-2, 0)[1] + 1, "#2874dc");
    spark(d[0] - 2, d[1] - 7, glow * 3, "#b0e8ff");
    twinkle(t, 30, P(12, -6)[0], P(12, -6)[1], "#ffffff", 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return medical_urine_refractometer_16bit;
},
function(){
const web_keyboard_macro_key_16bit = (() => {
  const N = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const late = [];
  const cache = new Map();
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  let cur = main;

  function col(h) {
    let v = cache.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      cache.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x > N - 5 || y > N - 5) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[(y + 2) * N + x + 2] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x) + 2; y = Math.round(y) + 2;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.48 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function roll(y0, y1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 0.9) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 別の層へ描いてから輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp; draw(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) cur[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) cur[i] = e;
      }
    }
  }
  function outline() {
    temp.set(main);
    const e = col(K);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  function after(fn) { late.push(fn); }
  function spark(x, y, r, c = "#ffe66d", edge = K) {
    if (r < 1) return;
    x = Math.round(x) + 2; y = Math.round(y) + 2;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) === r ? c : W;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  // t が at から8コマの間だけ光る
  function twinkle(t, at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][k], c, edge);
  }
  function rot(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }

  // 光る歯車キーが連鎖を押すマクロ設定UI　12fps・48コマ
  function art(t) {
    const k = t % 16;
    const d = [1, 3, 4, 4, 3, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0][k];
    const PLATE = ["#2c3150", "#414a70", "#5a6690", "#7d8ab5"];
    const SIDE = ["#77789f", "#9a9cc2", "#bfc2dd"];
    const TOP = ["#c9cde6", "#e2e5f4", "#f4f5fd", "#ffffff"];
    part(() => {
      poly([[9, 47], [43, 47], [48, 53], [48, 60], [45, 63], [8, 63], [5, 60], [5, 53]], vgrad(47, 63, PLATE.slice().reverse()));
      rect(7, 53, 40, 1, "#a9b6dc");
    });
    rect(11, 58, 6, 2, k < 6 ? "#6ff4ff" : "#2a7590");
    rect(20, 58, 3, 2, "#1d2140"); rect(25, 58, 3, 2, "#1d2140"); rect(30, 58, 3, 2, "#1d2140");
    part(() => {
      poly([[11, 14 + d], [42, 14 + d], [46, 18 + d], [48, 49 + d], [44, 53 + d], [9, 53 + d], [5, 49 + d], [7, 18 + d]], tube(5, 49, SIDE));
      path([[9, 46 + d], [6, 50 + d]], "#d8dbf0");
      path([[43, 46 + d], [47, 50 + d]], "#66678c");
    });
    part(() => {
      poly([[13, 14 + d], [40, 14 + d], [43, 17 + d], [44, 43 + d], [41, 46 + d], [12, 46 + d], [9, 43 + d], [10, 17 + d]], (x, y) => pick(TOP, 1.05 - ((x - 9) * 0.35 + (y - 14 - d)) / 48, x, y));
    }, "#8d8fb8");
    path([[13, 16 + d], [30, 16 + d]], W);
    path([[12, 18 + d], [12, 36 + d]], W);
    const cx = 26.5, cy = 30 + d, a = t / 48 * TAU;
    const gear = (ox, oy, shade) => {
      for (let y = -13; y <= 13; y++) for (let x = -13; x <= 13; x++) {
        const r = Math.hypot(x, y), th = Math.atan2(y, x) - a;
        const R = Math.cos(th * 8) > 0 ? 12 : 9.2;
        if (r <= R && r > 3.6) px(cx + x + ox, cy + y + oy, shade);
      }
    };
    gear(1, 1.5, "#b4b9d8");
    part(() => gear(0, 0, ball(cx, cy, 14, 14, ["#1e3f9e", "#2c62c8", "#3f8bee", "#6fc0ff"])), "#16235c");
    arc(cx, cy, 6.5, 6.5, 0, TAU, "#1e3f9e");
    arc(cx, cy, 5.5, 5.5, 3.3, 4.6, "#bfe6ff");
    for (let i = 0; i < 3; i++) {
      const x = 51 + i * 5, on = k >= 3 + i * 3 && k < 8 + i * 3;
      part(() => poly([[x, 25 + d * 0], [x + 1, 25], [x + 5, 30], [x + 1, 35], [x, 35], [x + 2, 30]], on ? "#8ffcff" : "#4a5f96"), on ? "#1c6f9a" : K);
      part(() => oval(x + 2, 42, 1.5, 1.5, on ? "#eaffff" : "#38497a"), on ? "#1c6f9a" : K);
    }
    if (k >= 3 && k < 12) {
      const x = 52 + (k - 3) * 1.5;
      after(() => spark(x, 19 + ((k >> 1) & 1), k % 3 === 0 ? 3 : 2, "#6ff4ff"));
    }
    if (k >= 1 && k < 5) after(() => {
      line(5, 12, 7, 14, "#6fc0ff"); line(24, 9, 24, 11 + (k > 2 ? 1 : 0), "#6fc0ff"); line(46, 12, 44, 14, "#6fc0ff");
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); late.length = 0; cur = main;
    art(t);
    outline();
    for (const f of late) f();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return web_keyboard_macro_key_16bit;
},
function(){
const animal_spectacled_bear_16bit = (() => {
  const N = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const late = [];
  const cache = new Map();
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  let cur = main;

  function col(h) {
    let v = cache.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      cache.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x > N - 5 || y > N - 5) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[(y + 2) * N + x + 2] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x) + 2; y = Math.round(y) + 2;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.48 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function roll(y0, y1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 0.9) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 別の層へ描いてから輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp; draw(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) cur[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) cur[i] = e;
      }
    }
  }
  function outline() {
    temp.set(main);
    const e = col(K);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  function after(fn) { late.push(fn); }
  function spark(x, y, r, c = "#ffe66d", edge = K) {
    if (r < 1) return;
    x = Math.round(x) + 2; y = Math.round(y) + 2;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) === r ? c : W;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  // t が at から8コマの間だけ光る
  function twinkle(t, at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][k], c, edge);
  }
  function rot(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }

  // 目の周りにクリーム色の眼鏡模様の熊　12fps・48コマ
  function art(t) {
    const a = wave(t, 48) * 0.13;
    const R = (x, y) => rot(x, y, a, 36, 44);
    const FUR = ["#17111f", "#241c30", "#362c48", "#514666", "#7a7096"];
    const CREAM = ["#c99a66", "#e8c48e", "#f8e2b4", "#fff4d8"];
    const blink = t === 20 || t === 21 || t === 44;
    const pawL = Math.max(0, wave(t, 16)), pawR = Math.max(0, -wave(t, 16));
    part(() => oval(36, 52, 21, 13, ball(36, 50, 23, 16, FUR)));
    for (const s of [-1, 1]) part(() => oval(36 + s * 15, 60, 8, 5, ball(36 + s * 15, 59, 9, 6, FUR)));
    part(() => poly([[27, 46], [45, 46], [41, 53], [38, 58], [36, 54], [34, 58], [31, 53]], vgrad(46, 58, CREAM.slice().reverse())), null);
    for (const s of [-1, 1]) {
      const e = R(36 + s * 17, 13);
      part(() => oval(e[0], e[1], 7, 7, ball(e[0], e[1], 8, 8, FUR)));
      oval(e[0], e[1] + 1, 3, 3, ball(e[0], e[1] + 1, 4, 4, ["#4a2c38", "#77485a", "#a86c74"]));
    }
    const h = R(36, 28);
    part(() => {
      oval(h[0], h[1], 21, 18, ball(h[0], h[1], 23, 20, FUR));
      const l = R(19, 37), r = R(53, 37);
      poly([R(17, 30), [l[0] - 4, l[1] + 2], R(20, 37), R(22, 42)], FUR[1]);
      poly([R(55, 30), [r[0] + 4, r[1] + 2], R(52, 37), R(50, 42)], FUR[1]);
    });
    for (const p of [[29, 13], [32, 11], [35, 12], [24, 17], [20, 22]]) {
      const q = R(p[0], p[1]); line(q[0], q[1], q[0] + 2, q[1] - 1, FUR[4]);
    }
    for (const s of [-1, 1]) {
      const e = R(36 + s * 9.5, 27);
      part(() => oval(e[0], e[1], 8, 7.5, ball(e[0], e[1] - 1, 11, 11, CREAM)), "#8a5f48");
      oval(e[0], e[1], 4.6, 4.4, ball(e[0], e[1], 7, 7, FUR.slice(0, 4)));
      if (blink) {
        line(e[0] - 3, e[1], e[0], e[1] + 1, "#f8e2b4"); line(e[0], e[1] + 1, e[0] + 3, e[1], "#f8e2b4");
      } else {
        oval(e[0], e[1], 2.6, 3, "#0d0812");
        rect(e[0] - 2, e[1] - 2, 2, 2, W); px(e[0] + 1, e[1] + 1, "#b08a70");
      }
    }
    const br = R(36, 25);
    oval(br[0], br[1], 2, 1.4, CREAM[2]);
    const m = R(36, 37);
    part(() => oval(m[0], m[1], 9.5, 7, ball(m[0], m[1] - 1, 11, 9, CREAM)), "#8a5f48");
    const n = R(36, 34);
    part(() => oval(n[0], n[1], 4, 2.6, "#1a1020"), null);
    rect(n[0] - 2, n[1] - 2, 2, 1, "#8a809c");
    const u = R(36, 39), ul = R(32, 40), ur = R(40, 40), lo = R(36, 37);
    line(lo[0], lo[1], u[0], u[1], "#6a3c38");
    path([ul, [(ul[0] + u[0]) / 2, u[1] + 1], u, [(ur[0] + u[0]) / 2, u[1] + 1], ur], "#6a3c38");
    for (const s of [-1, 1]) {
      const q = R(36 + s * 15, 36);
      rect(q[0] - 1, q[1], 3, 2, "#c4587a");
    }
    for (const [s, lift] of [[-1, pawL], [1, pawR]]) {
      const x = 36 + s * (13 + lift * 3), y = 54 - lift * 9;
      part(() => {
        poly([[36 + s * 20, 47], [36 + s * 13, 46], [x - s * 4, y + 3], [x + s * 5, y]], FUR[2]);
        oval(x, y, 6.5, 6, ball(x, y, 8, 8, FUR));
      });
      oval(x, y + 1.5, 2.8, 2.2, ball(x, y + 1, 4, 3, ["#8c5a64", "#b98088", "#e0a8a8"]));
      for (const i of [-3, 0, 3]) rect(x + i - 0.5, y - 3 - (i === 0 ? 1 : 0), 2, 2, "#c99a9c");
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); late.length = 0; cur = main;
    art(t);
    outline();
    for (const f of late) f();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return animal_spectacled_bear_16bit;
},
function(){
const food_sticky_toffee_pudding_16bit = (() => {
  const N = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const late = [];
  const cache = new Map();
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  let cur = main;

  function col(h) {
    let v = cache.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      cache.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x > N - 5 || y > N - 5) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[(y + 2) * N + x + 2] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x) + 2; y = Math.round(y) + 2;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.48 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function roll(y0, y1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 0.9) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 別の層へ描いてから輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp; draw(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) cur[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) cur[i] = e;
      }
    }
  }
  function outline() {
    temp.set(main);
    const e = col(K);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  function after(fn) { late.push(fn); }
  function spark(x, y, r, c = "#ffe66d", edge = K) {
    if (r < 1) return;
    x = Math.round(x) + 2; y = Math.round(y) + 2;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) === r ? c : W;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  // t が at から8コマの間だけ光る
  function twinkle(t, at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][k], c, edge);
  }
  function rot(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }

  // 黒糖ソースがとろりと掛かる英国プディング　12fps・48コマ
  function art(t) {
    const CAKE = ["#2e130e", "#47200f", "#673016", "#85431f", "#a35a2b"];
    const SAUCE = ["#8a3608", "#b4560c", "#dc8014", "#f7a82c", "#ffd36a"];
    const CREAM = ["#c4b2c4", "#e4d8da", "#f7f0e8", "#fffdf6"];
    part(() => {
      oval(36, 55, 30, 9, vgrad(46, 64, ["#f6f8ff", "#e4e9fa", "#bcc5e6"]));
    });
    arc(36, 55, 26, 7, 0, TAU, "#4a7fd0");
    arc(36, 55, 24, 6, 0.2, 2.9, "#c4cdec");
    part(() => {
      oval(36, 54, 22, 5.5, SAUCE[1]);
      oval(52, 57, 6, 3, SAUCE[1]);
    }, "#5a2006");
    oval(36, 53, 20, 4, SAUCE[2]);
    part(() => {
      poly([[17, 32], [55, 32], [53, 52], [19, 52]], tube(17, 55, CAKE));
      oval(36, 52, 17, 4, tube(17, 55, CAKE));
    });
    for (let i = 0; i < 46; i++) {
      const x = 20 + (i * 13) % 32, y = 38 + (i * 7) % 17;
      px(x, y, i % 3 ? "#2e130e" : "#b56c36");
      if (i % 4 === 0) px(x + 1, y, "#2e130e");
    }
    const g = wave(t, 48);
    const edge = x => 33 + 6 * Math.sqrt(Math.max(0, 1 - ((x - 36) / 20.5) ** 2));
    part(() => {
      oval(36, 32, 20, 7.5, ball(33, 31, 26, 13, SAUCE));
      const drips = [[20, 9, 0], [28, 4, 2], [34, 13, 4], [44, 7, 1], [52, 11, 3]];
      const low = [];
      for (let x = 17; x <= 55; x++) {
        let d = 2 + Math.round(Math.sin(x * 0.7) * 1);
        for (const [dx, len, ph] of drips) {
          const l = len + wave(t, 48, ph) * 1.4, u = Math.abs(x - dx);
          if (u <= 2) d = Math.max(d, l - (u === 2 ? 2.2 : u * 0.5));
          else if (u <= 4) d = Math.max(d, 4.5 - u * 0.7);
        }
        low.push([x, edge(x) + d]);
      }
      for (const [x, y] of low) for (let j = 32; j <= y; j++) px(x, j, j > y - 2 ? SAUCE[1] : j > 40 ? SAUCE[2] : SAUCE[3]);
    }, "#5a2006");
    arc(36, 32, 18, 6, 0.3, 2.8, SAUCE[1]);
    arc(36, 32, 16, 5, 2.4 + g * 0.4, 3.8 + g * 0.4, "#ffe29a");
    for (const [x, len, ph] of [[20, 9, 0], [34, 13, 4], [52, 11, 3], [44, 7, 1]]) {
      const b = edge(x) + len + wave(t, 48, ph) * 1.4;
      line(x - 1, edge(x) + 1, x - 1, b - 4, SAUCE[4]);
      px(x - 1, b - 2, W);
    }
    const sh = 14 + t * 0.9;
    for (let y = 27; y < 39; y++) {
      const x = sh - (y - 27) * 0.7;
      if (x > 19 && x < 53) { px(x, y, "#fff0b8"); px(x + 1, y, SAUCE[4]); }
    }
    part(() => {
      oval(36, 29, 12, 4.5, ball(34, 28, 14, 8, CREAM));
      oval(36, 25, 9, 4, ball(34, 24, 11, 6, CREAM));
      oval(37, 21, 5.5, 3.5, ball(36, 20, 7, 5, CREAM));
      poly([[35, 19], [39, 19], [41, 14], [38, 16]], CREAM[2]);
    }, "#7a4a48");
    path([[29, 27], [34, 29], [41, 28]], CREAM[0]);
    path([[31, 23], [36, 24], [42, 23]], CREAM[0]);
    part(() => { oval(45, 26, 3, 2, "#3e8c4a"); oval(48, 23, 2, 3, "#62b85c"); }, "#1e4428");
    after(() => {
      for (const [x, ph, h] of [[17, 0, 16], [55, 17, 16], [50, 32, 12]]) {
        const k = (t + ph) % 48;
        const y = 26 - k / 48 * h, len = k < 8 ? k : k > 36 ? 48 - k : 8;
        if (len < 2) continue;
        part(() => {
          for (let i = 0; i < len; i++) rect(x + wave(i + k, 12) * 2, y - i, 2, 1, "#ffffff");
        }, "#a9a2c4");
      }
      twinkle(t, 6, 27, 33, "#ffe29a", "#8a3608");
      twinkle(t, 30, 49, 36, "#ffe29a", "#8a3608");
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); late.length = 0; cur = main;
    art(t);
    outline();
    for (const f of late) f();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return food_sticky_toffee_pudding_16bit;
},
function(){
const ui_mount_saddle_stamina_16bit = (() => {
  const N = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const late = [];
  const cache = new Map();
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  let cur = main;

  function col(h) {
    let v = cache.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      cache.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x > N - 5 || y > N - 5) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[(y + 2) * N + x + 2] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x) + 2; y = Math.round(y) + 2;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.48 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function roll(y0, y1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 0.9) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 別の層へ描いてから輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp; draw(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) cur[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) cur[i] = e;
      }
    }
  }
  function outline() {
    temp.set(main);
    const e = col(K);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  function after(fn) { late.push(fn); }
  function spark(x, y, r, c = "#ffe66d", edge = K) {
    if (r < 1) return;
    x = Math.round(x) + 2; y = Math.round(y) + 2;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) === r ? c : W;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  // t が at から8コマの間だけ光る
  function twinkle(t, at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][k], c, edge);
  }
  function rot(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }

  // 蹄鉄と青い拍車帯の騎乗走力UI　12fps・48コマ
  function art(t) {
    const GOLD = ["#8a4a12", "#bd7a18", "#eab02c", "#ffd95c", "#fff4b0"];
    const BLUE = ["#173064", "#21488e", "#2f68b8", "#4a92d8"];
    const bob = Math.round(wave(t, 48));
    part(() => {
      poly([[5, 24 + bob], [66, 24 + bob], [62, 30 + bob], [66, 37 + bob], [5, 37 + bob], [9, 30 + bob]], vgrad(24 + bob, 37 + bob, BLUE.slice().reverse()));
    });
    for (let x = 11; x < 62; x += 4) { rect(x, 26 + bob, 2, 1, "#a8dcff"); rect(x, 35 + bob, 2, 1, "#a8dcff"); }
    for (const x of [13, 59]) {
      part(() => {
        for (let i = 0; i < 8; i++) {
          const a = i / 8 * TAU + t / 48 * TAU * (x < 36 ? 1 : -1);
          line(x, 31 + bob, x + Math.cos(a) * 5, 31 + bob + Math.sin(a) * 5, GOLD[2]);
        }
        oval(x, 31 + bob, 2.4, 2.4, ball(x, 31 + bob, 3, 3, GOLD));
      });
      px(x, 31 + bob, K);
    }
    const shoe = (x, y) => {
      const dx = x - 36, dy = y - (23 + bob);
      const outer = dy <= 0 ? Math.hypot(dx, dy * 1.05) <= 17.5 : Math.abs(dx) <= 17.5 - dy * 0.22 && dy <= 17;
      const inner = dy <= 0 ? Math.hypot(dx, dy) <= 9 : Math.abs(dx) <= 9 - dy * 0.12;
      return outer && !inner;
    };
    part(() => {
      for (let y = 2; y < 46; y++) for (let x = 16; x < 57; x++) if (shoe(x, y)) {
        const dx = x - 36, dy = y - (23 + bob);
        const r = dy <= 0 ? Math.hypot(dx, dy) : Math.abs(dx);
        const l = 0.55 - (dx * 0.018) - (dy * 0.011) + (r > 11 && r < 15 ? 0.2 : r >= 15 ? -0.2 : 0.02);
        px(x, y, pick(GOLD, l, x, y));
      }
      rect(19, 39 + bob, 10, 3, GOLD[1]); rect(44, 39 + bob, 10, 3, GOLD[1]);
    });
    for (const [x, y] of [[23, 33], [22, 24], [26, 14], [36, 10], [46, 14], [50, 24], [49, 33]]) {
      rect(x - 1, y + bob - 1, 2, 3, "#5a2c08"); px(x + 1, y + bob + 2, GOLD[4]);
    }
    const s = t - 2;
    if (s >= 0 && s < 20) {
      for (let y = 4; y < 46; y++) {
        const x = Math.round(14 + s * 3 - (y - 4) * 0.5);
        for (let i = 0; i < 3; i++) if (shoe(x + i, y)) px(x + i, y, W);
      }
    }
    for (let i = 0; i < 3; i++) {
      const x = 5 + i * 21;
      const fill = t >= 44 ? (48 - t) / 4 : Math.max(0, Math.min(1, (t - 4 - i * 11) / 9));
      const full = fill >= 1 && t < 44;
      part(() => poly([[x + 4, 48], [x + 20, 48], [x + 16, 62], [x, 62]], "#3a3f66"));
      part(() => poly([[x + 5, 50], [x + 17, 50], [x + 15, 60], [x + 3, 60]], (px1, py) => {
        const u = (px1 - x - 3 + (py - 50) * 0.3) / 14;
        if (u > fill) return py < 52 ? "#10142c" : "#1b2244";
        if (full && ((px1 + py - t * 2) % 16 + 16) % 16 < 3) return "#e8ffff";
        return py < 52 ? "#b8fbff" : py < 56 ? "#46e0f4" : py < 58 ? "#22b4e0" : "#1680b8";
      }), "#0c0e22");
      if (fill > 0.05 && fill < 1 && t < 44) after(() => spark(x + 6 + fill * 11, 55, 3, "#8ffcff"));
    }
    after(() => {
      twinkle(t, 6, 25, 12 + bob);
      twinkle(t, 24, 53, 18 + bob);
      twinkle(t, 36, 17, 8, "#8ffcff");
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); late.length = 0; cur = main;
    art(t);
    outline();
    for (const f of late) f();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_mount_saddle_stamina_16bit;
},
function(){
const arctic_aerosani_sled_16bit = (() => {
  const N = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const late = [];
  const cache = new Map();
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  let cur = main;

  function col(h) {
    let v = cache.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      cache.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x > N - 5 || y > N - 5) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[(y + 2) * N + x + 2] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x) + 2; y = Math.round(y) + 2;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.48 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function roll(y0, y1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 0.9) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 別の層へ描いてから輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp; draw(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) cur[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) cur[i] = e;
      }
    }
  }
  function outline() {
    temp.set(main);
    const e = col(K);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  function after(fn) { late.push(fn); }
  function spark(x, y, r, c = "#ffe66d", edge = K) {
    if (r < 1) return;
    x = Math.round(x) + 2; y = Math.round(y) + 2;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) === r ? c : W;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  // t が at から8コマの間だけ光る
  function twinkle(t, at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][k], c, edge);
  }
  function rot(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }

  // 後部プロペラで雪原を駆ける雪上そり　12fps・48コマ
  function art(t) {
    const RED = ["#6e0e22", "#9c1a28", "#cc2c2c", "#ee5238", "#ff8a62"];
    const WOOD = ["#5a2c14", "#8c4a1e", "#bd7430", "#e4a454"];
    const SKI = ["#8d9ac4", "#c4d2ee", "#eef4ff", "#ffffff"];
    const j = [0, 0, -1, -1][t % 4];
    const ski = (x0, x1, y, ramp) => part(() => {
      poly([[x0, y], [x1 - 4, y], [x1, y - 4], [x1 + 1, y - 3], [x1 - 2, y + 4], [x0 + 2, y + 4]], vgrad(y - 2, y + 5, ramp.slice().reverse()));
    });
    ski(29, 55, 52, SKI.slice(0, 3));
    for (const [x, y] of [[42, 46], [24, 48], [55, 48]]) part(() => {
      line(x, y + j, x - 2, x === 42 ? 52 : 58, "#565c7c", 2);
      line(x + 4, y + j, x + 1, x === 42 ? 52 : 58, "#7e86a8", 2);
    });
    ski(15, 36, 57, SKI);
    ski(44, 65, 58, SKI);
    const th = t / 48 * TAU * 8 + 0.4;
    part(() => rect(17, 33 + j, 9, 7, tube(17, 26, ["#4a4e6a", "#6e7494", "#a4acc8"])));
    part(() => {
      poly([[22, 33 + j], [30, 28 + j], [40, 28 + j], [44, 20 + j], [54, 20 + j], [58, 31 + j], [64, 36 + j], [67, 43 + j], [63, 49 + j], [56, 51 + j], [26, 51 + j], [21, 46 + j]],
        vgrad(20 + j, 52 + j, [RED[4], RED[3], RED[2], RED[2], RED[1], RED[0]]));
    });
    path([[24, 41 + j], [65, 41 + j]], "#fff1d0", 2);
    path([[24, 44 + j], [64, 44 + j]], "#7e1222");
    path([[31, 30 + j], [40, 30 + j]], "#ffc0a0");
    for (let x = 26; x < 62; x += 6) px(x, 48 + j, "#ff9a78");
    part(() => poly([[45, 23 + j], [52, 23 + j], [56, 32 + j], [56, 37 + j], [45, 37 + j]], vgrad(23 + j, 37 + j, ["#e4fbff", "#9ce0f8", "#56a8e0", "#3876bc"])), "#4a1020");
    path([[47, 26 + j], [47, 29 + j]], W); line(49, 25 + j, 53, 32 + j, "#e4fbff");
    part(() => oval(36, 35 + j, 5, 4, vgrad(31 + j, 40 + j, ["#c8f2ff", "#66b8e8", "#3876bc"])), "#c9cfe6");
    px(34, 33 + j, W); px(35, 33 + j, W);
    part(() => oval(62, 45 + j, 2, 2, ball(62, 45 + j, 3, 3, ["#c88a20", "#ffd040", "#fff6b0"])));
    path([[30, 28 + j], [32, 22 + j], [38, 21 + j]], "#8a90b0", 1);
    part(() => poly([[32, 17 + j], [42, 19 + j], [32, 23 + j]], wave(t, 8) > 0 ? "#ffd040" : "#f0b020"));
    const len = 19 * (0.6 + 0.4 * Math.abs(Math.cos(th)));
    const flip = Math.cos(th) >= 0 ? 1 : -1;
    const hx = 14, hy = 36 + j;
    for (const s of [-1, 1]) part(() => {
      const w = 3.4 + Math.abs(Math.sin(th)) * 1.6;
      poly([[hx - 1, hy], [hx - w - 1.5, hy + s * len * 0.55], [hx - w * 0.6, hy + s * len], [hx + w * 0.8, hy + s * len], [hx + w + 0.5, hy + s * len * 0.6], [hx + 1, hy]], tube(hx - 5, hx + 5, WOOD));
      line(hx - 1, hy + s * 3, hx + flip * s, hy + s * (len - 2), WOOD[3]);
      rect(hx - 2, hy + s * (len - 1) - 1, 5, 2, "#e8e0d0");
    });
    part(() => oval(hx, hy, 3, 3, ball(hx, hy, 4, 4, ["#5c6488", "#98a0c0", "#e8ecff"])));
    after(() => {
      arc(hx, hy, 8, 19, 2.2 + (t % 4) * 0.25, 2.8 + (t % 4) * 0.25, "#cfe6ff");
      arc(hx, hy, 8, 19, 3.6 + (t % 4) * 0.2, 4.0 + (t % 4) * 0.2, "#cfe6ff");
      for (let i = 0; i < 6; i++) {
        const k = (t + i * 4) % 24 / 24;
        const x = 17 - k * 12, y = 61 - Math.sin(k * 2.6) * (2 + (i % 3) * 2);
        const r = k < 0.6 ? 1.2 + k * 3 : (1 - k) * 6;
        if (r >= 1) part(() => oval(x + 2, y, r, r * 0.85, ball(x + 2, y, r + 1, r + 1, ["#aebbe4", "#dbe6ff", "#ffffff"])), "#6c75a8");
      }
      twinkle(t, 14, 62, 30, "#ffe66d");
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); late.length = 0; cur = main;
    art(t);
    outline();
    for (const f of late) f();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return arctic_aerosani_sled_16bit;
}
]);
