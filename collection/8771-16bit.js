window.pixelBatch("8771-16bit",[
function(){
const gui_auction_gavel_btn_16bit = (() => {
  // 競売の入札ボタン　12fps・48コマ
  const N = 72, PAD = 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let cur = main;

  const cache = {};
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
    x += PAD; y += PAD;
    if (v && x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) cur[y * N + x] = col(v);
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const pool = [];
  let depth = 0;
  function part(draw, edge = K, t = 1) {
    const prev = cur;
    const layer = pool[depth] || (pool[depth] = new Uint32Array(N * N));
    layer.fill(0);
    depth++; cur = layer; draw(); cur = prev; depth--;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) { prev[i] = layer[i]; continue; }
        if (!e) continue;
        for (let k = 1; k <= t; k++) {
          if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) { prev[i] = e; break; }
        }
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function htube(y0, y1, ramp, d) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function grad(ax, ay, bx, by, ramp, d = 0.8) {
    const dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - ax) * dx + (y - ay) * dy) / len, x, y, d);
  }
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
        const ex = x - x0 - k * dx, ey = y - y0 - k * dy, w = r0 + (r1 - r0) * k;
        if (ex * ex + ey * ey > w * w + 0.3) continue;
        if (typeof ramp === "string") px(x, y, ramp);
        else px(x, y, pick(ramp, ((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2, x, y));
      }
    }
  }
  function spark(x, y, r, c = "#fff3a0", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    }, edge);
  }
  function turn(pts, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]);
  }

  const AMBER = ["#7c3404", "#ac5408", "#d87c10", "#f4a420", "#ffc844", "#ffe688"];
  const GWOOD = ["#4a1c0c", "#743014", "#a04c1c", "#cc7430", "#eca050"];
  const COIN = ["#94600c", "#c89014", "#f4c428", "#ffe460", "#fff8b8"];
  function roundBox(x0, y0, x1, y1, r, c) {
    poly([[x0 + r, y0], [x1 - r, y0], [x1, y0 + r], [x1, y1 - r], [x1 - r, y1], [x0 + r, y1], [x0, y1 - r], [x0, y0 + r]], c);
  }
  function coin(x, y, squash) {
    part(() => {
      oval(x, y + 2, 7.5 * squash + 0.5, 7.5, COIN[0]);
      oval(x, y, 7.5 * squash + 0.5, 7.5, ball(x, y, 11 * squash + 1, 11, COIN, 0.4));
    }, "#4c2404");
    oval(x, y, 5 * squash, 5, COIN[1]);
    oval(x, y, 4 * squash, 4, COIN[2]);
    part(() => poly([[x, y - 3], [x + 3 * squash, y], [x, y + 3], [x - 3 * squash, y]], COIN[3]), COIN[0]);
    px(x - 3 * squash, y - 4, "#ffffff"); px(x - 4 * squash, y - 3, "#ffffff");
  }
  function art(t) {
    const c = t % 24;
    // 打ち下ろしの角度
    const lift = c < 8 ? 1 - Math.pow(c / 8, 2) * 0 : 0;
    let a;
    if (c < 10) a = 0.75 * Math.sin(c / 10 * Math.PI / 2);
    else if (c < 14) a = 0.75 + 0.15 * Math.sin((c - 10) / 4 * Math.PI);
    else if (c < 18) a = 0.75 * (1 - Math.pow((c - 14) / 4, 2));
    else a = c < 21 ? 0.09 : 0;
    const hit = c >= 18 && c < 23;
    const sink = hit && c < 21 ? 1 : 0;
    // ボタン枠
    part(() => roundBox(5, 10, 62, 62, 7, AMBER[1]), "#2c1004");
    part(() => roundBox(5, 8 + sink, 62, 57 + sink, 7, grad(12, 8, 56, 60, AMBER.slice().reverse())), "#2c1004");
    part(() => roundBox(9, 12 + sink, 58, 53 + sink, 5, grad(30, 12, 36, 56, ["#5c1c14", "#74241c", "#943420", "#b0481c"])), "#7c3404");
    path([[13, 9 + sink], [54, 9 + sink]], "#fff8c0");
    path([[7, 16 + sink], [7, 46 + sink]], "#ffe688");
    path([[14, 55 + sink], [53, 55 + sink]], AMBER[2]);
    // 打撃台
    part(() => { roundBox(11, 45 + sink, 33, 51 + sink, 2, htube(44, 53, GWOOD)); oval(22, 45 + sink, 10, 2, GWOOD[4]); }, "#24080c");
    // 木槌(柄の端を支点に回転)
    const piv = [50, 27 + sink];
    const R = p => turn(p, piv[0], piv[1], -a * 0.95 + 0.0);
    const rest = [[23, 36 + sink]];
    const base = turn(rest, piv[0], piv[1], 0)[0];
    const h = turn([base], piv[0], piv[1], a * 0.85)[0];
    const dx = piv[0] - h[0], dy = piv[1] - h[1], len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
    part(() => cap(h[0], h[1], piv[0], piv[1], 2.2, 2.4, GWOOD.slice(1)), "#24080c");
    part(() => oval(piv[0] + ux, piv[1] + uy, 3, 3, ball(piv[0], piv[1], 4, 4, GWOOD)), "#24080c");
    part(() => cap(h[0] - nx * 8, h[1] - ny * 8, h[0] + nx * 8, h[1] + ny * 8, 5, 5, GWOOD), "#24080c");
    for (const k of [-5.5, 5.5]) {
      const cx = h[0] + nx * k, cy = h[1] + ny * k;
      line(cx - ux * 4.5, cy - uy * 4.5, cx + ux * 4.5, cy + uy * 4.5, "#f4c428", 2);
    }
    // 打撃の火花
    if (hit) {
      const r = c - 17;
      for (const [ex, ey] of [[-1, -0.5], [-0.8, -1], [1, 0.2], [-1, 0.3]]) {
        path([[23 + ex * (9 + r), 43 + ey * (4 + r)], [23 + ex * (12 + r), 43 + ey * (6 + r)]], "#fff8c0");
      }
    }
    // 金貨
    const bounce = k => (k >= 0 && k < 10 ? Math.round(7 * Math.sin(k / 10 * Math.PI)) : 0);
    const sq = k => (k >= 2 && k < 8 ? [0.75, 0.5, 0.3, 0.3, 0.5, 0.75][k - 2] : 1);
    coin(52, 45 + sink - bounce((c + 4) % 24), sq((c + 4) % 24));
    coin(42, 49 + sink - bounce((c + 1) % 24), 1);
    const g = t % 24;
    if (g > 1 && g < 9) spark(54, 15, [1, 2, 3, 3, 2, 1, 1][g - 2]);
    if (g > 12 && g < 19) spark(14, 18, [1, 2, 3, 2, 1, 1][g - 13]);
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_auction_gavel_btn_16bit;
},
function(){
const veh_dutch_tjalk_sailboat_16bit = (() => {
  // オランダのチャルク帆船　12fps・48コマ
  const N = 72, PAD = 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let cur = main;

  const cache = {};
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
    x += PAD; y += PAD;
    if (v && x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) cur[y * N + x] = col(v);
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const pool = [];
  let depth = 0;
  function part(draw, edge = K, t = 1) {
    const prev = cur;
    const layer = pool[depth] || (pool[depth] = new Uint32Array(N * N));
    layer.fill(0);
    depth++; cur = layer; draw(); cur = prev; depth--;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) { prev[i] = layer[i]; continue; }
        if (!e) continue;
        for (let k = 1; k <= t; k++) {
          if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) { prev[i] = e; break; }
        }
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function htube(y0, y1, ramp, d) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function grad(ax, ay, bx, by, ramp, d = 0.8) {
    const dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - ax) * dx + (y - ay) * dy) / len, x, y, d);
  }
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
        const ex = x - x0 - k * dx, ey = y - y0 - k * dy, w = r0 + (r1 - r0) * k;
        if (ex * ex + ey * ey > w * w + 0.3) continue;
        if (typeof ramp === "string") px(x, y, ramp);
        else px(x, y, pick(ramp, ((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2, x, y));
      }
    }
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const SAIL = ["#5c1808", "#84280c", "#ac3c14", "#cc5420", "#e47434", "#f49c58"];
  const HULL = ["#24100c", "#4c240c", "#74380c", "#a05814", "#c88028"];
  function art(t) {
    const puff = 2.5 * wave(t, 48) + 1;
    const bob = Math.round(0.8 * wave(t, 48, 1.3));
    const Y = y => y + bob;
    // マストと旗
    part(() => cap(31, Y(6), 31, Y(46), 1.5, 1.8, HULL.slice(1)), "#1c0c04");
    const fl = Math.round(1.6 * wave(t, 12));
    part(() => poly([[32, Y(5)], [39, Y(5 + fl)], [45, Y(6 - fl)], [39, Y(8 + fl)], [32, Y(9)]], (x, y) => (y < Y(7) ? "#e8303c" : "#ffffff")), "#3c0810");
    path([[36, Y(8 + Math.round(fl * 0.6))], [40, Y(8)]], "#2c60c8");
    // ガフ(斜めの帆桁)
    // 主帆
    const sail = [[33, Y(14)], [51, Y(8)], [55 + puff * 0.6, Y(18)], [57 + puff, Y(29)], [55 + puff * 0.5, Y(39)], [45, Y(41)], [33, Y(40)]];
    part(() => poly(sail, (x, y) => {
      const k = (x - 33) / (24 + puff);
      const belly = Math.sin(Math.min(1, k) * Math.PI * 0.95 + 0.2);
      return pick(SAIL, 0.15 + belly * 0.75 - (y - bob - 25) / 90, x, y, 0.7);
    }), "#2c0804");
    for (const k of [0.3, 0.58, 0.83]) {
      path([[33 + 18 * k, Y(14 - 6 * k)], [34 + (23 + puff) * k, Y(28)], [33 + 21 * k, Y(40)]], SAIL[1]);
    }
    path([[34, Y(27)], [55 + puff, Y(28)]], SAIL[1]);
    for (let x = 37; x < 54; x += 4) px(x, Y(29), "#f8d8a0");
    part(() => cap(32, Y(14), 53, Y(7), 1.3, 1.3, HULL.slice(2)), "#1c0c04");
    part(() => cap(32, Y(41), 56, Y(40), 1.2, 1.2, HULL.slice(2)), "#1c0c04");
    // 前帆
    part(() => poly([[29, Y(10)], [25 - puff * 0.5, Y(24)], [15 - puff * 0.3, Y(34)], [9, Y(40)], [28, Y(39)]], grad(10, Y(38), 30, Y(14), SAIL.slice(1))), "#2c0804");
    path([[28, Y(14)], [23, Y(32)], [21, Y(39)]], SAIL[1]);
    line(30, Y(8), 6, Y(43), "#3c2410");
    // 船体
    part(() => poly([[5, Y(42)], [9, Y(44)], [18, Y(46)], [48, Y(45)], [57, Y(40)], [62, Y(40)], [62, Y(47)], [58, Y(54)], [50, Y(57)], [18, Y(57)], [10, Y(53)]], htube(Y(40), Y(60), HULL)), "#14060c");
    path([[6, Y(43)], [18, Y(47)], [48, Y(46)], [57, Y(41)], [61, Y(41)]], "#f4c428");
    path([[9, Y(48)], [20, Y(50)], [48, Y(50)], [60, Y(45)]], "#1c5c3c", 2);
    path([[11, Y(51)], [20, Y(53)], [48, Y(53)], [58, Y(49)]], "#ffffff");
    part(() => rect(43, Y(40), 12, 5, "#e8dcc0"), "#24100c");
    part(() => poly([[42, Y(40)], [44, Y(37)], [54, Y(37)], [56, Y(40)]], "#2c7c4c"), "#14060c");
    for (const x of [45, 50]) rect(x, Y(41), 3, 3, t % 48 < 36 ? "#ffd858" : "#ffc040");
    for (let x = 12; x < 40; x += 6) px(x, Y(49), "#e8b860");
    // 横流れ止め板
    part(() => {
      poly([[29, Y(43)], [32, Y(43)], [36, Y(50)], [39, Y(56)], [36, Y(61)], [30, Y(61)], [26, Y(57)], [27, Y(50)]], ball(31, Y(52), 11, 14, ["#0c0c14", "#1c1c28", "#343448", "#585870", "#8c8ca8"]));
    }, "#d49c38");
    path([[30, Y(45)], [32, Y(59)]], "#6c6c88"); path([[30, Y(48)], [28, Y(57)]], "#48485c");
    oval(30, Y(45), 1.3, 1.3, "#f4d060");
    // 水面と波
    part(() => {
      for (let x = 4; x <= 63; x++) {
        const y = Math.round(58 + 1.6 * wave(x, 16, -t / 24 * Math.PI * 2));
        for (let j = y; j <= 62; j++) px(x, j, j === y ? "#d8f8ff" : j < y + 2 ? "#54b8ec" : "#1c74bc");
      }
    }, "#0c2c58");
    for (let i = 0; i < 5; i++) {
      const x = 7 + ((i * 13 + t / 4) % 50);
      path([[x, 61], [x + 3, 61]], "#8cd4f8");
    }
    if (t % 24 < 12) { px(5, Y(54), "#ffffff"); px(7, Y(52), "#d8f8ff"); } else { px(4, Y(55), "#d8f8ff"); px(8, Y(54), "#ffffff"); }
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return veh_dutch_tjalk_sailboat_16bit;
},
function(){
const bld_swiss_salt_graduation_tower_16bit = (() => {
  // スイスの製塩枝条架　12fps・48コマ
  const N = 68, PAD = 0, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let cur = main;

  const cache = {};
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
    x += PAD; y += PAD;
    if (v && x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) cur[y * N + x] = col(v);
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const pool = [];
  let depth = 0;
  function part(draw, edge = K, t = 1) {
    const prev = cur;
    const layer = pool[depth] || (pool[depth] = new Uint32Array(N * N));
    layer.fill(0);
    depth++; cur = layer; draw(); cur = prev; depth--;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) { prev[i] = layer[i]; continue; }
        if (!e) continue;
        for (let k = 1; k <= t; k++) {
          if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) { prev[i] = e; break; }
        }
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function htube(y0, y1, ramp, d) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function grad(ax, ay, bx, by, ramp, d = 0.8) {
    const dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - ax) * dx + (y - ay) * dy) / len, x, y, d);
  }
  function spark(x, y, r, c = "#fff3a0", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    }, edge);
  }

  const TIMBER = ["#3c1c0c", "#643418", "#8c5024", "#b47434", "#dca058"];
  function hash(x, y) { return ((x * 73 + y * 151 + (x * y) % 37) % 17 + 17) % 17; }
  function art(t) {
    // 屋根
    part(() => poly([[18, 6], [49, 6], [57, 15], [10, 15]], grad(20, 6, 34, 17, ["#dc7040", "#b84c28", "#943420", "#702414"])), "#24080c");
    for (let y = 9; y <= 12; y += 3) for (let x = 17 + (y % 2) * 2; x < 52; x += 5) path([[x, y], [x + 2, y + 1]], "#702414");
    path([[19, 7], [48, 7]], "#f4a070");
    // 樋と塩水
    part(() => rect(10, 16, 48, 5, htube(15, 22, TIMBER)), "#1c0c04");
    rect(13, 17, 42, 2, "#54b8ec");
    for (let x = 13; x < 55; x++) if ((x + Math.floor(t / 2)) % 8 < 3) px(x, 17, "#e8fcff");
    // 小枝の壁
    part(() => poly([[15, 22], [52, 22], [56, 52], [11, 52]], (x, y) => {
      const h = hash(x, y), k = hash(x + Math.floor(y / 2), Math.floor(y / 3));
      let i = h < 3 ? 0 : h < 8 ? 1 : h < 13 ? 2 : h < 15 ? 3 : 2;
      if (k < 3) i = Math.max(0, i - 1);
      if ((x + y * 2 + k) % 9 < 2) i = Math.min(4, i + 1);
      return ["#2c1808", "#54300c", "#7c4c18", "#a87430", "#d8aa5c"][i];
    }), "#1c0c04");
    for (const [x, y, d] of [[13, 30, -1], [12, 40, -1], [11, 48, -1], [54, 28, 1], [55, 38, 1], [57, 47, 1]]) { path([[x, y], [x + d * 3, y + 2]], "#7c4c18"); px(x + d * 2, y - 1, "#a87430"); }
    // 塩の結晶
    for (const [x, y] of [[19, 47], [20, 48], [30, 49], [42, 46], [43, 47], [50, 49], [25, 50], [36, 50]]) px(x, y, "#f4f8ff");
    // 木の骨組み
    part(() => {
      for (const [a, b] of [[14, 10], [33, 33], [52, 55]]) line(a, 21, b, 54, TIMBER[3], 3);
    }, "#1c0c04");
    part(() => rect(12, 36, 43, 2, TIMBER[3]), "#1c0c04");
    path([[13, 36], [54, 36]], TIMBER[4]);
    for (const [a, b] of [[14, 10], [33, 33], [52, 55]]) line(a, 21, b, 54, TIMBER[4]);
    // 滴り落ちる塩水
    for (let i = 0; i < 11; i++) {
      const x = [17, 20, 24, 27, 30, 38, 41, 44, 47, 50, 22][i];
      const q = (t * 2 + i * 29) % 48;
      const y = 22 + Math.round(q * 0.62);
      if (y > 50) continue;
      px(x, y, "#ffffff"); px(x, y - 1, "#b4ecff"); px(x, y - 2, "#6cc4f0");
      if (q % 16 < 3) { px(x + 1, y, "#e8fcff"); px(x - 1, y, "#b4ecff"); }
    }
    // 受け槽
    part(() => { poly([[8, 53], [59, 53], [57, 62], [10, 62]], htube(52, 64, TIMBER)); }, "#1c0c04");
    rect(10, 53, 48, 2, "#54b8ec"); path([[9, 58], [58, 58]], TIMBER[0]);
    for (let x = 16; x < 56; x += 10) path([[x, 55], [x, 61]], TIMBER[1]);
    for (const x of [13, 52]) rect(x, 56, 2, 2, "#c8d0e0");
    // 霧
    for (let i = 0; i < 4; i++) {
      const q = ((t + i * 12) % 48) / 48;
      const left = i % 2 === 0;
      const x = left ? 14 - q * 5 : 53 + q * 5;
      const y = 52 - q * 16 - (i > 1 ? 5 : 0);
      const r = 2 + Math.sin(q * Math.PI) * 2.4;
      if (q > 0.93) continue;
      part(() => {
        oval(x, y, r, r * 0.65, "#e4eefc"); oval(x + (left ? 2.5 : -2.5), y - 1.5, r * 0.7, r * 0.55, "#f8fbff");
      }, "#94a8d0");
    }
    const g = t % 24;
    if (g < 7) spark(58, 10, [1, 2, 3, 3, 2, 1, 1][g], "#e8fcff");
    if (g > 11 && g < 18) spark(8, 21, [1, 2, 3, 2, 1, 1][g - 12], "#e8fcff");
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bld_swiss_salt_graduation_tower_16bit;
},
function(){
const eq_cloud_feather_boots_16bit = (() => {
  // 雲羽の空駆けブーツ　12fps・48コマ
  const N = 72, PAD = 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let cur = main;

  const cache = {};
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
    x += PAD; y += PAD;
    if (v && x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) cur[y * N + x] = col(v);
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const pool = [];
  let depth = 0;
  function part(draw, edge = K, t = 1) {
    const prev = cur;
    const layer = pool[depth] || (pool[depth] = new Uint32Array(N * N));
    layer.fill(0);
    depth++; cur = layer; draw(); cur = prev; depth--;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) { prev[i] = layer[i]; continue; }
        if (!e) continue;
        for (let k = 1; k <= t; k++) {
          if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) { prev[i] = e; break; }
        }
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function htube(y0, y1, ramp, d) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function grad(ax, ay, bx, by, ramp, d = 0.8) {
    const dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - ax) * dx + (y - ay) * dy) / len, x, y, d);
  }
  function spark(x, y, r, c = "#fff3a0", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    }, edge);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const SNOW = ["#8c94bc", "#b4c0e0", "#d8e2f6", "#f2f6ff", "#ffffff"];
  const SKYB = ["#1c5ca8", "#2c84d0", "#54b0ec", "#94d8fc", "#d0f2ff"];
  function cloud(x, y, s) {
    part(() => {
      oval(x, y, 4.5 * s, 3.4 * s, ball(x, y - 1, 6 * s, 5 * s, SNOW));
      oval(x + 4 * s, y + 1, 3.2 * s, 2.6 * s, ball(x + 4 * s, y, 5 * s, 4 * s, SNOW));
      oval(x - 3.5 * s, y + 1.5, 2.8 * s, 2.2 * s, ball(x - 3.5 * s, y, 4 * s, 4 * s, SNOW));
    }, "#3c5890");
  }
  function boot(x, y, far, flap) {
    const P = a => a.map(([u, v]) => [x + u, y + v]);
    const W = far ? SNOW.slice(0, 4) : SNOW.slice(1);
    // 靴底
    part(() => poly(P([[0, 25], [3, 27], [27, 27], [30, 24], [31, 29], [28, 31], [3, 31], [0, 28]]), htube(y + 24, y + 33, SKYB.slice(0, 4))), "#14244c");
    // 本体
    part(() => poly(P([[0, 24], [1, 20], [5, 17], [13, 15], [15, 9], [15, 1], [29, 1], [28, 10], [30, 18], [30, 25], [27, 27], [3, 27]]), ball(x + 16, y + 12, 22, 24, W, 0.5)), "#24305c");
    part(() => poly(P([[0, 23], [1, 20], [5, 18], [9, 18], [10, 23], [9, 27], [3, 27]]), ball(x + 4, y + 21, 9, 8, SKYB)), "#24305c");
    part(() => rect(x + 14, y, 17, 4, htube(y - 1, y + 5, SKYB)), "#14244c");
    // 編み上げ紐
    for (let k = 0; k < 4; k++) {
      const u = 16 - k * 1.4, v = 6 + k * 3.4;
      path(P([[u, v], [u + 6, v + 2]]), SKYB[1]);
      path(P([[u + 6, v], [u, v + 2]]), SKYB[2]);
      px(x + u, y + v, "#f4c428"); px(x + u + 6, y + v, "#f4c428");
    }
    path(P([[17, 4], [13, 2]]), SKYB[1], 2); path(P([[18, 4], [21, 8]]), SKYB[1]);
    path(P([[11, 25], [26, 25]]), SKYB[2]);
    // 銀翼
    const f = Math.round(flap * 3);
    const feathers = [[[25, 15], [33, 6 - f], [42, 2 - f * 2], [38, 9 - f], [29, 18]], [[27, 17], [36, 12 - f], [43, 9 - f], [38, 16], [29, 20]], [[27, 19], [35, 17], [40, 17], [36, 21], [28, 22]]];
    for (const q of feathers) part(() => poly(P(q), grad(x + 26, y + 20, x + 40, y + 4, ["#8c9cc4", "#c4d4f0", "#eef4ff", "#ffffff"])), "#2c3c68");
    path(P([[27, 16], [34, 8 - f], [40, 4 - f * 2]]), "#ffffff");
    part(() => oval(x + 27, y + 18, 3, 3, ball(x + 27, y + 18, 4, 4, ["#8c5c08", "#d4a010", "#ffd838", "#fff8b0"])), "#4c2c04");
  }
  function art(t) {
    const b1 = Math.round(2 * wave(t, 24));
    const b2 = Math.round(2 * wave(t, 24, -1.2));
    boot(15, 7 + b2, true, wave(t, 16, -1));
    cloud(46, 34 + b2 + Math.round(wave(t, 12)), 0.85);
    boot(6, 24 + b1, false, wave(t, 16));
    cloud(39, 53 + b1 - Math.round(wave(t, 12, 1)), 1.15);
    // 浮揚の粒
    for (const [x, k] of [[12, 0], [22, 16], [31, 32]]) {
      const q = ((t + k) % 48) / 48;
      path([[x - q * 3, 59 + q * 3], [x + 3 - q * 3, 59 + q * 3]], q < 0.6 ? "#54b0ec" : "#94d8fc");
    }
    const g = t % 24;
    if (g < 7) spark(11, 14, [1, 2, 3, 3, 2, 1, 1][g], "#94d8fc");
    if (g > 11 && g < 19) spark(57, 46, [1, 2, 3, 3, 2, 1, 1][g - 12]);
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return eq_cloud_feather_boots_16bit;
},
function(){
const nat_milkweed_pod_fluff_16bit = (() => {
  // 割れたトウワタの実　12fps・48コマ
  const N = 68, PAD = 0, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let cur = main;

  const cache = {};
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
    x += PAD; y += PAD;
    if (v && x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3) cur[y * N + x] = col(v);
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const pool = [];
  let depth = 0;
  function part(draw, edge = K, t = 1) {
    const prev = cur;
    const layer = pool[depth] || (pool[depth] = new Uint32Array(N * N));
    layer.fill(0);
    depth++; cur = layer; draw(); cur = prev; depth--;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) { prev[i] = layer[i]; continue; }
        if (!e) continue;
        for (let k = 1; k <= t; k++) {
          if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) { prev[i] = e; break; }
        }
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function grad(ax, ay, bx, by, ramp, d = 0.8) {
    const dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - ax) * dx + (y - ay) * dy) / len, x, y, d);
  }
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
        const ex = x - x0 - k * dx, ey = y - y0 - k * dy, w = r0 + (r1 - r0) * k;
        if (ex * ex + ey * ey > w * w + 0.3) continue;
        if (typeof ramp === "string") px(x, y, ramp);
        else px(x, y, pick(ramp, ((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2, x, y));
      }
    }
  }
  function spark(x, y, r, c = "#fff3a0", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
    }, edge);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const POD = ["#1c4414", "#2c6420", "#488c2c", "#6cb03c", "#98d054", "#c8ec84"];
  const SILK = ["#9c9cc0", "#c4c8e0", "#e4e8f6", "#f8faff", "#ffffff"];
  function seed(x, y, a) {
    const c = Math.cos(a), s = Math.sin(a);
    part(() => cap(x - c * 2, y - s * 2, x + c * 2, y + s * 2, 1.8, 1.4, ["#4c2408", "#7c3c10", "#ac6020", "#d48c40"]), "#24100c");
  }
  function tuft(x, y, a, r, withSeed) {
    part(() => {
      for (let i = -4; i <= 4; i++) {
        const th = a + i * 0.34;
        const len = r * (1 - Math.abs(i) * 0.06);
        line(x, y, x + Math.cos(th) * len, y + Math.sin(th) * len, i % 2 ? "#e4e8f6" : "#ffffff");
      }
      oval(x + Math.cos(a) * 2, y + Math.sin(a) * 2, 1.6, 1.6, "#ffffff");
    }, "#7478a8");
    if (withSeed) seed(x - Math.cos(a) * 2, y - Math.sin(a) * 2, a);
  }
  function art(t) {
    const sw = wave(t, 48);
    // 茎と葉
    part(() => path([[5, 62], [10, 58], [15, 54], [19, 50]], POD[2], 3), "#0c2408");
    part(() => poly([[12, 57], [19, 57], [28, 59], [35, 63], [24, 63], [16, 61]], grad(14, 56, 30, 64, POD.slice(1).reverse())), "#0c2408");
    path([[13, 57], [23, 60], [32, 62]], POD[5]);
    // 奥側の殻
    part(() => poly([[17, 50], [13, 40], [14, 31], [18, 36], [23, 40], [31, 40], [41, 33], [48, 21], [52, 12], [54, 26], [50, 39], [42, 49], [32, 54], [23, 55]], grad(20, 30, 40, 50, ["#e8f4b0", "#c8e088", "#98c060"])), "#0c2408");
    // 溢れる絹綿
    const puffs = [[23, 35, 8], [31, 27, 9], [41, 20, 7.5], [29, 39, 7], [38, 32, 7.5], [45, 27, 5]];
    part(() => {
      for (const [x, y, r] of puffs) {
        const ox = x + sw * (y < 32 ? 1.3 : 0.5);
        oval(ox, y, r, r * 0.9, ball(ox, y, r * 1.5, r * 1.4, SILK));
        for (let k = 0; k < 7; k++) {
          const th = 2.6 + k * 0.55;
          line(ox, y, ox + Math.cos(th) * (r + 3), y + Math.sin(th) * (r + 3), "#f8faff");
        }
      }
    }, "#6c70a4");
    for (const [x, y, r] of puffs) {
      const ox = x + sw * (y < 32 ? 1.3 : 0.5);
      for (let k = -1; k <= 1; k++) path([[ox + r - 3, y + 3 + k], [ox - r + 2, y - 2 + k * 4]], k ? "#c4c8e0" : "#ffffff");
    }
    for (const [x, y, a] of [[29, 36, -0.8], [38, 27, -1], [37, 39, -0.5]]) seed(x + sw * 0.5, y, a);
    // 手前側の莢
    part(() => poly([[18, 51], [23, 49], [32, 46], [41, 39], [47, 28], [52, 12], [55, 27], [52, 39], [44, 50], [33, 56], [23, 56]], ball(38, 41, 21, 21, POD, 0.6)), "#0c2408");
    path([[23, 52], [33, 49], [43, 42], [49, 31], [52, 18]], POD[5]);
    path([[26, 54], [36, 51], [45, 44], [51, 34]], POD[2]);
    for (const [x, y] of [[31, 53], [38, 49], [43, 46], [47, 40], [51, 30], [42, 50], [48, 37]]) { px(x, y, POD[5]); px(x + 1, y + 1, POD[1]); }
    // 風に飛び立つ綿毛
    for (let i = 0; i < 4; i++) {
      const q = ((t + i * 12) % 48) / 48;
      const x = 30 + q * 26 + Math.sin(q * 7 + i) * 2;
      const y = 20 - q * 9 + (i % 2) * 5 + Math.sin(q * 9 + i * 2) * 2;
      const r = q < 0.15 ? 3 + q * 24 : q > 0.88 ? Math.max(2, 6.6 - (q - 0.88) * 40) : 6.6;
      tuft(Math.min(55, x), Math.max(11, y), -0.9 + Math.sin(q * 6 + i) * 0.35, r, true);
    }
    const g = t % 24;
    if (g < 7) spark(14, 18, [1, 2, 3, 3, 2, 1, 1][g], "#e4e8f6");
    if (g > 11 && g < 19) spark(58, 48, [1, 2, 3, 3, 2, 1, 1][g - 12]);
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return nat_milkweed_pod_fluff_16bit;
},
function(){
const mon_mosaic_tile_gecko_16bit = (() => {
  const S = 68, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const K = "#251728", W = "#fffefb";
  const base = new Uint32Array(N);
  const pool = [new Uint32Array(N), new Uint32Array(N), new Uint32Array(N)];
  let g = base, depth = 0;
  const memo = {};
  function u32(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = u32(c);
  }
  function tone(r, k) { return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k]; }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const p = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), q = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = p * p + q * q;
        if (d > 1) continue;
        if (typeof r === "string") { px(x, y, r); continue; }
        const l = -0.45 * (p * ca - q * sa) - 0.55 * (p * sa + q * ca) + 0.7 * Math.sqrt(1 - d);
        px(x, y, tone(r, Math.floor((l + 0.4) / 1.4 * r.length)));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > (w + 0.25) * (w + 0.25)) continue;
        if (typeof r === "string") { px(x, y, r); continue; }
        const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
        px(x, y, tone(r, Math.floor((l + 1) / 2 * r.length)));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w > 1) rect(x, y, w, w, c); else px(x, y, c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 現在の層で塗られている画素だけを塗り替える
  function tint(fn) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        if (!g[y * S + x]) continue;
        const c = fn(x, y);
        if (c) g[y * S + x] = u32(c);
      }
    }
  }
  // 部品ごとに層へ描いて輪郭を付けてから重ねる
  function part(fn, edge) {
    const prev = g, t = pool[depth++];
    t.fill(0);
    g = t; fn(); g = prev; depth--;
    const e = edge === null ? 0 : u32(edge || K);
    if (e) {
      for (let i = S; i < N - S; i++) {
        if (!t[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = e;
      }
    }
    for (let i = 0; i < N; i++) if (t[i]) prev[i] = t[i];
  }
  function spark(x, y, r, c, edge) {
    if (r < 0) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      px(x, y, W);
      for (let k = 1; k <= r; k++) {
        const col = k === r ? c || "#ffe36a" : W;
        px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
      }
    }, edge === undefined ? "#6a5688" : edge);
  }
  function twinkle(f, at, x, y, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, [0, 1, 2, 2, 3, 3, 2, 2, 1, 0][t], c, edge);
  }
  function mod(a, b) { return ((a % b) + b) % b; }

  const BLUE = ["#173a7a", "#2058b8", "#3f86de", "#8cc4f4"];
  const TILE = ["#9bb4d4", "#c9dcef", "#eef6ff", "#ffffff"];
  function mosaic(f) {
    tint((x, y) => {
      const dx = mod(x - 34 + 3, 7) - 3, dy = mod(y - 33 + 3, 7) - 3;
      const m = Math.abs(dx) + Math.abs(dy);
      const s = (x - 34) * 0.6 + (y - 32) * 0.25;
      const k = s < -4 ? 3 : s < 3 ? 2 : s < 7 ? 1 : 0;
      const lit = mod(f * 1.0 - (x + y) * 0.7, 24) < 4;
      if (m === 0) return lit ? "#fff4a0" : "#f2c14a";
      if (m <= 2 && (dx === 0 || dy === 0 || m === 2)) {
        if (m === 2 && dx !== 0 && dy !== 0) return lit ? "#a8ecff" : BLUE[Math.min(3, k + 1)];
        return lit ? "#4fd0ff" : BLUE[Math.max(0, k - 1) + (k > 2 ? 0 : 0)];
      }
      if (Math.abs(dx) === 3 && Math.abs(dy) === 3) return BLUE[1];
      if (Math.abs(dx) === 3 || Math.abs(dy) === 3) return TILE[Math.max(0, k - 1)];
      return TILE[k];
    });
  }
  function leg(x0, y0, x1, y1, x2, y2, f) {
    part(() => {
      cap(x0, y0, x1, y1, 3.2, 2.6, BLUE.slice(1));
      cap(x1, y1, x2, y2, 2.4, 2, BLUE.slice(1));
      const dir = x2 < 34 ? -1 : 1, up = y2 < 34 ? -1 : 1;
      for (const [ox, oy] of [[4 * dir, -1 * up], [3 * dir, 3 * up], [-1 * dir, 4 * up]]) {
        line(x2, y2, x2 + ox, y2 + oy, "#8cc4f4");
        ell(x2 + ox, y2 + oy, 1.3, 1.3, ["#5f9fe0", "#cdeaff"]);
      }
    });
  }
  function art(f, t) {
    const wag = Math.sin(t * 2);
    const tail = [];
    for (let i = 0; i <= 44; i++) {
      const s = i / 44;
      let x, y;
      if (s < 0.38) {
        const q = s / 0.38;
        x = 34 + 10 * q * q + wag * q; y = 43 + 12 * q;
      } else {
        const q = (s - 0.38) / 0.62, a = Math.PI * 0.75 - q * Math.PI * 2.2, r = 9.5 - q * 6;
        x = 44 + wag * (1 + q * 2) + 6.5 + Math.cos(a) * r; y = 48.5 + Math.sin(a) * r * 0.95;
      }
      tail.push([x, y, 3.4 - 2.4 * s]);
    }
    part(() => {
      for (let i = 1; i < tail.length; i++) cap(tail[i - 1][0], tail[i - 1][1], tail[i][0], tail[i][1], tail[i - 1][2], tail[i][2], BLUE.slice(1));
      for (let i = 3; i < tail.length - 8; i += 5) ell(tail[i][0], tail[i][1], 0.8, 0.8, mod(f - i, 24) < 4 ? "#aef0ff" : "#eef6ff");
    });
    leg(29, 27, 18, 29, 14, 22, f);
    leg(39, 27, 50, 29, 54, 22, f);
    leg(29, 39, 19, 40, 16, 48, f);
    leg(39, 36, 49, 35, 53, 39, f);
    part(() => { ell(34, 34, 10, 13, TILE); mosaic(f); });
    part(() => {
      ell(34, 18, 12, 10, TILE);
      ell(34, 10.5, 7, 4, TILE);
      mosaic(f);
      ell(34, 20, 8, 5.5, ["#d5e6f7", "#eef6ff", "#ffffff"]);
      ell(34, 11, 2.2, 2.2, BLUE[2]); px(34, 11, "#f2c14a");
      px(31, 10, BLUE[1]); px(37, 10, BLUE[1]);
    });
    for (const s of [-1, 1]) {
      const ex = 34 + s * 10;
      part(() => ell(ex, 16, 5, 5, ["#2b62b8", "#4d93e4", "#a9d5f8"]));
      if (f >= 33 && f <= 35) { rect(ex - 3, 16, 7, 1, K); continue; }
      ell(ex, 16, 3.3, 3.6, "#f9cf52");
      ell(ex, 16.5, 2.2, 3, K);
      rect(ex - 2, 14, 2, 2, W); px(ex + 1, 18, W);
    }
    px(31, 16, "#4a6a9c"); px(37, 16, "#4a6a9c");
    path([[29, 21], [31, 23], [34, 23], [37, 23], [39, 21]], K);
    rect(33, 24, 3, 1, "#ff8a9e");
    rect(24, 21, 3, 2, "#ff9fb4"); rect(42, 21, 3, 2, "#ff9fb4");
    twinkle(f, 4, 10, 36, "#7fd8ff");
    twinkle(f, 22, 56, 12, "#7fd8ff");
    twinkle(f, 36, 14, 57, "#ffe36a");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0); g = base; depth = 0;
    art(f, f / 48 * TAU);
    screen.set(base);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_mosaic_tile_gecko_16bit;
},
function(){
const char_ice_harvester_saw_16bit = (() => {
  const S = 68, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const K = "#251728", W = "#fffefb";
  const base = new Uint32Array(N);
  const pool = [new Uint32Array(N), new Uint32Array(N), new Uint32Array(N)];
  let g = base, depth = 0;
  const memo = {};
  function u32(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = u32(c);
  }
  function tone(r, k) { return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k]; }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const p = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), q = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = p * p + q * q;
        if (d > 1) continue;
        if (typeof r === "string") { px(x, y, r); continue; }
        const l = -0.45 * (p * ca - q * sa) - 0.55 * (p * sa + q * ca) + 0.7 * Math.sqrt(1 - d);
        px(x, y, tone(r, Math.floor((l + 0.4) / 1.4 * r.length)));
      }
    }
  }
  // 多角形。ramp は暗い順で、左上ほど明るくする
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(c); x++) {
        let inside = false;
        const tx = x + 0.01, ty = y + 0.02;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ty) !== (yj > ty) && tx < (xj - xi) * (ty - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (!inside) continue;
        if (typeof r === "string") { px(x, y, r); continue; }
        const l = 1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5);
        px(x, y, tone(r, Math.floor(l * r.length)));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > (w + 0.25) * (w + 0.25)) continue;
        if (typeof r === "string") { px(x, y, r); continue; }
        const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
        px(x, y, tone(r, Math.floor((l + 1) / 2 * r.length)));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w > 1) rect(x, y, w, w, c); else px(x, y, c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 部品ごとに層へ描いて輪郭を付けてから重ねる
  function part(fn, edge) {
    const prev = g, t = pool[depth++];
    t.fill(0);
    g = t; fn(); g = prev; depth--;
    const e = edge === null ? 0 : u32(edge || K);
    if (e) {
      for (let i = S; i < N - S; i++) {
        if (!t[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = e;
      }
    }
    for (let i = 0; i < N; i++) if (t[i]) prev[i] = t[i];
  }
  function spark(x, y, r, c, edge) {
    if (r < 0) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      px(x, y, W);
      for (let k = 1; k <= r; k++) {
        const col = k === r ? c || "#ffe36a" : W;
        px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
      }
    }, edge === undefined ? "#6a5688" : edge);
  }
  function twinkle(f, at, x, y, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, [0, 1, 2, 2, 3, 3, 2, 2, 1, 0][t], c, edge);
  }
  function mod(a, b) { return ((a % b) + b) % b; }

  const ICE = ["#3f79b8", "#62a6da", "#93d0f0", "#c8edfb", "#f2fdff"];
  const COAT = ["#661026", "#96182c", "#c92a30", "#ea5240", "#ff8362"];
  function art(f, t) {
    const d = Math.round(Math.sin(t * 2) * 3);
    const bob = Math.round(Math.sin(t * 2));
    part(() => {
      poly([[6, 51], [13, 46], [58, 46], [62, 51], [58, 56], [9, 56]], ["#9fd0ee", "#c4e8f8", "#e6f8ff", "#ffffff"]);
      poly([[6, 51], [9, 56], [58, 56], [62, 51], [62, 56], [57, 61], [10, 61], [6, 57]], ICE.slice(0, 4));
      path([[12, 58], [18, 60], [24, 58]], ICE[3]);
      path([[42, 59], [50, 58], [55, 60]], ICE[3]);
      path([[24, 51], [30, 54], [38, 53], [44, 55]], "#7fb8dc");
    });
    part(() => {
      poly([[7, 37], [11, 33], [21, 33], [17, 37]], ["#c8edfb", "#e6f9ff", "#ffffff"]);
      poly([[7, 37], [17, 37], [17, 50], [7, 50]], ICE.slice(1));
      poly([[17, 37], [21, 33], [21, 46], [17, 50]], ICE.slice(0, 3));
      line(8, 38, 8, 46, "#ffffff"); line(9, 38, 9, 41, "#ffffff");
      line(10, 47, 15, 40, "#c8edfb"); line(12, 48, 15, 44, "#c8edfb");
      line(17, 37, 17, 49, "#dff6ff");
    });
    part(() => {
      cap(44, 43, 41, 52, 3.6, 3.2, ["#28304e", "#3a4870", "#586a98"]);
      cap(52, 43, 55, 52, 3.6, 3.2, ["#28304e", "#3a4870", "#586a98"]);
      ell(39, 54, 5.5, 3, ["#3c2012", "#6a3a1c", "#98592c"]);
      ell(56, 54, 5.5, 3, ["#3c2012", "#6a3a1c", "#98592c"]);
    });
    part(() => {
      poly([[41, 27 + bob], [53, 27 + bob], [59, 44], [57, 47], [39, 47], [38, 43]], COAT);
      ell(48, 31 + bob, 9.5, 7, COAT.slice(1));
      rect(39, 44, 20, 3, "#fff3e2"); rect(50, 45, 9, 2, "#dcc3b4");
      rect(40, 39 + bob, 18, 2, "#5a2e18"); rect(46, 38 + bob, 4, 4, "#f4c24a"); rect(47, 39 + bob, 2, 2, "#8a5a10");
      line(52, 30 + bob, 54, 37 + bob, COAT[0]);
    });
    part(() => { ell(47, 18 + bob, 9, 8.5, ["#c87858", "#eea57e", "#ffcaa2", "#ffdcba"]); });
    part(() => {
      ell(47, 13 + bob, 10, 7.5, ["#0f4a52", "#17707a", "#259a9c", "#54c4bc"]);
      for (let y = 16 + bob; y < 24; y++) g.fill(0, y * S + 30, y * S + 64);
      rect(37, 13 + bob, 21, 4, "#eee4d8");
      for (let x = 38; x < 58; x += 3) line(x, 14 + bob, x, 16 + bob, "#b8a898");
    });
    part(() => ell(49, 5 + bob, 3.4, 3.2, ["#b8b4c8", "#e8e6f0", "#ffffff"]));
    part(() => {
      ell(55, 20 + bob, 3, 4, ["#4a2a18", "#6e4024", "#946038"]);
      ell(48, 25.5 + bob, 7, 3, ["#5a3420", "#80502c", "#a8703c"]);
      ell(41, 24 + bob, 3, 1.6, ["#80502c", "#a8703c"]);
    });
    for (const x of [41, 47]) {
      if (f >= 40 && f <= 41) rect(x, 19 + bob, 2, 1, K);
      else { rect(x, 17 + bob, 2, 3, K); px(x, 17 + bob, W); }
    }
    ell(44, 21 + bob, 1.4, 1.4, "#e8886c");
    rect(49, 21 + bob, 3, 2, "#ff8f80");
    part(() => {
      const top = 32 + d;
      poly([[24, top], [30, top], [28, 57], [23, 57]], ["#4a5876", "#7b8ba8", "#aebcd2", "#e4ecf8"]);
      for (let y = top + 6; y < 53; y += 4) poly([[25, y], [19, y + 3], [24, y + 4]], "#c8d4e8");
      line(28, top + 3, 26, 53, "#ffffff");
      cap(21, top - 2, 34, top - 2, 2, 2, ["#5a3014", "#8e5626", "#c4843c", "#eab062"]);
    });
    part(() => {
      cap(45, 30 + bob, 41, 38 + d * 0.6, 3.6, 3, COAT.slice(1));
      cap(41, 38 + d * 0.6, 32, 31 + d, 3, 2.6, COAT.slice(1));
    });
    part(() => { ell(31, 30 + d, 3.4, 3, ["#1c2c40", "#2e4a66", "#4a7094"]); ell(23, 30 + d, 2.8, 2.6, ["#1c2c40", "#2e4a66", "#4a7094"]); });
    rect(33, 31 + d, 2, 3, "#fff3e2");
    for (let i = 0; i < 9; i++) {
      const k = mod(f + i * 5, 12) / 12, s = i % 2 ? 1 : -1;
      const x = 24 + s * (2 + k * (5 + i % 4 * 2)), y = 51 - Math.sin(k * Math.PI) * (4 + i % 3 * 3);
      if (k < 0.55) part(() => rect(x, y, 2, 2, W), "#5f97c4");
      else part(() => px(x, y, "#e4f8ff"), "#5f97c4");
    }
    twinkle(f, 6, 14, 34, "#9fe4ff");
    twinkle(f, 30, 10, 14, "#9fe4ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0); g = base; depth = 0;
    art(f, f / 48 * TAU);
    screen.set(base);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_ice_harvester_saw_16bit;
},
function(){
const tool_leather_edge_creaser_16bit = (() => {
  const S = 68, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const K = "#251728", W = "#fffefb";
  const base = new Uint32Array(N);
  const pool = [new Uint32Array(N), new Uint32Array(N), new Uint32Array(N)];
  let g = base, depth = 0;
  const memo = {};
  function u32(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = u32(c);
  }
  function tone(r, k) { return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k]; }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const p = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), q = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = p * p + q * q;
        if (d > 1) continue;
        if (typeof r === "string") { px(x, y, r); continue; }
        const l = -0.45 * (p * ca - q * sa) - 0.55 * (p * sa + q * ca) + 0.7 * Math.sqrt(1 - d);
        px(x, y, tone(r, Math.floor((l + 0.4) / 1.4 * r.length)));
      }
    }
  }
  // 多角形。ramp は暗い順で、左上ほど明るくする
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(c); x++) {
        let inside = false;
        const tx = x + 0.01, ty = y + 0.02;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ty) !== (yj > ty) && tx < (xj - xi) * (ty - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (!inside) continue;
        if (typeof r === "string") { px(x, y, r); continue; }
        const l = 1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5);
        px(x, y, tone(r, Math.floor(l * r.length)));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > (w + 0.25) * (w + 0.25)) continue;
        if (typeof r === "string") { px(x, y, r); continue; }
        const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
        px(x, y, tone(r, Math.floor((l + 1) / 2 * r.length)));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w > 1) rect(x, y, w, w, c); else px(x, y, c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  // 部品ごとに層へ描いて輪郭を付けてから重ねる
  function part(fn, edge) {
    const prev = g, t = pool[depth++];
    t.fill(0);
    g = t; fn(); g = prev; depth--;
    const e = edge === null ? 0 : u32(edge || K);
    if (e) {
      for (let i = S; i < N - S; i++) {
        if (!t[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = e;
      }
    }
    for (let i = 0; i < N; i++) if (t[i]) prev[i] = t[i];
  }
  function spark(x, y, r, c, edge) {
    if (r < 0) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      px(x, y, W);
      for (let k = 1; k <= r; k++) {
        const col = k === r ? c || "#ffe36a" : W;
        px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
      }
    }, edge === undefined ? "#6a5688" : edge);
  }
  function twinkle(f, at, x, y, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, [0, 1, 2, 2, 3, 3, 2, 2, 1, 0][t], c, edge);
  }
  function mod(a, b) { return ((a % b) + b) % b; }

  const WOOD = ["#1f0d0a", "#3b1a10", "#5c2c18", "#884a26", "#b87440"];
  const BRASS = ["#6a4008", "#a86c10", "#dca024", "#ffd24e", "#fff2a8"];
  const HIDE = ["#6e3414", "#94481c", "#b86228", "#d8863c", "#f0aa5c"];
  function art(f, t) {
    const dx = Math.round(Math.sin(t) * 5) + 1;
    part(() => {
      poly([[5, 49], [13, 45], [62, 45], [55, 52], [5, 52]], HIDE.slice(2));
      poly([[5, 52], [55, 52], [55, 62], [5, 62]], HIDE.slice(0, 4));
      poly([[55, 52], [62, 45], [62, 55], [55, 62]], HIDE.slice(0, 2));
      line(6, 52, 54, 52, "#ffc478");
      for (let x = 8; x < 53; x += 5) { line(x, 58, x + 2, 57, "#ffe8c0"); px(x + 3, 58, HIDE[0]); }
      line(7, 55, 53, 55, "#7a3a18");
    });
    const tipx = 18 + dx;
    line(7, 49, tipx - 1, 49, "#7a3414");
    line(7, 50, tipx - 1, 50, "#ffc070");
    part(() => {
      cap(38 + dx, 25, 50 + dx - 2, 12, 5.2, 7, WOOD);
      ell(48 + dx, 12, 7.5, 7.5, WOOD);
      line(36 + dx, 23, 44 + dx, 11, WOOD[4]);
      line(40 + dx, 27, 47 + dx, 20, WOOD[2]);
      px(45 + dx, 8, "#f0bc84"); rect(43 + dx, 10, 2, 2, "#e0a468");
      path(bez([43 + dx, 19], [48 + dx, 20], [53 + dx, 15], 8), WOOD[1]);
    });
    part(() => {
      cap(37 + dx, 26, 32 + dx, 31, 4.4, 3.8, BRASS);
      line(36 + dx, 23, 41 + dx, 28, BRASS[1]);
      line(31 + dx, 28, 35 + dx, 32, BRASS[4]);
    });
    part(() => cap(32 + dx, 31, 24 + dx, 39, 2.2, 2.4, BRASS));
    part(() => {
      poly([[22 + dx, 34], [29 + dx, 41], [23 + dx, 50], [20 + dx, 49], [22 + dx, 44], [20 + dx, 43], [15 + dx, 50], [12 + dx, 48], [17 + dx, 38]], BRASS);
      line(21 + dx, 36, 14 + dx, 47, BRASS[4]);
      line(26 + dx, 41, 22 + dx, 47, BRASS[1]);
      px(19 + dx, 40, W);
    });
    const glow = mod(f, 24);
    if (glow < 12) { px(13 + dx, 48, "#fff6c0"); px(14 + dx, 48, "#ffb030"); px(21 + dx, 49, "#fff6c0"); }
    for (let i = 0; i < 3; i++) {
      const k = mod(f + i * 8, 24) / 24;
      const x = 8 + dx + i * 3 + Math.sin(k * 6 + i) * 2, y = 43 - k * 22;
      if (k < 0.8) part(() => { px(x, y, "#ffd27a"); px(x + 1, y - 1, "#ffd27a"); if (k < 0.5) px(x, y - 2, "#fff0b8"); }, "#c4622a");
    }
    twinkle(f, 8, 18 + dx, 38, "#ffe36a", null);
    twinkle(f, 32, 46 + dx, 9, "#ffcf8a", null);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0); g = base; depth = 0;
    art(f, f / 48 * TAU);
    screen.set(base);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_leather_edge_creaser_16bit;
},
function(){
const ui_sticky_drawer_slide_16bit = (() => {
  const S = 68, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const K = "#251728", W = "#fffefb";
  const base = new Uint32Array(N);
  const pool = [new Uint32Array(N), new Uint32Array(N), new Uint32Array(N)];
  let g = base, depth = 0;
  const memo = {};
  function u32(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = u32(c);
  }
  function tone(r, k) { return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k]; }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const p = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), q = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = p * p + q * q;
        if (d > 1) continue;
        if (typeof r === "string") { px(x, y, r); continue; }
        const l = -0.45 * (p * ca - q * sa) - 0.55 * (p * sa + q * ca) + 0.7 * Math.sqrt(1 - d);
        px(x, y, tone(r, Math.floor((l + 0.4) / 1.4 * r.length)));
      }
    }
  }
  // 多角形。ramp は暗い順で、左上ほど明るくする
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(c); x++) {
        let inside = false;
        const tx = x + 0.01, ty = y + 0.02;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ty) !== (yj > ty) && tx < (xj - xi) * (ty - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (!inside) continue;
        if (typeof r === "string") { px(x, y, r); continue; }
        const l = 1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5);
        px(x, y, tone(r, Math.floor(l * r.length)));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w > 1) rect(x, y, w, w, c); else px(x, y, c);
    }
  }
  // 部品ごとに層へ描いて輪郭を付けてから重ねる
  function part(fn, edge) {
    const prev = g, t = pool[depth++];
    t.fill(0);
    g = t; fn(); g = prev; depth--;
    const e = edge === null ? 0 : u32(edge || K);
    if (e) {
      for (let i = S; i < N - S; i++) {
        if (!t[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = e;
      }
    }
    for (let i = 0; i < N; i++) if (t[i]) prev[i] = t[i];
  }
  function spark(x, y, r, c, edge) {
    if (r < 0) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      px(x, y, W);
      for (let k = 1; k <= r; k++) {
        const col = k === r ? c || "#ffe36a" : W;
        px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
      }
    }, edge === undefined ? "#6a5688" : edge);
  }
  function twinkle(f, at, x, y, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, [0, 1, 2, 2, 3, 3, 2, 2, 1, 0][t], c, edge);
  }
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(v) { v = clamp(v); return v * v * (3 - 2 * v); }

  const PANEL = ["#1746b0", "#1f62dc", "#2f86ff", "#66b0ff"];
  function box(x, y, w, h, c) {
    rect(x + 1, y, w - 2, h, c);
    rect(x, y + 1, w, h - 2, c);
  }
  function art(f) {
    const open = f < 24 ? ease((f - 3) / 13) : 1 - ease((f - 32) / 12);
    const edge = 60 - Math.round(4 + open * 25);
    part(() => {
      box(6, 9, 56, 50, "#d4dcee");
      box(7, 10, 54, 48, "#ffffff");
    });
    rect(8, 11, 52, 7, "#e4eaf6");
    rect(7, 18, 54, 1, "#8f9cbc");
    ell(11, 14, 1.4, 1.4, "#ff6a6a"); ell(16, 14, 1.4, 1.4, "#ffc440"); ell(21, 14, 1.4, 1.4, "#48c868");
    box(27, 12, 28, 4, "#ffffff");
    const dim = open > 0.5;
    const soft = dim ? "#a7b0c8" : "#cbd4e8", pale = dim ? "#bcc4d8" : "#e2e8f4";
    if (dim) rect(8, 19, 52, 38, "#d3d9e8");
    box(10, 22, 34, 13, pale);
    ell(17, 28, 3.5, 3.5, soft);
    rect(23, 25, 17, 2, soft); rect(23, 30, 12, 2, soft);
    box(10, 38, 16, 15, pale); box(29, 38, 16, 15, pale);
    for (const x of [12, 31]) {
      poly([[x, 47], [x + 4, 42], [x + 7, 45], [x + 9, 43], [x + 12, 47]], soft);
      rect(x, 49, 12, 2, soft);
    }
    box(48, 22, 11, 31, pale);
    part(() => {
      for (let y = 19; y < 58; y++) {
        for (let x = edge; x < 61; x++) {
          if (x === edge && (y === 19 || y === 57)) continue;
          const k = x === edge ? 3 : y < 27 ? 1 : 2;
          px(x, y, PANEL[k]);
        }
      }
      rect(edge + 4, 22, 3, 3, W);
      rect(edge + 9, 23, 11, 2, "#bfe0ff");
      line(edge + 22, 21, edge + 26, 25, W); line(edge + 26, 21, edge + 22, 25, W);
      rect(edge + 2, 27, 26, 1, "#8cc4ff");
      for (let i = 0; i < 3; i++) {
        const y = 31 + i * 8, hot = open > 0.99 && Math.floor((f - 16) / 6) === i && f >= 16;
        if (hot) box(edge + 2, y - 2, 25, 7, "#7cbcff");
        box(edge + 4, y, 4, 3, i === 0 ? "#ffd85a" : i === 1 ? "#8cf0c8" : "#ffa8c0");
        rect(edge + 11, y, 14 - i * 2, 2, W);
        rect(edge + 11, y + 3, 9, 1, "#a8d4ff");
      }
      box(edge + 4, 52, 22, 4, "#154aa8");
      rect(edge + 9, 53, 12, 1, "#a8d4ff");
      for (let y = 0; y < S; y++) g.fill(0, y * S + 61, y * S + S);
    }, "#10307a");
    part(() => box(edge - 3, 32, 4, 12, PANEL[2]), "#10307a");
    line(edge - 1, 36, edge - 2, 38, W); line(edge - 2, 38, edge - 1, 40, W);
    if (open > 0.05 && open < 0.95) {
      const dir = f < 24 ? 0 : 1;
      for (let i = 0; i < 3; i++) {
        const x = dir ? edge - 10 - i : edge - 6 + 0 * i;
        line(x - 1, 28 + i * 10, x - 6 + i, 28 + i * 10, "#4a9cff");
      }
    }
    const press = f < 3 || (f >= 30 && f < 33);
    const cx = f < 24 ? 50 - open * 14 : 36 + (1 - open) * 14, cy = 41 + (press ? 1 : 0) + open * 4;
    part(() => poly([[cx, cy], [cx + 9, cy + 7], [cx + 5, cy + 8], [cx + 7, cy + 13], [cx + 4, cy + 14], [cx + 2, cy + 9], [cx, cy + 11]], ["#c8d0e8", "#ffffff", "#ffffff"]));
    if (press) { line(cx - 4, cy - 3, cx - 2, cy - 1, "#ff9a30"); line(cx + 1, cy - 5, cx + 1, cy - 2, "#ff9a30"); line(cx - 5, cy + 2, cx - 2, cy + 2, "#ff9a30"); }
    twinkle(f, 17, edge + 24, 50, "#bfe4ff", null);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0); g = base; depth = 0;
    art(f, f / 48 * TAU);
    screen.set(base);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_sticky_drawer_slide_16bit;
},
function(){
const ani_rosy_maple_moth_16bit = (() => {
  const S = 68, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const K = "#251728", W = "#fffefb";
  const base = new Uint32Array(N);
  const pool = [new Uint32Array(N), new Uint32Array(N), new Uint32Array(N)];
  let g = base, depth = 0;
  const memo = {};
  function u32(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = u32(c);
  }
  function tone(r, k) { return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k]; }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const p = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), q = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = p * p + q * q;
        if (d > 1) continue;
        if (typeof r === "string") { px(x, y, r); continue; }
        const l = -0.45 * (p * ca - q * sa) - 0.55 * (p * sa + q * ca) + 0.7 * Math.sqrt(1 - d);
        px(x, y, tone(r, Math.floor((l + 0.4) / 1.4 * r.length)));
      }
    }
  }
  // 多角形。ramp は暗い順で、左上ほど明るくする
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(c); x++) {
        let inside = false;
        const tx = x + 0.01, ty = y + 0.02;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ty) !== (yj > ty) && tx < (xj - xi) * (ty - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (!inside) continue;
        if (typeof r === "string") { px(x, y, r); continue; }
        const l = 1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5);
        px(x, y, tone(r, Math.floor(l * r.length)));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > (w + 0.25) * (w + 0.25)) continue;
        if (typeof r === "string") { px(x, y, r); continue; }
        const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
        px(x, y, tone(r, Math.floor((l + 1) / 2 * r.length)));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w > 1) rect(x, y, w, w, c); else px(x, y, c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  // 部品ごとに層へ描いて輪郭を付けてから重ねる
  function part(fn, edge) {
    const prev = g, t = pool[depth++];
    t.fill(0);
    g = t; fn(); g = prev; depth--;
    const e = edge === null ? 0 : u32(edge || K);
    if (e) {
      for (let i = S; i < N - S; i++) {
        if (!t[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = e;
      }
    }
    for (let i = 0; i < N; i++) if (t[i]) prev[i] = t[i];
  }
  function spark(x, y, r, c, edge) {
    if (r < 0) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      px(x, y, W);
      for (let k = 1; k <= r; k++) {
        const col = k === r ? c || "#ffe36a" : W;
        px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
      }
    }, edge === undefined ? "#6a5688" : edge);
  }
  function twinkle(f, at, x, y, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, [0, 1, 2, 2, 3, 3, 2, 2, 1, 0][t], c, edge);
  }

  const PINK = ["#a81e62", "#d83a80", "#f8609c", "#ff92bc", "#ffc4da"];
  const LEMON = ["#c88a10", "#efb820", "#ffdc3c", "#fff078", "#fffbc4"];
  function wing(s, k, lift, f) {
    const P = (x, y) => [34 + s * x * k, y - lift * (x / 28)];
    part(() => {
      poly([P(3, 41), P(14, 39), P(23, 43), P(24, 50), P(19, 57), P(12, 58), P(5, 51)], LEMON);
      poly([P(9, 55), P(19, 57), P(24, 50), P(23, 44), P(18, 50), P(12, 52)], PINK.slice(1, 4));
      line(P(5, 43)[0], P(5, 43)[1], P(14, 49)[0], P(14, 49)[1], LEMON[1]);
    });
    part(() => {
      const top = [P(3, 29), P(10, 18), P(20, 13), P(28, 12), P(29, 18), P(27, 28), P(22, 39), P(13, 42), P(4, 39)];
      poly(top, PINK.slice(1));
      poly([P(4, 30), P(12, 23), P(23, 18), P(25, 22), P(22, 30), P(15, 36), P(5, 37)], LEMON.slice(1));
      poly([P(3, 33), P(9, 31), P(12, 36), P(6, 40)], PINK.slice(1, 4));
      line(P(8, 28)[0], P(8, 28)[1], P(19, 22)[0], P(19, 22)[1], LEMON[4]);
      line(P(10, 33)[0], P(10, 33)[1], P(19, 29)[0], P(19, 29)[1], LEMON[1]);
      line(P(22, 17)[0], P(22, 17)[1], P(27, 14)[0], P(27, 14)[1], PINK[4]);
      for (const [x, y] of [[26, 24], [23, 32], [19, 38], [14, 40], [12, 19], [18, 15]]) px(P(x, y)[0], P(x, y)[1], PINK[4]);
    });
  }
  function fluff(cx, cy, rx, ry, ramp, spikes) {
    ell(cx, cy, rx, ry, ramp);
    for (let i = 0; i < spikes; i++) {
      const a = i / spikes * TAU;
      px(cx + Math.cos(a) * (rx + 1.2), cy + Math.sin(a) * (ry + 1.2), ramp[a > 0.6 && a < 3 ? 1 : 2]);
    }
  }
  function art(f, t) {
    const beat = (1 - Math.cos(t * 4)) / 2;
    const k = 1 - beat * 0.3, lift = beat * 6 - 1;
    const bob = Math.round(Math.sin(t * 4 + 1) * 1.5);
    wing(-1, k, lift - bob, f);
    wing(1, k, lift - bob, f);
    for (const s of [-1, 1]) {
      part(() => {
        const p = bez([34 + s * 4, 23 + bob], [34 + s * 7, 9 + bob], [34 + s * 15, 8 + bob], 14);
        path(p, PINK[2]);
        for (let i = 3; i < p.length; i += 2) { px(p[i][0], p[i][1] - 1, PINK[3]); px(p[i][0] + s, p[i][1] + 1, PINK[3]); px(p[i][0], p[i][1] - 2, PINK[4]); }
      }, "#701846");
    }
    for (const s of [-1, 1]) {
      part(() => { cap(34 + s * 5, 39 + bob, 34 + s * 10, 44 + bob, 1.3, 1.1, PINK.slice(1, 4)); cap(34 + s * 4, 46 + bob, 34 + s * 8, 52 + bob, 1.3, 1.1, PINK.slice(1, 4)); });
    }
    part(() => {
      fluff(34, 46 + bob, 5.5, 10, LEMON, 16);
      for (const y of [45, 50]) path([[30, y + bob], [32, y + 2 + bob], [34, y + bob], [36, y + 2 + bob], [38, y + bob]], LEMON[1]);
    });
    part(() => {
      fluff(34, 37 + bob, 8, 6, LEMON, 20);
      for (const [x, y] of [[30, 36], [34, 39], [38, 36]]) { px(x, y + bob, LEMON[1]); px(x + 1, y + 1 + bob, LEMON[4]); }
    });
    part(() => {
      fluff(34, 28 + bob, 8.5, 7, LEMON, 20);
      ell(34, 23 + bob, 4, 2, LEMON[4]);
    });
    for (const s of [-1, 1]) {
      const ex = 34 + s * 5;
      part(() => ell(ex, 29 + bob, 2.6, 3, "#1c1024"), "#7a3a10");
      px(ex - 1, 27 + bob, W); px(ex, 27 + bob, W); px(ex - 1, 28 + bob, W); px(ex + 1, 31 + bob, "#8c6ab0");
      rect(34 + s * 7 - 1, 33 + bob, 3, 2, PINK[2]);
    }
    path([[32, 33 + bob], [33, 34 + bob], [34, 33 + bob], [35, 34 + bob], [36, 33 + bob]], "#6a2a18");
    twinkle(f, 5, 9, 9, "#ff9cc4");
    twinkle(f, 21, 59, 53, "#ffe36a");
    twinkle(f, 37, 10, 58, "#ffe36a");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0); g = base; depth = 0;
    art(f, f / 48 * TAU);
    screen.set(base);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_rosy_maple_moth_16bit;
}
]);
