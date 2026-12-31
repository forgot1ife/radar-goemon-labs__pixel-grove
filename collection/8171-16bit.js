window.pixelBatch("8171-16bit",[
function(){
const stork_clattering_bill_16bit = (() => {
  const N = 68, T = 48, K = "#251728", W = "#fffefd", PI = Math.PI, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), cache = {};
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
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = col(c);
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
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  function pick(r, l) { return r[Math.max(0, Math.min(r.length - 1, Math.floor(l * r.length)))]; }
  function ball(cx, cy, rx, ry, r) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function grad(x0, y0, x1, y1, r) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(r, ((x - x0) * dx + (y - y0) * dy) / L + (((x + y) & 1) - 0.5) * 0.08);
  }
  function wave(f, k = 1, ph = 0) { return Math.sin(f / T * TAU * k + ph); }
  function spark(x, y, r, c = "#ffe45c", edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(f, at, x, y, c, edge) {
    const t = (f - at + T) % T;
    if (t < 8) spark(x, y, [1, 1, 2, 3, 3, 2, 1, 1][t], c, edge);
  }

  const BILL = ["#7c140c", "#b42a14", "#e4481c", "#ff6c2c", "#ff9a50", "#ffcc94"];
  const DOWN = ["#8c94b8", "#b8c0da", "#dce2f0", "#f6f8ff", "#ffffff"];
  function art(f) {
    const o = f < 36 ? [0, 0.55, 1, 1, 0.55, 0][f % 6] : Math.max(0, Math.sin((f - 36) / 12 * PI)) * 0.7;
    const nod = f < 36 && f % 6 === 0 ? 1 : 0;
    const hx = 25, hy = 30 + nod;
    const jaw = (pts, a) => pts.map(q => {
      const x = q[0] - hx, y = q[1] + nod - hy, s = Math.sin(a), c = Math.cos(a);
      return [hx + x * c - y * s, hy + x * s + y * c];
    });
    const lower = jaw([[24, 31], [59, 31], [58, 33], [44, 35], [34, 37], [24, 39]], o * 0.23);
    const upper = jaw([[24, 21], [33, 22], [45, 25], [60, 29], [59, 31], [24, 32]], -o * 0.23);
    const ang = (x, y, a) => -(x - hx) * Math.sin(a) + (y - hy) * Math.cos(a);
    if (o > 0.1) part(() => poly([[hx, hy], jaw([[44, 31]], -o * 0.23)[0], jaw([[44, 31]], o * 0.23)[0]], "#5c0c1c"), null);
    part(() => poly(lower, (x, y) => {
      const v = ang(x, y, o * 0.23);
      return pick(BILL, v < 2 ? 0.62 : v < 4 ? 0.42 : v < 6 ? 0.28 : 0.14);
    }));
    part(() => poly(upper, (x, y) => {
      const v = ang(x, y, -o * 0.23);
      return pick(BILL, v < -6 ? 0.9 : v < -3 ? 0.7 : v < -1 ? 0.58 : 0.4);
    }));
    path(jaw([[30, 23], [44, 26], [56, 29]], -o * 0.23), BILL[5]);
    path(jaw([[31, 27], [38, 28]], -o * 0.23), BILL[1], 2);
    const br = wave(f, 2);
    part(() => poly([[11, 62], [12, 50], [10, 40], [9, 28 + nod], [29, 30 + nod], [27, 42], [30, 46], [27, 47], [31, 53], [28, 54], [33 + br, 62]], (x, y) => {
      let l = 0.95 - (x - 9) / 30 - (y - 40) / 90;
      return pick(DOWN, l);
    }));
    for (const [x, y] of [[14, 45], [19, 50], [15, 55], [23, 56], [21, 41]]) path([[x, y], [x + 2, y + 2], [x + 4, y + 2]], DOWN[1]);
    part(() => poly([[7, 62], [8, 57], [13, 55], [15, 59], [20, 57], [21, 62]], grad(8, 54, 20, 64, ["#5c5c84", "#34344e", "#1c1c30"])));
    part(() => {
      oval(19, 27 + nod, 13, 12, ball(19, 27 + nod, 15, 14, [DOWN[0], DOWN[1], DOWN[2], DOWN[3], DOWN[4]]));
      poly([[24, 18 + nod], [31, 23 + nod], [29, 26 + nod], [34, 31 + nod], [29, 34 + nod], [31, 39 + nod], [22, 38 + nod]], DOWN[2]);
    });
    part(() => poly([[9, 19 + nod], [5 + Math.max(0, br), 15 + nod], [11, 16 + nod], [8, 10 + nod], [18, 16 + nod]], DOWN[3]));
    poly([[20, 23 + nod], [29, 22 + nod], [32, 28 + nod], [28, 29 + nod], [22, 28 + nod]], "#2c2c48");
    const blink = f % 48 >= 40 && f % 48 < 43;
    if (blink) path([[20, 26 + nod], [22, 27 + nod], [25, 26 + nod]], K);
    else {
      part(() => oval(22.5, 25.5 + nod, 2.6, 3, "#3c1408"));
      rect(21, 23 + nod, 2, 2, W); px(24, 27 + nod, "#ff9a50");
    }
    oval(18, 33 + nod, 2.4, 1.3, "#ffb4bc");
    if (f < 36) {
      const p = f % 6, far = [0, 1, 2, 3, 4, 5][p];
      const spots = f % 12 < 6 ? [[50, 17, 1, -1], [49, 47, 1, 1], [56, 20, 1, -1]] : [[44, 14, 0, -1], [55, 44, 1, 1], [42, 49, 0, 1]];
      spots.forEach(([x, y, dx, dy], k) => {
        const X = x + dx * far * 0.6, Y = y + dy * far * 0.8, r = k === 2 ? 1.2 : 2;
        if (p < 5) part(() => { oval(X, Y, r, r, "#ffffff"); px(X + 1, Y + 1, "#c8d8f4"); }, "#4c5c94");
      });
      if (p === 0 || p === 5) for (const [a, b, c, d] of [[61, 26, 62, 24], [61, 34, 62, 36]]) path([[a, b], [c, d]], "#ffb020", 2);
    }
    twinkle(f, 40, 54, 16, "#ffcc94");
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % T) + T) % T);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stork_clattering_bill_16bit;
},
function(){
const cooper_hoop_driver_16bit = (() => {
  const N = 68, T = 48, K = "#251728", W = "#fffefd", PI = Math.PI, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), cache = {};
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
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = col(c);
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
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  function pick(r, l) { return r[Math.max(0, Math.min(r.length - 1, Math.floor(l * r.length)))]; }
  function grad(x0, y0, x1, y1, r) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(r, ((x - x0) * dx + (y - y0) * dy) / L + (((x + y) & 1) - 0.5) * 0.08);
  }
  function spark(x, y, r, c = "#ffe45c", edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }

  const IRON = ["#23232f", "#3c3e50", "#5a5e74", "#8489a0", "#b4bacc", "#e8ecf6"];
  const ASH = ["#54280e", "#86481a", "#b86e2a", "#dc9844", "#f6c470", "#ffe4a8"];
  const OAK = ["#3c180c", "#642c14", "#8c4620", "#b46830", "#d89048"];
  function art(f) {
    const c = f % 16;
    const lift = c < 10 ? Math.sin(c / 10 * PI * 0.5) * 6 : c < 12 ? 6 - (c - 9) * 3 : 0;
    const hit = c >= 12;
    const jolt = c === 12 ? 1 : 0;
    part(() => poly([[7, 48], [13, 44], [24, 41], [44, 41], [55, 44], [61, 48], [59, 58], [50, 61], [18, 61], [9, 58]], (x, y) => {
      const u = (x - 34) / 28;
      const stave = (Math.floor((Math.asin(Math.max(-1, Math.min(1, u))) + 2) * 5.2));
      const next = (Math.floor((Math.asin(Math.max(-1, Math.min(1, (x - 33) / 28))) + 2) * 5.2));
      if (stave !== next) return OAK[0];
      return pick(OAK, 0.82 - Math.abs(u + 0.3) * 0.5 + (stave % 2 ? 0.1 : 0) - (y > 57 ? 0.1 : 0));
    }));
    part(() => oval(34, 47 + jolt, 27, 5.5, grad(14, 40, 50, 56, [ASH[3], ASH[2], OAK[3], OAK[2]])));
    oval(34, 47 + jolt, 22, 3.6, OAK[1]);
    arc(34, 47 + jolt, 15, 2.2, 0, TAU, OAK[2]);
    path([[24, 45 + jolt], [27, 50 + jolt]], OAK[0]); path([[41, 44 + jolt], [44, 49 + jolt]], OAK[0]);
    const hoop = [];
    for (let i = 0; i <= 20; i++) {
      const a = PI - i / 20 * PI;
      hoop.push([34 + Math.cos(a) * 27, 51 + jolt + Math.sin(a) * 5]);
    }
    part(() => path(hoop, IRON[2], 4));
    path(hoop.map(q => [q[0], q[1] - 1]), IRON[4]);
    for (const x of [13, 34, 55]) { const y = 51 + jolt + Math.sqrt(1 - Math.pow((x - 34) / 27, 2)) * 5; px(x, y, IRON[5]); px(x + 1, y + 1, IRON[0]); }
    const A = 0.5, sn = Math.sin(A), cs = Math.cos(A);
    const bx = 24 + lift * sn, by = 51 - lift * cs;
    const at = (u, v) => [bx + u * sn + v * cs, by - u * cs + v * sn];
    const local = (x, y) => [(x - bx) * sn - (y - by) * cs, (x - bx) * cs + (y - by) * sn];
    const shape = pts => pts.map(q => at(q[0], q[1]));
    part(() => poly(shape([[13, -3], [30, -3.6], [38, -4.2], [38, 4.2], [30, 3.6], [13, 3]]), (x, y) => {
      const [u, v] = local(x, y);
      let l = 0.62 - v / 8;
      if (Math.abs(v - Math.sin(u * 0.3) * 1.2 - 0.6) < 0.55) l -= 0.24;
      return pick(ASH, l);
    }));
    part(() => poly(shape([[38, -4.8], [42, -6], [45, -4], [46, 0], [45, 4], [42, 6], [38, 4.8]]), (x, y) => {
      const [u, v] = local(x, y);
      return pick(ASH, 0.55 - v / 14 + (u > 43 ? 0.25 : 0));
    }));
    part(() => poly(shape([[35.5, -5], [39, -5], [39, 5], [35.5, 5]]), (x, y) => pick(IRON, 0.62 - local(x, y)[1] / 11)));
    part(() => poly(shape([[0, -12], [3, -12.5], [10, -7], [15, -5], [15, 5], [10, 7], [3, 12.5], [0, 12]]), (x, y) => {
      const [u, v] = local(x, y);
      if (u > 3 && u < 5.2) return u < 4.2 ? IRON[0] : IRON[4];
      let l = 0.62 - v / 30 + (u - 6) / 60;
      if (u <= 3) l += 0.12;
      if (v < -5 && u > 5) l += 0.16;
      return pick(IRON, l + (((x * 3 + y * 7) % 11 === 0) ? -0.14 : 0));
    }));
    path(shape([[9, -7], [4, -11]]), IRON[5]);
    path(shape([[14, -4], [10, -6]]), IRON[5]);
    part(() => poly(shape([[13, -5.5], [17, -5], [17, 5], [13, 5.5]]), (x, y) => pick(IRON, 0.68 - local(x, y)[1] / 12)));
    const gl = at(8, -4 + (f % 16) * 0.4);
    px(gl[0], gl[1], W); px(gl[0] + 1, gl[1] - 1, W);
    if (hit) {
      const k = c - 12;
      for (const [dx, dy] of [[-1, -0.2], [-0.8, -0.8], [1, -0.15], [0.9, -0.7], [-0.3, -1]]) {
        const x0 = dx < 0 ? 15 : 34, y0 = 49;
        part(() => path([[x0 + dx * (2 + k * 2), y0 + dy * (2 + k * 2)], [x0 + dx * (5 + k * 2), y0 + dy * (5 + k * 2)]], k < 2 ? "#fff4a0" : "#ffb428"), "#8c3c04");
      }
      if (k < 2) spark(24, 51, 4 - k, "#ffd83c");
    } else {
      for (let k = 0; k < 2 && lift > 2; k++) path(shape([[-2 - k * 2.4, -7 + k * 2], [-2 - k * 2.4, 3 - k * 2]]), "#8ca0c8");
    }
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % T) + T) % T);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cooper_hoop_driver_16bit;
},
function(){
const char_globe_map_maker_16bit = (() => {
  const N = 68, T = 48, K = "#251728", W = "#fffefd", PI = Math.PI, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), cache = {};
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
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = col(c);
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
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function curve(a, b, c, n = 10) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  function pick(r, l) { return r[Math.max(0, Math.min(r.length - 1, Math.floor(l * r.length)))]; }
  function ball(cx, cy, rx, ry, r) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, r) {
    return x => pick(r, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)));
  }
  function htube(y0, y1, r) { const t = tube(y0, y1, r); return (x, y) => t(y); }
  function grad(x0, y0, x1, y1, r) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(r, ((x - x0) * dx + (y - y0) * dy) / L + (((x + y) & 1) - 0.5) * 0.08);
  }
  function wave(f, k = 1, ph = 0) { return Math.sin(f / T * TAU * k + ph); }
  function spark(x, y, r, c = "#ffe45c", edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(f, at, x, y, c, edge) {
    const t = (f - at + T) % T;
    if (t < 8) spark(x, y, [1, 1, 2, 3, 3, 2, 1, 1][t], c, edge);
  }

  const SEAS = ["#123466", "#1c5294", "#2878be", "#46a4da", "#8cd2ee"];
  const LAND = ["#1c4a26", "#2e7030", "#4a9a38", "#80c044", "#c4dc6c"];
  const HAIR = ["#8c8ca8", "#bcbcd2", "#e2e2ee", "#ffffff"];
  const FACE = ["#a85c3c", "#d88860", "#f6b488", "#ffd4ae"];
  const COAT = ["#8890b4", "#b4bcd8", "#d8def0", "#f4f6ff", "#ffffff"];
  const BRS = ["#5c3408", "#96620e", "#d09a20", "#f8cc48", "#fff0a0"];
  function art(f) {
    const cx = 44, cy = 37, R = 15.5;
    const work = wave(f, 3);
    const bob = Math.round(wave(f, 2) * 0.8);
    arc(cx, cy, R + 2.6, R + 2.6, -1.25, 1.75, K, 4);
    arc(cx, cy, R + 2.6, R + 2.6, -1.25, 1.75, BRS[2], 2);
    part(() => {
      rect(cx - 2, cy + R + 1, 5, 6, tube(cx - 3, cx + 4, BRS));
      poly([[cx - 8, 58], [cx + 8, 58], [cx + 12, 62], [cx - 12, 62]], htube(56, 66, ["#3c180c", "#6c3418", "#a05c28", "#cc8c44"]));
    });
    part(() => oval(cx, cy, R, R, (x, y) => {
      const dx = (x - cx) / (R + 0.4), dy = (y - cy) / (R + 0.4), z = Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy));
      const lat = Math.asin(Math.max(-1, Math.min(1, dy))), lon = Math.atan2(dx, z) - f * TAU / 48;
      const n = Math.sin(lon * 2 + Math.sin(lat * 3) * 1.6) + Math.sin(lat * 4 + lon) * 0.7 + Math.sin(lon * 5 - lat * 3) * 0.45;
      const lit = 0.22 + 0.74 * Math.max(0, -0.45 * dx - 0.55 * dy + 0.7 * z);
      if (Math.abs(dy) > 0.9) return lit > 0.5 ? "#f4fbff" : "#b8cce4";
      if (n > 0.55) return pick(LAND, lit + (n > 1.3 ? 0.16 : 0));
      const m = ((lon / (PI / 4)) % 1 + 1) % 1;
      if (m < 0.09 * (1.2 - z + 0.6) || Math.abs(y - cy) < 0.5) return pick(SEAS, lit + 0.25);
      return pick(SEAS, lit);
    }));
    path([[cx - 9, cy - 8], [cx - 7, cy - 10]], W); px(cx - 10, cy - 6, W);
    part(() => oval(cx + 1, cy - R - 2, 2.2, 2, ball(cx + 1, cy - R - 2, 3, 3, BRS)));
    part(() => poly([[6, 62], [7, 45], [12, 37 + bob], [20, 35 + bob], [27, 38 + bob], [31, 47], [30, 62]], (x, y) => pick(COAT, 0.96 - (x - 7) / 34 - (y - 38) / 90)));
    path([[19, 39 + bob], [18, 61]], COAT[1]);
    for (const y of [44, 50, 56]) { px(20, y, "#4c5480"); px(20, y - 1, COAT[0]); }
    rect(9, 50, 6, 1, COAT[0]); rect(9, 50, 1, 6, COAT[1]);
    path([[11, 49], [11, 46]], "#d02c38"); path([[13, 49], [13, 47]], "#2878be");
    part(() => poly([[14, 35 + bob], [19, 41 + bob], [24, 36 + bob], [19, 37 + bob]], "#c43444"));
    const hy = 24 + bob;
    part(() => oval(18, hy, 10, 11, ball(18, hy, 12, 13, [FACE[0], FACE[1], FACE[2], FACE[2], FACE[3]])));
    part(() => {
      oval(10, hy - 3, 3.5, 6, ball(10, hy - 3, 5, 8, HAIR));
      oval(9, hy + 4, 3, 3, ball(9, hy + 4, 4, 4, HAIR));
      oval(13, hy - 10, 4, 3, HAIR[2]); oval(18, hy - 11, 4, 2.4, HAIR[3]); oval(22, hy - 10, 2.5, 2, HAIR[2]);
    });
    part(() => oval(13, hy + 1, 1.8, 2.6, FACE[1]));
    for (const x of [19, 26]) {
      oval(x, hy - 1, 3.2, 3.2, "#40304c");
      oval(x, hy - 1, 2.2, 2.2, "#d8f0ff");
      rect(x, hy - 2, 2, 3, K); px(x, hy - 2, W); px(x - 2, hy - 2, W);
    }
    path([[22, hy - 2], [23, hy - 2]], "#40304c"); path([[13, hy - 1], [16, hy - 1]], "#40304c");
    path([[17, hy - 6], [21, hy - 6]], HAIR[3]); path([[25, hy - 6], [28, hy - 5]], HAIR[3]);
    part(() => oval(27, hy + 3, 2.4, 2, ball(27, hy + 3, 3, 3, [FACE[1], FACE[1], FACE[2], FACE[3]])));
    part(() => { oval(21, hy + 6, 4, 2, HAIR[3]); oval(27, hy + 6, 3, 2, HAIR[2]); }, "#54506c");
    oval(16, hy + 4, 1.8, 1, "#ff9490");
    const hx = 31 + work * 1.4, ay = 38 + work * 3.5;
    const strip = curve([hx + 3, ay - 6], [cx - 3, cy - 12], [cx - 1 + work, cy - 14], 12).concat(curve([cx - 1 + work, cy - 14], [cx - 7, cy], [hx + 3, ay + 6], 12));
    part(() => poly(strip, grad(30, 22, 46, 46, ["#fffbe4", "#fbeabc", "#e8cc88"])), "#7c5420");
    path(curve([hx + 4, ay - 3], [cx - 6, cy - 9], [cx - 3, cy - 11], 8), "#4a9a38");
    px(hx + 5, ay - 1, "#4a9a38"); px(hx + 6, ay, "#4a9a38"); px(hx + 6, ay - 2, "#d02c38");
    part(() => path([[22, 43 + bob], [27, 50], [hx - 1, ay + 3]], COAT[3], 5));
    path([[22, 45 + bob], [27, 52], [hx - 1, ay + 5]], COAT[1]);
    part(() => { oval(hx + 1, ay + 1, 3, 3, ball(hx + 1, ay + 1, 4, 4, FACE)); path([[hx + 2, ay], [hx + 6, ay - 1]], FACE[2], 2); });
    twinkle(f, 8, cx + 10, cy - 14, "#8cd2ee");
    twinkle(f, 30, 9, 11, "#f8cc48");
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % T) + T) % T);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return char_globe_map_maker_16bit;
},
function(){
const dental_amalgam_capsule_16bit = (() => {
  const N = 68, T = 48, K = "#251728", W = "#fffefd", PI = Math.PI, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), cache = {};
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
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = col(c);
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
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  function pick(r, l) { return r[Math.max(0, Math.min(r.length - 1, Math.floor(l * r.length)))]; }
  function ball(cx, cy, rx, ry, r) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function grad(x0, y0, x1, y1, r) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(r, ((x - x0) * dx + (y - y0) * dy) / L + (((x + y) & 1) - 0.5) * 0.08);
  }
  function spark(x, y, r, c = "#ffe45c", edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(f, at, x, y, c, edge) {
    const t = (f - at + T) % T;
    if (t < 8) spark(x, y, [1, 1, 2, 3, 3, 2, 1, 1][t], c, edge);
  }

  const PORC = ["#8890b0", "#b4bcd6", "#dce2f2", "#f4f7ff", "#ffffff"];
  const AZUR = ["#103a7c", "#1a5cb0", "#2a88da", "#54b8f4", "#a8e4ff"];
  const AG = ["#4a5068", "#80889e", "#b8c0d2", "#eef2fa"];
  function art(f) {
    const sh = [-3, 3, -2, 2][f % 4] * (f % 24 < 18 ? 1 : 0.5);
    const jy = [0, -1, 1, 0][f % 4];
    const A = -0.3, sn = Math.sin(A), cs = Math.cos(A);
    const L = 14, R = 12.5;
    const capsule = (ox, oy, fn) => {
      for (let y = 8; y <= 60; y++) {
        for (let x = 5; x <= 63; x++) {
          const dx = x - 34 - ox, dy = y - 34 - oy, u = dx * cs + dy * sn, v = -dx * sn + dy * cs;
          const d = Math.hypot(Math.max(0, Math.abs(u) - L), v);
          if (d <= R) px(x, y, fn(u, v, x, y));
        }
      }
    };
    part(() => capsule(-sh * 0.9, -jy, (u, v, x, y) => (x + y) & 1 ? "#cfdcf4" : null), null);
    part(() => capsule(sh, jy, (u, v) => {
      const ramp = u < 0 ? PORC : AZUR;
      const e = Math.max(0, Math.abs(u) - L) * Math.sign(u);
      const nz = Math.sqrt(Math.max(0, 1 - (e * e + v * v) / (R * R)));
      let l = 0.14 + 0.82 * Math.max(0, -0.28 * e / R - 0.66 * v / R + 0.7 * nz);
      if (v > -8.5 && v < -5.5 && Math.abs(u) < L + 3) l = 0.99;
      return pick(ramp, l);
    }));
    const at = (u, v) => [34 + sh + u * cs - v * sn, 34 + jy + u * sn + v * cs];
    const band = pts => pts.map(q => at(q[0], q[1]));
    part(() => poly(band([[-2.5, -13], [2.5, -13], [2.5, 13], [-2.5, 13]]), (x, y) => {
      const dx = x - 34 - sh, dy = y - 34 - jy, v = -dx * sn + dy * cs;
      return pick(AZUR, 0.72 - v / 22);
    }), "#0a1c40");
    path(band([[-1, -11], [-1, 10]]), AZUR[4]);
    const win = band([[-18, -2], [-15, -5], [-8, -5], [-5, -2], [-5, 4], [-8, 7], [-15, 7], [-18, 4]]);
    part(() => poly(win, grad(14, 24, 32, 46, ["#283454", "#3c4a70", "#586a94"])), "#54608c");
    const beads = [[0, 0], [3, 7], [5, 3], [1, 5], [7, 1]];
    beads.forEach(([a, b], k) => {
      const u = -15 + ((a * 3 + f * (k + 2)) % 8), tri = ((b * 2 + f * (3 + k % 3)) % 16);
      const v = -2.5 + (tri < 8 ? tri : 16 - tri) * 0.9;
      const p = at(u, v);
      part(() => oval(p[0], p[1], 1.6, 1.6, ball(p[0], p[1], 2.4, 2.4, AG)), "#141a30");
      px(p[0] - 1, p[1] - 1, W);
    });
    path(band([[-17, -2], [-14, -4], [-9, -4]]), "#c8d8f8");
    for (const u of [7, 11, 15]) { path(band([[u, -3], [u, 8]]), AZUR[1]); path(band([[u + 1, -3], [u + 1, 8]]), AZUR[3]); }
    path(band([[-21, -5], [-18, -8], [-10, -9]]), W, 2);
    for (const side of [-1, 1]) {
      const k = (f % 4 < 2) === (side > 0) ? 1 : 0;
      for (let n = 0; n <= k; n++) {
        const r = 27 + n * 2.5, a = side < 0 ? PI + A : A;
        part(() => arc(34, 34, r, r, a - 0.3 + n * 0.08, a + 0.3 - n * 0.08, "#8fc8ff"), "#2a5c9c");
      }
    }
    for (const [x, y, at0] of [[17, 14, 2], [49, 55, 14], [53, 11, 26], [12, 53, 38], [33, 9, 20], [35, 58, 44]]) twinkle(f, at0, x, y, "#ffe45c");
    for (const [x, y, k] of [[24, 56, 0], [44, 12, 5], [58, 44, 9]]) {
      if ((f + k) % 12 < 6) { rect(x - 1, y, 3, 1, "#54b8f4"); rect(x, y - 1, 1, 3, "#54b8f4"); px(x, y, W); }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % T) + T) % T);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return dental_amalgam_capsule_16bit;
},
function(){
const chuck_a_luck_cage_16bit = (() => {
  const N = 68, T = 48, K = "#251728", W = "#fffefd", PI = Math.PI, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N), cache = {};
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
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = col(c);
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
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  function pick(r, l) { return r[Math.max(0, Math.min(r.length - 1, Math.floor(l * r.length)))]; }
  function ball(cx, cy, rx, ry, r) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, r) {
    return x => pick(r, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)));
  }
  function htube(y0, y1, r) { const t = tube(y0, y1, r); return (x, y) => t(y); }
  function grad(x0, y0, x1, y1, r) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(r, ((x - x0) * dx + (y - y0) * dy) / L + (((x + y) & 1) - 0.5) * 0.08);
  }
  function rot(p, cx, cy, a) {
    const s = Math.sin(a), c = Math.cos(a);
    return p.map(q => [cx + q[0] * c - q[1] * s, cy + q[0] * s + q[1] * c]);
  }
  function spark(x, y, r, c = "#ffe45c", edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(f, at, x, y, c, edge) {
    const t = (f - at + T) % T;
    if (t < 8) spark(x, y, [1, 1, 2, 3, 3, 2, 1, 1][t], c, edge);
  }

  const BR = ["#543008", "#8c5c10", "#c49020", "#f0c038", "#ffe270", "#fff8c0"];
  const WD = ["#34140c", "#602a16", "#904624", "#bc6a34", "#e09850"];
  const DICE = [["#7c0c1c", "#d02434", "#ff6464", "#ffffff"], ["#14387c", "#2870c8", "#60b0f4", "#ffffff"], ["#a8987c", "#f0e6cc", "#fffcee", "#d02434"]];
  const PIPS = [[[0, 0]], [[-2, -2], [2, 2]], [[-2, -2], [0, 0], [2, 2]], [[-2, -2], [2, -2], [-2, 2], [2, 2]], [[-2, -2], [2, -2], [0, 0], [-2, 2], [2, 2]], [[-2, -2], [2, -2], [-2, 0], [2, 0], [-2, 2], [2, 2]]];
  function art(f) {
    const t = Math.max(0, Math.min(1, (f - 8) / 26));
    const th = t * t * (3 - 2 * t) * TAU;
    const cx = 34, cy = 31, H = 18, sn = Math.sin(th), cs = Math.cos(th);
    const rad = v => 6 + 9.5 * Math.abs(v);
    const at = (v, p) => {
      const r = rad(v), x = r * Math.cos(p), y = v * H, z = r * Math.sin(p);
      const z2 = y * sn + z * cs;
      return [cx + x, cy + y * cs - z * sn + z2 * 0.22, z2];
    };
    const wires = front => {
      for (let k = 0; k < 8; k++) {
        const p = k * TAU / 8 + TAU / 16;
        for (let i = 0; i < 8; i++) {
          const a = at(-1 + i / 4, p), b = at(-0.75 + i / 4, p);
          if ((a[2] + b[2] >= 0) !== front) continue;
          if (front) {
            line(a[0] + 1, a[1], b[0] + 1, b[1], BR[0]);
            line(a[0], a[1], b[0], b[1], k > 3 ? BR[4] : BR[3]);
          } else line(a[0], a[1], b[0], b[1], BR[1]);
        }
      }
      for (const v of [-1, 0, 1]) {
        part(() => {
          for (let i = 0; i < 28; i++) {
            const a = at(v, i * TAU / 28), b = at(v, (i + 1) * TAU / 28);
            if ((a[2] + b[2] >= 0) !== front) continue;
            line(a[0], a[1], b[0], b[1], front ? (a[0] < cx - 4 ? BR[4] : a[0] < cx + 8 ? BR[3] : BR[2]) : BR[1], v && front ? 2 : 1);
          }
        }, front ? BR[0] : null);
      }
    };
    part(() => {
      for (const x of [8, 58]) rect(x, 29, 3, 28, tube(x - 1, x + 4, BR));
    });
    part(() => {
      for (const x of [9, 59]) oval(x, 27, 2.6, 2.6, ball(x, 27, 3.4, 3.4, BR));
    });
    wires(false);
    part(() => {
      path([[11, cy], [cx - 8, cy]], BR[2], 2);
      path([[cx + 8, cy], [57, cy]], BR[2], 2);
    });
    path([[11, cy - 1], [cx - 8, cy - 1]], BR[4]); path([[cx + 8, cy - 1], [57, cy - 1]], BR[4]);
    const rest = [[-7, 14, 4], [7, 14, 1], [0, 8, 5]];
    const moving = f >= 8 && f < 40;
    rest.forEach(([ox, oy, face], k) => {
      let x = cx + ox, y = cy + oy, spin = 0, n = face;
      if (moving) {
        const u = (f - 8) / 32, env = Math.sin(u * PI);
        const hop = Math.abs(Math.sin(u * PI * (3 + k) + k));
        y -= env * (8 + hop * [20, 16, 19][k]);
        x += env * Math.sin(u * TAU * (k + 1) + k * 2) * 6 - ox * env * 0.35;
        spin = env > 0.3 ? (Math.floor(f / 2) + k) % 3 : 0;
        n = (face + Math.floor(env * (f - 8) / 3) * (k + 1)) % 6;
      }
      const D = DICE[k];
      if (spin) {
        const a = spin * PI / 6 + 0.2;
        part(() => poly(rot([[-4.5, -4.5], [4.5, -4.5], [4.5, 4.5], [-4.5, 4.5]], x, y, a), grad(x - 5, y - 5, x + 5, y + 5, [D[2], D[1], D[1], D[0]])));
      } else {
        x = Math.round(x); y = Math.round(y);
        part(() => {
          poly([[x - 4, y - 3], [x - 2, y - 6], [x + 6, y - 6], [x + 4, y - 3]], D[2]);
          poly([[x + 4, y - 3], [x + 6, y - 6], [x + 6, y + 2], [x + 4, y + 4]], D[0]);
          rect(x - 4, y - 3, 8, 8, D[1]);
        });
        path([[x - 4, y - 3], [x + 3, y - 3]], D[2]);
      }
      for (const [dx, dy] of PIPS[n]) {
        const ox2 = Math.round(x) + dx - (dx > 0 ? 1 : 0), oy2 = Math.round(y) + dy + 1 - (dy > 0 ? 1 : 0);
        if (dx === 0 && dy === 0) rect(ox2 - 1, oy2 - 1, 2, 2, D[3]); else px(ox2, oy2, D[3]);
      }
    });
    wires(true);
    part(() => poly([[8, 55], [60, 55], [63, 58], [63, 61], [5, 61], [5, 58]], htube(52, 67, WD)));
    path([[8, 56], [60, 56]], WD[4]);
    path([[6, 59], [62, 59]], BR[2]);
    for (const x of [9, 34, 59]) { px(x, 59, BR[5]); px(x, 60, BR[1]); }
    if (moving) {
      for (const s of [-1, 1]) {
        const a = s < 0 ? PI : 0;
        part(() => arc(cx, cy, 20, 20, a - 1 + f % 4 * 0.08, a - 0.45 + f % 4 * 0.08, "#fff8c0"), BR[1]);
      }
    }
    twinkle(f, 0, 21, 13, "#ffe270");
    twinkle(f, 40, 47, 14, "#ffe270");
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % T) + T) % T);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return chuck_a_luck_cage_16bit;
},
function(){
const electric_salad_spinner_16bit = (() => {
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
  const a = t / 48 * Math.PI * 2 * 3;
  const press = t % 24 < 6 ? 2 : 0;
  // 台座
  part(() => { oval(34, 59, 20, 3, tube(14, 54, ["#8b93ad", "#b9c2d6", "#e3e9f4", "#ffffff"])); });
  // 透明ボウル
  part(() => {
    poly([[9, 30], [59, 30], [57, 44], [51, 54], [43, 58], [25, 58], [17, 54], [11, 44]],
      tube(9, 59, ["#86b6cf", "#a9d5e6", "#cdeef7", "#eafcff"]));
  }, "#2f4a63");
  // 回る緑のかご
  part(() => {
    poly([[14, 42], [54, 42], [51, 49], [45, 54], [23, 54], [17, 49]],
      tube(14, 54, ["#1f5c3a", "#2f8a4a", "#48ac55", "#7fd06a"]));
    for (let i = 0; i < 9; i++) {
      const g = a + i * Math.PI * 2 / 9;
      if (Math.cos(g) < 0) continue;
      const x = 34 + Math.sin(g) * 18;
      line(x, 45, 34 + Math.sin(g) * 13, 52, "#175034");
      line(x + 1, 45, 35 + Math.sin(g) * 13, 52, "#a6e482");
    }
    line(14, 43, 54, 43, "#b9ee8c"); line(15, 44, 53, 44, "#175034");
  }, "#123828");
  // レタスの葉（かごと一緒に周回）
  const leaves = [];
  for (let i = 0; i < 7; i++) {
    const g = a / 3 + i * Math.PI * 2 / 7;
    leaves.push({ x: 34 + Math.sin(g) * 15, y: 39 + Math.cos(g) * 2 - (i % 2) * 3, z: Math.cos(g), i });
  }
  leaves.sort((p, q) => p.z - q.z);
  for (const f of leaves) {
    const ramp = f.i % 3 === 0 ? ["#3f8f2e", "#63b53a", "#94d64a", "#d2f47a"] : ["#2a7030", "#3f9a35", "#6cc23f", "#aee45a"];
    part(() => {
      oval(f.x, f.y, 7, 5, ball(f.x, f.y, 8, 6, ramp));
      for (let k = -2; k <= 2; k++) oval(f.x + k * 3, f.y - 5 + (Math.abs(k) % 2) * 2, 1.5, 2, k < 1 ? ramp[3] : ramp[2]);
      path([[f.x - 6, f.y - 3], [f.x - 4, f.y - 5], [f.x - 2, f.y - 3], [f.x, f.y - 6], [f.x + 2, f.y - 3], [f.x + 4, f.y - 5], [f.x + 6, f.y - 3]], "#e4f9a8");
      line(f.x, f.y + 3, f.x - 2, f.y - 3, "#e4f9a8"); line(f.x - 1, f.y, f.x + 3, f.y - 2, "#b8e870");
      px(f.x + 2, f.y - 1, "#e4f9a8");
    }, "#1d4a24");
  }
  // ボウルの映り込み
  line(13, 33, 14, 43, "#ffffff", 2); line(16, 47, 20, 52, "#ffffff");
  line(55, 34, 53, 45, "#cdeef7"); line(24, 56, 36, 56, "#ffffff");
  // 白い蓋
  part(() => {
    poly([[8, 27], [60, 27], [60, 30], [8, 30]], tube(8, 60, ["#8b93ad", "#c3cbdd", "#e8edf6", "#ffffff"]));
    poly([[11, 26], [15, 20], [23, 16], [45, 16], [53, 20], [57, 26]], ball(34, 27, 27, 14, ["#99a1ba", "#bcc5d8", "#dde3ef", "#f4f7fc", "#ffffff"]));
    line(13, 25, 55, 25, "#a7afc6");
  }, "#38304c");
  // スイッチ
  part(() => {
    oval(34, 15, 10, 2, tube(24, 44, ["#7b829c", "#aab2c8", "#d6dceb", "#f2f5fb"]));
  });
  part(() => {
    poly([[27, 8 + press], [30, 6 + press], [38, 6 + press], [41, 8 + press], [41, 14], [27, 14]],
      tube(27, 41, ["#a32c2c", "#d94a32", "#f4703c", "#ffb066"]));
    rect(29, 8 + press, 8, 1, "#ffd9a8");
  });
  // 弾ける水滴
  for (let i = 0; i < 6; i++) {
    const k = (t + i * 5) % 12;
    const side = i % 2 ? 1 : -1;
    const x = 34 + side * (20 + k * 0.7), y = 34 + (i >> 1) * 7 + k * 0.4;
    if (k < 8) {
      part(() => { px(x, y, "#ffffff"); px(x, y + 1, "#7fd8f5"); if (k < 5) { px(x - side, y + 1, "#bdefff"); px(x, y - 1, "#bdefff"); } }, "#2f6f95");
    }
  }
  spark(t, 6, 19, 41, "#9ee8ff");
  spark(t, 30, 49, 46, "#9ee8ff");
};

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return electric_salad_spinner_16bit;
},
function(){
const wooden_pantograph_arm_16bit = (() => {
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
    x += 1; y += 0;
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
  const open = 0.62 + 0.16 * wave(t, 24);
  const swing = 0.1 * wave(t, 48);
  const L = 23;
  const O = [8, 33];
  const at = (p, ang, len) => [p[0] + Math.cos(ang) * len, p[1] + Math.sin(ang) * len];
  const P1 = at(O, swing - open, L), P2 = at(O, swing + open, L);
  const P3 = at(P1, swing + open, L);
  const E = at(P3, swing + open, L * 0.6), F = at(P3, swing - open, L * 0.6);
  const wood = ["#8a5a32", "#b9854e", "#dcab70", "#f4d29c", "#fff0cc"];
  const arm = (p, q) => part(() => {
    cap(p[0], p[1], q[0], q[1], 2.2, 2.2, wood);
    for (let k = 1; k < 6; k++) px(p[0] + (q[0] - p[0]) * k / 6, p[1] + (q[1] - p[1]) * k / 6 + 1, "#a87040");
  }, "#3b2118");
  // 描かれた赤い弧
  for (let k = 0; k <= 22; k++) {
    const u = (t - k + 48) % 48;
    const op = 0.62 + 0.16 * wave(u, 24), sw = 0.1 * wave(u, 48);
    const q = at(at(at(O, sw - op, L), sw + op, L), sw + op, L * 0.6);
    const x = q[0] + 2, y = q[1] + 12;
    px(x, y, k < 8 ? "#d8283c" : "#f07a7e");
    if (k < 14) px(x, y + 1, "#8c2448");
  }
  // 固定用の重り
  part(() => {
    oval(O[0] + 1, O[1] + 6, 5, 5, ball(O[0] + 1, O[1] + 5, 6, 6, ["#2c2a3c", "#4b4a62", "#72748c", "#a9adc2"]));
    rect(O[0] - 2, O[1] + 2, 7, 3, "#5a5a74");
  });
  arm(O, P2); arm(P2, P3);
  arm(O, P1); arm(P1, P3);
  arm(P3, F); arm(P3, E);
  // 写し取り側の金属針
  part(() => { line(F[0] + 1, F[1], F[0] + 3, F[1] - 6, "#c9d2e6", 2); px(F[0] + 3, F[1] - 7, "#ffffff"); });
  // 赤鉛筆
  part(() => {
    const x = E[0], y = E[1];
    cap(x - 3, y - 11, x + 1, y + 5, 2.6, 2.6, ["#8e1428", "#c4232f", "#ea4a3a", "#ff8a5c"]);
    cap(x - 3, y - 12, x - 2.6, y - 10, 2.6, 2.6, ["#b8864a", "#e0b566", "#ffe29a"]);
    poly([[x - 1, y + 6], [x + 4, y + 5], [x + 2, y + 11]], "#f2cf9a");
    px(x + 2, y + 11, "#a01830"); px(x + 2, y + 10, "#d8283c"); px(x + 1, y + 9, "#d8283c");
  });
  // 真鍮ピン
  for (const p of [O, P1, P2, P3]) {
    part(() => {
      oval(p[0], p[1], 2, 2, ball(p[0], p[1], 3, 3, ["#8c5a18", "#c88a24", "#f4c24a", "#fff0a0"]));
      px(p[0] - 1, p[1] - 1, "#fffbe0");
    }, "#4a2a10");
  }
  spark(t, 10, Math.round(P3[0]), Math.round(P3[1]) - 1);
  spark(t, 34, Math.round(P1[0]), Math.round(P1[1]) - 1);
};

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return wooden_pantograph_arm_16bit;
},
function(){
const vintage_luggage_rack_16bit = (() => {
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
    x += 0; y += -5;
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
  const sag = 3.2 + 1.8 * wave(t, 48);
  const wood = ["#5a2c16", "#8a4a1e", "#b86c28", "#de9840", "#ffc872"];
  const leg = (x0, y0, x1, y1) => part(() => {
    cap(x0, y0, x1, y1, 2.4, 2.4, wood);
    line(x0, y0 + 3, (x0 + x1) / 2, (y0 + y1) / 2 + 1, "#a45c22");
  }, "#32160c");
  // 奥の脚
  leg(17, 17, 51, 49); leg(53, 17, 21, 49);
  // 奥の横木
  part(() => { cap(13, 16, 57, 16, 2.4, 2.4, wood); }, "#32160c");
  // 布ベルト
  for (const [bx, fx] of [[18, 10], [32, 27], [46, 44]]) {
    part(() => {
      for (let i = 0; i <= 24; i++) {
        const u = i / 24;
        const x = bx + (fx - bx) * u, y = 15 + 16 * u + Math.sin(u * Math.PI) * sag;
        const dip = u > 0.3 && u < 0.7;
        for (let k = 0; k < 11; k++) {
          let c = dip ? "#b4202e" : "#d8323a";
          if (k === 0) c = "#f4665a";
          if (k === 3 || k === 7) c = dip ? "#dccbb0" : "#fff0d2";
          if (k === 5) c = "#8a1428";
          if (k >= 9) c = "#8a1428";
          px(x + k, y, c); px(x + k, y + 1, c);
        }
      }
    }, "#3c0c18");
  }
  // 手前の脚
  leg(10, 33, 56, 60); leg(56, 33, 10, 60);
  // 脚の交点の軸
  part(() => { oval(33, 47, 2, 2, ball(33, 47, 3, 3, ["#8c5a18", "#c88a24", "#f4c24a", "#fff0a0"])); });
  // 手前の横木
  part(() => {
    cap(8, 33, 59, 33, 3, 3, wood);
    line(12, 34, 26, 34, "#9c561f"); line(34, 33, 50, 33, "#e8a850");
  }, "#32160c");
  // 真鍮鋲
  for (const [x, y] of [[9, 33], [15, 33], [32, 33], [49, 33], [58, 33], [23, 16], [37, 16], [51, 16]]) {
    part(() => { rect(x, y - 1, 2, 2, "#f4c24a"); px(x, y - 1, "#fff6b8"); px(x + 1, y, "#a86c18"); }, "#4a2a10");
  }
  // 脚先の金具
  for (const x of [10, 56]) part(() => { rect(x - 2, 59, 5, 3, "#c88a24"); rect(x - 1, 59, 2, 1, "#fff0a0"); });
  spark(t, 4, 15, 32); spark(t, 20, 32, 32); spark(t, 36, 49, 32);
};

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return vintage_luggage_rack_16bit;
},
function(){
const portable_ph_probe_meter_16bit = (() => {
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
    x += -1; y += 3;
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
  const dip = t < 10 ? t / 10 : t < 34 ? 1 : t < 44 ? (44 - t) / 10 : 0;
  const py = Math.round(dip * 8);
  const level = Math.max(0, Math.min(1, (t - 8) / 14)) * Math.max(0, Math.min(1, (46 - t) / 10));
  const blue = ["#173a78", "#2156a8", "#2f7ad0", "#55a4ee", "#96d0ff"];
  // コード
  part(() => {
    const p = [];
    for (let i = 0; i <= 30; i++) {
      const u = i / 30, v = 1 - u;
      p.push([v * v * v * 21 + 3 * v * v * u * 22 + 3 * v * u * u * 53 + u * u * u * 50,
        v * v * v * 16 + 3 * v * v * u * -2 + 3 * v * u * u * -3 + u * u * u * (14 + py)]);
    }
    path(p, "#4a4a66", 2);
  }, "#15121f");
  // 本体
  part(() => {
    poly([[10, 17], [13, 14], [31, 14], [34, 17], [36, 57], [33, 61], [11, 61], [8, 57]], tube(8, 36, blue));
    line(11, 19, 10, 54, "#a8dcff");
    line(10, 51, 34, 51, "#173a78"); line(10, 52, 34, 52, "#70baf8");
  }, "#0e1c40");
  part(() => { rect(18, 11, 8, 3, tube(18, 26, ["#5a607a", "#8c93ac", "#c6ccdc"])); });
  // 画面
  part(() => {
    rect(12, 19, 20, 19, "#0f2a2a");
    rect(13, 20, 18, 17, "#163c38");
    for (let i = 0; i < 6; i++) {
      const h = 3 + i * 2, on = level * 6 > i + 0.2;
      rect(14 + i * 3, 35 - h, 2, h, on ? (i > 3 ? "#d8ff70" : "#52e87a") : "#245048");
      if (on) px(14 + i * 3, 35 - h, "#f4ffd8");
    }
    line(14, 21, 18, 21, "#5a8c88"); line(14, 22, 14, 24, "#5a8c88");
  }, "#0a1430");
  // ボタン
  for (const [x, y, c] of [[15, 43, "#e4e9f4"], [22, 43, "#e4e9f4"], [29, 43, "#ffb43c"]]) {
    part(() => { oval(x, y, 2, 2, c); px(x - 1, y - 1, "#ffffff"); px(x + 1, y + 1, "#8c93ac"); });
  }
  part(() => { oval(22, 56, 6, 1, "#dfe8f8"); }, "#173a78");
  // 水色の雫（受け皿）
  part(() => {
    oval(50, 57, 11, 4, ball(46, 55, 14, 7, ["#2878c0", "#40a4e0", "#72ccf4", "#b8ecff"]));
    line(43, 55, 47, 54, "#ffffff");
  }, "#14467c");
  if (dip >= 1) {
    const r = 6 + (t % 8);
    for (const s of [-1, 1]) {
      part(() => { px(50 + s * r * 0.9, 53 - (t % 8) * 0.5, "#c8f2ff"); px(50 + s * r * 0.9, 54 - (t % 8) * 0.5, "#58b8ec"); }, "#14467c");
    }
  }
  // 電極棒
  part(() => {
    rect(47, 14 + py, 8, 9, tube(47, 55, ["#173a78", "#2f7ad0", "#55a4ee", "#96d0ff"]));
    rect(47, 17 + py, 8, 1, "#cfeaff");
    rect(48, 23 + py, 6, 20, tube(48, 54, ["#9aa8c4", "#c8d6ea", "#eef6ff", "#ffffff"]));
    rect(50, 25 + py, 2, 15, "#8cc4e4");
    line(49, 25 + py, 49, 38 + py, "#ffffff");
    oval(50.5, 44 + py, 4, 4, ball(50, 43 + py, 5, 5, ["#86b8d8", "#bfe4f4", "#eafaff", "#ffffff"]));
  }, "#2a3458");
  if (dip >= 1) { part(() => { line(45, 53, 56, 53, "#dff8ff"); }, null); }
  spark(t, 12, 46, 43 + py, "#9ee8ff");
  spark(t, 24, 29, 23, "#a8ff90");
};

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return portable_ph_probe_meter_16bit;
},
function(){
const pneumatic_trash_chute_16bit = (() => {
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
    x += 3; y += 6;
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
  const open = t < 8 ? 0 : t < 16 ? (t - 8) / 8 : t < 34 ? 1 : t < 42 ? (42 - t) / 8 : 0;
  const steel = ["#4a5472", "#707c9c", "#9eabc6", "#cdd8ea", "#f4f8ff"];
  // 歩道の敷石
  part(() => {
    poly([[14, 52], [54, 52], [62, 58], [6, 58]], "#c9c3bc");
    rect(6, 59, 57, 3, "#948c8c");
    line(20, 52, 16, 58, "#948c8c"); line(34, 52, 34, 58, "#948c8c"); line(48, 52, 52, 58, "#948c8c");
    line(15, 52, 53, 52, "#eee8e0");
  });
  part(() => { oval(35, 54, 15, 4, tube(20, 50, steel)); }, "#232a44");
  // 斜めの円筒
  part(() => {
    poly([[18, 25], [45, 33], [47, 54], [40, 56], [30, 56], [24, 54]], tube(18, 47, steel));
    line(23, 30, 28, 52, "#ffffff", 2);
    line(42, 37, 44, 51, "#56607e");
  }, "#232a44");
  // 色分け帯
  part(() => {
    poly([[21, 39], [46, 45], [46, 49], [22, 43]], tube(21, 46, ["#b84a2c", "#e4702e", "#ff9a3c", "#ffc46a"]));
    poly([[22, 44], [46, 50], [46, 52], [23, 46]], tube(22, 46, ["#14666a", "#1e9490", "#3cc4b4", "#90ecd8"]));
  }, null);
  // 投入口
  part(() => {
    poly([[14, 22], [16, 18], [22, 16], [31, 17], [41, 21], [48, 26], [49, 31], [46, 35], [38, 36], [28, 34], [19, 29]], tube(14, 49, steel));
  }, "#232a44");
  part(() => {
    poly([[18, 21], [22, 19], [30, 19], [39, 23], [44, 27], [45, 30], [41, 32], [33, 31], [25, 28], [19, 24]], "#181c30");
    if (open > 0.2) {
      oval(32, 26, 8, 3, "#163a7c");
      oval(33, 27, 5, 2, open > 0.6 ? "#2f86ee" : "#215cb8");
      if (open > 0.6) { oval(34, 27, 2, 1, "#a8ecff"); }
    }
  }, "#6a7694");
  // 蓋（右奥の蝶番で開く）
  const hx = 45, hy = 27;
  const ang = Math.PI * 1.13 + open * 1.0;
  const dx = Math.cos(ang), dy = Math.sin(ang);
  const len = 27, th = 8 - open * 2.5;
  const lid = [];
  for (let i = 0; i < 16; i++) {
    const g = i / 16 * Math.PI * 2;
    const u = len / 2 + Math.cos(g) * len / 2, v = Math.sin(g) * th;
    lid.push([hx + dx * u - dy * v, hy + dy * u + dx * v]);
  }
  part(() => {
    poly(lid, (x, y) => pick(steel, 0.95 - ((x - 18) * 0.012 + (y - 8) * 0.014), x, y));
    line(hx + dx * 7, hy + dy * 7, hx + dx * 20, hy + dy * 20, "#ffffff", 2);
  }, "#232a44");
  part(() => { oval(hx + dx * len - dy * 0, hy + dy * len, 2, 2, "#ff9a3c"); px(hx + dx * len - 1, hy + dy * len - 1, "#ffe0a0"); });
  part(() => { rect(hx - 1, hy - 1, 4, 4, "#8a96b4"); px(hx, hy, "#e8f0ff"); });
  // 表示灯
  part(() => {
    oval(36, 51 - 14 + 0, 2, 2, open > 0.5 ? "#58d8ff" : "#2a64b0");
    px(35, 36, "#e0faff");
  }, "#10264c");
  // 吸い込まれる紙くず
  if (t >= 18 && t < 34) {
    const k = (t - 18) / 16;
    const x = 12 + 22 * k, y = 9 + 4 * k + 14 * k * k, r = k > 0.75 ? 2 : 3;
    part(() => {
      oval(x, y, r, r, ball(x, y, r + 1, r + 1, ["#b8b0a0", "#e0dacc", "#fffaf0"]));
      px(x, y, "#a8a090"); px(x + 1, y + 1, "#a8a090");
    });
    for (let i = 1; i < 4; i++) px(x - i * 3, y - i, "#8fa6d0");
  }
  if (open > 0.6) spark(t, 24, 33, 27, "#8ce8ff");
  spark(t, 2, 24, 33);
};

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return pneumatic_trash_chute_16bit;
}
]);
