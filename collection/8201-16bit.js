window.pixelBatch("8201-16bit",[
function(){
const flame_lily_gloriosa_16bit = (() => {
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

  function petal(bx, by, mx, my, tx, ty, w, ph, back) {
    const spine = bez([bx, by], [mx, my], [mx, my], [tx, ty], 22), L = [], R = [], mid = [];
    spine.forEach((p, i) => {
      const s = i / 22, q = spine[Math.min(22, i + 1)], o = spine[Math.max(0, i - 1)];
      const dx = q[0] - o[0], dy = q[1] - o[1], d = Math.hypot(dx, dy) || 1;
      const nx = -dy / d, ny = dx / d;
      const h = w * Math.pow(Math.sin(Math.PI * Math.min(0.97, 0.08 + s * 0.9)), 0.8);
      const r = Math.sin(s * 17 + ph) * 1.1;
      L.push([p[0] + nx * (h + r), p[1] + ny * (h + r)]);
      R.push([p[0] - nx * (h - r), p[1] - ny * (h - r)]);
      mid.push(p);
    });
    const hot = back
      ? ["#e8701f", "#d63a20", "#b71a28", "#901028", "#6e0c2a"]
      : ["#ffd83c", "#ffa526", "#f2551f", "#d61f2a", "#a10f30"];
    part(() => {
      poly(L.concat(R.slice().reverse()), (x, y) => {
        const s = Math.hypot(x - bx, y - by) / (Math.hypot(tx - bx, ty - by) + 1);
        return pick(hot, s * 0.95, x, y, 1);
      });
      path(L.slice(1, 16), back ? "#f08a2a" : "#ffec70");
      path(R.slice(3, 20), back ? "#7c0a26" : "#ff7a30");
      path(mid.slice(1, 15), back ? "#f4962c" : "#fff0a0");
      path(mid.slice(14, 20), back ? "#e0442c" : "#ff8a3a");
    }, "#3a0b1c");
  }
  function art(t) {
    const a = wave(t, 48), b = wave(t, 48, -1.4);
    part(() => path(bez([36, 40], [35, 50], [40, 56], [36, 65]), "#4e9a3a", 3), "#173420");
    part(() => {
      poly(bez([37, 57], [46, 47], [58, 52], [62, 47]).concat(bez([62, 47], [58, 61], [48, 63], [37, 59])), lin(40, 62, 60, 46, ["#2c6a34", "#43893a", "#63ad42", "#8fce52"]));
      path(bez([38, 58], [47, 54], [55, 54], [62, 47]), "#c2e86c");
    }, "#173420");
    part(() => path(bez([36, 58], [20, 52], [8, 58], [14, 63]).concat(bez([14, 63], [18, 66], [21, 61], [17, 60])), "#6fb546", 2), "#173420");
    petal(35, 40, 14 + b, 34, 14 + a * 2, 12, 5, 1 + t * TAU / 48, true);
    petal(37, 40, 58 - b, 34, 58 + a * 2, 12, 5, 3 + t * TAU / 48, true);
    petal(36, 38, 34, 22, 37 + b * 2, 8, 5.5, 2 + t * TAU / 48, true);
    petal(34, 41, 10, 46, 9 + b * 2, 24 + a, 6, t * TAU / 48, false);
    petal(38, 41, 62, 46, 63 - b * 2, 24 - a, 6, 4 + t * TAU / 48, false);
    petal(35, 41, 20, 42, 25 + a * 2, 15 + b, 6, 5 + t * TAU / 48, false);
    petal(37, 41, 54, 42, 48 + a * 2, 14 - b, 6, 2.5 + t * TAU / 48, false);
    const tips = [[18, 52], [25, 56], [33, 57], [42, 58], [50, 55], [55, 50]];
    tips.forEach((p, i) => {
      const j = Math.round(wave(t, 12, i * 2.1) * 1.2), e = [p[0] + j, p[1] + Math.round(wave(t, 24, i) * 0.8)];
      part(() => path(bez([36, 41], [36 + (p[0] - 36) * 0.4, 46], [p[0], 46], e), "#c8e860"), "#3f5a1c");
      part(() => oval(e[0], e[1], 2, 1, "#ff9a1e", i * 0.7), "#5a2410");
      px(e[0] - 1, e[1] - 1, "#fff29a");
    });
    part(() => oval(36, 41, 4, 4, ball(36, 41, 5, 5, ["#2f6a2a", "#5c9c34", "#a6d24a", "#e8f884"])), "#173420");
    twinkle(t, 6, 58, 14, "#ffd23c");
    twinkle(t, 30, 13, 17, "#ffb02e", 2);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return flame_lily_gloriosa_16bit;
},
function(){
const mon_chess_rook_golem_16bit = (() => {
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

  const STONE = ["#8f8aa6", "#b4b0c6", "#d6d3e0", "#edeaf0", "#fffdf8"];
  function fist(x, y) {
    part(() => oval(x, y, 5, 5, ball(x, y, 6, 6, STONE)));
    line(x - 2, y + 1, x - 2, y + 4, "#8f8aa6"); line(x + 1, y + 1, x + 1, y + 4, "#8f8aa6");
    px(x - 2, y - 2, W);
  }
  function foot(x, y) {
    part(() => {
      oval(x, y, 6, 3, ball(x, y - 1, 7, 5, STONE));
      rect(x - 6, y, 13, 3, tube(x - 7, x + 7, STONE));
    });
  }
  function art(t) {
    const step = wave(t, 24), l = Math.round(Math.max(0, step) * 4), r = Math.round(Math.max(0, -step) * 4);
    const bob = Math.round(Math.abs(wave(t, 24)) * -2) + 1;
    const knock = Math.round(Math.max(0, -Math.cos(t / 24 * TAU * 2)) * 2) - 1;
    foot(26, 61 - l); foot(46, 61 - r);
    const y = bob;
    part(() => {
      poly([[23, 25 + y], [49, 25 + y], [52, 52 + y], [20, 52 + y]], tube(18, 56, STONE));
    });
    part(() => poly([[19, 51 + y], [53, 51 + y], [55, 57 + y], [17, 57 + y]], tube(15, 59, STONE)));
    line(20, 54 + y, 52, 54 + y, "#8f8aa6"); line(21, 53 + y, 40, 53 + y, W);
    path([[25, 30 + y], [28, 34 + y], [27, 38 + y], [30, 41 + y]], "#a9a3bd");
    path([[46, 27 + y], [43, 31 + y], [45, 34 + y]], "#a9a3bd");
    path([[45, 46 + y], [42, 49 + y], [42, 50 + y]], "#a9a3bd");
    line(28, 34 + y, 31, 33 + y, "#b8b3ca");
    const top = y + knock;
    part(() => {
      for (const x of [16, 31, 46]) rect(x, 9 + top, 11, 10, tube(x - 3, x + 14, STONE));
      rect(16, 17 + top, 41, 7, tube(12, 61, STONE));
      poly([[18, 23 + top], [54, 23 + top], [50, 28 + top], [22, 28 + top]], tube(14, 58, ["#77718f", "#9b96b0", "#c3c0d2", "#dedbe6"]));
    });
    for (const x of [16, 31, 46]) { rect(x + 1, 10 + top, 8, 1, W); rect(x + 1, 11 + top, 1, 6, W); rect(x + 9, 11 + top, 1, 6, "#a9a3bd"); }
    line(17, 23 + top, 55, 23 + top, "#8f8aa6");
    line(22, 17 + top, 22, 22 + top, "#a9a3bd"); line(37, 19 + top, 37, 22 + top, "#a9a3bd"); line(50, 17 + top, 50, 22 + top, "#a9a3bd");
    const ey = 37 + y, blink = t >= 39 && t <= 41;
    part(() => oval(36, ey, 9, 8, "#4a4266"), "#251728");
    arc(36, ey, 9, 8, 0.4, 2.7, "#8f8aa6");
    if (blink) { rect(31, ey, 11, 2, "#6fe8ff"); }
    else {
      const look = Math.round(wave(t, 48) * 2);
      oval(36 + look, ey, 5, 5, ball(36 + look, ey, 6, 6, ["#0f4aa8", "#1a86d8", "#38c8f4", "#a8f4ff"]));
      rect(35 + look, ey - 1, 3, 3, "#0b2760");
      rect(33 + look, ey - 3, 2, 2, W);
    }
    line(28, ey - 9, 33, ey - 10, "#77718f", 2); line(39, ey - 10, 44, ey - 9, "#77718f", 2);
    fist(13, 41 + y + Math.round(step * 3)); fist(59, 41 + y - Math.round(step * 3));
    if (knock > 0) { spark(10, 14, 2, "#ffe45c"); spark(63, 14, 2, "#ffe45c"); }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mon_chess_rook_golem_16bit;
},
function(){
const hospital_call_domelight_16bit = (() => {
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

  function mix(a, b, k) {
    k = Math.round(k * 8) / 8;
    const p = parseInt(a.slice(1), 16), q = parseInt(b.slice(1), 16);
    let v = 0;
    for (const s of [16, 8, 0]) v |= Math.round(((p >> s) & 255) * (1 - k) + ((q >> s) & 255) * k) << s;
    return "#" + v.toString(16).padStart(6, "0");
  }
  function art(t) {
    const k = 0.5 - 0.5 * Math.cos(t / 48 * TAU * 2);
    const warm = ["#c98c4a", "#eeb768", "#ffdc98", "#fff0c4", "#fffbe8"];
    const red = ["#7c0a22", "#b31228", "#e62a30", "#ff6450", "#ffc0a0"];
    const lamp = warm.map((c, i) => mix(c, red[i], k));
    const wall = ["#a7abc0", "#c3c8d8", "#dde2ec", "#f0f3f8", "#fdfdff"];
    part(() => {
      rect(16, 8, 40, 57, lin(56, 68, 20, 10, wall));
      rect(14, 10, 44, 53, lin(56, 68, 20, 10, wall));
    });
    line(17, 9, 54, 9, W); line(15, 11, 15, 60, W);
    line(56, 12, 56, 62, "#9aa0b8"); line(18, 63, 54, 63, "#9aa0b8");
    for (const [x, y] of [[20, 14], [51, 14], [20, 58], [51, 58]]) {
      part(() => oval(x, y, 2, 2, ball(x, y, 3, 3, ["#6b6e86", "#a4a9bd", "#e4e8f2"])), "#55536e");
      line(x - 1, y + 1, x + 1, y - 1, "#55536e");
    }
    oval(38, 39, 19, 19, "#8d92ac");
    part(() => oval(36, 36, 19, 19, lin(50, 52, 22, 20, ["#565a74", "#80869e", "#b5bdd0", "#e2e8f4", "#fbfcff"])));
    arc(36, 36, 17, 17, 0.1, 1.9, W);
    part(() => oval(36, 36, 15, 15, ball(36, 36, 16, 16, lamp, 0.8)), "#4a2038");
    arc(36, 36, 13, 13, 0.25, 1.75, lamp[3]);
    oval(37, 37, 5, 6, mix("#ffe9a8", "#ff8a60", k));
    rect(35, 36, 1, 5, lamp[0]); rect(39, 36, 1, 5, lamp[0]);
    path([[35, 37], [36, 35], [37, 37], [38, 35], [39, 37]], W);
    oval(29, 29, 4, 3, W, -0.7); oval(33, 25, 1, 1, W);
    rect(27, 35, 2, 3, mix("#ffffff", "#ffd8d0", k));
    if (k > 0.45) {
      const g = k > 0.8 ? 4 : 2, c = k > 0.8 ? "#ff3c48" : "#ff8a70";
      for (const a of [0, 1, 3, 4, 5, 7]) {
        const an = a * TAU / 8, u = Math.cos(an), v = Math.sin(an);
        part(() => line(36 + u * 22, 36 + v * 22, 36 + u * (22 + g), 36 + v * (22 + g), c, 2), "#6a1028");
      }
    } else if (k < 0.2) {
      twinkle(t, 46, 47, 27, "#ffe8a0");
      twinkle(t, 22, 47, 27, "#ffe8a0");
    }
    part(() => { rect(30, 57, 12, 3, mix("#d8dce8", "#ff5a54", k)); }, "#55536e");
    line(31, 57, 40, 57, mix("#ffffff", "#ffc0b0", k));
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return hospital_call_domelight_16bit;
},
function(){
const funhouse_spinning_barrel_16bit = (() => {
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

  const STRIPE = [
    ["#7a0e2a", "#b51c2c", "#e83434", "#ff7a5c"],
    ["#a85a10", "#e09a14", "#ffcb24", "#ffee80"],
    ["#8c88a8", "#bcbace", "#e8e6ee", "#ffffff"]
  ];
  const WOOD = ["#4e2414", "#7c3e1c", "#ac622a", "#d89048", "#f4c074"];
  function stripes(cy, ry, phase, dim) {
    return (x, y) => {
      const v = Math.max(-1, Math.min(1, (y - cy) / ry));
      const th = Math.asin(v) + phase + (x - 36) * 0.022;
      const k = Math.floor(th / (Math.PI / 8));
      const light = Math.max(0, Math.min(3, Math.floor(Math.cos(Math.asin(v) + 0.55) * 3.9) - dim));
      const edge = th / (Math.PI / 8) - k;
      return STRIPE[((k % 3) + 3) % 3][Math.max(0, light - (edge < 0.14 ? 1 : 0))];
    };
  }
  function roller(x, y, t) {
    part(() => oval(x, y, 5, 5, ball(x, y, 6, 6, ["#3c3a52", "#66647e", "#9896ac", "#d4d4e4"])));
    for (let i = 0; i < 3; i++) {
      const a = -t / 48 * TAU * 4 + i * TAU / 3;
      line(x, y, x + Math.cos(a) * 3, y + Math.sin(a) * 3, "#2e2a40");
    }
    px(x, y, "#ffe45c");
  }
  function art(t) {
    const ph = t / 48 * Math.PI * 3 / 2;
    part(() => {
      rect(9, 59, 54, 6, htube(58, 67, WOOD));
      poly([[14, 52], [22, 52], [20, 60], [11, 60]], WOOD[2]);
      poly([[50, 52], [58, 52], [62, 60], [52, 60]], WOOD[1]);
    });
    line(10, 60, 61, 60, WOOD[4]);
    for (const x of [14, 30, 44, 58]) px(x, 62, "#2e1810");
    part(() => {
      oval(55, 31, 9, 23, stripes(31, 24, ph, 1));
      rect(22, 8, 34, 47, stripes(31, 24, ph, 0));
    });
    for (const x of [34, 53]) {
      arc(x, 31, 7, 23.5, -Math.PI / 2, Math.PI / 2, "#3c3a52", 3);
      arc(x - 1, 31, 7, 23, -1.3, 0.2, "#c8c8da");
      for (const a of [-0.9, -0.2, 0.6]) px(x + Math.cos(a) * 7, 31 + Math.sin(a) * 23, "#ffe45c");
    }
    part(() => oval(22, 31, 13, 24, ball(22, 31, 15, 27, WOOD)));
    oval(22, 31, 10, 20, "#3a1020");
    oval(23, 31, 9, 19, stripes(31, 20, -ph, 2));
    oval(27, 30, 5, 13, "#4a1c34");
    oval(29, 30, 3, 9, "#2a0c22");
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + ph * 2 / 3;
      px(22 + Math.cos(a) * 11.6, 31 + Math.sin(a) * 22, "#ffe0a8");
    }
    const walk = Math.floor(t / 6) % 2, hop = walk ? -1 : 0;
    part(() => {
      rect(19, 36 + hop, 6, 7, "#2f8ae0");
      oval(22, 32 + hop, 4, 4, "#ffcfa8");
      oval(21, 29 + hop, 4, 2, "#6a3418");
      line(19, 43 + hop, walk ? 17 : 20, 48, "#2c3a78", 2);
      line(23, 43 + hop, walk ? 24 : 26, 48, "#2c3a78", 2);
      line(19, 37 + hop, 15, walk ? 35 : 39, "#ffcfa8", 2);
      line(25, 37 + hop, 29, walk ? 39 : 35, "#ffcfa8", 2);
    });
    px(21, 32 + hop, K); px(24, 32 + hop, K); px(23, 34 + hop, "#c0405c");
    roller(29, 56, t); roller(49, 56, t);
    part(() => { line(61, 8, 61, 20, "#c8c8da"); poly([[60, 8], [52, 11 + Math.round(wave(t, 16))], [60, 14]], "#ff5a54"); }, K);
    twinkle(t, 10, 10, 10, "#ffe45c");
    twinkle(t, 34, 45, 12, "#ffffff", 2);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return funhouse_spinning_barrel_16bit;
},
function(){
const electric_herb_chopper_mini_16bit = (() => {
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

  const HEAD = ["#8c8aa8", "#bebdd2", "#e4e4ee", "#f8f8fc", "#ffffff"];
  const LEAF = ["#1e6a2c", "#34993a", "#62c444", "#a8e85c"];
  function leaf(x, y, a, k) {
    part(() => {
      oval(x, y, 3, 1.6, LEAF[1 + k % 3], a);
      px(x - Math.sin(a) * 2, y + Math.cos(a) * 2, LEAF[1 + k % 2]);
    }, "#14401e");
    px(x, y, LEAF[3]);
  }
  function bit(i, t) {
    const a = t / 48 * TAU * 2 + i * TAU / 9;
    const y = 42 + (i % 4) * 4 + Math.sin(a) * 2.5 - (i % 3 === 0 ? 3 : 0);
    return { x: 36 + Math.cos(a) * (10 + i % 3 * 3), y, front: Math.sin(a) > 0, a: a * 2 + i };
  }
  function blade(y, ang, len) {
    const ex = Math.cos(ang) * len, ey = Math.sin(ang) * 3;
    part(() => poly([[36, y - 1], [36 + ex, y + ey - 1], [36 + ex * 0.8, y + ey + 2], [36, y + 2]], ex < 0 ? "#f0f4fc" : "#a8b4cc"), "#3c4464");
    line(36, y - 1, 36 + ex * 0.9, y + ey - 1, W);
  }
  function art(t) {
    const press = Math.round(Math.max(0, wave(t, 24)) * 2);
    const glass = ["#8fbcd8", "#b4dcee", "#d4f0fa", "#ecfbff"];
    part(() => {
      poly([[17, 30], [55, 30], [55, 52], [52, 58], [46, 61], [26, 61], [20, 58], [17, 52]], tube(12, 62, glass, 0.3));
    }, "#2c4668");
    arc(36, 32, 18, 3, 0, Math.PI, "#7aa6c8");
    arc(36, 55, 17, 4, 0, Math.PI, "#96c0da");
    for (let i = 0; i < 9; i++) { const b = bit(i, t); if (!b.front) leaf(b.x, b.y, b.a, i); }
    part(() => rect(35, 31, 3, 26, tube(34, 39, ["#59607c", "#8c94b0", "#d8dcec"])), "#2c3050");
    const spin = t / 48 * TAU * 5;
    blade(40, spin, 15);
    blade(47, spin + TAU / 3, 16);
    blade(53, spin + TAU * 2 / 3, 14);
    for (let i = 0; i < 9; i++) { const b = bit(i, t); if (b.front) leaf(b.x, b.y, b.a, i); }
    line(20, 34, 20, 51, W, 2); line(20, 53, 22, 56, W); line(51, 35, 51, 45, "#ffffff");
    part(() => {
      poly([[22, 60], [50, 60], [52, 65], [20, 65]], tube(16, 56, ["#1e6a5c", "#2e9c80", "#56c8a0", "#a0eccc"]));
    });
    part(() => {
      rect(16, 26, 40, 6, tube(13, 60, HEAD));
      poly([[19, 26], [21, 18], [26, 13], [46, 13], [51, 18], [53, 26]], tube(14, 60, HEAD));
    });
    line(17, 29, 54, 29, "#44b890"); line(17, 30, 54, 30, "#2e9c80");
    line(23, 18, 26, 15, W, 2);
    part(() => {
      rect(29, 7 + press, 14, 6 - press, tube(26, 46, ["#1e6a5c", "#2e9c80", "#56c8a0", "#c0f8dc"]));
    });
    line(31, 7 + press, 39, 7 + press, "#d8fff0");
    oval(36, 21, 3, 3, press ? "#7cff9c" : "#8fa0b8"); px(35, 20, W);
    if (press) for (const s of [-1, 1]) {
      line(36 + s * 22, 38, 36 + s * 25, 36, "#5c7ca8", 2); line(36 + s * 22, 45, 36 + s * 26, 46, "#5c7ca8", 2);
    }
    twinkle(t, 16, 49, 36, "#ffffff", 2);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return electric_herb_chopper_mini_16bit;
},
function(){
const porcelain_ink_mixing_tray_16bit = (() => {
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

  const CHINA = ["#9c9cbc", "#c4c6da", "#e2e4ee", "#f6f7fa", "#ffffff"];
  const INKS = [
    ["#0e2478", "#1c48b8", "#2f78ec", "#8cc4ff"],
    ["#b07408", "#e8ac10", "#ffd82c", "#fff694"],
    ["#700a3a", "#b0125a", "#e8307c", "#ff98bc"],
    ["#3a1270", "#6428a8", "#9450d8", "#d0a4ff"],
    ["#0a5a70", "#1290a0", "#2cc4c0", "#a0f4e4"]
  ];
  const GREEN = ["#0e5a30", "#1c9444", "#44c854", "#b4f87c"];
  const CY = 37, ANG = [-Math.PI / 2 - 0.63, -Math.PI / 2 + 0.63, 0.32, Math.PI / 2, Math.PI - 0.32];
  const wellAt = i => [36 + Math.cos(ANG[i]) * 19, CY + Math.sin(ANG[i]) * 16];
  function dish(dy, c) {
    for (let i = 0; i < 5; i++) { const p = wellAt(i); oval(p[0], p[1] + dy, 12.5, 11, c); }
    oval(36, CY + dy, 18, 16, c);
  }
  function well(x, y, rx, ry, ink, t, i) {
    oval(x, y, rx + 1, ry + 1, "#8487a8");
    oval(x, y + 1, rx, ry, "#ffffff");
    oval(x, y, rx, ry - 1, ball(x + 2, y + 2, rx + 2, ry + 2, ink));
    arc(x, y, rx - 2, ry - 2, 3.4, 4.5, ink[3]);
    const s = wave(t, 24, i * 1.9);
    px(x - rx / 2 + s, y - ry / 2 + 1, W); px(x - rx / 2 + 1 + s, y - ry / 2 + 1, W);
    px(x + rx / 2 - 1, y + ry / 2 - 2 + s * 0.5, ink[3]);
  }
  function art(t) {
    part(() => dish(5, lin(20, 40, 62, 66, ["#c4c6da", "#a6a8c6", "#8486aa"])));
    part(() => dish(0, lin(60, 66, 14, 10, CHINA)), "#4a4870");
    for (let i = 0; i < 5; i++) {
      const p = wellAt(i);
      arc(p[0], p[1], 11, 9.5, ANG[i] - 1, ANG[i] + 1, "#3c64b4");
      well(p[0], p[1], 7, 6, INKS[i], t, i);
    }
    const green = t >= 20 && t < 44;
    well(36, CY, 9, 8, green ? GREEN : ["#40546c", "#7890a8", "#b8ccd8", "#e8f4f8"], t, 7);
    const spin = t / 48 * TAU * 2;
    for (let i = 0; i < 22; i++) {
      const r = i / 3.4, a = spin + i * 0.42;
      const u = Math.cos(a) * r, v = Math.sin(a) * r * 0.8;
      if (t >= 10) {
        px(36 + u, CY + v, t < 32 ? "#2f78ec" : "#a4ec6c");
        px(36 - u, CY - v, t < 32 ? "#ffd82c" : "#e4ff90");
      }
    }
    if (t < 14) {
      const k = t / 14;
      for (const i of [0, 1]) {
        const p = wellAt(i), x = p[0] + (36 - p[0]) * k, y = p[1] + (CY - p[1]) * k - Math.sin(k * Math.PI) * 11;
        part(() => { oval(x, y, 2.5, 2.5, INKS[i][2]); px(x + (i ? 2 : -2), y - 2, INKS[i][1]); });
        px(x - 1, y - 1, INKS[i][3]);
      }
    }
    if (t >= 14 && t < 26) {
      const r = (t - 14) / 2 + 2;
      arc(36, CY, r + 1, r * 0.8 + 1, 0, TAU, t < 20 ? "#c8f4ff" : "#d8ffa0");
    }
    twinkle(t, 24, 42, CY - 7, "#d8ff70", 4);
    twinkle(t, 30, 30, CY - 3, "#fff694", 3);
    twinkle(t, 4, 56, 12, "#ffffff", 2);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return porcelain_ink_mixing_tray_16bit;
},
function(){
const wooden_wall_plate_rack_16bit = (() => {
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

  const CREAM = ["#9c6a48", "#c8966a", "#e8c48e", "#f8e0ae", "#fff4d4"];
  const BLUE = ["#14286c", "#2448a8", "#4478d8", "#84b4f4"];
  function plate(x, y, i, t) {
    part(() => oval(x, y, 7.5, 8, ball(x, y, 10, 11, ["#aeb4d0", "#d4d8ea", "#f0f2f8", "#ffffff"])), "#3a3660");
    arc(x, y, 6.5, 7, 0, TAU, BLUE[1]);
    for (let k = 0; k < 8; k++) { const a = k * TAU / 8 + 0.4; px(x + Math.cos(a) * 5, y + Math.sin(a) * 5.4, BLUE[2]); }
    if (i % 2) {
      for (let k = 0; k < 5; k++) { const a = k * TAU / 5 - 1.57; oval(x + Math.cos(a) * 2.4, y + Math.sin(a) * 2.4, 1.2, 1.2, BLUE[2]); }
      rect(x, y, 1, 1, "#ffd23c");
      px(x, y - 3, BLUE[0]); px(x - 1, y - 1, BLUE[3]);
    } else {
      oval(x, y - 1, 2.6, 2.4, BLUE[2]); arc(x, y - 1, 1.2, 1, 0.5, 4.5, BLUE[0]); px(x - 1, y - 3, BLUE[3]);
      line(x, y + 1, x, y + 4, BLUE[1]); oval(x - 2, y + 3, 1.4, 0.8, BLUE[1], 0.5); oval(x + 2, y + 2, 1.4, 0.8, BLUE[1], -0.5);
    }
    const k = (t - i * 7 + 48) % 48;
    if (k < 10) {
      const o = k * 1.8 - 8;
      for (let j = -6; j <= 6; j++) {
        const u = o - j * 0.5;
        if (u * u + j * j < 46) { px(x + u, y + j, W); px(x + u + 1, y + j, "#d8f0ff"); }
      }
      if (k >= 3 && k < 8) spark(x + 4, y - 5, k === 5 ? 3 : 2, "#ffe45c");
    }
  }
  function art(t) {
    part(() => {
      poly([[10, 13], [62, 13], [62, 64], [10, 64]], lin(10, 10, 62, 66, ["#d8ac7c", "#c8966a", "#b48058"]));
    });
    for (const x of [22, 36, 50]) { line(x, 15, x, 62, "#a8744e"); line(x + 1, 15, x + 1, 62, "#e0b886"); }
    plate(19, 27, 0, t); plate(36, 27, 1, t); plate(53, 27, 2, t);
    plate(19, 48, 3, t); plate(36, 48, 4, t); plate(53, 48, 5, t);
    for (const y of [34, 55]) {
      part(() => rect(10, y, 53, 4, htube(y - 1, y + 5, CREAM)));
      line(11, y, 61, y, CREAM[4]);
      for (const x of [12, 36, 60]) px(x, y + 2, "#8a5638");
    }
    for (const x of [7, 61]) {
      part(() => {
        rect(x, 13, 4, 51, tube(x - 1, x + 5, CREAM));
        oval(x + 1.5, 24, 3, 4, CREAM[2]); oval(x + 1.5, 44, 3, 4, CREAM[2]);
      });
      line(x + 1, 15, x + 1, 62, CREAM[4]);
    }
    part(() => {
      rect(6, 9, 61, 5, htube(8, 15, CREAM));
      poly(bez([20, 9], [26, 2], [46, 2], [52, 9]), tube(16, 58, CREAM));
    });
    line(7, 9, 65, 9, CREAM[4]); line(8, 13, 64, 13, "#9c6a48");
    oval(36, 8, 2.5, 2, BLUE[2]); px(35, 7, BLUE[3]);
    part(() => rect(6, 61, 61, 4, htube(60, 66, CREAM)));
    line(7, 61, 65, 61, CREAM[4]);
    for (const x of [14, 36, 58]) part(() => { oval(x, 63, 1.5, 1.5, "#e8b040"); }, "#6a3c20");
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return wooden_wall_plate_rack_16bit;
},
function(){
const digital_luggage_scale_16bit = (() => {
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

  const SILVER = ["#55546e", "#84849e", "#b4b6c8", "#dee0ea", "#ffffff"];
  const BLACK = ["#1a1422", "#2e2838", "#484254", "#6e687c"];
  function art(t) {
    const pull = t < 8 ? t / 8 : t < 30 ? 1 : t < 40 ? (40 - t) / 10 : 0;
    const d = Math.round(pull * 4), jit = t >= 8 && t < 16 ? Math.round(wave(t, 4)) : 0;
    const on = pull > 0.6;
    part(() => {
      rect(31, 28, 10, 18 + d, tube(28, 44, BLACK));
    });
    for (let y = 30; y < 45 + d; y += 3) { px(32, y, "#8c869c"); px(39, y, "#8c869c"); px(32, y + 1, "#8c869c"); px(39, y + 1, "#8c869c"); }
    line(36, 29, 36, 44 + d, "#15101c");
    part(() => {
      rect(29, 41 + d, 14, 6, tube(26, 46, SILVER));
    });
    rect(32, 43 + d, 8, 2, "#55546e"); line(30, 41 + d, 40, 41 + d, W);
    part(() => {
      line(36, 47 + d, 36, 50 + d, tube(28, 44, SILVER.slice(0, 4)), 4);
      path(bez([36, 49 + d], [48, 52 + d], [47, 63 + d], [36, 62 + d]), tube(22, 56, SILVER.slice(0, 4)), 3);
      path(bez([36, 62 + d], [30, 62 + d], [28, 58 + d], [29 + jit, 54 + d]), tube(20, 50, SILVER.slice(0, 4)), 3);
    });
    path(bez([38, 51 + d], [43, 53 + d], [45, 55 + d], [44, 59 + d]), "#ffffff");
    part(() => {
      oval(14, 17, 8, 9, ball(14, 17, 11, 12, BLACK));
      oval(58, 17, 8, 9, ball(58, 17, 11, 12, BLACK));
      rect(14, 9, 45, 17, htube(6, 30, SILVER));
      poly([[24, 25], [48, 25], [43, 31], [29, 31]], htube(20, 34, SILVER));
    });
    for (const x of [9, 11, 13, 15]) { line(x, 12, x, 22, "#15101c"); line(x + 46, 12, x + 46, 22, "#15101c"); }
    line(18, 9, 54, 9, W);
    line(19, 24, 53, 24, "#6c6c88");
    part(() => rect(21, 11, 30, 11, on ? lin(21, 11, 45, 26, ["#d8fcff", "#74e4ff", "#34b0f4"]) : lin(21, 11, 45, 26, ["#3c6084", "#2a4468", "#1c2c4c"])), "#15101c");
    const bars = Math.round(pull * 8);
    for (let i = 0; i < 8; i++) {
      const h = 2 + (i >> 1);
      rect(24 + i * 3, 20 - h, 2, h, i < bars ? "#0e3c94" : on ? "#a0e4f8" : "#4a6c94");
    }
    line(23, 12, 27, 12, W); line(23, 12, 23, 14, W);
    part(() => oval(36, 27, 3, 2, on ? "#58d8ff" : "#484254"), "#15101c");
    px(35, 26, W);
    if (on) {
      for (const s of [-1, 1]) {
        part(() => { line(36 + s * 9, 5, 36 + s * 11, 3, "#74e4ff"); line(36 + s * 16, 6, 36 + s * 19, 5, "#74e4ff"); }, "#123a70");
      }
      part(() => { line(19, 50 + d, 19, 58 + d, "#ff9a3c"); poly([[16, 57 + d], [22, 57 + d], [19, 62 + d]], "#ff9a3c"); }, K);
    }
    twinkle(t, 12, 47, 55, "#ffffff", 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return digital_luggage_scale_16bit;
},
function(){
const city_noise_display_pole_16bit = (() => {
  const N = 74, O = (N - 72) / 2, TAU = Math.PI * 2;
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

  const POLE = ["#8a8ca8", "#b6b9cc", "#dcdfea", "#f4f6fa", "#ffffff"];
  const LV = i => i < 6 ? "#38e060" : i < 9 ? "#ffd42c" : "#ff4a44";
  const DIM = i => i < 6 ? "#153c2c" : i < 9 ? "#443a18" : "#45182a";
  function art(t) {
    part(() => { oval(36, 63, 17, 3, lin(19, 60, 53, 68, ["#9a9cb0", "#74768e", "#54566e"])); });
    line(24, 61, 46, 61, "#c4c6d8");
    part(() => rect(30, 55, 12, 7, tube(28, 45, ["#3e4862", "#5c6884", "#8694ae", "#c0cce0"])));
    part(() => {
      rect(25, 14, 22, 42, tube(21, 52, POLE));
      oval(36, 15, 11, 4, tube(21, 52, POLE));
      oval(36, 55, 11, 3, tube(21, 52, POLE));
    });
    line(29, 16, 29, 54, W);
    part(() => rect(28, 18, 16, 33, "#191428"), "#4c4a68");
    const amp = [0, 1, 2].map(i => Math.round(6.5 + 3 * wave(t, 24, i * 2) + 2 * wave(t, 12, i * 3.4)));
    amp.forEach((v, c) => {
      const n = Math.max(2, Math.min(11, v));
      for (let i = 0; i < 11; i++) {
        const y = 47 - i * 3 + 1;
        rect(30 + c * 4, y, 3, 2, i < n ? LV(i) : DIM(i));
        if (i < n) px(30 + c * 4, y, i < 6 ? "#b8ffb0" : i < 9 ? "#fff6a0" : "#ffb0a0");
      }
    });
    line(29, 19, 29, 23, "#8a86b0");
    part(() => rect(33, 9, 6, 3, tube(32, 40, POLE)));
    part(() => oval(36, 7, 5, 4, ball(36, 7, 6, 5, ["#201a30", "#3a3450", "#5e5878", "#948eac"])));
    for (let y = 5; y < 10; y += 2) for (let x = 33; x < 40; x += 2) px(x, y, "#2a2440");
    px(34, 5, "#d0cce8");
    rect(33, 53, 6, 2, amp[0] > 8 ? "#ffd42c" : "#38e060");
    const k = t % 16;
    for (const s of [-1, 1]) {
      for (let n = 0; n < 3; n++) {
        const r = 14 + n * 6;
        const lit = Math.floor(k / 5) === n;
        const c = lit ? ["#7cf08c", "#ffe04c", "#ff7a5c"][n] : "#9aa4c4";
        const mid = s > 0 ? 0 : Math.PI;
        part(() => arc(36, 30, r, r, mid - 0.55 + n * 0.08, mid + 0.55 - n * 0.08, c, lit ? 2 : 1), lit ? K : null);
      }
    }
    twinkle(t, 20, 43, 14, "#ffffff", 2);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return city_noise_display_pole_16bit;
},
function(){
const galileo_inclined_bells_16bit = (() => {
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

  const WOOD = ["#4a2414", "#74401e", "#a4652e", "#cc8e48", "#eeba70"];
  const BRASS = ["#6a3c10", "#a46c18", "#dca428", "#ffd64c", "#fff4a8"];
  const rail = x => 27 + (x - 8) * 0.5;
  function bell(x, swing, lit) {
    const y = rail(x) - 19;
    part(() => path([[x - 7, rail(x - 7)], [x - 7, y], [x - 4, y - 4], [x + 1, y - 4], [x + 1, y - 1]], "#8c8aa4"), "#38324c");
    const s = Math.round(swing), bx = x + 1;
    part(() => {
      oval(bx + s * 0.5, y + 4, 3, 3.5, tube(bx - 4, bx + 5, BRASS));
      poly([[bx - 3 + s * 0.5, y + 4], [bx + 3 + s * 0.5, y + 4], [bx + 5 + s, y + 9], [bx - 5 + s, y + 9]], tube(bx - 6 + s, bx + 6 + s, BRASS));
    }, "#3c1c10");
    line(bx - 4 + s, y + 8, bx + 4 + s, y + 8, BRASS[4]);
    px(bx - 2 + s, y + 3, W); px(bx - 2 + s, y + 4, BRASS[4]);
    part(() => oval(bx + s * 1.6, y + 11, 1, 1, BRASS[2]), "#3c1c10");
    if (lit) for (const d of [-1, 1]) part(() => line(bx + d * 6, y + 3, bx + d * 8, y + 1, "#fff088"), "#7a4a10");
  }
  function art(t) {
    part(() => {
      rect(9, rail(9) + 4, 5, 62 - rail(9) - 4, tube(8, 15, WOOD));
      rect(56, rail(56) + 4, 5, 62 - rail(56) - 4, tube(55, 62, WOOD));
      line(12, 56, 58, 56, WOOD[1], 3);
      rect(5, 61, 14, 4, WOOD[2]); rect(51, 61, 15, 4, WOOD[2]);
    });
    line(6, 61, 17, 61, WOOD[4]); line(52, 61, 64, 61, WOOD[4]);
    part(() => poly([[6, rail(6)], [66, rail(66)], [66, rail(66) + 7], [6, rail(6) + 7]], (x, y) => {
      const d = y - rail(x);
      return d < 1.5 ? WOOD[4] : d < 3.5 ? WOOD[3] : d < 6 ? WOOD[2] : WOOD[1];
    }));
    for (let x = 10; x < 64; x += 6) line(x, rail(x) + 5, x + 1, rail(x) + 5, WOOD[0]);
    line(7, rail(7) + 3, 64, rail(64) + 3, WOOD[1]);
    const x0 = 9, L = 52;
    [1, 4, 9, 16].forEach((q, i) => {
      const x = x0 + L * q / 16, hit = (i + 1) * 10, k = (t - hit + 48) % 48;
      const swing = k < 16 ? Math.sin(k / 4 * Math.PI) * (16 - k) / 7 : 0;
      bell(Math.round(x), swing, k < 6);
    });
    part(() => poly([[64, rail(64) - 7], [66, rail(66) - 7], [66, rail(66) + 1], [64, rail(64) + 1]], WOOD[3]));
    const s = Math.min(1, (t / 40) * (t / 40));
    const bx = x0 + L * s, by = rail(bx) - 4, r = 4;
    const silver = ["#4c4e6c", "#8488a8", "#bcc2da", "#e8ecf8", "#ffffff"];
    part(() => oval(bx, by, r, r, ball(bx, by, 5, 5, silver)));
    const a = s * L / 4;
    px(bx + Math.cos(a) * 2, by + Math.sin(a) * 2, "#6a6e90");
    px(bx - 2, by - 2, W); px(bx - 1, by - 2, W);
    if (t > 24 && t < 40) for (let k = 0; k < 3; k++) px(bx - 6 - k * 3, rail(bx - 6 - k * 3) - 4, "#a8b0d0");
    if (t >= 42) part(() => oval(x0, rail(x0) - 4, (t - 41) / 1.7, (t - 41) / 1.7, ball(x0, rail(x0) - 4, 5, 5, silver)));
    [1, 4, 9, 16].forEach((q, i) => twinkle(t, (i + 1) * 10, x0 + L * q / 16 + 7, rail(x0 + L * q / 16) - 18, "#ffe45c", 3));
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return galileo_inclined_bells_16bit;
}
]);
