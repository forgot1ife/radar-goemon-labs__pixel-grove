window.pixelBatch("8151-16bit",[
function(){
const victorian_fainting_couch_16bit = (() => {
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

  const VEL = ["#4a0a24", "#70102e", "#9c1838", "#c92a4a", "#ee5b72", "#ff9ca4"];
  const WOOD = ["#33170f", "#5c2c1a", "#8a4a26", "#b97436", "#e2a555"];
  const GOLD = ["#8a5410", "#c58a1c", "#f2bc34", "#ffe06a", "#fff6bc"];
  function art(f) {
    const puff = Math.max(0, Math.round(wave(f, 2) * 2));
    const velvet = (fn, shift = 0) => (x, y) => {
      let l = fn(x, y);
      const d = ((x + Math.floor(y / 2) - f - shift) % 24 + 24) % 24;
      if (d < 3) l += 0.2; else if (d < 5 && ((x + y) & 1)) l += 0.2;
      return pick(VEL, l);
    };
    const leg = (x, d, ramp) => part(() => {
      path([[x, 49], [x + d * 2, 52], [x + d, 55], [x, 57], [x + d * 2, 59]], ramp[2], 3);
      path([[x - 1, 49], [x + d * 2 - 1, 52], [x + d - 1, 55]], ramp[3]);
      oval(x + d * 3, 59, 3, 2, ramp[2]);
      px(x + d * 3 - 1, 58, ramp[4]); px(x + d * 3, 58, ramp[3]);
      px(x + d * 3 - 1, 60, ramp[0]); px(x + d * 3 + 1, 60, ramp[0]);
    });
    leg(20, -1, ["#1c0c08", "#2e150e", "#4a2516", "#63341c", "#7c4626"]);
    leg(48, 1, ["#1c0c08", "#2e150e", "#4a2516", "#63341c", "#7c4626"]);
    leg(11, -1, WOOD);
    leg(57, 1, WOOD);
    part(() => poly([[7, 46], [7, 22], [9, 15], [15, 11], [22, 13], [25, 19], [24, 25], [28, 31], [35, 35], [42, 36], [46, 40], [46, 46]],
      velvet((x, y) => 0.78 - (x - 7) / 62 - (y - 12) / 110)));
    part(() => path([[8, 24], [9, 16], [15, 11], [22, 13], [25, 19], [24, 25], [28, 31], [35, 35], [43, 37], [46, 41]], GOLD[2], 2));
    path([[9, 16], [15, 11], [21, 12]], GOLD[4]);
    for (const [x, y] of [[13, 30], [20, 34], [13, 38], [20, 25]]) {
      path([[x - 3, y - 3], [x - 1, y - 1]], VEL[1]); path([[x + 1, y + 1], [x + 3, y + 3]], VEL[1]);
      path([[x + 1, y - 1], [x + 3, y - 3]], VEL[1]); path([[x - 3, y + 3], [x - 1, y + 1]], VEL[1]);
      px(x, y, K); px(x - 1, y - 1, VEL[5]); px(x, y - 1, VEL[4]);
    }
    part(() => oval(15, 19, 7, 7, velvet(ball(15, 19, 9, 9, [0.2, 0.35, 0.5, 0.68, 0.85]), 6)));
    arc(15, 19, 4.4, 4.4, -0.4, 4.3, VEL[0]);
    part(() => oval(15, 19, 1.6, 1.6, ball(15, 19, 2.5, 2.5, GOLD)), VEL[0]);
    part(() => poly([[10, 43], [14, 39], [56, 39], [61, 41], [63, 44], [61, 48], [9, 48], [7, 45]],
      velvet((x, y) => 0.92 - (y - 39) / 13 - (x > 58 ? 0.2 : 0), 10)));
    path([[15, 40], [55, 40]], VEL[5]);
    path([[9, 46], [61, 46]], VEL[1]);
    for (const x of [20, 32, 44, 54]) { px(x, 43, K); px(x - 1, 42, VEL[5]); }
    part(() => poly([[8, 49], [61, 49], [60, 53], [52, 55], [45, 52], [34, 53], [23, 52], [16, 55], [8, 53]], htube(48, 56, WOOD)));
    path([[9, 50], [59, 50]], GOLD[3]);
    for (const x of [13, 34, 55]) { oval(x, 52, 1.4, 1, GOLD[2]); px(x - 1, 51, GOLD[4]); }
    const t = 30 - puff, mid = (t + 39) / 2, ry = (39 - t) / 2 + 0.5;
    part(() => {
      poly([[25, t + 1], [28, t], [39, t], [42, t + 1], [42, 39], [25, 39]], velvet(htube(t - 1, 42, [0.12, 0.3, 0.48, 0.66, 0.84]), 14));
    });
    path([[28, t + 2], [38, t + 2]], VEL[5]);
    path([[29, t + 1], [29, 38]], GOLD[1]); path([[30, t + 1], [30, 38]], GOLD[3]);
    part(() => oval(42, mid, 3.5, ry, ball(42, mid, 5, ry + 1, VEL)));
    oval(42, mid, 1.3, 1.3, GOLD[3]); px(41, mid - 1, GOLD[4]);
    arc(42, mid, 2.6, ry - 2, -1.9, 1.9, VEL[1]);
    twinkle(f, 6, 52, 30, GOLD[3]);
    twinkle(f, 30, 30, 17, "#ff9ca4");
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
return victorian_fainting_couch_16bit;
},
function(){
const studio_audio_patchbay_16bit = (() => {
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

  const SIL = ["#3b4256", "#656f86", "#97a2b8", "#cbd4e2", "#f4f8ff"];
  const PANEL = ["#14131c", "#201f2b", "#2e2d3d", "#434257", "#605f78"];
  function art(f) {
    part(() => poly([[10, 13], [58, 13], [63, 19], [5, 19]], htube(10, 24, PANEL.slice(1))));
    path([[11, 14], [57, 14]], PANEL[4]);
    for (let x = 15; x < 55; x += 4) path([[x, 16], [x + 2, 16]], PANEL[0]);
    part(() => rect(5, 20, 59, 26, grad(5, 18, 40, 60, [PANEL[2], PANEL[2], PANEL[1], PANEL[1], PANEL[0]])));
    path([[5, 20], [63, 20]], PANEL[4]);
    path([[5, 45], [63, 45]], PANEL[0]);
    for (const x of [5, 58]) {
      rect(x, 21, 6, 24, grad(x, 20, x + 8, 44, [SIL[3], SIL[2], SIL[2], SIL[1]]));
      path([[x === 5 ? 11 : 57, 21], [x === 5 ? 11 : 57, 44]], K);
      for (const y of [25, 40]) {
        oval(x + 2.5, y, 2, 2, SIL[0]); oval(x + 2.5, y, 1, 1, SIL[2]);
        px(x + 2, y - 1, SIL[4]); px(x + 3, y + 1, K);
      }
    }
    const jx = i => 16 + i * 7;
    for (const y of [27, 38]) {
      for (let i = 0; i < 6; i++) {
        oval(jx(i), y, 3, 3, K);
        oval(jx(i), y, 2, 2, ball(jx(i), y, 3, 3, SIL));
        oval(jx(i), y, 0.6, 0.6, "#07060c");
        px(jx(i) - 1, y - 2, SIL[4]);
      }
    }
    path([[14, 32], [54, 32]], PANEL[4]);
    path([[14, 33], [54, 33]], PANEL[0]);
    const used = [[0, 27], [4, 27], [2, 38], [5, 38]];
    const active = Math.floor(f / 12);
    used.forEach(([i, y], n) => {
      const x = jx(i) + 4, ly = y - 4, on = n === active;
      oval(x, ly, 1.3, 1.3, K);
      rect(x - 1, ly - 1, 2, 2, on ? "#5cff6e" : n === (active + 3) % 4 ? "#2fae4a" : "#1d4a2c");
      if (on) {
        px(x - 1, ly - 1, "#eaffe4");
        for (const [dx, dy] of [[-2, -1], [-2, 0], [1, -1], [1, 0], [-1, -2], [0, -2], [-1, 1], [0, 1]]) px(x + dx, ly + dy, "#2fae4a");
      }
    });
    const cable = (a, b, sag, ramp, ph) => {
      const s = wave(f, 1, ph) * 3;
      const mid = [(a[0] + b[0]) / 2 + s, sag + wave(f, 2, ph) * 1.5];
      const p = curve([a[0], a[1] + 3], mid, [b[0], b[1] + 3], 24);
      part(() => path(p, ramp[1], 3));
      path(p.map(q => [q[0] - 1, q[1] - 1]).slice(2, 22), ramp[2]);
      path(p.map(q => [q[0] - 1, q[1] - 1]).slice(7, 13), ramp[3]);
      for (const [x, y] of [a, b]) {
        part(() => rect(x - 2, y - 1, 5, 6, tube(x - 3, x + 3, ramp)));
        rect(x - 2, y - 1, 5, 2, tube(x - 3, x + 3, SIL));
        px(x - 1, y + 2, ramp[3]); px(x - 1, y + 3, ramp[3]);
      }
    };
    cable([jx(0), 27], [jx(4), 27], 72, ["#6e0b1c", "#c31a2e", "#ff4a4a", "#ffb0a4"], 0);
    cable([jx(2), 38], [jx(5), 38], 70, ["#8a5a00", "#d99a08", "#ffd42a", "#fff59a"], 2.2);
    twinkle(f, 18, 56, 14, "#cbd4e2");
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
return studio_audio_patchbay_16bit;
},
function(){
const port_fog_bell_tower_post_16bit = (() => {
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
  function rot(p, cx, cy, a) {
    const s = Math.sin(a), c = Math.cos(a);
    return p.map(q => [cx + q[0] * c - q[1] * s, cy + q[0] * s + q[1] * c]);
  }
  function wave(f, k = 1, ph = 0) { return Math.sin(f / T * TAU * k + ph); }

  const RED = ["#54101a", "#8c1a22", "#c22c2a", "#e8503a", "#ff8a62"];
  const BRZ = ["#4a2a10", "#7a481a", "#a86c24", "#d29a3a", "#f4cc68", "#fff0b0"];
  const STONE = ["#474c60", "#69708a", "#8e96ae", "#b4bcd0", "#d9deec"];
  function art(f) {
    for (let k = 0; k < 2; k++) {
      const p = ((f + k * 12) % 24) / 24, r = 15 + p * 12;
      const span = 0.66 - p * 0.3;
      part(() => {
        arc(34, 33, r, r, -span, span, p < 0.6 ? W : "#dce9fa", p < 0.55 ? 2 : 1);
        arc(34, 33, r, r, PI - span, PI + span, p < 0.6 ? W : "#dce9fa", p < 0.55 ? 2 : 1);
      }, "#7f9ac4");
    }
    part(() => {
      path([[25, 15], [19, 57]], RED[2], 4);
      path([[43, 15], [49, 57]], RED[1], 4);
    });
    path([[24, 16], [18, 56]], RED[4]);
    path([[42, 16], [48, 56]], RED[3]);
    part(() => {
      path([[22, 42], [47, 55]], RED[2], 2);
      path([[46, 42], [21, 55]], RED[1], 2);
      path([[21, 42], [47, 42]], RED[3], 2);
    });
    for (const [x, y] of [[21, 42], [46, 42], [34, 48], [20, 54], [47, 54]]) { px(x, y, BRZ[4]); px(x, y + 1, RED[0]); }
    part(() => rect(21, 12, 27, 5, htube(11, 19, RED)));
    path([[22, 13], [46, 13]], RED[4]);
    for (const x of [23, 30, 38, 45]) px(x, 15, BRZ[4]);
    const lit = f % 24 < 12;
    part(() => rect(30, 10, 9, 2, tube(29, 40, STONE)));
    part(() => {
      oval(34, 7, 3, 3, ball(34, 7, 4, 4, lit ? ["#c21a1a", "#ff3b2a", "#ff6a3a", "#ffb060", "#fff4c0"] : ["#4a0c14", "#701018", "#98201e", "#b83a2c", "#e07a60"]));
      rect(31, 8, 7, 2, lit ? "#ff3b2a" : "#701018");
    });
    px(33, 5, W); px(32, 6, W);
    if (lit) for (const [x, y] of [[27, 7], [26, 7], [41, 7], [42, 7], [28, 3], [29, 4], [40, 3], [39, 4]]) px(x, y, "#ff7a48");
    const a = wave(f, 2) * 0.27;
    const cl = rot([[0, 24]], 34, 17, a * 1.9)[0];
    part(() => oval(cl[0], cl[1] + 2, 2.6, 2.6, ball(cl[0], cl[1] + 2, 3, 3, BRZ)));
    const bell = rot([[-3, 3], [3, 3], [7, 6], [8, 15], [12, 20], [12, 23], [-12, 23], [-12, 20], [-8, 15], [-7, 6]], 34, 17, a);
    const s = Math.sin(a), c = Math.cos(a);
    const metal = (x, y) => {
      const u = (x - 34) * c + (y - 17) * s, v = -(x - 34) * s + (y - 17) * c;
      if (v >= 20 && v < 21) return BRZ[1];
      if (v >= 21) return u < -4 ? BRZ[5] : u < 5 ? BRZ[4] : BRZ[2];
      if (v > 7 && v < 9) return u < 0 ? BRZ[5] : BRZ[2];
      if (u > -6 && u < -3 && v > 9 && v < 18) return BRZ[5];
      return pick(BRZ.slice(0, 5), Math.cos((u / 11 + 0.35) * 1.3));
    };
    part(() => rect(32, 16, 5, 4, tube(31, 38, STONE)));
    part(() => poly(bell, metal));
    part(() => poly([[14, 56], [54, 56], [57, 61], [11, 61]], htube(54, 65, STONE)));
    path([[15, 57], [53, 57]], STONE[4]);
    for (const x of [23, 37, 47]) path([[x, 58], [x - 1, 60]], STONE[1]);
    for (const x of [19, 49]) { px(x, 57, K); px(x + 1, 57, K); }
    const drift = Math.round(wave(f, 1) * 3);
    part(() => {
      oval(13 + drift, 59, 5, 2, "#eef4ff"); oval(15 + drift, 57, 3, 2, "#ffffff");
      oval(54 - drift, 55, 5, 2, "#eef4ff"); oval(52 - drift, 53, 3, 2, "#ffffff");
    }, "#93a9cc");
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
return port_fog_bell_tower_post_16bit;
},
function(){
const dinoflagellate_biolum_16bit = (() => {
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
  function wave(f, k = 1, ph = 0) { return Math.sin(f / T * TAU * k + ph); }

  const DIM = ["#14304e", "#1c4f6e", "#23718a", "#33959e", "#62bcb4", "#a6e2cc"];
  const LIT = ["#0c4c9c", "#1180d0", "#22b4f0", "#62deff", "#b4f4ff", "#f6ffff"];
  function art(f) {
    const glow = Math.max(0, 1 - Math.abs(f - 26) / 17);
    const dy = Math.round(wave(f, 1) * 2);
    const wx = 8 + ((f + 8) % 48) * 1.1;
    for (const off of [0, -7]) {
      const p = [];
      for (let y = 11; y <= 55; y += 2) p.push([wx + off + Math.sin(y * 0.22 + f * TAU / 12) * 2.5, y]);
      if (wx + off > 7 && wx + off < 59) part(() => path(p, off ? "#8cc8ee" : "#d6f4ff"), off ? null : "#4a86bc");
    }
    if (glow > 0.45) {
      for (let k = 0; k < 10; k++) {
        const a = k * TAU / 10 + f * TAU / 48, r = 22 + (k % 3) * 2 + glow;
        const x = 34 + Math.cos(a) * r, y = 31 + dy + Math.sin(a) * r;
        part(() => { px(x, y, "#c8fbff"); if (k % 2) { px(x + 1, y, "#62deff"); px(x, y + 1, "#62deff"); } }, "#1180d0");
      }
    }
    const tail = [];
    for (let i = 0; i <= 15; i++) tail.push([35 + Math.sin(i * 0.55 - f * TAU / 8) * (1 + i * 0.18) + i * 0.3, 40 + dy + i * 1.2]);
    part(() => path(tail, "#7ff0e0"), "#154a66");
    const body = [[34, 6], [36, 12], [38, 17], [46, 23], [50, 30], [48, 37], [49, 44], [48, 53], [43, 46], [38, 43], [34, 44], [29, 44], [20, 54], [21, 44], [19, 37], [18, 30], [22, 23], [30, 17], [32, 12]]
      .map(q => [q[0], q[1] + dy]);
    const shade = (x, y) => {
      const u = (x - 34) / 18, v = (y - dy - 31) / 17;
      let l = 0.72 - 0.34 * u - 0.36 * v - 0.18 * (u * u + v * v);
      const d = Math.hypot(x - 34, (y - dy - 32) * 1.15);
      const reach = glow * 24;
      if (d < reach) {
        const k = 1 - d / (reach + 1);
        return pick(LIT, 0.15 + k * 0.7 + glow * 0.3 + (((x + y) & 1) ? 0.04 : -0.04));
      }
      return pick(DIM, l);
    };
    part(() => poly(body, shade));
    const seam = glow > 0.4 ? "#1180d0" : "#163c5c";
    const hi = glow > 0.4 ? "#b4f4ff" : "#8ed8c8";
    for (let k = 0; k < 6; k++) {
      const a = f * TAU / 48 + k * TAU / 6;
      if (Math.cos(a) < 0.05) continue;
      const sx = 34 + Math.sin(a) * 14;
      path(curve([34 + Math.sin(a) * 3, 19 + dy], [sx, 22 + dy], [sx, 29 + dy]), seam);
      path(curve([sx, 36 + dy], [sx, 40 + dy], [34 + Math.sin(a) * 9, 43 + dy]), seam);
    }
    path(curve([22, 24 + dy], [34, 21 + dy], [46, 24 + dy]), seam);
    path(curve([19, 30 + dy], [34, 34 + dy], [49, 30 + dy]), seam);
    path(curve([19, 35 + dy], [34, 39 + dy], [49, 35 + dy]), seam);
    path(curve([20, 29 + dy], [27, 20 + dy], [33, 11 + dy]), hi);
    px(34, 8 + dy, W); px(21, 50 + dy, hi); px(47, 49 + dy, hi);
    const girdle = [];
    for (let x = 14; x <= 54; x++) {
      const u = (x - 34) / 16;
      girdle.push([x, 32.5 + dy + 4 * Math.max(-0.4, 1 - u * u) - 1.5 + Math.sin(x * 0.85 - f * TAU / 8) * 1.3]);
    }
    part(() => path(girdle, glow > 0.4 ? "#f6ffff" : "#7ff0e0"), "#154a66");
    for (const [ex, ey] of [[28, 26], [39, 26]]) {
      part(() => { rect(ex, ey + dy, 3, 4, K); });
      px(ex, ey + dy, W); px(ex + 2, ey + 3 + dy, "#62bcb4");
    }
    for (const [x, y] of [[25, 31], [43, 31]]) rect(x, y + dy, 2, 1, "#ff9ac0");
    for (const [x, y] of [[27, 40], [41, 39], [34, 17], [40, 21]]) {
      oval(x, y + dy, 1.2, 1, glow > 0.4 ? "#fff6a0" : "#c8b848"); px(x - 1, y - 1 + dy, glow > 0.4 ? W : "#eadf88");
    }
    for (let k = 0; k < 3; k++) {
      const p = (f + k * 16) % 48, x = [10, 57, 13][k] + Math.round(Math.sin(p * TAU / 24) * 1.5), y = 58 - p;
      part(() => { oval(x, y, 1.6, 1.6, "#bfe8f6"); }, "#3a7ca8"); px(x - 1, y - 1, W);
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
return dinoflagellate_biolum_16bit;
},
function(){
const tidal_bore_river_step_16bit = (() => {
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
  function tube(x0, x1, r) {
    return x => pick(r, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)));
  }
  function htube(y0, y1, r) { const t = tube(y0, y1, r); return (x, y) => t(y); }
  function wave(f, k = 1, ph = 0) { return Math.sin(f / T * TAU * k + ph); }

  const WAT = ["#0f3a72", "#15549a", "#1e74bc", "#3698d6", "#6cc0ea", "#b4e6f8"];
  const GRS = ["#1f4a24", "#2f6e2c", "#469434", "#6cbc3e", "#a6de58"];
  const SOIL = ["#3e2318", "#613822", "#85502e", "#aa703e", "#cd9656"];
  function art(f) {
    const lf = y => 17 - (y - 10) * 11 / 40, rt = y => 51 + (y - 10) * 11 / 40;
    const rl = y => lf(y) + (rt(y) - lf(y)) * 0.23, rr = y => lf(y) + (rt(y) - lf(y)) * 0.77;
    const t = (f + 20) % 48;
    const yw = 19 + t * 0.56;
    const hg = Math.min(1, (t + 2) / 9, (48 - t) / 9);
    part(() => poly([[lf(50), 50], [rt(50), 50], [rt(50), 61], [lf(50), 61]], (x, y) => {
      if (y < 53) return pick(SOIL, 0.7 - (x - 6) / 130);
      const band = y > 57 + Math.sin(x * 0.4) ? 0.15 : 0.45;
      return pick(SOIL, band - (x > 50 ? 0.12 : 0) + (x < 14 ? 0.15 : 0));
    }));
    for (const [x, y] of [[10, 56], [16, 59], [54, 55], [58, 59], [50, 58], [9, 59]]) { rect(x, y, 3, 2, "#a89a90"); px(x, y, "#d8cec0"); px(x + 2, y + 1, "#6e625c"); }
    part(() => poly([[rl(50), 50], [rr(50), 50], [rr(50) - 3, 59], [rl(50) + 3, 59]], htube(46, 64, WAT)));
    path([[rl(50) + 2, 52], [rr(50) - 2, 52]], WAT[4]);
    for (let k = 0; k < 4; k++) rect(rl(50) + 4 + ((k * 9 + f) % (rr(50) - rl(50) - 10)), 54 + k % 3, 3, 1, WAT[4]);
    const river = (x, y) => {
      const u = (x - rl(y)) / (rr(y) - rl(y));
      if (u < 0.07 || u > 0.93) return WAT[0];
      const behind = y < yw;
      const lane = Math.floor(u * 9);
      const flow = ((y + lane * 5 + (behind ? -f : f)) % 12 + 12) % 12;
      if (behind) {
        if (flow < 2 && yw - y < 14 && (lane & 1)) return "#eafcff";
        return flow < 3 ? WAT[5] : flow < 7 ? WAT[4] : WAT[3];
      }
      return flow < 2 && (lane & 1) ? WAT[4] : y < 30 ? WAT[2] : flow < 6 ? WAT[2] : WAT[1];
    };
    part(() => poly([[rl(10), 10], [rr(10), 10], [rr(50), 50], [rl(50), 50]], river));
    const bank = (side) => {
      const out = side < 0 ? lf : rt, inn = side < 0 ? rl : rr;
      part(() => poly([[out(10), 9], [inn(10), 9], [inn(48), 47], [out(48), 47]], (x, y) => {
        const n = (x * 7 + y * 13) % 23;
        return n < 3 ? GRS[4] : n < 7 ? GRS[2] : GRS[side < 0 ? 3 : 2];
      }));
      part(() => poly([[inn(48), 47], [inn(48), 50], [out(50), 50], [out(48), 47]], SOIL[3]));
      poly([[inn(10), 9], [inn(10) - side * 1, 9], [inn(48) - side * 2, 48], [inn(48), 48]], SOIL[2]);
      path([[inn(10), 9], [inn(48), 47]], SOIL[4]);
    };
    bank(-1);
    bank(1);
    const tree = (x, y, r) => {
      part(() => rect(x, y, 2, 4, SOIL[2]));
      part(() => { oval(x + 0.5, y - 1, r, r, ball(x + 0.5, y - 1, r + 1, r + 1, GRS)); oval(x + 0.5, y - r - 1, r - 1.5, r - 1.5, ball(x, y - r - 2, r, r, GRS)); });
      px(x - 1, y - r - 1, GRS[4]);
    };
    tree(17, 13, 4); tree(49, 12, 3.5); tree(12, 31, 4); tree(56, 36, 4);
    for (const [x, y] of [[11, 43], [15, 21], [55, 22], [52, 44]]) { path([[x, y], [x - 1, y - 3]], GRS[1]); path([[x + 1, y], [x + 2, y - 3]], GRS[4]); px(x + 1, y - 1, GRS[4]); }
    px(14, 39, "#fff08a"); px(54, 29, "#fff08a"); px(53, 30, "#ff8ab0");
    const x0 = rl(yw) - 1, x1 = rr(yw) + 1;
    const hgt = 9 * hg;
    if (hgt >= 1) {
      part(() => {
        for (let x = Math.round(x0); x <= x1; x++) {
          const bump = Math.sin(x * 0.75 + f * TAU / 8) * 1.4 + Math.sin(x * 0.31 - f * TAU / 12);
          const top = Math.round(yw - hgt + bump), bot = Math.round(yw + 2 + Math.sin(x * 0.9 - f * TAU / 6));
          for (let y = top; y <= bot; y++) {
            const d = (y - top) / Math.max(1, bot - top);
            const streak = (x * 3 + Math.floor((y - f) / 2) * 5) % 11 === 0;
            px(x, y, d < 0.34 ? W : d < 0.5 ? (streak ? "#b4e6f8" : "#eafaff") : d < 0.82 ? (streak ? W : "#b4e6f8") : "#6cc0ea");
          }
        }
      }, "#0c2c58");
      for (let x = Math.round(x0) + 2; x < x1; x += 6) {
        oval(x + Math.round(wave(f, 4, x)), yw + 2, 2, 1.3, "#eafaff"); px(x + 1, yw + 4, W);
      }
      path([[x0 + 1, yw + 5], [x1 - 1, yw + 5]], WAT[0]);
    }
    for (let k = 0; k < 9; k++) {
      const p = (f + k * 5) % 12, x = x0 + 3 + ((k * 11) % Math.max(4, x1 - x0 - 6)) + (k % 2 ? p * 0.3 : -p * 0.3);
      const y = yw - hgt - p * 1.5 + p * p * 0.1;
      if (hg > 0.4) part(() => { px(x, y, W); if (p < 7) { px(x + 1, y, "#d6f4ff"); px(x, y + 1, "#d6f4ff"); } }, "#1e74bc");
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
return tidal_bore_river_step_16bit;
},
function(){
const bg_vietnam_limestone_bay_16bit = (() => {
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
  function tube(x0, x1, r) {
    return x => pick(r, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)));
  }
  function htube(y0, y1, r) { const t = tube(y0, y1, r); return (x, y) => t(y); }
  function grad(x0, y0, x1, y1, r) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(r, ((x - x0) * dx + (y - y0) * dy) / L + (((x + y) & 1) - 0.5) * 0.08);
  }
  function wave(f, k = 1, ph = 0) { return Math.sin(f / T * TAU * k + ph); }

  const SEA = ["#0f5c60", "#16807a", "#22a290", "#48c0a4", "#86dabc", "#c8f2d8"];
  const ROCK = ["#4a4658", "#6e6872", "#948a86", "#bcae9a", "#ded0b2"];
  const LEAF = ["#14402c", "#1f5e34", "#33803a", "#56a440", "#98cc4c"];
  function art(f) {
    const inside = (x, y) => {
      if (x < 5 || x > 62 || y < 9 || y > 59) return false;
      const cx = Math.max(8, Math.min(59, x)), cy = Math.max(12, Math.min(56, y));
      return Math.hypot(x - cx, y - cy) <= 3.4;
    };
    const clip = c => (x, y) => inside(x, y) ? (typeof c === "function" ? c(x, y) : c) : null;
    part(() => rect(5, 9, 58, 51, clip((x, y) => {
      if (y < 37) return pick(["#8ec8d0", "#a8d8d4", "#c4e6d6", "#e4f0d4", "#fdf0cc", "#ffe0b8"], (y - 9) / 28 + (((x + y) & 1) - 0.5) * 0.09);
      const l = 0.86 - (y - 37) / 27;
      return pick(SEA, l + (((x + y) & 1) - 0.5) * 0.09);
    })));
    oval(17, 18, 5, 5, "#fff6c8"); oval(17, 18, 3, 3, "#fffdea");
    poly([[5, 37], [9, 30], [13, 28], [17, 33], [22, 37]], clip("#8cb8b8"));
    poly([[25, 37], [29, 27], [32, 25], [35, 29], [38, 37]], clip("#9cc4c0"));
    poly([[46, 37], [50, 31], [56, 29], [59, 34], [63, 37]], clip("#8cb8b8"));
    const isle = (pts, cx, base, crowns) => {
      part(() => poly(pts, clip((x, y) => {
        const stripe = Math.sin(x * 1.3 + Math.sin(y * 0.25) * 2);
        let l = 0.66 - (x - cx) / 17 + stripe * 0.16;
        if (y > base - 3) l -= 0.3;
        return pick(ROCK, l);
      })), "#2a2440");
      part(() => {
        for (const [x, y, rx, ry] of crowns) oval(x, y, rx, ry, clip(ball(x, y, rx + 1, ry + 1, LEAF)));
      }, "#12302a");
      for (const [x, y, rx] of crowns) { px(x - rx / 2, y - 2, LEAF[4]); px(x + 1, y - 1, LEAF[4]); }
    };
    const reflect = (x0, x1, base, len) => {
      for (let y = base + 2; y < base + len; y++) {
        const s = Math.round(Math.sin(y * 1.4 + f * TAU / 24) * 1.4), k = (y - base) / len;
        for (let x = x0 + s; x <= x1 + s - k * 4; x++) px(x + k * 2, y, clip(y & 1 ? SEA[1] : k < 0.5 ? SEA[0] : SEA[2]));
      }
    };
    reflect(40, 55, 42, 13);
    reflect(8, 21, 45, 11);
    isle([[39, 43], [40, 33], [42, 27], [41, 22], [45, 15], [50, 13], [53, 18], [53, 25], [56, 31], [57, 43]], 48, 43,
      [[47, 16, 5, 4], [51, 19, 3, 3], [43, 21, 2, 3], [54, 31, 2, 3], [41, 33, 2, 2], [45, 42, 4, 1.5], [54, 42, 3, 1.5]]);
    isle([[7, 46], [9, 37], [8, 31], [11, 24], [16, 23], [19, 27], [18, 34], [22, 39], [23, 46]], 15, 46,
      [[13, 25, 4, 3], [17, 27, 3, 2], [9, 33, 2, 3], [20, 39, 2, 2], [11, 45, 3, 1.5], [20, 45, 3, 1.5]]);
    isle([[25, 40], [26, 34], [28, 30], [31, 29], [33, 33], [34, 40]], 30, 40, [[29, 31, 3, 2], [32, 33, 2, 2]]);
    for (let k = 0; k < 16; k++) {
      const x = 7 + (k * 17 + (k % 2 ? f : -f) / 4 + 96) % 52, y = 45 + (k * 5) % 14;
      const w = 2 + ((k + Math.floor(f / 6)) % 3);
      for (let i = 0; i < w; i++) px(x + i, y, clip(k % 3 ? SEA[4] : SEA[5]));
    }
    const bob = Math.round(wave(f, 2));
    const bx = 34 + Math.round(wave(f, 1) * 2);
    for (let i = 0; i < 16; i += 2) px(bx - 7 + i + (f % 8 < 4 ? 0 : 1), 58, clip(SEA[5]));
    part(() => {
      poly([[bx - 4, 33 + bob], [bx + 2, 32 + bob], [bx + 3, 48 + bob], [bx - 7, 50 + bob], [bx - 7, 40 + bob]], grad(bx - 8, 30, bx + 6, 52, ["#e8904a", "#cc6a34", "#a84a28", "#80301e"]));
    });
    part(() => {
      poly([[bx + 6, 38 + bob], [bx + 10, 37 + bob], [bx + 12, 49 + bob], [bx + 6, 50 + bob]], grad(bx + 5, 36, bx + 14, 52, ["#d87c40", "#a84a28", "#80301e"]));
    });
    for (const y of [37, 41, 45]) path([[bx - 6, y + bob + 2], [bx + 2, y + bob]], "#5c2014");
    for (const y of [42, 46]) path([[bx + 6, y + bob], [bx + 11, y + bob - 1]], "#5c2014");
    path([[bx - 1, 31 + bob], [bx - 1, 50 + bob]], "#3a1c14");
    path([[bx + 8, 35 + bob], [bx + 8, 50 + bob]], "#3a1c14");
    rect(bx - 1, 30 + bob, 3, 2, "#e04030");
    part(() => poly([[bx - 11, 49 + bob], [bx - 8, 51 + bob], [bx + 11, 51 + bob], [bx + 16, 48 + bob], [bx + 12, 56 + bob], [bx - 7, 56 + bob]], htube(47, 60, ["#3c1c12", "#6a3620", "#9c5a30", "#c8884a"])));
    path([[bx - 8, 52 + bob], [bx + 12, 52 + bob]], "#e8b070");
    for (let k = 0; k < 2; k++) {
      const my = k ? 39 : 29, phase = k ? -f : f;
      for (let x = 5; x <= 62; x++) {
        const s = Math.sin((x - phase) * TAU / 48 + k * 2.4);
        if (s < 0.1) continue;
        const th = Math.round(s * 2.4), y = my + Math.round(Math.sin((x + phase) * TAU / 24));
        for (let j = -th; j <= th; j++) {
          if (Math.abs(j) < th || ((x + y + j) & 1)) px(x, y + j, clip(j < 0 ? "#f6fcf4" : "#d8eee6"));
        }
      }
    }
    const gx = 24 + Math.round(wave(f, 1) * 3), flap = f % 12 < 6 ? 1 : 0;
    path([[gx - 2, 17 - flap], [gx, 18], [gx + 2, 17 - flap]], clip("#3c4a68"));
    path([[gx + 6, 14 + flap], [gx + 8, 15], [gx + 10, 14 + flap]], clip("#3c4a68"));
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
return bg_vietnam_limestone_bay_16bit;
},
function(){
const surgical_bone_rongeur_16bit = (() => {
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

  const STEEL = ["#424a5e", "#636d84", "#8b96ac", "#b7c0d0", "#dde3ee", "#ffffff"];
  function art(f) {
    const c = f % 24;
    const o = c < 16 ? Math.sin(c / 16 * PI) : 0;
    const A = 0.66, sn = Math.sin(A), cs = Math.cos(A);
    const at = (u, v) => [34 - u * sn + v * cs, 33 + u * cs + v * sn];
    const metal = (hw, shade = 0) => (x, y) => {
      const dx = x - 34, dy = y - 33, v = dx * cs + dy * sn, u = -dx * sn + dy * cs;
      return pick(STEEL.slice(0, 5), 0.66 + shade - (v > 0 ? 0.2 : -0.06) + Math.sin(u * 0.33 + 1) * 0.12);
    };
    const bar = (pts, w, shade) => {
      const p = pts.map(q => at(q[0], q[1]));
      part(() => path(p, metal(w, shade), w));
      path(p.map(q => [q[0] - 1, q[1] - 1]), STEEL[shade < 0 ? 3 : 5]);
    };
    for (const s of [-1, 1]) {
      part(() => path(curve(at(9, s * (8 + o * 2.5)), at(12, -s * 1), at(21, -s * 2.5), 12), s < 0 ? "#7c86a0" : "#5c667e", 2));
    }
    const pin = at(16, 0);
    oval(pin[0], pin[1], 1, 1, "#c8961e"); px(pin[0], pin[1] - 1, "#fff0a0");
    for (const s of [-1, 1]) {
      bar([[-2, -s * 1.5], [4, s * 5], [11, s * (9 + o * 2.5)], [20, s * (10 + o * 3)], [25, s * (8 + o * 3)], [27, s * (5 + o * 3)]], 5, s > 0 ? -0.14 : 0.04);
      for (let u = 15; u <= 23; u += 3) {
        const g = at(u, s * (10 + o * 3));
        px(g[0], g[1], STEEL[1]); px(g[0] + 1, g[1] + 1, STEEL[1]);
      }
    }
    for (const s of [-1, 1]) {
      bar([[-2, -s * 1], [-7, s * 3.5], [-11, s * 1.5]], 3, s > 0 ? -0.1 : 0.05);
    }
    for (const s of [-1, 1]) {
      const g = s * (3.4 + o * 4.5);
      bar([[-11, s * 1.5], [-16, s * (2.6 + o * 2.5)], [-22, g]], 4, s > 0 ? -0.12 : 0.06);
      const cup = [[-20, -2], [-24, -3.6], [-28, -3.4], [-30.5, -1.5], [-31, 0], [-30.5, 1.5], [-28, 3.4], [-24, 3.6], [-20, 2]].map(q => at(q[0], g + q[1] * 0.95));
      part(() => poly(cup, metal(4, s > 0 ? -0.1 : 0.14)));
      path(curve(at(-23, g - s * 1.2), at(-27, g - s * 2), at(-30, g - s * 0.6), 8), STEEL[0], 2);
      const h = at(-27, g + s * 1.4);
      px(h[0], h[1], W); px(h[0] - 1, h[1] + 1, W);
    }
    for (const [u, r] of [[-11, 3.4], [-2, 4]]) {
      const p = at(u, 0);
      part(() => oval(p[0], p[1], r, r, ball(p[0], p[1], r + 1, r + 1, STEEL)));
      oval(p[0], p[1], 1.6, 1.6, "#c8961e");
      path([[p[0] - 1, p[1] + 1], [p[0] + 1, p[1] - 1]], "#5c4008");
      px(p[0] - 1, p[1] - 1, "#fff0a0");
    }
    const tip = at(-30, 0);
    if (c >= 15) spark(tip[0] + 1, tip[1] - 1, [2, 3, 4, 4, 3, 3, 2, 1, 1][c - 15], "#8fe0ff");
    twinkle(f, 30, 24, 47, "#8fe0ff");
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
return surgical_bone_rongeur_16bit;
},
function(){
const ui_dialogue_branch_tree_16bit = (() => {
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
  function spark(x, y, r, c = "#ffe45c", edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }

  const CARD = [["#16406c", "#2468a8", "#3a96d8", "#74c4f4", "#c8ecff"],
    ["#70101e", "#a81a2c", "#dc303c", "#ff6a62", "#ffc4b4"],
    ["#155030", "#1f7c3e", "#32a84c", "#6cd062", "#ccf4a8"]];
  function art(f) {
    const c = f % 24, hit = c >= 17 && c < 22;
    const grey = ["#5c6488", "#8890b4"];
    part(() => {
      path(curve([23, 33], [36, 33], [34, 22], 12).concat(curve([34, 22], [33, 13], [45, 14], 10)), grey[1], 2);
      path(curve([23, 35], [36, 35], [34, 45], 12).concat(curve([34, 45], [33, 55], [45, 54], 10)), grey[1], 2);
    });
    part(() => rect(23, 32, 22, 4, htube(30, 38, ["#8c0e24", "#d42038", "#ff4c54", "#ff8c84"])));
    for (const [x, y] of [[34, 22], [34, 45]]) part(() => oval(x, y, 1.6, 1.6, grey[0]));
    part(() => {
      poly([[5, 24], [8, 21], [20, 21], [23, 24], [23, 43], [20, 46], [13, 46], [6, 53], [8, 46], [5, 43]],
        grad(3, 18, 24, 50, ["#ffffff", "#ffffff", "#eef4ff", "#d4e0f8", "#b0c0e8"]));
    });
    path([[8, 23], [19, 23]], W);
    part(() => {
      oval(14, 30, 4, 4, ball(14, 30, 5, 5, ["#c87840", "#eaa468", "#ffcc98", "#ffe4c4"]));
    });
    poly([[10, 29], [10, 26], [13, 25], [18, 26], [18, 29], [15, 28]], "#6c3a24");
    const talking = f % 8 < 4;
    px(12, 30, K); px(16, 30, K); px(12, 32, "#ff8ca0"); px(16, 32, "#ff8ca0");
    rect(14, 33, 1, talking ? 2 : 1, "#8c2440");
    for (let i = 0; i < 3; i++) {
      const up = Math.floor(f / 4) % 4 === i ? 1 : 0;
      rect(8 + i * 5, 39 - up, 3, 3, K); rect(9 + i * 5, 40 - up, 1, 1, up ? "#7c94e0" : "#4a5890");
    }
    [15, 34, 53].forEach((y, i) => {
      const R = CARD[i], sel = i === 1, pop = sel && hit ? 1 : 0;
      const x0 = 43 - pop, x1 = 60 + pop, y0 = y - 6 - pop, y1 = y + 6 + pop;
      if (sel) {
        part(() => rect(x0 - 1, y0 - 1, x1 - x0 + 3, y1 - y0 + 3, hit || f % 12 < 6 ? "#ffe45c" : "#f0a820"), K);
      }
      part(() => poly([[x0 + 2, y0], [x1 - 2, y0], [x1, y0 + 2], [x1, y1 - 2], [x1 - 2, y1], [x0 + 2, y1], [x0, y1 - 2], [x0, y0 + 2]],
        grad(x0, y0 - 2, x0 + 8, y1 + 4, [R[3], R[2], R[2], R[1]])));
      path([[x0 + 2, y0 + 1], [x1 - 2, y0 + 1]], R[4]);
      path([[x0 + 2, y1 - 1], [x1 - 2, y1 - 1]], R[0]);
      if (sel && hit) path([[x0 + 3 + (c - 17) * 3, y0 + 2], [x0 + 1 + (c - 17) * 3, y1 - 2]], R[4], 2);
    });
    part(() => {
      poly([[53, 18], [48, 13], [49, 10], [51, 10], [53, 12], [55, 10], [57, 10], [58, 13]], "#f4fbff");
    }, CARD[0][0]);
    part(() => {
      path([[48, 39], [56, 31]], "#ffffff", 2);
      path([[48, 33], [54, 39]], "#ffe45c", 2);
      px(47, 39, "#ffe45c"); px(47, 40, "#ffe45c");
    }, CARD[1][0]);
    part(() => {
      poly([[47, 58], [48, 52], [53, 49], [59, 50], [57, 55], [53, 58]], "#f4ffe8");
    }, CARD[2][0]);
    path([[47, 58], [56, 52]], CARD[2][2]);
    const t = Math.min(1, c / 17);
    if (c < 18) {
      for (let i = 4; i >= 1; i--) {
        const x = 23 + t * 19 - i * 2;
        if (x > 23) rect(x, 33, 2, 2, i < 3 ? "#ffe0d8" : "#ffa49c");
      }
      spark(23 + t * 19, 34, 3, "#ffd0c8", "#8c0e24");
    } else if (c < 22) {
      for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        const d = c - 16;
        part(() => rect(51 + dx * (6 + d), 33 + dy * (7 + d), 2, 2, "#fff6a0"));
      }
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
return ui_dialogue_branch_tree_16bit;
},
function(){
const swiss_yellow_postbus_16bit = (() => {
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

  const YEL = ["#9c5800", "#cf8400", "#f8b400", "#ffd21e", "#ffe65c", "#fff6b0"];
  const GLASS = ["#1c3c6c", "#2c66a4", "#4c98d0", "#8ccdee", "#e4faff"];
  function art(f) {
    const b = Math.sin(f / 6 * PI) > 0.3 ? 1 : 0;
    part(() => rect(5, 57, 59, 5, htube(54, 66, ["#3e4258", "#5c6278", "#80869c", "#a4aabc"])));
    path([[5, 57], [63, 57]], "#b8c0d0");
    for (let x = 6; x < 62; x++) if ((x + f) % 12 < 6) px(x, 60, "#fff6d0");
    for (let k = 0; k < 3; k++) {
      const x = 6 + (k * 21 + 63 - f * 63 / 48) % 56;
      rect(x, 61, 2, 1, "#c8ccd8");
    }
    const y = v => v + b;
    const body = [[5, y(23)], [8, y(18)], [45, y(17)], [55, y(18)], [61, y(23)], [63, y(33)], [63, y(50)], [60, y(52)], [5, y(52)]];
    part(() => poly(body, (x, yy) => {
      const v = yy - b;
      if (v < 23) return x > 46 ? (v < 20 ? "#fdfdff" : "#dce2f0") : v < 20 ? "#ffffff" : v < 22 ? "#e8ecf8" : "#b8c2dc";
      if (v >= 39 && v < 43) return v === 39 ? "#ff7460" : v === 42 ? "#8c1220" : "#dc2a30";
      let l = v < 26 ? 0.78 : v > 48 ? 0.22 : 0.58 - (v - 26) / 110;
      if (x >= 45) l += 0.12;
      if (x < 8) l -= 0.18;
      return pick(YEL, l);
    }));
    path([[44, y(24)], [44, y(51)]], YEL[0]);
    path([[45, y(24)], [45, y(38)]], YEL[5]);
    const pane = (x0, x1, y0, y1) => {
      part(() => rect(x0, y(y0), x1 - x0 + 1, y1 - y0 + 1, grad(x0, y(y0) - 3, x0 + 6, y(y1) + 3, [GLASS[3], GLASS[2], GLASS[2], GLASS[1]])));
      const s = x0 + 2;
      path([[s + 2, y(y0 + 1)], [s - 1, y(y0 + 4)]], GLASS[4]);
    };
    pane(9, 15, 26, 36); pane(19, 25, 26, 36); pane(29, 31, 26, 50); pane(35, 41, 26, 36);
    path([[30, y(27)], [30, y(49)]], GLASS[0]);
    for (const x of [12, 22]) {
      oval(x, y(34), 2, 2, "#ffcca0"); rect(x - 2, y(31), 5, 2, x === 12 ? "#7c3a20" : "#2c2440");
      px(x, y(34), K); rect(x - 2, y(36), 5, 1, x === 12 ? "#e0405c" : "#38a060");
    }
    pane(48, 60, 25, 37);
    oval(55, y(33), 2.4, 2.4, "#ffcca0"); rect(52, y(29), 7, 2, "#24386c"); rect(53, y(31), 6, 1, "#101c40");
    px(54, y(33), K); px(56, y(33), K); rect(51, y(36), 8, 2, "#2c4890");
    for (const x of [50, 59]) {
      part(() => oval(x, y(46), 2.8, 2.8, ball(x, y(46), 3.5, 3.5, ["#c8a040", "#ffe880", "#fffbd0", "#ffffff"])));
      px(x - 1, y(45), W); px(x, y(47), "#3c4c70"); px(x + 1, y(46), "#3c4c70");
    }
    path([[53, y(48)], [54, y(49)], [56, y(49)], [57, y(48)]], "#6c3400");
    px(51, y(50), "#ff7460"); px(58, y(50), "#ff7460");
    part(() => rect(60, y(29), 3, 4, "#2c3048"));
    const wheel = (cx) => {
      part(() => oval(cx, 53, 6.5, 6.5, ball(cx, 53, 8, 8, ["#14121c", "#23202e", "#383448", "#5a566c"])));
      oval(cx, 53, 3.5, 3.5, ball(cx, 53, 4.5, 4.5, ["#6c7488", "#a4aec0", "#dce2ec", "#ffffff"]));
      for (let k = 0; k < 3; k++) {
        const a = f * TAU / 16 + k * TAU / 3;
        line(cx, 53, cx + Math.cos(a) * 3, 53 + Math.sin(a) * 3, "#4a5068");
      }
      px(cx, 53, "#dc2a30");
      arc(cx, 53, 8, 8, PI * 1.08, PI * 1.92, "#7c4400", 1);
    };
    wheel(16); wheel(39);
    part(() => oval(56, 54, 3, 5, "#23202e"));
    path([[55, 52], [55, 56]], "#5a566c");
    part(() => rect(21, y(8), 15, 9, grad(21, y(6), 34, y(18), ["#f04840", "#d82c30", "#a81a28"])));
    path([[24, y(16)], [24, y(18)]], "#6c7488"); path([[32, y(16)], [32, y(18)]], "#6c7488");
    arc(27, y(12), 3, 2.6, 0, TAU, "#ffe040");
    path([[29, y(11)], [32, y(10)]], "#ffe040");
    poly([[31, y(9)], [34, y(8)], [34, y(14)], [31, y(12)]], "#ffd020");
    path([[34, y(9)], [34, y(13)]], "#fff6a0");
    px(27, y(15), "#ffe040"); px(25, y(15), "#fff6a0");
    twinkle(f, 4, 35, y(8), "#ffe45c");
    twinkle(f, 28, 20, y(10), "#ffe45c");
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
return swiss_yellow_postbus_16bit;
},
function(){
const nordic_fish_smokehouse_16bit = (() => {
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
  function tube(x0, x1, r) {
    return x => pick(r, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)));
  }
  function vtube(x0, x1, r) { const t = tube(x0, x1, r); return x => t(x); }
  function htube(y0, y1, r) { const t = tube(y0, y1, r); return (x, y) => t(y); }
  function wave(f, k = 1, ph = 0) { return Math.sin(f / T * TAU * k + ph); }

  const PLANK = ["#4e0e14", "#7c1a1c", "#a82a24", "#cc4230", "#ea6a48"];
  const LIME = ["#8c90ac", "#b4bad0", "#d8ddea", "#f2f4fa", "#ffffff"];
  const FISH = ["#47546e", "#7486a0", "#a8bccc", "#dcebf0", "#ffffff"];
  function art(f) {
    for (let k = 0; k < 4; k++) {
      const p = ((f + k * 12) % 48) / 48;
      const x = 34 + p * p * 16 + Math.sin(p * 9) * 2.5, y = 15 - p * 7, r = 2 + p * 2.4;
      part(() => {
        oval(x, y, r, r * 0.85, ball(x, y, r + 1, r + 1, ["#a8aac4", "#c8cade", "#e6e8f4", "#ffffff"]));
      }, p > 0.6 ? "#a09cbc" : "#66608a");
    }
    part(() => poly([[6, 54], [14, 52], [54, 52], [62, 55], [59, 60], [44, 62], [14, 61], [7, 59]], htube(50, 66, ["#424658", "#666c82", "#8a92a6", "#b2bac8"])));
    for (const [x, y] of [[13, 56], [26, 58], [44, 55], [53, 58]]) { path([[x, y], [x + 5, y]], "#c8d0dc"); path([[x + 1, y + 2], [x + 6, y + 2]], "#3a3e50"); }
    part(() => rect(10, 36, 48, 18, x => {
      const s = (x - 10) % 5;
      if (s === 0) return PLANK[0];
      return pick(PLANK, (s === 1 ? 0.82 : s === 4 ? 0.36 : 0.6) - (x > 46 ? 0.12 : 0));
    }));
    rect(10, 36, 48, 3, "#4e0e14");
    part(() => poly([[5, 38], [15, 28], [53, 28], [63, 38], [63, 39], [5, 39]], (x, y) => {
      const row = Math.floor((y - 28) / 3), seam = (y - 28) % 3 === 2 || (x + row * 3) % 6 === 0;
      return seam ? "#232338" : x < 30 ? (y % 3 === 1 ? "#6c6c90" : "#56567a") : "#44445e";
    }));
    path([[16, 28], [52, 28]], "#9898bc");
    part(() => poly([[25, 34], [30, 16], [40, 16], [45, 34]], (x, y) => {
      let l = 0.95 - (x - 27) / 20;
      if ((y - 16) % 6 === 5) l -= 0.18;
      return pick(LIME, l);
    }));
    part(() => poly([[28, 16], [30, 13], [40, 13], [42, 16]], htube(12, 20, ["#33334a", "#55557a", "#7c7ca0"])));
    rect(33, 24, 4, 5, "#3a3a58"); rect(34, 25, 2, 3, f % 12 < 6 ? "#ffb428" : "#ff8a1c");
    part(() => rect(43, 41, 11, 13, x => (x - 43) % 4 === 3 ? "#8ca0bc" : x < 47 ? "#f4f6fc" : "#d0d8ea"), "#3a1418");
    rect(45, 43, 7, 5, "#2c4470"); rect(46, 44, 5, 3, "#ffd860"); path([[48, 43], [48, 47]], "#2c4470");
    px(51, 50, "#c89420"); px(51, 51, "#7c5408");
    path([[8, 40], [40, 40]], "#2c140c");
    path([[8, 39], [40, 39]], "#b47c42");
    for (let k = 0; k < 4; k++) {
      const s = Math.round(wave(f, 2, k * 1.3) * 1.2), x = 12 + k * 8;
      path([[x, 41], [x + s * 0.5, 43]], "#f0d8a0");
      part(() => {
        poly([[x - 1 + s * 0.4, 43], [x + 1 + s * 0.4, 43], [x + 2 + s, 46], [x + 2 + s, 49], [x + s, 51], [x - 2 + s, 49], [x - 2 + s, 46]], vtube(x - 3 + s, x + 3 + s, FISH));
        poly([[x + s, 50], [x + 3 + s, 54], [x + s, 53], [x - 3 + s, 54]], FISH[2]);
      });
      px(x - 1 + s * 0.7, 45, K); px(x - 1 + s, 47, W);
      path([[x + 1 + s, 46], [x + 1 + s, 49]], FISH[1]);
    }
    part(() => {
      rect(56, 47, 6, 9, tube(55, 63, ["#4a2814", "#784420", "#a86a30", "#d09850"]));
    });
    path([[56, 49], [61, 49]], "#3c3c50"); path([[56, 53], [61, 53]], "#3c3c50");
    oval(58.5, 47, 2.5, 1, "#2c1a10");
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
return nordic_fish_smokehouse_16bit;
}
]);
